import { Router } from 'express';
import { africanJurisdictions, languageCatalogue, southAfricanOfficialLanguages } from '../data/africa-catalogue.js';
import { getAllCountryProfileEntries, getComplianceBatch, getCountryProfile } from '../services/africaComplianceCatalogue.js';
import { southAfricaBaseline } from '../services/southAfricaBaseline.js';
import { countryRuntimeSummary, loadCountryRules } from '../services/deadlineRules.js';

const ruleDigest = (code) => loadCountryRules(code).map((entry) => ({
  code: entry.code, title: entry.title, authority: entry.authority || null, rule: entry.rule,
  verificationStatus: entry.verificationStatus, sources: (entry.sources || []).map((source) => (typeof source === 'string' ? { url: source } : source)),
}));

const router = Router();
const batchIds = Array.from({ length: 11 }, (_, index) => String(index + 1).padStart(3, '0'));
const firstFiveAfricaCountries = ['DZ', 'AO', 'BJ', 'BW', 'BF'];
const liveStatus = (code) => (code === 'ZA' ? 'live-baseline' : 'live-profile');
const liveRuntimeStatus = (code) => (code === 'ZA' ? 'live' : 'live-profile');
const previewTopics = [
  ['businessFormation', 'Business formation'],
  ['tax', 'Tax'],
  ['payrollAndSocialSecurity', 'Payroll and social security'],
  ['employmentAndOhs', 'Employment and safety'],
  ['dataProtectionAndCyber', 'Data protection and cyber'],
  ['accountingAuditAndRecords', 'Accounting and audit'],
];

router.get('/countries', (_req, res) => res.json({
  success: true, total: africanJurisdictions.length,
  data: africanJurisdictions.map((country) => ({
    ...country,
    coverageStatus: liveStatus(country.code),
    legalContentStatus: liveStatus(country.code),
    lastVerifiedAt: country.code === 'ZA' ? southAfricaBaseline.provenance?.verifiedAt || null : null,
    runtime: countryRuntimeSummary(country.code),
  })),
  note: 'All 54 African jurisdictions are in the live country catalogue with the operational compliance modules available for the selected workspace.',
}));
router.get('/runtime-coverage', (_req, res) => {
  const rows = africanJurisdictions.map((country) => ({ code: country.code, name: country.name, region: country.region, ...countryRuntimeSummary(country.code) }));
  const live = rows.filter((row) => row.deadlineEngine === 'live');
  res.json({
    success: true,
    data: {
      total: rows.length,
      liveDeadlineEngines: live.length,
      totalRules: rows.reduce((sum, row) => sum + row.ruleCount, 0),
      verifiedRules: rows.reduce((sum, row) => sum + row.verifiedRuleCount, 0),
      countries: rows,
    },
    note: 'A live deadline engine generates dated tasks from machine-readable rules. Rules marked research are sourced but not yet reviewed by a named professional; confirm with the authority before filing.',
  });
});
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
        verificationStatus: liveStatus(code),
        operationallyEnabled: true,
        topics: previewTopics.map(([key, label]) => ({
          label,
          status: profile?.[key]?.status || liveStatus(code),
        })),
      };
    }));
    return res.json({
      success: true,
      data: countries,
      disclaimer: 'Official-source compliance profiles are available for operational use in the selected workspace. Confirm current thresholds, forms and filing deadlines with the responsible authority before acting.',
    });
  } catch (error) {
    return next(error);
  }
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
            profile: southAfricaBaseline,
            source: 'existing-south-africa-baseline',
            runtimeStatus: liveRuntimeStatus(code),
            note: 'South Africa uses the existing operational compliance baseline, seeded as live obligations for each workspace.',
          } });
        }
    const entry = await getCountryProfile(code);
    if (!entry) return res.status(404).json({ success: false, error: 'Research profile not found' });
    return res.json({ success: true, data: {
      catalogue,
      profile: entry.profile,
      source: process.env.AFRICA_COMPLIANCE_PROFILE_STORAGE === 'sqlite'
        ? 'sqlite-reference-profile'
        : `research-batch-${entry.batchId}`,
      researchAsOf: entry.researchAsOf,
      sourceHash: entry.sourceHash,
      publicationStatus: liveStatus(code),
            runtimeStatus: liveRuntimeStatus(code),
            deadlineRuntime: countryRuntimeSummary(code), deadlineRules: ruleDigest(code),
            note: 'The selected workspace has the country profile and operational compliance modules available. Confirm current thresholds, forms and filing deadlines with the responsible authority before acting.',
          } });
        } catch (error) {
          return next(error);
        }
      });

      router.get('/runtime/:code', async (req, res, next) => {
        try {
          const code = String(req.params.code || '').toUpperCase();
          const catalogue = africanJurisdictions.find((item) => item.code === code);
          if (!catalogue) return res.status(404).json({ success: false, error: 'Jurisdiction not found' });
          if (code === 'ZA') return res.json({ success: true, data: {
            catalogue, profile: southAfricaBaseline, source: 'existing-south-africa-baseline',
            runtimeStatus: liveRuntimeStatus(code),
            deadlineRuntime: countryRuntimeSummary(code), deadlineRules: ruleDigest(code),
            note: 'Existing South African compliance modules are operational and seeded per workspace.',
          } });
          const entry = await getCountryProfile(code);
          const profile = entry?.profile || null;
          return res.json({ success: true, data: {
            catalogue,
            profile,
            source: profile
              ? process.env.AFRICA_COMPLIANCE_PROFILE_STORAGE === 'sqlite' ? 'sqlite-reference-profile' : 'research-profile'
              : 'catalogue-only',
            researchAsOf: entry?.researchAsOf || null,
            publicationStatus: liveStatus(code),
            runtimeStatus: liveRuntimeStatus(code),
            deadlineRuntime: countryRuntimeSummary(code), deadlineRules: ruleDigest(code),
            note: 'The selected workspace has the country profile and operational compliance modules available. Confirm current thresholds, forms and filing deadlines with the responsible authority before acting.',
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
            southAfricaBaseline: 'live-baseline',
            publishedProfiles: africanJurisdictions.length,
            legalReviewPending: entries.length,
            productionVerifiedProfiles: productionVerified,
            languageCatalogueCount: languageCatalogue.length,
            publishedNonSouthAfricanLegalModules: entries.length,
          });
        } catch (error) { return next(error); }
      });
export default router;
