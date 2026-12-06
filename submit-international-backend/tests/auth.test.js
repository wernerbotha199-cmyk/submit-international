import { afterAll, beforeAll, beforeEach, describe, expect, it, jest } from '@jest/globals';
import express from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';

const mockDb = {
  tx: jest.fn(),
  oneOrNone: jest.fn(),
  none: jest.fn(),
  one: jest.fn(),
};

jest.unstable_mockModule('../src/config/database.js', () => ({
  default: mockDb,
  testConnection: jest.fn(),
  healthCheck: jest.fn(),
  closeConnection: jest.fn(),
}));
jest.unstable_mockModule('bcryptjs', () => ({
  default: {
    hash: jest.fn().mockResolvedValue('stored-password-hash'),
    compare: jest.fn().mockResolvedValue(true),
  },
}));

const { default: authRoutes } = await import('../src/routes/auth.js');
const app = express();
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use((error, _req, res, _next) => {
  res.status(error.statusCode || error.status || 500).json({ error: { message: error.message } });
});

const secret = '0123456789abcdef'.repeat(4);
const tx = { one: jest.fn(), oneOrNone: jest.fn() };

beforeAll(() => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = secret;
});

afterAll(() => {
  delete process.env.JWT_SECRET;
});

beforeEach(() => {
  jest.clearAllMocks();
  mockDb.tx.mockImplementation((callback) => callback(tx));
});

describe('persistent authentication', () => {
  it('creates a normalized user and owned company in one transaction', async () => {
    const createdUser = {
      id: 'user-123', email: 'person@example.com', first_name: 'Ada', last_name: 'Lovelace',
      company_name: 'Analytical Engines', role: 'admin', company_id: null,
      preferred_country_code: 'AO', preferred_locale: 'pt-AO', onboarding_complete: false,
    };
    const linkedUser = { ...createdUser, company_id: 'company-456' };
    tx.one
      .mockResolvedValueOnce(createdUser)
      .mockResolvedValueOnce({ id: 'company-456' })
      .mockResolvedValueOnce(linkedUser);

    const response = await request(app).post('/api/auth/register').send({
      email: ' Person@Example.com ',
      password: 'StrongPass9',
      fullName: 'Ada Lovelace',
      companyName: 'Analytical Engines',
      countryCode: 'AO',
      locale: 'pt-AO',
    });

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({
      id: 'user-123', email: 'person@example.com', companyId: 'company-456',
      preferredCountryCode: 'AO', preferredLocale: 'pt-AO', onboardingComplete: false,
    });
    expect(response.body.token).not.toBe('local-demo-session');
    expect(jwt.verify(response.body.token, secret)).toMatchObject({ companyId: 'company-456', userId: 'user-123' });
    expect(mockDb.tx).toHaveBeenCalledTimes(1);
    expect(tx.one.mock.calls[0][0]).toMatch(/INSERT INTO users/i);
    expect(tx.one.mock.calls[0][1][0]).toBe('person@example.com');
    expect(tx.one.mock.calls[0][1][1]).toBe('stored-password-hash');
    expect(tx.one.mock.calls[1][0]).toMatch(/INSERT INTO companies/i);
    expect(tx.one.mock.calls[1][1]).toEqual(['user-123', 'Analytical Engines', 'AO']);
    expect(tx.one.mock.calls[2][0]).toMatch(/UPDATE users SET company_id/i);
  });

  it('persists optional onboarding fields only for the owning company', async () => {
    const user = {
      id: 'user-123', email: 'person@example.com', first_name: 'Ada', last_name: 'Lovelace',
      company_name: 'Analytical Engines', role: 'admin', company_id: 'company-456',
      preferred_country_code: 'AO', preferred_locale: 'pt-AO', onboarding_complete: true,
    };
    tx.oneOrNone
      .mockResolvedValueOnce({ company_id: 'company-456' })
      .mockResolvedValueOnce({ id: 'company-456' });
    tx.one.mockResolvedValueOnce(user);
    const token = jwt.sign({ userId: 'user-123' }, secret);

    const response = await request(app).put('/api/auth/onboarding')
      .set('Authorization', `Bearer ${token}`)
      .send({ entityType: 'Limited company', registrationNumber: 'REG-001', taxReference: 'TAX-002' });

    expect(response.status).toBe(200);
    expect(response.body.data.onboardingComplete).toBe(true);
    expect(jwt.verify(response.body.token, secret).onboardingComplete).toBe(true);
    expect(tx.oneOrNone.mock.calls[1][0]).toMatch(/WHERE id = \$4 AND owner_user_id = \$5/i);
    expect(tx.oneOrNone.mock.calls[1][1]).toEqual([
      'Limited company', 'REG-001', 'TAX-002', 'company-456', 'user-123',
    ]);
  });

  it('requires a valid auth token for onboarding and has no demo token bypass', async () => {
    const response = await request(app).put('/api/auth/onboarding')
      .set('Authorization', 'Bearer local-demo-session')
      .send({});
    expect(response.status).toBe(401);
    expect(mockDb.tx).not.toHaveBeenCalled();
  });

  it('returns the same account shape on login and normalizes email lookup', async () => {
    mockDb.oneOrNone.mockResolvedValue({
      id: 'user-123', email: 'person@example.com', password_hash: 'stored-password-hash',
      first_name: 'Ada', last_name: 'Lovelace', company_name: 'Analytical Engines', role: 'admin',
      company_id: 'company-456', preferred_country_code: 'AO', preferred_locale: 'pt-AO',
      onboarding_complete: true,
    });
    const response = await request(app).post('/api/auth/login')
      .send({ email: ' PERSON@EXAMPLE.COM ', password: 'StrongPass9' });
    expect(response.status).toBe(200);
    expect(mockDb.oneOrNone.mock.calls[0][1]).toEqual(['person@example.com']);
    expect(response.body.user).toMatchObject({
      id: 'user-123', companyId: 'company-456', firstName: 'Ada', lastName: 'Lovelace',
      onboardingComplete: true,
    });
  });
});
