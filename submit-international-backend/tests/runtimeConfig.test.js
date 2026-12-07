import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { assertProductionReady, validateProductionConfig } from '../src/config/runtimeConfig.js';
import { getJwtSecret } from '../src/config/jwt.js';

const validConfig = {
  JWT_SECRET: '0123456789abcdef'.repeat(4),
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

  it('does not require a database URL because SubMIT uses a local SQLite file', () => {
      expect(() => validateProductionConfig({ JWT_SECRET: validConfig.JWT_SECRET })).not.toThrow();
    });

    it('refuses startup when the local database cannot be reached', async () => {
      await expect(assertProductionReady(validConfig, jest.fn().mockResolvedValue(false)))
        .rejects.toThrow(/local SQLite database is unavailable/i);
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
