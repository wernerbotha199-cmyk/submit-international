// Country-agnostic deadline engine. A rule is plain data (see src/data/deadline-rules/*.json);
// this module turns a rule into concrete due dates. It never invents a deadline: rules without
// a recognised type produce no occurrences.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RULE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../data/deadline-rules');
const REVIEWED = new Set(['legally-reviewed', 'production-verified']);

const pad = (n) => String(n).padStart(2, '0');
const lastDay = (year, month) => new Date(Date.UTC(year, month, 0)).getUTCDate();
const iso = (year, month, day) => `${year}-${pad(month)}-${pad(Math.min(day, lastDay(year, month)))}`;

// Normalise month offsets that can run past December (month is 1-12 before offset).
function shiftMonth(year, month, offset) {
  const index = year * 12 + (month - 1) + offset;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function validateRule(rule) {
  if (!rule || typeof rule !== 'object') return 'rule must be an object';
  const inRange = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  switch (rule.type) {
    case 'monthly':
      return inRange(rule.dayOfMonth, 1, 31) ? null : 'monthly rule needs dayOfMonth 1-31';
    case 'annual-fixed':
      return inRange(rule.month, 1, 12) && inRange(rule.day, 1, 31) ? null : 'annual-fixed needs month and day';
    case 'annual-after-year-end':
      return inRange(rule.monthsAfterYearEnd, 0, 24) ? null : 'annual-after-year-end needs monthsAfterYearEnd 0-24';
    case 'instalments':
      return Array.isArray(rule.months) && rule.months.length && rule.months.every((m) => inRange(m, 1, 12))
        && inRange(rule.dayOfMonth, 1, 31) ? null : 'instalments needs months (of the accounting period) and dayOfMonth';
    default:
      return `unknown rule type: ${rule.type}`;
  }
}

// Returns [{ dueDate, periodKey }] with fromISO <= dueDate <= toISO, sorted by date.
export function occurrencesBetween(rule, fromISO, toISO, { fiscalYearEndMonth = 12 } = {}) {
  if (validateRule(rule)) return [];
  const fromYear = Number(fromISO.slice(0, 4)) - 3;
  const toYear = Number(toISO.slice(0, 4)) + 1;
  const found = [];
  const push = (dueDate, periodKey) => {
    if (dueDate >= fromISO && dueDate <= toISO) found.push({ dueDate, periodKey });
  };
  const yearEnd = Number(rule.fiscalYearEndMonth || fiscalYearEndMonth);

  for (let year = fromYear; year <= toYear; year += 1) {
    if (rule.type === 'monthly') {
      const offset = rule.monthsAfterPeriod ?? 1;
      for (let month = 1; month <= 12; month += 1) {
        const due = shiftMonth(year, month, offset);
        push(iso(due.year, due.month, rule.dayOfMonth), `${year}-${pad(month)}`);
      }
    } else if (rule.type === 'annual-fixed') {
      push(iso(year, rule.month, rule.day), `${year}`);
    } else if (rule.type === 'annual-after-year-end') {
      // Accounting period ending in `year`: due at the end of the month `monthsAfterYearEnd` later.
      const due = shiftMonth(year, yearEnd, rule.monthsAfterYearEnd);
      push(iso(due.year, due.month, 31), `FY${year}`);
    } else if (rule.type === 'instalments') {
      // Accounting period ending in `year` starts the month after the year-end month.
      const start = shiftMonth(year - 1, yearEnd, 1);
      rule.months.forEach((n) => {
        const due = shiftMonth(start.year, start.month, n - 1);
        push(iso(due.year, due.month, rule.dayOfMonth), `FY${year}-I${n}`);
      });
    }
  }
  return found.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

// Load a country's rules. A rule claiming a reviewed status without a named reviewer and review
// date is downgraded to "research": verification is a human act and is never inferred.
export function loadCountryRules(countryCode) {
  const file = path.join(RULE_DIR, `${String(countryCode || '').toUpperCase()}.json`);
  if (!/^[A-Z]{2}\.json$/.test(path.basename(file)) || !fs.existsSync(file)) return [];
  const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
  return (parsed.rules || [])
    .filter((entry) => !validateRule(entry.rule))
    .map((entry) => {
      const reviewedProperly = entry.reviewer && entry.reviewedAt && (entry.sources || []).length > 0;
      const status = REVIEWED.has(entry.verificationStatus) && !reviewedProperly ? 'research' : (entry.verificationStatus || 'research');
      return { ...entry, verificationStatus: status };
    });
}

// Per-country summary of the deadline engine: how many machine-readable rules drive task
// generation, and how many of those a named reviewer has verified.
export function countryRuntimeSummary(countryCode) {
  const rules = loadCountryRules(countryCode);
  const verified = rules.filter((entry) => REVIEWED.has(entry.verificationStatus)).length;
  const categories = [...new Set(rules.map((entry) => entry.module || entry.category).filter(Boolean))];
  return {
    ruleCount: rules.length,
    verifiedRuleCount: verified,
    categories,
    deadlineEngine: rules.length ? 'live' : 'profile-only',
    verification: !rules.length ? 'none' : verified === rules.length ? 'verified' : verified ? 'partially-verified' : 'research',
  };
}
