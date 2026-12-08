import { describe, expect, it } from '@jest/globals';
import { loadCountryRules, occurrencesBetween, validateRule } from '../src/services/deadlineRules.js';

describe('deadline rule engine', () => {
  it('monthly: PAYE on the 9th of the following month, clamped to month length', () => {
    const rule = { type: 'monthly', dayOfMonth: 9, monthsAfterPeriod: 1 };
    const out = occurrencesBetween(rule, '2026-12-01', '2027-02-28');
    expect(out.map((o) => o.dueDate)).toEqual(['2026-12-09', '2027-01-09', '2027-02-09']);
    expect(out[0].periodKey).toBe('2026-11');
    const eom = occurrencesBetween({ type: 'monthly', dayOfMonth: 31, monthsAfterPeriod: 1 }, '2027-02-01', '2027-02-28');
    expect(eom[0].dueDate).toBe('2027-02-28');
  });

  it('annual-after-year-end honours the fiscal year end', () => {
    const rule = { type: 'annual-after-year-end', monthsAfterYearEnd: 6 };
    expect(occurrencesBetween(rule, '2027-01-01', '2027-12-31').map((o) => o.dueDate)).toEqual(['2027-06-30']);
    expect(occurrencesBetween(rule, '2027-01-01', '2027-12-31', { fiscalYearEndMonth: 6 }).map((o) => o.dueDate)).toEqual(['2027-12-31']);
  });

  it('instalments fall in the 4th, 6th, 9th and 12th month of the accounting period', () => {
    const rule = { type: 'instalments', months: [4, 6, 9, 12], dayOfMonth: 20 };
    const out = occurrencesBetween(rule, '2026-01-01', '2026-12-31');
    expect(out.map((o) => o.dueDate)).toEqual(['2026-04-20', '2026-06-20', '2026-09-20', '2026-12-20']);
    const june = occurrencesBetween(rule, '2026-07-01', '2027-06-30', { fiscalYearEndMonth: 6 });
    expect(june.map((o) => o.dueDate)).toEqual(['2026-10-20', '2026-12-20', '2027-03-20', '2027-06-20']);
  });

  it('never invents dates from unknown or invalid rules', () => {
    expect(validateRule({ type: 'whenever' })).toMatch(/unknown/);
    expect(occurrencesBetween({ type: 'whenever' }, '2026-01-01', '2026-12-31')).toEqual([]);
    expect(occurrencesBetween({ type: 'monthly', dayOfMonth: 99 }, '2026-01-01', '2026-12-31')).toEqual([]);
  });

  it('country rule files load, are valid and none claim reviewer sign-off', () => {
    for (const code of ['ZA', 'KE', 'NG']) {
      const rules = loadCountryRules(code);
      expect(rules.length).toBeGreaterThan(0);
      for (const rule of rules) {
        expect(validateRule(rule.rule)).toBeNull();
        expect(rule.sources.length).toBeGreaterThan(0);
        expect(['research', 'unverified']).toContain(rule.verificationStatus);
      }
    }
    expect(loadCountryRules('XX')).toEqual([]);
    expect(loadCountryRules('../etc')).toEqual([]);
  });
});
