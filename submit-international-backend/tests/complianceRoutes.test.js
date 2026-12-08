import { afterAll, beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';
import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';

const service = {
  getDashboardMetrics: jest.fn().mockResolvedValue({
    complianceScore: 42,
    total: 10,
    pendingFilings: 3,
    overdue: 1,
    moduleHealth: { tax: 80 },
  }),
  getModuleRequirements: jest.fn().mockResolvedValue({
    module: 'tax',
    requirements: [],
    summary: { total: 0, completed: 0, pending: 0, overdue: 0, atRisk: 0 },
  }),
  updateStatus: jest.fn().mockResolvedValue({ id: 'req-1', status: 'completed' }),
  recalculateScore: jest.fn().mockResolvedValue({ complianceScore: 50 }),
};

jest.unstable_mockModule('../src/services/complianceService.js', () => ({
  default: service,
  ...service,
}));

const { default: complianceRoutes } = await import('../src/routes/compliance.js');

const app = express();
app.use(express.json());
app.use('/api/compliance', complianceRoutes);
app.use((error, _req, res, _next) => {
  res.status(error.statusCode || error.status || 500).json({ error: { message: error.message } });
});

const secret = '0123456789abcdef'.repeat(4);

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = secret;
});

afterAll(() => {
  delete process.env.JWT_SECRET;
});

beforeEach(() => {
  jest.clearAllMocks();
  service.getDashboardMetrics.mockResolvedValue({
    complianceScore: 42,
    total: 10,
    pendingFilings: 3,
    overdue: 1,
    moduleHealth: { tax: 80 },
  });
  service.getModuleRequirements.mockResolvedValue({
    module: 'tax',
    requirements: [],
    summary: { total: 0, completed: 0, pending: 0, overdue: 0, atRisk: 0 },
  });
  service.updateStatus.mockResolvedValue({ id: 'req-1', status: 'completed' });
  service.recalculateScore.mockResolvedValue({ complianceScore: 50 });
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

  it('returns real dashboard metrics for an onboarded account', async () => {
    const token = jwt.sign({ userId: 'user-123', companyId: 'company-123', onboardingComplete: true }, secret);
    const response = await request(app).get('/api/compliance/dashboard')
      .set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ complianceScore: 42, total: 10 });
    expect(service.getDashboardMetrics).toHaveBeenCalledWith('company-123');
  });

  it('returns the operational requirements for a module', async () => {
    const token = jwt.sign({ userId: 'user-123', companyId: 'company-123', onboardingComplete: true }, secret);
    const response = await request(app).get('/api/compliance/tax')
      .set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.module).toBe('tax');
    expect(service.getModuleRequirements).toHaveBeenCalledWith('company-123', 'tax');
  });

  it('updates a requirement status and recalculates the score', async () => {
    const token = jwt.sign({ userId: 'user-123', companyId: 'company-123', onboardingComplete: true }, secret);
    const response = await request(app).put('/api/compliance/req-1')
          .set('Authorization', `Bearer ${token}`)
          .send({ status: 'completed' });
        expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ id: 'req-1', status: 'completed' });
    expect(service.updateStatus).toHaveBeenCalledWith('req-1', expect.objectContaining({ status: 'completed' }), 'user-123');
    expect(service.recalculateScore).toHaveBeenCalledWith('company-123');
  });
});