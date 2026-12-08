import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import request from 'supertest';

describe('SQLite runtime integration', () => {
  let app;
  let closeConnection;
  let databasePath;

  beforeAll(async () => {
    databasePath = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'submit-sqlite-')), 'test.sqlite');
    process.env.DATABASE_PATH = databasePath;
    process.env.JWT_SECRET = '0123456789abcdef'.repeat(4);
    ({ default: app } = await import('../src/app.js'));
    ({ closeConnection } = await import('../src/config/database.js'));
  });

  afterAll(async () => {
    await closeConnection();
    fs.rmSync(path.dirname(databasePath), { recursive: true, force: true });
  });

  it('seeds and serves a non-South-African jurisdiction dashboard', async () => {
    const registered = await request(app).post('/api/auth/register').send({
      email: `sqlite-${randomUUID()}@example.test`,
      password: 'StrongPass9',
      fullName: 'Zimbabwe User',
      companyName: 'Zimbabwe Company',
      countryCode: 'ZW',
      locale: 'en-ZA',
    });
    expect(registered.status).toBe(201);

    const onboarding = await request(app)
      .put('/api/auth/onboarding')
      .set('Authorization', `Bearer ${registered.body.token}`)
      .send({ entityType: 'private-company', registrationNumber: 'ZW-1', taxReference: 'ZW-TAX' });
    expect(onboarding.status).toBe(200);
    const token = onboarding.body.token;
    expect(onboarding.body.obligationsSeeded).toBeGreaterThan(0);

    const dashboard = await request(app)
          .get('/api/compliance/dashboard')
          .set('Authorization', `Bearer ${token}`);
        expect(dashboard.status).toBe(200);
    expect(dashboard.body.total).toBeGreaterThan(10);
    expect(dashboard.body.moduleHealth).toHaveProperty('tax');
    expect(dashboard.body.moduleHealth).toHaveProperty('businessFormation');

    const tax = await request(app)
      .get('/api/compliance/tax')
      .set('Authorization', `Bearer ${token}`);
    expect(tax.status).toBe(200);
    expect(tax.body.module).toBe('tax');
    expect(tax.body.requirements.length).toBeGreaterThan(0);
    expect(tax.body.summary.total).toBeGreaterThan(0);
  });

  it('persists registration, onboarding, company ownership, obligations and task completion', async () => {
    const registered = await request(app).post('/api/auth/register').send({
      email: `sqlite-${randomUUID()}@example.test`,
      password: 'StrongPass9',
      fullName: 'SQLite User',
      companyName: 'SQLite Company',
      countryCode: 'ZA',
      locale: 'en-ZA',
    });
    expect(registered.status).toBe(201);
    expect(registered.body.user.onboardingComplete).toBe(false);

    const onboarding = await request(app)
      .put('/api/auth/onboarding')
      .set('Authorization', `Bearer ${registered.body.token}`)
      .send({ entityType: 'private-company', registrationNumber: 'SQLITE-1', taxReference: 'TAX-1' });
    expect(onboarding.status).toBe(200);
    expect(onboarding.body.data.onboardingComplete).toBe(true);
    const token = onboarding.body.token;

    const company = await request(app)
      .post('/api/companies')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'SQLite Subsidiary', countryCode: 'ZA', entityType: 'private-company' });
    expect(company.status).toBe(201);
    const companyId = company.body.data.id;

    const obligation = await request(app)
      .post(`/api/runtime/companies/${companyId}/obligations`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        moduleKey: 'tax',
        obligationCode: `TEST-${randomUUID()}`,
        title: 'VAT return review',
        cadence: 'monthly',
        verificationStatus: 'research',
      });
    expect(obligation.status).toBe(201);

    const task = await request(app)
      .post(`/api/runtime/companies/${companyId}/tasks`)
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Prepare VAT return evidence', priority: 'high' });
    expect(task.status).toBe(201);

    const patched = await request(app)
      .patch(`/api/runtime/companies/${companyId}/tasks/${task.body.data.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'completed' });
    expect(patched.status).toBe(200);
    expect(patched.body.data.status).toBe('completed');

    const dashboard = await request(app)
      .get(`/api/runtime/companies/${companyId}/dashboard`)
      .set('Authorization', `Bearer ${token}`);
    expect(dashboard.status).toBe(200);
    expect(dashboard.body.data.total).toBe(1);
    expect(dashboard.body.data.completed).toBe(1);
  });
});