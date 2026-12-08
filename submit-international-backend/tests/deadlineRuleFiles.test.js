import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from '@jest/globals';
import { countryRuntimeSummary, loadCountryRules, validateRule } from '../src/services/deadlineRules.js';
import { africanJurisdictions } from '../src/data/africa-catalogue.js';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/data/deadline-rules');
const files = fs.readdirSync(dir).filter((file) => file.endsWith('.json'));
const known = new Set(africanJurisdictions.map((country) => country.code));
const REVIEWED = new Set(['legally-reviewed', 'production-verified']);

describe('country deadline rule files', () => {
  it.each(files)('%s is well-formed, valid and sourced', (file) => {
    const code = file.slice(0, 2);
    expect(known.has(code)).toBe(true);
    const parsed = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
    expect(Array.isArray(parsed.rules)).toBe(true);
    if (!parsed.rules.length) expect(typeof parsed.note).toBe('string'); // empty files must say why
    const codes = new Set();
    for (const entry of parsed.rules) {
      expect(validateRule(entry.rule)).toBeNull();
      expect(codes.has(entry.code)).toBe(false);
      codes.add(entry.code);
      expect(entry.code.startsWith(`${code}-`)).toBe(true);
      expect(entry.title).toBeTruthy();
      expect((entry.sources || []).length).toBeGreaterThan(0);
      // Verification is a human act: a reviewed status needs a named reviewer and date.
      if (REVIEWED.has(entry.verificationStatus)) {
        expect(entry.reviewer).toBeTruthy();
        expect(entry.reviewedAt).toBeTruthy();
      }
    }
    // The loader must not silently drop any rule.
    expect(loadCountryRules(code)).toHaveLength(parsed.rules.length);
  });

  it('summarises runtime coverage per country', () => {
    const live = africanJurisdictions.filter((country) => countryRuntimeSummary(country.code).deadlineEngine === 'live');
    expect(live.length).toBeGreaterThanOrEqual(45);
    const none = countryRuntimeSummary('XX');
    expect(none).toMatchObject({ ruleCount: 0, deadlineEngine: 'profile-only', verification: 'none' });
  });
});
