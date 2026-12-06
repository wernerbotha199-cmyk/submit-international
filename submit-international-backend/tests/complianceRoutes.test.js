import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import complianceRoutes from '../src/routes/compliance.js';
import { errorHandler } from '../src/middleware/errorHandler.js';

const app = express();
app.use('/api/compliance', complianceRoutes);
app.use(errorHandler);
const secret = '0123456789abcdef'.repeat(4);

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = secret;
});

afterAll(() => {
  delete process.env.JWT_SECRET;
});

describe('compliance workspace routes', () => {
  it('requires an authenticated account', async () => {
    const response = await request(app).get('/api/compliance/dashboard');
    expect(response.status).toBe(401);
  });

  it('requires account onboarding before accessing workspace APIs', async () => {
    const token = jwt.sign({ userId: 'user-123', onboardingComplete: false }, secret);
    const response = await request(app).get('/api/compliance/dashboard')
      .set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(403);
    expect(response.body.error.message).toMatch(/complete or skip workspace onboarding/i);
  });

  it('returns an explicit unavailable response instead of demo compliance metrics', async () => {
    const token = jwt.sign({ userId: 'user-123' }, secret);
    const response = await request(app).get('/api/compliance/dashboard')
      .set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(503);
    expect(response.body).not.toHaveProperty('complianceScore');
    expect(response.body.error.message).toMatch(/not configured for this deployment/i);
  });
});
