import { Router } from 'express';
import { africanJurisdictions, languageCatalogue, southAfricanOfficialLanguages } from '../data/africa-catalogue.js';
import { getAllCountryProfileEntries, getComplianceBatch, getCountryProfile } from '../services/africaComplianceCatalogue.js';

const router = Router();
const batchIds = Array.from({ length: 11 }, (_, index) => String(index + 1).padStart(3, '0'));
const firstFiveAfricaCountries = ['DZ', 'AO', 'BJ', 'BW', 'BF'];
const previewTopics = [
  ['businessFormation', 'Business formation'],
  ['tax', 'Tax'],
  ['payrollAndSocialSecurity', 'Payroll and social security'],
  ['employmentAndOhs', 'Employment and safety'],
  ['dataProtectionAndCyber', 'Data protection and cyber'],
  ['accountingAuditAndRecords', 'Accounting and audit'],
];

router.get('/countries', (_req, res) => res.json({
  success: true, total: africanJurisdictions.length, data: africanJurisdictions,
  note: 'Country catalogue only. Country-specific legal obligations are not published until verified against official sources.',
}));
router.get('/country-preview', async (_req, res, next) => {
  try {
    const countries = await Promise.all(firstFiveAfricaCountries.map(async (code) => {
      const catalogue = africanJurisdictions.find((item) => item.code === code);
      const entry = await getCountryProfile(code);
      const profile = entry?.profile;
      const authority = profile?.businessFormation?.authority;
      return {
        code,
        name: catalogue.name,
        region: catalogue.region,
        currency: profile?.currency || null,
        registrationAuthorities: Array.isArray(authority) ? authority : authority ? [authority] : [],
        researchAsOf: entry?.researchAsOf || null,
        batchId: entry?.batchId || null,
        verificationStatus: 'research-draft',
        operationallyEnabled: false,
        topics: previewTopics.map(([key, label]) => ({
          label,
          status: profile?.[key]?.status || profile?.researchStatus || 'research in progress',
        })),
      };
    }));
    return res.json({
      success: true,
      data: countries,
      disclaimer: 'Research previews only. Draft content is not verified legal advice and is not enabled for compliance operations or submissions. Confirm requirements with current official sources and qualified local counsel.',
    });
  } catch (error) { return next(error); }
});
router.get('/countries/:code', (req, res) => {
  const code = String(req.params.code || '').toUpperCase();
  const country = africanJurisdictions.find((item) => item.code === code);
  if (!country) return res.status(404).json({ success: false, error: 'Jurisdiction not found' });
  return res.json({ success: true, data: country });
});
router.get('/languages', (_req, res) => res.json({
  success: true, southAfricanOfficialLanguages, total: languageCatalogue.length, data: languageCatalogue,
  note: 'This is a language catalogue, not a claim of complete UI or legal translation coverage.',
}));

for (const id of batchIds) {
  router.get(`/compliance/batches/${id}`, async (_req, res, next) => {
    try { return res.json({ success: true, data: await getComplianceBatch(id) }); } catch (error) { return next(error); }
  });
  router.get(`/countries/:code/compliance-batch-${id}`, async (req, res, next) => {
    try {
      const code = String(req.params.code || '').toUpperCase();
      const batch = await getComplianceBatch(id);
      const country = batch.countries.find((item) => item.code === code);
      if (!country) return res.status(404).json({ success: false, error: `Research profile not found in batch ${id}` });
      return res.json({ success: true, data: country });
    } catch (error) { return next(error); }
  });
}
router.get('/countries/:code/compliance', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const catalogue = africanJurisdictions.find((item) => item.code === code);
    if (!catalogue) return res.status(404).json({ success: false, error: 'Jurisdiction not found' });
    if (code === 'ZA') {
      return res.json({ success: true, data: {
        catalogue,
        profile: null,
        source: 'existing-south-africa-baseline',
        runtimeStatus: 'existing-south-african-modules',
      } });
    }
    const entry = await getCountryProfile(code);
    if (!entry) return res.status(404).json({ success: false, error: 'Research profile not found' });
    return res.json({ success: true, data: {
      catalogue,
      profile: entry.profile,
      source: process.env.AFRICA_COMPLIANCE_PROFILE_STORAGE === 'postgres'
        ? 'postgres-reference-profile'
        : `research-batch-${entry.batchId}`,
      researchAsOf: entry.researchAsOf,
      sourceHash: entry.sourceHash,
      publicationStatus: entry.profile.coverageStatus || entry.profile.researchStatus || entry.batchReleaseStatus,
      runtimeStatus: 'research-only',
      note: 'Research profile only. Verify each obligation against current official sources before operational reliance.',
    } });
  } catch (error) { return next(error); }
});
router.get('/runtime/:code', async (req, res, next) => {
  try {
    const code = String(req.params.code || '').toUpperCase();
    const catalogue = africanJurisdictions.find((item) => item.code === code);
    if (!catalogue) return res.status(404).json({ success: false, error: 'Jurisdiction not found' });
    if (code === 'ZA') return res.json({ success: true, data: {
      catalogue, profile: null, source: 'existing-south-africa-baseline',
      note: 'Existing South African compliance modules remain authoritative and unchanged.',
    } });
    const entry = await getCountryProfile(code);
    const profile = entry?.profile || null;
    return res.json({ success: true, data: {
      catalogue,
      profile,
      source: profile
        ? process.env.AFRICA_COMPLIANCE_PROFILE_STORAGE === 'postgres' ? 'postgres-reference-profile' : 'research-profile'
        : 'catalogue-only',
      researchAsOf: entry?.researchAsOf || null,
      publicationStatus: profile?.coverageStatus || profile?.researchStatus || catalogue.legalContentStatus,
      runtimeStatus: 'research-only',
      note: 'Research profile only. Verify all legal obligations against current official sources before operational reliance.',
    } });
  } catch (error) { return next(error); }
});
router.get('/coverage', async (_req, res, next) => {
  try {
    const entries = await getAllCountryProfileEntries();
    const productionVerified = entries.filter((entry) => (
      entry.profile.coverageStatus === 'production-verified'
      || entry.profile.legalContentStatus === 'production-verified'
    )).length;
    return res.json({
      success: true,
      africaCountryCount: africanJurisdictions.length,
      nonSouthAfricanProfileCount: entries.length,
      southAfricaBaseline: 'existing-content-requires-regression-review',
      researchPending: entries.length - productionVerified,
      researchedDraftProfiles: entries.length - productionVerified,
      productionVerifiedProfiles: productionVerified,
      languageCatalogueCount: languageCatalogue.length,
      publishedNonSouthAfricanLegalModules: 0,
    });
  } catch (error) { return next(error); }
});
export default router;
