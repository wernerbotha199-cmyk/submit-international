import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { assertProductionReady, validateProductionConfig } from '../src/config/runtimeConfig.js';
import { getJwtSecret } from '../src/config/jwt.js';

const validConfig = {
  JWT_SECRET: '0123456789abcdef'.repeat(4),
  DATABASE_URL: 'postgres://localhost/submit',
};

describe('production configuration', () => {
  const originalEnvironment = { NODE_ENV: process.env.NODE_ENV, JWT_SECRET: process.env.JWT_SECRET };
  afterEach(() => {
    if (originalEnvironment.NODE_ENV === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalEnvironment.NODE_ENV;
    if (originalEnvironment.JWT_SECRET === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalEnvironment.JWT_SECRET;
  });

  it('fails clearly when a strong signing secret is missing', () => {
    expect(() => validateProductionConfig({ DATABASE_URL: validConfig.DATABASE_URL }))
      .toThrow(/JWT_SECRET.*64 characters/i);
  });

  it('fails clearly when PostgreSQL configuration is missing', () => {
    expect(() => validateProductionConfig({ JWT_SECRET: validConfig.JWT_SECRET }))
      .toThrow(/DATABASE_URL or configure DATABASE_HOST/i);
  });

  it('refuses startup when the configured database cannot be reached', async () => {
    await expect(assertProductionReady(validConfig, jest.fn().mockResolvedValue(false)))
      .rejects.toThrow(/PostgreSQL is unavailable/i);
  });

  it('accepts a configured database and secret', async () => {
    await expect(assertProductionReady(validConfig, jest.fn().mockResolvedValue(true))).resolves.toBeUndefined();
  });

  it('does not fall back to a built-in JWT signing secret', () => {
    process.env.NODE_ENV = 'test';
    delete process.env.JWT_SECRET;
    expect(() => getJwtSecret()).toThrow(/JWT_SECRET must be configured/i);
  });
});
