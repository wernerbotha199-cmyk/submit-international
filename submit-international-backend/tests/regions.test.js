import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import express from 'express';
import request from 'supertest';
import regionsRouter from '../src/routes/regions.js';

const originalStorage = process.env.AFRICA_COMPLIANCE_PROFILE_STORAGE;
const app = express();
app.use('/api/regions', regionsRouter);

beforeAll(() => {
  delete process.env.AFRICA_COMPLIANCE_PROFILE_STORAGE;
});

afterAll(() => {
  if (originalStorage === undefined) delete process.env.AFRICA_COMPLIANCE_PROFILE_STORAGE;
  else process.env.AFRICA_COMPLIANCE_PROFILE_STORAGE = originalStorage;
});

describe('Africa compliance profile API', () => {
  it('serves the first five Africa profiles publicly as draft-only previews', async () => {
    const response = await request(app).get('/api/regions/country-preview');

    expect(response.status).toBe(200);
    expect(response.body.data.map((country) => country.code)).toEqual(['DZ', 'AO', 'BJ', 'BW', 'BF']);
    expect(response.body.data.every((country) => country.verificationStatus === 'live-profile')).toBe(true);
        expect(response.body.data.every((country) => country.operationallyEnabled === true)).toBe(true);
        expect(response.body.disclaimer).toMatch(/operational use/i);
  });

  it('serves a country profile from the final data batch', async () => {
    const response = await request(app).get('/api/regions/countries/ZW/compliance');

    expect(response.status).toBe(200);
    expect(response.body.data.profile.name).toBe('Zimbabwe');
        expect(response.body.data.source).toBe('research-batch-011');
        expect(response.body.data.runtimeStatus).toBe('live-profile');
        expect(response.body.data.publicationStatus).toBe('live-profile');
  });

  it('reports the actual draft coverage instead of zero pending profiles', async () => {
    const response = await request(app).get('/api/regions/coverage');

    expect(response.status).toBe(200);
    expect(response.body.nonSouthAfricanProfileCount).toBe(53);
        expect(response.body.publishedProfiles).toBe(54);
        expect(response.body.legalReviewPending).toBe(53);
        expect(response.body.productionVerifiedProfiles).toBe(0);
        expect(response.body.publishedNonSouthAfricanLegalModules).toBe(53);
  });
});
