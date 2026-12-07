import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const databasePath = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'submit-smoke-')), 'smoke.sqlite');
process.env.DATABASE_PATH = databasePath;
process.env.NODE_ENV ||= 'test';
process.env.JWT_SECRET ||= '0123456789abcdef'.repeat(4);

const { default: app } = await import('../src/app.js');
const { closeConnection } = await import('../src/config/database.js');

const server = app.listen(0, '127.0.0.1');
const address = await new Promise((resolve, reject) => {
  server.once('listening', () => resolve(server.address()));
  server.once('error', reject);
});
const base = `http://127.0.0.1:${address.port}`;

async function request(pathname, options = {}, token) {
  const headers = { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) };
  const response = await fetch(base + pathname, { ...options, headers });
  const data = await response.json();
  assert.ok(response.ok, `${options.method || 'GET'} ${pathname}: ${JSON.stringify(data)}`);
  return data;
}

try {
  const health = await request('/health');
  assert.equal(health.database, 'connected');
  const preview = await request('/api/regions/country-preview');
  assert.deepEqual(preview.data.map((country) => country.code), ['DZ', 'AO', 'BJ', 'BW', 'BF']);
  const coverage = await request('/api/regions/coverage');
  assert.equal(coverage.africaCountryCount, 54);
  const runtime = await request('/api/regions/runtime/NG');
  assert.equal(runtime.data.catalogue.code, 'NG');
  assert.ok(runtime.data.profile);

  const registration = await request('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      email: `runtime-${randomUUID()}@example.test`,
      password: 'RuntimePass9',
      fullName: 'Runtime Check',
      companyName: 'SubMIT Runtime Test Ltd',
      countryCode: 'NG',
      locale: 'en-ZA',
    }),
  });
  let token = registration.token;
  assert.ok(token);
  assert.equal(registration.user.onboardingComplete, false);

  const onboarding = await request('/api/auth/onboarding', {
    method: 'PUT',
    body: JSON.stringify({
      entityType: 'private-company',
      registrationNumber: 'RUNTIME-TEST',
      taxReference: 'RUNTIME-TAX',
    }),
  }, token);
  assert.equal(onboarding.data.onboardingComplete, true);
  token = onboarding.token;

  const currentUser = await request('/api/auth/me', {}, token);
  assert.equal(currentUser.companyId, registration.user.companyId);

  const company = await request('/api/companies', {
    method: 'POST',
    body: JSON.stringify({ name: 'Runtime Test Subsidiary', countryCode: 'NG', entityType: 'private-company' }),
  }, token);
  const id = company.data.id;
  assert.ok(id);

  const obligation = await request(`/api/runtime/companies/${id}/obligations`, {
    method: 'POST',
    body: JSON.stringify({
      moduleKey: 'tax',
      obligationCode: `TEST-${randomUUID()}`,
      title: 'VAT return review',
      cadence: 'monthly',
      verificationStatus: 'research',
    }),
  }, token);
  assert.ok(obligation.data.id);

  const task = await request(`/api/runtime/companies/${id}/tasks`, {
    method: 'POST',
    body: JSON.stringify({ title: 'Prepare VAT return evidence', priority: 'high' }),
  }, token);
  await request(`/api/runtime/companies/${id}/tasks/${task.data.id}`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'completed' }),
  }, token);

  const dashboard = await request(`/api/runtime/companies/${id}/dashboard`, {}, token);
  assert.equal(dashboard.data.total, 1);
  assert.equal(dashboard.data.completed, 1);

  console.log('PASS: SQLite health, public Africa previews, registration, company ownership, onboarding persistence, obligation creation, task lifecycle and dashboard aggregation.');
} finally {
  await new Promise((resolve) => server.close(resolve));
  await closeConnection();
}
