import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import request from 'supertest';

describe('rules-driven calendar, deadline notifications and documents', () => {
  let app;
  let closeConnection;
  let dir;
  let token;

  beforeAll(async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), 'submit-cal-'));
    process.env.DATABASE_PATH = path.join(dir, 'test.sqlite');
    process.env.JWT_SECRET = '0123456789abcdef'.repeat(4);
    ({ default: app } = await import('../src/app.js'));
    ({ closeConnection } = await import('../src/config/database.js'));
    const registered = await request(app).post('/api/auth/register').send({
      email: `cal-${randomUUID()}@example.test`, password: 'StrongPass9', fullName: 'Cal User',
      companyName: 'Kenya Co', countryCode: 'KE', locale: 'en-KE',
    });
    expect(registered.status).toBe(201);
    const onboarding = await request(app).put('/api/auth/onboarding')
      .set('Authorization', `Bearer ${registered.body.token}`)
      .send({ entityType: 'private-company', registrationNumber: 'KE-1', taxReference: 'P0001' });
    expect(onboarding.status).toBe(200);
    token = onboarding.body.token;
  });

  afterAll(async () => {
    await closeConnection();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  const auth = (req) => req.set('Authorization', `Bearer ${token}`);

  it('fills the calendar for a Kenyan company from rules, flagged as unverified research', async () => {
    const to = new Date(Date.now() + 400 * 86400000).toISOString().slice(0, 10);
    const res = await auth(request(app).get(`/api/compliance/calendar?to=${to}`));
    expect(res.status).toBe(200);
    const codes = new Set(res.body.items.map((i) => i.regulationCode));
    expect(codes.has('KE-PAYE-MONTHLY')).toBe(true);
    expect(codes.has('KE-CIT-RETURN')).toBe(true);
    const paye = res.body.items.filter((i) => i.regulationCode === 'KE-PAYE-MONTHLY');
    expect(paye.length).toBeGreaterThanOrEqual(5);
    for (const item of paye) {
      expect(item.dueDate.endsWith('-09')).toBe(true);
      expect(item.ruleBacked).toBe(true);
      expect(item.verificationStatus).toBe('research');
    }
    const again = await auth(request(app).get(`/api/compliance/calendar?to=${to}`));
    expect(again.body.items.length).toBe(res.body.items.length); // idempotent
  });

  it('raises each deadline alert once and supports mark-read', async () => {
    // Force a task overdue and one due soon.
    const { default: db } = await import('../src/config/database.js');
    const tasks = db.all('SELECT id FROM compliance_tasks ORDER BY due_date LIMIT 2');
    db.run('UPDATE compliance_tasks SET due_date = $1 WHERE id = $2', ['2020-01-01', tasks[0].id]);
    db.run('UPDATE compliance_tasks SET due_date = $1 WHERE id = $2', [new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10), tasks[1].id]);

    const first = await auth(request(app).get('/api/notifications'));
    expect(first.status).toBe(200);
    const kinds = first.body.notifications.map((n) => n.kind);
    expect(kinds).toContain('overdue');
    expect(kinds).toContain('due_soon');
    expect(first.body.unreadCount).toBe(first.body.notifications.length);

    const second = await auth(request(app).get('/api/notifications'));
    expect(second.body.notifications.length).toBe(first.body.notifications.length);

    const id = first.body.notifications[0].id;
    expect((await auth(request(app).put(`/api/notifications/${id}/read`))).status).toBe(200);
    const after = await auth(request(app).get('/api/notifications'));
    expect(after.body.unreadCount).toBe(first.body.unreadCount - 1);
    expect((await auth(request(app).put('/api/notifications/nope/read'))).status).toBe(404);
  });

  it('stores, lists, downloads and deletes documents durably beside the database', async () => {
    const up = await auth(request(app).post('/api/documents'))
      .attach('file', Buffer.from('evidence bytes'), 'receipt.txt').field('category', 'evidence');
    expect(up.status).toBe(201);
    expect(up.body.document.sha256).toHaveLength(64);
    expect(fs.existsSync(path.join(dir, 'documents'))).toBe(true);

    const list = await auth(request(app).get('/api/documents'));
    expect(list.body.documents.map((d) => d.id)).toContain(up.body.document.id);

    const dl = await auth(request(app).get(`/api/documents/${up.body.document.id}/download`));
    expect(dl.status).toBe(200);
    expect(dl.text).toBe('evidence bytes');

    expect((await auth(request(app).delete(`/api/documents/${up.body.document.id}`))).status).toBe(200);
    expect((await auth(request(app).get(`/api/documents/${up.body.document.id}/download`))).status).toBe(404);
  });

  it('rejects unauthenticated access', async () => {
    expect((await request(app).get('/api/documents')).status).toBe(401);
    expect((await request(app).get('/api/notifications')).status).toBe(401);
  });
});
