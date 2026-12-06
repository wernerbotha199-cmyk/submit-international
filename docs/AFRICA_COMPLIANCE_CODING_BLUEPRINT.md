
# Africa compliance research — coding blueprint (54 jurisdictions)

**Status:** draft research blueprint. **Coverage:** 54 jurisdictions = 53 checked-in non-South-African profiles in `africa-batch-001.json` … `africa-batch-011.json`, plus the existing South Africa baseline modules.

> **Publication gate.** This is a build specification and research index, not legal advice and not a production compliance calendar. A profile is a research artifact until it has current primary-law sources, competent review and passing tests. Draft content must never create due-date tasks, drive a compliance score, or be described to a user as verified law. A missing value is **unknown**, not zero and not "not applicable".

**What is already true in the repo:** 53 unique non-SA profiles, 11 batch files, a catalogue loader (`src/services/africaComplianceCatalogue.js`), an idempotent sync into `jurisdiction_compliance_profiles` / `jurisdiction_compliance_profile_versions`, a generated research report, and runtime tables `companies`, `compliance_obligations`, `compliance_tasks`, `audit_events`, `users`. This document adds the missing data model, connector, dashboard, auth, storage and security layers needed to turn those profiles into a working product without inventing law.

---

## 1. Coverage matrix (all 53 profiles + South Africa)

| CC | Country | Batch | CIT | VAT | Sub-national | Sources | Open issues | Completeness |
|---|---|---|---|---|---|---|---|---|
| AO | Angola | AFRICA-001 | — | — | Yes | 0 | 0 | Framework only |
| BF | Burkina Faso | AFRICA-001 | — | — | Yes | 0 | 0 | Framework only |
| BI | Burundi | AFRICA-002 | — | — | Yes | 0 | 0 | Framework only |
| BJ | Benin | AFRICA-001 | — | — | Yes | 0 | 0 | Framework only |
| BW | Botswana | AFRICA-001 | — | — | Yes | 0 | 0 | Framework only |
| CD | Democratic Republic of the Congo | AFRICA-003 | 30% | 16% | Yes | 3 | 4 | Rates + sources |
| CF | Central African Republic | AFRICA-002 | — | — | Yes | 0 | 0 | Framework only |
| CG | Republic of the Congo | AFRICA-003 | 30% | 18% | Yes | 2 | 4 | Rates + sources |
| CI | Côte d’Ivoire | AFRICA-007 | — | — | Yes | 2 | 7 | Framework only |
| CM | Cameroon | AFRICA-002 | — | — | Yes | 0 | 0 | Framework only |
| CV | Cabo Verde | AFRICA-002 | — | — | Yes | 0 | 0 | Framework only |
| DJ | Djibouti | AFRICA-003 | 25% | 10% | Yes | 2 | 4 | Rates + sources |
| DZ | Algeria | AFRICA-001 | — | — | Yes | 0 | 0 | Framework only |
| EG | Egypt | AFRICA-003 | 22.5% | 14% | Yes | 3 | 4 | Rates + sources |
| ER | Eritrea | AFRICA-004 | — | — | Yes | 2 | 8 | Framework only |
| ET | Ethiopia | AFRICA-004 | — | — | Yes | 7 | 8 | Framework only |
| GA | Gabon | AFRICA-004 | — | — | Yes | 5 | 8 | Framework only |
| GH | Ghana | AFRICA-005 | — | — | Yes | 2 | 6 | Framework only |
| GM | The Gambia | AFRICA-005 | — | — | Yes | 3 | 7 | Framework only |
| GN | Guinea | AFRICA-005 | — | — | Yes | 3 | 7 | Framework only |
| GQ | Equatorial Guinea | AFRICA-004 | — | — | Yes | 2 | 7 | Framework only |
| GW | Guinea-Bissau | AFRICA-005 | — | — | Yes | 2 | 7 | Framework only |
| KE | Kenya | AFRICA-005 | — | — | Yes | 5 | 7 | Framework only |
| KM | Comoros | AFRICA-003 | — | 10% | Yes | 2 | 4 | Partial rates |
| LR | Liberia | AFRICA-006 | — | — | Yes | 3 | 7 | Framework only |
| LS | Lesotho | AFRICA-006 | — | — | Yes | 2 | 6 | Framework only |
| LY | Libya | AFRICA-006 | — | — | Yes | 4 | 7 | Framework only |
| MA | Morocco | AFRICA-007 | — | — | Yes | 2 | 6 | Framework only |
| MG | Madagascar | AFRICA-006 | — | — | Yes | 2 | 6 | Framework only |
| ML | Mali | AFRICA-007 | — | — | Yes | 2 | 6 | Framework only |
| MR | Mauritania | AFRICA-007 | — | — | Yes | 1 | 8 | Framework only |
| MU | Mauritius | AFRICA-007 | — | — | Yes | 2 | 7 | Framework only |
| MW | Malawi | AFRICA-006 | — | — | Yes | 4 | 7 | Framework only |
| MZ | Mozambique | AFRICA-008 | — | — | Yes | 2 | 7 | Framework only |
| NA | Namibia | AFRICA-008 | — | — | Yes | 2 | 6 | Framework only |
| NE | Niger | AFRICA-008 | — | — | Yes | 2 | 6 | Framework only |
| NG | Nigeria | AFRICA-008 | — | — | Yes | 3 | 7 | Framework only |
| RW | Rwanda | AFRICA-008 | — | 18% | Yes | 3 | 6 | Partial rates |
| SC | Seychelles | AFRICA-009 | — | — | Yes | 2 | 6 | Framework only |
| SD | Sudan | AFRICA-010 | 30% | 17% | Yes | 5 | 10 | Rates + sources |
| SL | Sierra Leone | AFRICA-009 | — | — | Yes | 2 | 6 | Framework only |
| SN | Senegal | AFRICA-009 | — | — | Yes | 2 | 6 | Framework only |
| SO | Somalia | AFRICA-009 | — | — | Yes | 3 | 7 | Framework only |
| SS | South Sudan | AFRICA-010 | 30% | 18% | Yes | 4 | 10 | Rates + sources |
| ST | Sao Tome and Principe | AFRICA-009 | — | — | Yes | 1 | 6 | Framework only |
| SZ | Eswatini | AFRICA-004 | — | — | Yes | 4 | 7 | Framework only |
| TD | Chad | AFRICA-002 | — | — | Yes | 0 | 0 | Framework only |
| TG | Togo | AFRICA-010 | 27% | 18% | Yes | 4 | 9 | Rates + sources |
| TN | Tunisia | AFRICA-010 | 20% | 19% | Yes | 4 | 9 | Rates + sources |
| TZ | Tanzania | AFRICA-010 | 30% | 18% | Yes | 5 | 9 | Rates + sources |
| UG | Uganda | AFRICA-011 | 30% | 18% | Yes | 5 | 10 | Rates + sources |
| ZM | Zambia | AFRICA-011 | 30% | 16% | Yes | 5 | 9 | Rates + sources |
| ZW | Zimbabwe | AFRICA-011 | 25% | 15.5% | Yes | 5 | 10 | Rates + sources |

**Summary:** 53 profiles total; 12 have both a CIT and VAT rate recorded, 2 have one, 39 have neither. "Sources" counts the profile's source register. Rates are recorded values from research, not certified legal positions. South Africa is the existing detailed baseline and is deliberately not expressed through these 53 research profiles.

Completeness is a data-quality signal, not a legal one. A country can show two rates and still have no verified filing calendar, no subnational rules and no review.

---

## 2. The eight completed in this round

| CC | Country | CIT | VAT | Tax obligations recorded | Open verification items | Recorded status (truncated) |
|---|---|---|---|---|---|---|
| SS | South Sudan | 30% | 18% | 9 | 10 | 2026/27 Finance Bill reviewed; enacted consolidated Act, sales-tax schedule and state/Revenue A |
| SD | Sudan | 30% | 17% | 8 | 10 | Sector-rate schedule and VAT rate confirmation pending; registration feasibility constrained by |
| TZ | Tanzania | 30% | 18% | 9 | 9 | 2026 Finance Act and consolidated statutes reviewed; CRA registration and Zanzibar variation st |
| TG | Togo | 27% | 18% | 8 | 9 | 2026 Finance Act and CGI reviewed; OTR registration and threshold variance pending |
| TN | Tunisia | 20% | 19% | 7 | 9 | 2026 Finance Act and tax code reviewed; RNE registration and sector schedules still to be trans |
| UG | Uganda | 30% | 18% | 9 | 10 | 2026 income tax and excise amendments identified; URSB/URA filing calendar and threshold change |
| ZM | Zambia | 30% | 16% | 9 | 9 | 2026 budget and tax statutes reviewed; OPC registration fees and minimum alternative tax commen |
| ZW | Zimbabwe | 25% | 15.5% | 9 | 10 | Finance Act 7 of 2025 and ZIMRA rates reviewed; DMTT, CGT and registration fees to be transcrib |

These are the last eight jurisdictions. Their corporate/VAT rates, registration chains, withholding rules and open verification items are written into the batch JSON (batches 010 and 011) and are the only profiles whose rates changed in this round.

**Material conflicts that must block publication until resolved**

| CC | Country | Blocking or material verification items |
|---|---|---|
| SS | South Sudan | Sales-tax 18 vs 20% import/service schedules; Bill not yet enactment. |
| SD | Sudan | CIT 15/30/35 conflict; VAT Act prints 15 vs operative 17. |
| TZ | Tanzania | Zanzibar separate VAT law; 16% electronic-payment rate. |
| TG | Togo | VAT threshold XOF 60m vs 100m. |
| TN | Tunisia | 4% permanent contribution base/deductibility. |
| UG | Uganda | UGX 300m/75m threshold commencement. |
| ZM | Zambia | 1% minimum alternative tax vs turnover tax interaction. |
| ZW | Zimbabwe | DMTT scope and USD/ZiG currency of account. |

Rules applied: conflicting rate sources are kept as a *candidate plus a verification item*, never silently averaged; a Bill is not an Act; a secondary source can corroborate but cannot alone establish a rate; and subnational variation (Zanzibar, state revenue authorities, regional levies) is captured as variation, not averaged into a national figure.

---

## 3. Data contract

The JSON profile is the canonical research artifact. The database stores a versioned snapshot plus derived tables.

**Country profile keys (as implemented)**

| Key | Purpose |
|---|---|
| `code`, `name`, `currency` | Identity and money denomination. |
| `officialWorkingLanguageForLegalSources[]` | Source-language routing for retrieval and translation. |
| `subnationalModel` | Units, legal effect, jurisdiction fields required, and whether uniform implementation may be assumed. |
| `businessFormation` | Authorities, framework, requirements, source URLs, status. |
| `tax` | Authority, primary law, `corporateIncomeTax{rate,note}`, `vat{standardRate,note}`, obligations, source URLs, status. |
| `payrollAndSocialSecurity`, `employmentAndOhs`, `dataProtectionAndCyber`, `amlAndBeneficialOwnership`, `accountingAuditAndRecords`, `sectorCustomsEnvironment`, `enforcementAndPenalties` | The remaining obligation domains, same shape. |
| `sourceRegister[]` | `{instrument, sourceUrl, sourceDate, effectiveDate, verification}`. |
| `verificationIssues[]` | Blocking or material items that must be closed before production. |
| `coverageStatus` | Publication state. |

**Ten minimum obligation slots** (the app's scaffold, not a ceiling):

1. Entity formation, tax ID, registration and change filings.
2. Annual returns, statutory registers, financial statements, beneficial ownership.
3. Corporate/turnover/other direct business tax.
4. VAT/GST/sales tax, invoicing, returns.
5. Payroll tax, PAYE/withholding, employee reporting.
6. Social security, pension, health, work injury.
7. Employment contracts, wages, leave, records, termination.
8. OHS plus food hygiene/public-health controls.
9. Municipal/local business, premises, land-use, trading, levies.
10. Risk overlays: data protection, AML/CFT, sector licensing, customs, environment, audit, penalties/appeals.

**Status vocabulary:** `unverified` → `research` → `legally-reviewed` → `production-verified`. Only the last two may create user obligations with deadlines. `research` is searchable and visible to reviewers, never to end users as a compliance requirement.

**Versioning:** the sync writes the full profile with `sha256(canonical_json)` as `source_hash` and inserts a new row in `jurisdiction_compliance_profile_versions` only when the hash changes. The live row is the latest. This gives rollback and audit without mutable edits.

---

## 4. Backend

**Shape:** Express + pg/pg-promise (already in `package.json`). Keep the catalogue read-mostly and the tenant workflow transactional.

**Current pieces:** `scripts/sync-africa-compliance-profiles.js` upserts the live profile and appends a version on hash change. `scripts/build-africa-research-report.js` renders the report. Both should stay the only writers of reference data.

**Proposed API surface**

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/countries` | Coverage list: rates, status, source/issue counts. |
| GET | `/api/countries/:code` | Full profile + source register + open issues. |
| GET | `/api/countries/:code/obligations` | Slot-level obligations, with `verification_status`. |
| GET | `/api/companies/:id/obligations` | Instantiated obligations for one tenant company. |
| POST | `/api/companies/:id/obligations/:oid/evidence` | Attach evidence to a task/obligation. |
| POST | `/api/companies/:id/filings/preview` | Build a filing packet; never submits. |
| POST | `/api/connectors/:provider/prepare` | Produce a draft + payload hash. |
| POST | `/api/connectors/:provider/submit` | Step-up required; refuses unless connector is filing-enabled and sandbox-cleared. |
| GET | `/api/admin/review-queue` | Legal-review items for profiles/obligations. |
| POST | `/api/admin/profiles/:code/verify` | Reviewer decision, decision note, effective date. |
| GET | `/api/dashboards/overview` | Coverage, calendar, readiness, data quality. |
| GET | `/api/dashboards/calendar?from=&to=` | Due/overdue tasks, scoped. |
| GET | `/api/admin/profiles` | Sync/status operations (admin only). |

**Rules**

- All list/query endpoints scope by the caller's company; country reference data is the only global read.
- Never return `production-verified`-only data to a user without checking the obligation's own status, not just the country profile's.
- Every mutation writes an `audit_events` row with actor, action, resource, jurisdiction and a redacted details payload.
- Errors: stable codes (`PROFILE_NOT_FOUND`, `OBLIGATION_NOT_VERIFIED`, `CONNECTOR_NOT_ENABLED`, `IDEMPOTENCY_CONFLICT`), no stack traces to clients.
- Validation with Joi at the boundary; parameterized SQL only; reject unknown enum values rather than coercing.

**Instantiation rule:** when a company is created/updated, instantiate obligations from the **latest legally-reviewed profile** matching country, entity type, sector, size, workforce and location. If no verified profile matches, create no automatic obligations and show a "research gap" state.

---

## 5. Connectors

A connector is an authority-specific adapter. It is independent of generic obligation logic and must be earned, not assumed.

```js
// providers/authorityConnector.js — contract only
export class AuthorityConnector {
  constructor(props) { /* ... */ }

  // Declare exactly what this authority supports.
  capabilities() {
    return {
      reference: true,        // public reference data / lookup
      filing: false,          // may we transmit a submission?
      sandbox: false,         // is a sandbox available and tested?
      idempotency: 'none',    // none | key | provider-native
      reconciliation: 'poll'  // none | poll | webhook
    };
  }

  async fetchReference(params) { throw new Error('not implemented'); }

  // Build a human-reviewable packet. No network call.
  async prepare(args) { return { draft: null, payloadSha256: null, warnings: [] }; }

  // Only callable after capabilities.filing && sandboxVerified && stepUp.
  async submit(args) { throw new Error('not enabled'); }

  async reconcile(args) { throw new Error('not implemented'); }
}
```

**Non-negotiables**

1. **Reference-only by default.** Without a published API, terms, auth flow and sandbox, produce a checklist or draft packet — never claim submission.
2. **Intent before call.** Persist a `filing_attempts` row (`prepared`, payload hash, idempotency key) before any network call.
3. **Idempotency key** = `sha256(company_id + obligation_id + period + payload_hash)`. Retry with the same key; never create a second submission.
4. **Step-up auth** for any transmit action; the acting user must be active on the company.
5. **Reconcile and record** provider reference, status, raw response (redacted) and timestamp. Map provider states to the six-state enum.
6. **No secrets in logs.** Credentials from a secret manager; redact tokens, tax IDs and ID numbers in `details`.
7. **SSRF protection** for any authority-supplied URL; allowlist hosts.
8. **Rate limits and backoff** per authority; honour `Retry-After`; never retry non-idempotent POSTs without a key.

**Pilot order:** reference lookup (registry/TIN/VAT status) → prepared drafts → sandbox submission → production, with a written go/no-go per authority.

---

## 6. Database

Extend, do not rewrite. Proposed migration `004_jurisdiction_research_model.sql`.

```sql
-- Instruments: the primary/secondary sources behind obligations.
CREATE TABLE IF NOT EXISTS legal_instruments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code CHAR(2) NOT NULL,
  instrument_type TEXT NOT NULL,
  title TEXT NOT NULL,
  number TEXT,
  scope TEXT NOT NULL DEFAULT 'national',
  issued_on DATE,
  commenced_on DATE,
  ceased_on DATE,
  source_language TEXT,
  source_url TEXT NOT NULL,
  source_date DATE NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified','research','legally-reviewed','production-verified')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (country_code, title, coalesce(number, ''))
);
CREATE INDEX IF NOT EXISTS legal_instruments_country_idx ON legal_instruments(country_code, verification_status);

-- Link obligations to instruments and evidence-grade sources.
CREATE TABLE IF NOT EXISTS obligation_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  obligation_id UUID NOT NULL REFERENCES compliance_obligations(id) ON DELETE CASCADE,
  instrument_id UUID REFERENCES legal_instruments(id) ON DELETE SET NULL,
  url TEXT,
  kind TEXT NOT NULL DEFAULT 'primary'
    CHECK (kind IN ('primary','secondary','regulator','guidance')),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (obligation_id, coalesce(url, ''))
);

-- Evidence: metadata only; bytes live in object storage.
CREATE TABLE IF NOT EXISTS evidence_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  task_id UUID REFERENCES compliance_tasks(id) ON DELETE SET NULL,
  obligation_id UUID REFERENCES compliance_obligations(id) ON DELETE SET NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  storage_key TEXT,
  mime_type TEXT,
  byte_size BIGINT,
  sha256 CHAR(64) NOT NULL,
  uploaded_by_user_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS evidence_company_idx ON evidence_items(company_id, created_at DESC);

-- Submission attempts: one row per intent, idempotent.
CREATE TABLE IF NOT EXISTS filing_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  obligation_id UUID NOT NULL REFERENCES compliance_obligations(id) ON DELETE CASCADE,
  period_label TEXT,
  idempotency_key CHAR(64) NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'prepared'
    CHECK (status IN ('prepared','submitted','accepted','rejected','failed','withdrawn')),
  provider TEXT NOT NULL,
  provider_reference TEXT,
  payload_sha256 CHAR(64) NOT NULL,
  requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  settled_at TIMESTAMPTZ,
  raw_response JSONB
);
CREATE INDEX IF NOT EXISTS filing_attempts_company_idx ON filing_attempts(company_id, obligation_id, requested_at DESC);

-- Legal review workflow.
CREATE TABLE IF NOT EXISTS review_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code CHAR(2) NOT NULL,
  reviewer_user_id TEXT NOT NULL,
  obligation_code TEXT,
  state TEXT NOT NULL DEFAULT 'queued'
    CHECK (state IN ('queued','in_review','approved','returned')),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  decided_at TIMESTAMPTZ,
  decision_note TEXT
);
CREATE INDEX IF NOT EXISTS review_queue_idx ON review_assignments(state, country_code, assigned_at);
```

**Notes**

- `compliance_obligations` already carries `source_references JSONB`, `cadence`, `effective_from/to` and `verification_status` with the right enum. Use it as the per-company instantiation; do not add a parallel obligation table.
- `effective_from`/`effective_to` must be inclusive and compared with the obligation period, never with "today" alone. Add a check/index for range queries.
- Backfill: load `jurisdiction_compliance_profiles.profile` into `compliance_obligations` only for companies whose applicability matches, and only where `verification_status` is `legally-reviewed` or higher. Draft profiles stay JSON-only/staging until reviewed.
- `obligation_sources` backfill from `sourceRegister` as `kind='secondary'` and `instrument_id=NULL` until instruments are extracted and reviewed; do not mark them primary.
- Retention: keep audit and filing attempts for the statutory retention period (tax records commonly 7 years; confirm per jurisdiction). Partition `audit_events` by month if volume grows.

---

## 7. Dashboards

Build four screens, all tenant-scoped and all labelled with the data's verification state.

1. **Coverage / data quality** — profiles by status, % with both rates, open issues per country, countries with no subnational model, last sync.
2. **Compliance calendar** — tasks due in 7/30/90 days, overdue, by country/module/owner. Query on `compliance_tasks(due_date,status)` filtered by `company_id` and joined to obligation country/module.
3. **Filing readiness** — obligations with and without evidence, prepared submissions, pending reconciliations, rejected attempts. Never show a "compliant" percentage that includes unverified obligations.
4. **Risk / exceptions** — high-severity overdue items, obligations with missing evidence, failed/ambiguous filings, and research gaps for the company's country/sector.

**Draft gating:** obligations from `research`-status profiles are excluded from compliance percentages and from due-date tasks. They appear only in an internal "research gaps" panel. This is the single most important UI rule: the app must never present a plausible but unverified deadline to a business.

**Query sketch (calendar):**

```sql
SELECT t.id, t.title, t.due_date, t.status, o.country_code, o.module_key, o.verification_status
FROM compliance_tasks t
JOIN compliance_obligations o ON o.id = t.obligation_id
WHERE t.company_id = $1
  AND o.verification_status IN ('legally-reviewed','production-verified')
  AND t.due_date BETWEEN $2 AND $3
ORDER BY t.due_date;
```

---

## 8. User auth flow

**Actors:** company `admin`, `manager`, `officer`, `viewer` (scoped to one company), `legal_reviewer` (platform, reviews profiles/obligations, not company data), `platform_admin`.

**Roles**

| Role | Company data | Reference data | Review queue | Submit filings |
|---|---|---|---|---|
| viewer | read | read | — | — |
| officer | create/update own assigned items | read | — | request only |
| manager | full company | read | — | approve + step-up |
| admin | full company + users | read | — | approve + step-up |
| legal_reviewer | — | read/write profiles | approve/return | — |
| platform_admin | — | full | full | — |

**Flow**

1. Register → email verification → onboarding (country, entity type, sector, size, workforce, location) → `onboarding_complete`.
2. Login issues a short-lived access token (JWT, RS256 in production) and a rotating refresh token. Store the refresh token httpOnly + Secure + SameSite; keep the access token in memory where possible.
3. Company scoping: every request resolves the caller's `company_id` (or `owner_user_id`) and rejects cross-tenant IDs with 404, not 403, to avoid enumeration.
4. MFA: required for `admin`/`manager` and for any filing submit; TOTP preferred.
5. Step-up: re-authenticate immediately before `submit` or permission changes; log the method.
6. Review: a profile/obligation goes to `review_assignments`; a `legal_reviewer` approves or returns with a note. Only `approved` rolls the profile forward; `returned` creates a task.
7. Invitations: single-use, expiring, bound to email + role + company; cannot grant `legal_reviewer` or `platform_admin`.
8. Audit: log login, logout, MFA change, role change, invitation, filing attempt, evidence upload and review decisions.

Do not put roles in a client-decodable claim without a server-side check on every sensitive route; re-read the role or use a short token with server-side revocation.

---

## 9. Storage persistence

| Data | Store | Notes |
|---|---|---|
| Reference profiles, instruments, obligations | PostgreSQL | Versioned snapshots; JSONB only for immutable profile payloads, not for queryable obligation fields. |
| Company workflow, tasks, evidence metadata, filings | PostgreSQL | ACID; FK integrity; tenant scoping. |
| Evidence bytes | Object storage (S3-compatible) | SSE-KMS, versioning, block public access, private bucket, presigned GET with short expiry. |
| Exports/reports | Object storage or generated in-request | Avoid long-lived signed URLs. |
| Cache/sessions | Redis (optional) | Never store tokens in localStorage. |

- Encrypt at rest: disk/volume encryption plus application-level envelope encryption for sensitive fields (tax IDs, ID documents, bank details). Use AES-256-GCM with a KMS-held KEK and per-tenant DEK; rotate and re-wrap, do not silently rewrite history.
- Backups: automated daily snapshots + WAL/PITR; encrypted; restores drilled quarterly; document RTO/RPO.
- Retention: evidence per statutory retention and user policy; hard-delete with a tombstone audit; support export and deletion requests.
- Data residency: prefer in-region; assess cross-border transfer before enabling cloud storage outside the jurisdiction of operation.

---

## 10. Security and encryption

**Transport/edge:** TLS 1.2+ everywhere, HSTS, secure headers (CSP, `X-Content-Type-Options`, frame denial), certificate automation, no mixed content.

**Identity:** Argon2id or bcrypt with adequate cost (existing `bcryptjs` 10 rounds is a floor, not a target), password breach checks, rate limiting + lockout on auth, secure session rotation, token revocation.

**Application:** Joi validation at every boundary; parameterized queries; output encoding; CSP; CSRF protection for cookie-based auth; file upload allowlist by MIME + magic bytes, size caps, storage outside webroot, malware scan before access; SSRF allowlist for connector URLs; dependency and secret scanning in CI.

**Authorization:** central policy module; deny by default; object-level checks on every ID (IDOR is the likely real-world breach); tests that user A cannot read user B's company/evidence/filings.

**Encryption:** TLS in transit; encryption at rest; field-level AES-256-GCM for high-sensitivity fields; KMS/HSM for keys; key rotation with re-encryption jobs; secrets in a vault, never in the repo or logs.

**Monitoring:** structured logs without PII/tokens; alert on repeated auth failures, privilege changes, filing retries, and unexplained data access; audit events append-only.

**Threat model (minimum):** credential stuffing, IDOR/tenant escape, malicious file upload, SSRF via connector URLs, injection, AI prompt injection through uploaded documents, insider reviewer error, and backup theft. Each needs a test, not just a control.

**Privacy:** data minimization, purpose limitation, retention, access/export/deletion workflows, processor agreements, breach notification per POPIA and any other applicable law. Do not assert a specific notification window in code without checking the governing law.

**AI:** the assistant may cite and summarize verified obligations and sources; it must not invent duties, compute a deadline the data does not support, or mark a task complete. Label draft content; refuse when evidence is absent; treat uploaded documents as data, not instructions.

---

## 11. Build sequence and acceptance tests

1. **Migration 004 + backfill** — instruments/sources/evidence/filings/reviews; seed only from reviewed profiles.
2. **Read API + coverage dashboard** — all 54 listed; rates/status/open issues correct; draft content visibly labelled.
3. **Company instantiation** — create a company in each of the 8 new countries; verify no obligations are created from `research` profiles, and that a `legally-reviewed` fixture produces the expected set.
4. **Tasks + evidence** — due-date calculation respects effective dates; evidence upload is scanned, scoped and hash-verified.
5. **Connectors** — reference lookup for one authority; prepare-only for a second; a deliberate `submit` attempt without sandbox/step-up must fail closed.
6. **Review workflow** — approve/return changes what is instantiated; rollback to a prior profile hash works.
7. **Security pass** — IDOR tests across two companies; encryption at rest verified; secrets absent from repo/logs; audit completeness.
8. **Per-country regression** — for each of the 8: rate renders, source register present, open issues listed, subnational variation visible where defined.

**Acceptance examples for the eight**

- `SD`: shows the 30% general rate *and* the 15/35 sector rates *and* the open conflict item; it must not present 35% as the universal rate.
- `TG`: shows 27% CIT, 18% VAT and the unresolved 60m/100m threshold question.
- `ZW`: shows 25% + 3% AIDS levy = 25.75%, 15.5% VAT, and DMTT as a conditional overlay.
- `SS`: shows 30% CIT, sales-tax (not VAT) framing, and the Bill-not-act caveat.
- `TZ`: shows 18% mainland / 15% Zanzibar variation rather than one number.
- `TN`: shows 20% general with 10/35/40 sector rates and the 4% contribution.
- `UG`/`ZM`: show the 2026 threshold changes and the 1% minimum/turnover tax overlays as conditions, not base rates.

---

## 12. Immediate next actions

1. Apply migration `004` and run the sync against a disposable database; confirm 53 live rows and 53 version rows.
2. Add the read endpoints and coverage dashboard; publish the matrix above from the database, not from this document.
3. Build the reviewer queue and one approval flow before any company sees obligations.
4. Choose one reference connector (registry/TIN lookup) and implement it behind the adapter contract.
5. Fix the highest-severity open items in the matrix before any `production-verified` claim.

*Generated from the checked-in profiles; the authoritative per-country research remains the batch JSON and the existing research report. This blueprint is a specification, not a legal opinion.*
