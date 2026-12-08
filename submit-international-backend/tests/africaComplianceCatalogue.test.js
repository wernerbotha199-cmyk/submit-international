import { describe, expect, it } from '@jest/globals';
import { africanJurisdictions } from '../src/data/africa-catalogue.js';
import {
  buildJurisdictionContext,
  getAllCountryProfileEntries,
  getCountryProfile,
} from '../src/services/africaComplianceCatalogue.js';
import { profileObligations } from '../src/services/complianceService.js';
import { buildResearchHandoff } from '../scripts/build-africa-research-report.js';

const firstFiveCountryCodes = ['DZ', 'AO', 'BJ', 'BW', 'BF'];
const firstTenResearchSlots = [
  'S1-entity-registration',
  'S2-annual-returns',
  'S3-direct-tax',
  'S4-indirect-tax',
  'S5-payroll-withholding',
  'S6-social-insurance',
  'S7-employment',
  'S8-ohs-hygiene',
  'S9-local-permits',
  'S10-risk-overlays',
];

function parseCsvRow(row) {
  const cells = [];
  let cell = '';
  let inQuotes = false;

  for (let index = 0; index < row.length; index += 1) {
    const character = row[index];
    if (character === '"' && inQuotes && row[index + 1] === '"') {
      cell += '"';
      index += 1;
    } else if (character === '"') {
      inQuotes = !inQuotes;
    } else if (character === ',' && !inQuotes) {
      cells.push(cell);
      cell = '';
    } else {
      cell += character;
    }
  }
  cells.push(cell);
  return cells;
}

describe('Africa compliance research catalogue', () => {
  it('covers the 53 non-South-African profiles in the 54-country catalogue', async () => {
    const entries = await getAllCountryProfileEntries();
    const profileCodes = entries.map(({ profile }) => profile.code);
    const catalogueCodes = africanJurisdictions.map(({ code }) => code);

    expect(africanJurisdictions).toHaveLength(54);
    expect(entries).toHaveLength(53);
    expect(new Set(profileCodes).size).toBe(53);
    expect(profileCodes.sort()).toEqual(catalogueCodes.filter((code) => code !== 'ZA').sort());
  });

  it('loads profiles from the final research batch into Emma-i context', async () => {
    const entry = await getCountryProfile('zw');
    const context = await buildJurisdictionContext('ZW', 'en', 'VAT registration and tax filing');

    expect(entry?.batchId).toBe('011');
    expect(entry?.profile.name).toBe('Zimbabwe');
    expect(context).toContain('Zimbabwe (ZW)');
    expect(context).toContain('not legally verified');
    expect(context).toContain('DRAFT PROFILE TOPICS (businessFormation, tax)');
    expect(context).toContain('"topics":{"businessFormation":');
    expect(context).toContain('"tax":{"authority":');
    expect(context).not.toContain('employmentAndOhs');
    expect(context).not.toContain('South African context');
  });

  it('keeps Botswana obligation research scoped and non-production in Emma-i context', async () => {
    const entry = await getCountryProfile('BW');
    const taxContext = await buildJurisdictionContext('BW', 'en', 'VAT return submission');
    const companyContext = await buildJurisdictionContext('BW', 'en', 'annual company return');
    const obligations = entry?.profile.obligations || [];

    expect(obligations.filter(({ researchSlotId }) => researchSlotId)).toHaveLength(10);
    expect(obligations.every((obligation) => (
      obligation.publicationStatus === 'research-only' && obligation.automationEligible === false
    ))).toBe(true);
    expect(obligations.find(({ id }) => id === 'BW-VAT-RETURNS')?.deadline).toBeNull();
    expect(taxContext).toContain('"id":"BW-VAT-RETURNS"');
    expect(taxContext).toContain('never use them to create due-date tasks, compliance scores, or submission triggers');
    expect(taxContext).not.toContain('"id":"BW-CIPA-ANNUAL-RETURN"');
    expect(companyContext).toContain('"id":"BW-CIPA-ANNUAL-RETURN"');
    expect(companyContext).not.toContain('"id":"BW-VAT-RETURNS"');
  });

  it('maps all ten handoff slots to cautious research-only records for the first five profiles', async () => {
    const entries = await getAllCountryProfileEntries();
    const entriesByCode = new Map(entries.map((entry) => [entry.profile.code, entry]));

    for (const code of firstFiveCountryCodes) {
      const obligations = entriesByCode.get(code)?.profile.obligations || [];
      const mappedSlots = obligations.map(({ researchSlotId }) => researchSlotId).filter(Boolean);

      expect(new Set(mappedSlots)).toEqual(new Set(firstTenResearchSlots));
      expect(mappedSlots).toHaveLength(firstTenResearchSlots.length);
      expect(obligations.every(({ publicationStatus, automationEligible }) => (
        publicationStatus === 'research-only' && automationEligible === false
      ))).toBe(true);
    }
  });

  it('keeps draft records searchable by topic without making them operational', async () => {
    const taxContext = await buildJurisdictionContext('AO', 'en', 'VAT return filing');
    const companyContext = await buildJurisdictionContext('AO', 'en', 'company registration');

    expect(taxContext).toContain('"id":"AO-S4-INDIRECT-TAX"');
    expect(taxContext).not.toContain('"id":"AO-S1-ENTITY-REGISTRATION"');
    expect(taxContext).not.toContain('"businessFormation":');
    expect(taxContext).toContain('never use them to create due-date tasks, compliance scores, or submission triggers');
    expect(companyContext).toContain('"id":"AO-S1-ENTITY-REGISTRATION"');
    expect(companyContext).not.toContain('"id":"AO-S4-INDIRECT-TAX"');
  });

  it('writes draft evidence into first-five CSV rows and leaves unmapped slots not-started', async () => {
    const entries = await getAllCountryProfileEntries();
    const entriesByCode = new Map(entries.map((entry) => [entry.profile.code, entry]));
    const csvRows = buildResearchHandoff(entriesByCode).trim().split('\r\n').map(parseCsvRow);
    const [headers, ...rows] = csvRows;
    const column = Object.fromEntries(headers.map((header, index) => [header, index]));

    for (const code of firstFiveCountryCodes) {
      for (const slotId of firstTenResearchSlots) {
        const row = rows.find((cells) => cells[column.country_code] === code && cells[column.slot_id] === slotId);
        expect(row).toBeDefined();
        expect(row[column.research_status]).toMatch(/^draft-research-only;/);
        expect(row[column.effective_to]).toContain('Unknown');
        expect(row[column.sanctions_and_appeals]).toContain('Unknown');
      }
    }

    const unresolved = rows.find((cells) => (
      cells[column.country_code] === 'AO' && cells[column.slot_id] === 'S2-annual-returns'
    ));
    expect(unresolved[column.official_source_urls]).toBe('');
    expect(unresolved[column.applicability]).toContain('Depends');
    expect(unresolved[column.recurrence_or_deadline]).toContain('Unknown');
    expect(unresolved[column.effective_from]).toContain('Unknown');

    const blankRows = buildResearchHandoff(new Map()).trim().split('\r\n').map(parseCsvRow);
    const blankHeaders = blankRows[0];
    const blankColumn = Object.fromEntries(blankHeaders.map((header, index) => [header, index]));
    const unmapped = blankRows.find((cells) => (
      cells[blankColumn.country_code] === 'DZ' && cells[blankColumn.slot_id] === firstTenResearchSlots[0]
    ));
    expect(unmapped[blankColumn.research_status]).toBe('not-started');

    const untouched = rows.find((cells) => (
      cells[column.country_code] === 'MG' && cells[column.slot_id] === firstTenResearchSlots[0]
    ));
    expect(untouched[column.research_status]).toBe('not-started');
    expect(untouched.slice(column.official_source_urls)).toEqual(Array(17).fill(''));
  });

  it('derives operational obligations from every non-South-African profile', async () => {
    const entries = await getAllCountryProfileEntries();
    for (const { profile } of entries) {
      const obligations = profileObligations({ profile }, profile.code);
      expect(obligations.length).toBeGreaterThan(0);
      for (const item of obligations) {
        expect(item.category).toBeTruthy();
        expect(item.title.trim().length).toBeGreaterThan(0);
        expect(item.description).toContain('Applies to businesses');
        expect(item.effectiveFrom).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      }
    }
  });

  it('keeps South Africa on its existing module baseline', async () => {
    const context = await buildJurisdictionContext('ZA');
    expect(await getCountryProfile('ZA')).toBeNull();
    expect(context).toContain('existing South African compliance modules');
  });
});
