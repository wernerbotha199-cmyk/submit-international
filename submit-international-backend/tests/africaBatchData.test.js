import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDirectory = path.join(root, 'src/data/compliance');

async function readBatch(number) {
  const file = path.join(dataDirectory, `africa-batch-${String(number).padStart(3, '0')}.json`);
  return JSON.parse(await readFile(file, 'utf8'));
}

function rateOf(taxBlock) {
  if (!taxBlock) return null;
  const raw = taxBlock.rate ?? taxBlock.standardRate
    ?? taxBlock.headlineRate ?? taxBlock.headlineStandardRate;
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'string') {
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

const batchOne = ['AO', 'BF', 'BJ', 'BW', 'DZ'];
const batchTwo = ['BI', 'CF', 'CM', 'CV'];
const earlierCompleted = ['SS', 'SD', 'TZ', 'TG', 'TN', 'UG', 'ZM', 'ZW'];

test('batch 1 and batch 2 profiles carry CIT/VAT rates, notes and evidence', async () => {
  const batchOneData = await readBatch(1);
  const batchTwoData = await readBatch(2);
  const profiles = new Map([
    ...batchOneData.countries.map((profile) => [profile.code, profile]),
    ...batchTwoData.countries.map((profile) => [profile.code, profile]),
  ]);

  for (const code of [...batchOne, ...batchTwo]) {
    const profile = profiles.get(code);
    assert(profile, `${code} should exist in batches 1-2`);
    assert.equal(profile.code, code);

    const cit = rateOf(profile.tax?.corporateIncomeTax);
    const vat = rateOf(profile.tax?.vat);
    assert.notEqual(cit, null, `${code} should expose a CIT rate`);
    assert.notEqual(vat, null, `${code} should expose a VAT rate`);
    assert.ok(cit > 0 && cit <= 100, `${code} CIT rate should be 0-100, got ${cit}`);
    assert.ok(vat >= 0 && vat <= 100, `${code} VAT rate should be 0-100, got ${vat}`);

    const citNote = profile.tax?.corporateIncomeTax?.note;
    const vatNote = profile.tax?.vat?.note;
    assert.equal(typeof citNote, 'string', `${code} should have a CIT note`);
    assert.ok(citNote.length > 20, `${code} CIT note should carry substance`);
    assert.equal(typeof vatNote, 'string', `${code} should have a VAT note`);
    assert.ok(vatNote.length > 20, `${code} VAT note should carry substance`);

    const taxObligations = profile.tax?.obligations || [];
    assert.ok(taxObligations.length >= 3, `${code} should list at least three tax obligations`);
    assert.ok((profile.tax?.sourceUrls || []).length >= 2, `${code} should cite at least two tax sources`);
    assert.ok((profile.verificationIssues || []).length >= 1, `${code} should record open verification items`);
    assert.ok(profile.coverageStatus || profile.researchStatus, `${code} should carry a publication status`);
  }
});

test('the eight earlier completions remain research-only and non-operational', async () => {
  const entries = [];
  for (const number of [10, 11]) {
    const batch = await readBatch(number);
    entries.push(...batch.countries.map((profile) => ({ batch, profile })));
  }

  for (const { profile } of entries) {
    if (!earlierCompleted.includes(profile.code)) continue;
    const cit = rateOf(profile.tax?.corporateIncomeTax);
    const vat = rateOf(profile.tax?.vat);
    assert.ok(cit !== null, `${profile.code} should still have a CIT rate`);
    assert.ok(vat !== null, `${profile.code} should still have a VAT rate`);
    assert.ok((profile.tax?.obligations || []).length > 0, `${profile.code} should retain tax obligations`);
    assert.ok((profile.sourceRegister || []).length > 0, `${profile.code} should retain source register entries`);

    for (const obligation of profile.obligations || []) {
      assert.equal(obligation.publicationStatus, 'research-only', `${profile.code} obligations must stay research-only`);
      assert.equal(obligation.automationEligible, false, `${profile.code} obligations must not be automation-eligible`);
    }
  }
});

test('the catalogue still covers 53 non-South-African profiles across eleven batches', async () => {
  const batches = await Promise.all(Array.from({ length: 11 }, (_, index) => readBatch(index + 1)));
  const profiles = batches.flatMap((batch) => batch.countries);
  assert.equal(profiles.length, 53);
  assert.equal(new Set(profiles.map((profile) => profile.code)).size, 53);
  assert(!profiles.some((profile) => profile.code === 'ZA'));
});

const batchTwoOpenings = ['TD', 'KM', 'CG', 'CD', 'DJ', 'EG', 'GQ', 'ER', 'SZ'];

test('the batch 2-4 openings carry researched rates, obligations and evidence', async () => {
  const batches = await Promise.all([readBatch(2), readBatch(3), readBatch(4)]);
  const profiles = new Map(batches.flatMap((batch) => batch.countries).map((profile) => [profile.code, profile]));

  for (const code of batchTwoOpenings) {
    const profile = profiles.get(code);
    assert(profile, `${code} should exist in batches 2-4`);
    const cit = rateOf(profile.tax?.corporateIncomeTax);
    const vat = rateOf(profile.tax?.vat);
    assert.notEqual(cit, null, `${code} should expose a CIT rate`);
    assert.notEqual(vat, null, `${code} should expose an indirect-tax rate`);
    assert.ok(cit > 0 && cit <= 100, `${code} CIT rate should be 0-100, got ${cit}`);
    assert.ok(vat >= 0 && vat <= 100, `${code} indirect-tax rate should be 0-100, got ${vat}`);
    assert.ok((profile.tax?.obligations || []).length >= 5, `${code} should list at least five obligations`);
    assert.ok((profile.tax?.sourceUrls || []).length >= 2, `${code} should cite at least two sources`);
    assert.ok((profile.verificationIssues || []).length >= 3, `${code} should record open verification items`);
    const status = profile.coverageStatus || profile.researchStatus;
    assert.ok(status, `${code} should carry a publication status`);
    assert.notEqual(status, 'production-verified', `${code} must stay non-production`);
    for (const obligation of profile.obligations || []) {
      assert.equal(obligation.publicationStatus, 'research-only', `${code} obligations must stay research-only`);
      assert.equal(obligation.automationEligible, false, `${code} obligations must not be automation-eligible`);
    }
  }
});

const batchThreeOpenings = ['ET', 'GA', 'GM', 'GH', 'GN', 'GW', 'KE', 'LS', 'LR'];

test('the batch 4-6 openings carry researched rates, obligations and evidence', async () => {
  const batches = await Promise.all([readBatch(4), readBatch(5), readBatch(6)]);
  const profiles = new Map(batches.flatMap((batch) => batch.countries).map((profile) => [profile.code, profile]));

  for (const code of batchThreeOpenings) {
    const profile = profiles.get(code);
    assert(profile, `${code} should exist in batches 4-6`);
    const cit = rateOf(profile.tax?.corporateIncomeTax);
    const vat = rateOf(profile.tax?.vat);
    assert.notEqual(cit, null, `${code} should expose a CIT rate`);
    assert.notEqual(vat, null, `${code} should expose an indirect-tax rate`);
    assert.ok(cit > 0 && cit <= 100, `${code} CIT rate should be 0-100, got ${cit}`);
    assert.ok(vat >= 0 && vat <= 100, `${code} indirect-tax rate should be 0-100, got ${vat}`);
    assert.ok((profile.tax?.obligations || []).length >= 5, `${code} should list at least five obligations`);
    assert.ok((profile.tax?.sourceUrls || []).length >= 2, `${code} should cite at least two sources`);
    assert.ok((profile.verificationIssues || []).length >= 3, `${code} should record open verification items`);
    const status = profile.coverageStatus || profile.researchStatus;
    assert.ok(status, `${code} should carry a publication status`);
    assert.notEqual(status, 'production-verified', `${code} must stay non-production`);
    for (const obligation of profile.obligations || []) {
      assert.equal(obligation.publicationStatus, 'research-only', `${code} obligations must stay research-only`);
      assert.equal(obligation.automationEligible, false, `${code} obligations must not be automation-eligible`);
    }
  }
});

const batchFourOpenings = ['CI', 'ML', 'MR', 'MU', 'MA', 'MZ', 'NA', 'NE', 'NG', 'RW'];

test('the batch 7-8 openings carry researched rates, obligations and evidence', async () => {
  const batches = await Promise.all([readBatch(7), readBatch(8)]);
  const profiles = new Map(batches.flatMap((batch) => batch.countries).map((profile) => [profile.code, profile]));

  for (const code of batchFourOpenings) {
    const profile = profiles.get(code);
    assert(profile, `${code} should exist in batches 7-8`);
    const cit = rateOf(profile.tax?.corporateIncomeTax);
    const vat = rateOf(profile.tax?.vat);
    assert.notEqual(cit, null, `${code} should expose a CIT rate`);
    assert.notEqual(vat, null, `${code} should expose an indirect-tax rate`);
    assert.ok(cit > 0 && cit <= 100, `${code} CIT rate should be 0-100, got ${cit}`);
    assert.ok(vat >= 0 && vat <= 100, `${code} indirect-tax rate should be 0-100, got ${vat}`);
    assert.ok((profile.tax?.obligations || []).length >= 5, `${code} should list at least five obligations`);
    assert.ok((profile.tax?.sourceUrls || []).length >= 2, `${code} should cite at least two sources`);
    assert.ok((profile.verificationIssues || []).length >= 3, `${code} should record open verification items`);
    const status = profile.coverageStatus || profile.researchStatus;
    assert.ok(status, `${code} should carry a publication status`);
    assert.notEqual(status, 'production-verified', `${code} must stay non-production`);
    for (const obligation of profile.obligations || []) {
      assert.equal(obligation.publicationStatus, 'research-only', `${code} obligations must stay research-only`);
      assert.equal(obligation.automationEligible, false, `${code} obligations must not be automation-eligible`);
    }
  }
});

const batchFiveOpenings = ['LY', 'MG', 'MW', 'ST', 'SN', 'SC', 'SL', 'SO'];

test('the final openings carry researched rates, obligations and evidence', async () => {
  const batches = await Promise.all([readBatch(6), readBatch(9)]);
  const profiles = new Map(batches.flatMap((batch) => batch.countries).map((profile) => [profile.code, profile]));

  for (const code of batchFiveOpenings) {
    const profile = profiles.get(code);
    assert(profile, `${code} should exist in batches 6 and 9`);
    const cit = rateOf(profile.tax?.corporateIncomeTax);
    const vat = rateOf(profile.tax?.vat);
    assert.notEqual(cit, null, `${code} should expose a CIT rate`);
    assert.notEqual(vat, null, `${code} should expose an indirect-tax rate`);
    assert.ok(cit > 0 && cit <= 100, `${code} CIT rate should be 0-100, got ${cit}`);
    assert.ok(vat >= 0 && vat <= 100, `${code} indirect-tax rate should be 0-100, got ${vat}`);
    assert.ok((profile.tax?.obligations || []).length >= 5, `${code} should list at least five obligations`);
    assert.ok((profile.tax?.sourceUrls || []).length >= 2, `${code} should cite at least two sources`);
    assert.ok((profile.verificationIssues || []).length >= 3, `${code} should record open verification items`);
    const status = profile.coverageStatus || profile.researchStatus;
    assert.ok(status, `${code} should carry a publication status`);
    assert.notEqual(status, 'production-verified', `${code} must stay non-production`);
    for (const obligation of profile.obligations || []) {
      assert.equal(obligation.publicationStatus, 'research-only', `${code} obligations must stay research-only`);
      assert.equal(obligation.automationEligible, false, `${code} obligations must not be automation-eligible`);
    }
  }
});
