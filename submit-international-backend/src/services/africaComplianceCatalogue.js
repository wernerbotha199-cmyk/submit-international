import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import db from '../config/database.js';

const dataDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data/compliance');
const batchIds = Array.from({ length: 11 }, (_, index) => String(index + 1).padStart(3, '0'));
const batchCache = new Map();
const profileTopics = [
  { key: 'businessFormation', pattern: /\b(company|corporate|registr(?:ar|ation)|incorporat|annual return|beneficial owner|business formation)\b/i },
  { key: 'tax', pattern: /\b(tax|vat|gst|sales tax|turnover|revenue|customs duty|withholding|tax return|tax filing|invoice)\b/i },
  { key: 'payrollAndSocialSecurity', pattern: /\b(payroll|paye|salary|wage|social security|pension|work injury|employee contribution)\b/i },
  { key: 'employmentAndOhs', pattern: /\b(employ|labou?r|occupational|safety|health and safety|hygiene|working time|leave|termination)\b/i },
  { key: 'dataProtectionAndCyber', pattern: /\b(data protection|privacy|personal data|cyber|breach|cross.border transfer)\b/i },
  { key: 'amlAndBeneficialOwnership', pattern: /\b(aml|money laundering|terrorist financing|beneficial ownership|customer due diligence|suspicious transaction)\b/i },
  { key: 'accountingAuditAndRecords', pattern: /\b(accounting|audit|financial statement|statutory record|bookkeeping|record retention)\b/i },
  { key: 'sectorCustomsEnvironment', pattern: /\b(municipal|local authority|permit|licen[cs]e|environment|import|export|sector|food|public health|zoning)\b/i },
  { key: 'enforcementAndPenalties', pattern: /\b(penalt|sanction|fine|enforce|appeal|offence|offense)\b/i },
];

async function loadBatch(batchId) {
  if (!batchIds.includes(batchId)) throw new Error(`Unknown Africa compliance batch: ${batchId}`);

  if (!batchCache.has(batchId)) {
    const pending = readFile(path.join(dataDirectory, `africa-batch-${batchId}.json`), 'utf8')
      .then((contents) => JSON.parse(contents))
      .then((batch) => {
        if (!Array.isArray(batch.countries)) {
          throw new Error(`Africa compliance batch ${batchId} has no countries array.`);
        }
        return batch;
      });
    batchCache.set(batchId, pending);
    pending.catch(() => batchCache.delete(batchId));
  }

  return batchCache.get(batchId);
}

export async function getAllCountryProfileEntries() {
  const batches = await Promise.all(batchIds.map(loadBatch));
  return batches.flatMap((batch, index) => batch.countries.map((profile) => ({
    batchId: batchIds[index],
    researchAsOf: batch.researchAsOf || null,
    batchReleaseStatus: batch.releaseStatus || 'research-in-progress',
    profile,
  })));
}

export async function getComplianceBatch(batchId) {
  return loadBatch(String(batchId).padStart(3, '0'));
}

export async function getCountryProfile(code) {
  const normalizedCode = String(code || '').toUpperCase();
  if (process.env.AFRICA_COMPLIANCE_PROFILE_STORAGE === 'postgres') {
    const row = await db.oneOrNone(`SELECT batch_id AS "batchId",research_as_of AS "researchAsOf",
      coverage_status AS "batchReleaseStatus",profile,source_hash AS "sourceHash",updated_at AS "updatedAt"
      FROM jurisdiction_compliance_profiles WHERE country_code=$1`, [normalizedCode]);
    return row || null;
  }
  const entries = await getAllCountryProfileEntries();
  return entries.find((entry) => entry.profile.code === normalizedCode) || null;
}

export async function buildJurisdictionContext(countryCode, locale = 'en-ZA', query = '') {
  const code = String(countryCode || 'ZA').toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) {
    return 'Jurisdiction: unspecified. Ask the user to select a country before giving country-specific guidance.';
  }
  if (code === 'ZA') {
    return `Active jurisdiction: South Africa (ZA). Respond in locale ${locale}. Use only the existing South African compliance modules.`;
  }

  const entry = await getCountryProfile(code);
  if (!entry) {
    return `ACTIVE JURISDICTION: ${code}. RESPONSE LOCALE: ${locale}. No country compliance profile is available. Do not invent country-specific laws, rates, deadlines, filing rules or penalties; provide only general administrative guidance and clearly state this limitation.`;
  }

  const selectedTopics = profileTopics
    .filter(({ pattern }) => pattern.test(query))
    .map(({ key }) => key);
  const topicKeys = selectedTopics.length
    ? [...new Set(selectedTopics)]
    : profileTopics.map(({ key }) => key);
  const draftProfile = {
    code: entry.profile.code,
    name: entry.profile.name,
    currency: entry.profile.currency,
    officialWorkingLanguageForLegalSources: entry.profile.officialWorkingLanguageForLegalSources,
    subnationalModel: entry.profile.subnationalModel,
    topics: Object.fromEntries(topicKeys
      .filter((key) => entry.profile[key])
      .map((key) => [key, entry.profile[key]])),
    obligations: (entry.profile.obligations || [])
      .filter(({ category }) => topicKeys.includes(category)),
  };

  return [
    `ACTIVE JURISDICTION: ${entry.profile.name} (${code}). RESPONSE LOCALE: ${locale}.`,
    'Never import South African or another country’s law.',
    `The supplied country profile is a research-only draft from batch AFRICA-${entry.batchId}, researched as of ${entry.researchAsOf || 'unknown'}. Its publication status is ${entry.profile.coverageStatus || entry.profile.researchStatus || entry.batchReleaseStatus}; it is not legally verified.`,
    'Do not treat rates, thresholds, deadlines, penalties, or legal status as authoritative. If information is null, lacks a current official source, or lacks effective-date confirmation, identify it as unverified. Cite only source URLs included in the profile; do not fabricate citations. Recommend checking the responsible authority or local counsel.',
    'Research-only obligation records are not production rules: never use them to create due-date tasks, compliance scores, or submission triggers.',
    `DRAFT PROFILE TOPICS (${topicKeys.join(', ')}): ${JSON.stringify(draftProfile)}`,
  ].join(' ');
}
