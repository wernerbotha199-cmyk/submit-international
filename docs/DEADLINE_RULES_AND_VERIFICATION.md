# Deadline rules and country verification

Deadlines are data, not code. Each country has `submit-international-backend/src/data/deadline-rules/<CC>.json`;
`src/services/deadlineRules.js` turns a rule into due dates (monthly, annual-fixed, annual-after-year-end,
instalments). Companies get one task per upcoming due date (400-day horizon, deduped by `period_key`).
Company fiscal year-end defaults to December (`companies.fiscal_year_end_month`).

To add a country: add `<CC>.json`, nothing else. Rules with an unknown type produce no dates.

## Verification gate

A rule is seeded as `research`. The loader downgrades any `legally-reviewed` / `production-verified` claim that
lacks `reviewer`, `reviewedAt` and at least one source. Marking a country production-verified is a human
sign-off and is NOT done by this change.

## Status as of 2026-12-08

| Country | Rules | Source quality | Open before sign-off |
|---|---|---|---|
| Kenya | PAYE 9th, Housing Levy 9th, CIT instalments (20th of months 4/6/9/12), CIT return (6 months) | KRA primary pages | Weekend/holiday treatment; balance-of-tax payment (4th month); VAT (20th), NSSF, SHIF not yet sourced; Income Tax Act cross-check; reviewer |
| Nigeria | PAYE 10th, VAT 21st, CIT return (6 months) | Secondary (law-firm summary) | All items need primary-source check against the 2025 Nigeria Tax Act / Tax Administration Act; authority naming (NRS vs FIRS vs state IRS); WHT; reviewer |
| South Africa | EMP201 7th only | Baseline | UIF omitted: baseline says 14th, needs confirming; VAT, provisional tax, CIT not modelled |

Sources are cited inside each JSON rule.
