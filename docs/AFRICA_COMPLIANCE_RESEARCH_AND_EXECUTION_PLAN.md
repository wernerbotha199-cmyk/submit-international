# Africa compliance research and execution plan

Generated from the checked-in research profiles. Catalogue coverage: 54 jurisdictions; 53 non-South-African draft profiles; 0 non-South-African countries without a profile.

> **Publication gate:** This is a research index, not legal advice or a production compliance calendar. Drafts are not verified law. Do not rely on rates, deadlines, penalties, applicability, or filing procedures until the current consolidated law, commencement, official regulator instructions, and jurisdiction-specific applicability have been checked and independently reviewed. A missing value is unknown, not zero or “not applicable.”

South Africa remains the existing detailed product baseline. The 53 other profiles are stored in `submit-international-backend/src/data/compliance/africa-batch-001.json` through `africa-batch-011.json`; this report renders their recorded profile findings and verification gaps.

## Four country-wide research and delivery sweeps

Each sweep covers all 54 jurisdictions, including a regression pass over South Africa. They are sequential gates, not claims that all legal research is complete.

The machine-readable [country-by-country research handoff](AFRICA_RESEARCH_HANDOFF.csv) contains ten minimum research targets per country, expected evidence fields, and source standards. Rows linked to draft records are explicitly labelled research-only; unlinked rows remain not-started. Neither state represents verified legal obligations.

## Supplemental research inputs reviewed

The supplied `deep-research-report.md`, `deep-research-report-0-15-african-additions.md`, `deep-research-report-10-15-african-additions.md`, and `Executive Summary-African Expansion.pdf` were reviewed as discovery leads, not treated as legal authority. Their country-level figures generally lack directly linked, provision-specific sources, and the materials conflict on Comoros corporate tax (15% versus 35%), Republic of the Congo corporate-tax filing dates (end-June versus March/May), and Botswana corporate tax (25% in the executive summary versus 22% in the country note).

- The checked-in profiles retain disputed values as unknown/null and explicitly identify the related verification work; do not overwrite those safeguards with an attachment value.
- Botswana’s profile identifies the Income Tax, Tax Administration, and VAT Acts as Acts Nos. 13, 14, and 15 of 2026. The first two state a 1 July 2026 commencement date; S.I. No. 95 of 2026 brings the VAT Act into operation that day with specified exceptions. Rates, thresholds, detailed filing rules, and the remaining commencement-specific applications still require extraction. See the [official Botswana 2025/26 budget summary](https://www.gov.bw/sites/default/files/2025-03/key%20features%20of%20the%202025-2026%20Budget%20Speech%20FINAL.pdf) and the [2026 Acts index](https://elaws.gov.bw/historical-legislation/2026act/).
- Egypt’s profile records a reported 14% VAT rate but keeps current amendments, thresholds, and filing rules under verification. The [Egyptian Tax Authority’s VAT Law No. 67/2016](https://www.eta.gov.eg/sites/default/files/2024-02/Law-english-no.67-2016.pdf.pdf) and [executive regulations](https://www.eta.gov.eg/sites/default/files/2024-02/VAT-Executive-Regulations-English.pdf) are primary texts to reconcile; they do not validate the attachments’ other deadlines or 2025 regulatory claims by themselves.
- Narrative claims that country JSON, routes, tests, or a separate feature branch/PR were already created are not accepted as repository state. This report and its implementation notes are based on the checked-in files and checks performed for this work.

### Sweep 1 — Legal-source and jurisdiction foundation (54/54)

- For each country, identify the official company registrar, revenue authority, labour/OHS authority, social-insurance institutions, privacy regulator, AML supervisor/FIU, environmental and sector regulators, and local government tiers.
- Capture official gazette/consolidated laws, amendment and commencement dates, source language, stable URLs, source retrieval date, and the authority responsible for interpretation/enforcement.
- Distinguish national rules from federal/state/provincial/county/municipal rules; require business address, activity, legal form, workforce, and transaction attributes before applicability decisions.
- Current repo baseline: 53 research profiles exist, but source counts and evidence quality vary; several profiles explicitly have no source URL or outstanding primary-source gaps. South Africa is represented by its existing modules.

### Sweep 2 — Ten minimum obligation slots per country (54/54)

Use these as structured research slots; applicability, exact forms, thresholds, cadence, deadlines, and sanctions must be sourced country by country. Add obligations where the local model needs them; do not force a false universal rule.

The first-five research slice has draft records mapped to these slot counts: DZ 10/10, AO 10/10, BJ 10/10, BW 10/10, BF 10/10. These are structured research leads, not ten legally verified obligations; applicability, exact forms, thresholds, cadence, deadlines, commencement and sanctions remain unknown unless independently verified in the record. Other profiles are topic-level or partially normalized and still require slot-by-slot work.

1. Entity formation, tax identification, and registration/change filings.
2. Annual company returns, statutory registers, financial statements, and beneficial-owner filings where required.
3. Corporate income, turnover, or other direct business tax returns and payments.
4. VAT/GST/sales tax, indirect-tax registration, invoicing, and returns.
5. Payroll tax, PAYE/withholding, employee reporting, and remittance.
6. Social security, pension, health, and work-injury registration/contributions.
7. Employment contracts, wages, time/leave, records, and termination requirements.
8. Workplace OHS plus activity-triggered food hygiene/public-health controls.
9. Municipal/local business, premises, land-use, trading, and location-specific levies/permits.
10. Risk-based overlays: data protection, AML/CFT, sector licensing, customs, environment, accounting/audit, and penalty/appeal rules.

For every obligation, store a stable identifier, responsible entity, trigger/applicability predicate, required action or submission, official form/portal, recurrence and deadline rule (or explicitly unknown), source instrument and article, effective period, sanctions, owner, evidence checklist, confidence, review state, and last/next review date. The ten slots are a minimum scaffold, not a limit.

### Sweep 3 — Independent legal verification and operationalization (54/54)

- Validate every candidate against the current official primary text and current authority guidance; reconcile amendments, commencement, exemptions, thresholds, calendars, and penalties.
- Have jurisdiction-competent reviewers approve each rule. Preserve reviewer identity, evidence, changes, effective-dated versions, and superseded rules.
- Normalize only after verification into the shared obligation schema. Keep drafts searchable for research/AI with conspicuous draft labels, but prevent them creating due-date tasks or legal-compliance scores.
- Add contract tests for rule applicability, local variation, date calculations, effective-period boundaries, evidence links, and rollback to the prior version.

### Sweep 4 — Database, AI, dashboards, and safe connectors (54/54)

- Migrate the versioned country reference catalogue to PostgreSQL; seed idempotently; keep user/company completion, evidence, deadlines, and audit history tenant-scoped.
- Ground Emma-i with jurisdiction-specific retrieved sources and the selected business context. Return citations and source dates; label unknowns and stale evidence; do not let an LLM invent duties, calculate unsupported deadlines, or mark tasks complete.
- Populate dashboards, filing workflows, risk and maturity reports from verified rules plus user records/evidence, not from draft summaries alone.
- Integrate a government portal only when the authority publishes a usable API, terms and authentication flow are understood, and a sandbox/idempotency/retry/audit design has passed review. Until then, create human-reviewed filing checklists or drafts only; do not claim automated submissions.

## Architecture and publication gates

- **Canonical research:** version-controlled country profile files plus source registers; PostgreSQL reference tables hold versioned snapshots for runtime retrieval.
- **Company execution:** existing company, obligation, task, and audit-event tables remain the tenant-specific workflow layer. A country rule is instantiated for a company only after its applicability has been resolved.
- **Current AI grounding:** the backend supplies the selected country profile and uses keyword topic selection. It does not yet provide embeddings/vector search, live official-source retrieval, or document-grounded company compliance evaluation.
- **Target AI retrieval:** select by country, topic, entity, location, and effective date; cite source records; separate draft from verified content; refuse definitive answers when evidence is absent.
- **Connectors:** authority-specific adapters are independent of generic obligation logic. Each requires published endpoints, consented credentials, explicit user review, response reconciliation, idempotency, and auditable receipts.
- **Go-live gate:** all ten minimum obligations for the target company profile have traceable current primary sources, competent legal review, tests, localization, and operational owners. Non-reviewed rules stay research-only.

## Country-by-country findings

The entries below reproduce the country-specific authorities, frameworks, requirements, tax fields, source URLs, and open verification items already present in the draft research files. The cited material is not independently refreshed by this report generation.

## Algeria (DZ)

**Research batch:** AFRICA-001 · **Research date recorded:** 2026-12-05 · **Status:** `in-progress`

**Currency:** DZD
**Legal-source languages recorded:** Arabic, French

**Local-jurisdiction scope:**

  - **units:** 58 wilayas (provinces) and communes
  - **legalEffect:** Core company, tax, labour, social-security, AML and data-protection rules are national. Wilaya/commune-level administrative services, premises permissions, local hygiene/environmental requirements and sector permits may vary by location.
  - **jurisdictionCaptureRequired:**   - wilaya
  - commune
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local authority by-laws and permit schedules require location-specific primary-source verification; no province-specific tax rates are asserted.

### Normalized obligation research records

#### Register the business through the CNRC-managed company-creation portal

- **id:** DZ-S1-ENTITY-REGISTRATION
- **researchSlotId:** S1-entity-registration
- **category:** businessFormation
- **authority:** CNRC, coordinated with tax authorities, CNAS, CASNOS and ONS
- **applicability:** Applicants establishing an Algerian business, subject to legal-form and activity-specific rules.
- **trigger:** Starting a business or registering a new entity.
- **requiredAction:** Submit the electronic registration application and supporting documents; confirm the resulting trade-register extract and identification numbers.
- **formOrPortal:** https://aapi.dz/en/creation-dentreprise-en/
- **deadline:** AAPI guidance says the administrations validate and confirm a complete application within three days; this is a service-processing time, not an applicant filing deadline.
- **deadlineStatus:** Government guidance checked; the decree and exceptions still require review.
- **legalInstrument:** Executive Decree No. 23-169 of 24 April 2023; exact provisions pending.
- **sourceCitations:**   -   - **url:** https://aapi.dz/en/creation-dentreprise-en/
  - **citation:** AAPI company-creation guidance describes the CNRC-managed portal and a three-day administration validation/confirmation period.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-guidance-checked-primary-text-review-pending
- **evidenceConfidence:** medium
- **unresolvedQuestions:** Confirm legal forms, activity authorisations, fees, supporting evidence and decree provisions in current primary texts.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Verify annual registry, statutory-register and financial-statement filings

- **id:** DZ-S2-ANNUAL-RETURNS
- **researchSlotId:** S2-annual-returns
- **category:** businessFormation
- **authority:** CNRC and competent accounting/audit authorities
- **applicability:** Applicability depends on entity form, size, activity and current corporate law.
- **trigger:** Annual reporting cycle or a change to registered particulars.
- **requiredAction:** Determine whether annual returns, register updates, financial-statement filing or audit submissions apply; do not assume a filing or deadline until verified.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Not established from the official sources reviewed for this batch.
- **legalInstrument:** Commercial Code and applicable accounting/audit legislation; provisions pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** primary-source-review-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Obtain current CNRC rules and consolidated commercial/accounting texts, including due dates, exemptions and sanctions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Assess and file applicable business income taxes

- **id:** DZ-S3-DIRECT-TAX
- **researchSlotId:** S3-direct-tax
- **category:** tax
- **authority:** Direction Générale des Impôts (DGI)
- **applicability:** Business taxpayers under the applicable real, simplified or forfaitary tax regime.
- **trigger:** Taxable business activity and the applicable tax year or filing event.
- **requiredAction:** Identify the taxpayer's regime, calculate the applicable tax, and file required declarations using current DGI forms and instructions.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Taxpayer-specific dates and current 2026 changes require verification before use.
- **legalInstrument:** Income-tax legislation and current Finance Law; section-level mapping pending.
- **sourceCitations:**   -   - **url:** https://www.mfdgi.gov.dz/fr/professionnels/services-pro/regime-reel/ibs
  - **citation:** DGI official corporate income-tax guidance; current taxpayer-specific filing rules remain to be mapped.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-topic-source-identified-filing-calendar-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify current tax base, rates, thresholds, return dates, instalments, exceptions and penalties for the taxpayer's regime.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Register for and file applicable VAT returns

- **id:** DZ-S4-INDIRECT-TAX
- **researchSlotId:** S4-indirect-tax
- **category:** tax
- **authority:** Direction Générale des Impôts (DGI)
- **applicability:** Taxpayers required to register for VAT; regime and transaction exceptions apply.
- **trigger:** VAT registration criteria or the end of a reporting period.
- **requiredAction:** Confirm VAT registration status, apply the correct treatment to transactions, and file/pay the applicable return.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** For ordinary-regime taxpayers, the profile records a monthly G50 return generally due within the first 20 days of the following month; verify the taxpayer's regime and current official calendar.
- **deadlineStatus:** DGI VAT source identified; deadline is not safe for automation until taxpayer-specific confirmation.
- **legalInstrument:** VAT legislation and current Finance Law; exact provisions pending.
- **sourceCitations:**   -   - **url:** https://www.mfdgi.gov.dz/fr/professionnels/services-pro/regime-reel/la-taxe-sur-la-valeur-ajoutee
  - **citation:** DGI official VAT guidance; regime-specific returns and exceptions must be confirmed.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-topic-source-identified-regime-check-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify registration thresholds, exemptions, filing period, due date and payment rules against current law and taxpayer status.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Withhold and report employment income tax

- **id:** DZ-S5-PAYROLL-WITHHOLDING
- **researchSlotId:** S5-payroll-withholding
- **category:** payrollAndSocialSecurity
- **authority:** Direction Générale des Impôts (DGI)
- **applicability:** Employers paying employment income subject to withholding.
- **trigger:** Payroll payment and applicable monthly tax reporting.
- **requiredAction:** Calculate applicable payroll withholding, retain payroll evidence and submit the required declarations through the current DGI process.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Current withholding forms, cadence and remittance dates require verification.
- **legalInstrument:** Income-tax and withholding legislation; provisions pending.
- **sourceCitations:**   -   - **url:** https://www.mfdgi.gov.dz/fr/professionnels/services-pro/regime-reel/ibs
  - **citation:** DGI tax guidance is a source lead; payroll-specific rules have not been independently extracted.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** source-lead-payroll-rule-review-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify employee categories, taxable bases, rates, declarations, remittance dates and payroll-record retention.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Register employers and workers with the applicable social-security fund

- **id:** DZ-S6-SOCIAL-INSURANCE
- **researchSlotId:** S6-social-insurance
- **category:** payrollAndSocialSecurity
- **authority:** CNAS for salaried employees; CASNOS for non-salaried workers
- **applicability:** Employers with employees and persons conducting covered self-employed activities.
- **trigger:** Hiring the first employee, hiring an employee, or commencing self-employed activity.
- **requiredAction:** Complete the required activity and worker declarations and pay applicable contributions; use the relevant CNAS/CASNOS process.
- **formOrPortal:** https://aapi.dz/en/regimes-sociaux-en/
- **deadline:** AAPI guidance states activity and employee declarations within 10 days; contribution declarations within 30 days after month-end for employers with over nine employees or quarter-end for employers with fewer than ten.
- **deadlineStatus:** AAPI official guidance checked; reconcile all timing and exceptions against current statutes before automation.
- **legalInstrument:** Laws No. 83-11, 83-12, 83-13, 83-14 and 08-08; amendments include Law No. 04-17.
- **sourceCitations:**   -   - **url:** https://aapi.dz/en/regimes-sociaux-en/
  - **citation:** AAPI social-regime guidance identifies CNAS/CASNOS scope and declaration timelines; the page references the listed social-security laws.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-guidance-checked-statutory-reconciliation-pending
- **evidenceConfidence:** medium
- **unresolvedQuestions:** Confirm thresholds, all entity classes, contribution rates/bases, payment dates, forms and penalties in current legal texts.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Apply current employment terms and maintain required employee records

- **id:** DZ-S7-EMPLOYMENT
- **researchSlotId:** S7-employment
- **category:** employmentAndOhs
- **authority:** Labour inspectorate and competent social-protection authorities
- **applicability:** Employers and workers within the scope of Algerian labour legislation.
- **trigger:** Hiring, changing employment terms, managing working time/leave, or ending employment.
- **requiredAction:** Review contracts, pay, time, leave, worker representation, termination and employee records against the current consolidated labour rules.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No filing deadline asserted; specific notice periods and records require primary-text review.
- **legalInstrument:** Law No. 90-11 and amendments; current consolidated provisions pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** primary-source-review-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify current consolidated Labour Code, employer records, wage and working-time rules, notices, procedures and sanctions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Assess workplace safety, accident reporting and activity-specific hygiene duties

- **id:** DZ-S8-OHS-HYGIENE
- **researchSlotId:** S8-ohs-hygiene
- **category:** employmentAndOhs
- **authority:** Labour inspectorate and competent OHS, health and sector authorities
- **applicability:** Employers and operators whose workplace or regulated activity triggers safety, health or hygiene controls.
- **trigger:** Operating a workplace, a work accident, or conducting a regulated health/food activity.
- **requiredAction:** Identify required prevention, training, incident reporting, workplace controls and sector hygiene measures for the specific activity.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Incident and filing timelines are not verified in this research slice.
- **legalInstrument:** Occupational health and safety, workplace accident and sector-specific legislation; provisions pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** primary-source-review-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Map current OHS and hygiene texts, reportable events, forms, timelines, inspection powers and penalties.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Check wilaya and commune permits for the business address and activity

- **id:** DZ-S9-LOCAL-PERMITS
- **researchSlotId:** S9-local-permits
- **category:** sectorCustomsEnvironment
- **authority:** Relevant wilaya, commune and sector regulators
- **applicability:** Businesses whose premises, activity or sector require local or sectoral permission.
- **trigger:** Selecting premises, beginning a regulated activity, or changing location/activity.
- **requiredAction:** Identify and obtain applicable land-use, premises, trade, environmental, fire, waste and sector permissions for the exact locality.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Local permit calendars and fees are not verified.
- **legalInstrument:** Applicable national, wilaya, commune and sector rules; location-specific provisions pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** location-specific-primary-source-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Confirm the wilaya/commune and activity, then collect current permit schedules, forms, fees, renewals and appeal routes.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Assess data-protection, AML, customs and sector-specific overlays

- **id:** DZ-S10-RISK-OVERLAYS
- **researchSlotId:** S10-risk-overlays
- **category:** dataProtectionAndCyber
- **authority:** ANPDP, OC-PRALUTAB and competent sector/customs authorities
- **applicability:** Depends on personal-data processing, regulated-sector status, transactions and import/export activity.
- **trigger:** Processing personal data, conducting covered financial activity, or engaging in regulated trade.
- **requiredAction:** Determine which registration, governance, due-diligence, reporting, recordkeeping, transfer and permit duties apply; do not treat them as universal.
- **formOrPortal:** https://ocrc.gov.dz/en/legal-texts
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No general deadline asserted; overlay-specific filing dates require verification.
- **legalInstrument:** Law No. 18-07 as amended by Law No. 25-11; Law No. 05-01 as amended; sector laws pending.
- **sourceCitations:**   -   - **url:** https://douane.gov.dz/IMG/pdf/loi_18-07_du_24_07_2025_fr_dz.pdf
  - **citation:** Profile source for the 2025 amendment to Algeria's data-protection law; detailed provisions and commencement require review.
  -   - **url:** https://ocrc.gov.dz/en/legal-texts
  - **citation:** Official OCRC legal-texts index; sector-specific AML rules are not mapped by this index alone.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-framework-sources-detailed-scope-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Confirm current data-protection commencement/implementing rules and AML applicability by entity sector, including beneficial-owner duties.
- **publicationStatus:** research-only
- **automationEligible:** false


### Business registration and formation

- **authority:**   - Centre National du Registre du Commerce (CNRC)
  - Agence Algérienne de Promotion de l'Investissement (AAPI)
- **framework:**   - Commercial Code
  - Executive Decree 23-169 of 24 April 2023 (electronic company-creation portal)
- **requirements:**   - Choose legal form and business activity; regulated activities require competent-authority authorisation or provisional approval.
  - Register through the CNRC-managed electronic company-creation portal; the process coordinates CNRC, tax authorities, CNAS, CASNOS and ONS.
  - Obtain commercial-register extract and tax identification/fiscal card; premises proof and constitutive documents are part of the fiscal registration process.
  - Register with CNAS when employing at least one employee; self-employed persons fall within the non-salaried social-security system (CASNOS), subject to applicable rules.
- **changeNotifications:** Changes to registered corporate particulars and activity must be filed with the relevant registry/tax/social-security bodies; exact deadlines depend on the change and governing text and are not generalised here.
- **Research status:** `partially-verified-primary-government-guidance`

### Tax obligations

- **authority:** Direction Générale des Impôts (DGI); customs matters are administered by the customs authority.
- **corporateIncomeTax:**   - **rates:**   -   - **activity:** production of goods
  - **rate:** 19%
  -   - **activity:** construction, public works, hydraulics, tourism and thermal activities (travel agencies excluded)
  - **rate:** 23%
  -   - **activity:** other activities
  - **rate:** 26%
  - **notes:**   - Mixed-activity taxpayers allocate taxable profit among activities using the applicable turnover proportions.
  - A 10% reinvested-profit rate exists subject to statutory conditions, including qualifying reinvestment and asset-retention conditions.
  - **rate:** 19
  - **note:** 19% goods production, 23% construction/public works/tourism, 26% other activities (trade/services); 10% on reinvested profits; additional 10% on tobacco manufacturing. Returns by 30 April.
- **vat:**   - **rates:**   -   - **type:** standard
  - **rate:** 19%
  -   - **type:** reduced
  - **rate:** 9%
  - **filing:** For taxpayers under the ordinary regime, monthly G50 return and payment are generally due within the first 20 days of the following month. Specific regimes and transaction types differ.
  - **standardRate:** 19
  - **note:** 19% standard, 9% reduced; registration threshold depends on the actual/IFU regime; withholding 30% royalties/services, 15% dividends, 10% interest.
- **otherObligations:**   - Tax existence declaration generally within 30 days of commencement.
  - Monthly G50 declaration covers applicable VAT, instalments and withholding taxes.
  - Annual corporate income tax return and tax package generally due by 30 April; liquidation balance generally due by 20 May, subject to taxpayer type and current Finance Law.
- **regimes:**   - Régime réel
  - Régime simplifié where applicable
  - Impôt forfaitaire unique (IFU) subject to eligibility and turnover/activity rules; do not assume eligibility from turnover alone.
- **obligations:**   - Register with CNRC and AAPI (one-stop) for incorporation; obtain NIF and tax/VAT registration.
  - Apply sector CIT: 19% goods, 23% construction/tourism, 26% other; 10% reinvested-profit rate where eligible.
  - Register for VAT at 19% (9% reduced) and file by the applicable regime deadline.
  - Apply withholding: 30% royalties/services, 15% dividends and 10% interest, subject to the France treaty.
- **Research status:** `2026 rates confirmed via AAPI/UGGC; CNRC/APAPI workflow and 2026 finance-law changes to be transcribed`

### Payroll and social security

- **authorities:**   - CNAS (salaried employees)
  - CASNOS (non-salaried workers)
- **requirements:**   - Employer registration is required where at least one employee is employed.
  - Employees must be affiliated regardless of nationality, remuneration level, contract duration/form or activity, subject to statutory scope and applicable international arrangements.
  - Employers must report employment and remit social-security contributions; contribution rates, bases and due dates must be loaded from the current CNAS/CASNOS official schedules before calendar publication.
  - Payroll income tax withholding and monthly employee schedules apply.
- **Research status:** `registration-rule-verified-rates-and-deadlines-pending`

### Employment, health and safety

- **framework:**   - Labour Code (including Law 90-11 and amendments)
  - occupational health and safety legislation
  - workplace accident and occupational disease framework
- **requirements:**   - Written employment documentation, statutory working-time/leave/pay rules, worker representation and termination procedures must be checked against the current consolidated texts.
  - Employers have workplace health, safety and accident-reporting duties; exact sector-specific requirements and penalties remain to be transcribed from current official consolidated law.
- **enforcement:**   - Labour inspectorate and competent social-protection authorities
- **Research status:** `primary-consolidated-text-review-pending`

### Data protection and cyber

- **framework:**   - Law 18-07 of 10 June 2018, as amended by Law 25-11 of 24 July 2025
- **authority:** Autorité Nationale de Protection des Données à Caractère Personnel (ANPDP)
- **requirements:**   - Processing governance, data-subject rights, controller obligations, authorisation/declaration processes and cross-border transfers must be assessed under the amended law and implementing rules.
  - The 2025 amendment adds or changes definitions and provides for regional control/audit structures; the complete amended obligations and commencement details require clause-by-clause review.
- **Research status:** `amended-primary-law-identified-detailed-obligation-mapping-pending`

### AML and beneficial ownership

- **framework:**   - Law 05-01 of 6 February 2005 on prevention and fight against money laundering and terrorist financing, as amended
- **authority:** Organe de Prévention et de Lutte contre le Blanchiment d'Argent et le Financement du Terrorisme (OC-PRALUTAB) / competent financial intelligence and supervisory bodies
- **requirements:**   - AML/CFT duties are risk- and sector-dependent; customer due diligence, beneficial ownership, record retention, suspicious transaction reporting and internal controls must be mapped for each regulated entity type.
- **Research status:** `framework-identified-sector-obligations-pending`

### Accounting, audit and records

- **framework:**   - Algerian accounting financial system (SCF)
  - commercial and tax recordkeeping legislation
- **requirements:**   - Maintain statutory accounting records and annual financial statements; audit/commissariat aux comptes requirements depend on legal form, size and sector.
  - Exact filing, audit exemption and retention rules require current primary text review.
- **Research status:** `mapping-pending`

### Sector, customs and environment

- **requirements:**   - Import/export customs declarations, tariff classification, origin and valuation; licences for restricted goods.
  - Environmental impact assessment, waste, water, emissions and industrial permitting where the activity triggers sectoral rules.
  - Regulated professions and sectors require prior licences/approvals.
- **enforcement:**   - Customs administration
  - environmental inspectorates and competent sector regulators
  - wilaya/commune authorities for local permissions
- **Research status:** `activity-specific-research-pending`

### Enforcement and penalties

- **mechanisms:**   - Tax audits, reassessments, late-payment surcharges and tax collection procedures under the tax procedure framework.
  - Labour inspection and social-security contribution recovery.
  - ANPDP administrative measures and statutory penalties.
  - AML/CFT supervisory measures and criminal prosecution where applicable.
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No generic fine amount is supplied: penalty basis and amount must be tied to the breached provision, effective amendment and taxpayer/entity category.
- **Research status:** `penalty-matrix-pending`

### Open verification items

- Consolidated commercial code and CNRC filing/annual update duties.
- Current 2026 Finance Law and complete DGI filing calendar by regime.
- Current CNAS/CASNOS rates, ceilings, payment and reporting deadlines.
- Consolidated labour/OHS provisions and penalty schedule.
- Full Law 18-07 as amended in 2025 and ANPDP implementing decisions.
- AML rules by regulated sector and beneficial-owner register scope.
- SCF statutory accounts, audit thresholds, retention and publication rules.
- Wilaya/commune permits and local charges by activity.

### Source URLs recorded in the profile

- <https://aapi.dz/en/creation-dentreprise-en/>
- <https://aapi.dz/en/regimes-sociaux-en/>
- <https://aapi.dz/en/systeme-fiscal-en/>
- <https://companyformationwiki.com/company-formation/algeria/>
- <https://douane.gov.dz/IMG/pdf/loi_18-07_du_24_07_2025_fr_dz.pdf>
- <https://natlex.ilo.org/dyn/natlex2/r/natlex/fe/details?p3_isn=107253>
- <https://ocrc.gov.dz/en/legal-texts>
- <https://uggcafrica.com/investing-in-algeria/>
- <https://www.mfdgi.gov.dz/fr/professionnels/services-pro/regime-reel/ibs>
- <https://www.mfdgi.gov.dz/fr/professionnels/services-pro/regime-reel/la-taxe-sur-la-valeur-ajoutee>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Angola (AO)

**Research batch:** AFRICA-001 · **Research date recorded:** 2026-12-05 · **Status:** `in-progress`

**Currency:** AOA
**Legal-source languages recorded:** Portuguese

**Local-jurisdiction scope:**

  - **units:** 21 provinces and municipalities
  - **legalEffect:** Core corporate, tax, labour, social-security, AML and data-protection law is national. Provincial/municipal licensing, land-use, construction, sanitation, market and local administrative requirements may differ.
  - **jurisdictionCaptureRequired:**   - province
  - municipality
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local fee schedules and municipal permits need municipality-specific verification; no provincial corporate tax variation is asserted.

### Normalized obligation research records

#### Register a company and obtain tax identification

- **id:** AO-S1-ENTITY-REGISTRATION
- **researchSlotId:** S1-entity-registration
- **category:** businessFormation
- **authority:** Guiché Único da Empresa (GUE), Commercial Registry and Administração Geral Tributária (AGT)
- **applicability:** Persons establishing an Angolan entity; legal form, activity and sector authorisations affect the process.
- **trigger:** Establishing or changing a business.
- **requiredAction:** Confirm current GUE/registry steps, register constitutive documents and obtain the applicable NIF; verify supporting documents and amendments with the competent authority.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** The linked AGT legislation page is an official source locator, not a verified applicant filing calendar; deadline unknown.
- **legalInstrument:** Commercial Companies Law, Commercial Registry legislation and General Tax Code; current provisions pending extraction.
- **sourceCitations:**   -   - **url:** https://portaldocontribuinte.minfin.gov.ao/legislacao
  - **citation:** Official AGT taxpayer-portal legislation index; used as a legal-source locator only, not as evidence of specific registration deadlines.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-source-index-identified-primary-provisions-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify current registration steps, filings, fees, tax-ID requirements and effective provisions against official texts and GUE/AGT guidance.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Verify annual company returns, statutory registers and accounts

- **id:** AO-S2-ANNUAL-RETURNS
- **researchSlotId:** S2-annual-returns
- **category:** businessFormation
- **authority:** Commercial Registry and competent accounting/audit authorities
- **applicability:** Depends on legal form, entity classification, size, sector and current company/accounting rules.
- **trigger:** Annual reporting cycle or a change to registered particulars.
- **requiredAction:** Determine which annual registry returns, registers, financial statements, audit and beneficial-owner filings apply; do not assume a universal filing.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No filing date verified in the official sources linked for this batch.
- **legalInstrument:** Commercial Companies Law, Commercial Registry legislation and accounting/audit requirements; provisions pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** primary-source-review-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Identify current official legal texts, entity-specific exemptions, filing recipients, due dates, forms and sanctions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Determine and file applicable Industrial Tax

- **id:** AO-S3-DIRECT-TAX
- **researchSlotId:** S3-direct-tax
- **category:** tax
- **authority:** Administração Geral Tributária (AGT)
- **applicability:** Business taxpayers subject to Industrial Tax under the applicable regime; rates and computation vary by taxpayer/activity.
- **trigger:** Taxable business activity and the relevant tax-year or filing event.
- **requiredAction:** Determine taxpayer classification, taxable base and current return/payment obligations from the consolidated Code and applicable annual budget law.
- **formOrPortal:** https://portaldocontribuinte.minfin.gov.ao/legislacao
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Taxpayer-specific dates and current 2026 changes have not been verified.
- **legalInstrument:** General Tax Code and Industrial Tax Code, as amended; section-level mapping pending.
- **sourceCitations:**   -   - **url:** https://portaldocontribuinte.minfin.gov.ao/legislacao
  - **citation:** Official AGT legislation index identifies the authority's source collection; applicable tax provisions and calendar were not extracted.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-source-index-identified-rate-and-calendar-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify tax base, rates, thresholds, return dates, instalments, exemptions and penalties against current primary texts.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Assess VAT registration, invoicing and returns

- **id:** AO-S4-INDIRECT-TAX
- **researchSlotId:** S4-indirect-tax
- **category:** tax
- **authority:** Administração Geral Tributária (AGT)
- **applicability:** Persons carrying out taxable transactions, subject to statutory thresholds, regimes, exclusions and exemptions.
- **trigger:** Making taxable supplies or reaching an applicable registration trigger/reporting period.
- **requiredAction:** Confirm whether VAT registration and electronic-invoicing requirements apply, then determine the applicable invoicing, return and payment rules from current law.
- **formOrPortal:** https://portaldocontribuinte.minfin.gov.ao/legislacao
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No current official VAT deadline is established by the non-primary source noted in the profile; verify the enacted Code and 2026 amendments.
- **legalInstrument:** VAT Code and current annual budget law; provisions and commencement pending extraction.
- **sourceCitations:**   -   - **url:** https://portaldocontribuinte.minfin.gov.ao/legislacao
  - **citation:** Official AGT legislation index; third-party VAT summaries are not treated as legal verification.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-source-index-identified-vat-scope-and-calendar-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify registration thresholds, rates, exemptions, e-invoicing scope, reporting cadence, due dates and penalties from current official texts.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Withhold and report employment income tax

- **id:** AO-S5-PAYROLL-WITHHOLDING
- **researchSlotId:** S5-payroll-withholding
- **category:** payrollAndSocialSecurity
- **authority:** Administração Geral Tributária (AGT)
- **applicability:** Employers paying employment income within the applicable IRT rules and employee categories.
- **trigger:** Payroll payment and any statutory employer reporting period.
- **requiredAction:** Determine taxable remuneration, employee category, withholding, declarations and remittance obligations under the current tax rules.
- **formOrPortal:** https://portaldocontribuinte.minfin.gov.ao/legislacao
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Withholding cadence and remittance dates are not verified from primary text.
- **legalInstrument:** Personal Income Tax Code and General Tax Code, as amended; provisions pending.
- **sourceCitations:**   -   - **url:** https://portaldocontribuinte.minfin.gov.ao/legislacao
  - **citation:** Official AGT legislation index is a source locator; payroll-specific rules have not been independently extracted.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** source-index-identified-payroll-rules-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify employee categories, taxable bases, rates, exemptions, forms, remittance dates and records from current official texts.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Register covered employers and workers with INSS

- **id:** AO-S6-SOCIAL-INSURANCE
- **researchSlotId:** S6-social-insurance
- **category:** payrollAndSocialSecurity
- **authority:** Instituto Nacional de Segurança Social (INSS)
- **applicability:** Employers and workers within the statutory social-security scheme; scope and exceptions require confirmation.
- **trigger:** Commencing covered employment or another statutory affiliation event.
- **requiredAction:** Confirm employer and employee registration, contribution bases/rates, declarations and payment procedures with INSS and current legislation.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Registration and contribution dates are unknown in the official sources recorded for this topic.
- **legalInstrument:** Social Protection Bases Law and social-security implementing legislation; current provisions pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** authority-identified-primary-source-and-calendar-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Obtain current INSS official registration instructions, contribution schedules, deadlines, forms and applicable exceptions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Apply current employment terms and maintain required records

- **id:** AO-S7-EMPLOYMENT
- **researchSlotId:** S7-employment
- **category:** employmentAndOhs
- **authority:** Labour inspectorate and competent labour authorities
- **applicability:** Employers and workers within the scope of the General Labour Law and applicable special rules.
- **trigger:** Hiring, changing employment terms, managing employment or terminating a worker.
- **requiredAction:** Assess contracts, working time, remuneration, leave, termination, employee records and required notices against the current consolidated law.
- **formOrPortal:** https://www.lgt.gov.ao/wp-content/themes/Lei%20Geral%20do%20Trabalho/assets/pdf/LEI-GERAL-DO-TRABALHO-2023.pdf
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No generalized filing deadline asserted; notice and record periods require article-level review.
- **legalInstrument:** Law No. 12/23 of 27 December 2023 (General Labour Law); implementing rules pending.
- **sourceCitations:**   -   - **url:** https://www.lgt.gov.ao/wp-content/themes/Lei%20Geral%20do%20Trabalho/assets/pdf/LEI-GERAL-DO-TRABALHO-2023.pdf
  - **citation:** Government-hosted text of the 2023 General Labour Law; commencement, amendments and detailed employer duties still require review.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-primary-law-identified-commencement-and-duty-mapping-pending
- **evidenceConfidence:** medium
- **unresolvedQuestions:** Verify promulgation/commencement and amendments, then map contract, wage, time, leave, termination, record, notice and sanction provisions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Map occupational safety, injury reporting and activity-specific hygiene

- **id:** AO-S8-OHS-HYGIENE
- **researchSlotId:** S8-ohs-hygiene
- **category:** employmentAndOhs
- **authority:** Labour inspectorate and competent OHS, health and sector authorities
- **applicability:** Employers and operators whose workplace or regulated activity triggers safety, health or hygiene controls.
- **trigger:** Operating a workplace, work-related incident or carrying on a regulated activity.
- **requiredAction:** Identify applicable prevention, training, medical surveillance, incident reporting and sector hygiene duties from current official rules.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Incident classes, forms and reporting deadlines are not verified.
- **legalInstrument:** General Labour Law, occupational safety and health implementing legislation, and sector-specific rules; provisions pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** primary-source-review-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Locate current OHS texts and verify covered events, reporting timelines, required forms, inspection powers and sanctions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Check provincial and municipal permissions for the premises and activity

- **id:** AO-S9-LOCAL-PERMITS
- **researchSlotId:** S9-local-permits
- **category:** sectorCustomsEnvironment
- **authority:** Relevant provincial and municipal authorities and sector regulators
- **applicability:** Businesses whose address, premises or activity requires local or sector-specific authorisation.
- **trigger:** Selecting premises, starting a regulated activity or changing location/activity.
- **requiredAction:** Identify applicable land-use, premises, trade, construction, environmental, health and sector permits for the exact municipality.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Local permit calendars, fees and renewal periods are unknown.
- **legalInstrument:** Applicable national, provincial, municipal and sector rules; location-specific sources pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** location-specific-primary-source-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Capture province, municipality and activity, then verify official permit schedules, forms, fees, renewal rules and appeals.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Assess data-protection, AML, customs and sector overlays

- **id:** AO-S10-RISK-OVERLAYS
- **researchSlotId:** S10-risk-overlays
- **category:** dataProtectionAndCyber
- **authority:** Agência de Protecção de Dados (APD), UIF and competent sector/customs authorities
- **applicability:** Depends on personal-data processing, obliged-entity/sector status, transactions and import/export activity.
- **trigger:** Processing personal data, conducting covered financial activity or engaging in regulated trade.
- **requiredAction:** Determine applicable registration, governance, due-diligence, reporting, recordkeeping, transfer and permit duties; do not treat them as universal.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No general deadline asserted; overlay-specific filing dates require primary-source verification.
- **legalInstrument:** Data Protection Law No. 22/11; AML Law No. 5/20, as amended; customs and sector legislation; provisions pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** frameworks-identified-official-text-and-sector-scope-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify current consolidated data-protection/AML texts, commencement and implementing rules, sector scope and any beneficial-owner register duties.
- **publicationStatus:** research-only
- **automationEligible:** false


### Business registration and formation

- **authorities:**   - Guiché Único da Empresa (GUE)
  - Conservatória do Registo Comercial
  - Administração Geral Tributária (AGT)
- **framework:**   - Commercial Companies Law
  - Commercial Registry legislation
  - General Tax Code (Lei 21/14, as amended)
- **requirements:**   - Select company form, prepare and register constitutive documents and obtain commercial registration.
  - Obtain NIF and complete tax registration; regulated activities require prior sector authorisation.
  - Maintain required corporate books, registered particulars and statutory accounts.
- **Research status:** `framework-identified-operational-checklist-pending`

### Tax obligations

- **authority:** Administração Geral Tributária (AGT)
- **corporateIncomeTax:**   - **headlineRate:** 25%
  - **scope:** Industrial Tax (Imposto Industrial) applies to qualifying business profits; tax regimes, special sectors and incentives may alter the computation or rate.
  - **rate:** 25
  - **note:** 25% standard industrial/corporate tax; 35% for banking, insurance, telecommunications and oil companies. Oil and mining have separate fiscal regimes; priority-zone and sector reliefs apply.
- **vat:**   - **headlineStandardRate:** 14%
  - **otherRates:**   - Reduced and zero/exempt treatments apply to specified supplies; check the current VAT Code and 2026 Budget amendments.
  - **standardRate:** 14
  - **note:** IVA 14% standard; 5% reduced on certain industrial equipment imports/transfers; exports zero-rated. Monthly electronic returns are due the last business day of the following month for general-regime taxpayers with turnover of Kz 350 million or more.
- **invoicing:**   - From January 2026, large taxpayers and suppliers to the State are required to issue e-invoices under the applicable regime.
  - Transactions of AOA 25 million or more must be documented through electronic invoicing or the Taxpayer Portal under the rules described by AGT guidance and current implementing law.
  - Non-compliant invoices can trigger fines, denial of expense deduction and autonomous taxation; buyer input VAT deduction may also be denied.
- **obligations:**   - Register with the Commercial Registry through the Guiche Unique da Empresa (GUE); fee Kz 11,000 for an Lda and Kz 41,000 for an SA, with SA share capital of about USD 20,000.
  - Register with the Autoridade Tributaria (AGT) for NIF and corporate tax/IVA, and with INSS as an employer.
  - Register the investment with AIPEX to secure repatriation rights and incentive eligibility.
  - Apply withholding: 10% on dividends to non-residents; confirm services/royalties and the 35% sector rates.
  - Maintain organised accounting (subsidiaries and branches cannot use the simplified regime) and file monthly IVA and annual tax returns.
- **Research status:** `2026 rates confirmed across 2026 sources; GUE/AIPEX workflow and sector regimes still to be transcribed`

### Payroll and social security

- **authority:** Instituto Nacional de Segurança Social (INSS)
- **requirements:**   - Register employer and employees with INSS; calculate and remit employer/employee contributions under current contribution base and rate rules.
  - Withhold and remit employment income tax (IRT) under applicable employee category and progressive tables.
  - Maintain payroll records and submit applicable monthly and annual declarations.
- **Research status:** `rates-ceilings-deadlines-and-forms-pending-primary-verification`

### Employment, health and safety

- **framework:**   - Lei n.º 12/23, de 27 de Dezembro — Lei Geral do Trabalho
  - occupational safety and health implementing legislation
- **requirements:**   - The 2023 General Labour Law applies to employment contracts between individuals and public/private/mixed companies, cooperatives, social organisations and other listed employers.
  - Map contract types, probation, working time, leave, remuneration, disciplinary process, termination, collective relations and special categories from the full law.
  - OHS risk prevention, training, protective equipment, medical surveillance and accident reporting must be mapped to applicable sectoral rules.
- **Research status:** `primary-labour-law-verified-detailed-obligation-extraction-pending`

### Data protection and cyber

- **framework:**   - Law 22/11 on personal data protection
  - Law 23/11 on communications and information society services, and related implementing instruments (verify current consolidation)
- **authority:** Agência de Protecção de Dados (APD)
- **requirements:**   - Controller/processor obligations, legal basis, notices, data-subject rights, security, international transfers, registration/authorisation and breach response must be extracted from current consolidated law and APD regulations.
- **Research status:** `framework-identification-and-current-amendment-check-pending`

### AML and beneficial ownership

- **framework:**   - Law 5/20 on prevention and combat of money laundering, terrorist financing and proliferation financing, as amended
- **authority:** Unidade de Informação Financeira (UIF) and sector supervisors
- **requirements:**   - Obliged entities require risk assessment, customer identification and due diligence, beneficial-owner identification, record retention, ongoing monitoring, internal controls and suspicious transaction reporting. Applicability varies by sector.
- **Research status:** `primary-current-text-and-sector-matrix-pending`

### Accounting, audit and records

- **framework:**   - Angolan General Accounting Plan (PGCA) and statutory accounting/audit requirements
- **requirements:**   - Accounting framework and audit requirements depend on entity classification, size, sector and regulatory status. Annual financial statements and tax reconciliation obligations must be captured with exact filing deadlines.
- **Research status:** `thresholds-and-filing-calendar-pending`

### Sector, customs and environment

- **requirements:**   - Customs Code and tariff requirements for import/export, customs valuation, origin and licences.
  - Environmental licensing and environmental impact assessment for prescribed projects; waste, water and emissions controls as applicable.
  - Oil, gas, mining, banking, insurance, telecoms, construction and public procurement have additional sector-specific authorisations and reporting.
- **enforcement:**   - AGT/customs
  - environmental authority
  - sector regulators and provincial/municipal authorities
- **Research status:** `sector-specific-research-pending`

### Enforcement and penalties

- **mechanisms:**   - AGT audits, assessments, tax enforcement and invoice-compliance penalties.
  - Labour inspection and administrative sanctions under the 2023 Labour Law.
  - INSS contribution assessment and recovery.
  - APD supervisory and enforcement powers.
  - UIF and sector-supervisor AML/CFT sanctions and criminal referral.
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **Research status:** `current-offence-and-penalty-matrix-pending`

### Open verification items

- Current 2026 OGE amendments and consolidated Industrial Tax, VAT and General Tax Codes.
- AGT 2026 filing calendar by tax regime and taxpayer classification.
- Exact e-invoicing scope, threshold, exceptions and penalties in primary instruments.
- INSS contribution rates, ceilings, due dates and registration steps.
- Full extraction of Law 12/23 including employer records, inspection powers and sanctions.
- Current APD law and cross-border transfer requirements.
- Current Law 5/20 AML/CFT text and beneficial-owner filings.
- Accounting/audit thresholds and sector-specific municipal permits.

### Source URLs recorded in the profile

- <https://a-tla.org/country/angola>
- <https://companyformationwiki.com/company-formation/angola/>
- <https://lexafrica.com/insights/doing-business-in-angola/>
- <https://portaldocontribuinte.minfin.gov.ao/legislacao>
- <https://remotepeople.com/countries/angola/company-registration/>
- <https://taxsummaries.pwc.com/Angola/Corporate/Tax-administration>
- <https://taxsummaries.pwc.com/angola/corporate/taxes-on-corporate-income>
- <https://www.elibrary.imf.org/view/journals/002/2026/094/article-A001-en.xml>
- <https://www.lgt.gov.ao/wp-content/themes/Lei%20Geral%20do%20Trabalho/assets/pdf/LEI-GERAL-DO-TRABALHO-2023.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Benin (BJ)

**Research batch:** AFRICA-001 · **Research date recorded:** 2026-12-05 · **Status:** `in-progress`

**Currency:** XOF
**Legal-source languages recorded:** French

**Local-jurisdiction scope:**

  - **units:** 12 departments and communes
  - **legalEffect:** Company, tax, labour, social-security, AML and data-protection frameworks are primarily national and also shaped by OHADA regional business law. Commune-level operating permissions, local taxes, market/occupation permits and land-use requirements may vary.
  - **jurisdictionCaptureRequired:**   - department
  - commune
  - businessAddress
  - regulatedActivity
  - **regionalLaw:**   - OHADA Uniform Acts, including commercial companies and economic interest groups, commercial law, security interests and accounting.
  - **subnationalRuleStatus:** Commune-specific authorisations and local charges require local authority verification; no departmental corporate tax differences are asserted.

### Normalized obligation research records

#### Formalize the business and obtain RCCM and IFU registrations

- **id:** BJ-S1-ENTITY-REGISTRATION
- **researchSlotId:** S1-entity-registration
- **category:** businessFormation
- **authority:** APIEx/GUFE, RCCM and Direction Générale des Impôts (DGI)
- **applicability:** Persons establishing an enterprise in Benin; required steps depend on legal form and regulated activity.
- **trigger:** Starting a business or changing registered particulars.
- **requiredAction:** Use the one-stop formalization guidance to identify current registration documents and confirm RCCM, IFU and any sector approvals with the competent authority.
- **formOrPortal:** https://entreprendre.bj/en/guides/creer/creer-entreprise-benin-en-ligne/
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** The linked business-creation guide describes a formalization route; a statutory deadline was not verified.
- **legalInstrument:** OHADA Uniform Acts on Commercial Companies and General Commercial Law; national registry/tax provisions pending.
- **sourceCitations:**   -   - **url:** https://entreprendre.bj/en/guides/creer/creer-entreprise-benin-en-ligne/
  - **citation:** Government-supported Benin business portal guide for online company creation; it is procedural guidance, not a complete statement of legal provisions or deadlines.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** government-supported-guidance-checked-primary-law-mapping-pending
- **evidenceConfidence:** medium
- **unresolvedQuestions:** Verify current one-stop process, legal-form requirements, fees, supporting evidence, changes/closure filings and governing provisions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Verify annual company returns, statutory registers and accounts

- **id:** BJ-S2-ANNUAL-RETURNS
- **researchSlotId:** S2-annual-returns
- **category:** businessFormation
- **authority:** RCCM, competent tax authorities and OHADA corporate/accounting authorities
- **applicability:** Depends on company form, size, accounting regime, sector and applicable OHADA/national rules.
- **trigger:** Annual reporting cycle or a change to registered particulars.
- **requiredAction:** Determine which annual registry updates, statutory registers, financial statements, audit and beneficial-owner disclosures apply; do not assume a universal return.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No filing date verified in the official sources linked for this batch.
- **legalInstrument:** OHADA Uniform Acts on Commercial Companies and Accounting Law/Financial Reporting; current provisions pending extraction.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** primary-source-review-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Obtain current official OHADA and Benin sources for filing recipients, due dates, exemptions, audit thresholds and sanctions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Determine and file applicable business-profit taxes

- **id:** BJ-S3-DIRECT-TAX
- **researchSlotId:** S3-direct-tax
- **category:** tax
- **authority:** Direction Générale des Impôts (DGI)
- **applicability:** Taxable businesses under the legal-form and tax regimes described by the current CGI.
- **trigger:** Taxable business activity and the relevant tax-year or filing event.
- **requiredAction:** Determine the applicable regime, tax base, rate, return and payment obligations from the current 2026 CGI and Finance Law.
- **formOrPortal:** https://api.impots.bj/media/6984ebbbb7bc0_B%C3%A9nin-Code%20G%C3%A9n%C3%A9ral%20des%20Imp%C3%B4ts%202026.pdf
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Rates, taxpayer-specific filing dates and payment dates have not yet been extracted.
- **legalInstrument:** Code Général des Impôts 2026 (Law No. 2021-15, as amended); chapter and article mapping pending.
- **sourceCitations:**   -   - **url:** https://api.impots.bj/media/6984ebbbb7bc0_B%C3%A9nin-Code%20G%C3%A9n%C3%A9ral%20des%20Imp%C3%B4ts%202026.pdf
  - **citation:** DGI-hosted 2026 General Tax Code PDF identified in the profile; relevant rates, provisions and filing calendar remain to be extracted and checked.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-primary-code-identified-rate-and-calendar-pending
- **evidenceConfidence:** medium
- **unresolvedQuestions:** Verify tax regimes, bases, rates, thresholds, return dates, instalments, exemptions and sanctions in the current code and Finance Law.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Assess VAT registration, invoicing and returns

- **id:** BJ-S4-INDIRECT-TAX
- **researchSlotId:** S4-indirect-tax
- **category:** tax
- **authority:** Direction Générale des Impôts (DGI)
- **applicability:** Persons carrying out taxable economic transactions, subject to statutory thresholds, exclusions and optional-registration rules.
- **trigger:** Making taxable supplies or reaching an applicable registration/reporting trigger.
- **requiredAction:** Confirm VAT status and apply the current CGI rules for registration, invoicing, return and payment; do not presume every business must register.
- **formOrPortal:** https://api.impots.bj/media/6984ebbbb7bc0_B%C3%A9nin-Code%20G%C3%A9n%C3%A9ral%20des%20Imp%C3%B4ts%202026.pdf
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Thresholds, return frequency and due dates remain unverified at article level.
- **legalInstrument:** Code Général des Impôts 2026, VAT provisions; section-level mapping pending.
- **sourceCitations:**   -   - **url:** https://api.impots.bj/media/6984ebbbb7bc0_B%C3%A9nin-Code%20G%C3%A9n%C3%A9ral%20des%20Imp%C3%B4ts%202026.pdf
  - **citation:** DGI-hosted 2026 General Tax Code PDF; VAT scope and threshold references are identified in the profile but have not been independently transcribed here.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-primary-code-identified-vat-calendar-pending
- **evidenceConfidence:** medium
- **unresolvedQuestions:** Verify thresholds, rates, taxable/exempt supplies, invoicing, filing cadence, payment dates, exemptions and sanctions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Withhold and report salary income tax

- **id:** BJ-S5-PAYROLL-WITHHOLDING
- **researchSlotId:** S5-payroll-withholding
- **category:** payrollAndSocialSecurity
- **authority:** Direction Générale des Impôts (DGI)
- **applicability:** Employers paying salary income subject to ITS and associated payroll levies under the applicable rules.
- **trigger:** Payroll payment and any statutory employer reporting period.
- **requiredAction:** Determine employee categories, taxable bases, withholding, employer levies and declarations under the current CGI.
- **formOrPortal:** https://api.impots.bj/media/6984ebbbb7bc0_B%C3%A9nin-Code%20G%C3%A9n%C3%A9ral%20des%20Imp%C3%B4ts%202026.pdf
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Monthly rules are noted in the profile, but forms, payment dates and exceptions remain to be verified in the code.
- **legalInstrument:** Code Général des Impôts 2026, salary-income and employer-withholding provisions; article mapping pending.
- **sourceCitations:**   -   - **url:** https://api.impots.bj/media/6984ebbbb7bc0_B%C3%A9nin-Code%20G%C3%A9n%C3%A9ral%20des%20Imp%C3%B4ts%202026.pdf
  - **citation:** DGI-hosted 2026 General Tax Code PDF identified as the primary text; payroll rates, forms and filing dates have not been extracted.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-primary-code-identified-payroll-calendar-pending
- **evidenceConfidence:** medium
- **unresolvedQuestions:** Verify applicable employee categories, tax bases, rates, exemptions, forms, remittance dates and records from current official law.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Notify CNSS and affiliate covered employees

- **id:** BJ-S6-SOCIAL-INSURANCE
- **researchSlotId:** S6-social-insurance
- **category:** payrollAndSocialSecurity
- **authority:** Caisse Nationale de Sécurité Sociale (CNSS)
- **applicability:** Employers and employees within the statutory Benin social-security scheme; exceptions and timing require confirmation.
- **trigger:** Employing covered staff or another statutory affiliation event.
- **requiredAction:** Confirm employer notification, worker affiliation, contributions and declaration/payment process with CNSS and current legislation.
- **formOrPortal:** https://ccib.bj/en/pages/effectuer-ses-formalites-de-creation
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** One-stop guidance identifies employer notification as a formalization step; statutory contribution and filing dates are not verified.
- **legalInstrument:** Benin social-security legislation and applicable CNSS rules; current provisions pending extraction.
- **sourceCitations:**   -   - **url:** https://ccib.bj/en/pages/effectuer-ses-formalites-de-creation
  - **citation:** Chamber of Commerce guidance describes employer notification in the business-creation process; it is not primary legislation and does not establish current contribution dates.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** procedural-guidance-identified-primary-contribution-schedule-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify current CNSS official registration instructions, rates, ceilings, payment due dates, forms and exceptions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Apply current employment terms and maintain required records

- **id:** BJ-S7-EMPLOYMENT
- **researchSlotId:** S7-employment
- **category:** employmentAndOhs
- **authority:** Inspection du Travail / Direction Générale du Travail
- **applicability:** Employers and workers within the scope of Benin's Labour Code and implementing rules.
- **trigger:** Hiring, changing employment terms, managing working conditions or termination.
- **requiredAction:** Assess contracts, wages, hours, leave, termination, employee records, notices and inspection requirements against current consolidated law.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No generalized filing or notice deadline verified in the sources linked for this batch.
- **legalInstrument:** Law No. 2017-05 of 29 August 2017 (Labour Code) and implementing decrees; current consolidation pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** framework-identified-primary-consolidation-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Obtain current Labour Code and decrees, minimum-wage rules, records, notices, procedures and sanctions from official sources.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Map occupational safety, injury reporting and activity-specific hygiene

- **id:** BJ-S8-OHS-HYGIENE
- **researchSlotId:** S8-ohs-hygiene
- **category:** employmentAndOhs
- **authority:** Labour inspectorate and competent OHS, health and sector authorities
- **applicability:** Employers and operators whose workplace or regulated activity triggers safety, health or hygiene controls.
- **trigger:** Operating a workplace, workplace incident or conducting a regulated activity.
- **requiredAction:** Identify prevention, training, incident reporting, workplace hygiene and sector-specific public-health duties from current official rules.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Covered incidents, forms and reporting deadlines are not verified.
- **legalInstrument:** Labour Code, OHS implementing rules and sector-specific health legislation; provisions pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** primary-source-review-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Locate current OHS/hygiene texts and verify event scope, reporting timelines, forms, inspection powers and sanctions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Check commune permissions for premises and regulated activity

- **id:** BJ-S9-LOCAL-PERMITS
- **researchSlotId:** S9-local-permits
- **category:** sectorCustomsEnvironment
- **authority:** Relevant commune authorities and sector regulators
- **applicability:** Businesses whose address, premises or activity requires local or sector-specific authorisation.
- **trigger:** Selecting premises, commencing a regulated activity or changing location/activity.
- **requiredAction:** Identify applicable land-use, premises, trade, market, environmental, health and local-tax permissions for the exact commune.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Commune-specific permit calendars, fees and renewal periods are unknown.
- **legalInstrument:** Applicable national, commune and sector rules; location-specific sources pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** location-specific-primary-source-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Capture commune and activity, then verify official permit schedules, forms, fees, renewal rules and appeals.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Assess data-protection, AML, customs and sector overlays

- **id:** BJ-S10-RISK-OVERLAYS
- **researchSlotId:** S10-risk-overlays
- **category:** dataProtectionAndCyber
- **authority:** APDP, CENTIF-Bénin, DGI and competent sector/customs authorities
- **applicability:** Depends on personal-data processing, obliged-entity/sector status, beneficial-owner disclosure, transactions and trade activity.
- **trigger:** Processing personal data, conducting covered financial activity or engaging in regulated trade.
- **requiredAction:** Determine applicable processing formalities, due diligence, beneficial-owner disclosure, reporting, recordkeeping and trade permits; do not treat them as universal.
- **formOrPortal:** https://api.impots.bj/media/6984ebbbb7bc0_B%C3%A9nin-Code%20G%C3%A9n%C3%A9ral%20des%20Imp%C3%B4ts%202026.pdf
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No general deadline asserted; overlay-specific filing dates and the public-register scope require verification.
- **legalInstrument:** Digital Code Law No. 2017-20, WAEMU AML/CFT instruments and Benin implementation, OHADA/company rules and 2026 CGI; provisions pending.
- **sourceCitations:**   -   - **url:** https://api.impots.bj/media/6984ebbbb7bc0_B%C3%A9nin-Code%20G%C3%A9n%C3%A9ral%20des%20Imp%C3%B4ts%202026.pdf
  - **citation:** DGI-hosted 2026 CGI is identified in the profile as requiring beneficial-owner identity/address at tax registration; this does not establish a universal public beneficial-owner register or data-protection/AML filing deadlines.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** limited-tax-disclosure-source-identified-other-overlays-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify current Digital Code/APDP rules, AML transposition/CENTIF processes, beneficial-owner scope, customs duties and sector triggers.
- **publicationStatus:** research-only
- **automationEligible:** false


### Business registration and formation

- **authorities:**   - Agence de Promotion des Investissements et des Exportations (APIEx)
  - Guichet Unique de Formalisation des Entreprises (GUFE)
  - RCCM
- **framework:**   - OHADA Uniform Act relating to Commercial Companies and Economic Interest Groups
  - OHADA Uniform Act on General Commercial Law
- **requirements:**   - Use the GUFE/APIEx one-stop-shop route for business creation.
  - Obtain RCCM registration and Identifiant Fiscal Unique (IFU).
  - Where staff are employed, obtain CNSS employer notification and complete the labour existence declaration.
  - Commercial/importer professional cards and sector licences may be required depending on activity.
- **Research status:** `government-supported-one-stop-shop-guidance-verified`

### Tax obligations

- **authority:** Direction Générale des Impôts (DGI)
- **primaryLaw:** Code Général des Impôts 2026 (Law 2021-15 of 23 December 2021, as amended by subsequent Finance Laws)
- **corporateIncomeTax:**   - **scope:** The 2026 CGI identifies taxable company forms and business-profit regimes; rates, minimum tax and incentives depend on legal form, activity and regime and must be calculated from the applicable chapter and Finance Law.
  - **rate:** 30
  - **note:** 30% standard CIT; 25% for industrial companies (excluding extractive) and private schools; 35-45% for oil exploration/production and hydrocarbons. Minimum tax 1% of collectible income (3% construction), floor XOF 250,000.
- **vat:**   - **scope:** VAT applies to persons carrying out taxable economic transactions independently, habitually or occasionally, for consideration. Thresholds/exclusions and optional registration are specified in the 2026 CGI; do not assume universal registration.
  - **standardRate:** 18
  - **note:** 18% single VAT; exports zero-rated; banking/insurance and certain agricultural exports exempt. Registration threshold XOF 50,000,000; returns by the 10th of the following month.
- **taxpayerIdentification:**   - Taxable natural and legal persons must request the unique tax identification number and provide a location plan.
  - The 2026 CGI requires beneficial-owner name and address information at tax registration.
  - IFU must appear on specified administrative, tax/customs and commercial documents; changes to listed company particulars are generally to be declared within 30 days.
- **payroll:**   - Salary income is subject to ITS; employers must calculate and withhold tax under the applicable monthly rules.
  - The CGI also provides for employer payroll levies and withholding taxes; apply the correct base and exemptions.
- **obligations:**   - Register with APIEx (one-stop, fully online), which files with the RCCM; obtain NIF and tax/VAT registration.
  - Register with DGI for company tax and file annual returns within four months of fiscal year end.
  - Pay the minimum tax of 1% of collectible income (3% construction, floor XOF 250,000).
  - Apply withholding: 20% services/royalties, 5-15% dividends and 15% interest, subject to treaty relief.
  - Check free-zone/industrial-zone incentives (up to 10-year CIT exemption) and the 35-45% extractive rates.
- **Research status:** `2025 Code/2026 Finance Law rates confirmed; APIEx workflow and free-zone/incentive rules to be transcribed`

### Payroll and social security

- **authority:** Caisse Nationale de Sécurité Sociale (CNSS)
- **requirements:**   - Employer registration is part of the one-stop formalisation flow and employer notification is required from first employee.
  - Affiliation and contributions apply under the CNSS statutory social-security scheme; contribution rates, bases, ceilings, monthly due dates and benefits must be taken from current CNSS schedules.
  - Employment existence declaration with the competent labour authority is part of employer setup.
- **Research status:** `registration-step-verified-rates-and-reporting-calendar-pending`

### Employment, health and safety

- **framework:**   - Labour Code, Law 2017-05 of 29 August 2017
  - implementing decrees and occupational health/safety rules
- **requirements:**   - Employment contracts, working conditions, working time, leave, wages, worker representation, termination and labour inspection obligations apply nationally.
  - Employer declaration and employee registration requirements must be observed.
  - OHS risk assessment, workplace hygiene and accident reporting obligations require implementing-text extraction.
- **enforcement:**   - Inspection du Travail / Direction Générale du Travail
- **Research status:** `framework-identified-current-decrees-and-sanctions-pending`

### Data protection and cyber

- **framework:**   - Law 2017-20 on the Digital Code, as amended
- **authority:** Autorité de Protection des Données Personnelles (APDP)
- **requirements:**   - Personal-data processing, controller obligations, prior formalities, data-subject rights, security and international transfers must be mapped to current Digital Code and APDP decisions.
- **Research status:** `current-consolidated-text-and-regulator-rules-pending`

### AML and beneficial ownership

- **framework:**   - WAEMU/UEMOA AML/CFT uniform framework and Benin implementing legislation; OHADA and tax beneficial-owner disclosure requirements also apply
- **authority:** CENTIF-Bénin and relevant sector supervisors
- **requirements:**   - Obliged entities must apply risk-based CDD/KYC, identify beneficial owners, monitor transactions, retain records and report suspicious transactions; scope differs by sector.
  - Tax registration expressly captures beneficial-owner identity/address; this is not by itself proof that a single public beneficial-owner register exists for every company type.
- **Research status:** `regional-framework-and-tax-disclosure-identified-full-national-implementation-pending`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Act on Accounting Law and Financial Reporting (AUDCIF) / SYSCOHADA
- **requirements:**   - Accounting obligations and annual financial statements follow OHADA rules, with system/size-specific requirements and statutory audit obligations for defined company forms and thresholds.
  - Tax accounting, invoice and record retention requirements must be mapped to the current CGI and OHADA texts.
- **Research status:** `framework-identified-thresholds-and-filing-pending`

### Sector, customs and environment

- **requirements:**   - UEMOA/ECOWAS customs and Benin customs rules for import/export, declarations, duties and restricted goods.
  - Environmental assessment and environmental authorisations for projects/activity categories specified by national environmental law.
  - Commune-level market, occupation, signage, premises and local tax permits may apply.
- **Research status:** `activity-and-commune-specific-research-pending`

### Enforcement and penalties

- **mechanisms:**   - DGI tax audit, assessment, recovery and penalties under CGI and tax procedure rules.
  - CNSS contribution recovery and labour inspection sanctions.
  - APDP administrative enforcement.
  - CENTIF and sector-supervisor AML enforcement; criminal prosecution under applicable law.
  - OHADA corporate remedies and sanctions through national courts.
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **Research status:** `article-level-penalty-matrix-pending`

### Open verification items

- Extract all 2026 CGI company tax rates, minimum tax, VAT thresholds, filing dates and penalties.
- Obtain current CNSS employer/employee contribution tables and due dates.
- Consolidate Labour Code with all current decrees, minimum wage and OHS rules.
- Verify current APDP implementing decisions, cross-border transfer and notification rules.
- Verify latest UEMOA AML directive transposition, CENTIF reporting channels and beneficial-owner registry rules.
- OHADA audit thresholds, accounting regimes, annual filing and retention periods.
- Commune permit and local-tax matrix by commune.

### Source URLs recorded in the profile

- <https://afriref.dev/bj/>
- <https://api.impots.bj/media/6984ebbbb7bc0_B%C3%A9nin-Code%20G%C3%A9n%C3%A9ral%20des%20Imp%C3%B4ts%202026.pdf>
- <https://ccib.bj/en/pages/effectuer-ses-formalites-de-creation>
- <https://entreprendre.bj/en/guides/creer/creer-entreprise-benin-en-ligne/>
- <https://uggcafrica.com/investing-in-benin-ohada/>
- <https://www.lloydsbanktrade.com/en/market-potential/benin/taxes>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Botswana (BW)

**Research batch:** AFRICA-001 · **Research date recorded:** 2026-12-05 · **Status:** `in-progress`

**Currency:** BWP
**Legal-source languages recorded:** English, Setswana

**Local-jurisdiction scope:**

  - **units:** Districts, cities, towns and local authorities
  - **legalEffect:** Company and national tax laws apply countrywide. Local councils administer land-use, building, trade, health, waste, signage, market and other premises/activity licences; local by-laws and fees can differ by council.
  - **jurisdictionCaptureRequired:**   - district
  - cityOrTownCouncil
  - plotOrPremises
  - regulatedActivity
  - **subnationalRuleStatus:** Council-specific by-laws and fee schedules must be verified against the relevant council; no province-level tax variation is asserted.

### Normalized obligation research records

#### File the annual company return

- **id:** BW-CIPA-ANNUAL-RETURN
- **researchSlotId:** S2-annual-returns
- **category:** businessFormation
- **authority:** Companies and Intellectual Property Authority (CIPA)
- **applicability:** Registered companies; confirm entity-specific exemptions and account requirements with CIPA.
- **trigger:** Annual, based on the company's original month of incorporation.
- **requiredAction:** Submit the annual company return and required payment through CIPA.
- **deadline:** During the original month of incorporation each year; confirm the account-specific due date.
- **deadlineStatus:** Confirmed in current CIPA guidance; exact day and exceptions not independently mapped.
- **sourceCitations:**   -   - **url:** https://www.cipa.co.bw/annualreturns
  - **citation:** CIPA annual returns guidance, citing Companies (Amendment) Act 2018, section 217.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-guidance-checked
- **publicationStatus:** research-only
- **automationEligible:** false

#### Report a workplace injury

- **id:** BW-WC-INJURY-REPORT
- **researchSlotId:** S8-ohs-hygiene
- **category:** employmentAndOhs
- **authority:** Department of Labour and Social Security
- **applicability:** Employers where an employee suffers a workplace injury.
- **trigger:** Workplace injury; the exact statutory trigger and covered injury classes require current Act/regulation reconciliation.
- **requiredAction:** Report the injury to the Department of Labour using BL Form 43/10.
- **deadline:** Within 17 days.
- **deadlineStatus:** Confirmed in Government of Botswana service guidance; exact statutory trigger remains to be checked.
- **sourceCitations:**   -   - **url:** https://www.gov.bw/occupational-health-safety/workers-compensation
  - **citation:** Government of Botswana, Workers Compensation service guidance.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-guidance-checked
- **publicationStatus:** research-only
- **automationEligible:** false

#### Apply for workers' compensation

- **id:** BW-WC-COMPENSATION-CLAIM
- **researchSlotId:** S6-social-insurance
- **category:** employmentAndOhs
- **authority:** Department of Labour and Social Security
- **applicability:** Workers seeking compensation for a workplace injury.
- **trigger:** Workplace injury.
- **requiredAction:** Submit the workers' compensation application to the nearest Labour office.
- **deadline:** Within 12 months from the date of injury.
- **deadlineStatus:** Confirmed in Government of Botswana service guidance.
- **sourceCitations:**   -   - **url:** https://www.gov.bw/occupational-health-safety/workers-compensation
  - **citation:** Government of Botswana, Workers Compensation service guidance.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-guidance-checked
- **publicationStatus:** research-only
- **automationEligible:** false

#### Assess personal-data processing under the Data Protection Act

- **id:** BW-DATA-PROTECTION-ACT
- **researchSlotId:** S10-risk-overlays
- **category:** dataProtectionAndCyber
- **authority:** Information and Data Protection Commission (IDPC)
- **applicability:** Controllers and processors handling personal data in scope of Botswana's Data Protection Act.
- **trigger:** Processing personal data within the Act's scope.
- **requiredAction:** Assess processing against the Act's duties, including lawful processing, data-subject rights, security, accountability and cross-border transfer requirements; article-level controls remain to be mapped.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No general filing deadline asserted; operational duties and any specific time limits remain to be mapped.
- **sourceCitations:**   -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2024Actpdf/018.pdf
  - **citation:** Data Protection Act, 2024 (Act No. 18 of 2024).
  -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2025subsidiarypdf/004.pdf
  - **citation:** S.I. No. 4 of 2025, Data Protection Act (Date of Commencement) Order, paragraph 2.
- **effectiveFrom:** 2025-01-14
- **reviewStatus:** commencement-verified-duty-mapping-pending
- **publicationStatus:** research-only
- **automationEligible:** false

#### Obtain the premises environmental-health report for a trade licence

- **id:** BW-TRADE-LICENSE-HEALTH-REPORT
- **researchSlotId:** S9-local-permits
- **category:** sectorCustomsEnvironment
- **authority:** District Council Environmental Health Department
- **applicability:** Applicants for trade licences where the licence process requires premises inspection.
- **trigger:** Application for a trade licence.
- **requiredAction:** Arrange a premises inspection by a District Council health inspector and include the environmental-health report with the application.
- **deadline:** Required for the trade-licence application; exact inspection lead time is not stated.
- **deadlineStatus:** Confirmed in Government of Botswana trade-licence guidance.
- **sourceCitations:**   -   - **url:** https://www.gov.bw/trade/trade-license-application
  - **citation:** Government of Botswana, Trade License Application service guidance.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-guidance-checked
- **publicationStatus:** research-only
- **automationEligible:** false

#### Register with BURS and update taxpayer particulars

- **id:** BW-TAX-REGISTRATION
- **category:** tax
- **authority:** Botswana Unified Revenue Service (BURS)
- **applicability:** Persons required to register as taxpayers under the applicable tax laws.
- **trigger:** A statutory registration trigger or change to taxpayer particulars.
- **requiredAction:** Apply for taxpayer registration and notify changes as required by the Tax Administration Act.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Registration triggers and notification deadlines not yet extracted from the Act and regulations.
- **sourceCitations:**   -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/014.pdf
  - **citation:** Tax Administration Act, 2026 (Act No. 14 of 2026), sections 6–8; commencement date stated as 1 July 2026.
- **effectiveFrom:** 2026-07-01
- **reviewStatus:** section-identified-deadlines-pending
- **publicationStatus:** research-only
- **automationEligible:** false

#### Maintain tax records

- **id:** BW-TAX-RECORDKEEPING
- **category:** tax
- **authority:** Botswana Unified Revenue Service (BURS)
- **applicability:** Taxpayers and persons with recordkeeping duties under the applicable tax laws.
- **trigger:** Taxable activity or another statutory recordkeeping trigger.
- **requiredAction:** Maintain records required by the Tax Administration Act and Income Tax Act; record types and retention periods require further extraction.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Retention period and detailed record requirements not yet extracted.
- **sourceCitations:**   -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/014.pdf
  - **citation:** Tax Administration Act, 2026 (Act No. 14 of 2026), section 14; commencement date stated as 1 July 2026.
  -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/013.pdf
  - **citation:** Income Tax Act, 2026 (Act No. 13 of 2026), section 122; commencement date stated as 1 July 2026.
- **effectiveFrom:** 2026-07-01
- **reviewStatus:** section-identified-retention-pending
- **publicationStatus:** research-only
- **automationEligible:** false

#### Lodge income-tax returns and pay tax

- **id:** BW-INCOME-TAX-RETURN
- **researchSlotId:** S3-direct-tax
- **category:** tax
- **authority:** Botswana Unified Revenue Service (BURS)
- **applicability:** Taxpayers required to lodge returns or pay income tax under the applicable rules.
- **trigger:** Tax year and taxpayer-specific filing/payment obligations.
- **requiredAction:** Lodge required income-tax returns and pay tax assessed or due under the Income Tax Act and Tax Administration Act.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Taxpayer-specific filing and payment dates, exemptions and transitional rules not yet extracted.
- **sourceCitations:**   -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/013.pdf
  - **citation:** Income Tax Act, 2026 (Act No. 13 of 2026), sections 123 and 125; commencement date stated as 1 July 2026.
  -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/014.pdf
  - **citation:** Tax Administration Act, 2026 (Act No. 14 of 2026), sections 16 and 75; commencement date stated as 1 July 2026.
- **effectiveFrom:** 2026-07-01
- **reviewStatus:** section-identified-due-dates-pending
- **publicationStatus:** research-only
- **automationEligible:** false

#### Register for VAT when required

- **id:** BW-VAT-REGISTRATION
- **category:** tax
- **authority:** Botswana Unified Revenue Service (BURS)
- **applicability:** Persons making taxable supplies who meet the compulsory-registration criteria; threshold and detailed exceptions require verification.
- **trigger:** Making taxable supplies and meeting the statutory registration criteria.
- **requiredAction:** Apply for VAT registration and comply with registration-certificate requirements.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Threshold, registration trigger, and exact filing deadline not yet extracted.
- **sourceCitations:**   -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/015.pdf
  - **citation:** Value Added Tax Act, 2026 (Act No. 15 of 2026), sections 12 and 15.
  -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026subsidiarypdf/095.pdf
  - **citation:** S.I. No. 95 of 2026, paragraphs 2–3; Act generally commenced 1 July 2026, subject to listed exceptions.
- **effectiveFrom:** 2026-07-01
- **reviewStatus:** section-identified-thresholds-pending
- **publicationStatus:** research-only
- **automationEligible:** false

#### Lodge VAT returns and pay VAT

- **id:** BW-VAT-RETURNS
- **researchSlotId:** S4-indirect-tax
- **category:** tax
- **authority:** Botswana Unified Revenue Service (BURS)
- **applicability:** VAT-registered persons, subject to the applicable rules and deferred provisions.
- **trigger:** VAT return periods under the applicable law and regulations.
- **requiredAction:** Lodge VAT returns and pay VAT due under the Value Added Tax Act and Tax Administration Act.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Return frequency, due dates, payment dates and exceptions not yet extracted.
- **sourceCitations:**   -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/015.pdf
  - **citation:** Value Added Tax Act, 2026 (Act No. 15 of 2026), sections 65–66.
  -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/014.pdf
  - **citation:** Tax Administration Act, 2026 (Act No. 14 of 2026), section 75.
  -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026subsidiarypdf/095.pdf
  - **citation:** S.I. No. 95 of 2026, paragraphs 2–3; specified provisions have deferred or conditional commencement.
- **effectiveFrom:** 2026-07-01
- **reviewStatus:** section-identified-cadence-pending
- **publicationStatus:** research-only
- **automationEligible:** false

#### Register the company and maintain registered particulars

- **id:** BW-CIPA-REGISTRATION
- **researchSlotId:** S1-entity-registration
- **category:** businessFormation
- **authority:** Companies and Intellectual Property Authority (CIPA)
- **applicability:** Persons forming a company or registering a business under the applicable company laws.
- **trigger:** Establishing a company or making a change requiring registry notification.
- **requiredAction:** Confirm the current CIPA incorporation process, required documents, fees and particulars to be registered; verify exact duties with the current Act and CIPA.
- **formOrPortal:** https://www.cipa.co.bw/
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No formation or change-filing deadline is asserted from the sources recorded here.
- **legalInstrument:** Companies Act (Cap. 42:01), as amended; current consolidation and applicable provisions pending.
- **sourceCitations:**   -   - **url:** https://www.cipa.co.bw/
  - **citation:** CIPA official website, included as an authority/process source; registration steps and statutory provisions have not been independently extracted.
  -   - **url:** https://elaws.gov.bw/
  - **citation:** Botswana e-Laws portal is an official legislation source; applicable company-law provisions remain to be identified.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-authority-identified-current-company-provisions-pending
- **publicationStatus:** research-only
- **automationEligible:** false

#### Withhold and report PAYE on employee remuneration

- **id:** BW-PAYE-WITHHOLDING
- **researchSlotId:** S5-payroll-withholding
- **category:** payrollAndSocialSecurity
- **authority:** Botswana Unified Revenue Service (BURS)
- **applicability:** Employers paying remuneration subject to PAYE under the applicable Income Tax Act and Tax Administration Act.
- **trigger:** Payment of employee remuneration and the applicable reporting period.
- **requiredAction:** Determine current employee tax treatment, withholding calculations, record requirements and reporting/payment procedure under the 2026 tax laws.
- **formOrPortal:** https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/013.pdf
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Withholding cadence, remittance dates, exemptions and forms have not been extracted.
- **legalInstrument:** Income Tax Act, 2026 (Act No. 13 of 2026) and Tax Administration Act, 2026 (Act No. 14 of 2026); exact provisions pending.
- **sourceCitations:**   -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/013.pdf
  - **citation:** Official e-Laws PDF for the Income Tax Act, 2026; payroll provisions and schedules have not been extracted.
  -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/014.pdf
  - **citation:** Official e-Laws PDF for the Tax Administration Act, 2026; applicable administration and remittance provisions require review.
- **effectiveFrom:** 2026-07-01
- **reviewStatus:** official-primary-acts-identified-payroll-rules-pending
- **publicationStatus:** research-only
- **automationEligible:** false

#### Apply current employment terms and retain required records

- **id:** BW-EMPLOYMENT-CONDITIONS
- **researchSlotId:** S7-employment
- **category:** employmentAndOhs
- **authority:** Department of Labour and Social Security
- **applicability:** Employers and workers within the scope of the Employment and Labour Relations Act, 2025 and applicable rules.
- **trigger:** Hiring, changing employment terms, managing conditions or ending employment.
- **requiredAction:** Map contract, wage, working-time, leave, termination, employee-record and notice duties to the current Act and commencement instruments.
- **formOrPortal:** https://elaws.gov.bw/PDF/Bulletin/2025Actpdf/027.pdf
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No generalized filing deadline asserted; notice and record periods require article-level review.
- **legalInstrument:** Employment and Labour Relations Act, 2025 (Act No. 27 of 2025), commenced 1 September 2026 under S.I. No. 130 of 2026; detailed duties pending.
- **sourceCitations:**   -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2025Actpdf/027.pdf
  - **citation:** Official e-Laws PDF for Act No. 27 of 2025; commencement and individual employer provisions require mapping.
  -   - **url:** https://elaws.gov.bw/PDF/Bulletin/2026subsidiarypdf/130.pdf
  - **citation:** Official e-Laws PDF for S.I. No. 130 of 2026, the commencement instrument identified in the profile.
- **effectiveFrom:** 2026-09-01
- **reviewStatus:** official-primary-law-and-commencement-identified-duty-mapping-pending
- **publicationStatus:** research-only
- **automationEligible:** false


### Business registration and formation

- **authority:** Companies and Intellectual Property Authority (CIPA)
- **framework:**   - Companies Act (Cap. 42:01), as amended
  - Business Names Act and CIPA regulations
- **requirements:**   - Register company/business name with CIPA and maintain registered particulars.
  - CIPA guidance says registered companies file annual returns every year in the original month of incorporation; confirm the account-specific due date and applicable exceptions with CIPA.
  - CIPA guidance states failure to file can result in removal from the register; restoration requires fees and outstanding returns.
  - Check beneficial ownership and company-register disclosure rules against the latest Companies Act amendments and commencement orders.
- **Research status:** `annual-return-timing-confirmed-in-current-CIPA-guidance-company-law-amendment-review-pending`

### Tax obligations

- **authority:** Botswana Unified Revenue Service (BURS)
- **primaryLaw:**   - Income Tax Act, 2026 (Act No. 13 of 2026)
  - Tax Administration Act, 2026 (Act No. 14 of 2026)
  - Value Added Tax Act, 2026 (Act No. 15 of 2026)
  - Value Added Tax Act (Part Commencement Date) Order, 2026 (S.I. No. 95 of 2026)
- **effectiveDateNote:** The Income Tax Act, 2026 and Tax Administration Act, 2026 state a commencement date of 1 July 2026. S.I. No. 95 of 2026 brings the Value Added Tax Act, 2026 into operation on 1 July 2026, with specified exceptions: certain inbound-tourism provisions and the gig/share-economy platform rule are deferred. Do not apply legacy Cap. 52:01 or the old VAT Act without checking the relevant provision's commencement and transitional rule.
- **vat:**   - **registrationThreshold:** Not stated in this draft; verify before relying on it.
  - **rates:** Not stated in this draft; verify before relying on it.
  - **note:** 14% standard; compulsory registration above P1,000,000 taxable turnover; returns within 28 days; mandatory e-invoicing; VAT on non-resident remote services; exports zero-rated.
  - **standardRate:** 14
- **corporateIncomeTax:**   - **rates:** Not stated in this draft; verify before relying on it.
  - **note:** 24.5% general corporate rate (raised from 22% by the Income Tax Act 2026, effective 1 July 2026); non-resident rate also 24.5%; 10% tax on repatriated profits; DMTT/Pillar Two applies; IFSC 15%/24.5%; mining uses a formula/special rate; SPEDU 5% for five years then 10%; approved manufacturing/BDIH 15%.
  - **rate:** 24.5
- **filingAndAdministration:**   - The new Acts contain taxpayer-registration, recordkeeping, tax-return, payment, withholding and enforcement provisions; exact taxpayer-specific triggers and filing dates must be derived from the enacted Acts and regulations.
  - S.I. No. 95 of 2026 defers the application of specified VAT provisions; platform and inbound-tourism cases require separate effective-date checks.
- **obligations:**   - Register with CIPA (about one day) and BURS for tax; name reservation P20 and registration P360.
  - Register for VAT above P1,000,000; file within 28 days and comply with mandatory e-invoicing.
  - Apply the 10% tax on repatriated profits and the DMTT where the entity is in scope.
  - Map special rates: mining formula, IFSC 15%/24.5%, SPEDU 5%/10%, approved manufacturing/BDIH 15%.
- **Research status:** `2026 Acts effective 1 July 2026 identified; CIPA/BURS workflow and sector rates to be transcribed`

### Payroll and social security

- **authority:** BURS for PAYE; Department of Labour and Social Security for employment administration; occupational injury governed separately
- **requirements:**   - Employers must withhold PAYE and keep employee remuneration and tax-deduction records; new 2026 Income Tax Act schedules replace the old Act's rules from commencement.
  - Botswana does not have a universal statutory social-security contribution system equivalent to some neighbouring states; pension obligations may arise under occupational pension arrangements, sector/employment rules and tax law. Confirm case-specific obligations before stating no contribution applies.
  - Workers' compensation insurance is compulsory under the Workers' Compensation Act for employers, subject to statutory exceptions.
- **Research status:** `PAYE-new-act-extraction-pending-workers-compensation-primary-law-verified`

### Employment, health and safety

- **framework:**   - Employment and Labour Relations Act, 2025 (Act No. 27 of 2025; commenced 1 September 2026 under S.I. No. 130 of 2026)
  - Factories Act (Cap. 44:01) where applicable
  - Workers' Compensation Act (Cap. 47:03)
- **requirements:**   - Employment contracts, wage/payment records, leave, working time, termination and inspection compliance apply.
  - Employers must insure against workers' compensation liability (subject to statutory exceptions).
  - Specified serious workplace injuries/diseases must be reported within 17 days; the Act provides offences for failure to report and failure to insure.
  - Labour and OHS departments conduct routine and spot inspections.
- **enforcement:**   - Department of Labour and Social Security
  - Department of Occupational Health and Safety
  - Commissioner for Workers' Compensation
- **Research status:** `employment-framework-replacement-and-commencement-verified-article-level-duties-pending`

### Data protection and cyber

- **framework:**   - Data Protection Act, 2024 (Act No. 18 of 2024)
  - Data Protection Act (Date of Commencement) Order, 2025
- **authority:** Information and Data Protection Commission (IDPC)
- **requirements:**   - The Act commenced on 14 January 2025 according to government reporting; controllers/processors must assess lawful processing, data-subject rights, security, accountability and cross-border transfer rules against the Act.
  - The Commission's operational capacity has been reported as developing; statutory obligations remain distinct from regulator resourcing.
- **Research status:** `law-and-commencement-identified-detailed-article-mapping-pending`

### AML and beneficial ownership

- **framework:**   - Financial Intelligence Act and amendments; Financial Intelligence (Amendment) Act commencement order 2025; Companies Act beneficial-ownership provisions
- **authority:** Financial Intelligence Agency (FIA) and relevant sector supervisors
- **requirements:**   - Obliged entities must identify customers and beneficial owners, apply risk-based due diligence, retain records, monitor and report suspicious transactions under the current AML/CFT framework.
  - Verify the 2025 commencement order and current rules before assigning exact thresholds, deadlines or filing portals.
- **Research status:** `current-amendments-identified-detailed-sector-obligations-pending`

### Accounting, audit and records

- **framework:**   - Companies Act
  - Income Tax Act 2026
  - applicable IFRS/IFRS for SMEs and professional standards
- **requirements:**   - Maintain accounting records sufficient to explain transactions and financial position; statutory audit requirements depend on company type, size and exemptions.
  - Tax record-retention periods and electronic-record requirements must be mapped from the 2026 tax laws.
- **Research status:** `thresholds-retention-and-filing-pending`

### Sector, customs and environment

- **requirements:**   - Customs Act and 2026 Customs amendments; import/export permits, tariff classification and customs declarations.
  - Environmental Assessment Act and waste, water, pollution and environmental permitting rules where activity triggers them.
  - Trade, liquor, food premises, public health, building, planning, mining, financial services and telecoms permits may require national regulator and local council approval.
- **Research status:** `sector-and-council-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - BURS audit, assessment, collection, interest and civil/criminal tax sanctions under 2026 legislation.
  - CIPA annual-return enforcement, removal and restoration.
  - Labour/OHS inspection and statutory offences.
  - Workers' compensation compulsory insurance and injury reporting offences.
  - IDPC and FIA enforcement under applicable Acts.
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **Research status:** `post-2026-tax-penalty-schedule-and-regulator-sanctions-pending`

### Open verification items

- Extract enacted 2026 Income Tax rates, thresholds, due dates and transitional provisions.
- Resolve the deferred VAT provisions, exact registration threshold, rates and return rules under Act No. 15 of 2026 and S.I. No. 95/2026.
- Extract Tax Administration Act 2026 registration triggers, penalties, interest and objection/appeal periods.
- Current CIPA Companies Act consolidation, beneficial ownership and filing exceptions/penalties.
- Map Employment and Labour Relations Act 2025, Factories Act and OHS regulations to specific employer duties.
- Reconcile workers' compensation guidance with the current Act and regulations, including insurance, injury classes and forms.
- Map Data Protection Act duties, IDPC regulations, cross-border transfer rules and any filing time limits.
- Financial Intelligence Act amendments and current FIA rules.
- Council by-laws and local permit matrix for each operating town/city.

### Source URLs recorded in the profile

- <https://dailynews.gov.bw/news-detail/87795>
- <https://elaws.gov.bw/>
- <https://elaws.gov.bw/PDF/Bulletin/2024Actpdf/018.pdf>
- <https://elaws.gov.bw/PDF/Bulletin/2025Actpdf/027.pdf>
- <https://elaws.gov.bw/PDF/Bulletin/2025subsidiarypdf/004.pdf>
- <https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/013.pdf>
- <https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/014.pdf>
- <https://elaws.gov.bw/PDF/Bulletin/2026Actpdf/015.pdf>
- <https://elaws.gov.bw/PDF/Bulletin/2026subsidiarypdf/095.pdf>
- <https://elaws.gov.bw/PDF/Bulletin/2026subsidiarypdf/130.pdf>
- <https://elaws.gov.bw/historical-legislation/2024act/>
- <https://elaws.gov.bw/historical-legislation/2025subsidiary/>
- <https://elaws.gov.bw/historical-legislation/2026act/>
- <https://elaws.gov.bw/historical-legislation/2026subsidiary/>
- <https://elaws.gov.bw/principal-legislation/workers-compensation/>
- <https://remotepeople.com/countries/botswana/company-registration/>
- <https://www.burs.org.bw/index.php/tax/tax-laws-2026>
- <https://www.burs.org.bw/index.php/tax/tax-laws-2026?download=954:income-tax-act-amendment-2026>
- <https://www.cipa.co.bw/>
- <https://www.cipa.co.bw/annualreturns>
- <https://www.cipa.co.bw/wp-content/uploads/2025/03/Companies-Amendment-Act_2018.pdf>
- <https://www.gov.bw/labour-administration/labour-inspection>
- <https://www.gov.bw/ministries/ministry-labour-and-home-affairs>
- <https://www.gov.bw/occupational-health-safety/workers-compensation>
- <https://www.gov.bw/trade/trade-license-application>
- <https://www.state.gov/reports/2026-investment-climate-statements/botswana>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Burkina Faso (BF)

**Research batch:** AFRICA-001 · **Research date recorded:** 2026-12-05 · **Status:** `in-progress`

**Currency:** XOF
**Legal-source languages recorded:** French

**Local-jurisdiction scope:**

  - **units:** 13 regions, 45 provinces and communes
  - **legalEffect:** Tax, commercial, labour, social-security, AML and data-protection laws are principally national, with OHADA and WAEMU/UEMOA regional instruments applying. Commune-level local taxes, market/occupation, construction, hygiene and business-location permits may differ.
  - **jurisdictionCaptureRequired:**   - region
  - province
  - commune
  - businessAddress
  - regulatedActivity
  - **regionalLaw:**   - OHADA Uniform Acts
  - WAEMU/UEMOA directives and regulations
  - **subnationalRuleStatus:** Commune-specific by-laws and charges require local verification; no provincial corporate tax variation is asserted.

### Normalized obligation research records

#### Formalize the business and obtain RCCM and tax identification

- **id:** BF-S1-ENTITY-REGISTRATION
- **researchSlotId:** S1-entity-registration
- **category:** businessFormation
- **authority:** Centre de Formalités des Entreprises (CEFORE), RCCM and tax administration
- **applicability:** Persons establishing an enterprise in Burkina Faso; legal form and regulated activity affect requirements.
- **trigger:** Starting, changing or closing a business.
- **requiredAction:** Confirm current CEFORE steps, supporting documents, RCCM registration, tax identification and any sector approvals with the competent authority.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** A statutory formation/change filing deadline is not established by the sources recorded for this batch.
- **legalInstrument:** OHADA Uniform Acts on Commercial Companies and General Commercial Law; national registry/tax provisions pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** authority-framework-identified-official-procedure-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Obtain current official CEFORE/RCCM instructions, fees, forms, legal-form requirements, deadlines and closure/change procedures.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Verify annual company returns, statutory registers and accounts

- **id:** BF-S2-ANNUAL-RETURNS
- **researchSlotId:** S2-annual-returns
- **category:** businessFormation
- **authority:** RCCM, DGI and competent accounting/audit authorities
- **applicability:** Depends on legal form, size, accounting regime, sector and applicable OHADA/national provisions.
- **trigger:** Annual reporting cycle or a change to registered particulars.
- **requiredAction:** Determine which annual registry updates, statutory registers, financial statements, audits and beneficial-owner filings apply; do not assume a universal return.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No filing date verified in the official sources linked for this batch.
- **legalInstrument:** OHADA Uniform Acts on Commercial Companies and Accounting Law/Financial Reporting; current provisions pending extraction.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** primary-source-review-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify current official OHADA and Burkina Faso texts for filing recipients, deadlines, exemptions, audit thresholds and sanctions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Determine and file applicable business-profit taxes

- **id:** BF-S3-DIRECT-TAX
- **researchSlotId:** S3-direct-tax
- **category:** tax
- **authority:** Direction Générale des Impôts (DGI)
- **applicability:** Taxable businesses under the applicable legal-form and tax regimes in the 2026 CGI.
- **trigger:** Taxable business activity and relevant tax-year or filing event.
- **requiredAction:** Determine the applicable regime, tax base, rate, return and payment obligations from the current 2026 CGI and Finance Law.
- **formOrPortal:** https://dgi.bf/verification/CGI
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Rates, taxpayer-specific filing dates and payment dates remain to be extracted from the current code.
- **legalInstrument:** Code Général des Impôts 2026 and Finance Law 2026; article-level mapping pending.
- **sourceCitations:**   -   - **url:** https://dgi.bf/verification/CGI
  - **citation:** Official DGI code verification portal/source for the current CGI identified in the profile; relevant rates and deadlines have not been independently transcribed.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-current-code-identified-rate-and-calendar-pending
- **evidenceConfidence:** medium
- **unresolvedQuestions:** Verify regimes, bases, rates, thresholds, return dates, instalments, exemptions and sanctions in current official law.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Assess VAT registration, invoicing and returns

- **id:** BF-S4-INDIRECT-TAX
- **researchSlotId:** S4-indirect-tax
- **category:** tax
- **authority:** Direction Générale des Impôts (DGI)
- **applicability:** Taxable persons/transactions under real-regime thresholds and any applicable exclusion or optional-registration rule.
- **trigger:** Making taxable supplies or reaching an applicable registration/reporting trigger.
- **requiredAction:** Confirm VAT status and apply current CGI rules for registration, invoicing, returns and payments; do not presume universal registration.
- **formOrPortal:** https://dgi.bf/verification/CGI
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** VAT thresholds, reporting cadence and due dates are not verified at article level.
- **legalInstrument:** Code Général des Impôts 2026 and Finance Law 2026; VAT provisions pending extraction.
- **sourceCitations:**   -   - **url:** https://dgi.bf/verification/CGI
  - **citation:** Official DGI CGI verification portal; the profile identifies 2026 VAT rules but thresholds, exceptions and deadlines remain unverified.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-current-code-identified-vat-calendar-pending
- **evidenceConfidence:** medium
- **unresolvedQuestions:** Verify thresholds, rates, taxable/exempt supplies, invoicing, return cadence, payment dates and penalties from the current code.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Withhold and report payroll income taxes

- **id:** BF-S5-PAYROLL-WITHHOLDING
- **researchSlotId:** S5-payroll-withholding
- **category:** payrollAndSocialSecurity
- **authority:** Direction Générale des Impôts (DGI)
- **applicability:** Employers paying salary income subject to IUTS and other applicable payroll levies.
- **trigger:** Payroll payment and statutory employer reporting periods.
- **requiredAction:** Determine applicable employee categories, taxable bases, withholding, employer levies, declarations and payment procedures under the current CGI.
- **formOrPortal:** https://dgi.bf/verification/CGI
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Monthly withholding is described in the profile; forms, payment dates, exceptions and 2026 changes remain unverified.
- **legalInstrument:** Code Général des Impôts 2026 and Finance Law 2026; article-level mapping pending.
- **sourceCitations:**   -   - **url:** https://dgi.bf/verification/CGI
  - **citation:** Official DGI CGI verification portal identified for payroll tax provisions; detailed rates, forms and calendar have not been extracted.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-current-code-identified-payroll-calendar-pending
- **evidenceConfidence:** medium
- **unresolvedQuestions:** Verify employee categories, rates, exemptions, employer levies, filing/payment dates, forms and records from current official law.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Register employer and covered workers with CNSS

- **id:** BF-S6-SOCIAL-INSURANCE
- **researchSlotId:** S6-social-insurance
- **category:** payrollAndSocialSecurity
- **authority:** Caisse Nationale de Sécurité Sociale (CNSS)
- **applicability:** Employers and workers covered by the statutory social-security scheme.
- **trigger:** Opening/acquiring an enterprise or first hiring, depending on which occurs first and applicable circumstances.
- **requiredAction:** Confirm employer registration, worker affiliation, contributions and declarations with CNSS; the profile reports an eight-day registration period that requires primary-rule reconciliation.
- **formOrPortal:** https://www.cnss.bf/?p=2066
- **deadline:** The profile records an eight-day employer-registration period from opening/acquisition or first hiring, as applicable; do not automate until its current legal basis and trigger are checked.
- **deadlineStatus:** Official CNSS topic page is identified, but the exact statutory trigger, exceptions and contribution calendar require verification.
- **legalInstrument:** Social-security legislation and CNSS implementing rules; exact provision pending.
- **sourceCitations:**   -   - **url:** https://www.cnss.bf/?p=2066
  - **citation:** CNSS official site page identified for employer registration; detailed statutory provision and current contribution schedule were not verified.
  -   - **url:** https://businessprocedures.bf/objective/9
  - **citation:** Burkina Faso business-procedures portal describes employer-registration process; service guidance is not treated as a substitute for primary law.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-guidance-identified-eight-day-rule-primary-reconciliation-pending
- **evidenceConfidence:** medium
- **unresolvedQuestions:** Verify the eight-day rule and trigger in current law; obtain current rates, ceilings, payment dates, forms, exceptions and penalties.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Apply current employment terms and maintain required records

- **id:** BF-S7-EMPLOYMENT
- **researchSlotId:** S7-employment
- **category:** employmentAndOhs
- **authority:** Labour inspectorate and competent labour authorities
- **applicability:** Employers and workers within the scope of current labour legislation and implementing rules.
- **trigger:** Hiring, changing employment terms, managing conditions or ending employment.
- **requiredAction:** Assess contracts, remuneration, working time, leave, termination, employee records, notices and inspection requirements against current law.
- **formOrPortal:** https://www.an.bf/loip/443
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No generalized filing deadline asserted; notice and record periods require article-level review.
- **legalInstrument:** Law No. 013-2026/ALP (new Labour Code identified in the profile); promulgation, commencement and transitional provisions require verification.
- **sourceCitations:**   -   - **url:** https://www.an.bf/loip/443
  - **citation:** Official National Assembly law publication record for the 2026 Labour Code; the record alone does not establish promulgation, commencement or transitional effect.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** official-law-record-identified-promulgation-and-commencement-pending
- **evidenceConfidence:** medium
- **unresolvedQuestions:** Verify official gazette publication, promulgation, commencement, repeal/transitional clauses and article-level employer duties and sanctions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Map occupational safety, injury reporting and activity-specific hygiene

- **id:** BF-S8-OHS-HYGIENE
- **researchSlotId:** S8-ohs-hygiene
- **category:** employmentAndOhs
- **authority:** Labour inspectorate and competent OHS, health and sector authorities
- **applicability:** Employers and operators whose workplace or regulated activity triggers safety, health or hygiene controls.
- **trigger:** Operating a workplace, workplace incident or conducting a regulated activity.
- **requiredAction:** Identify prevention, training, incident reporting, workplace hygiene and sector-specific public-health duties from current official rules.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Covered incident classes, forms and reporting deadlines are not verified.
- **legalInstrument:** Current Labour Code, OHS implementing rules and sector-specific health legislation; provisions pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** primary-source-review-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Locate current OHS/hygiene texts and verify event scope, reporting periods, forms, inspection powers and sanctions.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Check commune permissions for premises and regulated activity

- **id:** BF-S9-LOCAL-PERMITS
- **researchSlotId:** S9-local-permits
- **category:** sectorCustomsEnvironment
- **authority:** Relevant commune authorities and sector regulators
- **applicability:** Businesses whose location, premises or activity requires local or sector-specific authorisation.
- **trigger:** Selecting premises, commencing a regulated activity or changing location/activity.
- **requiredAction:** Identify applicable land-use, premises, trade, market, environmental, health and local-tax permissions for the exact commune.
- **formOrPortal:** Not stated in this draft; verify before relying on it.
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** Commune-specific permit calendars, fees and renewal periods are unknown.
- **legalInstrument:** Applicable national, commune and sector rules; location-specific sources pending.
- **sourceCitations:** No items recorded.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** location-specific-primary-source-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Capture region, province, commune and activity, then verify official permit schedules, forms, fees, renewal rules and appeals.
- **publicationStatus:** research-only
- **automationEligible:** false

#### Assess data-protection, AML, beneficial-owner and trade overlays

- **id:** BF-S10-RISK-OVERLAYS
- **researchSlotId:** S10-risk-overlays
- **category:** dataProtectionAndCyber
- **authority:** Commission de l'Informatique et des Libertés (CIL), CENTIF-BF, DGI and competent sector/customs authorities
- **applicability:** Depends on personal-data processing, obliged-entity/sector status, beneficial-owner disclosure, transactions and trade activity.
- **trigger:** Processing personal data, conducting covered financial activity or engaging in regulated trade.
- **requiredAction:** Determine applicable processing formalities, due diligence, beneficial-owner disclosures, reporting, recordkeeping and trade permits; do not treat them as universal.
- **formOrPortal:** https://dgi.bf/verification/CGI
- **deadline:** Not stated in this draft; verify before relying on it.
- **deadlineStatus:** No general deadline asserted; overlay-specific filing dates and register scope require verification.
- **legalInstrument:** Data Protection Law No. 001-2021/AN; UEMOA AML/CFT framework and national implementation; 2026 CGI beneficial-owner provisions; customs/sector rules pending.
- **sourceCitations:**   -   - **url:** https://dgi.bf/verification/CGI
  - **citation:** Official DGI CGI verification portal identified in the profile for a beneficial-owner register duty; it does not verify data-protection, AML or customs deadlines.
- **effectiveFrom:** Not stated in this draft; verify before relying on it.
- **reviewStatus:** limited-tax-source-identified-other-overlays-pending
- **evidenceConfidence:** low
- **unresolvedQuestions:** Verify current CIL rules, AML transposition/CENTIF processes, beneficial-owner scope, customs duties and sector triggers from official texts.
- **publicationStatus:** research-only
- **automationEligible:** false


### Business registration and formation

- **authorities:**   - Centre de Formalités des Entreprises (CEFORE)
  - Registre du Commerce et du Crédit Mobilier (RCCM)
  - Maison de l'Entreprise du Burkina Faso
- **framework:**   - OHADA Uniform Act relating to Commercial Companies and Economic Interest Groups
  - OHADA Uniform Act on General Commercial Law
- **requirements:**   - Register the business through the CEFORE/one-stop process and obtain RCCM and tax identification.
  - Complete employer registration and social-security affiliation where staff are engaged.
  - Declare the establishment to the competent labour inspectorate or business formalities centre; changes and closure also require notification.
- **Research status:** `one-stop-and-employer-registration-framework-verified`

### Tax obligations

- **authority:** Direction Générale des Impôts (DGI); Direction Générale des Douanes for customs
- **primaryLaw:** Code Général des Impôts 2026 and annual Finance Law 2026
- **requirements:**   - Business-profit taxation differs by legal form and tax regime; the CGI includes corporate tax, industrial/commercial/agricultural profit taxation, payroll taxes, withholding and minimum taxes.
  - The 2026 CGI must be used as the governing edition; 2024 text is historical and not a safe basis for live rates/deadlines.
  - VAT applies to taxable persons and transactions under real taxation regimes and statutory thresholds; optional registration is available for certain categories subject to conditions.
  - Taxable entities must keep and file SYSCOHADA-normalised annual financial statements where required.
- **corporateIncomeTax:**   - **rate:** 27.5
  - **note:** 27.5% standard CIT with no allowance; minimum lump-sum levy of 0.5% of turnover (floor XOF 1,000,000 normal / 300,000 simplified) due even at a loss (Art. 24 CGI).
- **vat:**   - **standardRate:** 18
  - **note:** 18% single VAT; registration threshold XOF 50,000,000 annual turnover, with simplified regimes below. Withholding taxes broadly 12.5-20% by income type.
- **obligations:**   - Register with the RCCM through CEFORE at the Maison de l'Entreprise; ABI is the one-stop investment shop.
  - Register with DGI for tax and VAT; VAT is mandatory above the XOF 50 million turnover threshold.
  - Pay the 0.5% minimum lump-sum levy (floors XOF 1,000,000 / 300,000) even at a loss.
  - Apply withholding of 12.5-20% by income type; the France-Burkina treaty has terminated, so rely on the Tunisia/WAEMU network only where applicable.
- **Research status:** `2026 rates confirmed; CEFORE/ABI workflow and 2026 finance-act changes still to be transcribed`

### Payroll and social security

- **authority:** Caisse Nationale de Sécurité Sociale (CNSS); DGI for IUTS and payroll-related taxes
- **requirements:**   - Employer must apply for CNSS registration within eight days following opening/acquisition of the enterprise or first hiring if not simultaneous.
  - Employer is responsible for remitting contributions, including employee share withheld from wages.
  - IUTS is calculated and withheld monthly by employer; employer payroll tax and other payroll levies may also apply.
  - Current contribution rates, ceilings, payment deadlines and declarations must be loaded from current CNSS and 2026 tax rules.
- **Research status:** `eight-day-employer-registration-verified-rates-and-calendar-pending`

### Employment, health and safety

- **framework:**   - New Labour Code: Law No. 013-2026/ALP (adopted 2026)
  - implementing decrees and OHS legislation
- **requirements:**   - The 2026 Labour Code has been published by the Assemblée Législative du Peuple. This is a major legal change: do not continue to encode only the former Labour Code without checking the new law's promulgation, commencement and transitional provisions.
  - Employer must declare establishment to labour inspectorate/CEFORE and keep an employer register at the workplace; government guidance states the register must be retained for ten years after the last entry.
  - Extract contract, wages, working-time, leave, termination, employee representation, OHS, inspection, administrative and criminal sanctions from the 2026 Code before activation.
- **Research status:** `new-2026-code-identified-full-text-and-commencement-review-required`

### Data protection and cyber

- **framework:**   - Law No. 001-2021/AN on protection of persons with regard to personal data (verify consolidated current text and implementing decrees)
- **authority:** Commission de l'Informatique et des Libertés (CIL)
- **requirements:**   - Controller formalities, lawful processing, data-subject rights, security, international transfers, data breach response and administrative penalties require current CIL guidance and consolidated-law extraction.
- **Research status:** `framework-identification-and-current-decisions-pending`

### AML and beneficial ownership

- **framework:**   - WAEMU/UEMOA AML/CFT regional framework and national transposition; beneficial-owner register requirements in tax/company rules
- **authority:** CENTIF-BF and competent sector supervisors
- **requirements:**   - Risk-based CDD/KYC, beneficial-owner identification, record retention, ongoing monitoring and suspicious transaction reporting for obliged entities.
  - The 2022 amendment to the CGI requires legal persons, whether taxable or exempt, to identify beneficial owners and keep an updated register at the registered office/establishment, available to the tax administration.
- **Research status:** `beneficial-owner-register-duty-identified-current-aml-sector-rules-pending`

### Accounting, audit and records

- **framework:**   - OHADA AUDCIF and SYSCOHADA
- **requirements:**   - Annual financial statement filing and accounting obligations follow OHADA, with size/structure-specific accounting systems and statutory audit rules.
  - The CGI requires annual results declarations and supporting standardised financial statement package for real-regime taxpayers; exact submission date and recipients depend on tax regime and current code.
- **Research status:** `framework-identified-tax-filing-detail-pending`

### Sector, customs and environment

- **requirements:**   - UEMOA/ECOWAS customs rules and national customs code for import/export, duties, declarations and restricted products.
  - Environmental impact assessment and environmental authorisations under national environmental law; mining, forestry, agriculture, water, energy and construction trigger sector-specific duties.
  - Commune-level permits and local taxes must be captured by business address.
- **Research status:** `sector-and-commune-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - DGI audit, reassessment, tax recovery and penalties under CGI/Finance Law.
  - CNSS contribution recovery and employer sanctions.
  - Labour inspectorate controls; employer-register and workplace declaration requirements.
  - CIL data-protection administrative sanctions.
  - CENTIF and sector-supervisor AML enforcement; criminal prosecution where applicable.
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **Research status:** `2026-labour-and-tax-penalty-matrix-pending`

### Open verification items

- Download and parse full CGI 2026 and Finance Law 2026; extract all taxes, thresholds, dates, rates and penalty provisions.
- Verify commencement and transitional clauses of Law 013-2026/ALP and map repeals.
- Current CNSS contribution rates, caps, payment dates and employer declarations.
- Current consolidated Data Protection Law 001-2021/AN and CIL decisions.
- Current UEMOA AML directive transposition and CENTIF rules.
- OHADA audit thresholds, annual filings and accounting record retention.
- Environmental permits and local council charges by commune.

### Source URLs recorded in the profile

- <https://afriref.dev/bf/>
- <https://businessprocedures.bf/objective/9>
- <https://companyformationwiki.com/company-formation/burkina-faso/>
- <https://dgi.bf/code-general/>
- <https://dgi.bf/lois/>
- <https://dgi.bf/verification/CGI>
- <https://uggcafrica.com/wp-content/uploads/2026/08/UGGC_Africa_Country_Factsheet_BurkinaFaso_2026_PDF-design.pdf>
- <https://www.an.bf/loip/443>
- <https://www.cnss.bf/?p=2066>
- <https://www.fonction-publique.gov.bf/accueil/actualites/details?cHash=724c056883591a9ce899400abfddf821&tx_news_pi1%5Baction%5D=detail&tx_news_pi1%5Bcontroller%5D=News&tx_news_pi1%5Bnews%5D=2187>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Burundi (BI)

**Research batch:** AFRICA-002 · **Research date recorded:** 2026-12-05 · **Status:** `in-progress`

**Currency:** BIF
**Legal-source languages recorded:** Kirundi, French

**Local-jurisdiction scope:**

  - **units:** Provinces, communes and collines
  - **legalEffect:** Core company, income tax, VAT, employment, social security, AML and data rules are national. Local authorities administer local taxes, premises, construction, market and activity permissions; verify commune-specific instruments.
  - **jurisdictionCaptureRequired:**   - province
  - commune
  - colline
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** No province-level corporate income tax variation identified; commune-level duties and licences require a local schedule.

### Business registration and formation

- **authorities:**   - Agence de Développement du Burundi (ADB)
  - Office Burundais des Recettes (OBR)
  - Registre du Commerce
- **framework:**   - Law No. 1/09 of 3 May 2011 on private and state-participated companies
  - OHADA does not apply to Burundi; national company law governs
- **requirements:**   - Select permitted legal form and register the company with the competent commercial registry through the business-development/registration process.
  - Obtain tax registration and taxpayer identification; OBR states any person undertaking commercial or other activity potentially creating tax obligations must register.
  - Cooperatives use the national cooperative promotion/regulation authority rather than the ordinary company route.
  - Complete activity-specific authorisations and municipal premises permits before commencing regulated operations.
- **Research status:** `national-company-law-and-tax-registration-identified-operational-forms-and-deadlines-pending`

### Tax obligations

- **authority:** Office Burundais des Recettes (OBR)
- **primaryLaw:**   - General Tax Code
  - Law No. 1/02 of 24 January 2013 on income taxes, as amended
  - Law No. 1/12 of 29 July 2013 on VAT, as amended
  - Annual Finance Laws; OBR currently lists the 2026/2027 budget law No. 1/10 of 30 June 2026
- **corporateIncomeTax:**   - **headlineRate:** 30% (secondary tax atlas; verify against current consolidated statute and 2026/27 amendments before production)
  - **rate:** 30
  - **note:** 30% standard CIT; 1% of turnover where taxable profits are below turnover/30; free-zone 0% for 10 years then 15%; reduced 5-25% over five years for some investors; calendar tax year; returns by 30 April.
- **vat:**   - **rates:**   -   - **type:** standard
  - **rate:** 18%
  -   - **type:** intermediate
  - **rate:** 10%
  - **scope:** Specified food imports, locally processed agricultural products and agricultural inputs under the VAT statute
  -   - **type:** zero
  - **scope:** Exports and qualifying international transport
  - **note:** 18% standard, 10% reduced, zero-rated/exempt for certain goods; mandatory VAT registration for corporate businesses; monthly returns by the 15th.
  - **standardRate:** 18
- **obligations:**   - OBR's laws page lists the 2026/2027 Budget Law and prior 2025/2026 amendment; the live tax calendar must be rebuilt from these enactments, not copied from an older tax guide.
  - Income tax, VAT, withholding, customs and local taxes apply according to taxpayer category and transactions.
  - VAT-registered persons must issue compliant invoices, maintain separate VAT accounting and observe input-credit restrictions. The published VAT text penalises invoice failures by loss of deduction and a 5% fine on the undeclared tax in the cited provision; check amendments before applying.
  - Register with the Burundi Development Agency (ADB) one-stop shop (in-person submission) and OBR for TIN/NIF.
  - Register for VAT (mandatory for corporate businesses) and file monthly by the 15th.
  - Pay the 1% turnover minimum where taxable profits are below turnover/30.
  - Map free-zone (0% for 10 years, then 15%) and investment-code incentives; obtain a municipal trade licence and CNSS registration.
- **Research status:** `2026 rates confirmed; ADB/OBR workflow and incentive schedule to be transcribed`

### Payroll and social security

- **authority:** Institut National de Sécurité Sociale (INSS); OBR for payroll taxes
- **requirements:**   - Register employer and covered workers with INSS under the social security framework.
  - Withhold and remit employee income tax and employer payroll obligations under current tax law.
  - Contribution rates, ceilings, declaration periodicity, due dates and employee categories must be taken from current INSS/OBR schedules; not asserted here.
- **Research status:** `registration-and-contribution-schedule-verification-pending`

### Employment, health and safety

- **framework:**   - Law No. 1/11 of 24 November 2020 revising the Labour Code (Decree-Law No. 1/037 of 7 July 1993)
- **requirements:**   - Apply current labour code rules to employment contracts, wages, working time, rest, leave, termination, worker representation and labour inspection.
  - Map workplace health, safety, occupational injury and employer reporting requirements from current implementing instruments.
- **enforcement:**   - Labour administration and labour inspectorate
- **Research status:** `2020-revised-code-identified-full-article-and-sanction-extraction-pending`

### Data protection and cyber

- **framework:**   - Personal-data protection framework: specific current national act not verified in primary sources reviewed for this batch
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Do not assume GDPR-equivalent duties or create a fictitious regulator. Legal basis, registration, breach notification, cross-border transfer and cybersecurity duties require primary-source confirmation.
- **Research status:** `primary-law-and-authority-identification-pending`

### AML and beneficial ownership

- **framework:**   - AML/CFT legislation and EAC/COMESA-related commitments; current consolidated national AML statute not verified in this pass
- **authority:** Financial Intelligence Unit / competent national financial supervisors (official current designation and name to verify)
- **requirements:**   - Financial institutions and other obliged entities should be mapped for risk assessment, CDD/KYC, beneficial-owner identification, PEP screening, record retention and suspicious transaction reporting only after confirming current national enactment and regulator instructions.
- **Research status:** `national-law-current-text-authority-and-beneficial-owner-register-scope-pending`

### Accounting, audit and records

- **framework:**   - National accounting and company law; applicable regional accounting commitments require confirmation
- **requirements:**   - Determine applicable accounting standards, statutory books, annual accounts, filing/publication, audit triggers and record-retention periods by entity type and size. Do not apply OHADA SYSCOHADA merely because neighbouring states are OHADA members.
- **Research status:** `primary-accounting-and-audit-rules-pending`

### Sector, customs and environment

- **requirements:**   - EAC and COMESA trade arrangements and national customs law apply according to Burundi's membership and the transaction; confirm current tariff schedules and rules of origin.
  - Environmental, mining, financial services, insurance, telecoms, health, construction and import/export activities require sector-specific permits.
  - The OBR lists a national prohibition on importation, manufacture, commercialisation and use of plastic bags and other packaging under Decree No. 100/99 of 8 August 2018; product and exemption scope should be verified before enforcement logic is generated.
- **Research status:** `sector-permit-and-customs-code-mapping-pending`

### Enforcement and penalties

- **mechanisms:**   - OBR audits, reassessments, tax collection and statutory tax penalties.
  - Labour inspection and employment-law sanctions.
  - INSS contribution recovery.
  - Sectoral licensing and environmental enforcement.
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Only the specific VAT invoice penalty noted above is surfaced from the statute; no general penalty schedule is inferred.
- **Research status:** `article-level-penalty-matrix-pending`

### Open verification items

- Download and reconcile full 2026/2027 Finance Law with the consolidated CGI and VAT law; identify effective dates and transitional rules.
- Confirm current corporate income tax rates, minimum tax, turnover thresholds and filing calendar.
- Verify INSS employer/employee contribution rates, ceilings and due dates from official current schedules.
- Extract 2020 Labour Code amendment, decrees, minimum wage and OHS rules.
- Identify any enacted personal-data protection/cybersecurity statute and competent authority.
- Obtain current AML/CFT statute, FIU rules, beneficial ownership disclosure and sector-supervisor instructions.
- Confirm statutory accounting/audit standards and retention.
- Build commune-specific taxes, permits and fees.

### Source URLs recorded in the profile

- <https://companyformationwiki.com/company-formation/burundi/>
- <https://infocommerce.obr.bi/objective/1011?l=en>
- <https://investburundi.bi/reglementation/>
- <https://www.a-tla.org/country/burundi>
- <https://www.eac.int/financial/eac-tax-matrices/income-tax-corporates>
- <https://www.healyconsultants.com/burundi-company-registration/accounting-legal/>
- <https://www.obr.bi/images/PDF/Loi_num_1_12_du_29_juillet_TVA_LOI_copy.pdf>
- <https://www.obr.bi/index.php/lois-et-reglements>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Cabo Verde (CV)

**Research batch:** AFRICA-002 · **Research date recorded:** 2026-12-05 · **Status:** `in-progress`

**Currency:** CVE
**Legal-source languages recorded:** Portuguese

**Local-jurisdiction scope:**

  - **units:** 22 municipalities across 9 inhabited islands
  - **legalEffect:** Core corporate, tax, labour, social-security, data-protection and AML laws are national. Municipal licensing, urban planning, construction, sanitation, occupation of public space, local fees and tourism-related permissions can differ by municipality/island.
  - **jurisdictionCaptureRequired:**   - island
  - municipality
  - parishOrLocality
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** No municipal corporate income tax variation asserted; local by-laws and licensing schedules must be captured per municipality.

### Business registration and formation

- **authorities:**   - Portal Único / Casa do Cidadão
  - Commercial Registry (Registo Comercial)
  - Direção Nacional de Receitas do Estado (DNRE)
- **framework:**   - Commercial companies legislation
  - Commercial registry legislation
  - Investment Law and Tax Benefits Code
- **requirements:**   - Company formation is available online through the government Portal Único, from name approval to commercial registration and issuance of official documents.
  - Obtain NIF; government guidance describes tax identification as a prerequisite for incorporation, legalisation and operation.
  - Complete declaration of commencement of activity and register with relevant tax, labour and INPS systems; regulated sectors require additional licences.
  - The TradeInvest company formation guide lists commercial registry, publication of statutes, tax declaration, social security and labour registration as subsequent formalities; validate current portal workflow before operationalising.
- **Research status:** `government-one-stop-formation-and-NIF-guidance-verified`

### Tax obligations

- **authority:** Direção Nacional de Receitas do Estado (DNRE)
- **primaryLaw:**   - Código do Imposto sobre o Rendimento das Pessoas Coletivas (IRPC) / IUR framework and amendments
  - VAT Code and Decree-Law 47/2024 on mandatory e-Fatura from 2025
  - General Tax Code and annual budget/finance amendments
  - REMPE special regime for micro and small enterprises
- **corporateIncomeTax:**   - **rates:** Not stated in this draft; verify before relying on it.
  - **note:** 20% general CIT (reduced from 21% in 2025) plus the 2% fire-brigade surcharge = 20.4%; micro/small entities under the simplified regime pay 4% SST on gross turnover, replacing CIT/VAT/company social contribution; a special new-resident regime runs seven years; ZEET incentives apply.
  - **rate:** 20
- **vat:**   - **rates:** Not stated in this draft; verify before relying on it.
  - **registrationThreshold:** Not stated in this draft; verify before relying on it.
  - **note:** 15% standard IVA on supplies and imports; 0% on specific essential goods; registration declaration within 15 days of commercial registration; mandatory e-invoicing.
  - **standardRate:** 15
- **obligations:**   - Use e-Fatura requirements for in-scope taxpayers from the 2025 commencement date; determine covered taxpayers, exemptions, software certification and transition rules from Decree-Law 47/2024.
  - Assess eligibility for REMPE micro/small enterprise regime; eligibility and tax treatment are not interchangeable with ordinary VAT/IRPC registration.
  - Maintain compliant invoices, tax records, returns and payments under the current DNRE calendar.
  - Register the commercial name and incorporate at the Commercial Register (Empresa no Dia/Casa do Cidadao), then register with DNRE within 15 days.
  - Apply 20% CIT plus the 2% surcharge (20.4%); micro/small entities use 4% SST on gross turnover.
  - Register for IVA at 15% and comply with mandatory e-invoicing.
  - Check ZEET/new-resident incentives and non-resident withholding (1-20% by category).
- **Research status:** `2026 budget/Act rates confirmed; Empresa no Dia workflow and SST-regime details to be transcribed`

### Payroll and social security

- **authority:** Instituto Nacional de Previdência Social (INPS)
- **requirements:**   - Register employer and covered employees with INPS and report remuneration under the applicable social protection regime.
  - INPS states contributions must be paid by the 15th of the month following the month concerned; if the 15th is a weekend or public holiday, payment is due the next working day.
  - Employer must withhold the worker share and remit total contributions using the INPS collection document; current rates and contribution bases must be read from the current INPS table.
- **Research status:** `payment-deadline-verified-contribution-rates-and-coverage-rules-pending`

### Employment, health and safety

- **framework:**   - Decree-Legislative No. 5/2007 approving the Cabo Verde Labour Code, as amended
  - Occupational health and safety legislation and Labour Inspectorate statute
- **requirements:**   - Apply Labour Code requirements to contracts, working time, leave, wages, discipline, termination and collective relations.
  - IGT publishes current labour legislation and OHS instruments, including workplace safety requirements and construction-site safety planning/coordination rules.
  - Sector-specific worksite and construction OHS obligations should be triggered by activity and site.
- **enforcement:**   - Inspeção-Geral do Trabalho
- **Research status:** `official-code-and-inspectorate-inventory-identified-full-amendment-and-sanction-review-pending`

### Data protection and cyber

- **framework:**   - Law No. 133/V/2001 on personal data protection, amended by Law No. 41/VIII/2013
  - Law No. 42/VIII/2013 establishing the CNPD, amended by Law No. 120/IX/2021
  - Law No. 121/IX/2021 amending the general data protection regime
- **authority:** Comissão Nacional de Protecção de Dados (CNPD)
- **requirements:**   - Personal-data processing is subject to transparency, data-subject rights and prior notification/authorisation or registration where the law requires.
  - CNPD has investigative and inspection powers and may order blocking, erasure/destruction or temporary/permanent prohibition of processing; it authorises or registers processing and specified international transfers/interconnections.
  - The current CNPD website lists controller obligations including security, incident reporting, processing records and impact assessments; validate each duty against statute and regulations before creating deadlines.
- **Research status:** `primary-statutes-and-regulator-powers-verified-operational-deadlines-require-article-review`

### AML and beneficial ownership

- **framework:**   - National AML/CFT legislation and implementing regulations; Cabo Verde is within GIABA framework
- **authority:** Banco de Cabo Verde and sector-specific supervisors; national FIU designation and registry scope require confirmation
- **requirements:**   - Financial and designated non-financial businesses must be mapped for customer due diligence, beneficial-owner identification, PEP/sanctions screening, record retention, ongoing monitoring and suspicious transaction reporting according to sector rules.
  - BCV publishes national AML/CFT legislation and regulatory measures for financial-market operators; apply the correct supervisor-specific instrument.
- **Research status:** `framework-and-sector-supervisor-source-identified-national-law-and-deadline-matrix-pending`

### Accounting, audit and records

- **framework:**   - Commercial companies legislation
  - National accounting and statutory audit framework
- **requirements:**   - Map annual accounts, accounting standards, audit thresholds, publication and retention by company form and regulated sector; current numeric thresholds not asserted.
- **Research status:** `accounting-audit-thresholds-and-filing-dates-pending`

### Sector, customs and environment

- **requirements:**   - Customs duties and procedures under national customs legislation and ECOWAS/CPLP trade arrangements as applicable.
  - Environmental licensing and impact assessment for prescribed projects; tourism, fisheries, maritime, aviation, construction, financial services, telecoms and health activities require sector permissions.
  - Municipal urban planning, building, sanitation, public-space occupation and local commercial permits can differ by island/municipality.
- **Research status:** `sector-and-municipality-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - DNRE tax audits, assessments, late payment and e-invoicing enforcement.
  - IGT labour inspection and employment/OHS sanctions.
  - INPS contribution recovery.
  - CNPD investigation, corrective orders, restrictions on processing and statutory sanctions.
  - Financial-sector AML supervision and criminal enforcement.
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **Research status:** `article-level-tax-labour-data-and-AML-penalty-matrix-pending`

### Open verification items

- Extract current IUR/IRPC and VAT rates, thresholds, filing/payment due dates and penalties from current consolidated legislation.
- Inspect Decree-Law 47/2024 full e-Fatura rules and software/issuer scope.
- Current INPS contribution rates, ceilings and employee categories.
- Labour Code amendments, minimum wage, OHS regulations and administrative fine schedule.
- CNPD statute amendments, current regulations, transfer authorisations and breach-reporting deadlines.
- AML law, FIU identity, beneficial-owner register and sector-specific reporting deadlines.
- Accounting/audit thresholds, filing/publication dates and retention.
- Municipality-specific permit and fee matrices.

### Source URLs recorded in the profile

- <https://companyformationwiki.com/company-formation/cabo-verde/>
- <https://govt.cv/en/empresas-e-negocios>
- <https://igt.gov.cv/legislacao>
- <https://inps.cv/pagamento-2/>
- <https://practiceguides.chambers.com/practice-guides/doing-business-in-2026/cabo-verde/trends-and-developments>
- <https://sigacv.cv/en/recursos-fiscais>
- <https://www.bcv.cv/pt/Supervisao/Mercado%20de%20Capitais/AGMVM/Paginas/AGMVM-EC.aspx>
- <https://www.cnpd.cv/legislacao/>
- <https://www.cnpd.cv/obrigacoes/>
- <https://www.cnpd.cv/wp-content/uploads/2025/03/Lei-120.IX_.2021-alteracao-Lei-42.VIII_.2013.pdf>
- <https://www.cvtradeinvest.cv/assets/files/INFORMAO-CONSTITUIO-DE-EMPRESA_ENG-.pdf>
- <https://www.gov.cv/en/registo-nif>
- <https://www.mf.gov.cv/web/mf/legislacao-sobre-a-organica/-/document_library/Zv3JbeqlHg4p/view_file/4153941>
- <https://www.oecd.org/content/dam/oecd/en/publications/reports/2026/01/global-forum-on-transparency-and-exchange-of-information-for-tax-purposes-cabo-verde-2026-second-round-phase-1_9e568067/2bbd378b-en.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Cameroon (CM)

**Research batch:** AFRICA-002 · **Research date recorded:** 2026-12-05 · **Status:** `in-progress`

**Currency:** XAF
**Legal-source languages recorded:** French, English

**Local-jurisdiction scope:**

  - **units:** 10 regions, subdivided into divisions and subdivisions; special status for North-West and South-West regions
  - **legalEffect:** Tax law is national but includes a distinct local taxation book and council taxes/fees. Regional and council authorities administer land, building, trade, hygiene, market, occupation and other local permits. Cameroon has English-speaking common-law regions and French-speaking civil-law regions; applicable court/procedure context and local administration must be captured.
  - **jurisdictionCaptureRequired:**   - region
  - division
  - subdivision
  - council
  - businessAddress
  - languageOfProceeding
  - regulatedActivity
  - **subnationalRuleStatus:** Do not infer separate regional tax codes; capture national General Tax Code Book III/local taxation and council by-laws and regionally administered permits.

### Business registration and formation

- **authorities:**   - Centres de Formalités de Création d'Entreprises (CFCE/CFE)
  - Commercial Registry
  - Ministry of Finance / DGI
  - CNPS
- **framework:**   - OHADA Uniform Act relating to Commercial Companies and Economic Interest Groups
  - OHADA Uniform Act on General Commercial Law
  - National investment and sector laws
- **requirements:**   - Register through competent CFE/CFCE and commercial registry; complete statistical registration and obtain taxpayer identification.
  - Ministry of Finance guidance lists registry deposit, trade-register registration, statistical registration, NSIF/CNPS declaration of existence, labour declaration and legal-notice publication.
  - Tax registration is required within 15 working days after start of activities; significant business or address changes must also be declared within 15 working days under Section M1 of the 2026 General Tax Code.
  - Regulated activity licences are additional to company incorporation.
- **Research status:** `official-formation-guidance-and-2026-tax-registration-deadline-verified`

### Tax obligations

- **authority:** Direction Générale des Impôts (DGI), Ministry of Finance; customs authority for border taxes
- **primaryLaw:**   - General Tax Code, official DGI edition updated 1 January 2026
  - Finance Law No. 2025/012 of 17 December 2025 for FY2026
  - Law No. 2024/020 of 23 December 2024 on local taxation, incorporated in Book III
- **corporateIncomeTax:**   - **rates:** Not stated in this draft; verify before relying on it.
  - **note:** 33% including the 10% additional council tax (30% base; 25% base for turnover at or below XAF 3bn, giving 27.5%); digital-sector 3% gross minimum; listed companies 25%; minimum tax 2.2%/5.5% of turnover; annual returns by 15 March.
  - **rate:** 33
- **vat:**   - **rates:** Not stated in this draft; verify before relying on it.
  - **note:** 19.25% including the 10% additional council tax (17.5% base + 10%); 10% reduced and 0% zero-rate; exports zero-rated; monthly returns by the 15th.
  - **standardRate:** 19.25
- **obligations:**   - Tax registration within 15 working days of commencement; declare material changes and change of business location within 15 working days (2026 CGI Section M1).
  - Taxpayers are classified by tax regime and turnover; the 2026 CGI sets the comprehensive tax system thresholds at under XAF 50 million for commercial/industrial/handicraft/agro-pastoral activity and under XAF 30 million for liberal professions, with actual-earnings regimes above the relevant limits, subject to statutory exceptions.
  - The 2026 CGI includes a Book III local tax system; business licence tax and additional council charges must be modelled as local-tax obligations with turnover bands and council recipients.
  - DGI issued an order dated 5 January 2026 specifying private companies, public enterprises, mixed companies and non-profits required to withhold VAT and income-tax instalments during 2026.
  - Register with the RCCM through the CFCE business-creation centre; obtain NIF and tax/VAT registration.
  - Apply 33% CIT including council tax (27.5% for turnover at or below XAF 3bn where eligible); file by 15 March.
  - Register for VAT at 19.25% and file monthly by the 15th; comply with the 2.2%/5.5% minimum tax.
  - Map the digital-sector 3% gross tax, listed-company 25% and extractive/energy special regimes.
- **Research status:** `2026 GTC rates confirmed; CFCE/RCCM workflow and 2026 finance-law changes to be transcribed`

### Payroll and social security

- **authority:** Caisse Nationale de Prévoyance Sociale (CNPS); DGI for PAYE/IRPP
- **requirements:**   - Employer must register with CNPS from commencement; online pre-registration must be confirmed at a social-security centre within 30 days.
  - Register all permanent, seasonal, temporary and occasional workers within eight days of recruitment.
  - Electronically declare monthly employees and wages by the 15th of the following month; pay contributions within 15 days following the month concerned under current CNPS guidance.
  - Employer is responsible for calculating and paying both employer and employee shares; family benefit rates vary by scheme (general 7%, agricultural 5.65%, private education 3.70%, domestic 7% as listed by CNPS). Pension and occupational-risk contribution rates require the current CNPS schedule.
- **Research status:** `registration-eight-day-worker-affiliation-and-monthly-deadlines-verified-rates-branch-breakdown-pending`

### Employment, health and safety

- **framework:**   - Law No. 92/007 of 14 August 1992 Labour Code and implementing decrees
  - Occupational health and safety provisions and sectoral regulations
- **requirements:**   - Written and legally compliant employment arrangements, payroll, working time, leave, wage, termination, collective relations and employee records.
  - Employers must ensure safe and healthy working conditions and implement preventive measures; labour inspection and CNPS can inspect relevant employer duties.
  - Map statutory minimum wage, work permits for foreign workers, workplace medical services, accident reporting and sector OHS requirements from current decrees.
- **enforcement:**   - Ministry of Labour and Social Security; labour inspectors; CNPS
- **Research status:** `framework-identified-full-current-amendment-and-penalty-review-pending`

### Data protection and cyber

- **framework:**   - No comprehensive general personal-data protection statute confirmed in the primary official sources reviewed; sectoral telecoms, cybercrime and confidentiality rules may apply
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Do not publish GDPR-style controller deadlines or claim a national data protection authority without verifying enacted law. Map cybercrime, electronic communications, banking confidentiality, health records and cross-border data restrictions by sector.
- **Research status:** `general-data-protection-law-and-authority-verification-required`

### AML and beneficial ownership

- **framework:**   - CEMAC regional AML/CFT framework, including Regulation No. 01/CEMAC/UMAC/CM of 11 April 2016 and subsequent amendments/updates; national implementation and sector rules
- **authority:** Agence Nationale d'Investigation Financière (ANIF) Cameroon and sector supervisors
- **requirements:**   - Obliged entities must be mapped for risk-based CDD, beneficial-owner identification, PEP/sanctions checks, record retention, internal controls, suspicious transaction reporting and group-wide controls.
  - Use CEMAC regional instruments and current national ANIF guidance; verify current beneficial-owner register obligations and the current regional AML text before enabling deadlines.
- **Research status:** `regional-framework-and-authority-identified-current-amendments-and-sector-matrix-pending`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Act on Accounting Law and Financial Reporting (AUDCIF/SYSCOHADA)
  - Decree No. 2025/076 of 20 March 2025 amending implementation of OHADA accounting system and statistical/tax return
- **requirements:**   - OHADA accounting systems are made mandatory throughout Cameroon by Decree 2025/076; actual-earnings taxpayers fall under the normal system, while smaller categories follow applicable simplified systems.
  - Prepare statutory accounts, tax/statistical return package and audit where required by OHADA company law, entity type and thresholds.
  - Record-retention, publication and audit threshold details require clause-level extraction.
- **Research status:** `2025-accounting-decree-verified-detailed-audit-thresholds-pending`

### Sector, customs and environment

- **requirements:**   - CEMAC customs code/common external tariff, customs declarations, valuation, origin and import/export controls.
  - Environmental framework law, environmental and social impact assessment, pollution, waste, water and sector permits apply to prescribed activities.
  - Mining, oil and gas, forestry, banking, insurance, telecoms, construction, health, transport and public procurement require additional licences.
  - Council-level business licence tax, local development tax, additional council tax and local permits must be location-specific.
- **Research status:** `regional-customs-and-local-tax-system-identified-sector-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - DGI audit, reassessment, tax collection, late-payment interest and penalties under the 2026 CGI and Tax Procedure Manual.
  - CNPS contribution audits, recovery and surcharges for late/missing declarations.
  - Labour inspectorate enforcement and labour-court processes.
  - ANIF/CEMAC AML supervisory measures and criminal prosecution.
  - Environmental and sector regulators and councils enforce permits and local taxes.
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **Research status:** `2026-tax-penalty-and-sector-specific-sanction-matrix-pending`

### Open verification items

- Extract exact 2026 corporate tax, VAT, withholding, business licence and local tax rates/thresholds/due dates and penalties.
- Reconcile Finance Law 2026 and 5 January 2026 withholding order with CGI.
- CNPS current contribution rates by branch, ceilings, late charges and employer annual self-regulation.
- Consolidate Labour Code amendments, minimum wage, foreign worker permits, OHS and sanctions.
- Confirm general data-protection law status and sector-specific data/cyber requirements.
- Current CEMAC AML regulation, national ANIF instructions and beneficial-owner registry scope.
- OHADA audit triggers, annual filing and retention.
- Regional and council-level licences/fees, especially in NW/SW and special-status localities.

### Source URLs recorded in the profile

- <https://companyformationwiki.com/company-formation/cameroon/>
- <https://impots.cm/en/documents>
- <https://impots.cm/sites/default/files/documents/CODE%20GENERAL%20DES%20IMPOTS%202026%20DGI%20VERSION%20ANGLAISE.pdf>
- <https://impots.cm/sites/default/files/publications/CODE%20GENERAL%20DES%20IMPOTS%202026%20DGI%20VERSION%20ANGLAISE.pdf>
- <https://minfi.gov.cm/en/formalities-for-setting-up-an-enterprise-in-cameroon/>
- <https://uggcafrica.com/investing-in-cameroon-ohada/>
- <https://www.cnps.cm/en/employeurs/regles-generales-pour-les-employeurs1.html>
- <https://www.cnps.cm/fr/component/content/article/employeurs.html?Itemid=203&catid=25>
- <https://www.impots.cm/en/documents>
- <https://www.impots.cm/sites/default/files/documents/arr%C3%AAt%C3%A9%20RTS%202026%20VF.pdf>
- <https://www.ohada.org/en/uniform-acts/>
- <https://www.prc.cm/files/b4/a7/5e/163e1fde99d7ea03e8e2be4bc6e6a669.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Central African Republic (CF)

**Research batch:** AFRICA-002 · **Research date recorded:** 2026-12-05 · **Status:** `in-progress`

**Currency:** XAF
**Legal-source languages recorded:** French, Sango

**Local-jurisdiction scope:**

  - **units:** Prefectures, sub-prefectures and communes
  - **legalEffect:** Core business, tax, labour, social security and company law are national, with OHADA and CEMAC regional instruments. Local authority permits and fees may vary by commune and locality; security/access and administrative capacity may affect practical procedures but do not change statutory law.
  - **jurisdictionCaptureRequired:**   - prefecture
  - subprefecture
  - commune
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** No prefecture-level corporate tax differences asserted; local permits/fees require municipality-specific primary evidence.

### Business registration and formation

- **authorities:**   - Guichet Unique de Formalités des Entreprises (GUFE RCA)
  - Commercial Registry (RCCM)
  - Direction Générale des Impôts et des Domaines
- **framework:**   - OHADA Uniform Act relating to Commercial Companies and Economic Interest Groups
  - OHADA Uniform Act on General Commercial Law
  - Law No. 16.006 on the Commercial Code of the Central African Republic
  - Investment Charter, Law No. 18.006
- **requirements:**   - Use GUFE for business formalities and obtain RCCM registration and tax identification.
  - OHADA harmonises company forms and commercial registration; the national Commercial Code and Investment Charter supplement regional rules.
  - Complete tax registration, employer registration and sector permits; mining, forestry, transport and other regulated activities require separate licences.
- **Research status:** `GUFE-legal-library-and-OHADA-framework-verified-operational-filing-steps-pending`

### Tax obligations

- **authority:** Direction Générale des Impôts et des Domaines (DGID); customs authority
- **primaryLaw:**   - General Tax Code (Code Général des Impôts)
  - Finance Law 2026, published 29 December 2025
  - CEMAC tax and customs instruments
- **corporateIncomeTax:**   - **rates:** Not stated in this draft; verify before relying on it.
  - **note:** 30% standard CIT; 20% for agricultural activities; minimum tax 3% of turnover for taxpayers not subject to CIT/PIT (rate for CIT-paying companies to verify); OHADA/CEMAC framework.
  - **rate:** 30
- **vat:**   - **rates:** Not stated in this draft; verify before relying on it.
  - **thresholds:** Not stated in this draft; verify before relying on it.
  - **note:** 19% standard; registration threshold XAF 30,000,000 turnover; withholding about 15% on services (10-20% by category), reducible by treaty.
  - **standardRate:** 19
- **obligations:**   - The Ministry of Finance published the 2026 Finance Law on 29 December 2025; it is the mandatory annual amendment layer for tax obligations.
  - Taxpayer identification, filing regime, withholding, VAT, payroll taxes, business licence and local tax obligations must be drawn from the current CGI and 2026 Finance Law.
  - The GUFE legal library identifies the CGI, Customs Code and Investment Charter as key business texts.
  - Register with the RCCM through the GUFE one-stop shop; ACIP provides investment guidance.
  - Register with the Directorate of Taxes and Domains for CIT/VAT and obtain a TIN.
  - Apply 30% CIT (20% agriculture) and confirm the minimum-tax rule for CIT-paying companies.
  - Register for VAT above XAF 30m; apply withholding of about 15% on services (10-20% by category).
- **Research status:** `2026 GTC rates confirmed; minimum-tax applicability and WHT schedule to be verified against the GTC`

### Payroll and social security

- **authority:** Caisse Nationale de Sécurité Sociale (CNSS RCA); tax authority for payroll withholding
- **requirements:**   - Register employer and covered workers with CNSS under the national Social Security Code.
  - Apply statutory employer and employee contributions, payroll tax withholding and workplace injury/benefit rules.
  - Contribution rates, ceilings, filing frequency, payment due dates and penalties are not asserted until confirmed from current CNSS schedules and social security legislation.
- **Research status:** `social-security-code-identified-rates-and-operational-calendar-pending`

### Employment, health and safety

- **framework:**   - Central African Labour Code and implementing decrees; exact current consolidated edition to be obtained from GUFE legal library
- **requirements:**   - Map employment contracts, wages, working time, leave, termination, worker representation, labour inspection and OHS obligations from the current Labour Code.
  - Apply workplace safety, occupational injury reporting and sector-specific controls; mining, forestry, construction and transport require enhanced risk review.
- **enforcement:**   - Labour inspectorate and competent ministries
- **Research status:** `code-library-identified-consolidated-text-and-sanctions-pending`

### Data protection and cyber

- **framework:**   - General data protection law and competent supervisory authority not confirmed in primary sources reviewed
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Do not assume a GDPR-style national law. Check constitutional privacy, telecoms, cybercrime, banking and health-sector rules; identify any enacted general data protection statute and commencement instrument before creating compliance tasks.
- **Research status:** `primary-law-and-regulator-verification-pending`

### AML and beneficial ownership

- **framework:**   - CEMAC regional AML/CFT framework and national implementing laws
- **authority:** Agence Nationale d'Investigation Financière (ANIF RCA) / current official designation to verify
- **requirements:**   - Map regulated entities and designated non-financial businesses for risk assessment, customer due diligence, beneficial-owner identification, record retention, transaction monitoring and suspicious transaction reporting under current CEMAC and national rules.
  - Beneficial ownership register filing scope, access and deadlines remain unverified.
- **Research status:** `regional-framework-identified-national-current-instruments-and-BO-register-pending`

### Accounting, audit and records

- **framework:**   - OHADA AUDCIF/SYSCOHADA
  - OHADA company law and statutory audit rules
- **requirements:**   - Maintain accounts and annual financial statements under applicable OHADA accounting system; statutory auditor appointment depends on company form, public-interest status and thresholds.
  - Map filing/publication and retention requirements by legal form and size; do not substitute local tax rules for OHADA financial reporting.
- **Research status:** `OHADA-framework-verified-thresholds-and-filing-pending`

### Sector, customs and environment

- **requirements:**   - CEMAC customs code and common external tariff for import/export, valuation, origin and restricted goods.
  - National Environmental Code and environmental impact assessment for prescribed projects; forestry, mining, oil, water, wildlife, transport and construction have sector-specific controls.
  - Investment incentives under Law No. 18.006 are conditional and must be checked against eligible investment, approval and duration provisions.
  - GUFE publishes Law No. 09.005 Mining Code and Law No. 20.026 Wildlife and Protected Areas Management Code.
- **Research status:** `sector-code-inventory-identified-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - DGID tax audit, reassessment, recovery and penalties under CGI/Finance Law.
  - CNSS assessment and contribution recovery.
  - Labour inspection and employment sanctions.
  - ANIF/CEMAC AML supervision and criminal enforcement.
  - Customs, environmental, mining and forestry regulator enforcement.
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **Research status:** `article-level-tax-labour-social-security-and-sector-penalty-matrix-pending`

### Open verification items

- Download and analyse complete 2026 Finance Law and current consolidated CGI; extract rates, thresholds, forms, deadlines and penalties.
- Verify VAT regime and CEMAC amendments.
- Obtain current Social Security Code and CNSS rates/ceilings/calendar.
- Obtain current consolidated Labour Code, OHS regulations and fine schedule.
- Verify existence/status of national data protection law and authority.
- Current CEMAC AML regulation, national implementing act, ANIF mandate and BO register.
- OHADA audit thresholds and financial-statement filing deadlines.
- Municipal permits and local taxes; sectoral licensing for mining, forestry, transport and petroleum.

### Source URLs recorded in the profile

- <https://afriref.dev/cf/>
- <https://companyformationwiki.com/company-formation/central-african-republic/>
- <https://finances.gouv.cf/finances/les-lois-de-finances-ldf>
- <https://gufe-rca.org/actualites-annonces/textes-juridiques/>
- <https://uggcafrica.com/investing-in-central-african-republic-ohada/>
- <https://www.ohada.org/en/uniform-acts/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Chad (TD)

**Research batch:** AFRICA-002 · **Research date recorded:** 2026-12-05 · **Status:** `in-progress`

**Currency:** XAF
**Legal-source languages recorded:** French, Arabic

**Local-jurisdiction scope:**

  - **units:** 23 provinces, departments and communes
  - **legalEffect:** Tax, company, labour and social-security law is national, with OHADA and CEMAC regional instruments. Provincial and municipal authorities administer land, construction, market, occupation, sanitation and local permissions; municipal fees and local procedures can vary.
  - **jurisdictionCaptureRequired:**   - province
  - department
  - commune
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** No province-level corporate tax differences asserted; local taxes/permits need commune-specific evidence.

### Business registration and formation

- **authorities:**   - Agence Nationale des Investissements et des Exportations (ANIE) / Guichet Unique
  - Registre du Commerce et du Crédit Mobilier (RCCM)
  - Direction Générale des Impôts
- **framework:**   - OHADA Uniform Act relating to Commercial Companies and Economic Interest Groups
  - OHADA Uniform Act on General Commercial Law
  - Chadian commercial and investment legislation
- **requirements:**   - Select legal form and complete RCCM registration through the competent one-stop formalities route.
  - Obtain tax identification and complete tax existence registration before/at commencement according to CGI.
  - Complete employer registration and sector-specific permits; oil, mining, telecoms, finance, transport, construction and import/export activities require additional approvals.
- **Research status:** `OHADA-and-official-tax-code-service-identified-one-stop-forms-and-filing-deadlines-pending`

### Tax obligations

- **authority:** Direction Générale des Impôts et des Domaines (DGID); Direction Générale des Douanes et Droits Indirects
- **primaryLaw:**   - General Tax Code (CGI), digital version maintained by Public Finance Observatory
  - Finance Law No. 008/AN/SENAT/2025 for FY2026
  - CEMAC tax and customs instruments
- **corporateIncomeTax:**   - **rates:** Not stated in this draft; verify before relying on it.
  - **note:** Loi n°031/PT/2023 (in force 2024-01-01) reports 30% CIT; earlier research reported 35% (PwC/ATLA Aug 2024). Treat 30% as the enacted post-2023 rate and confirm against the 2026 Finance Act before calculation.
  - **rate:** 30
- **vat:**   - **rates:** Not stated in this draft; verify before relying on it.
  - **thresholds:** Not stated in this draft; verify before relying on it.
  - **note:** Loi n°031/PT/2023 reports 17.5% standard VAT from 2024-01-01; earlier research reported 18%. Registration threshold XAF 50,000,000; confirm reduced/zero rates and filing cadence.
  - **standardRate:** 17.5
- **obligations:**   - The Public Finance Observatory provides an official CGI application described as a complete, up-to-date tax code with amendment alerts; this should be the reference for tax rule versioning.
  - Finance Law No. 008/AN/SENAT/2025 governs FY2026. It creates a special tax/customs regime for qualifying Special Economic Zone developers from 1 January 2026, with conditions including investment of at least XAF 250 million, eligible zones, a grouping/portfolio of at least five enterprises, national workforce ratio and training programme.
  - The 2026 SEZ regime applies only to qualifying developers and eligible activities; do not extend its benefits to every company located in an SEZ.
  - File the annual CIT return and pay tax by the statutory deadline; confirm the current DGI calendar and any provisional-payment regime.
  - Register for VAT, file periodic VAT returns and remit tax within the statutory period; confirm the registration threshold and reduced/zero-rated supplies.
  - Apply withholding taxes on payments to non-residents and specified payments; rates and bases must be confirmed against the Code Général des Impôts.
  - Comply with minimum tax (reported 1.5% of turnover, monthly) and any presumptive regime for small taxpayers.
  - Maintain accounting records, issue compliant invoices and support assessments with statutory documentation.
  - Confirm customs, excise and sector-specific taxes (mining, telecom, banking) with the relevant administrator.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authority:** Caisse Nationale de Prévoyance Sociale (CNPS Tchad) / competent social security authority; tax administration for payroll withholding
- **requirements:**   - Register employer and covered workers under national social protection law.
  - Calculate and remit employer/employee social contributions and payroll withholding; rates, contribution bases, ceilings, due dates and forms require current CNPS and CGI schedules.
  - Keep payroll registers and employee declarations, and report workplace injuries under applicable labour/social-security law.
- **Research status:** `current-official-CNPS-rates-and-calendar-verification-pending`

### Employment, health and safety

- **framework:**   - Chadian Labour Code (current consolidated version and amendments to be verified)
  - Occupational health and safety implementing regulations
- **requirements:**   - Map written contracts, working time, leave, minimum wage, wage records, termination, foreign worker permits, collective relations, labour inspection and OHS from current consolidated law.
  - Sector-specific OHS controls are especially important for petroleum, mining, construction, transport and industrial activity.
- **Research status:** `current-consolidated-labour-code-and-penalty-review-pending`

### Data protection and cyber

- **framework:**   - Personal data protection and cybersecurity instruments require current primary-source verification
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Do not invent a national data protection authority or assume GDPR equivalence. Verify enacted data-protection statute, regulator, controller registration, cross-border transfer, breach notification and cybersecurity requirements; include telecoms/banking/health sector confidentiality rules.
- **Research status:** `primary-law-and-authority-verification-pending`

### AML and beneficial ownership

- **framework:**   - CEMAC regional AML/CFT framework and Chadian implementing legislation
- **authority:** Agence Nationale d'Investigation Financière (ANIF Tchad) / current official mandate to verify
- **requirements:**   - Map CDD/KYC, beneficial-owner identification, PEP/sanctions screening, transaction monitoring, record retention, internal controls and suspicious transaction reporting for financial and designated non-financial sectors.
  - Confirm current CEMAC AML amendments and Chadian implementing instruments, including beneficial-owner registry obligations and deadlines.
- **Research status:** `regional-framework-identified-national-current-instruments-and-sector-rules-pending`

### Accounting, audit and records

- **framework:**   - OHADA AUDCIF/SYSCOHADA and company law
- **requirements:**   - Prepare statutory accounts under OHADA standards; auditor appointment and filing/publication depend on legal form, size and regulated status.
  - Map statutory record retention and tax supporting-document retention from current OHADA and CGI provisions.
- **Research status:** `OHADA-framework-verified-thresholds-and-filing-pending`

### Sector, customs and environment

- **requirements:**   - CEMAC Customs Code and common external tariff; import/export permits, customs declarations, valuation and origin.
  - Environmental assessment and permits for prescribed projects; oil, mining, water, forestry, wildlife, transport and construction have sector-specific regimes.
  - Special Economic Zone developer tax/customs incentives under Finance Law 2026 require the qualifying developer test and zone/activity eligibility; minimum investment condition identified as XAF 250 million.
- **Research status:** `2026-SEZ-rule-identified-customs-and-sector-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - DGID tax audit, reassessment, tax collection and penalties under CGI and Finance Law.
  - CNPS contribution recovery and employer sanctions.
  - Labour inspection and workplace safety enforcement.
  - ANIF/CEMAC AML supervisory and criminal enforcement.
  - Customs, environmental and sector regulators enforce licensing and border controls.
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **Research status:** `article-level-tax-labour-social-security-and-sector-penalty-matrix-pending`

### Open verification items

- Obtain official CGI digital text and extract current 2026 tax rates, thresholds, returns, due dates and penalties.
- Parse all Finance Law 2026 amendments and SEZ implementing rules, zone map and eligibility process.
- Verify company formation portal, RCCM forms, fees, beneficial-owner filing and annual obligations.
- Current CNPS contribution rates, caps, due dates and forms.
- Consolidated Labour Code, minimum wage, foreign worker permits, OHS and sanctions.
- Data protection/cybersecurity legislation and authority status.
- Current CEMAC AML text, national ANIF instruments, BO registry and sector guidance.
- OHADA audit thresholds and filing/retention rules.
- Province/commune permits, local fees and sector-specific environmental approvals.

### Source URLs recorded in the profile

- <https://a-tla.org/country/chad>
- <https://afriref.dev/td/>
- <https://ecofinances.gouv.td/wp-content/uploads/2026/06/Loi-n008-AN-SENAT-2025-Portant-loi-de-Finances-2026-LF-2026.pdf>
- <https://uggcafrica.com/investing-in-chad-ohada/>
- <https://www.observatoire.td/en/applications>
- <https://www.ohada.org/en/uniform-acts/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Comoros (KM)

**Research batch:** AFRICA-003 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** KMF
**Legal-source languages recorded:** Comorian, Arabic, French

**Local-jurisdiction scope:**

  - **units:**   - Grande Comore
  - Anjouan
  - Mohéli
  - **legalEffect:** Research indicates national framework; local island/municipal licensing and implementation require confirmation.

### Business registration and formation

- **framework:**   - OHADA Uniform Act on Commercial Companies
  - Commercial register and RCCM
- **authorities:**   - Agence Nationale pour la Promotion des Investissements (ANPI)
  - Commercial Registry
  - Tax Authority
- **requirements:**   - Register company and obtain tax identification; verify current ANPI/RCCM workflow and document list.
- **Research status:** `draft-research`

### Tax obligations

- **primaryLaw:**   - Code Général des Impôts
  - Loi n°11-07/2011 (reported in research; current amendments to verify)
- **corporateIncomeTax:**   - **rate:** 35
  - **conflictingResearchValues:**   - 15
  - 35
  - **note:** Multiple 2026 sources report 35% standard CIT (50% where turnover exceeds KMF 500 million); an earlier 15% research value is treated as superseded. Confirm against the General Tax Code before calculation.
- **vat:**   - **standardRate:** 10
  - **verification:** reported in research; verify current scope, thresholds, exemptions and commencement
  - **note:** 10% standard VAT with reduced rates (3% water/school fees/inter-island airfares, 5% restaurants/banking/international transport, 7.5% mobile, 25% casinos) and zero-rating for basic necessities; verify scope and filing cadence.
- **obligations:**   - Confirm annual CIT filing/payment dates and VAT periodicity directly from current OBR/Ministry guidance.
  - File the annual CIT return and pay tax by the statutory date; confirm whether the high-profit 50% rate applies to the taxpayer's turnover band.
  - Pay the minimum tax (reported around 3% of turnover) if it exceeds the normal tax.
  - Register for VAT, file periodic returns and remit tax; confirm filing frequency and exemptions.
  - Apply withholding tax on dividends, interest, royalties and service payments; confirm rates and treaty positions.
  - Maintain records and issue compliant invoices required for CIT, VAT and withholding.
  - Confirm customs, excise and sector-specific levies with the relevant authority.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **framework:**   - Labour Code Law 12/2012
  - CNPS legislation and Decree No. 14-176/PR/2014
- **obligations:**   - Employer and employee registration with CNPS; contribution base, rates and remittance cadence require current decree verification.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `draft-research`

### Employment, health and safety

- **framework:**   - Labour Code Law 12/2012
- **obligations:**   - Research reports 40-hour workweek and statutory annual leave; confirm current text, sector exceptions, OHS regulations and enforcement.
- **Research status:** `draft-research`

### Data protection and cyber

- **note:** The research deliverables do not establish a reliable current comprehensive data-protection position. Do not infer absence of law.
- **Research status:** `unknown-needs-primary-source-review`

### AML and beneficial ownership

- **framework:**   - Ordinance No. 3-002/PR/2003 (as amended; verify current consolidated text)
- **authorities:**   - Banque Centrale des Comores
  - Cellule de Renseignement Financier
- **obligations:**   - Confirm current AML/CFT law, covered entities, beneficial-owner filing obligations and FIU reporting requirements.
- **Research status:** `draft-research`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Acts and SYSCOHADA
- **obligations:**   - Prepare statutory accounts; audit thresholds and filing deadlines require current OHADA and local-law validation.
- **Research status:** `draft-research`

### Sector, customs and environment

- **framework:**   - National customs and environmental legislation
  - OHADA
- **obligations:**   - Sector licences (including banking and tourism) and environmental approvals may apply; obtain activity-specific local confirmation.
- **Research status:** `draft-research`

### Enforcement and penalties

- **note:** Penalty rates and interest figures in the research are inconsistent; no amounts are activated.
- **Research status:** `unknown-needs-primary-source-review`

### Open verification items

- CIT rate conflict: 15% versus 35%.
- VAT base, thresholds, filing cadence and current amendments need primary-source confirmation.
- Social contribution rates differ between deliverables; verify CNPS schedules.
- BO registry status and data-protection framework unresolved.
- High-profit 50% threshold and minimum-tax base/rate need primary-text confirmation.
- Withholding schedule and treaty network need confirmation.
- BO registry and data-protection framework remain unresolved.

### Source URLs recorded in the profile

- <https://globaltaxguide.com/countries/comoros.html>
- <https://uggcafrica.com/investing-in-comoros-ohada/>
- <https://www.a-tla.org/country/comoros>
- <https://www.mauritiustrade.mu/en/market-intelligence/explore-markets/comoros/investing-3>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Republic of the Congo (CG)

**Research batch:** AFRICA-003 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** XAF
**Legal-source languages recorded:** French

**Local-jurisdiction scope:**

  - **units:**   - 12 departments
  - **legalEffect:** Research indicates national tax/company framework; confirm municipal licensing and local levies.

### Business registration and formation

- **framework:**   - OHADA Uniform Act on Commercial Companies
  - Commercial Code
- **authorities:**   - Agence pour la Promotion des Investissements (API-Congo)
  - Agence Congolaise pour la Création des Entreprises (ACPCE)
  - RCCM
- **requirements:**   - Register at RCCM and obtain tax identification; company form/capital rules must be checked against current OHADA text.
- **Research status:** `draft-research`

### Tax obligations

- **primaryLaw:**   - Code Général des Impôts
  - Annual Finance Laws
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 2025 Finance Law reinstated the 30% general CIT rate (from temporary COVID reductions); special rates are 25% for microfinance/private schools, 28% for mining/quarrying/real estate and 33% for foreign legal entities. Confirm the taxpayer's regime.
- **vat:**   - **standardRate:** 18
  - **surtax:** 5
  - **effectiveCombinedRate:** 18.9
  - **note:** 18% VAT plus a 5% surtax calculated on the VAT amount (effective ~18.9%); a 5% reduced rate applies to certain goods and SEZ sales. Confirm the legal base and whether the surtax is combined with the standard rate.
- **obligations:**   - Research deliverables disagree on CIT filing deadline (end-June versus March/May). Treat deadline as unknown until current DGI calendar is checked.
  - VAT periodicity reported monthly; confirm taxpayer categories and due date.
  - File the annual CIT return and pay tax, including any minimum tax; confirm the 1% turnover minimum (floor XAF 1,000,000; 2% after two loss-making years).
  - Register for VAT, file periodic returns and remit VAT plus the 5% surtax; confirm the filing frequency and exemption list.
  - Use the certified SFEC electronic invoicing system for taxable transactions; non-compliance can trigger fines up to XAF 50 million and VAT disallowance.
  - Apply withholding taxes (reported 15% dividends, 20% interest/royalties/services) and confirm treaty reductions.
  - Apply sector-specific CIT rates and any special-economic-zone or reduced-rate regime to the correct entity.
  - Maintain accounting records, invoices and transfer-pricing documentation; confirm customs and excise obligations.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **framework:**   - Labour Code Law 45-75 (as amended)
  - CNSS legislation
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **obligations:**   - Research reports employer CNSS 20.28% and employee 4%, plus ONEM/INPP levies; validate each component and base against current schedules.
- **Research status:** `draft-research`

### Employment, health and safety

- **framework:**   - Labour Code Law 45-75 (as amended)
- **obligations:**   - Research reports 40-hour week and 26 days annual leave; verify current consolidated law, minimum wage, termination and OHS requirements.
- **Research status:** `draft-research`

### Data protection and cyber

- **framework:**   - Law No. 29-2019 of 10 October 2019 (reported)
- **authorities:**   - Commission Nationale pour la Protection des Données Personnelles (CNDP)
- **note:** Confirm commencement, implementing regulations, registration/permit requirements and cross-border transfer rules.
- **Research status:** `draft-research`

### AML and beneficial ownership

- **framework:**   - AML/CFT Law No. 35-2001 (amended; verify consolidation)
- **authorities:**   - Central Bank
  - Commission Bancaire
- **obligations:**   - Confirm current beneficial ownership register, DNFBP coverage, CDD and suspicious transaction reporting.
- **Research status:** `draft-research`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Acts / SYSCOHADA
- **obligations:**   - Maintain OHADA statutory accounts; confirm statutory audit thresholds and filing obligations.
- **Research status:** `draft-research`

### Sector, customs and environment

- **framework:**   - CEMAC Common External Tariff
  - National environmental and sector legislation
- **obligations:**   - Oil, gas and mining require sector authorisations; large projects may require environmental impact assessment.
- **Research status:** `draft-research`

### Enforcement and penalties

- **note:** Penalty amounts and interest require current CGI article-level validation.
- **Research status:** `unknown-needs-primary-source-review`

### Open verification items

- CIT filing deadlines conflict between research artifacts.
- VAT surtax mechanics and rate need statute-level verification.
- Payroll contribution components and bases need CNSS/ONEM/INPP schedules.
- Personal-data law commencement and CNDP powers need confirmation.
- SFEC scope, penalties and transition dates need confirmation.
- Minimum-tax loss-year rule and floor need primary-text confirmation.
- Surtax calculation and VAT filing cadence need statute-level verification.

### Source URLs recorded in the profile

- <https://taxesmap.app/jurisdiction/cg/>
- <https://taxsummaries.pwc.com/republic-of-congo>
- <https://uggcafrica.com/investing-in-congo-brazzaville-ohada-2/>
- <https://www.ohada.org/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Democratic Republic of the Congo (CD)

**Research batch:** AFRICA-003 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** CDF
**Legal-source languages recorded:** French

**Local-jurisdiction scope:**

  - **units:**   - 26 provinces
  - **legalEffect:** National company/tax framework with provincial and local levies/administration; province-specific obligations must be modelled separately and are not yet populated.

### Business registration and formation

- **framework:**   - OHADA Uniform Acts (DRC accession 2012)
  - National business registration legislation
- **authorities:**   - Guichet Unique de Création d’Entreprise
  - RCCM
  - Direction Générale des Impôts
  - CNSS
- **requirements:**   - Register at the Guichet Unique/RCCM and complete tax and social-security registrations; confirm capital rules and local workflow.
- **Research status:** `draft-research`

### Tax obligations

- **primaryLaw:**   - Code des impôts
  - VAT legislation
  - Annual Finance Laws
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 2026 reform laws 23/052 and 23/053 (in force 2026-01-01) maintain the 30% CIT and 1% turnover minimum tax; the reform replaces schedular taxes and runs a transition period. Confirm the taxpayer's regime and transitional treatment.
- **vat:**   - **standardRate:** 16
  - **registrationThreshold:** Not stated in this draft; verify before relying on it.
  - **note:** 16% standard VAT with 1%/5% reduced rates and zero-rating for exports; ordinary regime above CDF 300 million turnover. Confirm thresholds, filing cadence and any 2026 changes.
- **obligations:**   - Research reports annual CIT filing by 31 May and quarterly provisional payments; confirm current DGI calendar and taxpayer-specific deadlines.
  - Payroll withholding reported monthly; verify.
  - File the annual CIT return and pay provisional/minimum tax; the research reports 31 May filing and a 1% turnover minimum, but confirm the current DGI calendar.
  - Register for VAT, file periodic returns and remit tax; confirm the ordinary-regime turnover threshold and zero-rated exports.
  - Apply withholding taxes (reported 20% dividends/royalties, 14% services, interest 0-20% depending on financing) and confirm the 2026 reform treatment.
  - Comply with the 2026 corporate/personal income tax reform and any transition elections or notifications.
  - Maintain accounting records, invoices and transfer-pricing documentation; confirm provincial taxes, local licensing and customs.
  - Confirm e-invoicing/electronic reporting requirements and the sanctions for non-compliance.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **framework:**   - Labour Code Law 16/010 of 15 July 2016 (verify reference)
  - CNSS legislation
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **obligations:**   - Research reports employer CNSS 9%, employee 3.5%, plus ONEM 0.2% and INPP 1–3%; reconcile with current CNSS schedules and statutory bases.
- **Research status:** `draft-research`

### Employment, health and safety

- **framework:**   - Labour Code Law 16/010 (reported)
- **obligations:**   - Research reports 40-hour week and 24 days annual leave; verify current minimum wage, working-time exceptions, termination and OHS rules.
- **Research status:** `draft-research`

### Data protection and cyber

- **note:** Research states no comprehensive personal-data law, but this negative finding must be checked against current legislation and enacted digital laws.
- **Research status:** `unknown-needs-primary-source-review`

### AML and beneficial ownership

- **framework:**   - AML/CFT Law No. 22/068 of 27 December 2022 (verify scope and amendments)
- **authorities:**   - CENAREF
  - Banque Centrale du Congo
- **obligations:**   - Confirm current UBO filing rules, covered persons, reporting duties and registry access.
- **Research status:** `draft-research`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Acts / SYSCOHADA
  - National audit legislation
- **obligations:**   - Prepare OHADA accounts; research reports audit obligations for companies above employee/size thresholds, but exact Law 17/2022 scope and thresholds require primary validation.
- **Research status:** `draft-research`

### Sector, customs and environment

- **framework:**   - DRC Mining Code
  - Environment Law No. 11/2002
  - OHADA
- **obligations:**   - Mining and telecoms require sector authorisations; customs and trade regime membership/implementation must be confirmed from official customs sources.
- **Research status:** `draft-research`

### Enforcement and penalties

- **note:** Penalty amounts and interest require article-level validation.
- **Research status:** `unknown-needs-primary-source-review`

### Open verification items

- VAT registration threshold appears inconsistent (currency mismatch in report); withheld from runtime calculations.
- Social contribution rates conflict with other research notes; verify current CNSS schedules.
- Provincial taxes and local licensing need province-level coverage.
- BO and data-protection positions need current official confirmation.
- 2026 reform transition rules and withholding changes need DGI confirmation.
- Provincial tax and local licensing coverage needs province-level mapping.
- E-invoicing/electronic reporting obligations need confirmation.

### Source URLs recorded in the profile

- <https://a-tla.org/country/democratic-republic-congo>
- <https://taxsummaries.pwc.com/democratic-republic-of-the-congo>
- <https://uggcafrica.com/investing-in-dr-congo-ohada/>
- <https://www.ohada.org/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Côte d’Ivoire (CI)

**Research batch:** AFRICA-007 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** XOF
**Legal-source languages recorded:** French

**Local-jurisdiction scope:**

  - **units:**   - 14 districts including autonomous districts; regions, departments and communes
  - **legalEffect:** National OHADA company, tax and labour rules apply. Local authorities have statutory shares of local taxes and administer land, premises, municipal and business permits.
  - **jurisdictionCaptureRequired:**   - district
  - region
  - department
  - commune
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local tax allocation and municipal permits must be distinguished from national taxes; see Law 2003-489 and current local tax schedules.

### Business registration and formation

- **authorities:**   - Centre de Promotion des Investissements en Côte d’Ivoire (CEPICI)
  - RCCM
  - Direction Générale des Impôts
- **framework:**   - OHADA Uniform Acts
  - Investment Code (Law No. 2018-646)
  - CEPICI one-stop shop and commercial registry
- **requirements:**   - Register company through CEPICI and RCCM under applicable OHADA form.
  - Obtain tax identification and complete tax registration; obtain investment approval/incentive status where applicable.
  - Complete CNPS employer/employee registration and activity-specific permits.
  - Check municipal business licences and local charges at the establishment location.
- **Research status:** `cepici-ohada-registration-framework-identified-current-filing-and-annual-obligations-pending`

### Tax obligations

- **authority:** Direction Générale des Impôts (DGI); Customs Directorate
- **primaryLaw:**   - Code Général des Impôts 2026
  - Annexe fiscale à la Loi de Finances No. 2025-987 for 2026
  - Tax procedure code and implementing circulars
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** 25% standard CIT; 30% for telecommunications, IT/communication and gambling. Minimum tax is 0.5% of turnover (floor XOF 2,000,000, cap XOF 15,000,000 in the standard real regime). Confirm the 2026 CGI and fiscal annex.
- **vat:**   - **standardRate:** 18
  - **note:** 18% standard VAT; a 9% reduced rate applies to certain essential goods. Confirm the current CGI 2026 annex, exemptions and filing cadence.
- **obligations:**   - DGI portal provides CGI 2026, 2026 fiscal annex, doctrine and official bulletin.
  - Register and file corporate income, VAT, withholding, payroll, local taxes and customs according to taxpayer regime.
  - Electronic invoicing platform FNE and standardised receipt terminal (TERNE) are referenced by DGI; verify compulsory taxpayer scope, phased dates and technical requirements.
  - Local tax sharing and local authority charges follow Law No. 2003-489 and local schedules.
  - File the annual CIT return and pay tax, including the minimum tax; confirm the DGI calendar and the real/simplified regime.
  - Register for VAT, file periodic returns and remit tax; confirm the threshold, reduced/zero rates and filing frequency.
  - Apply withholding tax on non-resident payments (20% standard; treaty rates may reduce royalties to about 10%/5%); confirm the applicable treaty.
  - Comply with payroll and social-security contributions; confirm the current CNPS/CGS-RES schedules and payment dates.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Caisse Nationale de Prévoyance Sociale (CNPS)
  - DGI
- **framework:**   - Social security legislation and CNPS contribution schedules
  - Labour Code and payroll withholding laws
- **requirements:**   - Register employers and employees with CNPS and comply with pension, family allowance and occupational injury branches.
  - Operate payroll tax withholding and monthly declarations with DGI.
  - Verify employer/employee rates, wage ceilings, branch-specific bases, expatriate coverage and deadlines from current CNPS schedules.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `cnps-contribution-schedule-and-payroll-deadlines-pending`

### Employment, health and safety

- **framework:**   - Labour Code Law No. 2015-532 of 20 July 2015, as amended
  - Occupational health and safety and social dialogue instruments
- **requirements:**   - Apply rules for employment contracts, wages, working time, leave, termination, collective bargaining, worker representation and foreign workers.
  - Maintain workplace safety, occupational medicine and accident reporting controls.
  - Verify current decrees, sectoral collective agreements, minimum wage and penalties.
- **Research status:** `labour-code-identified-current-decrees-and-osh-rules-pending`

### Data protection and cyber

- **framework:**   - Law No. 2013-450 of 19 June 2013 on protection of personal data
  - Cybersecurity and electronic communications laws
- **authority:** Autorité de Régulation des Télécommunications/TIC de Côte d’Ivoire (ARTCI) / personal data protection authority functions under Law 2013-450
- **requirements:**   - Map controller declarations/authorisations, data-subject rights, security, transfers, retention and regulator powers from Law 2013-450 and implementing decrees.
  - Confirm current registration forms, cross-border transfer approvals and breach notification requirements.
  - Assess cybercrime and telecom obligations separately.
- **Research status:** `2013-personal-data-law-identified-current-regulator-procedures-and-decrees-pending`

### AML and beneficial ownership

- **framework:**   - WAEMU AML/CFT uniform framework and national transposition; current law and amendments to verify
  - OHADA company beneficial ownership disclosure requirements
- **authorities:**   - CENTIF-CI
  - BCEAO and sector supervisors
- **requirements:**   - Map CDD, beneficial owner, PEP, sanctions, record keeping, internal controls and STR duties by obliged entity.
  - Verify company UBO filing requirements under national implementation and RCCM processes.
- **Research status:** `waemu-aml-framework-and-centif-identified-current-national-text-and-ubo-register-pending`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Acts and SYSCOHADA
  - OHADA accounting law and financial information
- **requirements:**   - Maintain statutory books and annual accounts under SYSCOHADA.
  - Determine statutory audit requirements and thresholds, filing/publication and retention by company form and size.
- **Research status:** `ohada-accounting-framework-identified-audit-threshold-mapping-pending`

### Sector, customs and environment

- **framework:**   - UEMOA and ECOWAS customs arrangements
  - Environmental Code and environmental assessment rules
  - Mining, petroleum, telecom, banking, insurance and sector laws
- **requirements:**   - Apply regional customs classification, valuation, origin, transit and import/export permits.
  - Mining, hydrocarbons, banking, insurance, telecom, health, construction and other regulated activities require licences and reporting.
  - Environmental assessment, land, water and waste permits depend on project and location.
- **Research status:** `sector-and-environmental-permit-schedules-pending`

### Enforcement and penalties

- **mechanisms:**   - DGI tax audits, reassessments, penalties and collection
  - CNPS contribution recovery
  - Labour inspection
  - ARTCI data protection/cyber enforcement
  - CENTIF-CI and sector AML supervision
  - Customs and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** 2026 tax amendments and current privacy/AML rules require article-level sanction and appeal mapping.
- **Research status:** `2026-article-level-sanctions-matrix-pending`

### Open verification items

- Extract all 2026 CGI and annex provisions, rates, thresholds, deadlines and penalties.
- Verify FNE/TERNE electronic invoicing scope and commencement.
- Obtain CNPS contribution tables and payment calendar.
- Confirm Labour Code amendments, minimum wage, OHS decrees and sanctions.
- Verify Law 2013-450 implementing decrees, regulator and cross-border transfer process.
- Confirm current AML/CFT law, CENTIF guidance and UBO filing.
- Map local authority taxes and sector/environmental permits.
- 30% telecom/IT/gambling rate and the minimum-tax floors/caps need CGI confirmation.
- VAT reduced-rate list, thresholds and filing cadence need the current annex.
- Withholding treaty rates and social-security schedules need confirmation.

### Source URLs recorded in the profile

- <https://practiceguides.chambers.com/practice-guides/corporate-tax-2026/cte-divoire/trends-and-developments/O24605>
- <https://uggcafrica.com/investing-in-cote-divoire-ohada/>
- <https://www.cepici.gouv.ci/>
- <https://www.dgi.gouv.ci/>
- <https://www.fiscalitelocale.dgi.gouv.ci/legislation.php>
- <https://www.ohada.org/>
- <https://www.pwc.com/gh/en/assets/pdf/cote-divoire-tax-facts-figures-2026.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Djibouti (DJ)

**Research batch:** AFRICA-003 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** DJF
**Legal-source languages recorded:** Arabic, French

**Local-jurisdiction scope:**

  - **units:**   - National jurisdiction
  - Djibouti International Free Trade Zone
  - **legalEffect:** National regime with distinct free-zone/investment incentive treatment; confirm eligibility and zone-specific obligations.

### Business registration and formation

- **framework:**   - Commercial Code 2010
  - Investment Code
- **authorities:**   - Agence Nationale de Promotion des Investissements (ANPI)
  - Guichet Unique
  - Trade Register
  - Tax Authority
  - CNSS
- **requirements:**   - Register through ANPI/Guichet Unique, trade register, tax and social-security authorities; verify current forms and fees.
- **Research status:** `draft-research`

### Tax obligations

- **primaryLaw:**   - Code Général des Impôts
  - Investment Code
  - Free-zone legislation
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** 25% CIT (Article 56 of the CGI) with a 1% turnover minimum tax that applies whenever it exceeds the 25% profits tax; free-zone entities may have extended exemptions. Confirm the taxpayer's regime.
- **vat:**   - **standardRate:** 10
  - **note:** 10% standard VAT (Article 187); confirm the registration threshold, filing categories and any free-zone treatment.
- **obligations:**   - Research reports annual filing around April and monthly VAT for taxpayers above a turnover threshold; exact current statutory due dates and threshold are not production-ready.
  - File the annual CIT return and pay tax; research reports filing around April, but confirm the current statutory date and any provisional payments.
  - Register for VAT and file periodic returns; confirm the turnover threshold and monthly/quarterly categories.
  - Pay the 1% turnover minimum tax where it exceeds the normal profits tax.
  - Apply withholding tax on dividends, interest and royalties (reported 10%) and confirm free-zone/treaty treatment.
  - Register with CNSS and comply with employer/employee contributions; reconcile the conflicting 13% vs 15.7% employer rates.
  - Maintain accounting records, invoices and customs documentation; confirm sector and free-zone obligations.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **framework:**   - Labour Code Law 133/AN/05/5ème L of 28 January 2006
  - CNSS legislation
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **obligations:**   - Research reports CNSS payroll rates of 13% or 15.7% in different sources and a separate free-zone rate. Do not use until reconciled against current CNSS schedule.
- **Research status:** `conflicting-rate-review-required`

### Employment, health and safety

- **framework:**   - Labour Code Law 133/AN/05/5ème L
- **obligations:**   - Research reports 48-hour week and no statutory minimum wage; verify current amendments, collective agreements, leave and OHS rules.
- **Research status:** `draft-research`

### Data protection and cyber

- **framework:**   - Electronic communications legislation (2018 reported)
- **note:** Research says no comprehensive data-protection act; confirm against current Gazette and regulator materials before treating this as absence.
- **Research status:** `unknown-needs-primary-source-review`

### AML and beneficial ownership

- **framework:**   - AML/CFT Act 2004-005 (as amended; verify consolidation)
- **authorities:**   - Commission Nationale Anti-Blanchiment
  - Banque Centrale de Djibouti
- **obligations:**   - Confirm current UBO disclosure, customer due diligence, DNFBP coverage and FIU reporting.
- **Research status:** `draft-research`

### Accounting, audit and records

- **framework:**   - Commercial Code
  - Applicable accounting standards
- **obligations:**   - Confirm statutory accounting basis, record-retention periods and audit triggers from current legislation.
- **Research status:** `draft-research`

### Sector, customs and environment

- **framework:**   - Customs Code
  - Investment Code
  - Free-zone rules
- **obligations:**   - Port, logistics, financial, telecom and other regulated activities require activity-specific authorisations; free-zone benefits are conditional.
- **Research status:** `draft-research`

### Enforcement and penalties

- **note:** Penalty multiples and interest rates in research are not reconciled to current statutory text.
- **Research status:** `unknown-needs-primary-source-review`

### Open verification items

- Social-security rates conflict (13% versus 15.7%; free-zone rate also reported).
- CIT terminology and filing dates need confirmation.
- VAT threshold and return cadence need current DGI circulars.
- Data-protection law status and AML/BO registry rules need primary validation.
- Employer social-security rate conflict (13% vs 15.7%) and free-zone rate need CNSS confirmation.
- CIT filing date and minimum-tax computation need the current DGI calendar.

### Source URLs recorded in the profile

- <https://arrive.now/taxes/djibouti/>
- <https://www.geofiscalstatus.com/jurisdictions/djibouti.html>
- <https://www.openaccountants.com/skills/dj-tax-overview>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Egypt (EG)

**Research batch:** AFRICA-003 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** EGP
**Legal-source languages recorded:** Arabic

**Local-jurisdiction scope:**

  - **units:**   - 27 governorates
  - Special Economic Zones and investment zones
  - **legalEffect:** National tax/labour/privacy law with zone- and activity-specific licensing/incentive regimes.

### Business registration and formation

- **framework:**   - Companies Law No. 159/1981 (as amended)
  - Investment Law No. 72/2017
- **authorities:**   - General Authority for Investment and Free Zones (GAFI)
  - Commercial Registry
  - Egyptian Tax Authority
- **requirements:**   - Use GAFI/Commercial Registry incorporation processes; complete tax registration and activity-specific licensing. Foreign ownership and minimum capital depend on legal form and sector.
- **Research status:** `draft-research`

### Tax obligations

- **primaryLaw:**   - Income Tax Law No. 91/2005 (as amended)
  - VAT Law No. 67/2016
  - Annual Finance Laws
- **corporateIncomeTax:**   - **rate:** 22.5
  - **note:** 22.5% standard CIT; 40.55% for oil and gas exploration/production, 40% for the Suez Canal Authority and Central Bank; capital gains 22.5% (10% for listed shares). Confirm special-sector treatment.
- **vat:**   - **standardRate:** 14
  - **registrationThreshold:** Not stated in this draft; verify before relying on it.
  - **note:** 14% standard VAT; 5% on production machinery/equipment and 0% on exports; the June 2026 reform set medical equipment VAT at 5% and crude petroleum at 10% (schedule tax). Confirm the final text and filing rules.
- **obligations:**   - Corporate tax return deadline and instalment schedules in research need current ETA calendar verification.
  - VAT filing cadence is reported monthly; confirm small-taxpayer exceptions and e-invoice obligations.
  - File the annual CIT return and pay instalments; confirm the ETA calendar, July-June fiscal year and any transitional rules under Laws 148-155/2026.
  - Register for VAT and file periodic returns; confirm the EGP 500,000 registration threshold, small-taxpayer exceptions and the 2026 VAT amendments.
  - Comply with mandatory e-invoicing and any e-receipt/e-reporting requirements; confirm scope and phase-in.
  - Apply withholding tax on non-resident payments (20% interest/royalties/services; 10% dividends, 5% listed) and confirm treaty relief.
  - Apply payroll withholding and social insurance under the new Labour Law 14/2025 and its transition rules; reconcile with Law 12/2003.
  - Maintain accounting records, invoices and transfer-pricing documentation; confirm customs, excise and sector-specific obligations (oil/gas, Suez, banking).
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **framework:**   - Labour Law No. 12/2003 (replaced/updated by Law No. 14/2025; transition and commencement to verify)
  - Social Insurance and Pensions Law No. 148/2019
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **obligations:**   - Research contains materially conflicting social-insurance estimates (employer 18%/24% and employee 6%/14%). Do not calculate payroll contributions until wage caps, branches and current schedule are validated.
- **Research status:** `conflicting-rate-review-required`

### Employment, health and safety

- **framework:**   - Labour Law No. 14/2025 (new labour law; confirm commencement and transitional rules)
  - Occupational safety legislation
- **obligations:**   - Review current new Labour Law rather than relying on 2003 law summary; validate hours, leave, termination, contracts and OHS rules.
- **Research status:** `new-law-transition-review-required`

### Data protection and cyber

- **framework:**   - Personal Data Protection Law No. 151/2020
  - Cybercrime Law No. 175/2018
  - Executive Regulations Decree No. 816/2025 (reported; verify official publication)
- **authorities:**   - Personal Data Protection Center
- **obligations:**   - Confirm commencement and operational licensing/permit requirements, cross-border transfer approvals, DPO and breach notification rules against official executive regulations.
- **Research status:** `draft-research`

### AML and beneficial ownership

- **framework:**   - Anti-Money Laundering Law No. 80/2002 (as amended)
- **authorities:**   - Egyptian Money Laundering and Terrorist Financing Combating Unit
  - Central Bank of Egypt
- **obligations:**   - Confirm beneficial-owner disclosure requirements, GAFI registry scope, covered entities and current CDD/STR rules.
- **Research status:** `draft-research`

### Accounting, audit and records

- **framework:**   - Egyptian Accounting Standards
  - Companies Law No. 159/1981
- **obligations:**   - Audit obligations depend on legal form and thresholds; validate auditor appointment, filing and record retention.
- **Research status:** `draft-research`

### Sector, customs and environment

- **framework:**   - Customs Law No. 207/2020
  - Environmental Law No. 4/1994
  - Sector-specific licensing laws
- **obligations:**   - Customs registration and activity-specific approvals; oil/gas, telecom, financial and other regulated sectors require regulator licences.
- **Research status:** `draft-research`

### Enforcement and penalties

- **note:** Penalty amounts, interest and surcharges require article-level verification against current laws and ETA decisions.
- **Research status:** `unknown-needs-primary-source-review`

### Open verification items

- Social insurance rates conflict materially; no payroll calculator values enabled.
- New Labour Law 14/2025 transition/commencement must be reconciled with legacy Law 12/2003.
- VAT threshold, tax filing deadlines and e-invoice scope require current ETA confirmation.
- PDPL executive regulations and operational permit/registration rules require official text.
- Final text/commencement of the June 2026 VAT amendments and Laws 148-155/2026 need confirmation.
- E-invoicing scope and phase-in dates need ETA confirmation.
- Payroll/social-insurance reconciliation across the 2025 labour law transition is unresolved.

### Source URLs recorded in the profile

- <https://taxsummaries.pwc.com/egypt>
- <https://uggcafrica.com/investing-in-egypt/>
- <https://www.deloitte.com/content/dam/assets-shared/docs/services/tax/2026/dttl-tax-egypthighlights-2026.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Equatorial Guinea (GQ)

**Research batch:** AFRICA-004 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** XAF
**Legal-source languages recorded:** Spanish, French, Portuguese

**Local-jurisdiction scope:**

  - **units:**   - Continental Region (Río Muni)
  - Bioko Norte
  - Bioko Sur
  - Annobón
  - Litoral
  - Centro Sur
  - Kie-Ntem
  - Wele-Nzas
  - Insular municipalities
  - **legalEffect:** Tax, company and labour rules are principally national. Island/municipal land use, premises, environmental and activity permits may require location-specific authorisations. Hydrocarbon and other strategic projects have distinct sector regimes.
  - **jurisdictionCaptureRequired:**   - region
  - province
  - municipality
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** No province-specific corporate tax rate is asserted; obtain local permit schedules and applicable regional administrative rules.

### Business registration and formation

- **authorities:**   - Ministerio de Comercio
  - Registro de Empresas / competent commercial registry
  - Ventanilla Única Empresarial where operational
  - Administración Tributaria
- **framework:**   - Companies and commercial legislation (consolidated current text to obtain)
  - General Tax Law No. 1/2024 of 19 November 2024
  - OHADA membership and applicable Uniform Acts must be confirmed against current treaty/depositary status before relying on them
- **requirements:**   - Determine legal form, ownership and any foreign-investment or strategic-sector restrictions before incorporation.
  - Register constitutive documents with the competent company/commercial registry and obtain tax identification and required commercial authorisations.
  - Complete tax registration and obtain municipal/premises and sector permits before operations.
  - Confirm current one-stop-shop workflow, beneficial-owner disclosure and post-incorporation filing obligations with the competent registry.
- **Research status:** `national-framework-and-2024-tax-law-identified-registry-procedure-and-company-law-consolidation-pending`

### Tax obligations

- **authority:** Administración Tributaria / Ministry responsible for Finance
- **primaryLaw:**   - General Tax Law No. 1/2024 of 19 November 2024
  - Annual Finance Laws and implementing ministerial orders
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** Law No. 1/2024 (December 2024, effective 2025) reduced CIT from 35% to 25%, with a minimum payment floor of 1.5% of quarterly revenues; a new financial activities tax applies to non-VAT transactions at 5-18%. Confirm the taxpayer's regime.
- **vat:**   - **standardRate:** 15
  - **note:** 15% standard VAT (lowest in CEMAC), 5% reduced rate and zero-rated listed products/equipment; the reduced rate was lowered from 6% and scope extended to e-commerce. Confirm the current consolidated text.
- **obligations:**   - Order No. 04/2025 of 5 September 2025 requires VAT to be reflected on invoices for taxable supplies; confirm exact scope, commencement and exceptions from the order and Tax Law.
  - Maintain tax registration, compliant invoices, accounting records and returns required for each tax and taxpayer category.
  - Confirm annual tax returns, advance payments, withholding, VAT periods and payment deadlines directly from current official calendar.
  - File the annual CIT return and pay tax, including the 1.5% minimum payment floor; confirm whether the floor is computed quarterly and credited against CIT.
  - Register for VAT, issue compliant invoices (Order No. 04/2025 requires VAT on invoices for taxable supplies) and file periodic returns.
  - Apply withholding tax on non-resident payments (services 10%; dividends/interest 15%; royalties 10% outside CEMAC) and confirm treaty/treaty-free positions.
  - Register with INSESO and comply with employer/employee contributions, wage bases and ceilings; confirm the current schedule.
  - Maintain accounting records, invoices and transfer-pricing documentation; confirm customs, excise and sector-specific oil/gas rules.
  - Confirm tax incentives, free-zone exemptions and any minimum-tax or anti-avoidance rules that apply to the entity.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Instituto de Seguridad Social (INSESO)
  - Ministry responsible for Labour
- **framework:**   - National social-security legislation and implementing regulations (current consolidated text required)
- **requirements:**   - Register employer and covered workers with INSESO before/at the legally prescribed commencement of employment.
  - Withhold and remit applicable employee contributions and pay employer contributions using current contribution bases and schedules.
  - Maintain payroll, employment, accident and contribution records; confirm expatriate coverage and bilateral social-security arrangements.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `contribution-rates-ceilings-and-remittance-deadlines-pending-primary-source-review`

### Employment, health and safety

- **framework:**   - Current national Labour Law and implementing regulations (consolidated text and amendments required)
  - Occupational health, safety and workplace accident legislation
- **requirements:**   - Use written employment terms and comply with statutory rules on wages, working time, leave, termination, worker representation and foreign workers.
  - Maintain workplace risk controls, incident reporting and occupational health arrangements appropriate to activity.
  - Do not apply legacy labour provisions until repeal, replacement and commencement status is confirmed.
- **enforcement:**   - Labour inspectorate and competent courts
- **Research status:** `current-labour-code-version-and-article-level-obligations-pending`

### Data protection and cyber

- **framework:**   - Current personal-data protection and electronic communications laws require official Gazette review
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - No reliable comprehensive current data-protection statute and regulator mapping is established in this research pass.
  - Do not infer that no data-protection law exists. Confirm constitutional, sectoral, telecom, cybercrime, confidentiality and cross-border transfer provisions before defining controls.
- **Research status:** `primary-law-and-regulator-identification-pending`

### AML and beneficial ownership

- **framework:**   - National AML/CFT legislation and CEMAC regional instruments, as applicable; current consolidated national enactments to verify
- **authorities:**   - BEAC and COBAC for relevant financial-sector supervision; national FIU designation and current reporting channels to verify
- **requirements:**   - Map CDD, beneficial-owner identification, PEP screening, record retention, suspicious transaction reporting and sanctions screening by obliged-entity class.
  - Confirm national UBO registry or disclosure requirements; do not assume a public central register.
- **Research status:** `national-aml-statute-fiu-and-ubo-mechanism-pending`

### Accounting, audit and records

- **framework:**   - National accounting legislation and any applicable OHADA/CEMAC accounting framework; applicability and current SYSCOHADA status must be confirmed
- **requirements:**   - Identify applicable accounting framework by entity type and sector; preserve statutory books, invoices and supporting documents.
  - Confirm annual accounts approval, filing/publication, auditor appointment thresholds and retention periods from current company/accounting law.
- **Research status:** `accounting-framework-and-audit-thresholds-pending`

### Sector, customs and environment

- **framework:**   - CEMAC customs framework and national customs legislation
  - Hydrocarbons, mining, forestry, telecom, banking, insurance and environmental laws
- **requirements:**   - Import/export requires customs classification, declarations, origin and valuation compliance; check CEMAC tariff and national controls.
  - Oil and gas, mining, forestry, financial services and telecom activity require sector authorisations and may impose local-content, reporting and environmental obligations.
  - Screen projects for environmental assessment, land and community approvals and waste/emissions controls.
- **Research status:** `sector-specific-licensing-and-environmental-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - Tax reassessment, late-payment and invoice-compliance enforcement under the 2024 General Tax Law
  - Labour and social-security inspections and contribution recovery
  - Customs and sector-regulator enforcement; criminal proceedings where prescribed
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No monetary penalty is enabled until the exact current article, amendment, effective date and responsible authority are recorded.
- **Research status:** `article-level-sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain official full text and commencement provisions of General Tax Law No. 1/2024 and all 2025/2026 amendments.
- Verify current corporate and VAT rates, thresholds, exemptions, filing cadence and tax deadlines.
- Confirm company registry law, foreign-investment requirements and OHADA applicability.
- Verify INSESO contribution rates, wage bases, ceilings and payment calendar.
- Identify current Labour Code and OHS implementing regulations.
- Verify data-protection, AML/FIU and beneficial-owner registry rules.
- Confirm accounting framework, auditor thresholds and customs/sector/environmental permits.
- Final consolidated text of Law 1/2024 and 2025/2026 amendments need primary-source verification.
- INSESO contribution bases/ceilings and payment calendar need confirmation.
- Free-zone and tax-incentive eligibility needs confirmation.

### Source URLs recorded in the profile

- <https://documents1.worldbank.org/curated/en/099110226133018790/pdf/P512960-28d629a6-e6d1-4082-a028-96444ca40529.pdf>
- <https://uggcafrica.com/investing-in-equatorial-guinea-ohada/>
- <https://www.guineaecuatorialpress.com/>
- <https://www.guineaecuatorialpress.com/noticias/orden_ministerial_relativa_al_iva>
- <https://www.state.gov/reports/2026-investment-climate-statements/equatorial-guinea>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Eritrea (ER)

**Research batch:** AFRICA-004 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** ERN
**Legal-source languages recorded:** Tigrinya, Arabic, English

**Local-jurisdiction scope:**

  - **units:**   - Central
  - Anseba
  - Gash-Barka
  - Debub
  - Northern Red Sea
  - Southern Red Sea regions; municipalities
  - **legalEffect:** Core commercial, tax, labour and licensing framework is national. Regional/municipal land, premises, construction, local service and sector permissions may vary.
  - **jurisdictionCaptureRequired:**   - region
  - subregion
  - municipality
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** No regional tax variations are asserted; confirm municipal licences and regional administrative approvals.

### Business registration and formation

- **authorities:**   - Ministry of Trade and Industry
  - Business Licensing Office / competent regional licensing office
  - Ministry of Finance
- **framework:**   - Commercial Code and business licensing legislation (current operative instruments and amendments require official Gazette confirmation)
  - Investment Proclamation No. 59/1994, as amended, where applicable
- **requirements:**   - Confirm whether the proposed activity is open to private and foreign investment and whether a licence or investment approval is required.
  - Obtain the appropriate business licence and register business particulars with the competent national or regional authority.
  - Confirm tax registration, premises approval, foreign exchange and import permissions before trading.
  - Verify legal form, ownership limits, annual renewal and change-notification rules from current official instruments.
- **Research status:** `licensing-and-investment-framework-identification-pending-current-consolidated-law`

### Tax obligations

- **authority:** Ministry of Finance / Inland Revenue Department
- **primaryLaw:**   - Income Tax Proclamation and amendments (current consolidated instrument number and text to verify)
  - Business tax, customs and indirect-tax instruments; current operative law must be confirmed
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% corporate income tax under Proc. 116/2001 art. 4; mining profits are taxed under the mining legislation, and profits set aside for reinvestment are taxed at 20%. There is no dividend tax. Confirm the current consolidated text.
- **vat:**   - **standardRate:** 4
  - **note:** Eritrea has no formal VAT. The published framework is a sales tax: 5% on Schedule A goods, 12% on other goods (unless exempt), 5% on Schedule B services and 10% on Schedule C/other services, unless exempt. Do not present this as VAT.
- **obligations:**   - Obtain tax identification and confirm applicable business income tax, withholding, payroll tax and customs obligations before commencement.
  - Build filing periods and payment deadlines only from current official tax notices and the taxpayer's licence/category.
  - Retain accounting records and tax invoices in the form and language required by the competent authority.
  - File the annual corporate income tax return and pay 30% tax on taxable profits; confirm the current return and payment calendar.
  - Apply the sales-tax/excise framework to goods and services by schedule, including exemptions and any turnover-based levies.
  - Apply withholding tax on dividends/interest/royalties (reported 10%) and confirm the rates and residency rules.
  - Maintain accounting records and tax invoices in the required form/language; confirm customs and export/import duties.
  - Register with the competent tax authority and obtain any business licence/permit required before commencing operations.
  - Confirm whether any social-security, pension or professional levy applies; public sources indicate no employer/employee social-security contribution.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Ministry responsible for Labour and Human Welfare
  - National pension/social insurance authority, if applicable under current law
- **framework:**   - Labour Proclamation No. 118/2001 (operative status and amendments to confirm)
  - National service and pension-related laws, where applicable
- **requirements:**   - Confirm whether the employer and employee fall within national service, pension, social insurance or other statutory contribution schemes.
  - Document employment terms, payroll, wage payments, leave, termination and workplace accident arrangements.
  - Do not assume a universal employer/employee contribution rate without a current official schedule.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `coverage-rates-and-employer-registration-obligations-pending`

### Employment, health and safety

- **framework:**   - Labour Proclamation No. 118/2001 (current text and commencement to verify)
  - Workplace health and safety and national service instruments
- **requirements:**   - Verify employment contract, minimum wage (if prescribed), hours, rest, leave, termination, dispute resolution and foreign-worker provisions from current law.
  - Identify occupational safety, accident reporting, inspection and sector-specific workplace requirements.
  - Check legal interaction between private employment and national service obligations.
- **Research status:** `primary-law-consolidation-and-enforcement-mapping-pending`

### Data protection and cyber

- **framework:**   - No comprehensive current data-protection statute verified in this research pass
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Do not treat absence as established. Verify constitutional privacy protections, telecom secrecy, cybercrime, financial confidentiality, records and cross-border transfer rules.
  - Apply secure access, retention minimisation and incident response as prudent controls without representing them as specific statutory duties.
- **Research status:** `primary-law-and-regulator-identification-pending`

### AML and beneficial ownership

- **framework:**   - Current national AML/CFT statute, implementing regulations and FIU mandate require official-source confirmation
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Do not activate AML obligations, reporting addresses or UBO filings until current legislation and competent authorities are confirmed.
  - For regulated financial activity, obtain current central-bank and sector-supervisor directives on CDD, PEPs, sanctions, record retention and suspicious transaction reporting.
- **Research status:** `primary-law-authority-and-ubo-framework-pending`

### Accounting, audit and records

- **framework:**   - National commercial/accounting legislation (current instruments and accounting standards require verification)
- **requirements:**   - Confirm required ledgers, financial statements, audit requirements, annual filing, retention periods and currency/record language rules for each legal form.
  - Do not apply OHADA or IFRS by default without an applicable enactment or regulator direction.
- **Research status:** `primary-accounting-and-audit-rules-pending`

### Sector, customs and environment

- **framework:**   - Customs and import/export licensing rules
  - Mining, fisheries, agriculture, energy, telecom, banking and environmental laws
- **requirements:**   - Import/export, foreign currency, customs valuation, restricted goods and foreign trade may require prior approvals; verify current controls before transactions.
  - Mining, fisheries, energy, telecom, financial services and other regulated activities require competent authority licences.
  - Confirm environmental assessment, land access, water, waste and workplace approvals by project and region.
- **Research status:** `activity-specific-permit-and-customs-research-pending`

### Enforcement and penalties

- **mechanisms:**   - Business licence suspension or revocation and administrative enforcement
  - Tax and customs assessment and collection
  - Labour inspection and sectoral enforcement under applicable current instruments
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty values are loaded because operative provisions and current schedules were not verified.
- **Research status:** `current-enforcement-authorities-and-penalty-basis-pending`

### Open verification items

- Obtain current official Gazette and consolidated commercial code/business licensing rules.
- Verify current income-tax and indirect-tax framework, rates, tax base, thresholds and filing deadlines.
- Confirm foreign investment, ownership, licensing and foreign-exchange rules.
- Establish employer/employee social-security and pension coverage, contribution bases and deadlines.
- Confirm current Labour Proclamation status, national service interactions and OHS regulations.
- Identify data-protection/cybercrime rules and competent regulator.
- Obtain AML/CFT statute, FIU mandate and UBO requirements.
- Verify accounting standards, audit triggers, customs and environmental licensing.
- No formal VAT; confirm whether any VAT/GST or replacement indirect tax has been introduced.
- Mining-specific tax and royalty regime needs the mining code.
- Current consolidated income-tax text, return calendar and withholding rates need official confirmation.

### Source URLs recorded in the profile

- <https://investmentpolicy.unctad.org/investment-laws/laws/255/eritrea-investment-proclamation->
- <https://taxatlas.io/country/eritrea>
- <https://www.ilo.org/dyn/natlex/natlex4.detail?p_lang=en&p_isn=40134>
- <https://www.ilo.org/dyn/natlex/natlex4.detail?p_lang=en&p_isn=61854>
- <https://www.openaccountants.com/skills/er-tax-overview>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Eswatini (SZ)

**Research batch:** AFRICA-004 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** SZL
**Legal-source languages recorded:** siSwati, English

**Local-jurisdiction scope:**

  - **units:**   - Hhohho
  - Lubombo
  - Manzini
  - Shiselweni regions; Tinkhundla and municipalities
  - **legalEffect:** Core companies, tax, labour, AML and data-protection legislation is national. Municipal planning, trading, building, public-health and local service permissions may vary by municipality and site.
  - **jurisdictionCaptureRequired:**   - region
  - municipality
  - tinkhundla
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** No region-specific corporate tax rates are asserted; municipal business and premises permit schedules must be captured by locality.

### Business registration and formation

- **authorities:**   - Registrar of Companies
  - Ministry of Commerce, Industry and Trade
  - Eswatini Investment Promotion Authority (EIPA)
  - Eswatini Revenue Service (ERS)
- **framework:**   - Companies Act No. 8 of 2009
  - Business Registration and licensing requirements administered by the Registrar of Companies and competent authorities
- **requirements:**   - Select company form and prepare memorandum and articles in accordance with Companies Act No. 8 of 2009; official Registrar guidance states paid preparation of company documents is restricted to legal practitioners.
  - Register with the Registrar of Companies and obtain business/trading licences appropriate to the activity and locality.
  - Register with ERS for tax and obtain any sector, municipal and premises approvals.
  - Check foreign investor, reserved activity and investment incentive requirements with EIPA and the responsible ministry.
- **Research status:** `company-law-and-registrar-process-identified-licence-and-annual-return-matrix-pending`

### Tax obligations

- **authority:** Eswatini Revenue Service (ERS)
- **primaryLaw:**   - Income Tax Order, 1975, as amended
  - Value Added Tax Act, 2011 and amendments
  - Customs and Excise Act, 1971
  - Revenue Authority Act, 2008
  - Income Tax Amendment Act, 2023 (commencement by Gazette notice must be confirmed)
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** 25% CIT for 2026 (OECD/ERS); the Income Tax Order and 2023 Amendment Act must be reconciled for commencement, rates and schedules. Presumptive tax is 1.75% of turnover (0% up to E50,000).
- **vat:**   - **standardRate:** 15
  - **note:** 15% standard VAT under the VAT Act 2011; Legal Notice 130 of 2025 amends the schedules. Confirm the registration threshold, exemptions and filing cadence.
- **obligations:**   - Register with ERS and obtain tax compliance status as required for relevant transactions and licences.
  - Apply current corporate income tax, withholding, VAT, PAYE, customs and excise rules by taxpayer and transaction category.
  - The ERS tax legislation portal lists VAT Schedule Legal Notice 130 of 2025 and the Income Tax Amendment Act 2023; commencement and current schedules must be checked before calculation.
  - Confirm annual return dates, provisional payments, VAT filing frequency, PAYE remittance and electronic filing requirements from ERS notices.
  - File the annual CIT return within 120 days after the financial year-end and pay tax; confirm the current ERS calendar and provisional-payment rules.
  - Register with ERS, obtain tax compliance status and file VAT returns at the confirmed frequency; apply the 15% rate and 2025 schedule amendments.
  - Comply with the TaxCore/e-invoicing framework introduced in July 2026, including electronic fiscal devices and fiscal-data submission.
  - Register with ENPF and remit employer/employee contributions (2026 maxima E215 each) and PAYE; confirm ceilings and deadlines.
  - Apply presumptive tax where eligible (1.75% of turnover, 0% up to E50,000) and confirm the election/record-keeping rules.
  - Maintain accounting records, invoices and customs/excise documentation; confirm data-protection and AML/BO obligations.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Eswatini National Provident Fund (ENPF)
  - ERS for PAYE
  - Workmen's Compensation administration
- **framework:**   - National Provident Fund Order and regulations (current contribution schedule to verify)
  - Workmen's Compensation Act, 1983
- **requirements:**   - Register eligible employees with ENPF and remit employer/employee contributions under current contribution schedule.
  - Operate PAYE withholding and payroll reporting with ERS.
  - Register and insure workers for work-related injury/compensation as required; confirm coverage, wage base and payment calendar.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `ENPF-rates-ceilings-and-remittance-calendar-pending`

### Employment, health and safety

- **framework:**   - Employment Act No. 5 of 1980, as amended
  - Industrial Relations Act No. 1 of 2000, as amended
  - Wages Act, 1964
  - Occupational Safety and Health Act No. 9 of 2001
  - Workmen's Compensation Act, 1983
- **requirements:**   - Comply with statutory employment terms, wage orders, working time, leave, termination and dispute procedures.
  - Apply workplace safety duties, factory/workplace registration where required, accident and occupational disease notification and compensation rules.
  - Check sector wage orders, collective agreements, child labour restrictions and current amendments.
- **Research status:** `principal-labour-and-osh-statutes-identified-current-regulations-and-penalty-mapping-pending`

### Data protection and cyber

- **framework:**   - Data Protection Act, 2022 (Act No. 5 of 2022)
  - Electronic Communications and Transactions legislation (current version to confirm)
- **authority:** Data Protection Authority/Commission established under the 2022 Act; operational designation and commencement notices to confirm
- **requirements:**   - Determine commencement and regulator operational status before applying registration or notification deadlines.
  - Map controller/processor duties, lawful processing, data-subject rights, security, breach reporting, cross-border transfers and enforcement from the full Act and regulations.
  - Review sectoral confidentiality and cybercrime obligations in parallel.
- **Research status:** `2022-primary-act-identified-commencement-and-regulatory-implementation-review-pending`

### AML and beneficial ownership

- **framework:**   - Money Laundering and Financing of Terrorism (Prevention) Act, 2011, as amended
  - Financial Intelligence Centre legislation and sectoral AML directives
- **authorities:**   - Eswatini Financial Intelligence Centre (EFIC)
  - Central Bank of Eswatini and relevant sector supervisors
- **requirements:**   - Map covered institutions and DNFBPs, customer due diligence, beneficial-owner identification, PEP screening, record retention, internal controls and suspicious transaction reporting.
  - Confirm company beneficial-ownership disclosure and registry filing scope separately from obliged-entity CDD duties.
- **Research status:** `statute-and-regulator-identified-current-amendments-and-ubo-registry-scope-pending`

### Accounting, audit and records

- **framework:**   - Companies Act No. 8 of 2009
  - Applicable IFRS/IFRS for SMEs and professional accounting requirements; confirm entity-specific adoption
- **requirements:**   - Maintain accounting records sufficient to explain transactions and financial position; prepare annual financial statements under applicable framework.
  - Confirm statutory auditor appointment, exemptions, filing/publication, annual return and record-retention rules by company type and size.
- **Research status:** `company-law-audit-thresholds-and-retention-periods-pending`

### Sector, customs and environment

- **framework:**   - Customs and Excise Act, 1971 and SACU instruments
  - Environmental Management Act No. 5 of 2002
  - Mines and Minerals Act, 2011 and sector laws
- **requirements:**   - Apply SACU common external tariff and customs procedures; verify origin, valuation, rebates and import permits.
  - Environmental assessment and licences may be required for prescribed activities; mining, financial services, insurance, telecom, energy, health and construction are separately regulated.
  - Obtain municipality-specific trading, building, health and signage permits where applicable.
- **Research status:** `sector-permit-schedules-and-current-customs-tariffs-pending`

### Enforcement and penalties

- **mechanisms:**   - ERS audits, assessments, penalties, interest and tax collection
  - Labour Commissioner and occupational safety inspection
  - EFIC and financial-sector supervision
  - Data Protection Act enforcement and sector regulator sanctions
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Do not calculate penalties until exact current sections, commencement, amendment and enforcement authority are mapped.
- **Research status:** `article-level-penalty-and-appeal-matrix-pending`

### Open verification items

- Reconcile Income Tax Order with 2023 amendment and current commencement notices/rates.
- Verify VAT Act amendments including Legal Notice 130 of 2025, rate, thresholds, exemptions and cadence.
- Obtain ENPF contribution schedules, ceilings and remittance deadlines.
- Verify Data Protection Act commencement, regulator establishment and regulations.
- Obtain current AML amendment text and beneficial ownership registry rules.
- Extract Companies Act annual return, audit thresholds and retention duties.
- Compile municipality-specific permits, environmental approvals and current SACU customs rules.
- Final Income Tax Order/2023 Amendment commencement and current rates need ERS confirmation.
- VAT Act 2011/Legal Notice 130 of 2025 scope, threshold and cadence need confirmation.
- ENPF ceilings, PAYE rates and TaxCore submission deadlines need current notices.

### Source URLs recorded in the profile

- <https://dddinvoices.com/learn/e-invoicing-in-eswatini>
- <https://taxsummaries.pwc.com/eswatini>
- <https://www.ers.org.sz/LegalandPolicy/TaxLegislation>
- <https://www.ers.org.sz/documents/IncomeTaxAmendmentAct2023.pdf>
- <https://www.esric.co.sz/corporate/legislation/>
- <https://www.gov.sz/>
- <https://www.gov.sz/images/2023-NATIONAL-OSH-POLICY-FINAL.pdf>
- <https://www.gov.sz/images/ICT/DATA-PROTECTION-ACT.pdf>
- <https://www.gov.sz/index.php?id=1296>
- <https://www.openaccountants.com/skills/eswatini/sz-tax-overview.md>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Ethiopia (ET)

**Research batch:** AFRICA-004 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** ETB
**Legal-source languages recorded:** Amharic, English

**Local-jurisdiction scope:**

  - **units:**   - 11 regional states and 2 chartered city administrations; regional states include Afar, Amhara, Benishangul-Gumuz, Central Ethiopia, Gambela, Harari, Oromia, Sidama, Somali, South Ethiopia and Tigray
  - **legalEffect:** Federal laws govern federal matters; regional states and chartered cities administer delegated taxes, labour, land, business licensing and sector matters. Regional/city revenue bureaus and local land-use authorities can materially change registration and compliance workflow.
  - **jurisdictionCaptureRequired:**   - regionalState
  - charteredCity
  - zone
  - woreda
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Federal profile alone is insufficient. Identify regional/city implementing directives, land lease, licensing and delegated tax schedules for each establishment.

### Business registration and formation

- **authorities:**   - Ethiopian Investment Commission (EIC)
  - Ministry of Trade and Regional Integration
  - Federal and regional trade offices
  - Ethiopian Revenues and Customs Authority / Ministry of Revenue
- **framework:**   - Commercial Code Proclamation No. 1243/2021
  - Investment Proclamation No. 1180/2020 and regulations/amendments
  - Federal and regional business licensing and registration instruments
- **requirements:**   - Determine federal or regional licensing competence, investment eligibility, foreign ownership restrictions, minimum capital and sector approvals before formation.
  - Register legal entity and trade name under the Commercial Code and obtain commercial registration and business licence from the competent federal/regional authority.
  - Obtain TIN and register with federal or regional revenue authority; complete customs, employer and sector registrations as applicable.
  - For foreign investors, obtain investment permit and comply with capital, reporting, work-permit and investment incentive conditions.
- **Research status:** `commercial-code-and-investment-framework-identified-regional-implementation-and-licence-workflow-pending`

### Tax obligations

- **authority:** Ministry of Revenue and regional/city revenue bureaus; Customs Commission for customs matters
- **primaryLaw:**   - Federal Income Tax Proclamation No. 1395/2024 and amendment(s) published 30 December 2025
  - Federal VAT Proclamation No. 1341/2024
  - Federal Tax Administration Proclamation No. 983/2016 as amended by Proclamation No. 1434/2026 (30 July 2026)
  - VAT Regulation No. 570/2025 and amendment Regulation No. 596/2026 (3 December 2026)
  - Customs Proclamation and further amendment No. 1425/2026
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% standard CIT (RCA/Trading Economics, 2026); 15% reduced rates apply to selected SEZ, carbon-market and renewable-energy/recycled-input investors. Confirm the 2025 amendment (Proclamation 1395/2025) and the taxpayer's incentive status.
- **vat:**   - **standardRate:** 15
  - **note:** 15% standard VAT with no reduced rates; confirm exemptions, zero-rating and filing cadence.
- **obligations:**   - Register with the competent federal or regional revenue bureau and maintain TIN and tax accounting records.
  - Apply current income tax, withholding, VAT, turnover tax (where applicable), excise, customs and tax administration rules by taxpayer category.
  - Tax Administration Proclamation 983/2016 was amended by Proclamation 1434/2026; update objection, audit, collection, interest and procedure workflows against the amendment.
  - VAT Regulation 596/2026 is a very recent amendment; no VAT workflow should use older regulation text without checking the new article and commencement.
  - File the annual CIT return and pay tax/instalments; confirm the current ETAC calendar and any provisional-payment regime.
  - Register for VAT, file periodic returns and remit tax; confirm the registration threshold, exemptions and filing frequency.
  - Apply withholding tax on rents, interest, royalties, dividends and service payments; confirm rates and treaty positions.
  - Comply with payroll withholding (PAYE) and social-security contributions; confirm the current schedules and payment dates.
  - Confirm customs, excise and sector-specific taxes with the relevant administrator.
  - Maintain accounting records, invoices and transfer-pricing documentation; support any assessment or incentive claim.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Private Organizations Employees Social Security Administration (POESSA)
  - Public Servants Social Security Administration
  - Ministry of Labour and Skills
- **framework:**   - Private Organization Employees Pension Proclamation No. 1268/2022
  - Public Servants' Pension Proclamation No. 1267/2022
  - Labour Proclamation No. 1156/2019
- **requirements:**   - Classify employees correctly as private-organisation or public-service scheme; do not apply the public-service pension law to private employers.
  - Register eligible private-sector employees with POESSA and remit employer/employee pension contributions using current wage base and schedules.
  - Apply PAYE and regional/federal payroll reporting requirements; verify contribution rates, ceilings, registration and monthly due dates from current directives.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `pension-framework-identified-current-private-scheme-rates-and-administrative-schedules-pending`

### Employment, health and safety

- **framework:**   - Labour Proclamation No. 1156/2019
  - Occupational Safety and Health provisions and implementing directives
- **requirements:**   - Comply with written employment contract, working time, leave, wage, termination, collective relations, labour dispute and foreign-worker rules.
  - Implement workplace health and safety, risk assessment, accident reporting and labour inspection requirements.
  - Check regional labour bureau implementation and sector-specific rules, particularly construction, mining, agriculture and manufacturing.
- **Research status:** `principal-labour-proclamation-identified-regional-directives-and-penalty-schedule-pending`

### Data protection and cyber

- **framework:**   - Personal Data Protection Proclamation No. 1321/2024 (24 July 2024)
  - Cybercrime and electronic transaction laws as amended
- **authority:** Data Protection Authority / designated competent authority under Proclamation No. 1321/2024; institutional implementation and directives require confirmation
- **requirements:**   - The Ministry of Justice law portal identifies Personal Data Protection Proclamation No. 1321/2024 as in force.
  - Map controller/processor obligations, lawful bases, data-subject rights, security, breach notification, registration, cross-border transfers and regulator powers from the full proclamation and directives.
  - Assess cybersecurity, critical information infrastructure and sector-specific obligations separately.
- **Research status:** `2024-primary-data-protection-law-identified-implementation-directives-and-operational-regulator-check-pending`

### AML and beneficial ownership

- **framework:**   - AML/CFT Proclamation and amendments (current consolidated text and implementing regulations to verify)
  - Financial Intelligence Centre legislation and directives
- **authorities:**   - Ethiopian Financial Intelligence Center
  - National Bank of Ethiopia and relevant sector supervisors
- **requirements:**   - Map obliged entities, customer due diligence, beneficial ownership, PEP screening, record keeping, suspicious transaction reporting, sanctions and internal controls.
  - Confirm company register UBO filing requirements and public/non-public access separately from AML customer due diligence.
  - Financial institutions must follow current NBE/FIC directives; do not generalise to every non-regulated company without statutory basis.
- **Research status:** `current-aml-proclamation-fic-directives-and-ubo-filing-scope-pending`

### Accounting, audit and records

- **framework:**   - Commercial Code Proclamation No. 1243/2021
  - Federal accountancy/auditing legislation and applicable IFRS/IFRS for SMEs adoption rules
- **requirements:**   - Maintain books and annual financial statements required by the Commercial Code and applicable accounting standards.
  - Confirm statutory audit, auditor registration, filing, publication, group reporting and retention thresholds by company type, public-interest status and sector.
- **Research status:** `commercial-code-identified-audit-and-accounting-implementation-thresholds-pending`

### Sector, customs and environment

- **framework:**   - Customs Proclamation and 2026 amendment No. 1425/2026
  - Investment Proclamation No. 1180/2020 and incentive regulation
  - Federal and regional environmental, mining, financial, telecom, health and sector legislation
- **requirements:**   - Importers/exporters require customs registration, tariff classification, valuation, origin and applicable permits; update for 2026 customs amendment.
  - Investment incentives and customs privileges are conditional and must be validated against current Regulation 586/2026 and investment permit terms.
  - Mining, banking, insurance, telecom, energy, health, transport and manufacturing may require sector licences and environmental approvals.
  - Regional land administration and environmental authorities can add site-specific permits.
- **Research status:** `2026-customs-and-investment-regulations-identified-sector-and-regional-permit-catalogue-pending`

### Enforcement and penalties

- **mechanisms:**   - Federal and regional revenue audit, assessment, collection, objections and appeals under Tax Administration Proclamation as amended in 2026
  - Labour inspection and employment dispute mechanisms
  - Pension contribution recovery
  - Data protection and financial-sector regulatory enforcement
  - Customs, investment and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** The 2026 Tax Administration amendment and 2026 VAT/customs amendments require article-level penalty and commencement review; no penalty values are activated.
- **Research status:** `2026-amendment-aware-penalty-and-appeal-matrix-pending`

### Open verification items

- Reconcile Income Tax Proclamation 1395/2024, 2025 amendment and Regulation 597/2026; verify effective dates and all rate tables.
- Read VAT Regulation 596/2026 (3 December 2026) and update tax calculation, filing and invoice rules.
- Incorporate Tax Administration Amendment 1434/2026 and Customs Amendment 1425/2026 article by article.
- Map regional-state and chartered-city tax, licensing, land, labour and environmental requirements.
- Verify POESSA current contribution rates, caps and filing dates.
- Confirm Data Protection Authority implementation, registration and cross-border transfer rules.
- Verify AML/CFT consolidated law, FIC directives and beneficial-owner registry requirements.
- Map audit thresholds, sector licences, customs and regional permits.
- 15% incentive eligibility, duration and the 50% entity category (if any) need confirmation.
- Presumptive-tax schedule for small businesses needs the current proclamation text.
- Withholding schedule, treaty positions and VAT filing cadence need ETAC guidance.

### Source URLs recorded in the profile

- <https://ifs.org.uk/system/files/2026-10/IFS%20Report%20A%20survey%20of%20the%20Ethiopian%20tax%20system%20(2025-26)_0.pdf>
- <https://justice.gov.et/en/law/%E1%8B%A8%E1%8D%8C%E1%8B%B4%E1%88%AB%E1%88%8D-%E1%8B%A8%E1%89%B0%E1%8D%8D%E1%8D%8B%E1%88%AA-%E1%8A%A5%E1%8E%9F%E1%89%B5-%E1%89%B3%E1%8A%AD%E1%88%B5-%E1%8B%B0%E1%8A%95%E1%89%A5%E1%8A%95-%E1%88%88/>
- <https://justice.gov.et/en/law/%E1%8B%A8%E1%8D%8C%E1%8B%B4%E1%88%AB%E1%88%8D-%E1%8B%A8%E1%89%B0%E1%8D%A8%E1%88%9B%E1%88%AA-%E1%8A%A5%E1%88%B4%E1%89%B5-%E1%89%B3%E1%8A%AD%E1%88%B5-%E1%8B%B0%E1%8A%95%E1%89%A5%E1%8A%95-%E1%88%88/>
- <https://justice.gov.et/en/law/570-2025-value-added-tax-regulation/>
- <https://justice.gov.et/en/law/a-proclamation-to-amend-the-tax-administration-proclamation/>
- <https://justice.gov.et/en/law/labour-proclamation/>
- <https://justice.gov.et/en/law/personal-data-protection-proclamation/>
- <https://justice.gov.et/en/law/proclamation-to-amend-federal-income-tax-proclamation-no-1395-2024/>
- <https://justice.gov.et/en/law/public-servants-pension-proclamation/>
- <https://justice.gov.et/en/sector/business-trade-investment/>
- <https://justice.gov.et/en/sector/finance-tax/>
- <https://justice.gov.et/en/sector/trade-commercial-regulations/>
- <https://tradingeconomics.com/ethiopia/corporate-tax-rate>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Gabon (GA)

**Research batch:** AFRICA-004 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** XAF
**Legal-source languages recorded:** French

**Local-jurisdiction scope:**

  - **units:**   - Estuaire
  - Haut-Ogooué
  - Moyen-Ogooué
  - Ngounié
  - Nyanga
  - Ogooué-Ivindo
  - Ogooué-Lolo
  - Ogooué-Maritime
  - Woleu-Ntem departments/provinces; communes
  - **legalEffect:** National tax, company, labour and data rules apply, with CEMAC/OHADA regional frameworks. Municipal business licence, land, premises, sanitation and local permits may vary. Special economic and sector regimes can modify obligations.
  - **jurisdictionCaptureRequired:**   - province
  - department
  - commune
  - businessAddress
  - regulatedActivity
  - specialEconomicZone
  - **subnationalRuleStatus:** No province-specific CIT/VAT rates asserted; municipal levies, permits and special-zone eligibility require location and activity validation.

### Business registration and formation

- **authorities:**   - Agence Nationale de Promotion des Investissements (ANPI-Gabon)
  - Centre de Développement des Entreprises (CDE) / competent one-stop shop
  - RCCM
  - Direction Générale des Impôts
- **framework:**   - OHADA Uniform Act on Commercial Companies and Economic Interest Groups
  - OHADA Uniform Act on General Commercial Law
  - National investment and commercial activities laws
- **requirements:**   - Select legal form under OHADA and prepare notarised/required constitutive documents; file with RCCM through competent one-stop-shop process.
  - Obtain tax identification and register with DGI; complete social-security employer registration and relevant statistical/sector formalities.
  - The 2025 Commercial Activities Law No. 005/2025 and investment rules may add authorisations or conditions for specific activities.
  - Obtain municipal, environmental and sector permits before commencing regulated activities.
- **Research status:** `OHADA-company-framework-and-official-legal-library-identified-current-one-stop-shop-and-filing-timeline-pending`

### Tax obligations

- **authority:** Direction Générale des Impôts (DGI); Direction Générale des Douanes et Droits Indirects
- **primaryLaw:**   - Code Général des Impôts (CGI), consolidated by DGI; amendments by annual Finance Laws
  - Finance Law No. 041/2025 of 29 December 2025 for fiscal year 2026
  - CEMAC directives harmonising taxation, including Directive No. 0119/25-UEAC-177-CM-42 of 9 January 2025
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% standard CIT, raised to 35% for oil & gas and mining companies; minimum lump-sum tax of 1% of turnover with an XAF 500,000 floor. Confirm the taxpayer's sector and the 2025/2026 finance acts.
- **vat:**   - **standardRate:** 18
  - **note:** 18% standard VAT; 10% and 5% reduced rates on certain transactions and 0% on exports. The registration threshold is XAF 60 million turnover; confirm activity-based thresholds.
- **obligations:**   - Use the DGI's current consolidated CGI and 2026 Finance Law rather than the 2022/2025 historical editions alone.
  - The 2026 Finance Law (Law No. 041/2025) was promulgated 29 December 2025 and governs 2026 fiscal-year measures.
  - The government legal portal reports that the 2026 Finance Law changed VAT and made standardised electronic invoices mandatory; verify exact taxpayer scope, technical standards and commencement with DGI.
  - Confirm corporate tax, minimum tax, VAT, withholding, payroll taxes, local business licence contribution, monthly/quarterly filing and annual return dates from current DGI schedules.
  - File the annual CIT return and pay tax, including the 1% turnover minimum lump-sum; confirm the DGI calendar.
  - Register for VAT, file periodic returns and remit tax; confirm the threshold, reduced/zero rates and filing frequency.
  - Apply withholding tax on dividends, interest and royalties (20%) and services rendered in Gabon by non-residents (10%); confirm treaty reductions.
  - Register with the social-security body and comply with employer/employee contributions; confirm the current schedule.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments and incentive claims.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Caisse Nationale de Sécurité Sociale (CNSS)
  - Caisse Nationale d'Assurance Maladie et de Garantie Sociale (CNAMGS)
  - DGI for payroll withholding
- **framework:**   - Labour Code Law No. 022/2021
  - National social-security and health-insurance legislation and contribution schedules
- **requirements:**   - Register employers and employees with CNSS and applicable CNAMGS schemes within prescribed time limits.
  - Calculate employer/employee contributions by branch, wage base, ceiling and employee category using current CNSS/CNAMGS schedules.
  - Apply payroll withholding and employment declarations; confirm periodicity, payment deadlines and expatriate treatment.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `current-cnss-cnamgs-rates-and-wage-ceilings-pending-official-schedule`

### Employment, health and safety

- **framework:**   - Gabon Labour Code, Law No. 022/2021
  - Occupational health, safety, workplace inspection and work-accident legislation
- **requirements:**   - Apply current rules on employment contracts, working time, wages, leave, termination, collective relations, foreign employees and work permits.
  - Map workplace risk assessment, medical surveillance, accident reporting and sector-specific OHS duties.
  - The DGI's official document library hosts a Code du travail gabonais; reconcile it with Law No. 022/2021 and all subsequent amendments.
- **Research status:** `2021-labour-code-and-official-code-publication-identified-article-level-rules-and-sanctions-pending`

### Data protection and cyber

- **framework:**   - Law No. 025/2023 on protection of personal data (reported; official promulgation, commencement and implementing rules require confirmation)
  - CEMAC electronic communications and cybersecurity framework, as applicable
- **authority:** Commission Nationale pour la Protection des Données à Caractère Personnel (CNPDCP) — current statutory powers and operational status to confirm
- **requirements:**   - Verify the current full personal-data law, implementing decrees, regulator appointment and commencement before applying registration, authorisation or breach deadlines.
  - Map controller/processor obligations, rights, security, data transfers, retention and regulator powers from the official Gazette text.
  - Assess electronic communications, cybercrime, financial secrecy and sectoral data rules separately.
- **Research status:** `reported-2023-framework-requires-official-gazette-and-regulator-verification`

### AML and beneficial ownership

- **framework:**   - CEMAC AML/CFT regional framework and national implementing legislation; current amended text to verify
- **authorities:**   - Agence Nationale d'Investigation Financière (ANIF)
  - BEAC and COBAC for relevant financial-sector supervision
- **requirements:**   - Map customer due diligence, beneficial ownership, PEP screening, sanctions, record retention, internal controls and suspicious transaction reporting for each obliged-entity category.
  - Verify national beneficial-owner registry filings and company disclosure obligations separately from AML CDD.
- **Research status:** `regional-aml-framework-identified-current-national-implementation-and-ubo-rules-pending`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Acts and SYSCOHADA accounting framework
  - OHADA Uniform Act on accounting law and financial information
- **requirements:**   - Prepare annual accounts using applicable SYSCOHADA standards and retain statutory books and supporting records.
  - Determine statutory auditor appointment, thresholds, exemptions, approval, filing and publication duties under OHADA and sector-specific legislation.
- **Research status:** `regional-accounting-framework-identified-audit-threshold-and-retention-mapping-pending`

### Sector, customs and environment

- **framework:**   - CEMAC Customs Code and Common External Tariff
  - Gabon Environmental Code and implementing instruments
  - Mining Code, Hydrocarbons Law, Forestry Code and sectoral regimes
- **requirements:**   - Apply CEMAC customs classification, valuation, origin, declarations, transit and import/export permits.
  - Mining, hydrocarbons, forestry, banking, insurance, telecom, transport and public procurement require sector-specific licences and reporting.
  - Environmental impact assessment, pollution, waste, water, land and rehabilitation obligations depend on project type and location.
  - Check special economic zone and investment incentives for eligibility and continuing conditions.
- **Research status:** `sectoral-codes-identified-complete-permit-and-customs-schedules-pending`

### Enforcement and penalties

- **mechanisms:**   - DGI audits, reassessments, collection, late-payment interest and tax penalties
  - CNSS/CNAMGS contribution assessment and recovery
  - Labour inspection and employment sanctions
  - ANIF, BEAC/COBAC and sector regulator supervision
  - Environmental, customs and sectoral administrative/criminal enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** 2026 Finance Law changes require refreshed article-level tax penalties and e-invoice enforcement mapping; no generic amount is enabled.
- **Research status:** `2026-article-level-penalty-and-appeal-matrix-pending`

### Open verification items

- Obtain DGI consolidated CGI reflecting Law No. 041/2025 and all 2026 amendments; reconcile all tax rates, thresholds and filing deadlines.
- Extract 2026 mandatory e-invoice scope, technical standards, effective dates and sanctions.
- Verify Labour Code Law No. 022/2021 against DGI-hosted current text and implementing decrees.
- Confirm CNSS/CNAMGS rates, ceilings, employer registration and monthly deadlines.
- Obtain official Gazette text and commencement of 2023 personal-data law; confirm CNPDCP powers.
- Reconcile current CEMAC AML/CFT framework, ANIF rules and UBO filings.
- Map OHADA statutory audit thresholds, sector licences, customs and environmental permits.
- Build municipality-level licences, local charges and site approvals.
- 35% oil/mining rate and the minimum-tax floor need primary-text confirmation.
- Reduced-rate list, thresholds and VAT filing cadence need official text.
- Withholding treaty positions and the social-security schedule need confirmation.

### Source URLs recorded in the profile

- <https://dgi.ga/document/code-du-travail-gabonais/>
- <https://dgi.ga/documents/>
- <https://dgi.ga/documents/categorie/textes-generaux/>
- <https://gaboneco.ga/en/procedures/fiche/impot-societes-tva-obligations/pdf>
- <https://gaboneco.ga/en/procedures/textes>
- <https://gaboneco.ga/en/procedures/textes/code-general-impots-2026>
- <https://gouvernement.ga/wp-content/uploads/2026/02/Journal-Officiel_n%C2%B096-Quater-du-30-decembre-2025_LOI-FIN-2026-1.pdf>
- <https://taxsummaries.pwc.com/gabon>
- <https://uggcafrica.com/investing-in-gabon-ohada/>
- <https://www.ohada.org/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## The Gambia (GM)

**Research batch:** AFRICA-005 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** GMD
**Legal-source languages recorded:** English

**Local-jurisdiction scope:**

  - **units:**   - Banjul
  - Kanifing
  - Brikama
  - Kerewan
  - Mansakonko
  - Kuntaur
  - Janjanbureh
  - Basse administrative areas; local councils
  - **legalEffect:** Core tax, company and labour laws are national. Local councils administer premises, trading, planning, health and local rates; location-specific approvals may apply.
  - **jurisdictionCaptureRequired:**   - localGovernmentArea
  - district
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local council permits and rates require local authority confirmation; no local CIT variation asserted.

### Business registration and formation

- **authorities:**   - Gambia Investment and Export Promotion Agency (GIEPA)
  - Single Window Business Registration / Registrar of Companies
  - Gambia Revenue Authority
- **framework:**   - Companies Act 2013 and amendments
  - Single Window Business Registration Act
  - Investment and Export Promotion Act
- **requirements:**   - Choose legal form and register with the competent Registrar through the single-window process where available.
  - Obtain tax registration and relevant business/trading licences; foreign investors should check GIEPA eligibility and incentives.
  - Register employees with applicable social-security/pension and workers' compensation institutions.
  - Obtain local council premises/trading permits and activity-specific approvals.
- **Research status:** `single-window-and-companies-framework-identified-current-registry-forms-and-annual-return-schedule-pending`

### Tax obligations

- **authority:** Gambia Revenue Authority (GRA)
- **primaryLaw:**   - Income and Value Added Tax Act, 2012 (as amended)
  - Payroll Tax Act
  - Customs and Excise Act
  - Gambia Revenue Authority Act No. 13 of 2004, as amended
  - Annual Finance Acts
- **corporateIncomeTax:**   - **rate:** 27
  - **note:** 27% national CIT (Orbifacts/Trading Economics, read from law and checked 19 Nov 2026); confirm the Income and VAT Tax Act amendments and any 2026 Finance Act changes.
- **vat:**   - **standardRate:** 15
  - **note:** 15% standard VAT/GST; confirm exemptions, zero-rating and filing cadence.
- **obligations:**   - GRA administers taxpayer registration, Income and VAT Tax, Payroll Tax, Customs and Excise and Stamp duties.
  - Register for each applicable tax, file returns and pay by taxpayer-specific due dates.
  - GRA 2024 tax-law alignment project indicates the Income and VAT Tax Act 2012 was under review; confirm whether any replacement bill has since been enacted before relying on the 2012 text.
  - Maintain compliant invoices, payroll records, customs declarations and accounting books.
  - File the annual CIT return and pay tax by the statutory date; confirm the current GRA calendar.
  - Register for VAT, file periodic returns and remit tax; confirm the threshold and filing frequency.
  - Apply withholding tax on dividends, interest, royalties and services; confirm rates and treaty positions.
  - Comply with PAYE and SSHFC contributions; confirm the current schedules and payment dates.
  - Confirm customs, excise and stamp-duty obligations; maintain the records required for assessments.
  - Maintain accounting records and invoices; support any audit or incentive claim.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Social Security and Housing Finance Corporation (SSHFC)
  - GRA for payroll tax
- **framework:**   - Social Security and Housing Finance Corporation Act
  - National Provident Fund and industrial injury schemes
- **requirements:**   - Register eligible employees with SSHFC schemes and comply with employer/employee contribution obligations.
  - Operate payroll tax withholding and reporting under the Payroll Tax Act and GRA rules.
  - Verify current contribution rates, wage ceilings, coverage categories, expatriate rules and payment calendar from SSHFC.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `sshfc-scheme-and-payroll-tax-rates-ceilings-and-deadlines-pending`

### Employment, health and safety

- **framework:**   - Labour Act, 2023
  - Factories Act and occupational safety provisions; current subsidiary regulations to confirm
- **requirements:**   - Apply Labour Act 2023 rules for employment contracts, working conditions, equality, working time, leave, termination, disputes and migrant workers.
  - Maintain statutory employment records, wage records, workplace safety and accident reporting.
  - Map sector-specific factory, construction, mining and hazardous work rules from current regulations.
- **Research status:** `2023-labour-act-identified-regulations-and-penalty-matrix-pending`

### Data protection and cyber

- **framework:**   - Information and Communications Act
  - Cybersecurity and data-protection instruments; current comprehensive personal-data statute and commencement to verify
- **authority:** Public Utilities Regulatory Authority / competent communications regulator; data-protection supervisory designation requires confirmation
- **requirements:**   - Do not assume a comprehensive GDPR-style law without confirming enacted text and commencement.
  - Review telecom confidentiality, cybersecurity, electronic transactions, financial confidentiality and cross-border transfer obligations.
  - Obtain official legal position and regulator guidance before enabling data-subject or breach-notification workflows.
- **Research status:** `comprehensive-data-protection-law-and-regulator-scope-pending`

### AML and beneficial ownership

- **framework:**   - Anti-Money Laundering and Combating the Financing of Terrorism Act, 2012, as amended
- **authorities:**   - Gambia Financial Intelligence Unit
  - Central Bank of The Gambia and relevant sector supervisors
- **requirements:**   - FIU is established under section 3 of the AML/CFT Act 2012.
  - Map covered entities, CDD/KYC, beneficial-owner identification, PEP screening, record retention, internal controls and STR reporting under current Act and FIU guidance.
  - Confirm company beneficial ownership disclosure and register filing separately from AML customer due diligence.
- **Research status:** `aml-act-and-fiu-identified-current-amendments-and-ubo-register-scope-pending`

### Accounting, audit and records

- **framework:**   - Companies Act 2013
  - Applicable IFRS/IFRS for SMEs and professional accountancy requirements; entity-specific adoption to confirm
- **requirements:**   - Maintain company books, statutory registers and annual financial statements.
  - Confirm audit exemptions/thresholds, annual return filing, financial statement filing and retention rules by entity type.
  - Check Gambia Institute of Chartered Accountants and sector regulators for professional and financial-sector requirements.
- **Research status:** `companies-act-audit-thresholds-and-retention-periods-pending`

### Sector, customs and environment

- **framework:**   - Customs and Excise Act
  - National Environment Management Act
  - Information and Communications Act
  - Sector licensing laws
- **requirements:**   - Import/export requires customs registration, classification, valuation, origin and permits for restricted goods.
  - GRA administers National Environment Management Act and Information and Communications Act among other scheduled laws.
  - Tourism, banking, insurance, telecom, fisheries, mining, construction and gaming require activity-specific permits.
  - Local councils may impose planning, premises, public-health and trading licences.
- **Research status:** `sector-and-local-council-permit-schedule-pending`

### Enforcement and penalties

- **mechanisms:**   - GRA tax audits, assessment, collection and tax penalties
  - Labour inspection and employment tribunal/court enforcement
  - FIU and financial-sector AML supervision
  - Customs and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No generic penalty amount loaded; article, amendment, taxpayer type and enforcement authority must be linked to each rule.
- **Research status:** `article-level-sanctions-and-appeal-matrix-pending`

### Open verification items

- Confirm current Income and VAT Tax Act amendments and outcome of 2024 tax-law alignment project.
- Obtain 2026 Finance Act, corporate tax/VAT rates, thresholds and GRA filing calendar.
- Verify SSHFC contributions, coverage, wage bases and due dates.
- Map Labour Act 2023 commencement, regulations, OHS and penalties.
- Confirm personal-data/cybersecurity statute, regulator and cross-border transfer rules.
- Verify AML amendments, UBO filings and sector FIU directives.
- Confirm Companies Act annual returns, audit thresholds and local council schedules.
- 2026 Finance Act and Income and VAT Tax Act amendments need confirmation.
- Withholding schedule, SSHFC contributions and the filing calendar need GRA guidance.

### Source URLs recorded in the profile

- <https://dol.gov.gm/wp-content/uploads/2024/08/Labour-Act-2023-Copy.pdf>
- <https://fiu.gov.gm/>
- <https://fiu.gov.gm/downloads/>
- <https://motie.gov.gm/actsandregulations/>
- <https://orbifacts.com/country/GMB>
- <https://tradingeconomics.com/gambia/corporate-tax-rate>
- <https://www.giepa.gm/>
- <https://www.gra.gm/legal>
- <https://www.gra.gm/media/job/eoi-tax-law-alignment-16012465ae8f450615f.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Ghana (GH)

**Research batch:** AFRICA-005 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** GHS
**Legal-source languages recorded:** English

**Local-jurisdiction scope:**

  - **units:**   - 16 regions
  - Metropolitan, municipal and district assemblies
  - **legalEffect:** Core company and national taxes are national. Local assemblies impose property rates, business operating permits, signage, environmental health and local fees; sector and district permits vary.
  - **jurisdictionCaptureRequired:**   - region
  - metropolitanMunicipalDistrictAssembly
  - district
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** National tax framework plus assembly-level business operating permits and property rates; obtain district schedules.

### Business registration and formation

- **authorities:**   - Office of the Registrar of Companies (ORC)
  - Ghana Investment Promotion Centre (GIPC)
  - Ghana Revenue Authority (GRA)
- **framework:**   - Companies Act, 2019 (Act 992)
  - Ghana Investment Promotion Centre Act, 2013 (Act 865)
  - Companies Regulations, 2023 (L.I. 2473)
- **requirements:**   - Register entity and beneficial ownership particulars with ORC; comply with annual returns and change filings.
  - Foreign-owned enterprises must assess GIPC registration, minimum capital and reserved activity rules before commencement.
  - Register with GRA for tax and relevant VAT/PAYE/withholding obligations; obtain district and sector permits.
- **Research status:** `company-and-investment-framework-identified-current-orc-filing-and-foreign-capital-threshold-review-pending`

### Tax obligations

- **authority:** Ghana Revenue Authority
- **primaryLaw:**   - Income Tax Act, 2015 (Act 896), as amended including Income Tax (Amendment) Act 2026 (Act 1178)
  - Value Added Tax Act, 2025 (Act 1151)
  - Revenue Administration Act, 2016
  - Customs Act, 2015 (Act 891)
  - Annual Finance Acts
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** 25% standard CIT; 35% mining/upstream petroleum, 22% hotels, 20% certain loan/lottery income, 15% free-zone export income after the concession, 18.5%/12.5% manufacturing outside/inside Accra-Tema (subject to conditions) and 8% non-traditional exports. Confirm the applicable regime.
- **vat:**   - **standardRate:** 15
  - **note:** 15% standard VAT plus 2.5% NHIL and 2.5% GETFund, giving a 20% effective rate; Act 1151/2025 raised the registration threshold to GHS 750,000 from January 2026. Confirm the final Act 1151 rules and filing cadence.
- **obligations:**   - GRA's official Acts page lists Income Tax Act 2015, 2026 amendment Act 1178, VAT Act 2025 Act 1151, Revenue Administration Act and Customs Act.
  - Determine corporate income tax, withholding, VAT, PAYE, levies, e-invoicing and return cadence from current GRA notices and amended statutes.
  - Annual Finance Act changes can alter rates, exemptions, levies and deadlines; maintain effective-dated rule versions.
  - File the annual CIT return and pay tax/instalments; confirm the GRA calendar and any 2026 Budget changes.
  - Register for VAT, file periodic returns and remit VAT plus NHIL/GETFund; confirm the GHS 750,000 threshold and filing frequency.
  - Apply withholding tax on non-resident payments and specified domestic payments; confirm rates and treaty relief.
  - Comply with PAYE and SSNIT contributions; confirm the current schedules and payment dates.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments and incentives.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Social Security and National Insurance Trust (SSNIT)
  - GRA for PAYE
- **framework:**   - National Pensions Act, 2008 (Act 766), as amended
  - Income Tax Act 2015 and PAYE regulations
- **requirements:**   - Register employer and employees with SSNIT and operate the mandatory pension tiers according to current law and SSNIT guidance.
  - Withhold PAYE and file payroll tax returns with GRA.
  - Verify contribution split, insurable earnings cap, due dates, expatriate coverage and private tier obligations before payroll calculation.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `pension-tier-rates-and-payroll-calendar-pending-current-ssnit-schedules`

### Employment, health and safety

- **framework:**   - Labour Act, 2003 (Act 651)
  - Factories, Offices and Shops Act, 1970 (Act 328) and sectoral OHS regulations
- **requirements:**   - Apply rules on written employment particulars, wages, working time, leave, termination, redundancy, unions and dispute resolution.
  - Maintain occupational safety, accident reporting and workplace inspection controls.
  - Confirm sector-specific regulations and current minimum wage orders annually.
- **Research status:** `principal-labour-act-identified-current-wage-orders-and-osh-regulations-pending`

### Data protection and cyber

- **framework:**   - Data Protection Act, 2012 (Act 843)
  - Cybersecurity Act, 2020 (Act 1038)
- **authority:** Data Protection Commission; Cyber Security Authority
- **requirements:**   - Register data controllers/processors where required and comply with data protection principles, rights, security and cross-border transfer controls.
  - Assess breach notification, DPO, processor contracts, retention and regulator registration from Act 843 and regulations.
  - Critical information infrastructure and cybersecurity service providers may have additional obligations under Act 1038.
- **Research status:** `primary-data-and-cyber-statutes-identified-implementation-and-sector-rule-mapping-pending`

### AML and beneficial ownership

- **framework:**   - Anti-Money Laundering Act, 2020 (Act 1044)
  - Companies Act 2019 (Act 992) and Companies Regulations 2023 (L.I. 2473)
  - Anti-Terrorism Act 2008 and amendments
- **authorities:**   - Financial Intelligence Centre
  - Bank of Ghana and sector supervisors
  - Office of the Registrar of Companies
- **requirements:**   - Apply CDD, beneficial ownership, PEP screening, record retention, internal controls and STR reporting to obliged entities.
  - Maintain beneficial ownership particulars in company records and make statutory filings with ORC as required.
  - Ghana National AML/CFT/CPF Policy 2025–2029 lists key national statutes including AML Act 1044, Companies Act 992 and Data Protection Act 843.
- **Research status:** `aml-and-company-bo-framework-identified-current-fic-sector-directives-and-filing-process-pending`

### Accounting, audit and records

- **framework:**   - Companies Act 2019 (Act 992)
  - Ghana Accounting Standards/IFRS as adopted; Institute of Chartered Accountants Ghana and sector-specific standards
- **requirements:**   - Maintain statutory accounting records and prepare annual financial statements under applicable accounting framework.
  - Audit requirements, exemptions, auditor eligibility and filing depend on company form, size, public interest and regulated status.
  - Confirm retention, annual return, financial statement lodgement and group reporting.
- **Research status:** `companies-act-accounting-and-audit-thresholds-require-article-level-mapping`

### Sector, customs and environment

- **framework:**   - Customs Act 2015 (Act 891)
  - Environmental Protection Agency Act and environmental assessment regulations
  - GIPC Act, sector statutes and free-zone legislation
- **requirements:**   - Import/export requires customs declarations, classification, valuation, origin, permits and applicable levies.
  - Mining, petroleum, banking, insurance, telecom, health, education, energy and other regulated activities require licences and reporting.
  - Environmental permits and impact assessment apply to prescribed projects; district assemblies administer local operating permits and rates.
- **Research status:** `sector-regulator-and-district-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - GRA audit, assessment, penalties, interest and tax collection
  - ORC company filing enforcement
  - SSNIT contribution recovery
  - Data Protection Commission and Cyber Security Authority enforcement
  - FIC and sector supervisor AML enforcement
  - Labour and environmental inspection
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Rates and sanctions vary by statute and amendment; use current Act text and regulator notices before calculating.
- **Research status:** `2026-amendment-aware-article-level-sanctions-matrix-pending`

### Open verification items

- Obtain full Act 1178 of 2026 and consolidated Income Tax Act 896 rate tables and effective dates.
- Obtain VAT Act 1151 of 2025, commencement notice, regulations and current rate/threshold schedule.
- Verify SSNIT tier contributions, insurable earnings ceiling and due dates.
- Map current minimum wage order, labour/OHS regulations and penalties.
- Verify ORC beneficial ownership filings, annual return and audit requirements.
- Map district assembly fees and sector/environmental permits.
- Act 1151/2025 commencement, the GHS 750,000 threshold and NHIL/GETFund mechanics need confirmation.
- Sector-specific CIT conditions (mining, manufacturing, free zones, exports) need confirmation.
- 2026 Budget measures, withholding rates and the filing calendar need GRA confirmation.

### Source URLs recorded in the profile

- <https://gra.gov.gh/acts/>
- <https://gra.gov.gh/implementation-of-new-tax-laws-and-amendments/>
- <https://mofep.gov.gh/sites/default/files/reports/revenue/A-Survey-of-the-Ghanaian-Tax-System-Report.pdf>
- <https://www.bog.gov.gh/wp-content/uploads/2025/09/National-AML-CFT-CPF-Policy-2025-2029.pdf>
- <https://www.deloitte.com/gh/en/services/tax/research/doing-business-guide-2026.html>
- <https://www.mofep.gov.gh/sites/default/files/reports/revenue/2025%20Annual%20Tax%20Revenue%20Performance%20Report.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Guinea (GN)

**Research batch:** AFRICA-005 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** GNF
**Legal-source languages recorded:** French

**Local-jurisdiction scope:**

  - **units:**   - 8 administrative regions and Conakry special zone; prefectures, communes and sub-prefectures
  - **legalEffect:** National OHADA company, tax and labour rules apply; local communes and prefectures administer premises, land, market, sanitation and business permits. Mining and local-content regimes can be project-specific.
  - **jurisdictionCaptureRequired:**   - region
  - prefecture
  - commune
  - businessAddress
  - regulatedActivity
  - miningPermitArea
  - **subnationalRuleStatus:** No regional CIT variation asserted; local fees and mining/community obligations require locality and permit data.

### Business registration and formation

- **authorities:**   - Agence de Promotion des Investissements Privés (APIP-Guinée)
  - RCCM
  - Direction Nationale des Impôts
- **framework:**   - OHADA Uniform Acts
  - Investment Code
  - National commercial and registration legislation
- **requirements:**   - Register legal form and constitutive documents through APIP/one-stop shop and RCCM.
  - Obtain tax identification and business licence and register with social-security bodies where employing.
  - Foreign investors and regulated activities must comply with investment, local-content and sector authorisations.
  - File statutory changes and annual accounts under OHADA and national law.
- **Research status:** `apip-rccm-and-ohada-framework-identified-current-company-registration-timeline-and-fees-pending`

### Tax obligations

- **authority:** Direction Nationale des Impôts; Customs Directorate
- **primaryLaw:**   - Code Général des Impôts (current consolidated edition and annual Finance Laws)
  - Code des Douanes
  - OHADA accounting framework
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** 25% standard CIT under Art. 229 GTC; 30% for mining exploration/exploitation permits (bauxite/Simandou) and 35% for telecoms, banks/insurance and petroleum import/distribution. Minimum lump-sum tax of 0.5% of prior-year turnover (Art. 244) with floors/ceilings. Confirm the taxpayer's regime.
- **vat:**   - **standardRate:** 18
  - **note:** 18% standard VAT; registration is mandatory above GNF 500 million turnover and optional from GNF 150 million. Confirm filing cadence and exemptions.
- **obligations:**   - Register for tax and obtain taxpayer identification before commencing taxable activity.
  - Apply current corporate tax, minimum tax, VAT, withholding, payroll taxes and customs duties by legal form and sector.
  - Keep statutory invoices and accounts; confirm e-filing and electronic invoice requirements from DGI circulars.
  - Finance Law changes must be effective-dated; no filing deadlines are asserted without the current official calendar.
  - File the annual CIT return and pay tax, including the 0.5% minimum lump-sum; confirm the DGTR calendar and floors/ceilings.
  - Register for VAT, file periodic returns and remit tax; confirm the GNF 500M/150M thresholds and filing frequency.
  - Apply withholding tax at 15% on dividends/investment income and on royalties/services; confirm treaty reductions.
  - Comply with employer/employee social contributions and payroll withholding; confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Caisse Nationale de Sécurité Sociale (CNSS)
  - Direction Nationale des Impôts
- **framework:**   - Social security legislation and Labour Code; current amendments and CNSS schedules required
- **requirements:**   - Register employer and covered employees with CNSS and comply with contribution declarations and remittances.
  - Withhold payroll income taxes and maintain payroll records.
  - Verify contribution rates, ceilings, employee categories, foreign-worker coverage and remittance deadlines from current CNSS schedules.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `cnss-rates-and-payroll-tax-calendar-pending`

### Employment, health and safety

- **framework:**   - Labour Code (Law L/2014/072/CNT of 10 January 2014; current amendments to verify)
  - Occupational safety and health and work injury provisions
- **requirements:**   - Apply statutory employment contracts, wages, working time, leave, termination, collective relations, migrant worker and labour inspection rules.
  - Maintain workplace health and safety and accident reporting; apply sector-specific mining and construction OHS rules.
  - The APIP-published labour code copy should be checked against the official Gazette and all amendments.
- **Research status:** `labour-code-copy-identified-amendments-and-sanctions-review-pending`

### Data protection and cyber

- **framework:**   - Law L/2016/037/AN on Cybersecurity and Protection of Personal Data
  - Law on electronic transactions and telecommunications
- **authority:** Agence Nationale de la Sécurité des Systèmes d'Information (ANSSI) / competent personal-data authority; institutional mandate and operational arrangements to confirm
- **requirements:**   - The law establishes personal-data protection principles, controller/processor responsibilities and restrictions on third-country transfers.
  - Map formalities, rights, security, breach notification, authorisation and regulator powers from full Law L/2016/037/AN and implementing texts.
  - Assess cybersecurity and electronic transactions obligations independently.
- **Research status:** `2016-cybersecurity-and-data-law-identified-regulator-and-implementing-obligations-pending`

### AML and beneficial ownership

- **framework:**   - National AML/CFT legislation and WAEMU/GIABA regional instruments; current consolidated statute and amendments to verify
- **authorities:**   - CENTIF-Guinée / national FIU (official designation and current reporting channel to verify)
  - BCEAO and sector supervisors where applicable
- **requirements:**   - Map obliged entities, CDD, UBO identification, PEPs, record retention, internal controls and STR reporting under current national AML statute.
  - Confirm current beneficial ownership register and company disclosure duties separately from AML CDD.
- **Research status:** `current-aml-statute-fiu-directives-and-ubo-register-pending`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Acts and SYSCOHADA
  - OHADA accounting law and financial information
- **requirements:**   - Maintain books and prepare annual financial statements under SYSCOHADA where applicable.
  - Confirm statutory auditor appointment thresholds, exemptions, filing/publication and retention under current OHADA acts and national rules.
- **Research status:** `ohada-framework-identified-audit-and-retention-threshold-mapping-pending`

### Sector, customs and environment

- **framework:**   - Guinea Customs Code
  - Mining Code and local-content legislation
  - Environmental Code and sectoral licensing
- **requirements:**   - Customs declarations, valuation, classification, origin and restricted-goods permits apply to imports/exports.
  - Mining, petroleum, telecom, financial services, fisheries, forestry and construction require sector permits and may impose local content, reporting and community obligations.
  - Environmental impact assessment and land/water/waste approvals depend on project and locality.
- **Research status:** `sectoral-code-index-identified-current-permit-and-environmental-schedule-pending`

### Enforcement and penalties

- **mechanisms:**   - Tax assessment, penalties and collection by DGI
  - Labour inspection and employment sanctions
  - CNSS contribution recovery
  - Data protection/cybersecurity enforcement
  - AML/FIU and sector regulator supervision
  - Mining, customs and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No fine values are activated pending current article-level review and effective-date validation.
- **Research status:** `article-level-sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain latest consolidated CGI and current Finance Law with effective dates, tax rates and deadlines.
- Confirm VAT registration threshold, filing cadence and electronic invoice requirements.
- Verify CNSS rates, ceilings and remittance deadlines.
- Confirm Labour Code amendments, wage orders, OHS and enforcement penalties.
- Confirm Law L/2016/037 regulator, commencement, registrations and cross-border transfer approvals.
- Verify AML/CFT current law, FIU and UBO register requirements.
- Map mining local-content, municipal levies, environmental and sector licences.
- 30%/35% sector rates and mining-permit eligibility need primary-text confirmation.
- Minimum-tax floors/ceilings, VAT thresholds and WHT treaty positions need confirmation.
- Social-contribution schedules and the filing calendar need DGTR guidance.

### Source URLs recorded in the profile

- <https://apip.gov.gn/portfolios/>
- <https://apip.gov.gn/reglementation/>
- <https://apip.gov.gn/wp-content/uploads/2025/03/CODE-DU-TRAVAIL.pdf>
- <https://apip.gov.gn/wp-content/uploads/2025/03/LOI-L-2016-037-AN-Relative-a-la-Cybersecurite-et-la-Protection-des-donnees-a-caractere-personnel.pdf>
- <https://uggcafrica.com/investing-in-guinea-ohada/>
- <https://uggcafrica.com/wp-content/uploads/2026/08/UGGC_Africa_Country_Factsheet_Guinea_2026_PDF-design.pdf>
- <https://www.ohada.org/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Guinea-Bissau (GW)

**Research batch:** AFRICA-005 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** XOF
**Legal-source languages recorded:** Portuguese

**Local-jurisdiction scope:**

  - **units:**   - 8 regions and autonomous sector of Bissau; sectors and sections
  - **legalEffect:** National tax, labour and company rules are supplemented by local sector/municipal licensing and land-use permissions. Regional/sector administration and institutional capacity can affect procedures.
  - **jurisdictionCaptureRequired:**   - region
  - sector
  - section
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** No regional corporate tax rates asserted; confirm municipal/sector permits and any decentralised fees.

### Business registration and formation

- **authorities:**   - Centro de Formalização de Empresas (CFE)
  - Direção Geral do Registo Comercial
  - Direção Geral das Contribuições e Impostos
- **framework:**   - OHADA Uniform Acts (Guinea-Bissau is an OHADA member)
  - Investment Code and national business registration instruments
- **requirements:**   - Register company through CFE and commercial registry using applicable OHADA legal forms.
  - Obtain tax identification and complete social-security and activity-specific registrations.
  - Foreign investment incentives and repatriation conditions require confirmation under current Investment Code and BCEAO/WAEMU rules.
  - Obtain sector/municipal permits and statutory registrations before operations.
- **Research status:** `ohada-and-one-stop-shop-framework-identified-current-procedure-and-fees-pending`

### Tax obligations

- **authority:** Direção Geral das Contribuições e Impostos (DGCI); customs authority
- **primaryLaw:**   - General Tax Code and annual Finance Laws (current consolidated text to obtain)
  - WAEMU/UEMOA tax harmonisation directives
  - WAEMU customs and common external tariff instruments
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** Approximately 25% CIT within the WAEMU harmonised band; confirm the Portuguese-language tax code and any 2025/2026 amendments. Sources vary; do not apply until the current code is confirmed.
- **vat:**   - **standardRate:** 19
  - **note:** 19% standard VAT (10% reduced), introduced 1 Jan 2025; normal regime above XOF 40M, simplified XOF 10-40M, exempt below XOF 10M. Some sources report 15% — confirm the enacted rate before calculation.
- **obligations:**   - Obtain tax identification and register for applicable taxes before trading.
  - Map corporate income tax, industrial/commercial tax, VAT, withholding, payroll, customs and local taxes from current national code and WAEMU rules.
  - Maintain Portuguese-language statutory invoices and accounting records as required.
  - Do not import tax rates or deadlines from neighbouring Senegal or other WAEMU states.
  - File the annual CIT return by 30 April following the fiscal year-end and pay tax; confirm the current DGCI calendar.
  - Register for VAT, file monthly returns and remit tax; confirm the normal/simplified/exemption regimes and thresholds.
  - Apply withholding tax on dividends, interest, royalties and services paid to non-residents; confirm the rates in the tax code.
  - Comply with payroll and social-security contributions; confirm the current schedules and payment dates.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records and invoices in the required language; support any audit or incentive claim.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Instituto Nacional de Previdência Social (INPS)
  - DGCI for payroll withholding
- **framework:**   - National Social Security Law and Labour Code; current consolidated text required
- **requirements:**   - Register employer and eligible workers with INPS and comply with contributions and declarations.
  - Operate applicable payroll withholding and employment records.
  - Verify employer/employee rates, wage ceilings, contribution branches and deadlines from INPS official schedules.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `inps-rates-and-remittance-calendar-pending`

### Employment, health and safety

- **framework:**   - General Labour Law (Lei Geral do Trabalho) and amendments; current consolidated text to verify
  - Occupational safety and workplace accident legislation
- **requirements:**   - Comply with written employment terms, wage rules, working time, leave, termination, collective relations and foreign-worker permits.
  - Map labour inspection, workplace health and safety, work accident and social-security obligations from current decrees.
  - Do not copy Portuguese or other Lusophone-country employment rules.
- **Research status:** `current-labour-law-version-and-osh-rules-pending`

### Data protection and cyber

- **framework:**   - Electronic communications, cybercrime and privacy legislation; comprehensive data-protection statute and current regulator status not verified
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Do not infer absence of data protection law; obtain official Gazette and ARCT/telecom regulator materials.
  - Confirm controller/processor duties, data-subject rights, registration, breach reporting and international transfers before defining mandatory workflows.
  - Apply prudent security and retention controls without mislabelling them as statutory duties.
- **Research status:** `primary-data-protection-and-cyber-law-identification-pending`

### AML and beneficial ownership

- **framework:**   - National AML/CFT legislation and WAEMU regional AML/CFT framework
- **authorities:**   - CENTIF-GB / national FIU; BCEAO and regional supervisors where applicable
- **requirements:**   - Map CDD, UBO identification, PEP screening, record keeping, suspicious transaction reporting and sanctions obligations under current national transposition and regional instruments.
  - Confirm UBO register filing for companies and DNFBP scope.
- **Research status:** `current-national-aml-transposition-fiu-and-ubo-register-pending`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Acts and SYSCOHADA
- **requirements:**   - Maintain OHADA books and annual financial statements under SYSCOHADA.
  - Confirm statutory auditor thresholds, filings, annual approval, publication and record-retention periods under current Uniform Acts.
- **Research status:** `ohada-accounting-framework-identified-audit-thresholds-pending`

### Sector, customs and environment

- **framework:**   - WAEMU customs code and Common External Tariff
  - National customs, environment, mining, fisheries, forestry and sector laws
- **requirements:**   - Apply WAEMU customs classification, valuation, origin, transit and import/export permit rules.
  - Fishing, mining, forestry, telecom, banking, insurance, tourism and public procurement require sector-specific authorisations.
  - Environmental assessment, coastal/marine protections, land use and waste controls require project/locality review.
- **Research status:** `regional-customs-and-sector-framework-identified-national-permit-details-pending`

### Enforcement and penalties

- **mechanisms:**   - DGCI tax audits, assessments and collection
  - Labour inspection and employment enforcement
  - INPS contribution recovery
  - CENTIF-GB/FIU and financial supervisor enforcement
  - Customs, fisheries, mining and environmental sanctions
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty amounts are loaded without current national statute and effective-date verification.
- **Research status:** `primary-sanctions-and-appeals-matrix-pending`

### Open verification items

- Retrieve current General Tax Code, annual Finance Law, VAT rules and tax calendar from DGCI/Gazette.
- Verify legal form registration workflow and CFE/RCCM filing fees/deadlines.
- Obtain INPS contribution schedule and payroll due dates.
- Confirm Labour Law consolidation, minimum wage, OHS and penalties.
- Identify enacted personal-data protection law and competent regulator.
- Verify national AML/CFT transposition, CENTIF-GB reporting rules and beneficial ownership register.
- Confirm environmental, fisheries, mining and municipal licensing schedules.
- 15% vs 19% VAT conflict and the 2025 commencement/registration rules need the enacted text.
- CIT 25%, WHT rates and social contributions need confirmation in Portuguese.
- The annual return deadline and filing cadence need current DGCI guidance.

### Source URLs recorded in the profile

- <https://a-tla.org/country/guinea-bissau>
- <https://uggcafrica.com/investing-in-guinea-bissau-ohada/>
- <https://www.gov.gw/>
- <https://www.healyconsultants.com/guinea-bissau-company-registration/accounting-legal/>
- <https://www.ohada.org/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Kenya (KE)

**Research batch:** AFRICA-005 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** KES
**Legal-source languages recorded:** English, Swahili

**Local-jurisdiction scope:**

  - **units:**   - 47 counties and county governments; sub-counties and municipalities
  - **legalEffect:** National corporate tax, VAT, company, employment, privacy and AML statutes apply nationally. County governments impose business permits, property rates, signage, public health, fire, planning and other devolved charges; county finance acts differ.
  - **jurisdictionCaptureRequired:**   - county
  - subCounty
  - ward
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** County-specific Finance Acts and permit schedules are essential; do not model local fees as uniform nationally.

### Business registration and formation

- **authorities:**   - Business Registration Service (BRS)
  - Kenya Investment Authority (KenInvest)
  - Kenya Revenue Authority (KRA)
  - County governments
- **framework:**   - Companies Act, 2015 (Cap. 486)
  - Business Registration Service Act, 2015
  - Investment Promotion Act, 2004
- **requirements:**   - Register company and beneficial ownership particulars through BRS/eCitizen and comply with Companies Act filings.
  - Obtain KRA PIN and register relevant tax obligations; obtain county single business permit and premises/sector approvals.
  - Foreign investors should review investment, immigration/work permits and sector-specific ownership restrictions.
  - Maintain annual returns, registered office and statutory company registers.
- **Research status:** `national-company-registration-framework-identified-county-licence-and-sector-permit-matrix-required`

### Tax obligations

- **authority:** Kenya Revenue Authority (KRA)
- **primaryLaw:**   - Income Tax Act (Cap. 470), version 1 July 2026
  - Value Added Tax Act (Cap. 476), version 1 July 2026 and 2026 amendments
  - Tax Procedures Act (Cap. 469B), updated 1 September 2026
  - Finance Act 2026 and Finance Act 2025
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% resident-company CIT; 37.5% for non-resident companies; branch tax 30% plus a 15% branch repatriation tax. Confirm residency and any special regime (EPZ, SEZ, manufacturing, shipping).
- **vat:**   - **standardRate:** 16
  - **note:** 16% standard VAT; 0% on listed exports/zero-rating; the 8% petroleum rate was removed by the Finance Act 2023. The registration threshold is KSh 5 million turnover. Confirm filing cadence and 2026 Finance Act changes.
- **obligations:**   - KRA reports Finance Act 2026 amendments to Income Tax, VAT, Excise, Tax Procedures and other laws; most effective 1 July 2026, some 1 September 2026, and new return filing timelines from 1 January 2027.
  - Use KRA's 2026 consolidated Acts and notices for corporate tax, instalments, VAT, withholding, PAYE, eTIMS/e-invoicing, excise and return filing.
  - Finance Act 2025 and 2026 amendments have staggered effective dates; each obligation must carry a statutory effective-from date.
  - File the annual CIT return and pay tax/instalments; confirm the KRA calendar and any 2026 Finance Act changes.
  - Register for VAT, file periodic returns and remit tax; confirm the KSh 5 million threshold and filing frequency.
  - Apply withholding tax on non-resident payments (dividends, interest, royalties, services) and the branch repatriation tax; confirm treaty relief.
  - Comply with PAYE and social-security contributions (including NSSF/SHIF/NHIF as applicable); confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - National Social Security Fund (NSSF)
  - Social Health Authority (SHA)
  - KRA for PAYE and housing levy
- **framework:**   - NSSF Act, 2013 (as amended)
  - Social Health Insurance Act, 2023
  - Affordable Housing Act, 2024
  - Income Tax Act and current Finance Acts
- **requirements:**   - Register employer and employees with NSSF and remit contributions under current phased rates and earnings limits.
  - Register eligible persons and remit statutory Social Health Insurance contributions under SHA rules.
  - Operate PAYE and other payroll levies under current legislation and KRA guidance; assess housing levy and any 2026 amendments.
  - Verify 2026/2027 thresholds, rates, filing deadlines and treatment of contractors/foreign workers.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `current-2026-nssf-sha-paye-and-housing-levy-rates-and-deadlines-require-consolidation`

### Employment, health and safety

- **framework:**   - Employment Act, 2007 (Cap. 226)
  - Labour Institutions Act, 2007
  - Occupational Safety and Health Act, 2007
  - Work Injury Benefits Act, 2007
- **requirements:**   - Comply with employment particulars, written contracts, wages, working time, leave, termination, redundancy, employee records and foreign contract rules.
  - The Employment Act requires employer records and annual employee returns; statutory filing details and exemptions must be followed.
  - Register workplaces where required, assess workplace risks, report accidents and maintain WIBA compensation insurance/claims procedures.
- **Research status:** `principal-employment-and-osh-statutes-identified-current-wage-orders-and-sector-regulations-pending`

### Data protection and cyber

- **framework:**   - Data Protection Act, 2019 (Cap. 411C)
  - Data Protection (General) Regulations, 2021
  - Computer Misuse and Cybercrimes Act, 2018
- **authority:** Office of the Data Protection Commissioner (ODPC)
- **requirements:**   - Register controllers and processors where statutory thresholds/categories require; maintain lawful processing, notices, data-subject rights, security and processor contracts.
  - Assess DPIAs, breach notification, DPO, cross-border transfer safeguards and retention obligations under the Act and regulations.
  - Cybersecurity, critical infrastructure and sector regulator requirements may apply in addition to privacy law.
- **Research status:** `data-protection-primary-law-identified-implementation-rules-and-sector-guidance-mapping-pending`

### AML and beneficial ownership

- **framework:**   - Proceeds of Crime and Anti-Money Laundering Act, 2009 (POCAMLA), as amended
  - Companies Act and Companies (Beneficial Ownership Information) Regulations, 2020
  - Prevention of Terrorism Act and sanctions instruments
- **authorities:**   - Financial Reporting Centre (FRC)
  - Central Bank of Kenya and relevant sector regulators
  - Business Registration Service
- **requirements:**   - Obliged entities must implement risk-based CDD, UBO identification, PEP/sanctions screening, records, internal controls and STR reporting.
  - Companies must maintain and file beneficial ownership information under Companies Act requirements and applicable regulations.
  - Confirm 2026 amendments, reporting channels and sector-specific FRC directives.
- **Research status:** `pocamla-and-company-bo-framework-identified-current-amendments-and-sector-directives-pending`

### Accounting, audit and records

- **framework:**   - Companies Act, 2015
  - Accountants Act, 2008
  - Applicable IFRS/IFRS for SMEs and ICPAK professional standards
- **requirements:**   - Maintain accounting records, annual financial statements and statutory registers.
  - Audit exemptions and thresholds depend on company classification, public interest, group status and sector; verify current Companies Act provisions.
  - File annual returns and financial statements as required; preserve tax and employment records under separate statutes.
- **Research status:** `company-accounting-and-audit-obligations-require-threshold-and-retention-mapping`

### Sector, customs and environment

- **framework:**   - East African Community Customs Management Act, 2004 and EAC Common External Tariff
  - Environmental Management and Co-ordination Act, 1999
  - Sector laws and county Finance Acts
- **requirements:**   - Apply EAC customs classification, valuation, origin, import/export controls and KRA customs procedures.
  - NEMA environmental licences and impact assessments apply to prescribed projects; county land-use and construction permits also apply.
  - Financial services, insurance, telecom, energy, health, education, transport, mining and gaming require sector licences.
  - Capture county Finance Act permits, fees and local rates by county and fiscal year.
- **Research status:** `county-by-county-fee-schedules-and-sector-licence-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - KRA audits, assessments, penalties, interest, objection and Tax Appeals Tribunal processes
  - BRS company filing and beneficial ownership enforcement
  - ODPC enforcement and administrative penalties
  - FRC AML supervision and reporting enforcement
  - Labour, DOSHS, NSSF, SHA, NEMA and county enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** 2026 Finance Act and 2027 filing timetable changes require article-level penalty and appeal mapping; do not use outdated penalty tables.
- **Research status:** `2026-amendment-aware-sanctions-and-appeal-matrix-pending`

### Open verification items

- Transcribe all Finance Act 2026 amendments and effective dates into consolidated Income Tax, VAT, Tax Procedures and Excise rules.
- Verify VAT rate orders 2026 and 2027 return filing timeline against official Gazette.
- Update NSSF phased contribution bands, SHA contribution requirements, PAYE and housing levy rates.
- Confirm current county Finance Acts and business permit/property rate schedules for all 47 counties.
- Map Companies Act UBO filing, POCAMLA current amendments and FRC sector directives.
- Verify ODPC registration thresholds, breach deadlines, cross-border transfer rules and sector guidance.
- Map DOSHS workplace registration, WIBA insurance, wage orders and audit thresholds.
- Non-resident/branch rates and the 2026 Finance Act changes need KRA confirmation.
- VAT threshold, filing cadence and social-security contributions need current guidance.
- Withholding and branch-repatriation rates need treaty confirmation.

### Source URLs recorded in the profile

- <https://brs.go.ke/>
- <https://itax.ke/directory/publications?category=acts>
- <https://kenyalaw.org/akn/ke/act/1973/16>
- <https://kenyalaw.org/akn/ke/act/2007/11/eng%402024-04-26>
- <https://kenyalaw.org/akn/ke/act/2013/35/eng%402026-07-01>
- <https://kenyalaw.org/akn/ke/act/2019/24/eng%402022-12-31>
- <https://kenyalaw.org/legislation/>
- <https://www.deloitte.com/content/dam/assets-shared/docs/services/tax/2026/dttl-tax-kenyahighlights-2026.pdf>
- <https://www.kra.go.ke/business/companies-partnerships/companies-partnerships-pin-taxes/companies-partnerships-file-pay>
- <https://www.kra.go.ke/finance-act-2026-what-it-means-for-you>
- <https://www.rsm.global/kenya/sites/default/files/media/EA%20Booklets/Kenya%20Tax%20Guide%20-%202026-27.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Lesotho (LS)

**Research batch:** AFRICA-006 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** LSL
**Legal-source languages recorded:** Sesotho, English

**Local-jurisdiction scope:**

  - **units:**   - 10 districts; community councils and urban local authorities
  - **legalEffect:** National tax, company, labour and social-security laws apply. District and local councils administer trading, premises, building, health and local charges.
  - **jurisdictionCaptureRequired:**   - district
  - communityCouncil
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local authority permit and fee schedules require district/council verification.

### Business registration and formation

- **authorities:**   - One Stop Business Facilitation Centre
  - Registrar of Companies
  - Lesotho Revenue Authority (LRA)
  - Lesotho National Development Corporation
- **framework:**   - Companies Act 2011
  - Business licensing and investment legislation
- **requirements:**   - Register company with Registrar and obtain required business/trading licence through the competent one-stop service.
  - Obtain LRA tax identification and register applicable taxes; foreign investors should confirm reserved sectors and investment approvals.
  - Complete employer registration with relevant social-security/pension and workers' compensation bodies.
  - Obtain district/local council premises and activity permits.
- **Research status:** `company-and-business-licensing-framework-identified-current-filing-procedures-pending`

### Tax obligations

- **authority:** Lesotho Revenue Authority
- **primaryLaw:**   - Income Tax Act 1993, as amended
  - Value Added Tax Act 2001, as amended
  - Customs and Excise legislation and SACU instruments
  - Annual Finance Acts
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** 25% standard CIT; 10% for manufacturing and commercial farming. The annual return is due by 30 June. Confirm the 2026 amendment and any incentive regimes.
- **vat:**   - **standardRate:** 15
  - **note:** 15% standard VAT; 10% on electricity, 0% on exports/basic commodities, 15% on telecommunications and other goods/services. Confirm the LSL 2,000,000 registration threshold and filing cadence.
- **obligations:**   - Register for applicable taxes and maintain tax invoices and records.
  - Map corporate income tax, VAT, PAYE, withholding, fringe benefits, customs and provisional tax requirements by entity and transaction.
  - SACU customs tariff and origin rules apply to cross-border trade; confirm current tariff schedule.
  - Confirm LRA return periods, due dates, e-filing and penalties from current tax calendar.
  - File the annual CIT return by 30 June and pay tax; confirm the current RSA calendar and any provisional payments.
  - Register for VAT, file periodic returns and remit tax; confirm the LSL 2,000,000 threshold and filing frequency.
  - Apply the eight withholding taxes (0-25% across categories); confirm the rates and any exemptions.
  - Comply with PAYE and social-security contributions under the Labour Act 2024; confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Lesotho Revenue Authority
  - Public Officers Defined Contribution Pension Fund and applicable private pension arrangements
- **framework:**   - Income Tax Act PAYE provisions
  - Pension and employment benefit laws; national social insurance coverage requires confirmation
- **requirements:**   - Operate PAYE and employer payroll reporting with LRA.
  - Determine whether employees are covered by statutory pension, occupational scheme or employer-specific arrangement; do not assume a universal national social security contribution.
  - Verify contribution rates, ceilings and deadlines for applicable pension and workers' compensation schemes.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `national-social-insurance-coverage-and-pension-contribution-rules-pending`

### Employment, health and safety

- **framework:**   - Labour Code Order 1992, as amended
  - Labour Code (Amendment) Act 2024 and applicable wage orders
  - Factories Act and occupational safety rules
- **requirements:**   - Comply with employment contract, wages, working hours, leave, termination, redundancy and labour dispute rules under current amended Labour Code.
  - Apply current minimum wage orders by sector and employee category.
  - Maintain workplace safety, accident notification, inspection and workers' compensation obligations.
- **Research status:** `current-labour-code-amendments-wage-orders-and-osh-schedules-pending`

### Data protection and cyber

- **framework:**   - Data Protection Act 2011 and implementing regulations (current amendments and commencement to verify)
- **authority:** National Data Protection Authority / designated regulator under Act; current institutional status to confirm
- **requirements:**   - Verify controller registration, processing principles, data-subject rights, security, breach reporting and international transfer requirements from current Act and regulations.
  - Confirm regulator operational status and any registration/notification rules before assigning deadlines.
- **Research status:** `primary-data-protection-law-identified-regulator-and-implementation-review-pending`

### AML and beneficial ownership

- **framework:**   - Money Laundering and Proceeds of Crime Act 2008, as amended
  - Financial Intelligence and sectoral AML regulations
- **authorities:**   - Central Bank of Lesotho
  - Lesotho Financial Intelligence Unit
- **requirements:**   - Map covered entities, CDD, UBO identification, PEP screening, record retention, internal controls and STR reporting.
  - Confirm company beneficial ownership filings and current FIU directives separately from customer due diligence.
- **Research status:** `aml-law-and-fiu-framework-identified-current-amendments-and-ubo-filing-scope-pending`

### Accounting, audit and records

- **framework:**   - Companies Act 2011
  - Applicable IFRS/IFRS for SMEs and professional accounting requirements
- **requirements:**   - Maintain statutory books, registers and annual financial statements.
  - Confirm statutory audit exemptions and thresholds, filing/publication and retention by company type and size.
- **Research status:** `audit-thresholds-and-annual-filing-rules-pending`

### Sector, customs and environment

- **framework:**   - SACU Customs Union and national customs law
  - Environment Act 2008 and sector laws
- **requirements:**   - Apply SACU common external tariff, origin, valuation and customs procedures.
  - Mining, water, energy, financial services, telecom, health and tourism activities require sector permits.
  - Environmental assessment, water use, waste, construction and local authority permits depend on activity and site.
- **Research status:** `sector-and-local-permit-schedules-pending`

### Enforcement and penalties

- **mechanisms:**   - LRA audits, reassessments, collection and penalties
  - Labour inspection and dispute enforcement
  - Central Bank/FIU AML supervision
  - Environmental and sector regulator enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Article-specific sanctions and appeal routes require current statute and amendment review.
- **Research status:** `sanctions-matrix-pending`

### Open verification items

- Obtain latest consolidated Income Tax and VAT Acts and 2026 Finance Act with rate/threshold tables.
- Verify Data Protection Act commencement, regulator and cross-border transfer regulations.
- Confirm current labour code amendment, wage orders and OHS rules.
- Establish private-sector pension/social-security coverage and rates.
- Verify AML amendments, FIU directives and company UBO filings.
- Map district/local council fees and sector/environmental permits.
- 2026 Income Tax Amendment and the 10% manufacturing/farming conditions need confirmation.
- VAT threshold, reduced rates and the eight-tax WHT schedule need RSL confirmation.
- Labour Act 2024 commencement and social-security contributions need confirmation.

### Source URLs recorded in the profile

- <https://afriref.dev/ls/>
- <https://invest.sadc.int/how-invest/lesotho>
- <https://www.gov.ls/>
- <https://www.lra.org.ls/>
- <https://www.rsl.org.ls/tax-rates>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Liberia (LR)

**Research batch:** AFRICA-006 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** LRD
**Legal-source languages recorded:** English

**Local-jurisdiction scope:**

  - **units:**   - 15 counties; county administrations and municipalities
  - **legalEffect:** National corporate, tax and labour laws apply. County/municipal permits, land and environmental authorisations may vary; concession and natural-resource regimes can be project-specific.
  - **jurisdictionCaptureRequired:**   - county
  - municipality
  - businessAddress
  - regulatedActivity
  - concessionArea
  - **subnationalRuleStatus:** County and municipal business permits and concession conditions require locality-specific review.

### Business registration and formation

- **authorities:**   - Liberia Business Registry
  - Ministry of Commerce and Industry
  - Liberia Revenue Authority
- **framework:**   - Business Corporation Act (as amended)
  - Liberia Business Registry legislation
  - Investment Act of 2010
- **requirements:**   - Register corporation/LLC and statutory company particulars through Liberia Business Registry.
  - Obtain tax identification and business operating licence; register with LRA and relevant employer/social-security institutions.
  - Foreign investment, minimum capital and reserved sectors must be checked under Investment Act and sector laws.
  - Complete county, municipal and environmental permissions before operations.
- **Research status:** `business-registry-and-corporation-framework-identified-current-forms-and-foreign-investment-conditions-pending`

### Tax obligations

- **authority:** Liberia Revenue Authority
- **primaryLaw:**   - Liberia Consolidated Revenue Code as amended
  - Tax Amendment Act of December 2024
  - Tax Amendment Act of December 2025
  - Customs and Excise laws
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** 25% standard CIT; mining/petroleum 30% or 2% of gross income (whichever is greater), renewable resources 25% or 2% (excluding rice), and rice 15% or 2%. Minimum tax is 2% of gross income (4% presumptive for small taxpayers). Confirm the project category.
- **vat:**   - **standardRate:** 10
  - **note:** GST 10% general (15% telecom) per the 2026 Revenue Commission table; PwC reports 12%, and VAT is expected to replace GST by 1 July 2026. Confirm the enacted GST/VAT rate and transition.
- **obligations:**   - LRA lists a December 2025 Tax Amendment Act and December 2024 amendments to the Revenue Code.
  - The December 2025 Act states it takes effect upon publication into handbills unless transitional rules provide otherwise; confirm publication date and affected sections.
  - Register for applicable income, goods/services, payroll, withholding, excise and customs taxes; use current LRA schedules.
  - Maintain tax invoices, books, withholding records and customs declarations.
  - File the annual CIT return and pay tax, including the 2% minimum tax (or 4% presumptive); confirm the LRA calendar.
  - Register for GST/VAT, file periodic returns and remit tax; confirm the applicable rate and the 2026 VAT transition.
  - Apply withholding tax on non-resident payments and specified domestic payments; confirm rates and treaty relief.
  - Comply with payroll and pension/contribution obligations; confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - National Social Security and Welfare Corporation (NASSCORP)
  - Liberia Revenue Authority
- **framework:**   - National Social Security and Welfare Corporation Act
  - Decent Work Act, 2015
  - Revenue Code payroll tax provisions
- **requirements:**   - Register covered employers and employees with NASSCORP and remit pension/social-security contributions.
  - Operate payroll withholding and other statutory payroll taxes under the current Revenue Code.
  - Verify contribution rates, earnings ceilings, employee coverage, work injury and remittance deadlines from NASSCORP and LRA.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `nasscorp-rates-and-payroll-tax-calendar-pending`

### Employment, health and safety

- **framework:**   - Decent Work Act, 2015
  - Public Health and occupational safety regulations; sector-specific safety laws
- **requirements:**   - Comply with written employment terms, wages, working time, leave, termination, worker representation, discrimination and labour dispute provisions.
  - Maintain occupational safety, workplace accident reporting and workers' compensation arrangements.
  - Verify current regulations, wage orders, enforcement and foreign-worker rules.
- **Research status:** `decent-work-act-identified-implementing-regulations-and-penalty-mapping-pending`

### Data protection and cyber

- **framework:**   - No comprehensive national personal-data protection statute verified in this research pass; cybercrime/electronic transaction rules require review
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Do not infer absence of privacy duties. Verify constitutional, telecom, financial confidentiality, cybercrime, consumer and sector-specific rules.
  - Implement prudent security and retention controls without representing them as specific statutory obligations until primary laws are confirmed.
- **Research status:** `primary-data-protection-and-cyber-law-identification-pending`

### AML and beneficial ownership

- **framework:**   - Anti-Money Laundering, Terrorist Financing, Preventive Measures and Proceeds of Crime Act, 2021
  - Financial Intelligence Agency Act, 2021
  - Regulation No. CBL/FIA/AML/CFT/001/2026
- **authorities:**   - Financial Intelligence Agency
  - Central Bank of Liberia
- **requirements:**   - Apply 2021 AML/CFT Act and Financial Intelligence Agency Act; revised joint CBL/FIA Regulation No. 001/2026 was published in Gazette Vol. XXVI No. 39 on 11 August 2026.
  - Map CDD, UBO, PEP, sanctions, record keeping, internal controls, suspicious transaction reporting and risk-based supervision from 2026 regulations.
  - Confirm company registry beneficial ownership filing duties and current FIA reporting templates.
- **Research status:** `2021-aml-statutes-and-2026-joint-regulation-identified-detailed-obligation-mapping-pending`

### Accounting, audit and records

- **framework:**   - Business Corporation Act
  - Liberia Revenue Code
  - Applicable IFRS/IFRS for SMEs and sector rules
- **requirements:**   - Maintain company statutory records, accounting books and annual financial statements.
  - Confirm audit appointment and filing requirements by legal form, regulated status, concession and size.
  - Check retention requirements in tax, AML and employment laws.
- **Research status:** `company-audit-and-record-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - Modernized Customs Code and ECOWAS Common External Tariff
  - Environmental Protection and Management Law
  - Mining and petroleum concession laws
- **requirements:**   - Apply ECOWAS customs tariff, origin, valuation and import/export controls.
  - Mining, forestry, petroleum, banking, telecom, fisheries and public procurement are subject to licences/concession terms and local content obligations.
  - Environmental permits, impact assessments, land and community obligations depend on project and county.
- **Research status:** `sector-permit-and-concession-obligations-pending`

### Enforcement and penalties

- **mechanisms:**   - LRA tax audit and revenue collection
  - Labour Ministry inspection and dispute enforcement
  - FIA/CBL AML enforcement
  - NASSCORP contribution recovery
  - Environmental and concession regulator sanctions
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty amounts loaded until the 2025 Revenue Code consolidation and 2026 AML regulation are fully mapped.
- **Research status:** `article-level-sanctions-and-appeal-matrix-pending`

### Open verification items

- Obtain consolidated Revenue Code incorporating 2025 amendment and identify commencement/publication into handbills.
- Confirm current CIT, GST/VAT, withholding, payroll tax, thresholds and filing dates.
- Verify NASSCORP contributions, ceilings and remittance deadlines.
- Map Decent Work Act rules, wage orders, OHS and work injury provisions.
- Identify enacted privacy/cybersecurity legislation and regulator.
- Extract 2026 AML regulation, UBO and sector-specific obligations.
- Verify county licences, environmental permits and concession/local content requirements.
- GST 10% vs 12% and the 1 July 2026 VAT replacement need confirmation.
- Minimum-tax/presumptive rules and the sector-specific CIT rates need LRA confirmation.
- Withholding rates and pension/contribution schedules need current guidance.

### Source URLs recorded in the profile

- <https://revenue.lra.gov.lr/laws-issuances/>
- <https://revenue.lra.gov.lr/wp-content/uploads/2026/04/LRC-Amendment-December-2025.pdf>
- <https://revenue.lra.gov.lr/wp-content/uploads/2026/09/Consolidated-Tax-Types-Web.pdf>
- <https://www.fialiberia.gov.lr/aml-cft-laws/>
- <https://www.fialiberia.gov.lr/liberia-issues-revised-aml-cft-regulations-to-strengthen-fight-against-financial-crimes/>
- <https://www.geofiscalstatus.com/jurisdictions/liberia.html>
- <https://www.lra.gov.lr/tax-laws-and-amendments/>
- <https://www.pwc.com/lr/en/assets/pdf/2026-liberia-tax-facts-and-figures.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Libya (LY)

**Research batch:** AFRICA-006 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** LYD
**Legal-source languages recorded:** Arabic

**Local-jurisdiction scope:**

  - **units:**   - 22 districts (shabiyat/municipalities) and municipal councils
  - **legalEffect:** National tax, commercial and labour laws coexist with decentralised municipal permits and differing administrative implementation. Political and institutional fragmentation can affect tax collection, licensing and enforcement by territory.
  - **jurisdictionCaptureRequired:**   - municipality
  - district
  - businessAddress
  - competentAuthority
  - regulatedActivity
  - **subnationalRuleStatus:** No regional tax rate variation asserted; confirm competent authority, local licence and territorial enforceability for each establishment.

### Business registration and formation

- **authorities:**   - Ministry of Economy and Trade
  - Commercial Registry
  - Libyan Investment Promotion Board
  - Tax Department
- **framework:**   - Commercial Activity Law No. 23 of 2010
  - Foreign Capital Investment Law No. 5 of 1997 as amended by Law No. 7 of 2003
  - Company and commercial registry legislation
- **requirements:**   - Confirm legal form and eligibility under Commercial Activity Law and current implementing regulations.
  - Register with the competent commercial registry and obtain tax number, trade licence and any foreign investment approval.
  - Foreign ownership, capital transfer, import and sector restrictions require legal and bank confirmation.
  - Verify the territorial authority and validity of licences in the relevant municipality and administrative jurisdiction.
- **Research status:** `commercial-activity-and-investment-laws-identified-current-registry-and-territorial-implementation-review-pending`

### Tax obligations

- **authority:** Libyan Tax Department / Ministry of Finance
- **primaryLaw:**   - Income Tax Law No. 11 of 2004 and executive regulations
  - Income Tax Law No. 7 of 2010 and amendments (reconcile repeal/transition)
  - Customs Law No. 10 and implementing rules
  - Stamp tax legislation
- **corporateIncomeTax:**   - **rate:** 20
  - **note:** 20% annual income tax for companies and foreign branches (Income Tax Law No. 7 of 2010, art. 70); oil companies may be under special petroleum regimes with rates up to 65%. Confirm the operative law and any 2026 amendments.
- **vat:**   - **standardRate:** 0
  - **note:** Libya has no VAT or general sales tax; customs duties were abolished in 2005 except tobacco, with a 5% import service fee and other dues. Do not present a VAT rate.
- **obligations:**   - Tax authority lists implementing regulations for Income Tax Law 7/2010 and labour legislation; Central Bank lists Income Tax Law 11/2004, so legal succession and current operative law must be resolved.
  - Register with the tax authority, maintain accounting records and comply with applicable income, withholding, stamp and customs duties.
  - No VAT/GST should be assumed; confirm the current tax base and any replacement indirect tax before transaction treatment.
  - Territorial split and collection authority require transaction and location-specific review.
  - File the annual CIT return and pay 20% tax; confirm the Tax Authority calendar and any petroleum-regime filing.
  - Pay stamp duty (1% on main supply contracts, 0.1% on subcontracts) and the 0.5% duty on payments to the Tax Department where applicable.
  - Comply with INAS social-security contributions (20.5% total) and remit monthly within ten days of month-end.
  - Confirm customs and the 5% import service fee; maintain the records required for assessments.
  - Register only where a specific indirect tax applies; there is no VAT registration.
  - Maintain accounting records and withhold/report any applicable payments; support assessments.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Social Security Fund
  - Tax Department
- **framework:**   - Social Security Law No. 13 of 1980 and amendments
  - Labour Relations Law No. 12 of 2010
- **requirements:**   - Register covered workers with Social Security Fund and remit statutory contributions under current schedules.
  - Apply payroll tax/stamp duties and any social solidarity contributions only after current legal confirmation.
  - Confirm employer/employee contribution rates, wage base, ceilings, expatriate coverage, treaty relief and monthly payment deadlines.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `social-security-schedule-and-coverage-require-current-primary-verification`

### Employment, health and safety

- **framework:**   - Labour Relations Law No. 12 of 2010
  - Executive Regulation No. 59 of 2010
  - Industrial safety legislation
- **requirements:**   - Apply written employment, wages, hours, leave, termination, worker participation and foreign worker rules under Law 12/2010 and its regulation.
  - Current Civil Service Ministry sources list 2025 labour inspection procedures and 2026 contract renewal circulars; assess applicability to private employers separately.
  - Maintain occupational safety and accident reporting controls.
- **Research status:** `labour-law-and-executive-regulation-identified-private-sector-implementation-and-current-amendments-pending`

### Data protection and cyber

- **framework:**   - No comprehensive personal-data protection statute verified in official sources reviewed; cybercrime and telecom confidentiality laws require review
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Do not infer that no privacy law exists; verify constitutional, banking, telecom, communications and cybercrime provisions.
  - Assess data transfer, government access, records localisation and sectoral confidentiality requirements before cloud processing.
- **Research status:** `primary-data-protection-and-cyber-framework-identification-pending`

### AML and beneficial ownership

- **framework:**   - AML Law No. 2 of 2005 and executive regulations
  - AML/CFT Law No. 1013 of 2017 and Security Council sanctions regulations
- **authorities:**   - Libyan Financial Information Unit
  - Central Bank of Libya and sector supervisors
- **requirements:**   - Central Bank and FIU legal portals list AML Law 2/2005, its executive regulation and Law 1013/2017.
  - Reconcile current scope, amendments, repeal/transition, CDD, UBO, PEP, sanctions, record retention and STR obligations.
  - Confirm company UBO register and current FIU reporting channels; account for regional operational fragmentation.
- **Research status:** `2005-and-2017-aml-laws-identified-consolidation-and-current-fiu-instructions-pending`

### Accounting, audit and records

- **framework:**   - Commercial Activity Law No. 23 of 2010
  - National accounting, audit and tax recordkeeping rules
- **requirements:**   - Maintain statutory accounting books, invoices and annual statements in the form required by the competent registry and tax authority.
  - Confirm auditor appointment, financial statement filing, retention and currency rules from current company and accounting legislation.
- **Research status:** `accounting-and-audit-primary-text-review-pending`

### Sector, customs and environment

- **framework:**   - Customs Law No. 10
  - Investment Law No. 9 of 2010 and Law No. 5 of 1997
  - Petroleum, banking, telecom, mining and environmental laws
- **requirements:**   - Import/export requires customs classification, valuation, foreign currency and relevant permits.
  - Oil and gas, banking, insurance, telecom, mining and other regulated activities require sector approval and reporting.
  - Environmental, land, water and municipal permits vary by activity and locality; verify the controlling administration.
- **Research status:** `sector-licensing-and-territorial-customs-environment-mapping-pending`

### Enforcement and penalties

- **mechanisms:**   - Tax Department assessment and collection; territorial enforcement uncertainty
  - Social Security Fund contribution recovery
  - Labour inspection and employment sanctions
  - Central Bank/FIU AML enforcement
  - Customs and sector regulator enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Penalty and appeal rules require current consolidated legal texts and identification of the competent authority in the relevant territory.
- **Research status:** `sanctions-and-territorial-appeal-matrix-pending`

### Open verification items

- Reconcile Income Tax Law 11/2004 and Law 7/2010, current amendments, rates and taxpayer scope.
- Verify VAT/indirect tax status and current stamp/customs duties.
- Confirm Social Security Law amendments, rates, wage base and expatriate coverage.
- Review Labour Law 12/2010 and executive regulations plus current inspection circulars.
- Identify personal-data/cybercrime laws and territorial applicability.
- Consolidate AML Law 2/2005 and Law 1013/2017, FIU directives and UBO requirements.
- Map commercial registry, accounting/audit, municipal licences and territorial enforcement.
- No VAT: confirm whether any replacement indirect tax is introduced.
- Special petroleum regimes and rates up to 65% need the applicable convention/licence.
- Stamp-duty and INAS schedules need current confirmation, as does any 2026 amendment.

### Source URLs recorded in the profile

- <https://askmetax.ai/guides/libya/tax-overview>
- <https://cbl.gov.ly/en/laws/>
- <https://civil-service.gov.ly/Laws>
- <https://mof.gov.ly/legislation/>
- <https://tax.gov.ly/Law2.aspx>
- <https://taxatlas.io/country/libya>
- <https://taxsummaries.pwc.com/libya/corporate/other-taxes>
- <https://www.fiu.gov.ly/legislation-category/laws/>
- <https://www.publicguardian.gov.ly/Law6.php>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Madagascar (MG)

**Research batch:** AFRICA-006 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** MGA
**Legal-source languages recorded:** Malagasy, French

**Local-jurisdiction scope:**

  - **units:**   - 6 provinces; 23 regions; districts and communes
  - **legalEffect:** National tax, company, labour and privacy laws apply, with communes administering local taxes, business permits and land/building permissions. Some sector permits and land rights are site-specific.
  - **jurisdictionCaptureRequired:**   - province
  - region
  - district
  - commune
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Commune-level local taxes, business permits and site approvals must be captured; national tax rates do not substitute for local fees.

### Business registration and formation

- **authorities:**   - Economic Development Board of Madagascar (EDBM)
  - Registre du Commerce et des Sociétés
  - Direction Générale des Impôts
- **framework:**   - Law No. 2003-036 on Commercial Companies, as amended
  - Investment Law and implementing decrees
  - Commercial Registry legislation
- **requirements:**   - Register company with RCS and complete tax identification through competent registration process.
  - Foreign investors should confirm sector restrictions, investment incentives, foreign exchange and repatriation requirements.
  - Register employees with CNAPS and health/social schemes; obtain municipal and activity-specific permits.
  - Maintain statutory registers, annual accounts and required change filings.
- **Research status:** `company-and-investment-registration-framework-identified-current-edbm-procedures-pending`

### Tax obligations

- **authority:** Direction Générale des Impôts (DGI) and Customs Directorate
- **primaryLaw:**   - Code Général des Impôts (CGI) and Code des Procédures Fiscales
  - Finance Law No. 2025-021 for 2026
  - Annual Finance Laws and DGI circulars
- **corporateIncomeTax:**   - **rate:** 20
  - **note:** 20% CIT (Direction Générale des Impôts); 30% was the historical high. Confirm the 2026 Fiscal Code and any sector incentives.
- **vat:**   - **standardRate:** 20
  - **note:** 20% standard VAT; confirm the registration threshold, exemptions and filing cadence.
- **obligations:**   - Finance Law No. 2025-021 for 2026 amends the Code des Impôts; one reported threshold change concerns income-tax regime eligibility at MGA 400m and optional regime at MGA 200m, subject to full statutory text review.
  - Determine income tax, VAT, payroll, withholding, local taxes, customs and e-invoice requirements by taxpayer regime.
  - Use the current 2026 Finance Law and DGI tax calendar; do not carry forward old thresholds or filing deadlines.
  - File the annual CIT return and pay tax; confirm the DGI calendar and any minimum tax.
  - Register for VAT, file periodic returns and remit tax; confirm the threshold and filing frequency.
  - Apply withholding tax on non-resident payments and specified domestic payments; confirm rates and treaties.
  - Comply with payroll and social-security contributions; confirm the current CNaPS schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Caisse Nationale de Prévoyance Sociale (CNAPS)
  - DGI
  - Organismes sanitaires and occupational health services
- **framework:**   - Social security legislation and CNAPS contribution schedules
  - Labour Code
- **requirements:**   - Register employers and covered employees with CNAPS and applicable health/occupational schemes.
  - Withhold payroll taxes and remit employer/employee social contributions under current schedules.
  - Verify contribution rates, wage ceilings, family benefits, occupational injury, expatriate rules and monthly filing deadlines.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `cnaps-rates-and-payroll-deadlines-pending-current-schedule`

### Employment, health and safety

- **framework:**   - Labour Code Law No. 2003-044, as amended
  - Occupational safety and health regulations and sectoral decrees
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, collective relations, child labour and foreign worker permits.
  - Maintain workplace safety, medical surveillance, accident reporting and labour inspection requirements.
  - Check current minimum wage decree and sectoral rules annually.
- **Research status:** `labour-code-and-osh-amendments-and-wage-orders-pending`

### Data protection and cyber

- **framework:**   - Law No. 2014-038 on personal data protection
  - Cybersecurity and electronic communications legislation
- **authority:** Commission Malagasy de l'Informatique et des Libertés (CMIL)
- **requirements:**   - Map controller/processor declarations or authorisations, data-subject rights, security, retention and international transfer conditions from Law 2014-038 and implementing decrees.
  - Verify current regulator powers, forms, fees, breach reporting and cross-border transfer requirements.
  - Apply separate cybercrime, telecom and critical infrastructure requirements.
- **Research status:** `primary-data-protection-law-identified-current-implementing-rules-and-regulator-procedures-pending`

### AML and beneficial ownership

- **framework:**   - AML/CFT Law No. 2018-043 and amendments
  - Company beneficial ownership disclosure requirements and regional standards
- **authorities:**   - SAMIFIN (Financial Intelligence Unit)
  - Banky Foiben'i Madagasikara and sector supervisors
- **requirements:**   - Map CDD, beneficial-owner identification, PEP screening, record retention, STR reporting and risk-based controls by obliged entity.
  - Confirm current UBO register and company filing rules, including the effective date and scope of amendments.
- **Research status:** `aml-statute-and-fiu-identified-ubo-register-and-current-directives-pending`

### Accounting, audit and records

- **framework:**   - Commercial Companies Law
  - PCG 2005 Malagasy accounting plan and applicable IFRS rules for regulated entities
- **requirements:**   - Maintain statutory books and annual financial statements under applicable accounting framework.
  - Confirm statutory auditor thresholds, filing/publication, approval and retention by entity form and size.
- **Research status:** `accounting-audit-and-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - Customs Code and COMESA/SADC trade instruments
  - Environment Charter and Environmental Impact Assessment Decree (MECIE)
  - Mining, tourism, telecom, financial and natural resource laws
- **requirements:**   - Apply customs classification, valuation, origin, import/export permits and relevant trade agreement rules.
  - Mining, tourism, forestry, fisheries, telecom and financial services require sector licences.
  - Environmental impact assessment and permits may be required under MECIE; commune, land and water approvals depend on site.
- **Research status:** `sectoral-and-environmental-permit-schedule-pending`

### Enforcement and penalties

- **mechanisms:**   - DGI tax audit, assessment and collection
  - CNAPS contribution recovery
  - Labour inspection
  - CMIL data protection enforcement
  - SAMIFIN/FIU and sector regulator enforcement
  - Customs and environmental authorities
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** 2026 Finance Law amendments require article-level tax sanctions review; no general penalties are activated.
- **Research status:** `2026-article-level-sanctions-matrix-pending`

### Open verification items

- Extract all 2026 CGI amendments, tax rates, regime thresholds, VAT thresholds and filing deadlines.
- Verify CNAPS contributions, wage ceilings and monthly due dates.
- Confirm current Labour Code amendments, minimum wage and OHS decrees.
- Verify Law 2014-038 implementing decrees, CMIL powers and cross-border transfer process.
- Confirm AML amendments, SAMIFIN rules and beneficial ownership filings.
- Map commune-level taxes and site permits; confirm audit thresholds and retention.
- 2026 Fiscal Code amendments and any sector rates need confirmation.
- VAT threshold/filing and the WHT schedule need DGI guidance.
- CNaPS social-security rates need confirmation.

### Source URLs recorded in the profile

- <https://tradingeconomics.com/madagascar/corporate-tax-rate>
- <https://www.a-tla.org/country/madagascar>
- <https://www.cnlegis.gov.mg/>
- <https://www.mef.gov.mg/assets/vendor/ckeditor/plugins/kcfinder/upload/files/2026/janv/LOI_n%C2%B0_2025-021_VF_LFI__2026.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Malawi (MW)

**Research batch:** AFRICA-006 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** MWK
**Legal-source languages recorded:** English, Chichewa

**Local-jurisdiction scope:**

  - **units:**   - 3 regions; 28 districts; city, municipal and town councils
  - **legalEffect:** National company, tax, labour and data laws apply. Local councils administer business licences, property rates, planning, health and local service charges; district-specific schedules vary.
  - **jurisdictionCaptureRequired:**   - region
  - district
  - localAuthority
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local authority fees and business permits require district/council-specific schedules.

### Business registration and formation

- **authorities:**   - Registrar General
  - Malawi Investment and Trade Centre (MITC)
  - Malawi Revenue Authority
- **framework:**   - Companies Act, 2013
  - Investment and Export Promotion Act, 2024 (No. 6 of 2024)
  - Business licensing legislation
- **requirements:**   - Register company with Registrar General and file beneficial ownership particulars where required.
  - Register with MRA for applicable taxes and obtain local business licence and sector permits.
  - Foreign investors should review Investment and Export Promotion Act 2024 and current reserved activity/incentive rules.
  - Register employer and eligible employees with pension/social protection schemes.
- **Research status:** `companies-act-and-2024-investment-act-identified-current-registrar-and-licensing-procedures-pending`

### Tax obligations

- **authority:** Malawi Revenue Authority
- **primaryLaw:**   - Taxation Act (Cap. 41:01)
  - Value Added Tax Act
  - Customs and Excise Act
  - Tax Administration Act, 2021 (Act No. 13 of 2021)
  - Annual Finance Acts
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% CIT up to MWK 5 billion taxable income and 40% above (effective 30 December 2025); MAT of 0.5% of turnover for companies above K5 billion and operating at least 3 years. Confirm the amended Taxation Act.
- **vat:**   - **standardRate:** 17.5
  - **note:** 17.5% from 1 January 2026 (previously 16.5%); the registration threshold is MWK 50 million. Confirm the amended VAT Act, exemptions and the 15 April 2026 digital-services reverse-charge rules.
- **obligations:**   - MRA administers income tax, PAYE, fringe benefits, presumptive tax, VAT, capital gains, dividend, non-resident, withholding, excise and customs taxes.
  - Tax Administration Act 2021 establishes registration, assessment, payment, enforcement and taxpayer rights framework.
  - Confirm current 2026 Finance Act amendments, MRA filing periods, e-filing and electronic invoicing requirements.
  - File the annual CIT return and pay tax or MAT; confirm the MRA calendar and the K5 billion thresholds.
  - Register for VAT, file periodic returns and remit tax; confirm the MWK 50 million threshold and filing frequency.
  - Pay the 0.05% mobile-money/bank-transfer levy on applicable transactions; confirm the MRA guidance.
  - Comply with PAYE and the 30% fringe-benefits tax; confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - National Pension Scheme Authority (NPSA)
  - MRA for PAYE
- **framework:**   - Pension Act, 2011 and amendments
  - Taxation Act PAYE rules
- **requirements:**   - Register eligible employers and employees with pension scheme and remit contributions under current statutory schedule.
  - Operate PAYE and monthly employee tax reporting; 2023 amended PAYE rules specify employer return within 14 days after month end, subject to later amendment.
  - Verify pension contribution rates, wage floor/ceiling, exemptions and deadlines from current NPSA guidance.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `pension-rates-and-current-paye-calendar-require-verification`

### Employment, health and safety

- **framework:**   - Employment Act (Cap. 55:01)
  - Labour Relations Act
  - Occupational Safety, Health and Welfare Act (Cap. 55:07)
  - Workers Compensation Act
- **requirements:**   - Comply with written employment, wages, hours, leave, termination, redundancy, worker representation and labour dispute provisions.
  - Apply workplace safety, accident reporting, inspection and workers compensation duties.
  - Check current minimum wage orders and sector-specific rules.
- **Research status:** `employment-and-osh-statutes-identified-current-amendments-and-wage-orders-pending`

### Data protection and cyber

- **framework:**   - Data Protection Act, 2024
- **authority:** Data Protection Authority / designated regulator under 2024 Act; establishment and commencement instruments to confirm
- **requirements:**   - Malawi Government Acts and Laws portal lists Data Protection Act 2024.
  - Map lawful processing, rights, controller/processor registration, security, breach notification, DPO, cross-border transfers and regulator enforcement from full Act and commencement regulations.
  - Do not assume all operational provisions commenced solely from publication listing.
- **Research status:** `2024-data-protection-act-identified-commencement-and-regulatory-implementation-pending`

### AML and beneficial ownership

- **framework:**   - Financial Crimes Act, 2017 (as amended)
  - Companies Act, 2013 and beneficial ownership provisions
  - Anti-Money Laundering regulations and FIU directives
- **authorities:**   - Financial Intelligence Authority
  - Reserve Bank of Malawi and sector supervisors
- **requirements:**   - Map obliged entities, CDD, beneficial ownership, PEP screening, record keeping, internal controls and STR reporting.
  - Verify current company beneficial-owner register filing requirements and FIU directives.
  - Apply targeted financial sanctions and sector-specific AML rules.
- **Research status:** `fia-framework-and-ubo-filing-scope-pending-current-primary-text`

### Accounting, audit and records

- **framework:**   - Companies Act, 2013
  - Applicable IFRS/IFRS for SMEs and Institute of Chartered Accountants in Malawi standards
- **requirements:**   - Maintain statutory accounting records, registers and annual financial statements.
  - Confirm audit exemptions/thresholds, filing/publication and record-retention periods by entity type and regulated status.
- **Research status:** `audit-threshold-and-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - Customs and Excise Act
  - Environmental Management Act, 2017
  - Mines and Minerals Act, 2023
  - Investment and Export Promotion Act, 2024
- **requirements:**   - Apply customs classification, valuation, origin and import/export permits.
  - Mining, financial services, telecom, energy, health, fisheries and other regulated sectors require licences and reporting.
  - Environmental assessment and permits apply to prescribed projects; local councils control planning, building and trading permissions.
- **Research status:** `sector-permit-and-local-authority-fee-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - MRA audits, assessments, tax penalties and collection
  - Registrar company filing enforcement
  - NPSA contribution recovery
  - FIA AML enforcement
  - Data Protection Authority enforcement
  - Labour, OSH, environmental and mining inspections
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Use current Tax Administration Act and sector statutes; no penalty values enabled pending article-level validation.
- **Research status:** `current-sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain consolidated Taxation and VAT Acts plus 2026 Finance Act rate and threshold schedules.
- Verify NPSA contribution rates, wage bases and remittance deadlines.
- Confirm Data Protection Act 2024 commencement, authority, regulations and cross-border transfer rules.
- Verify current minimum wage orders, Employment Act amendments and OSH regulations.
- Confirm FIA current AML/CFT rules and company beneficial ownership filing.
- Map district/local council permits, environmental, mining and sector licences.
- Confirm company audit thresholds and record-retention periods.
- The 40% top rate and MAT thresholds need the amended Act confirmation.
- VAT 17.5%, the digital-services reverse charge and the MWK 50 million threshold need MRA confirmation.
- The mobile-money levy and fringe-benefits rules need current guidance.

### Source URLs recorded in the profile

- <https://elibrary.rat.gov.mw/items/6e9b6d2c-5810-4541-93ad-4c581bcf49eb>
- <https://malawi.gov.mw/index.php/resources/publications/acts>
- <https://tradingeconomics.com/malawi/indicators>
- <https://www.ensafrica.com/doing-business/download?termId=37>
- <https://www.justice.gov.mw/resources/laws-and-regulations>
- <https://www.mra.mw/admin/storage/download_files/1774423425_NEW%20TAX%20MEASURES%20UNDER%20AMENDED%20TAXATION%20AND%20VALUE%20ADDED%20TAX%20LAWS%20%20March%202026.pdf>
- <https://www.mra.mw/assets/upload/downloads/ATI_MANUAL.pdf>
- <https://www.mra.mw/assets/upload/downloads/Taxation_Gvt_Notices%2C_2023.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Mali (ML)

**Research batch:** AFRICA-007 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** XOF
**Legal-source languages recorded:** French, Bambara

**Local-jurisdiction scope:**

  - **units:**   - 19 regions and Bamako District; cercles, communes
  - **legalEffect:** National tax, company and labour rules apply with decentralised municipal and regional permissions, local taxes and sectoral licensing. Security conditions and administrative coverage can affect implementation by region.
  - **jurisdictionCaptureRequired:**   - region
  - cercle
  - commune
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local tax and licensing schedules require commune-level confirmation; no regional CIT rates asserted.

### Business registration and formation

- **authorities:**   - Agence pour la Promotion des Investissements (API-Mali)
  - RCCM
  - Direction Générale des Impôts
- **framework:**   - OHADA Uniform Acts
  - Investment Code and national company registration rules
- **requirements:**   - Register legal entity through API-Mali/one-stop shop and RCCM under OHADA.
  - Obtain tax identification and register with DGI; complete employer registration with INPS.
  - Foreign investment incentives and sector approvals depend on current Investment Code and activity.
  - Obtain local and sector-specific permits before operations.
- **Research status:** `ohada-api-mali-registration-framework-identified-current-fees-and-annual-filings-pending`

### Tax obligations

- **authority:** Direction Générale des Impôts du Mali
- **primaryLaw:**   - Code Général des Impôts (CGI) and Livre de Procédures Fiscales, current consolidated edition
  - Annual Finance Laws
  - UEMOA/ECOWAS tax and customs directives
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% CIT aligned with WAEMU directives; minimum tax of 1% of turnover is due even where no profit is recorded. Confirm the 2026 tax code and the actual-earnings/simplified VAT regime (XOF 50,000,000 threshold).
- **vat:**   - **standardRate:** 18
  - **note:** 18% standard VAT; the actual-earnings regime applies above XOF 50,000,000 turnover (Tax Code arts. 70-71), with a simplified regime below. Confirm the current text and filing cadence.
- **obligations:**   - DGI portal hosts the Code Général des Impôts and current tax services; monthly tax declarations are publicly reminded by the 15th of the month, but exact tax-specific deadlines and exceptions must be checked.
  - Maintain accounting under UEMOA/OHADA accounting rules and register for applicable tax obligations.
  - Confirm e-filing, withholding, payroll, VAT, customs and annual return rules from current code and DGI calendar.
  - File the annual CIT return and pay tax, including the 1% turnover minimum; confirm the DGI calendar.
  - Register for VAT, file periodic returns and remit tax; confirm the XOF 50M threshold and filing frequency.
  - Apply withholding tax on dividends (10%) and services/royalties (30% for non-residents without a PE); confirm treaty positions (the France-Mali treaty is terminated).
  - Comply with payroll and social-security contributions; confirm the current CNSS schedules and payment dates.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Institut National de Prévoyance Sociale (INPS)
  - DGI for payroll withholding
- **framework:**   - Social security legislation and INPS contribution schedules
  - Labour Code
- **requirements:**   - Register employers and employees with INPS for applicable social insurance branches.
  - Operate salary tax withholding and payroll declarations with DGI.
  - Verify current employer/employee contribution rates, ceilings, accident insurance and deadlines.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `inps-contribution-rates-and-payroll-deadlines-pending`

### Employment, health and safety

- **framework:**   - Labour Code (Law No. 92-020 of 23 September 1992, as amended)
  - Occupational safety, health and workplace accident regulations
- **requirements:**   - Apply employment contracts, wages, working hours, leave, termination, collective relations and foreign-worker rules.
  - Maintain occupational safety and health, workplace accident reporting and labour inspection controls.
  - Confirm current wage orders and OHS implementing regulations.
- **Research status:** `labour-code-and-current-amendments-need-primary-review`

### Data protection and cyber

- **framework:**   - Personal data protection and cybercrime legislation; current comprehensive statute and regulator status require verification
- **authority:** AMRTP / competent digital regulator; data-protection supervisory designation to verify
- **requirements:**   - Do not assume absence of data protection law. Confirm enacted privacy, telecom, cybercrime and electronic transaction rules and the competent authority.
  - Map registration, data-subject rights, security, breach and international transfer requirements only after primary-source review.
- **Research status:** `primary-data-protection-law-and-authority-identification-pending`

### AML and beneficial ownership

- **framework:**   - WAEMU AML/CFT uniform framework and national transposition; current consolidated law to verify
- **authorities:**   - CENTIF-Mali
  - BCEAO and sector supervisors
- **requirements:**   - Map obliged entities, CDD, UBO, PEP, record retention, internal controls and STR reporting from current national transposition and CENTIF directives.
  - Confirm company UBO disclosure and registry filing rules.
- **Research status:** `national-aml-law-and-beneficial-ownership-scope-pending`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Acts and SYSCOHADA; UEMOA accounting regulations
- **requirements:**   - Maintain statutory books and financial statements under applicable SYSCOHADA/UEMOA rules.
  - Confirm audit thresholds, filing/publication and retention requirements by entity type.
- **Research status:** `ohada-accounting-framework-identified-audit-thresholds-pending`

### Sector, customs and environment

- **framework:**   - UEMOA/ECOWAS customs instruments
  - Mining Code, Petroleum Code, Environmental and Forest laws
- **requirements:**   - Apply ECOWAS/UEMOA customs classification, origin, valuation and import/export controls.
  - Mining, gold, petroleum, telecom, banking, transport, health and other regulated activities require permits and reporting.
  - Environmental assessment, water, forest, land and community approvals are activity and location specific.
- **Research status:** `sector-and-regional-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - DGI tax audits, assessment and recovery
  - INPS contribution collection
  - Labour inspection and employment sanctions
  - CENTIF and sector AML supervision
  - Customs, mining and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty values loaded pending current CGI and sector-law article verification.
- **Research status:** `sanctions-and-appeals-matrix-pending`

### Open verification items

- Extract current CGI and Finance Law amendments, rates, thresholds, deadlines and penalties.
- Verify INPS contribution rates and filing calendar.
- Confirm Labour Code amendments, wage orders and OHS rules.
- Identify current data protection law, regulator and cross-border transfer controls.
- Verify AML transposition, CENTIF instructions and UBO register requirements.
- Map local authority charges and mining/environmental permits.
- Minimum-tax base and the actual-earnings/simplified VAT threshold need primary-text confirmation.
- Non-resident WHT rates and the absence of a France-Mali treaty need confirmation.
- Social-security schedules and the filing calendar need DGI guidance.

### Source URLs recorded in the profile

- <https://apimali.gov.ml/>
- <https://taxesmap.app/jurisdiction/ml/>
- <https://uggcafrica.com/investing-in-mali-ohada/>
- <https://uggcafrica.com/wp-content/uploads/2026/07/UGGC_Africa_Country_Factsheet_Mali_2026_PDF-design.pdf>
- <https://www.dgi.gouv.ml/>
- <https://www.dgi.gouv.ml/CGI/>
- <https://www.ohada.org/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Mauritania (MR)

**Research batch:** AFRICA-007 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** MRU
**Legal-source languages recorded:** Arabic, French

**Local-jurisdiction scope:**

  - **units:**   - 15 regions (wilayas), departments (moughataas) and communes
  - **legalEffect:** National tax, company and labour rules apply. Wilaya/commune authorities administer premises, land, local fees and sector permits; extractive projects have special fiscal and contractual regimes.
  - **jurisdictionCaptureRequired:**   - wilaya
  - moughataa
  - commune
  - businessAddress
  - regulatedActivity
  - concessionArea
  - **subnationalRuleStatus:** No regional corporate tax rate asserted; local charges and mining/fisheries permits need locality-specific validation.

### Business registration and formation

- **authorities:**   - Agence de Promotion des Investissements en Mauritanie (APIM)
  - Guichet Unique
  - Registre du Commerce
  - Direction Générale des Impôts
- **framework:**   - Commercial Code
  - Investment Code Law No. 2012-052 and amendments
  - Company registration and tax registration laws
- **requirements:**   - Register legal entity with commercial registry/one-stop shop and obtain tax identification.
  - Foreign investment and incentive eligibility must be confirmed with APIM and current Investment Code.
  - Register employer with CNSS and obtain sector, municipality and premises approvals.
  - Confirm annual filing and change notification obligations under current company law.
- **Research status:** `apim-and-company-registration-framework-identified-current-forms-and-investment-conditions-pending`

### Tax obligations

- **authority:** Direction Générale des Impôts / Ministry of Finance
- **primaryLaw:**   - Code Général des Impôts and Code des Douanes
  - Annual Finance Laws
  - Mining and petroleum tax/fiscal regimes
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** 25% CIT on net taxable profit, or 2% of taxable revenue where higher (Art. 51 GTC), with a minimum levy of MRU 100,000 under the standard real-profit regime. Confirm the 2026 Finance Law and the taxpayer's regime.
- **vat:**   - **standardRate:** 16
  - **note:** 16% standard VAT; 20% on petroleum products and 18% on telephony, with 0% on exports. The registration threshold is MRU 3,000,000 of turnover (Art. 211), and importers are liable regardless of turnover. Confirm the current text.
- **obligations:**   - Register for tax and comply with income, VAT, withholding, payroll, customs and local taxes by taxpayer and sector.
  - Mining and petroleum tax regimes, production sharing contracts and incentives may alter ordinary tax treatment.
  - Use current DGI filing calendar; no statutory due dates or rates inferred from secondary sources.
  - File the annual CIT return and pay tax, including the minimum levy; confirm the DGI calendar.
  - Register for VAT, file periodic returns and remit tax; confirm the MRU 3M threshold, sector rates and filing frequency.
  - Apply the financial transactions tax (16%) and electronic transactions tax (0.1%) where applicable; confirm the 2026 Finance Law rules.
  - Apply withholding tax on non-resident payments (15% royalties/services; 10% dividends/interest); confirm treaty relief.
  - Comply with payroll and social-security contributions; confirm the current CNSS schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Caisse Nationale de Sécurité Sociale (CNSS)
  - Caisse Nationale d'Assurance Maladie (CNAM)
  - DGI
- **framework:**   - Social security and health insurance legislation
  - Labour Code and payroll tax provisions
- **requirements:**   - Register covered employers and employees with CNSS and applicable health insurance scheme.
  - Apply payroll withholding and employer/employee contributions under current schedules.
  - Verify rates, contribution bases, wage ceilings, expatriate coverage and remittance due dates.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `cnss-cnam-rates-and-deadlines-pending`

### Employment, health and safety

- **framework:**   - Labour Code Law No. 2004-017, as amended
  - Occupational safety, health and social dialogue regulations
- **requirements:**   - Comply with employment contracts, wages, working hours, leave, termination, labour inspection and migrant-worker rules.
  - Apply occupational safety and accident reporting duties; mining and fisheries have additional sector-specific safety requirements.
  - Verify minimum wage orders, collective agreements and amendments.
- **Research status:** `labour-code-and-osh-implementing-regulations-pending`

### Data protection and cyber

- **framework:**   - Law No. 2017-020 on protection of personal data (current amendments and implementation to verify)
  - Cybercrime and electronic communications legislation
- **authority:** Autorité de Protection des Données à caractère Personnel (APD) / competent regulator; current statutory name and mandate to verify
- **requirements:**   - Map controller/processor duties, rights, authorisations, security, retention and cross-border transfers from official law and implementing decrees.
  - Confirm regulator operational status, registration, breach reporting and transfer approval procedures.
- **Research status:** `2017-data-protection-framework-reported-primary-implementation-review-pending`

### AML and beneficial ownership

- **framework:**   - AML/CFT Law No. 2019-017 and amendments; current consolidated text to verify
- **authorities:**   - Cellule de Traitement des Informations Financières (CENTIF)
  - Central Bank of Mauritania and sector supervisors
- **requirements:**   - Map CDD, UBO, PEP screening, records, internal controls and STR duties by obliged-entity type.
  - Verify national beneficial ownership register and company disclosure obligations.
- **Research status:** `aml-law-centif-and-ubo-register-scope-pending`

### Accounting, audit and records

- **framework:**   - OHADA does not apply; national accounting law and applicable IFRS/SME standards require confirmation
- **requirements:**   - Identify the national accounting framework and applicable regional/international standards by legal form and sector.
  - Confirm statutory books, annual accounts, audit thresholds, filing and retention periods from primary law.
- **Research status:** `national-accounting-framework-and-audit-rules-pending`

### Sector, customs and environment

- **framework:**   - Customs Code and Arab Maghreb Union/AfCFTA trade arrangements where implemented
  - Mining Code, Petroleum Code, Fisheries and Environmental laws
- **requirements:**   - Apply customs classification, valuation, origin and import/export authorisations.
  - Mining, oil/gas, fisheries, banking, telecom and transport require sector permits and may impose local content, royalty and environmental obligations.
  - Environmental assessment, coastal, water and land approvals depend on site and project.
- **Research status:** `sectoral-permit-and-concession-fiscal-rules-pending`

### Enforcement and penalties

- **mechanisms:**   - DGI tax assessment, penalties and collection
  - CNSS/CNAM contribution recovery
  - Labour inspection
  - CENTIF and financial-sector AML enforcement
  - Mining, fisheries, customs and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty amounts loaded pending official current statute and article-level validation.
- **Research status:** `sanctions-and-appeal-matrix-pending`

### Open verification items

- Obtain current consolidated CGI, 2026 Finance Law and tax filing calendar.
- Verify VAT and corporate tax rates, thresholds and special sector rules.
- Confirm CNSS/CNAM contribution rates and remittance deadlines.
- Verify Labour Code amendments, minimum wage and OHS rules.
- Confirm Law 2017-020 data protection status and APD powers.
- Verify AML law, CENTIF guidance and UBO register.
- Determine national accounting and audit framework (do not apply OHADA).
- Map local charges and extractive/fisheries environmental permits.
- 2% revenue alternative, minimum levy and the TOF/TTE rates need 2026 Finance Law confirmation.
- VAT sector rates and the MRU 3M threshold need the consolidated GTC.
- Withholding treaty positions and social-security schedules need confirmation.

### Source URLs recorded in the profile

- <https://apim.gov.mr/>
- <https://tradingeconomics.com/mauritania/corporate-tax-rate>
- <https://uggcafrica.com/investing-in-mauritania/>
- <https://www.geofiscalstatus.com/jurisdictions/mauritania.html>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Mauritius (MU)

**Research batch:** AFRICA-007 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** MUR
**Legal-source languages recorded:** English, French, Mauritian Creole

**Local-jurisdiction scope:**

  - **units:**   - 9 districts and 5 municipalities; Rodrigues Regional Assembly
  - **legalEffect:** National tax, company, labour, data and AML law applies. Municipal/district councils and Rodrigues have local planning, trade, health and permit powers; some sector-specific licences apply.
  - **jurisdictionCaptureRequired:**   - district
  - municipality
  - rodrigues
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Municipal and Rodrigues local authority permits/fees require separate local schedules.

### Business registration and formation

- **authorities:**   - Corporate and Business Registration Department (CBRD)
  - Economic Development Board (EDB)
  - Mauritius Revenue Authority (MRA)
- **framework:**   - Companies Act 2001
  - Business Registration Act
  - Economic Development Board Act 2017
- **requirements:**   - Incorporate/register company and business particulars with CBRD; maintain registered office and beneficial ownership information.
  - Register with MRA and obtain business registration card and sector licences as applicable.
  - Foreign investors should confirm EDB investment permits, occupation permits and incentive regime eligibility.
  - Comply with annual returns, financial statements and company secretarial duties.
- **Research status:** `company-registration-and-edb-framework-identified-current-forms-and-annual-filing-schedule-pending`

### Tax obligations

- **authority:** Mauritius Revenue Authority
- **primaryLaw:**   - Income Tax Act 1995
  - Value Added Tax Act 1998
  - Customs Act
  - Finance (Miscellaneous Provisions) Act 2025 and subsequent Finance Acts
- **corporateIncomeTax:**   - **rate:** 15
  - **note:** 15% standard CIT; companies engaged in export of goods are taxed at 3% on the chargeable income attributable to exports. An alternative minimum tax applies from 1 July 2026 to specified sectors (hotels, insurance, financial intermediaries, real estate, telecom). Confirm the taxpayer's regime.
- **vat:**   - **standardRate:** 15
  - **note:** 15% standard VAT; some supplies are zero-rated or exempt. Confirm the current registration threshold, exemptions and filing cadence.
- **obligations:**   - Register for corporate income tax, VAT, PAYE, withholding and other taxes as applicable.
  - Apply current MRA filing/payment deadlines, electronic invoicing or fiscal device rules and record retention.
  - Financial services and global business entities have separate FSC/MRA requirements and substance tests.
  - Annual Finance Acts amend rates, allowances and compliance requirements.
  - File the annual CIT return and pay tax; confirm the MRA calendar and whether the 3% export regime or AMT applies.
  - Register for VAT, file periodic returns and remit tax; confirm the threshold, zero-rating and filing frequency.
  - Apply the alternative minimum tax from 1 July 2026 where the entity is in a specified sector; confirm the computation and transition.
  - Comply with payroll and social-security contributions (SSD/NSRF); confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Mauritius Revenue Authority
  - National Pensions Fund / Contribution Sociale Généralisée (CSG) administration
  - Ministry of Social Integration, Social Security and National Solidarity
- **framework:**   - Social Contribution and Social Benefits Act 2021
  - Workers' Rights Act 2019
  - Income Tax PAYE rules
- **requirements:**   - Register employers and workers for applicable CSG/social contribution and statutory benefit schemes.
  - Operate PAYE withholding and payroll returns with MRA.
  - Confirm current CSG rates, ceilings, exemptions, end-of-year adjustments and remittance deadlines for each worker category.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `current-csg-and-payroll-rates-and-deadlines-pending`

### Employment, health and safety

- **framework:**   - Workers' Rights Act 2019
  - Occupational Safety and Health Act 2005
  - Employment Relations Act 2008
- **requirements:**   - Comply with employment contracts, remuneration, working hours, leave, termination, severance, foreign worker permits and collective relations.
  - Apply workplace risk assessment, accident notification and OHS controls.
  - Verify current wage regulations, sectoral Remuneration Orders and amendments.
- **Research status:** `principal-employment-and-osh-statutes-identified-current-regulations-pending`

### Data protection and cyber

- **framework:**   - Data Protection Act 2017
- **authority:** Data Protection Office / Data Protection Commissioner
- **requirements:**   - Comply with data controller/processor registration, principles, rights, security, DPO, breach and cross-border transfer requirements under Act 2017 and regulations.
  - Assess international transfer safeguards and any sector-specific confidentiality duties.
- **Research status:** `primary-data-protection-law-identified-current-guidance-and-transfer-rules-pending`

### AML and beneficial ownership

- **framework:**   - Financial Intelligence and Anti-Money Laundering Act 2002 (FIAMLA), as amended
  - Companies Act 2001 beneficial ownership provisions
  - Financial Crimes Commission Act 2023
- **authorities:**   - Financial Intelligence Unit
  - Financial Services Commission
  - Bank of Mauritius
- **requirements:**   - Apply CDD, UBO, PEP, sanctions, record retention, internal controls and suspicious transaction reporting for obliged persons.
  - Comply with reporting person registration and current FIAMLA regulations; FSC/BOM add sectoral rules.
  - Confirm Companies Act beneficial owner disclosure and registry access rules.
- **Research status:** `aml-and-company-bo-framework-identified-current-2024-amendments-and-fiu-guidance-pending`

### Accounting, audit and records

- **framework:**   - Companies Act 2001
  - Financial Reporting Act 2004
  - Applicable IFRS/IFRS for SMEs and FSC sector standards
- **requirements:**   - Maintain accounting records, annual financial statements and statutory registers.
  - Audit and financial reporting obligations depend on company type, public interest, global business and regulated status.
  - Confirm annual return, financial statements filing and retention periods.
- **Research status:** `company-audit-and-reporting-thresholds-pending`

### Sector, customs and environment

- **framework:**   - Customs Act and trade agreements
  - Environment Act 2024 and environmental licensing
  - Financial Services Act 2007, Banking Act 2004 and sector laws
- **requirements:**   - Apply customs declarations, tariff classification, origin, valuation and import/export licences.
  - Financial services, banking, insurance, securities, telecom, gaming, tourism, health and construction require sector approvals.
  - Environmental impact assessment, waste, coastal and planning permits are activity/site dependent.
- **Research status:** `sector-and-local-authority-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - MRA audit, assessment, penalties and collection
  - CBRD company filing enforcement
  - Data Protection Commissioner enforcement
  - FIU/FSC/BOM AML and financial sector enforcement
  - Labour and environmental inspections
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Use current Finance Acts and regulator instruments for article-specific penalties and appeals.
- **Research status:** `current-penalty-and-appeal-matrix-pending`

### Open verification items

- Obtain current MRA consolidated Income Tax/VAT Acts and Finance Act 2026 rate schedules.
- Verify CSG contribution rates, wage thresholds and monthly deadlines.
- Confirm Workers' Rights amendments, minimum wage orders and OSH regulations.
- Map Data Protection Act registration, breach and international transfer rules.
- Verify FIAMLA 2024 amendments, FIU reporting person requirements and UBO registry.
- Confirm annual filing, audit and retention rules for each entity category.
- Map municipal/Rodrigues permits and environmental licences.
- AMT scope, computation and the 1 July 2026 commencement need Mauritius Revenue Authority confirmation.
- The 3% export regime and any partial exemptions need confirmation.
- VAT threshold, zero-rating and social-security schedules need current guidance.

### Source URLs recorded in the profile

- <https://companies.govmu.org/>
- <https://dataprotection.govmu.org/Documents/2026/Financial%20Guide%202026.pdf>
- <https://tradingeconomics.com/mauritius/corporate-tax-rate>
- <https://www.deloitte.com/content/dam/assets-shared/docs/services/tax/2026/dttl-tax-mauritiushighlights-2026.pdf>
- <https://www.edbmauritius.org/>
- <https://www.fscmauritius.org/regulatory-framework/legal-framework/our-enabling-laws>
- <https://www.geofiscalstatus.com/jurisdictions/mauritius.html>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Morocco (MA)

**Research batch:** AFRICA-007 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** MAD
**Legal-source languages recorded:** Arabic, Amazigh, French

**Local-jurisdiction scope:**

  - **units:**   - 12 regions; 75 provinces/prefectures; communes
  - **legalEffect:** National company, tax, labour, privacy and AML law applies. Regions and communes administer local taxes, land use, planning, building, public health and local economic permits; special zones have distinct regimes.
  - **jurisdictionCaptureRequired:**   - region
  - provincePrefecture
  - commune
  - businessAddress
  - regulatedActivity
  - specialZone
  - **subnationalRuleStatus:** Local tax, urban planning and business permit requirements must be modelled by commune and zone.

### Business registration and formation

- **authorities:**   - Centres Régionaux d'Investissement (CRI)
  - Office Marocain de la Propriété Industrielle et Commerciale (OMPIC)
  - Direction Générale des Impôts
- **framework:**   - Law No. 17-95 on sociétés anonymes
  - Law No. 5-96 on other commercial companies
  - Investment Charter Law No. 03-22
- **requirements:**   - Register company through CRI/OMPIC and obtain commercial register, tax identification and professional tax registration.
  - Complete social-security registration with CNSS when employing staff and register with tax authorities.
  - Foreign investment and incentives must comply with Investment Charter and sectoral conditions.
  - Obtain commune business, premises and sector licences.
- **Research status:** `cri-ompic-and-company-laws-identified-current-filing-and-investment-incentive-procedures-pending`

### Tax obligations

- **authority:** Direction Générale des Impôts (DGI) and Administration des Douanes et Impôts Indirects
- **primaryLaw:**   - Code Général des Impôts 2026
  - Finance Law No. 50-25 for 2026, promulgated by Dahir No. 1-25-67 of 10 December 2025
  - Tax procedures and customs code
- **corporateIncomeTax:**   - **rate:** 20
  - **note:** 20% CIT on net taxable profit up to MAD 100 million and 35% above that threshold (a threshold effect, not a progressive scale); 40% for credit institutions, Bank Al-Maghrib, CDG and insurance/reinsurance. A 2026-only surtax of 1.5%-5% applies above MAD 1 million. Confirm the 2026 Finance Act.
- **vat:**   - **standardRate:** 20
  - **note:** 20% standard VAT and 10% reduced rate since 1 January 2026; the 2026 Finance Act reform completed the two-rate structure. Confirm the current reduced-rate list and filing cadence.
- **obligations:**   - DGI published the 2026 CGI updated for Finance Law No. 50-25; it covers IS, IR, VAT, registration duties, tax procedures, controls, disputes and sanctions.
  - Use current CGI for corporate tax, VAT, withholding, payroll, solidarity contributions and filing dates.
  - Employers must submit annual salary declarations before 1 March under CGI Article 79; verify current article text and any electronic filing requirements.
  - Customs, transfer pricing, withholding and local business taxes require taxpayer and transaction-specific analysis.
  - File the annual CIT return and pay tax, including the minimum contribution (0.25% of turnover, 0.15% for certain regulated products); confirm the DGI calendar.
  - Register for VAT, file periodic returns and remit tax; confirm the threshold, reduced rates and filing frequency.
  - Apply the 2026 surtax (1.5%-5%) and any sector-specific rates; confirm the computation and year of application.
  - Apply withholding tax on non-resident payments (11.25% dividends; 10% interest/royalties/services); confirm treaty relief.
  - Comply with payroll and social-security contributions; confirm the current AMO/CNSS schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Caisse Nationale de Sécurité Sociale (CNSS)
  - DGI
  - Caisse Marocaine des Retraites and other pension schemes
- **framework:**   - Social Security Code and CNSS regulations
  - Labour Code Law No. 65-99
  - Income Tax Code 2026
- **requirements:**   - Register employers and employees with CNSS and declare wages and statutory contributions.
  - Operate payroll withholding and annual employee salary reporting; CGI Article 79 requires annual salary statement before 1 March.
  - Verify current employer/employee contribution rates, ceilings, family benefits, AMO health coverage, pension and accident branches.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `cnss-and-amo-rates-and-monthly-declaration-calendar-pending`

### Employment, health and safety

- **framework:**   - Labour Code Law No. 65-99
  - Occupational health and safety and workplace accident regulations
- **requirements:**   - Comply with written employment contracts, wages, hours, leave, termination, collective relations, foreign workers and labour inspection.
  - Maintain workplace health and safety, occupational medicine, accident notification and compensation obligations.
  - Verify current minimum wage rates (SMIG/SMAG), sector orders and amendments.
- **Research status:** `labour-code-and-current-wage-orders-and-osh-regulations-pending`

### Data protection and cyber

- **framework:**   - Law No. 09-08 on protection of individuals with regard to personal data
  - Law No. 05-20 on cybersecurity and implementing instruments
- **authority:** Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP)
- **requirements:**   - Comply with CNDP declarations/authorisations, data subject rights, security, processor contracts and transfer abroad approval requirements.
  - Assess Law 05-20 cybersecurity obligations for critical infrastructure and regulated entities.
  - Verify CNDP current forms, cross-border transfer approvals and breach notification requirements.
- **Research status:** `primary-data-and-cyber-laws-identified-current-cndp-procedures-pending`

### AML and beneficial ownership

- **framework:**   - Law No. 43-05 on AML/CFT, as amended
  - Companies law and beneficial ownership registry regulations
- **authorities:**   - Autorité Nationale du Renseignement Financier (ANRF)
  - Bank Al-Maghrib and sector regulators
- **requirements:**   - Map CDD, UBO identification, PEP, sanctions, record retention, internal controls and STR reporting by obliged entity.
  - Confirm current beneficial ownership declaration and update obligations at OMPIC/competent register.
  - Financial sector entities follow Bank Al-Maghrib and other regulator directives.
- **Research status:** `aml-framework-and-anrf-identified-current-ubo-register-and-sector-directives-pending`

### Accounting, audit and records

- **framework:**   - Commercial companies laws
  - General Accounting Code (CGNC) and IFRS where applicable
  - Chartered Accountants Act and sector reporting
- **requirements:**   - Maintain statutory books and annual accounts under CGNC or applicable sector/IFRS rules.
  - Audit requirements depend on legal form, turnover, regulated status and group criteria; confirm statutory thresholds and filing deadlines.
  - Retain tax, accounting, employment and AML records for the prescribed periods.
- **Research status:** `accounting-and-audit-thresholds-and-retention-require-primary-mapping`

### Sector, customs and environment

- **framework:**   - Customs and indirect tax code
  - Law No. 12-03 on environmental impact studies and Law No. 49-17 environmental assessment
  - Sector laws and free-zone rules
- **requirements:**   - Apply customs declarations, tariff classification, valuation, origin and import/export permits.
  - Banking, insurance, telecom, energy, mining, health, tourism, transport and industrial activities require sector approvals.
  - Environmental impact assessment, water, waste, emissions, coastal and land permits depend on activity and location.
- **Research status:** `sector-licence-and-environmental-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - DGI audit, assessment, penalties, late interest, collection and tax litigation
  - CNSS contribution recovery
  - Labour inspection and employment sanctions
  - CNDP and cybersecurity regulator enforcement
  - ANRF and sector AML supervision
  - Customs and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** CGI 2026 contains sanctions and procedures; exact penalty bases and amounts must be linked to each provision and effective date.
- **Research status:** `2026-cgi-article-level-sanctions-and-appeal-matrix-pending`

### Open verification items

- Transcribe all CGI 2026 and Finance Law 50-25 rate, threshold, filing, penalty and commencement changes.
- Verify CNSS/AMO contribution rates, ceilings and due dates.
- Confirm current SMIG/SMAG and labour/OHS regulations.
- Verify CNDP declarations, authorisations, transfer approvals and cyber obligations.
- Confirm ANRF AML rules and beneficial ownership register filing/update requirements.
- Map local commune taxes, permits, free-zone and sector/environmental requirements.
- The 2026-only surtax and the 35%/40% thresholds need DGM confirmation.
- VAT reduced-rate list and the minimum-contribution base need the 2026 Finance Act.
- Withholding treaty positions and social-security schedules need confirmation.

### Source URLs recorded in the profile

- <https://maroc.ma/fr/actualites/la-dgi-publie-ledition-2026-du-code-general-des-impots>
- <https://uggcafrica.com/investing-in-morocco/>
- <https://uggcafrica.com/wp-content/uploads/2026/09/UGGC_Africa_Country_Factsheet_Morocco_2026_PDF-design.pdf>
- <https://www.deloitte.com/content/dam/assets-shared/docs/services/tax/2026/dttl-tax-moroccohighlights-2026.pdf>
- <https://www.finances.gov.ma/>
- <https://www.finances.gov.ma/Publication/dgi/2025/CGI-2026-FR.pdf>
- <https://www.ompic.ma/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Mozambique (MZ)

**Research batch:** AFRICA-008 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** MZN
**Legal-source languages recorded:** Portuguese

**Local-jurisdiction scope:**

  - **units:**   - 10 provinces and Maputo City; districts and municipalities
  - **legalEffect:** National tax, company, labour and data rules apply. Municipalities administer local taxes, licensing, land use and premises permissions; special economic zones and extractive concessions have distinct regimes.
  - **jurisdictionCaptureRequired:**   - province
  - district
  - municipality
  - businessAddress
  - regulatedActivity
  - specialEconomicZone
  - **subnationalRuleStatus:** Municipal taxes and permits vary; national profile must be supplemented with municipal finance and licensing rules.

### Business registration and formation

- **authorities:**   - Conservatória do Registo das Entidades Legais
  - Balcão de Atendimento Único
  - APIEX
  - Autoridade Tributária
- **framework:**   - Commercial Code (Decree-Law No. 1/2022)
  - Investment Law No. 8/2023 and regulations
  - Company registration legislation
- **requirements:**   - Register entity and commercial particulars through legal entities registry/one-stop shop.
  - Obtain NUIT tax identification and register for applicable taxes.
  - Foreign investment must comply with Investment Law, registration and incentive conditions.
  - Register employer and workers with INSS and obtain municipal and sector licences.
- **Research status:** `commercial-code-and-investment-framework-identified-current-registry-process-pending`

### Tax obligations

- **authority:** Autoridade Tributária de Moçambique
- **primaryLaw:**   - IRPC Code and IRPS Code
  - VAT Law No. 22/2022 and amendments
  - Tax Base System Law No. 15/2002, as amended
  - Customs Tariff and annual Finance Laws
- **corporateIncomeTax:**   - **rate:** 32
  - **note:** 32% CIT for domestic and foreign companies; a 10% rate applied to agricultural, livestock, aquaculture and urban-transport activities until 31 December 2025. Entities without a PE/permanent establishment may be taxed at a flat 10% or 20%. Confirm the 2026 Pacote Fiscal.
- **vat:**   - **standardRate:** 16
  - **note:** 16% standard VAT, with a 5% reduced rate for certain health and education services. Confirm the current threshold, exemptions and filing cadence.
- **obligations:**   - Tax Authority publishes current general and customs legislation; VAT Law 22/2022 and Excise Code Law 19/2022 appear in its 2026 legal catalogue.
  - Register for IRPC, IRPS, VAT, withholding, payroll and customs obligations as applicable.
  - Apply national and municipal taxes separately; finance law changes must be effective-dated.
  - Maintain tax invoices, electronic fiscal documents where required and statutory accounts.
  - File the annual CIT return and pay tax; confirm the ATU calendar and any provisional payments.
  - Register for VAT, file periodic returns and remit tax; confirm the threshold, reduced rates and filing frequency.
  - Apply withholding tax on non-resident payments and any sector-specific levies; confirm the rates and treaties.
  - Comply with payroll and social-security contributions (INSS); confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Instituto Nacional de Segurança Social (INSS)
  - Autoridade Tributária
- **framework:**   - Social Protection Law No. 4/2007
  - INSS mandatory social security regulations, including Decree 51/2017 as amended by Decree 56/2024
- **requirements:**   - Register employers and covered employees with INSS and remit statutory contributions.
  - Decree 56/2024 amended the mandatory social security regulation; verify updated contribution bases, reporting and deadlines.
  - Apply payroll income tax withholding and maintain monthly payroll records.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `2024-social-security-amendment-identified-current-rates-and-payment-dates-pending`

### Employment, health and safety

- **framework:**   - Labour Law No. 13/2023 of 25 August 2023
  - Occupational safety and health regulations
- **requirements:**   - Apply new Labour Law 13/2023, not only legacy Law 23/2007, to contracts, hours, leave, termination, foreign workers and collective relations.
  - INSS legislation index lists Decree 52/2026 of 3 September 2026 regulating domestic work; assess scope and commencement.
  - Maintain workplace safety, medical surveillance, accident reporting and sector-specific OHS.
- **Research status:** `2023-labour-law-and-2026-domestic-work-regulation-identified-full-article-and-sanction-mapping-pending`

### Data protection and cyber

- **framework:**   - Electronic Transactions Law No. 3/2017 and cybercrime provisions; comprehensive data protection statute status to verify
- **authority:** Instituto Nacional de Tecnologias de Informação e Comunicação (INTIC) / communications regulator; personal data authority status to confirm
- **requirements:**   - Do not assume a comprehensive personal data protection statute without official confirmation.
  - Map electronic transactions, cybercrime, telecom confidentiality, cross-border data and sector privacy obligations from current laws and regulations.
- **Research status:** `comprehensive-data-protection-law-and-regulator-identification-pending`

### AML and beneficial ownership

- **framework:**   - AML/CFT Law No. 14/2023 and implementing regulations; current amendments to verify
  - Company beneficial ownership and commercial registry rules
- **authorities:**   - Gabinete de Informação Financeira de Moçambique (GIFiM)
  - Banco de Moçambique and sector regulators
- **requirements:**   - Map obliged entities, CDD, UBO, PEP, sanctions, records, internal controls and suspicious transaction reporting under current AML law.
  - Confirm beneficial ownership filing and update requirements at legal entities registry.
- **Research status:** `2023-aml-framework-implementation-and-ubo-register-pending`

### Accounting, audit and records

- **framework:**   - Commercial Code Decree-Law 1/2022
  - National accounting system (SNC) and applicable IFRS/SME standards
- **requirements:**   - Maintain statutory accounting books and annual financial statements under applicable SNC framework.
  - Confirm audit thresholds, statutory auditor requirements, filing/publication and record retention by entity type.
- **Research status:** `accounting-and-audit-rules-require-primary-mapping`

### Sector, customs and environment

- **framework:**   - Customs Code and tariff laws
  - Environment Law No. 20/1997 and impact assessment regulations
  - Mining, petroleum, banking, telecom and special economic zone laws
- **requirements:**   - Apply customs classification, valuation, origin and import/export permit rules.
  - Mining, oil/gas, ports, banking, insurance, telecom and other regulated sectors require licences and reporting.
  - Environmental impact assessment, land, water, resettlement and local content obligations depend on project and location.
- **Research status:** `sectoral-permit-and-environmental-schedules-pending`

### Enforcement and penalties

- **mechanisms:**   - Tax authority audit, assessment, penalties and collection
  - INSS contribution recovery
  - Labour inspection
  - GIFiM AML enforcement
  - Customs and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty values enabled until current 2026 amendments and statutory articles are reconciled.
- **Research status:** `article-level-sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain current Pacote Fiscal 2026 and consolidated IRPC/IRPS/VAT codes.
- Verify VAT rate, registration thresholds, exemptions and filing calendar.
- Confirm INSS Decree 56/2024 contribution changes and employer/employee rates.
- Extract Labour Law 13/2023 and Decree 52/2026 obligations and penalties.
- Confirm comprehensive data protection law and competent authority status.
- Verify AML Law 14/2023 implementing regulations and UBO filing rules.
- Map municipal taxes, special-zone incentives, environmental and extractive permits.
- The 10% agricultural/transport rate and its 31 December 2025 sunset need confirmation.
- Non-resident 10%/20% flat rates and the VAT reduced-rate list need confirmation.
- INSS contributions and the filing calendar need ATU guidance.

### Source URLs recorded in the profile

- <https://taxsummaries.pwc.com/mozambique>
- <https://tradingeconomics.com/mozambique/corporate-tax-rate>
- <https://www.at.gov.mz/legislacao>
- <https://www.at.gov.mz/legislacao/aduaneira>
- <https://www.inss.gov.mz/legislacao/>
- <https://www.rsm.global/mozambique/sites/default/files/media/documents/Mozambique%20Tax%20Pocket%20Guide%202026.EN%20_0.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Namibia (NA)

**Research batch:** AFRICA-008 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** NAD
**Legal-source languages recorded:** English

**Local-jurisdiction scope:**

  - **units:**   - 14 regions; local authorities, municipalities and town councils
  - **legalEffect:** National tax, company and labour laws apply. Local authorities impose property rates, service charges, trading and planning permits; land and municipal requirements vary by locality.
  - **jurisdictionCaptureRequired:**   - region
  - localAuthority
  - municipality
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local authority fees, rates and trading permits require locality-specific schedules.

### Business registration and formation

- **authorities:**   - Business and Intellectual Property Authority (BIPA)
  - Namibia Investment Promotion and Development Board
  - Namibia Revenue Agency (NamRA)
- **framework:**   - Companies Act 2004 (Act No. 28 of 2004)
  - Close Corporations Act 1988
  - Investment Promotion Act and regulations
- **requirements:**   - Register company or close corporation with BIPA and maintain statutory registers and annual returns.
  - Obtain NamRA tax registration and register applicable tax obligations.
  - Foreign investors should confirm investment and sector licensing rules and any restrictions.
  - Register employees with Social Security Commission and obtain local authority permits.
- **Research status:** `bipa-company-law-and-tax-registration-framework-identified-current-filing-details-pending`

### Tax obligations

- **authority:** Namibia Revenue Agency (NamRA)
- **primaryLaw:**   - Income Tax Act 1981 (Act No. 24 of 1981)
  - Value Added Tax Act 2000 (Act No. 10 of 2000)
  - Transfer Duty Act and Stamp Duties Act
  - Customs and Excise legislation
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% CIT (financial years commencing on or after 1 January 2025); a proposed 28% from 2026/27 was not enacted at the time of the 2026 rate card, so 30% applies. Sector rates: 55% diamond mining, 37.5% other mining, 35% petroleum, 12% long-term insurance. Confirm the 2026/27 finance act.
- **vat:**   - **standardRate:** 15
  - **note:** 15% standard VAT; direct exports are zero-rated and certain supplies are exempt. The registration threshold is N$1,000,000 turnover. Confirm the current threshold and filing cadence.
- **obligations:**   - NamRA official legislation page lists Income Tax Act 1981, VAT Act 2000, Transfer Duty, Stamp Duties and Petroleum Taxation Acts.
  - Register for income tax, VAT, PAYE, withholding, customs and applicable levies.
  - Confirm provisional tax, annual returns, VAT periods, electronic filing and tax clearance certificate requirements.
  - File the annual CIT return and pay tax; confirm the SARS Namibia calendar and any provisional payments.
  - Register for VAT, file periodic returns and remit tax; confirm the N$1M threshold and filing frequency.
  - Apply the 10% dividend tax (from 1 January 2026) and any other withholding taxes; confirm treaty relief.
  - Comply with payroll and social-security contributions (including the Employees' Compensation Fund); confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Social Security Commission (SSC)
  - NamRA for PAYE
- **framework:**   - Social Security Act 1994
  - Employees Compensation Act 1941
  - Income Tax Act PAYE rules
- **requirements:**   - Register employers and eligible employees with SSC and pay statutory maternity, sick leave and death benefit contributions as applicable.
  - Register with Employees Compensation Fund and comply with accident reporting and assessments.
  - Operate PAYE and payroll declarations with NamRA; verify rates, ceilings and due dates.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `ssc-and-ecf-contribution-schedules-and-payroll-calendar-pending`

### Employment, health and safety

- **framework:**   - Labour Act 2007 (Act No. 11 of 2007)
  - Affirmative Action (Employment) Act 1998
  - Employees Compensation Act and occupational safety regulations
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, collective bargaining, affirmative action and foreign worker permits.
  - Apply workplace health and safety and report occupational injuries under applicable laws.
  - Verify current minimum wage orders and sectoral regulations.
- **Research status:** `labour-and-osh-framework-identified-current-wage-orders-and-regulations-pending`

### Data protection and cyber

- **framework:**   - Electronic Transactions Act and cybercrime legislation; comprehensive Data Protection Bill/status requires verification
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Do not treat proposed bills as enacted law. Verify current Gazette and commencement of any Data Protection Act before creating registration or breach deadlines.
  - Assess confidentiality, telecom, financial secrecy, cybercrime and cross-border transfer requirements under enacted law.
- **Research status:** `enacted-data-protection-statute-and-authority-requires-primary-verification`

### AML and beneficial ownership

- **framework:**   - Financial Intelligence Act 2012, as amended
  - Financial Intelligence Regulations and targeted financial sanctions instruments
  - Companies Act beneficial ownership provisions
- **authorities:**   - Financial Intelligence Centre (FIC)
  - Bank of Namibia and sector supervisors
- **requirements:**   - Map accountable institutions, CDD, beneficial ownership, PEP, record retention, internal controls and suspicious transaction reporting.
  - Confirm current beneficial ownership declarations to BIPA and FIU directives.
- **Research status:** `fia-and-company-bo-framework-identified-current-ubo-filing-scope-pending`

### Accounting, audit and records

- **framework:**   - Companies Act 2004
  - Namibian Companies Regulations and applicable IFRS/IFRS for SMEs
- **requirements:**   - Maintain statutory books and annual financial statements; company form and public interest determine audit requirements.
  - Confirm annual return, financial statement filing, auditor eligibility, thresholds and record retention.
- **Research status:** `audit-thresholds-and-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - SACU Customs Union and national customs law
  - Environmental Management Act 2007
  - Sector laws for mining, fisheries, petroleum, financial services and telecom
- **requirements:**   - Apply SACU tariff, origin, customs valuation and import/export controls.
  - Mining, fisheries, petroleum, banking, insurance, telecom and tourism require sector licences.
  - Environmental clearance certificates and impact assessments apply to listed activities; local authority planning/building permits vary.
- **Research status:** `sectoral-and-local-authority-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - NamRA tax audit, assessment, penalties and collection
  - BIPA company filing enforcement
  - SSC and ECF contribution recovery
  - FIC and sector AML supervision
  - Labour inspection and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty values loaded until current statute and amendment schedule are verified.
- **Research status:** `sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain current consolidated Income Tax and VAT Acts, rate schedules and NamRA tax calendar.
- Verify SSC and ECF contributions, ceilings and payment dates.
- Confirm current minimum wage orders and OHS regulations.
- Establish enacted data protection law status and regulator; distinguish bills from Acts.
- Verify beneficial ownership filing rules and FIC directives.
- Map local authority permits, property rates, environmental clearances and sector licences.
- The proposed 28% CIT and the 2026/27 enactment status need confirmation.
- Sector rates (diamond/mining/petroleum/insurance) and the 10% dividend tax need confirmation.
- VAT threshold, filing cadence and social-security schedules need current guidance.

### Source URLs recorded in the profile

- <https://www.bipa.na/>
- <https://www.itas.namra.org.na/legislations>
- <https://www.lloydsbanktrade.com/en/market-potential/namibia/taxes>
- <https://www.pwc.com/na/en/assets/pdf/namibia-tax-reference-and-rate-card-2026-september.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Niger (NE)

**Research batch:** AFRICA-008 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** XOF
**Legal-source languages recorded:** French

**Local-jurisdiction scope:**

  - **units:**   - 7 regions and Niamey capital district; departments and communes
  - **legalEffect:** National OHADA company and tax rules apply with municipal licensing, land and local charges. Security and territorial administration conditions can affect enforcement and regional permits.
  - **jurisdictionCaptureRequired:**   - region
  - department
  - commune
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local commune fees and sector permits need site-specific verification.

### Business registration and formation

- **authorities:**   - Agence Nigérienne pour la Promotion des Investissements Privés et des Projets Stratégiques (ANPIPS)
  - RCCM
  - Direction Générale des Impôts
- **framework:**   - OHADA Uniform Acts
  - Investment Code and national business registration laws
- **requirements:**   - Register entity and constitutive documents through one-stop shop/RCCM under OHADA.
  - Obtain tax identification and register with DGI; complete CNSS employer registration.
  - Foreign investment incentives and strategic-sector permits require ANPIPS and ministry approvals.
  - Obtain municipal and activity-specific licences.
- **Research status:** `ohada-and-investment-registration-framework-identified-current-workflow-pending`

### Tax obligations

- **authority:** Direction Générale des Impôts
- **primaryLaw:**   - Code Général des Impôts and Livre des Procédures Fiscales
  - Annual Finance Laws
  - UEMOA and ECOWAS tax/customs directives
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% ISB on business profits; a 26% reduced rate applies from 1 January 2026 to manufacturing, approved audiovisual/newspaper companies, and enterprises exclusively in education or healthcare. Minimum tax: 0.75% of turnover for industrial companies, 1.75% for other activities, and 3%/5% of gross margin (8% for hydrocarbon marketers). Confirm the 2026 code.
- **vat:**   - **standardRate:** 19
  - **note:** 19% standard VAT (higher than the 18% of most WAEMU states); 10% on local land transport and hotels, and 5% on certain imports (sugar, cooking oil, animal feed, processed milk, flour, computer equipment). Exemptions include pharmaceuticals, ordinary rice and certain flours. Confirm the current text.
- **obligations:**   - Register for income tax, VAT, withholding, payroll and customs duties according to taxpayer status.
  - Use current DGI tax calendar; no deadlines inferred from neighbouring UEMOA states.
  - Maintain SYSCOHADA records and compliant invoices; confirm electronic filing and e-invoicing.
  - File the annual CIT return and pay tax, including the applicable IMF; confirm the DGI calendar and the 2026 reduced-rate eligibility.
  - Register for VAT, file periodic returns and remit tax; confirm the threshold, reduced rates and filing frequency.
  - Apply withholding tax on non-resident payments and specified domestic payments; confirm the rates (no bilateral treaty relief beyond WAEMU).
  - Comply with CNSS employer/employee contributions, the ANPE unemployment contribution and the 3% apprenticeship tax; confirm the schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Caisse Nationale de Sécurité Sociale (CNSS)
  - DGI
- **framework:**   - Social security legislation and CNSS schedules
  - Labour Code
- **requirements:**   - Register employers and employees with CNSS and remit employer/employee contributions.
  - Operate payroll withholding and tax reporting with DGI.
  - Verify rates, contribution ceilings, branches, expatriate treatment and due dates.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `cnss-rates-and-payroll-calendar-pending`

### Employment, health and safety

- **framework:**   - Labour Code Law No. 2012-45 of 25 September 2012, as amended
  - Occupational health and safety and work injury legislation
- **requirements:**   - Apply written employment terms, wages, hours, leave, termination, labour disputes and foreign worker rules.
  - Maintain workplace safety, accident reporting and labour inspection controls.
  - Verify minimum wage and sectoral decrees.
- **Research status:** `labour-code-and-current-osh-regulations-pending`

### Data protection and cyber

- **framework:**   - Law No. 2017-28 on protection of personal data (reported; amendments and implementation to verify)
  - Cybercrime and electronic communications laws
- **authority:** Haute Autorité de Protection des Données à caractère Personnel (HAPDP)
- **requirements:**   - Map controller registration, rights, security, breach, international transfer and regulator powers from current law and decrees.
  - Confirm HAPDP current guidance, forms, fees and cross-border transfer rules.
- **Research status:** `2017-data-protection-law-reported-primary-text-and-decree-review-pending`

### AML and beneficial ownership

- **framework:**   - UEMOA AML/CFT uniform law and national transposition; current version to verify
- **authorities:**   - CENTIF-Niger
  - BCEAO and sector regulators
- **requirements:**   - Map CDD, UBO, PEP, record retention, internal controls and STR reporting by obliged entity.
  - Confirm company UBO registry filing and current national AML transposition.
- **Research status:** `national-aml-law-and-ubo-register-scope-pending`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Acts and SYSCOHADA
- **requirements:**   - Maintain statutory books and annual accounts under SYSCOHADA.
  - Confirm audit thresholds, filing/publication and retention under current OHADA acts.
- **Research status:** `ohada-audit-and-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - UEMOA/ECOWAS customs rules
  - Mining Code, Petroleum Code, Environment and water laws
- **requirements:**   - Apply regional customs tariff, origin, valuation and import/export permits.
  - Mining, uranium, oil, telecom, banking, construction and other regulated activities require licences and environmental approvals.
  - Environmental assessment, land and community obligations depend on project location.
- **Research status:** `sector-and-environmental-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - DGI tax audits and collection
  - CNSS contribution recovery
  - Labour inspection
  - HAPDP and CENTIF enforcement
  - Customs, mining and environmental regulator enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Article-level sanctions and appeals require current official texts; no penalty values enabled.
- **Research status:** `sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain current CGI and 2026 Finance Law with tax rates, thresholds and deadlines.
- Verify CNSS rates, ceilings and remittance dates.
- Confirm Labour Code amendments, minimum wage and OHS rules.
- Verify Law 2017-28, HAPDP authority and implementing decrees.
- Confirm UEMOA AML transposition, CENTIF directives and UBO registry.
- Map local commune charges, mining/uranium permits and environmental approvals.
- The 26% reduced-rate categories and IMF bases/ceilings need the 2026 GTC confirmation.
- VAT 19% vs 18% WAEMU practice and the reduced-rate list need confirmation.
- CNSS/ANPE/apprenticeship contributions and the filing calendar need DGI guidance.

### Source URLs recorded in the profile

- <https://impots.gouv.ne/>
- <https://uggcafrica.com/investing-in-niger-ohada/>
- <https://www.ensafrica.com/doing-business/download?termId=43>
- <https://www.healyconsultants.com/niger-company-registration/accounting-and-legal/>
- <https://www.ohada.org/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Nigeria (NG)

**Research batch:** AFRICA-008 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** NGN
**Legal-source languages recorded:** English, Hausa, Yoruba, Igbo

**Local-jurisdiction scope:**

  - **units:**   - 36 states and Federal Capital Territory; 774 local government areas
  - **legalEffect:** Federal tax acts operate alongside state personal income tax, state internal revenue service rules and local government levies. Company, labour, data and AML laws are principally federal; state permits and taxes vary.
  - **jurisdictionCaptureRequired:**   - state
  - FCT
  - localGovernmentArea
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** State and LGA tax/permit schedules are mandatory. Tax administration and relevant authority allocations must be mapped under Tax Administration Act 2025.

### Business registration and formation

- **authorities:**   - Corporate Affairs Commission (CAC)
  - Nigeria Investment Promotion Commission (NIPC)
  - Nigeria Revenue Service (NRS) and state tax authorities
- **framework:**   - Companies and Allied Matters Act 2020
  - Nigeria Tax Acts 2025
  - NIPC Act and sector statutes
- **requirements:**   - Register company and beneficial ownership particulars with CAC under CAMA 2020.
  - Obtain tax identification and register with NRS or relevant state tax authority as allocated by Tax Administration Act 2025.
  - Foreign investors must assess NIPC registration, sector licences, minimum capital and expatriate quota/work permits.
  - Obtain state/LGA premises and operating permits.
- **Research status:** `cama-cac-and-new-tax-act-framework-identified-state-and-sector-workflow-pending`

### Tax obligations

- **authority:** Nigeria Revenue Service (NRS), State Internal Revenue Services and Joint Revenue Board
- **primaryLaw:**   - Nigeria Tax Act 2025 (Act No. 7)
  - Nigeria Tax Administration Act 2025 (Act No. 5)
  - Nigeria Revenue Service (Establishment) Act 2025
  - Joint Revenue Board (Establishment) Act 2025
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% CIT for large/medium companies (turnover > NGN 100 million); small companies (turnover <= NGN 100 million and assets <= NGN 250 million) are at 0%. The NTA 2025 provides for a phased reduction to 25% by 2027. A 15% minimum effective tax rate applies to MNE groups (global turnover >= EUR 750m or local >= NGN 50bn). Confirm the 2026 Finance Act and the small-company definition.
- **vat:**   - **standardRate:** 7.5
  - **note:** 7.5% standard VAT (0% on listed essentials/exports). One 2026 reform summary proposes a phased increase to 10% in 2026, 12.5% in 2027 and 15% in 2030; the NIPC/Chambers figures remain 7.5%. Confirm the enacted rate before calculation.
- **obligations:**   - Federal Government transition guidelines dated 18 June 2026 state the 2025 Tax Acts apply from their respective commencement dates, including Nigeria Tax Act from 1 January 2026.
  - Pre-2026 liabilities and returns for accounting periods ending before 1 January 2026 remain under repealed laws; returns due from 1 January 2026 onward are administered under the new framework.
  - Tax Administration Act allocates federal and state tax authority functions and requires taxable persons to register and obtain Tax ID.
  - Map NRS, state and LGA responsibilities, filing periods, e-invoicing, withholding and tax incentive transition rules.
  - File the annual CIT return and pay tax; confirm the FIRS/NRS calendar, the small-company threshold and any 2027 phase-down.
  - Register for VAT, file periodic returns and remit tax; confirm the threshold, zero-rating and filing frequency.
  - Apply withholding tax (2% on goods, 10% on dividends, 7.5% under treaty) and the 4% development levy where applicable; confirm the NTA 2025 rules.
  - Comply with PAYE and pension/NSITF contributions; confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, e-invoices and transfer-pricing documentation; comply with the unified Tax ID/NIN framework.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - National Pension Commission (PenCom)
  - Nigeria Social Insurance Trust Fund (NSITF)
  - NRS and State Internal Revenue Services
- **framework:**   - Pension Reform Act 2014
  - Employees' Compensation Act 2010
  - Nigeria Tax Act 2025 PAYE provisions
- **requirements:**   - Register eligible employers and employees with pension administrators and remit statutory pension contributions.
  - Register with NSITF and comply with employee compensation contributions and accident reporting.
  - Apply PAYE under the new Nigeria Tax Act and state administration allocation; verify current rates, due dates and employee categories.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `pension-and-nsitf-rates-and-state-paye-calendar-pending`

### Employment, health and safety

- **framework:**   - Labour Act, Cap L1 LFN 2004
  - Factories Act
  - Employees' Compensation Act 2010
  - National Industrial Court and sector regulations
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, industrial relations and foreign-worker permits.
  - Apply workplace safety, factory registration, accident reporting and compensation rules.
  - Confirm current national minimum wage and state/sector rules.
- **Research status:** `labour-and-osh-framework-identified-current-minimum-wage-and-regulations-pending`

### Data protection and cyber

- **framework:**   - Nigeria Data Protection Act 2023
  - Cybercrimes (Prohibition, Prevention, etc.) Act 2015 as amended
- **authority:** Nigeria Data Protection Commission (NDPC)
- **requirements:**   - Register data controllers/processors of major importance where required and comply with lawful processing, data-subject rights, security, DPO and DPIA duties.
  - Apply breach notification and cross-border transfer rules under NDPA and NDPC regulations/guidance.
  - Assess cybersecurity obligations separately.
- **Research status:** `primary-data-protection-statute-identified-current-ndpc-registration-and-sector-guidance-pending`

### AML and beneficial ownership

- **framework:**   - Money Laundering (Prevention and Prohibition) Act 2022
  - Terrorism (Prevention and Prohibition) Act 2022
  - CAMA 2020 beneficial ownership provisions
- **authorities:**   - Nigerian Financial Intelligence Unit (NFIU)
  - Special Control Unit Against Money Laundering (SCUML)
  - Central Bank and sector regulators
- **requirements:**   - Map CDD, UBO, PEP, sanctions, records, internal controls and STR reporting for financial institutions and DNFBPs.
  - Companies must disclose persons with significant control under CAMA and CAC beneficial ownership regulations.
  - Verify 2025/2026 AML regulations, sector thresholds and reporting channels.
- **Research status:** `2022-aml-and-cama-bo-framework-identified-current-rules-and-sector-directives-pending`

### Accounting, audit and records

- **framework:**   - CAMA 2020
  - Financial Reporting Council of Nigeria Act
  - IFRS/IFRS for SMEs and sector reporting rules
- **requirements:**   - Maintain accounting records and annual financial statements under applicable reporting standards.
  - Audit exemptions and thresholds depend on small company classification, public interest, sector and group status.
  - File annual returns and financial statements with CAC as required.
- **Research status:** `cama-audit-threshold-and-record-retention-mapping-pending`

### Sector, customs and environment

- **framework:**   - Nigeria Customs Service Act 2023 and Nigeria Tax Acts 2025
  - Environmental Impact Assessment Act
  - Petroleum Industry Act 2021, mining, telecom, banking, insurance and sector laws
- **requirements:**   - Apply customs import/export classification, valuation, origin, excise and levies under current federal law.
  - Oil/gas, mining, financial services, telecom, health, construction and other regulated activities require licences.
  - Environmental impact assessment, waste, emissions and state/LGA land use permits apply by project.
- **Research status:** `sector-and-subnational-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - NRS and state tax audits, assessments, penalties, objection and appeal
  - CAC filing and beneficial ownership enforcement
  - NDPC privacy enforcement
  - NFIU/SCUML AML supervision
  - PenCom/NSITF and labour enforcement
  - Customs and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Transition from repealed tax laws to 2025 Acts requires effective-date-specific penalty logic; no general penalty values enabled.
- **Research status:** `2025-tax-act-transition-aware-sanctions-and-appeal-matrix-pending`

### Open verification items

- Extract full Nigeria Tax Act rates, thresholds, exemptions and transitional provisions.
- Map Tax Administration Act allocation among NRS, states and LGAs and all state tax calendars.
- Verify NRS e-invoicing, PAYE, withholding and new tax filing deadlines.
- Confirm pension, NSITF and minimum wage obligations.
- Verify NDPA 2023 registration categories, breach deadlines and cross-border transfer rules.
- Map AML 2022 regulations, SCUML and NFIU reporting requirements, CAC PSC filings.
- Build state-by-state and LGA permits, sector licences and environmental approvals.
- The 7.5% vs phased 10% VAT rate and the 2026/2027 CIT phase-down need the enacted NTA 2025/Finance Act confirmation.
- Small-company thresholds, the 15% ETR and the 4% development levy need confirmation.
- WHT rates, pension/NSITF contributions and the unified Tax ID rules need current guidance.

### Source URLs recorded in the profile

- <https://chambers.com/practice-guides/guides/corporate-tax-2026/nigeria/law-and-practice>
- <https://fmino.gov.ng/federal-government-issues-transition-guidelines-for-tax-acts-2025/>
- <https://nidcom.gov.ng/wp-content/uploads/2026/01/NGEX_Diaspora_Guide_Nigeria_Tax_Reforms_2026_compressed.pdf>
- <https://nipc.gov.ng/assets/publications/nigeria-investment-incentives-and-&-statutory-reliefs-2026/nigeria-investment-incentives-and-&-statutory-reliefs-2026.pdf>
- <https://www.cac.gov.ng/>
- <https://www.nipc.gov.ng/wp-content/uploads/2025/08/Nigeria-Tax-Act-2025-Gazette.pdf>
- <https://www.nrs.gov.ng/tax-laws/nrs-act>
- <https://www.nrs.gov.ng/uploads/NIGERIA_TAX_ADMINISTRATION_ACT_2025_8c945071a7.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Rwanda (RW)

**Research batch:** AFRICA-008 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** RWF
**Legal-source languages recorded:** Kinyarwanda, English, French, Swahili

**Local-jurisdiction scope:**

  - **units:**   - 4 provinces and City of Kigali; 30 districts, sectors and cells
  - **legalEffect:** National tax, company, labour and privacy rules apply. Districts collect local taxes/fees and administer trading permits, property tax and local licensing; local government revenue laws apply.
  - **jurisdictionCaptureRequired:**   - province
  - district
  - sector
  - cell
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** District-level taxes and permits must be captured; national tax calendar does not cover all local obligations.

### Business registration and formation

- **authorities:**   - Rwanda Development Board (RDB) / Office of Registrar General
  - Rwanda Revenue Authority
  - Rwanda Social Security Board
- **framework:**   - Companies Law No. 007/2021
  - Investment Promotion and Facilitation Law No. 006/2021
- **requirements:**   - Register company with ORG through RDB online portal; registration triggers tax registration workflow.
  - RRA states taxable business activity must be registered within seven days from start of activity; verify interaction with company registration.
  - Register employer and employees with RSSB and obtain district and sector permits.
  - Foreign investors should review investment incentives, work permits and sector approvals.
- **Research status:** `rdb-registration-and-rra-tax-registration-rules-identified-current-company-law-filing-pending`

### Tax obligations

- **authority:** Rwanda Revenue Authority (RRA) and district authorities
- **primaryLaw:**   - Law No. 027/2022 establishing taxes on income, as amended by Law No. 014/2025
  - VAT Law No. 049/2023, as amended by Law No. 009/2025
  - Tax Procedures Law No. 020/2023
  - Decentralised Entities Revenue Law No. 048/2023
  - 2025/2026 ministerial orders and tax directives
- **corporateIncomeTax:**   - **rate:** 28
  - **note:** 28% CIT per PwC/Rwanda Revenue Authority (2026); some sources still report 30%. Confirm the current RRA rate card and any 2026 finance-law changes before calculation.
- **vat:**   - **standardRate:** 18
  - **note:** 18% standard VAT; confirm the registration threshold, exemptions and filing cadence.
- **obligations:**   - RRA lists current income-tax laws and amendments, VAT Law 049/2023 amended by Law 009/2025 and Tax Procedures Law 020/2023.
  - RRA VAT guidance reports standard 18% and zero-rated supplies; exemptions and special regimes require current law review.
  - RRA administers local taxes and fees on behalf of districts, including property tax, trading licence, rental income tax and property transfer tax.
  - Map 2026 electronic invoicing, transfer pricing and other ministerial orders by effective date.
  - File the annual CIT return within three months of the fiscal year-end and pay tax; confirm the RRA calendar.
  - Register for VAT, file periodic returns and remit tax; confirm the threshold and filing frequency.
  - Apply withholding tax on non-resident and specified domestic payments; confirm rates and treaty relief.
  - Comply with RSSB employer/employee contributions and payroll withholding; confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Rwanda Social Security Board (RSSB)
  - RRA
- **framework:**   - Social Security Law and RSSB contribution regulations
  - Income Tax Law PAYE
  - Maternity Leave Benefits Scheme
- **requirements:**   - Register employers and employees with RSSB and pay pension, medical, maternity and other applicable contributions.
  - Operate PAYE and payroll withholding; RRA lists employment tax and RSSB mandatory contributions.
  - Verify 2026 contribution rates, ceilings, employer/employee split, due dates and exemptions from RSSB notices.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `rssb-contribution-rates-and-payroll-calendar-pending`

### Employment, health and safety

- **framework:**   - Labour Law No. 66/2018 regulating labour in Rwanda, as amended
  - Occupational safety and health regulations
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, worker representation and foreign worker rules.
  - Apply workplace risk controls, accident reporting, labour inspection and OHS rules.
  - Verify current minimum wage status, sector rules and labour law amendments.
- **Research status:** `labour-law-and-osh-regulations-pending`

### Data protection and cyber

- **framework:**   - Law No. 058/2021 relating to protection of personal data and privacy
  - Cybersecurity and ICT laws
- **authority:** National Cyber Security Authority (NCSA) / Data Protection and Privacy Office
- **requirements:**   - Register controllers/processors as required and comply with data subject rights, lawful processing, security, DPO, breach reporting and cross-border transfer requirements.
  - Confirm current registration deadlines, enforcement and transfer approvals from regulator guidance.
- **Research status:** `2021-data-protection-law-identified-current-registration-and-regulator-guidance-pending`

### AML and beneficial ownership

- **framework:**   - AML/CFT Law No. 028/2023 and amendments
  - Companies Law and beneficial ownership requirements
- **authorities:**   - Financial Intelligence Centre (FIC)
  - National Bank of Rwanda and sector supervisors
- **requirements:**   - Map obliged entities, CDD, UBO, PEP, sanctions, record retention and STR reporting under current FIC guidance.
  - Verify company UBO registry filing and update duties.
- **Research status:** `aml-law-and-fic-directives-and-ubo-register-scope-pending`

### Accounting, audit and records

- **framework:**   - Companies Law No. 007/2021
  - Accounting and auditing laws; ICPAR and applicable IFRS standards
- **requirements:**   - Maintain statutory books and financial statements; comply with RRA financial statement submission for tax.
  - Audit requirements depend on company type, public interest, size and sector; verify thresholds and retention.
- **Research status:** `company-audit-and-record-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - East African Community Customs Management Act and EAC Common External Tariff
  - Environment Law No. 48/2018 and EIA regulations
  - Investment Law and sector statutes
- **requirements:**   - Apply EAC customs classification, valuation, origin and import/export permits.
  - RRA administers district taxes and fees; district trading licence and property tax are location-dependent.
  - Mining, banking, insurance, telecom, health, tourism, energy and transport require sector licences and environmental approvals.
- **Research status:** `district-and-sector-licence-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - RRA tax audit, assessment, penalties, collection and appeals
  - RSSB contribution recovery
  - Labour inspection
  - Data protection regulator enforcement
  - FIC AML enforcement
  - District and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Tax and administrative penalties must be linked to current amended laws and 2026 orders; no generic amount enabled.
- **Research status:** `current-tax-and-regulatory-sanctions-matrix-pending`

### Open verification items

- Transcribe 2025 income/VAT amendments and all 2026 ministerial orders including e-invoicing and transfer pricing.
- Verify RSSB pension, medical and maternity contributions and due dates.
- Confirm Labour Law amendments, minimum wage and OHS regulations.
- Verify data protection registration, breach and cross-border transfer guidance.
- Confirm AML law and FIC beneficial ownership reporting.
- Map district local tax and permit schedules and sectoral environmental licences.
- 28% vs 30% CIT needs the current RRA rate card.
- VAT threshold, filing cadence and RSSB contributions need confirmation.
- Withholding rates and the filing calendar need RRA guidance.

### Source URLs recorded in the profile

- <https://taxsummaries.pwc.com/Rwanda>
- <https://tradingeconomics.com/rwanda/corporate-tax-rate>
- <https://www.healyconsultants.com/rwanda-company-registration/accounting-legal/>
- <https://www.rra.gov.rw/en/domestic-tax-services>
- <https://www.rra.gov.rw/en/domestic-tax-services/investors-starter-pack>
- <https://www.rra.gov.rw/en/domestic-tax-services/registration-de-registration/default-title?cHash=998f462f7c2672b625856bc11f27f08f&form=MG0AV3>
- <https://www.rra.gov.rw/en/taxes-fees/domestic-taxes/income-tax/about-income-tax>
- <https://www.rra.gov.rw/fileadmin/user_upload/VAT__EN_2025.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Sao Tome and Principe (ST)

**Research batch:** AFRICA-009 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** STN
**Legal-source languages recorded:** Portuguese

**Local-jurisdiction scope:**

  - **units:**   - Água Grande
  - Cantagalo
  - Caué
  - Lembá
  - Lobata
  - Mé-Zóchi
  - Pagué; Autonomous Region of Príncipe
  - **legalEffect:** National statutory framework applies, supplemented by local authority permits, fees and land-use controls. Where regional/federal institutions or special jurisdictions exist, establish the actual competent authority for each entity and establishment.
  - **jurisdictionCaptureRequired:**   - region
  - districtOrMunicipality
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local permits and fees require location-specific confirmation; no local tax variation is inferred.

### Business registration and formation

- **authorities:**   - Guiché Único / Empresa
  - Direção dos Impostos
  - Conservatória do Registo Comercial
- **framework:**   - Companies and commercial registration laws
  - Investment Code and implementing decrees
- **requirements:**   - Select legal form and register with the competent commercial registry or one-stop shop.
  - Obtain tax identification and required business/trading licences before commencing operations.
  - Register employers and employees with relevant social-security institutions.
  - Foreign investment, sector licensing and local permits must be checked for each activity and location.
- **Research status:** `company-registration-framework-identified-operational-forms-and-current-fees-pending`

### Tax obligations

- **authority:** Direção dos Impostos / Ministry of Finance
- **primaryLaw:**   - Código Geral Tributário and annual Finance Laws
  - VAT and indirect tax legislation; current consolidated texts required
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** 25% IRC; 10% for approved investment projects under the Investment Code general regime. Confirm the 2026 Finance Law and the approved-project conditions.
- **vat:**   - **standardRate:** 15
  - **note:** 15% IVA (Law 13/2019, in force 2023); 7.5% reduced on basic sundries; 2%/7% rates for companies below STN 100,000/1 million. Confirm the current consolidated text.
- **obligations:**   - Register taxable activity and obtain taxpayer identification.
  - Determine corporate income tax, VAT, withholding, payroll and customs obligations from current tax code and annual Finance Law.
  - Confirm Príncipe autonomous region local administration, permits and fees.
  - File the annual CIT return and pay tax; confirm the AUTAREC calendar and any approved-project rate.
  - Register for VAT, file periodic returns and remit tax; confirm the thresholds and filing frequency.
  - Apply withholding tax of 15-20% on non-resident payments; confirm the rate by income type.
  - Comply with INSS employer/employee contributions; confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Instituto Nacional de Segurança Social (INSS)
- **framework:**   - Social security legislation and contribution schedules; current consolidated text required
- **requirements:**   - Register covered employers and employees with the competent pension/social security institution.
  - Apply payroll withholding and statutory employer/employee contributions under current schedules.
  - Verify contribution rates, earnings bases, ceilings, coverage categories and remittance dates before payroll calculations.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `contribution-schedules-and-payroll-deadlines-pending`

### Employment, health and safety

- **framework:**   - Labour Code and employment legislation; current consolidated version required
  - Occupational safety and work injury rules
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, worker representation and foreign-worker rules.
  - Maintain workplace health and safety, accident reporting and labour inspection requirements.
  - Verify current wage orders, subsidiary regulations and sector-specific OHS requirements.
- **Research status:** `current-labour-amendments-wage-orders-and-osh-rules-pending`

### Data protection and cyber

- **framework:**   - Personal data/privacy and cybercrime instruments; comprehensive statute and commencement require confirmation
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Map controller/processor duties, data-subject rights, security, registration, breach notification and international transfers from enacted law and current regulations.
  - Distinguish enacted statutes from bills, draft instruments and policy statements.
  - Confirm competent regulator and operational guidance before enabling statutory deadlines.
- **Research status:** `primary-data-law-and-regulator-implementation-review-pending`

### AML and beneficial ownership

- **framework:**   - AML/CFT legislation and regional Central African instruments as applicable; national implementation to verify
- **authorities:**   - Unidade de Informação Financeira / FIU designation to verify
  - Central Bank and sector supervisors
- **requirements:**   - Map obliged entities, CDD, beneficial-owner identification, PEP/sanctions screening, record retention, internal controls and suspicious transaction reporting.
  - Confirm company beneficial ownership register filings separately from AML customer due diligence.
  - Use current FIU and sector-supervisor directives.
- **Research status:** `current-aml-framework-and-ubo-filing-scope-pending`

### Accounting, audit and records

- **framework:**   - National accounting rules and any adopted OHADA/CEMAC instruments; applicability must be confirmed
- **requirements:**   - Maintain statutory books, accounting records and annual financial statements under applicable national or regional accounting rules.
  - Confirm audit exemptions/thresholds, filing/publication, approval and retention by legal form, size and regulated status.
- **Research status:** `accounting-audit-thresholds-and-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - Customs legislation and regional trade instruments
  - Oil, fisheries, tourism, telecom and environmental laws
- **requirements:**   - Apply current customs classification, valuation, origin, declarations and import/export permits.
  - Map activity-specific licences for financial services, telecom, mining, energy, fisheries, tourism, health and other regulated sectors.
  - Environmental impact assessment, land, water, waste and local planning permissions depend on project and location.
- **Research status:** `sectoral-customs-and-environmental-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - Tax assessment and collection
  - Labour and social-security enforcement
  - FIU and sector supervision
  - Customs and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty values are enabled until exact current provisions, amendments, effective dates and appeal routes are verified.
- **Research status:** `article-level-sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain current General Tax Code, VAT law, annual Finance Law and filing calendar.
- Verify company registry, one-stop shop and foreign investment requirements.
- Confirm INSS contributions, Labour Code and OHS rules.
- Identify data protection statute/regulator and AML/FIU legal basis.
- Confirm whether and how OHADA/CEMAC rules apply; do not assume.
- Map Príncipe autonomous region and municipal permit differences.
- The 10% investment-project rate and eligibility need the Investment Code confirmation.
- VAT small-company rates and the reduced list need the consolidated law.
- WHT rates and INSS schedules need confirmation.

### Source URLs recorded in the profile

- <https://marsfservicos.com/sao-tome-taxes>
- <https://www.geofiscalstatus.com/jurisdictions/sao-tome-and-principe.html>
- <https://www.gov.st/>
- <https://www.state.gov/reports/2026-investment-climate-statements/sao-tome-and-principe>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Senegal (SN)

**Research batch:** AFRICA-009 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** XOF
**Legal-source languages recorded:** French, Wolof

**Local-jurisdiction scope:**

  - **units:**   - 14 regions; departments and communes; Dakar metropolitan authorities
  - **legalEffect:** National statutory framework applies, supplemented by local authority permits, fees and land-use controls. Where regional/federal institutions or special jurisdictions exist, establish the actual competent authority for each entity and establishment.
  - **jurisdictionCaptureRequired:**   - region
  - districtOrMunicipality
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local permits and fees require location-specific confirmation; no local tax variation is inferred.

### Business registration and formation

- **authorities:**   - APIX
  - Bureau d'Appui à la Création d'Entreprise / RCCM
  - Direction Générale des Impôts et des Domaines
- **framework:**   - OHADA Uniform Acts
  - Investment Code Law No. 2021-31 and implementing texts
- **requirements:**   - Select legal form and register with the competent commercial registry or one-stop shop.
  - Obtain tax identification and required business/trading licences before commencing operations.
  - Register employers and employees with relevant social-security institutions.
  - Foreign investment, sector licensing and local permits must be checked for each activity and location.
- **Research status:** `company-registration-framework-identified-operational-forms-and-current-fees-pending`

### Tax obligations

- **authority:** Direction Générale des Impôts et des Domaines (DGID)
- **primaryLaw:**   - Code Général des Impôts, current official edition 2025 plus Finance Laws
  - Finance Law 2026 and subsequent fiscal amendments
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% CIT; 15% for free-export companies and SEZ-status companies. Minimum lump-sum tax of 0.5% of turnover capped at XOF 5,000,000. Confirm the 2026 Finance Law.
- **vat:**   - **standardRate:** 18
  - **note:** 18% standard VAT; 10% reduced for certain tourist accommodation. Confirm the threshold, exemptions and filing cadence.
- **obligations:**   - DGID publishes CGI 2025, annual tax calendars and annual Finance Laws.
  - Map corporate tax, VAT, withholding, payroll, minimum tax and customs using current CGI and Finance Law 2026.
  - A new Labour Code Law No. 2026-18 and Social Security Code Law No. 2026-19 were enacted in September 2026; implementation and commencement must be verified.
  - File the annual CIT return and pay tax, including the 0.5% minimum lump-sum; confirm the DGID calendar.
  - Register for VAT, file periodic returns and remit tax; confirm the threshold and filing frequency.
  - Apply withholding tax on services/royalties (20%), dividends (10%) and interest (8%); confirm treaty relief.
  - Comply with payroll and social-security contributions; confirm the current CNSS schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Caisse de Sécurité Sociale (CSS)
  - Institution de Prévoyance Retraite du Sénégal (IPRES)
  - DGID
- **framework:**   - Social Security Code Law No. 2026-19
  - CSS and IPRES implementing regulations
- **requirements:**   - Register covered employers and employees with the competent pension/social security institution.
  - Apply payroll withholding and statutory employer/employee contributions under current schedules.
  - Verify contribution rates, earnings bases, ceilings, coverage categories and remittance dates before payroll calculations.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `contribution-schedules-and-payroll-deadlines-pending`

### Employment, health and safety

- **framework:**   - Labour Code Law No. 2026-18 (September 2026)
  - Occupational safety and workplace injury legislation
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, worker representation and foreign-worker rules.
  - Maintain workplace health and safety, accident reporting and labour inspection requirements.
  - Verify current wage orders, subsidiary regulations and sector-specific OHS requirements.
- **Research status:** `current-labour-amendments-wage-orders-and-osh-rules-pending`

### Data protection and cyber

- **framework:**   - Law No. 2008-12 on protection of personal data
  - Commission de Protection des Données Personnelles (CDP)
- **authority:** Commission de Protection des Données Personnelles (CDP)
- **requirements:**   - Map controller/processor duties, data-subject rights, security, registration, breach notification and international transfers from enacted law and current regulations.
  - Distinguish enacted statutes from bills, draft instruments and policy statements.
  - Confirm competent regulator and operational guidance before enabling statutory deadlines.
- **Research status:** `primary-data-law-and-regulator-implementation-review-pending`

### AML and beneficial ownership

- **framework:**   - WAEMU AML/CFT uniform framework and national transposition; current consolidated law to verify
- **authorities:**   - CENTIF-Sénégal
  - BCEAO and sector supervisors
- **requirements:**   - Map obliged entities, CDD, beneficial-owner identification, PEP/sanctions screening, record retention, internal controls and suspicious transaction reporting.
  - Confirm company beneficial ownership register filings separately from AML customer due diligence.
  - Use current FIU and sector-supervisor directives.
- **Research status:** `current-aml-framework-and-ubo-filing-scope-pending`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Acts and SYSCOHADA
- **requirements:**   - Maintain statutory books, accounting records and annual financial statements under applicable national or regional accounting rules.
  - Confirm audit exemptions/thresholds, filing/publication, approval and retention by legal form, size and regulated status.
- **Research status:** `accounting-audit-thresholds-and-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - UEMOA/ECOWAS customs framework
  - Environment Code, mining, petroleum, fisheries and sector laws
- **requirements:**   - Apply current customs classification, valuation, origin, declarations and import/export permits.
  - Map activity-specific licences for financial services, telecom, mining, energy, fisheries, tourism, health and other regulated sectors.
  - Environmental impact assessment, land, water, waste and local planning permissions depend on project and location.
- **Research status:** `sectoral-customs-and-environmental-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - DGID tax audit, assessment and collection
  - CSS/IPRES contribution recovery
  - Labour inspection and courts
  - CDP and CENTIF enforcement
  - Customs and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty values are enabled until exact current provisions, amendments, effective dates and appeal routes are verified.
- **Research status:** `article-level-sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain 2026 Finance Law and consolidated CGI 2026, including all rates, thresholds, deadlines and penalties.
- Obtain official Gazette texts and commencement of Labour Code 2026-18 and Social Security Code 2026-19.
- Verify CSS/IPRES contribution schedules and due dates.
- Map CDP declarations/authorisations, breach and international transfer requirements.
- Confirm national AML transposition and CENTIF/UBO obligations.
- Map commune/local taxes, APIX investment incentives and sector/environmental permits.
- The 15% free-export/SEZ rate and the 0.5% minimum tax need confirmation.
- The VAT reduced rate and thresholds need the GTC.
- WHT rates and social-security contributions need confirmation.

### Source URLs recorded in the profile

- <https://uggcafrica.com/wp-content/uploads/2026/06/UGGC_Africa_Country_Factsheet_Senegal_2026_PDF-design.pdf>
- <https://www.deloitte.com/content/dam/assets-shared/docs/services/tax/2026/dttl-tax-senegalhighlights-2026.pdf>
- <https://www.dgid.sn/loi-reglement>
- <https://www.geofiscalstatus.com/jurisdictions/senegal.html>
- <https://www.vie-publique.sn/documents/codes>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Seychelles (SC)

**Research batch:** AFRICA-009 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** SCR
**Legal-source languages recorded:** English, French, Seychellois Creole

**Local-jurisdiction scope:**

  - **units:**   - Mahé
  - Praslin
  - La Digue
  - Outer Islands; district administrations
  - **legalEffect:** National statutory framework applies, supplemented by local authority permits, fees and land-use controls. Where regional/federal institutions or special jurisdictions exist, establish the actual competent authority for each entity and establishment.
  - **jurisdictionCaptureRequired:**   - region
  - districtOrMunicipality
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local permits and fees require location-specific confirmation; no local tax variation is inferred.

### Business registration and formation

- **authorities:**   - Seychelles Registration Division
  - Seychelles Investment Board
  - Seychelles Revenue Commission
- **framework:**   - Companies Act 1972 and amendments
  - International Business Companies Act and 2025/2026 amendments
  - Beneficial Ownership Act and 2025 amendments
- **requirements:**   - Select legal form and register with the competent commercial registry or one-stop shop.
  - Obtain tax identification and required business/trading licences before commencing operations.
  - Register employers and employees with relevant social-security institutions.
  - Foreign investment, sector licensing and local permits must be checked for each activity and location.
- **Research status:** `company-registration-framework-identified-operational-forms-and-current-fees-pending`

### Tax obligations

- **authority:** Seychelles Revenue Commission (SRC)
- **primaryLaw:**   - Business Tax Act 2009, as amended
  - Value Added Tax Act
  - Revenue Administration Act 2009 and amendments
  - Finance Acts and statutory instruments
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** Business tax 15% on the first SCR 1 million of profit and 25% above; 25%/33% for banks, insurers, telecommunications and alcohol/tobacco manufacturers. Territorial system (foreign-source income exempt); no CGT. Confirm the current Income Tax Act.
- **vat:**   - **standardRate:** 15
  - **note:** 15% VAT; exports and listed items zero-rated; health, education and financial services exempt. Confirm the threshold and filing cadence.
- **obligations:**   - SRC official legislation index includes Business Tax, VAT, Social Security, Pension Fund, Customs and revenue administration laws.
  - SRC 2025 regulations include electronic filing and registration changes; map all commencement dates and return periods.
  - Business tax rates depend on legal form, sector and turnover regime; do not use a single default rate.
  - File the annual business-tax return and pay tax; confirm the SRC calendar and the applicable band.
  - Register for VAT, file periodic returns and remit tax; confirm the threshold and filing frequency.
  - Apply withholding tax of 15% on dividends/royalties to non-residents; confirm the rates and territorial rules.
  - Comply with Seychelles Pension Fund contributions; confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - Seychelles Pension Fund
  - Social Security Commission / SRC
- **framework:**   - Seychelles Pension Fund Act
  - Social Security Act and contribution regulations
- **requirements:**   - Register covered employers and employees with the competent pension/social security institution.
  - Apply payroll withholding and statutory employer/employee contributions under current schedules.
  - Verify contribution rates, earnings bases, ceilings, coverage categories and remittance dates before payroll calculations.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `contribution-schedules-and-payroll-deadlines-pending`

### Employment, health and safety

- **framework:**   - Employment Act
  - Occupational Safety and Health Decree and sector regulations
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, worker representation and foreign-worker rules.
  - Maintain workplace health and safety, accident reporting and labour inspection requirements.
  - Verify current wage orders, subsidiary regulations and sector-specific OHS requirements.
- **Research status:** `current-labour-amendments-wage-orders-and-osh-rules-pending`

### Data protection and cyber

- **framework:**   - Data Protection Act 2023 and regulations; commencement and current amendments to confirm
- **authority:** Data Protection Commissioner / competent authority under Data Protection Act; operational scope to confirm
- **requirements:**   - Map controller/processor duties, data-subject rights, security, registration, breach notification and international transfers from enacted law and current regulations.
  - Distinguish enacted statutes from bills, draft instruments and policy statements.
  - Confirm competent regulator and operational guidance before enabling statutory deadlines.
- **Research status:** `primary-data-law-and-regulator-implementation-review-pending`

### AML and beneficial ownership

- **framework:**   - Anti-Money Laundering and Countering the Financing of Terrorism Act
  - Beneficial Ownership Act and 2025 amendment
  - Financial Intelligence Unit legislation
- **authorities:**   - Financial Intelligence Unit
  - Financial Services Authority and Central Bank
- **requirements:**   - Map obliged entities, CDD, beneficial-owner identification, PEP/sanctions screening, record retention, internal controls and suspicious transaction reporting.
  - Confirm company beneficial ownership register filings separately from AML customer due diligence.
  - Use current FIU and sector-supervisor directives.
- **Research status:** `current-aml-framework-and-ubo-filing-scope-pending`

### Accounting, audit and records

- **framework:**   - Companies Act and applicable IFRS/IFRS for SMEs; FSA sector rules
- **requirements:**   - Maintain statutory books, accounting records and annual financial statements under applicable national or regional accounting rules.
  - Confirm audit exemptions/thresholds, filing/publication, approval and retention by legal form, size and regulated status.
- **Research status:** `accounting-audit-thresholds-and-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - Customs Management Act
  - Environment Protection Act
  - International Trade Zone Act and tourism/financial sector laws
- **requirements:**   - Apply current customs classification, valuation, origin, declarations and import/export permits.
  - Map activity-specific licences for financial services, telecom, mining, energy, fisheries, tourism, health and other regulated sectors.
  - Environmental impact assessment, land, water, waste and local planning permissions depend on project and location.
- **Research status:** `sectoral-customs-and-environmental-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - SRC tax audits and collection
  - Registrar and beneficial ownership enforcement
  - FIU/FSA AML supervision
  - Employment and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty values are enabled until exact current provisions, amendments, effective dates and appeal routes are verified.
- **Research status:** `article-level-sanctions-and-appeals-matrix-pending`

### Open verification items

- Extract current Business Tax and VAT rates, thresholds, filing periods and Finance Act amendments.
- Verify Data Protection Act commencement, regulator and registration/transfer procedures.
- Reconcile Beneficial Ownership Act 2025 amendment and IBC Act amendments 2025/2026.
- Confirm social security/pension contribution schedules and payroll due dates.
- Map employment and OHS amendments, minimum wage and permit rules.
- Confirm audit thresholds, island/local authority permits and environmental licences.
- The 15%/25% and 25%/33% bands need the current Income Tax Act confirmation.
- VAT exemptions/zero-rating and the threshold need SRC guidance.
- Territorial-system and WHT positions need confirmation.

### Source URLs recorded in the profile

- <https://arrive.now/taxes/seychelles/>
- <https://companyformationwiki.com/company-formation/seychelles/>
- <https://src.gov.sc/enabling-laws/>
- <https://src.gov.sc/legislation/>
- <https://tradingeconomics.com/seychelles/corporate-tax-rate>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Sierra Leone (SL)

**Research batch:** AFRICA-009 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** SLE
**Legal-source languages recorded:** English, Krio

**Local-jurisdiction scope:**

  - **units:**   - Western Area Urban and Rural; 16 districts; local councils
  - **legalEffect:** National statutory framework applies, supplemented by local authority permits, fees and land-use controls. Where regional/federal institutions or special jurisdictions exist, establish the actual competent authority for each entity and establishment.
  - **jurisdictionCaptureRequired:**   - region
  - districtOrMunicipality
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local permits and fees require location-specific confirmation; no local tax variation is inferred.

### Business registration and formation

- **authorities:**   - Corporate Affairs Commission
  - National Investment Board
  - National Revenue Authority
- **framework:**   - Companies Act 2009 and amendments
  - National Investment Board Act and investment legislation
- **requirements:**   - Select legal form and register with the competent commercial registry or one-stop shop.
  - Obtain tax identification and required business/trading licences before commencing operations.
  - Register employers and employees with relevant social-security institutions.
  - Foreign investment, sector licensing and local permits must be checked for each activity and location.
- **Research status:** `company-registration-framework-identified-operational-forms-and-current-fees-pending`

### Tax obligations

- **authority:** National Revenue Authority (NRA)
- **primaryLaw:**   - Income Tax Act 2000, as amended
  - Goods and Services Tax Act 2009
  - Revenue Administration Act 2017
  - Finance Act 2026 and annual Finance Acts
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% CIT; confirm the 2026 Finance Act and any minimum-tax or sector incentives.
- **vat:**   - **standardRate:** 15
  - **note:** 15% standard VAT/GST; confirm the registration threshold, exemptions and filing cadence.
- **obligations:**   - NRA tax laws page lists Finance Acts through 2026, Income Tax Act, GST Act 2009, Revenue Administration Act and Customs Act.
  - NRA describes GST at 15% for the majority of taxable supplies under GST Act; verify current amendments, thresholds and exceptions.
  - Map corporate income, GST, PAYE, withholding, payroll tax, customs and extractive industry taxes by taxpayer type.
  - File the annual CIT return and pay tax; confirm the NRA calendar and any minimum tax.
  - Register for VAT/GST, file periodic returns and remit tax; confirm the threshold and filing frequency.
  - Apply withholding tax on non-resident and specified domestic payments; confirm the current schedule.
  - Comply with PAYE and NSSI contributions; confirm the current schedules.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - National Social Security and Insurance Trust (NASSIT)
  - NRA
- **framework:**   - National Social Security and Insurance Trust Act 2001 and amendments
  - Income Tax/PAYE and payroll tax legislation
- **requirements:**   - Register covered employers and employees with the competent pension/social security institution.
  - Apply payroll withholding and statutory employer/employee contributions under current schedules.
  - Verify contribution rates, earnings bases, ceilings, coverage categories and remittance dates before payroll calculations.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `contribution-schedules-and-payroll-deadlines-pending`

### Employment, health and safety

- **framework:**   - Employment Act 2023
  - National Labour and Employment laws and occupational safety regulations
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, worker representation and foreign-worker rules.
  - Maintain workplace health and safety, accident reporting and labour inspection requirements.
  - Verify current wage orders, subsidiary regulations and sector-specific OHS requirements.
- **Research status:** `current-labour-amendments-wage-orders-and-osh-rules-pending`

### Data protection and cyber

- **framework:**   - Data Protection Act 2021 / Data Protection Commission framework; commencement and current status require official confirmation
- **authority:** Data Protection Commission; statutory commencement and operational powers to confirm
- **requirements:**   - Map controller/processor duties, data-subject rights, security, registration, breach notification and international transfers from enacted law and current regulations.
  - Distinguish enacted statutes from bills, draft instruments and policy statements.
  - Confirm competent regulator and operational guidance before enabling statutory deadlines.
- **Research status:** `primary-data-law-and-regulator-implementation-review-pending`

### AML and beneficial ownership

- **framework:**   - Anti-Money Laundering and Combating of Financing of Terrorism Act 2024 (or current consolidated AML statute; confirm exact current text)
  - FIA and sector regulations
- **authorities:**   - Financial Intelligence Agency
  - Bank of Sierra Leone and sector regulators
- **requirements:**   - Map obliged entities, CDD, beneficial-owner identification, PEP/sanctions screening, record retention, internal controls and suspicious transaction reporting.
  - Confirm company beneficial ownership register filings separately from AML customer due diligence.
  - Use current FIU and sector-supervisor directives.
- **Research status:** `current-aml-framework-and-ubo-filing-scope-pending`

### Accounting, audit and records

- **framework:**   - Companies Act and applicable IFRS/IFRS for SMEs; Institute of Chartered Accountants of Sierra Leone
- **requirements:**   - Maintain statutory books, accounting records and annual financial statements under applicable national or regional accounting rules.
  - Confirm audit exemptions/thresholds, filing/publication, approval and retention by legal form, size and regulated status.
- **Research status:** `accounting-audit-thresholds-and-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - Customs Act 2011
  - Extractive Industry Revenue Act 2018
  - Environment Protection Agency Act and mining/fisheries/telecom laws
- **requirements:**   - Apply current customs classification, valuation, origin, declarations and import/export permits.
  - Map activity-specific licences for financial services, telecom, mining, energy, fisheries, tourism, health and other regulated sectors.
  - Environmental impact assessment, land, water, waste and local planning permissions depend on project and location.
- **Research status:** `sectoral-customs-and-environmental-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - NRA audit, assessment and tax collection
  - NASSIT contribution recovery
  - Labour inspection
  - FIA and data protection enforcement
  - Customs, mining and environmental sanctions
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty values are enabled until exact current provisions, amendments, effective dates and appeal routes are verified.
- **Research status:** `article-level-sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain current consolidated Income Tax Act and Finance Act 2026 schedules.
- Verify GST 15% rate, registration threshold, exemptions and current returns.
- Confirm Employment Act 2023, NASSIT contributions and minimum wage/OHS.
- Verify Data Protection Act commencement and Commission powers.
- Confirm current AML statute and FIA reporting rules.
- Map local council business licences, extractive tax regimes and environmental permits.
- The 2026 Finance Act and any rate changes need NRA confirmation.
- VAT/GST threshold and the WHT schedule need NRA guidance.
- NSSI/payroll contributions need confirmation.

### Source URLs recorded in the profile

- <https://nra.gov.sl/dtd/1>
- <https://nra.gov.sl/tax-laws>
- <https://taxesmap.app/jurisdiction/sl/>
- <https://tradingeconomics.com/sierra-leone/indicators>
- <https://www.a-tla.org/country/sierra-leone>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Somalia (SO)

**Research batch:** AFRICA-009 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** SOS
**Legal-source languages recorded:** Somali, Arabic, English

**Local-jurisdiction scope:**

  - **units:**   - Federal Member States (Puntland, Jubaland, South West, Galmudug, Hirshabelle, SSC-Khaatumo); Banadir; districts
  - **legalEffect:** National statutory framework applies, supplemented by local authority permits, fees and land-use controls. Where regional/federal institutions or special jurisdictions exist, establish the actual competent authority for each entity and establishment.
  - **jurisdictionCaptureRequired:**   - region
  - districtOrMunicipality
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local permits and fees require location-specific confirmation; no local tax variation is inferred.

### Business registration and formation

- **authorities:**   - Ministry of Commerce and Industry
  - Federal company registry
  - Federal Ministry of Finance / revenue authority
  - Federal Member State authorities
- **framework:**   - Company Law (Revised 2019)
  - Company Law Regulation No. 001/2021
  - Beneficial Ownership Regulation LR.167
- **requirements:**   - Select legal form and register with the competent commercial registry or one-stop shop.
  - Obtain tax identification and required business/trading licences before commencing operations.
  - Register employers and employees with relevant social-security institutions.
  - Foreign investment, sector licensing and local permits must be checked for each activity and location.
- **Research status:** `company-registration-framework-identified-operational-forms-and-current-fees-pending`

### Tax obligations

- **authority:** Federal Ministry of Finance / Federal Revenue Authority; Federal Member State revenue administrations
- **primaryLaw:**   - Income Tax Law No. 37 of 11 May 2025
  - Income Tax Regulation 2025
  - Revenue Administration Law No. 13 of 27 October 2019
  - Federal and state sales/excise/customs instruments
- **corporateIncomeTax:**   - **rate:** 15
  - **note:** 15% CIT for resident companies with sales above USD 50,000 (1.5% between USD 10,000 and 50,000; USD 150/year below USD 10,000); non-resident companies 18%. Some directories report 30%. Confirm the Income Tax Act 2025 and the operative rate.
- **vat:**   - **standardRate:** 5
  - **note:** 5% sales tax under Law No. 2 of 1984 on imports, wholesale trade, hotel bills and factory output; charged on landed value including customs duty for imports. Confirm whether this is the only indirect tax.
- **obligations:**   - Income Tax Law 37/2025 and Income Tax Regulation 2025 state federal territorial applicability.
  - Map federal tax administration and any federal member state taxes/fees; avoid assuming full harmonisation of collection or enforcement.
  - Separate federal statutory income tax from state/local levies and customs administration.
  - File the annual CIT return and pay tax under the applicable sales-band rate; confirm the SDR calendar.
  - Register for sales tax, file periodic returns and remit tax; confirm the 5% scope and filing frequency.
  - Apply withholding tax of 10% on interest, 15% on royalties and 5% on dividends; confirm the rates.
  - Comply with monthly PAYE remittance by the 15th; confirm the bands and procedures.
  - Confirm customs, excise and sector-specific taxes; maintain the records required for assessments.
  - Maintain accounting records, invoices and transfer-pricing documentation.
- **Research status:** `rates-obligations-researched-legal-review-pending`

### Payroll and social security

- **authorities:**   - National Social Security Fund / competent federal and member state bodies; operational framework to verify
- **framework:**   - Labour Code 2024 and social security framework; current enacted pension statute and regulations to verify
- **requirements:**   - Register covered employers and employees with the competent pension/social security institution.
  - Apply payroll withholding and statutory employer/employee contributions under current schedules.
  - Verify contribution rates, earnings bases, ceilings, coverage categories and remittance dates before payroll calculations.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `contribution-schedules-and-payroll-deadlines-pending`

### Employment, health and safety

- **framework:**   - Somali Labour Code 2024
  - Federal Member State labour laws and implementation
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, worker representation and foreign-worker rules.
  - Maintain workplace health and safety, accident reporting and labour inspection requirements.
  - Verify current wage orders, subsidiary regulations and sector-specific OHS requirements.
- **Research status:** `current-labour-amendments-wage-orders-and-osh-rules-pending`

### Data protection and cyber

- **framework:**   - Data Protection Law No. 5 of 2023
- **authority:** National Communications Authority / Data Protection Authority designation and implementation to verify
- **requirements:**   - Map controller/processor duties, data-subject rights, security, registration, breach notification and international transfers from enacted law and current regulations.
  - Distinguish enacted statutes from bills, draft instruments and policy statements.
  - Confirm competent regulator and operational guidance before enabling statutory deadlines.
- **Research status:** `primary-data-law-and-regulator-implementation-review-pending`

### AML and beneficial ownership

- **framework:**   - AML/CFT Act 2016 as amended by Law No. 40 of 2025
  - Financial Institutions Law No. 130 of 2012 and amendments
- **authorities:**   - Financial Reporting Centre (FRC)
  - National AML/CFT Committee
- **requirements:**   - Map obliged entities, CDD, beneficial-owner identification, PEP/sanctions screening, record retention, internal controls and suspicious transaction reporting.
  - Confirm company beneficial ownership register filings separately from AML customer due diligence.
  - Use current FIU and sector-supervisor directives.
- **Research status:** `current-aml-framework-and-ubo-filing-scope-pending`

### Accounting, audit and records

- **framework:**   - Company Law 2019 and applicable accounting rules; federal/state adoption and audit standards to confirm
- **requirements:**   - Maintain statutory books, accounting records and annual financial statements under applicable national or regional accounting rules.
  - Confirm audit exemptions/thresholds, filing/publication, approval and retention by legal form, size and regulated status.
- **Research status:** `accounting-audit-thresholds-and-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - Customs Act 2020 (amended)
  - Federal and state petroleum, telecom, banking, fisheries and environmental laws
- **requirements:**   - Apply current customs classification, valuation, origin, declarations and import/export permits.
  - Map activity-specific licences for financial services, telecom, mining, energy, fisheries, tourism, health and other regulated sectors.
  - Environmental impact assessment, land, water, waste and local planning permissions depend on project and location.
- **Research status:** `sectoral-customs-and-environmental-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - Federal tax authority and member state revenue enforcement
  - Company registry and UBO disclosure enforcement
  - FRC AML enforcement
  - Labour, customs and sectoral authority enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty values are enabled until exact current provisions, amendments, effective dates and appeal routes are verified.
- **Research status:** `article-level-sanctions-and-appeals-matrix-pending`

### Open verification items

- Confirm current tax laws and regulations for federal member states and territorial tax administration.
- Verify 2025 Income Tax Law rates, schedules, withholding and filing deadlines from full law.
- Map labour code 2024 and social security implementation by federal/state authority.
- Confirm Data Protection Law 5/2023 regulator, commencement and cross-border transfer procedures.
- Verify AML amendment Law 40/2025 and FRC regulations.
- Map UBO Regulation LR.167 implementation and company registration across federal/member states.
- Identify current audit/accounting rules, local permits and environmental/sector licences.
- The 15% vs 30% CIT conflict needs the Income Tax Act 2025 confirmation.
- The 5% sales-tax scope and whether VAT applies need confirmation.
- WHT rates and PAYE bands need clarification.

### Source URLs recorded in the profile

- <https://arrive.now/taxes/somalia/>
- <https://moci.gov.so/en/laws-regulations/>
- <https://mof.gov.so/sites/default/files/Publications/Income%20Tax%20Regulation_%200141%2C%202025.pdf>
- <https://namlc.gov.so/regulatory-framework/>
- <https://taxesmap.app/jurisdiction/so/>
- <https://withouttaxes.com/world/somalia/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## South Africa (ZA)

**Status:** Existing South African modules are the reference implementation and are kept separate from the Africa draft profile files.

**Current module areas:** CIPC/company registry; SARS/direct and indirect tax; labour; occupational health and safety; POPIA; B-BBEE; FICA; municipal; industry; tax engine.

**Next research action:** Regression-check this baseline against current primary-source citations and confirm it covers the same ten obligation slots used in Sweep 2 before using it as a pattern for other countries.

## South Sudan (SS)

**Research batch:** AFRICA-010 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** SSP
**Legal-source languages recorded:** English

**Local-jurisdiction scope:**

  - **units:**   - 10 states and 3 administrative areas; counties and municipalities
  - **legalEffect:** Federal laws operate alongside state and local administration. Tax collection, licensing and enforcement may be shared or unevenly implemented; confirm the competent authority for each location and activity.
  - **jurisdictionCaptureRequired:**   - state
  - administrativeArea
  - county
  - municipality
  - businessAddress
  - competentAuthority
  - **subnationalRuleStatus:** State and county tax/permit arrangements require specific legal confirmation; do not assume uniform implementation.

### Business registration and formation

- **authorities:**   - Ministry of Justice and Constitutional Affairs
  - Ministry of Trade and Industry / Registrar of Companies
  - Ministry of Finance and Planning
- **framework:**   - Companies Act 2012
  - Investment Promotion Act 2009 and amendments
  - Business registration and licensing regulations
- **requirements:**   - Register legal entity and company particulars under Companies Act 2012.
  - Obtain tax identification and relevant business and investment licences.
  - Foreign investors must confirm investment approval, capital, reserved sectors and work permits.
  - Register employers and employees with applicable social security and labour institutions.
- **Research status:** `companies-act-and-investment-framework-identified-current-registry-workflow-pending`

### Tax obligations

- **authority:** National Revenue Authority / Ministry of Finance and Planning; state revenue authorities
- **primaryLaw:**   - Taxation Act 2009 as amended
  - Taxation Amendment Act 2012 and subsequent Finance Acts
  - Finance Bill FY 2026/2027
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** Flat 30% business profit tax on net profit for small, medium and large business enterprises; insurance businesses 10% (Finance Bill FY2026/27, Chapter 3, applying the Taxation Act 2009 as amended). The Bill is not proof of enactment; verify the enacted Act and consolidated text.
- **vat:**   - **standardRate:** 18
  - **note:** South Sudan uses a sales-tax regime rather than a classic VAT: 18% standard, with 20% on imported goods and specified services and 1-20% on produced goods under the FY2026/27 Bill. Treat the headline as provisional until the enacted schedule is confirmed.
- **obligations:**   - Ministry of Finance FY2026/27 Finance Bill contains updated personal income tax bands and references Taxation Act 2009 as amended.
  - Register taxpayers and employers with relevant authority; map federal/state revenue allocation and applicable taxes.
  - Confirm corporate income tax, sales/VAT, withholding, payroll, customs and oil-sector fiscal rules from enacted Finance Act and current circulars.
  - Register the entity with the Registrar of Companies under the Companies Act 2012 and obtain the registration certificate.
  - Register with the National Revenue Authority for a tax identification number and obtain a tax clearance/compliance certificate before banking or licensed activity.
  - Obtain a state operating licence from the state revenue authority and a trading licence from the Payam or city/municipal council.
  - Register with the South Sudan Chamber of Commerce, Industry and Agriculture; membership is required for tax clearance and certain commercial operations.
  - Register employers and employees with the Ministry of Labour, deposit work regulations and obtain employment-contract approval where required.
  - Foreign investors should obtain an investment certificate from the South Sudan Investment Authority and confirm reserved sectors, capital and work permits.
- **Research status:** `2026/27 Finance Bill reviewed; enacted consolidated Act, sales-tax schedule and state/Revenue Authority allocation still required`

### Payroll and social security

- **authorities:**   - National Social Insurance Fund (NSIF) / competent labour and social security bodies
- **framework:**   - National Social Insurance Fund legislation and regulations; current operative instruments to confirm
  - Taxation Act PAYE provisions
- **requirements:**   - Verify whether employer and employee registration and contributions are mandatory for the entity and employee category.
  - Apply payroll withholding under current tax schedules and keep employment/payroll records.
  - Confirm contribution rates, ceilings, expatriate coverage, due dates and institution's current operational status.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `social-insurance-institution-and-contribution-rules-require-primary-confirmation`

### Employment, health and safety

- **framework:**   - Labour Act 2017
  - Occupational health and safety regulations and workers compensation provisions
- **requirements:**   - Apply Labour Act rules on contracts, wages, hours, leave, termination, collective relations and labour inspection.
  - Maintain workplace safety and accident reporting requirements.
  - Verify current minimum wage orders, implementing regulations and state-level enforcement.
- **Research status:** `labour-act-and-current-osh-implementation-pending`

### Data protection and cyber

- **framework:**   - Data Protection and Cybercrime statutes; no comprehensive enacted federal framework verified in this pass
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Do not infer absence of privacy obligations; verify constitutional, telecom, financial confidentiality, cybercrime and sector laws.
  - Confirm federal/state jurisdiction and any enacted privacy law or regulator before setting mandatory deadlines.
- **Research status:** `primary-data-protection-law-and-regulator-identification-pending`

### AML and beneficial ownership

- **framework:**   - Anti-Money Laundering and Counter-Terrorist Financing Act 2012
  - Financial Intelligence Unit and sector regulations
- **authorities:**   - Financial Intelligence Unit of South Sudan
  - Bank of South Sudan and sector supervisors
- **requirements:**   - Map CDD, UBO, PEP, sanctions, records, internal controls and STR reporting for obliged entities.
  - Verify current amendments, FIU reporting channels and company beneficial ownership requirements.
- **Research status:** `aml-act-and-fiu-framework-identified-current-amendments-and-ubo-filing-pending`

### Accounting, audit and records

- **framework:**   - Companies Act 2012
  - National accounting/audit rules and applicable IFRS adoption; regulator requirements to confirm
- **requirements:**   - Maintain company books, statutory registers and annual accounts.
  - Confirm auditor appointment, financial statement filing, retention and sector reporting thresholds.
- **Research status:** `accounting-and-audit-regime-requires-primary-verification`

### Sector, customs and environment

- **framework:**   - Customs and Excise legislation
  - Petroleum Act 2012 and petroleum revenue laws
  - Environmental Protection Act and sector licensing
- **requirements:**   - Map customs duties, import/export and currency controls under current legislation.
  - Oil and gas, mining, banking, telecom, construction and public procurement require sector permits and reporting.
  - Environmental assessment, land, water and community obligations are activity/location specific.
- **Research status:** `sectoral-and-customs-permit-framework-pending`

### Enforcement and penalties

- **mechanisms:**   - National and state revenue audits and collection
  - Labour inspection
  - FIU and financial sector AML enforcement
  - Customs, petroleum and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty values enabled until enacted FY2026/27 law, current authority and article-level rules are confirmed.
- **Research status:** `sanctions-and-appeals-matrix-pending`

### Open verification items

- Confirm enacted Finance Act 2026/27 and consolidated Taxation Act with rates, thresholds and deadlines.
- Verify federal/state revenue authority allocation and local tax/permit schedules.
- Confirm NSIF legal basis, contribution rates and operational status.
- Verify Labour Act 2017 amendments, minimum wage and OHS regulations.
- Identify data protection/cyber statutes and competent authority.
- Confirm AML amendments, FIU guidance and company UBO filings.
- Map accounting/audit, petroleum, customs and environmental rules.
- Confirm the enacted FY2026/27 Finance Act and the consolidated Taxation Act; the Bill is not proof of enactment.
- Reconcile the 18% standard sales-tax figure with the 20% import/service and 1-20% produced-goods schedules in the Bill.
- Confirm which state revenue authority issues the operating licence for each location, and whether Chamber membership is enforced as a condition of tax clearance.

### Source URLs recorded in the profile

- <https://mofp.gov.ss/publications/finance-bill-fy-2026-27/download>
- <https://mojca.gov.ss/laws-of-the-republic-of-south-sudan/>
- <https://www.a-tla.org/country/south-sudan>
- <https://www.ensafrica.com/doing-business/download?termId=64>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Sudan (SD)

**Research batch:** AFRICA-010 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** SDG
**Legal-source languages recorded:** Arabic, English

**Local-jurisdiction scope:**

  - **units:**   - 18 states; localities and local administrative units
  - **legalEffect:** National laws coexist with state and locality administration. Armed conflict, territorial control and institutional fragmentation create significant uncertainty about legal effectiveness and enforcement.
  - **jurisdictionCaptureRequired:**   - state
  - locality
  - businessAddress
  - territorialControl
  - competentAuthority
  - **subnationalRuleStatus:** Confirm effective territorial authority and applicable state/local orders before relying on national rules.

### Business registration and formation

- **authorities:**   - Registrar General of Companies
  - Ministry of Justice
  - Ministry of Investment / competent state authorities
- **framework:**   - Companies Act 2015 and amendments
  - Investment Encouragement Act and implementing regulations
- **requirements:**   - Verify current registry operations and legal capacity in the territory where the company will operate.
  - Register company and obtain tax identification and relevant business and investment licences.
  - Check foreign ownership, sanctions, currency controls and sector permits.
  - Confirm local/state registration and operational authority.
- **Research status:** `company-law-framework-identified-registry-and-territorial-operation-must-be-confirmed`

### Tax obligations

- **authority:** Sudan Taxation Chamber / Ministry of Finance; state tax authorities
- **primaryLaw:**   - Income Tax Law and amendments
  - Value Added Tax Law and regulations
  - Stamp Duty Law and annual Finance Acts
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** General companies and public companies 30% of net income; industrial companies 15%; oil and gas companies 35%; telecommunications 7% of total income (Income Tax Act 1986, Schedule III as amended 2019). The 35% headline in some aggregators reflects the top/sector rate. Reconcile to the current Schedule III before production.
- **vat:**   - **standardRate:** 17
  - **note:** Standard VAT 17%; the VAT Act 2001 still prints 15%, the rate was raised by Council of Ministers order and confirmed by the Taxation Chamber in March 2026. 40% applies to telecommunications services and tobacco; exports are zero-rated.
- **obligations:**   - Official Sudan Tax portal provides tax registration procedures, Income Tax Law, VAT Law, VAT Regulations 2017 and amendment instruments through 2022.
  - The portal states persons subject to tax must register within 30 days of starting activity and employers must register employees within one month; confirm current validity and exceptions.
  - Conflict conditions may disrupt tax administration and payment channels; validate territorial authority and current notices.
  - Register for commercial registration with the Registrar General of Commercial Registration and obtain the trade licence and Taxation Chamber taxpayer number.
  - Register with the National Social Security Authority and payroll/withholding authorities before employing staff.
  - Apply the sector rate: 30% general, 15% industrial, 35% oil and gas, 7% telecommunications.
  - Reconcile the printed 15% VAT Act rate with the operative 17% rate and confirm the amending order and commencement.
  - Assess operational feasibility: conflict, currency and access constraints make physical registration and banking difficult in much of the country.
- **Research status:** `Sector-rate schedule and VAT rate confirmation pending; registration feasibility constrained by conflict`

### Payroll and social security

- **authorities:**   - National Pension and Social Insurance Fund (NPSF)
  - Taxation Chamber
- **framework:**   - Social Insurance and Pension laws and regulations; current consolidated versions to obtain
  - PAYE under Income Tax Law
- **requirements:**   - Confirm employer and employee registration with NPSF and applicable social insurance contributions.
  - Tax portal states employer must register employees within one month; confirm current procedure and territorial operation.
  - Verify contribution rates, ceilings, remittance dates and treatment of expatriates.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `social-insurance-rates-and-current-operational-procedure-pending`

### Employment, health and safety

- **framework:**   - Labour Act 1997 and amendments
  - Occupational safety and workers compensation legislation
- **requirements:**   - Verify current Labour Act provisions, employment contracts, wages, working time, leave, termination and labour inspection.
  - Apply occupational safety and accident reporting obligations where authorities are functioning.
  - Check conflict-related emergency decrees and state/local labour orders.
- **Research status:** `labour-law-current-consolidation-and-enforcement-review-required`

### Data protection and cyber

- **framework:**   - Cybercrime and telecommunications legislation; comprehensive personal data statute and current regulator status require confirmation
- **authority:** Not stated in this draft; verify before relying on it.
- **requirements:**   - Do not infer absence of privacy law. Verify constitutional, telecom, financial secrecy and cybercrime provisions.
  - Confirm enacted data protection legislation and regulator before enabling statutory compliance deadlines.
- **Research status:** `primary-data-protection-law-identification-pending`

### AML and beneficial ownership

- **framework:**   - Anti-Money Laundering and Counter-Terrorism Financing Act and amendments; current consolidated text to verify
- **authorities:**   - Financial Intelligence Unit / Anti-Money Laundering Unit
  - Central Bank of Sudan
- **requirements:**   - Map CDD, beneficial owner, PEP, sanctions, records, internal controls and suspicious transaction reporting under current law.
  - Confirm current amendments, FIU reporting procedures and sector directives.
- **Research status:** `aml-statute-and-fiu-implementation-requires-current-primary-review`

### Accounting, audit and records

- **framework:**   - Companies Act 2015
  - Auditing and accounting laws; applicable standards and auditor oversight to verify
- **requirements:**   - Maintain statutory accounting records and financial statements.
  - Confirm audit appointment, thresholds, filing, retention and professional oversight from current law.
- **Research status:** `accounting-and-audit-regime-pending`

### Sector, customs and environment

- **framework:**   - Customs Law and regulations
  - Investment, mining, petroleum, banking, telecom and environmental laws
- **requirements:**   - Apply customs classification, valuation, duties and import/export permits as currently administered.
  - Mining, petroleum, financial services, telecom, agriculture and transport require sector approvals.
  - Environmental, land and water permits depend on state/locality and project.
- **Research status:** `sector-and-territorial-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - Taxation Chamber assessment and collection
  - Social insurance contribution recovery
  - Labour inspection
  - FIU and financial sector supervision
  - Customs and sectoral enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Current conflict conditions and territorial enforcement mean no penalties or due dates are enabled without confirmation from competent local authority.
- **Research status:** `territory-aware-sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain current consolidated Income Tax and VAT laws and all post-2022 amendments.
- Verify 30-day taxpayer and one-month employee registration procedures and any changes.
- Confirm NPSF rates, contribution ceilings and payment channels.
- Verify Labour Act amendments and state/local implementation.
- Identify data protection/cyber statute and competent authority.
- Confirm AML/CFT law, FIU operational status and UBO rules.
- Assess legal enforceability and actual authority in each state/locality due to conflict.
- Corporate-rate sources conflict (15% / 30% / 35%); reconcile to the current Income Tax Act Schedule III and the 2019 amending Act before publication.
- VAT Act prints 15% while the operative rate is 17%; confirm the amending order and effective date.
- Company formation is described as not practicable in much of the country; capture conflict/access constraints in applicability and notes rather than presenting a normal registration flow.

### Source URLs recorded in the profile

- <https://askmetax.ai/guides/sudan/tax-overview>
- <https://tax.gov.sd/en/tax-laws/>
- <https://tax.gov.sd/en/tax-procedures/>
- <https://tradingeconomics.com/sudan/corporate-tax-rate>
- <https://www.a-tla.org/country/sudan>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Tanzania (TZ)

**Research batch:** AFRICA-010 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** TZS
**Legal-source languages recorded:** Swahili, English

**Local-jurisdiction scope:**

  - **units:**   - Mainland Tanzania: 26 regions and local government authorities; Zanzibar: 5 regions and autonomous government
  - **legalEffect:** Union matters and Mainland non-Union matters differ; Zanzibar has distinct tax and regulatory institutions in several domains. Income Tax Act applies across United Republic but VAT and other taxes may differ by Mainland/Zanzibar jurisdiction.
  - **jurisdictionCaptureRequired:**   - mainlandOrZanzibar
  - region
  - district
  - localGovernmentAuthority
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Explicitly distinguish Mainland and Zanzibar tax and regulatory regimes; local government rating and business licence rules vary.

### Business registration and formation

- **authorities:**   - Business Registrations and Licensing Agency (BRELA)
  - Tanzania Investment and Special Economic Zones Authority (TISEZA)
  - Zanzibar Business and Property Registration Agency (BPRA)
- **framework:**   - Companies Act, Cap. 212
  - Business Names (Registration) Act
  - Investment and Special Economic Zones Act as amended
- **requirements:**   - Register company with BRELA (Mainland) or BPRA (Zanzibar) and complete beneficial ownership filings.
  - Obtain TRA or Zanzibar Revenue Authority registration as applicable and secure local business licences.
  - Foreign investment and strategic sector permissions must be reviewed under current Investment Act and sector statutes.
  - Register employees with applicable social security fund and comply with local authority requirements.
- **Research status:** `company-registration-and-mainland-zanzibar-distinction-identified-current-process-pending`

### Tax obligations

- **authority:** Tanzania Revenue Authority (TRA) and Zanzibar Revenue Authority (ZRA)
- **primaryLaw:**   - Income Tax Act Cap. 332, version 1 July 2026
  - Value Added Tax Act Cap. 148 and amendments
  - Tax Administration Act Cap. 438, version 1 July 2026
  - Finance Act No. 2 of 2026 (commenced 1 July 2026)
  - EAC Customs Management Act
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% resident companies and permanent establishments; 25% for newly listed companies (at least 25% public) for three years; 10% for qualifying assemblers and 20% for qualifying pharmaceutical/leather manufacturers with performance agreements; branch tax 30% plus 10% on repatriated profits.
- **vat:**   - **standardRate:** 18
  - **note:** 18% mainland standard (15% Zanzibar, except banking, postal and telecommunication at 18%); 16% on supplies to unregistered persons paid electronically or by bank; 0% exports; 3% withholding VAT on goods and 6% on services; 3% digital services tax.
- **obligations:**   - Finance Act 2026 (Act 2 of 2026) enacted 25 June, published 30 June and commenced 1 July 2026; it amends 27 laws including Income Tax, VAT, customs-related and local government rating provisions.
  - Income Tax Act version 1 July 2026 expressly applies to Mainland and Zanzibar; VAT Act applies to Mainland Tanzania and Zanzibar VAT arrangements require separate treatment.
  - Tax Administration Act governs TIN, records, filing, audit, objections and recovery; obtain TIN within statutory period and maintain tax records.
  - Map TRA and ZRA responsibilities, VAT withholding, digital supplies, excise, local rating and Finance Act 2026 changes.
  - Register with the Business Registrations and Licensing Agency (BRELA) and obtain a TIN within 15 days of starting a business.
  - Register for VAT when taxable turnover exceeds TZS 200 million, or immediately for designated services and professional providers regardless of turnover.
  - File monthly VAT returns by the 20th; withheld VAT must be remitted within 10 days after month end from 1 July 2026.
  - Apply the 1% alternative minimum tax where there are unrelieved losses for three years (1% of turnover).
  - Zanzibar: apply the separate Zanzibar VAT law (15% standard) for island operations.
- **Research status:** `2026 Finance Act and consolidated statutes reviewed; CRA registration and Zanzibar variation still to be transcribed`

### Payroll and social security

- **authorities:**   - National Social Security Fund (NSSF)
  - Public Service Social Security Fund (PSSSF)
  - Workers Compensation Fund (WCF)
  - TRA/ZRA
- **framework:**   - NSSF Act and regulations
  - PSSSF Act
  - Workers Compensation Act
  - Income Tax Act PAYE provisions
- **requirements:**   - Classify employer/employee for NSSF or PSSSF and WCF coverage; do not apply one pension scheme universally.
  - Operate PAYE and social security contributions using current statutory rates, ceilings and payroll calendars.
  - Confirm Zanzibar social security coverage and any separate institutions.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `current-2026-pension-and-wcf-contribution-schedules-pending`

### Employment, health and safety

- **framework:**   - Employment and Labour Relations Act, 2004
  - Labour Institutions Act, 2004
  - Occupational Health and Safety Act, 2003
  - Workers Compensation Act
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, collective relations and foreign-worker rules.
  - Apply workplace registration, risk assessment, safety and accident reporting duties.
  - Confirm current minimum wage orders and Zanzibar-specific employment provisions.
- **Research status:** `labour-and-osh-framework-identified-current-wage-orders-and-zanzibar-rules-pending`

### Data protection and cyber

- **framework:**   - Personal Data Protection Act, 2022
  - Cybercrimes Act, 2015 and electronic transactions legislation
- **authority:** Personal Data Protection Commission
- **requirements:**   - Register data controllers/processors where required and comply with lawful processing, rights, security, breach reporting and cross-border transfer provisions.
  - Confirm current regulations, registration fees, exemptions and implementation notices.
- **Research status:** `2022-data-protection-law-identified-current-regulator-implementation-pending`

### AML and beneficial ownership

- **framework:**   - Anti-Money Laundering Act, 2006 and amendments
  - Companies Act beneficial ownership requirements
  - AML regulations and targeted financial sanctions
- **authorities:**   - Financial Intelligence Unit Tanzania
  - Bank of Tanzania and sector supervisors
- **requirements:**   - Map CDD, UBO, PEP, sanctions, record retention, internal controls and STR reporting.
  - Confirm current beneficial ownership registry filings and 2026 sector directives.
- **Research status:** `aml-framework-and-ubo-register-implementation-pending`

### Accounting, audit and records

- **framework:**   - Companies Act Cap. 212
  - National Board of Accountants and Auditors requirements; IFRS/IFRS for SMEs
- **requirements:**   - Maintain statutory accounting books and annual financial statements.
  - Audit and filing obligations depend on company type, size, public interest and sector.
  - Confirm retention, annual returns and auditor eligibility under current law.
- **Research status:** `audit-threshold-and-record-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - EAC Customs Management Act and 2026 Finance Act amendments
  - Environmental Management Act 2004
  - Mining, petroleum, banking, telecom and sector laws
- **requirements:**   - Apply EAC customs classification, valuation, origin and import/export controls.
  - Finance Act 2026 amends customs, excise, mining and investment laws; update tariff and incentive schedules.
  - Mining, energy, financial services, telecom, tourism and health require sector licences and environmental approvals.
  - Local government rating and business licence charges vary by authority; Mainland/Zanzibar distinction applies.
- **Research status:** `sectoral-and-local-government-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - TRA/ZRA tax audit, assessment, penalties and appeals
  - NSSF/PSSSF/WCF contribution recovery
  - Labour inspection
  - Data Protection Commission enforcement
  - FIU and sector AML supervision
  - Customs, mining and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Finance Act 2026 requires article-level penalty and commencement review across amended laws.
- **Research status:** `2026-amendment-aware-sanctions-and-appeals-matrix-pending`

### Open verification items

- Transcribe all Finance Act 2026 amendments and rates into Income Tax, VAT, customs and local rating rules.
- Build separate Mainland and Zanzibar VAT, payroll, company and regulatory matrices.
- Verify NSSF/PSSSF/WCF contribution rates and due dates.
- Confirm Personal Data Protection Commission registration and cross-border transfer requirements.
- Verify AML amendments and company beneficial ownership filings.
- Map local government fees and sector permits.
- Confirm BRELA registration workflow and fees against the current registrar portal.
- Confirm the 16% reduced rate on electronic/bank payments and the 3% digital services tax registration route.
- Zanzibar has a separate VAT law and threshold; capture as subnational variation, not a single national rate.

### Source URLs recorded in the profile

- <https://africanlii.org/en/akn/tz/act/2004/11/eng%402026-07-01>
- <https://africanlii.org/en/akn/tz/act/2015/10/eng%402026-07-01>
- <https://oagmis.oag.go.tz/portal/acts/337>
- <https://www.deloitte.com/content/dam/assets-shared/docs/services/tax/2026/dttl-tax-tanzaniahighlights-2026.pdf>
- <https://www.pwc.co.tz/assets/pdf/tanzania-tax-datacard-2026-2027.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Togo (TG)

**Research batch:** AFRICA-010 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** XOF
**Legal-source languages recorded:** French, Ewe, Kabye

**Local-jurisdiction scope:**

  - **units:**   - 5 regions and Grand Lomé; prefectures, communes
  - **legalEffect:** National OHADA, tax, labour and data rules apply. Communes administer local taxes, business permits and land-use approvals; regional and sectoral permits may vary.
  - **jurisdictionCaptureRequired:**   - region
  - prefecture
  - commune
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local taxes and permits must be captured by commune; national tax rules remain central.

### Business registration and formation

- **authorities:**   - Centre de Formalités des Entreprises (CFE)
  - Office Togolais des Recettes
  - Agence de Promotion des Investissements et de la Zone Franche
- **framework:**   - OHADA Uniform Acts
  - Investment Code and national company registration laws
- **requirements:**   - Register entity through CFE/RCCM under OHADA and obtain tax identification.
  - Register with OTR and complete employer/social security registration.
  - Foreign investment incentives and free-zone eligibility require activity-specific approval.
  - Obtain municipal and sector licences.
- **Research status:** `cfe-ohada-and-otr-registration-framework-identified-current-procedure-pending`

### Tax obligations

- **authority:** Office Togolais des Recettes (OTR)
- **primaryLaw:**   - General Tax Code Law No. 2018-024 of 20 November 2018, as amended
  - Annual Finance Laws
  - Tax procedure and customs legislation
- **corporateIncomeTax:**   - **rate:** 27
  - **note:** 27% flat CIT on taxable profit, with no sector-specific rate under general law; minimum lump-sum tax of 1% of pre-tax turnover with a floor of XOF 20,000, payable even where there is no profit. The Finance Act 2026 made no change to the rate.
- **vat:**   - **standardRate:** 18
  - **note:** 18% single VAT rate; exports zero-rated with sector exemptions; 10% reduced rate for accommodation, catering and services of approved hotels/restaurants and tourist tour operators. Registration threshold is reported as both XOF 100m and XOF 60m - reconcile.
- **obligations:**   - OTR administers current General Tax Code, corporate/income tax, VAT, customs and local tax collection.
  - Tax Code Law 2018-024 is amended by annual Finance Laws; use 2026 edition and effective dates.
  - Confirm electronic invoicing, filing frequency, withholding, payroll and customs procedures from OTR circulars.
  - Register with the Centre de Formalites des Entreprises (CFE), which files with the RCCM and issues a combined card carrying the RCCM number, NIF tax ID and social-security number.
  - Register with the Togolese Revenue Office (OTR) for tax and VAT; VAT is mandatory above the turnover threshold and voluntary below it.
  - Comply with the minimum lump-sum tax of 1% of turnover (floor XOF 20,000) even at a loss.
  - Apply withholding taxes of 20% on services/royalties and 13% on dividends for non-residents, subject to treaty relief.
  - OHADA corporate law (Uniform Acts) governs forms (SA, SAS, SARL); branch duration limits apply.
- **Research status:** `2026 Finance Act and CGI reviewed; OTR registration and threshold variance pending`

### Payroll and social security

- **authorities:**   - Caisse Nationale de Sécurité Sociale (CNSS)
  - Caisse de Retraites du Togo (CRT)
  - OTR
- **framework:**   - Social Security Code and CNSS regulations
  - Labour Code and payroll tax rules
- **requirements:**   - Register covered employers and employees with CNSS and applicable pension/health schemes.
  - Operate payroll withholding and employer/employee contributions using current schedules.
  - Verify contribution rates, wage ceilings, expatriate coverage and monthly deadlines.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `cnss-and-pension-rates-and-remittance-calendar-pending`

### Employment, health and safety

- **framework:**   - Labour Code Law No. 2021-012 of 18 June 2021
  - Occupational health and safety and social dialogue regulations
- **requirements:**   - Comply with employment contracts, wages, working hours, leave, termination, collective relations and foreign-worker rules.
  - Apply workplace health, safety and accident reporting requirements.
  - Verify minimum wage orders, sectoral collective agreements and current implementing decrees.
- **Research status:** `2021-labour-code-identified-current-decrees-and-penalties-pending`

### Data protection and cyber

- **framework:**   - Law No. 2019-014 on protection of personal data
  - Law on cybersecurity and electronic transactions
- **authority:** Instance de Protection des Données à Caractère Personnel (IPDCP)
- **requirements:**   - Map controller formalities, data-subject rights, security, transfers and enforcement under Law 2019-014 and regulations.
  - Confirm regulator operational guidance, forms, authorisation and breach reporting requirements.
- **Research status:** `2019-data-protection-law-identified-current-implementation-and-guidance-pending`

### AML and beneficial ownership

- **framework:**   - WAEMU AML/CFT uniform law and national transposition; current version to verify
  - OHADA company beneficial ownership obligations
- **authorities:**   - CENTIF-Togo
  - BCEAO and sector regulators
- **requirements:**   - Map CDD, UBO, PEP, sanctions, record retention, internal controls and STR reporting.
  - Confirm current national AML transposition, CENTIF directives and company UBO filings.
- **Research status:** `aml-transposition-and-ubo-register-scope-pending`

### Accounting, audit and records

- **framework:**   - OHADA Uniform Acts and SYSCOHADA
- **requirements:**   - Maintain statutory books and annual accounts under SYSCOHADA.
  - Confirm audit thresholds, filing/publication and retention by entity form and size.
- **Research status:** `ohada-audit-thresholds-and-record-retention-pending`

### Sector, customs and environment

- **framework:**   - UEMOA/ECOWAS customs instruments
  - Environmental Code and mining, petroleum, telecom, banking and free-zone laws
- **requirements:**   - Apply regional customs classification, valuation, origin and import/export permits.
  - Mining, phosphate, port/logistics, telecom, banking, insurance and free-zone activities require licences.
  - Environmental assessment, land, water, waste and municipal permits are project/location dependent.
- **Research status:** `sector-and-commune-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - OTR tax audit and collection
  - CNSS contribution recovery
  - Labour inspection
  - IPDCP and CENTIF enforcement
  - Customs and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Exact penalties require current 2026 CGI and sector statute articles and effective dates.
- **Research status:** `sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain OTR consolidated CGI 2026 and Finance Law 2026 with rates, thresholds and due dates.
- Verify CNSS/CRT contributions and remittance calendar.
- Confirm Labour Code amendments, minimum wage and OHS decrees.
- Verify IPDCP implementation, registration and international transfer rules.
- Confirm WAEMU AML transposition, CENTIF guidance and UBO filings.
- Map commune permits, free-zone, mining and environmental approvals.
- VAT registration threshold is reported as both XOF 60m and XOF 100m; confirm the current Finance Act figure.
- Confirm the 10% reduced VAT rate for hotels/restaurants/tour operators against the CGI text and any 2026 change.
- Treat OHADA Uniform Act versions as versioned; branch duration and formation formalities differ by form.

### Source URLs recorded in the profile

- <https://otr.tg/>
- <https://uggcafrica.com/wp-content/uploads/2026/07/UGGC_Africa_Country_Factsheet_Togo_2026_PDF-design.pdf>
- <https://www.intercom.tg/en/reglementations/textes/code-general-impots-togo>
- <https://www.pwc.com/gh/en/assets/pdf/2026-togo-tax-facts-and-figures.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Tunisia (TN)

**Research batch:** AFRICA-010 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** TND
**Legal-source languages recorded:** Arabic, French

**Local-jurisdiction scope:**

  - **units:**   - 24 governorates; delegations and municipalities
  - **legalEffect:** National tax, company, labour, data and AML laws apply. Municipalities administer local taxes, trading permits, planning and premises permissions; sector and offshore regimes have distinct rules.
  - **jurisdictionCaptureRequired:**   - governorate
  - delegation
  - municipality
  - businessAddress
  - regulatedActivity
  - offshoreOrOnshore
  - **subnationalRuleStatus:** Municipal fees and offshore/onshore rules require location and legal regime capture.

### Business registration and formation

- **authorities:**   - Agence de Promotion de l'Industrie et de l'Innovation (APII)
  - Registre National des Entreprises (RNE)
  - Tunisia Investment Authority
- **framework:**   - Companies Code
  - Investment Law No. 2016-71
  - RNE and commercial registration laws
- **requirements:**   - Register legal entity with RNE and obtain tax identification and business registration.
  - Foreign investment and offshore regime must be classified under Investment Law and sector restrictions.
  - Register employees with CNSS and obtain municipal/sector licences.
  - Maintain statutory annual filings and beneficial ownership particulars as required.
- **Research status:** `rné-and-investment-registration-framework-identified-current-filing-procedures-pending`

### Tax obligations

- **authority:** Direction Générale des Impôts (DGI) / Ministry of Finance
- **primaryLaw:**   - Code de l'Impôt sur le Revenu des Personnes Physiques et de l'Impôt sur les Sociétés
  - Code de la TVA
  - Loi de Finances 2026 and annual Finance Laws
  - Tax procedures and customs code
- **corporateIncomeTax:**   - **rate:** 20
  - **note:** 20% general rate since the 2025 Finance Act (raised from 15%); 10% for certain activities; 35% for telecoms, car dealers and large retail; 40% for banks, finance and insurance; minimum tax 0.2% of local turnover. A 4% permanent contribution applies to banks, financial institutions, insurers, telecoms and car dealers (minimum TND 10,000), plus a social solidarity contribution of 4% (3% for others).
- **vat:**   - **standardRate:** 19
  - **note:** 19% standard; 13% and 7% reduced rates for designated operations; registration/transfer stamps and 0.5% contract registration apply.
- **obligations:**   - Register for applicable corporate tax, personal income tax, VAT, withholding, payroll, stamp and customs duties.
  - Apply onshore/offshore regime, incentives and sector-specific tax treatment correctly.
  - Use current 2026 Finance Law, tax calendar and electronic filing notices; do not reuse older rates without checking amendments.
  - Register with the National Business Register (RNE) and obtain the tax ID; the SARL/SUARL registration fee is published at TND 50.
  - File corporate tax and the 0.2% minimum tax; comply with the 4% permanent contribution for the listed sectors.
  - Register for VAT at 19% and apply the 13%/7% reduced rates by transaction.
  - Apply non-resident withholding: 15% services/royalties, 10% dividends and 20% interest (25% for privileged regimes), subject to treaty relief.
- **Research status:** `2026 Finance Act and tax code reviewed; RNE registration and sector schedules still to be transcribed`

### Payroll and social security

- **authorities:**   - Caisse Nationale de Sécurité Sociale (CNSS)
  - Caisse Nationale de Retraite et de Prévoyance Sociale (CNRPS)
  - DGI
- **framework:**   - Social Security Code and CNSS regulations
  - Labour Code and payroll withholding rules
- **requirements:**   - Register private sector employers/employees with CNSS; public sector has separate CNRPS coverage.
  - Apply employer/employee contributions by branch, wage ceiling and category.
  - Operate payroll tax withholding and annual declarations; verify current contribution rates and due dates.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `cnss-cnrps-rates-and-payroll-calendar-pending`

### Employment, health and safety

- **framework:**   - Labour Code promulgated by Law No. 66-27 of 30 April 1966, as amended
  - Occupational health and safety regulations
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, collective bargaining and foreign worker permits.
  - Apply occupational safety, workplace medicine, accident reporting and inspection requirements.
  - Verify current minimum wage decrees and sectoral collective agreements.
- **Research status:** `labour-code-amendments-wage-orders-and-osh-rules-pending`

### Data protection and cyber

- **framework:**   - Organic Law No. 2004-63 of 27 July 2004 on protection of personal data
  - Electronic communications and cybercrime legislation
- **authority:** Instance Nationale de Protection des Données Personnelles (INPDP)
- **requirements:**   - Map declarations/authorisations, data-subject rights, security, data transfers and regulator powers under Organic Law 2004-63.
  - Verify current implementing decrees, cross-border transfer approvals and breach reporting requirements.
- **Research status:** `2004-data-protection-law-identified-current-regulator-procedures-pending`

### AML and beneficial ownership

- **framework:**   - Organic Law No. 2015-26 on combating terrorism and money laundering, as amended
  - Companies Code and RNE beneficial ownership declarations
- **authorities:**   - Commission Tunisienne des Analyses Financières (CTAF)
  - Central Bank of Tunisia and sector supervisors
- **requirements:**   - Map CDD, UBO, PEP, sanctions, records, internal controls and STR reporting.
  - Verify current CTAF directives, company UBO declaration and update requirements.
- **Research status:** `aml-framework-and-ubo-filing-scope-pending`

### Accounting, audit and records

- **framework:**   - Companies Code
  - Tunisian accounting standards (Système Comptable des Entreprises) and audit legislation
- **requirements:**   - Maintain statutory books and annual financial statements under Tunisian accounting standards.
  - Audit thresholds, auditor eligibility, filing and retention depend on legal form and sector; confirm current requirements.
- **Research status:** `accounting-audit-thresholds-and-retention-rules-pending`

### Sector, customs and environment

- **framework:**   - Customs Code
  - Investment Law 2016-71
  - Environmental protection and EIA laws; sector codes
- **requirements:**   - Apply customs duties, origin, valuation, import/export permits and offshore regime requirements.
  - Banking, insurance, telecom, energy, mining, tourism, health and transport require licences.
  - Environmental impact assessment, land and municipal permits depend on project and site.
- **Research status:** `sector-and-offshore-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - DGI tax audit, assessment, penalties and appeals
  - CNSS/CNRPS contribution recovery
  - Labour inspection
  - INPDP data protection enforcement
  - CTAF and sector AML supervision
  - Customs and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** No penalty values enabled until 2026 Finance Law and current consolidated code are reconciled.
- **Research status:** `2026-sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain 2026 Finance Law and consolidated income/VAT codes with current rates and deadlines.
- Verify CNSS/CNRPS rates, wage ceilings and payment calendar.
- Confirm Labour Code amendments, minimum wage and OHS regulations.
- Verify INPDP authorisations and cross-border transfer requirements.
- Confirm CTAF AML directives and RNE beneficial ownership filings.
- Map onshore/offshore regimes, municipal charges and sector/environmental permits.
- Confirm the RNE fee (TND 50) and whether it is current for each legal form.
- Confirm the 4% permanent contribution base, minimum and whether it is deductible.
- Sector-specific 10/35/40% rates must be mapped by activity, not by a single corporate rate.

### Source URLs recorded in the profile

- <https://taxsummaries.pwc.com/tunisia/corporate/other-taxes>
- <https://uggcafrica.com/wp-content/uploads/2026/09/UGGC_Africa_Country_Factsheet_Tunisia_2026_PDF-design.pdf>
- <https://www.registre-entreprises.tn/>
- <https://www.tia.gov.tn/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Uganda (UG)

**Research batch:** AFRICA-011 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** UGX
**Legal-source languages recorded:** English, Swahili

**Local-jurisdiction scope:**

  - **units:**   - 4 regions; 135 districts and cities; local governments
  - **legalEffect:** National company, tax, labour and data laws apply. Local governments administer trading licences, property rates, local service taxes, planning and local fees; district schedules vary.
  - **jurisdictionCaptureRequired:**   - region
  - districtOrCity
  - subCounty
  - businessAddress
  - regulatedActivity
  - **subnationalRuleStatus:** Local government tax and permit schedules must be captured by district/city.

### Business registration and formation

- **authorities:**   - Uganda Registration Services Bureau (URSB)
  - Uganda Investment Authority
  - Uganda Revenue Authority (URA)
- **framework:**   - Companies Act 2012
  - Investment Code Act 2019
  - Beneficial ownership and company regulations
- **requirements:**   - Register company with URSB and file beneficial ownership information as required.
  - Obtain TIN and register with URA for applicable taxes; obtain trading licence from local authority.
  - Foreign investment and sector licensing requirements must be checked with UIA and sector regulators.
  - Register eligible employees with NSSF and obtain workplace and local permits.
- **Research status:** `ursb-company-registration-and-ura-tax-framework-identified-current-filing-workflow-pending`

### Tax obligations

- **authority:** Uganda Revenue Authority (URA) and local government revenue authorities
- **primaryLaw:**   - Income Tax Act Cap. 340/338 as amended; Income Tax Amendment Act 2026
  - VAT Act Cap. 349 and amendments
  - Tax Procedures Code Act 2014
  - Excise Duty Act 2014 and Finance Acts
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% of chargeable income for companies and bodies of persons; capital gains included at 30%; stamp duty 0.5% on incorporation and capital increases; VAT registration threshold raised to UGX 300 million from 1 July 2026 (75 million in any three months).
- **vat:**   - **standardRate:** 18
  - **note:** 18% standard; exports zero-rated; registration threshold UGX 300m annual or UGX 75m in three months from 1 July 2026; monthly returns filed by the 15th.
- **obligations:**   - URA notice states Income Tax Amendment Act 2026 and Excise Duty Amendment Act 2026 were assented to with commencement 1 July 2026.
  - URA warns PAYE, excise, withholding and VAT returns may require adjustments for July/August 2026 and onward.
  - Register for applicable income tax, VAT, PAYE, withholding, excise, stamp duty and customs obligations.
  - Local government taxes and trading licences must be managed separately from URA national taxes.
  - Register with the Uganda Registration Services Bureau (URSB) for a certificate of registration or incorporation.
  - Obtain a TIN from the Uganda Revenue Authority and register for corporate tax, PAYE and VAT where thresholds are met.
  - File monthly VAT by the 15th and comply with PAYE/withholding remittances.
  - Register employers with the NSSA and comply with the 0.5% stamp duty on incorporation and capital increases.
  - Register for the Tourism Levy where applicable and maintain accounting records for annual returns.
- **Research status:** `2026 income tax and excise amendments identified; URSB/URA filing calendar and threshold change to be transcribed`

### Payroll and social security

- **authorities:**   - National Social Security Fund (NSSF)
  - URA for PAYE
- **framework:**   - NSSF Act Cap. 230, as amended in 2022
  - Income Tax Act PAYE provisions
- **requirements:**   - Register covered employers and employees with NSSF and remit statutory standard contributions.
  - NSSF Act amendments commenced in stages in 2022; determine employee coverage and exemptions using current Act.
  - Operate PAYE and payroll returns; URA 2026 amendment notice identifies affected PAYE declarations.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `nssf-contribution-rates-and-current-payroll-deadlines-pending`

### Employment, health and safety

- **framework:**   - Employment Act 2006, amended by Employment (Amendment) Act 2026 (Act 10 of 2026)
  - Labour Unions Act and Occupational Safety and Health Act 2006
- **requirements:**   - Apply Employment Act current version dated 5 June 2026 including 2026 amendment.
  - Comply with wages, working time, leave, termination, employee records, dispute and foreign-worker provisions.
  - Apply workplace safety, registration, accident reporting and inspection obligations.
- **Research status:** `2026-employment-amendment-identified-article-level-obligations-and-wage-orders-pending`

### Data protection and cyber

- **framework:**   - Data Protection and Privacy Act 2019 (Cap. 97)
  - Data Protection and Privacy Regulations 2021 and cybercrime laws
- **authority:** Personal Data Protection Office (PDPO) within National Information Technology Authority-Uganda (NITA-U)
- **requirements:**   - Register data collectors/controllers/processors as required and comply with lawful processing, data subject rights, security and cross-border transfer safeguards.
  - Designate DPO where required and comply with breach notification and annual compliance obligations under Act and regulations.
  - Verify current PDPO registration guidance and transfer adequacy rules.
- **Research status:** `2019-data-protection-law-and-authority-identified-current-registration-and-breach-guidance-pending`

### AML and beneficial ownership

- **framework:**   - Anti-Money Laundering Act 2013 and amendments, including 2023 regulations
  - Companies Act and beneficial ownership filing requirements
- **authorities:**   - Financial Intelligence Authority (FIA)
  - Bank of Uganda and sector regulators
- **requirements:**   - Map CDD, UBO, PEP, sanctions, record keeping, internal controls and suspicious transaction reporting for accountable persons.
  - Confirm company beneficial ownership filings and current URSB registry requirements.
  - Apply current FIA AML regulations and sector guidance.
- **Research status:** `aml-framework-and-ubo-filing-rules-pending-current-consolidation`

### Accounting, audit and records

- **framework:**   - Companies Act 2012
  - Accountants Act and ICPAU standards; IFRS/IFRS for SMEs
- **requirements:**   - Maintain statutory books, registers and annual financial statements.
  - Audit exemptions and thresholds depend on company classification, public interest and sector.
  - Confirm annual returns, financial statements filing and retention.
- **Research status:** `audit-threshold-and-record-retention-matrix-pending`

### Sector, customs and environment

- **framework:**   - EAC Customs Management Act
  - National Environment Act 2019
  - Mining, petroleum, banking, telecom and sector statutes
- **requirements:**   - Apply EAC customs classification, valuation, origin and import/export permit requirements.
  - Mining, oil and gas, banking, insurance, telecom, health, gaming and construction require licences.
  - Environmental impact assessment, waste, land, water and local planning approvals vary by project and district.
- **Research status:** `sector-and-district-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - URA audits, assessment, penalties and tax appeals
  - NSSF contribution recovery
  - Labour inspection
  - PDPO data protection enforcement
  - FIA AML supervision
  - Customs and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** 2026 amendments require current effective-date and article-level penalty mapping.
- **Research status:** `2026-sanctions-and-appeals-matrix-pending`

### Open verification items

- Transcribe Income Tax Amendment Act 2026 and Excise Duty Amendment Act 2026 into tax engines.
- Verify VAT, withholding, PAYE and 2026 filing calendars.
- Confirm NSSF rates, contribution ceilings and remittance deadlines.
- Map Employment Act 2026 amendment, minimum wage and OSH obligations.
- Verify PDPO registration, DPO, breach and cross-border transfer requirements.
- Confirm FIA AML rules, URSB beneficial ownership filings and sector directives.
- Map district/city local taxes, trading licences and sector/environmental permits.
- Confirm the UGX 300m annual / 75m three-month VAT threshold is in force from the stated date and for all categories.
- Confirm URSB fees and whether a local director or shareholding is required for each foreign-investor structure.
- One source cites a US$4,700 income threshold inconsistent with the UGX-based regime; disregard unless reconciled.

### Source URLs recorded in the profile

- <https://taxsummaries.pwc.com/uganda/corporate/other-taxes>
- <https://ulii.org/en/akn/ug/act/1985/8/eng%402024-12-23>
- <https://ulii.org/en/akn/ug/act/2006/6/eng%402026-06-05>
- <https://ulii.org/en/akn/ug/act/2019/9/eng%402023-12-31>
- <https://ura.go.ug/download-category/laws-and-acts/>
- <https://ura.go.ug/en/effective-date-of-the-income-tax-amendment-act-2026-and-the-excise-duty-amendment-act-2026/>
- <https://ura.go.ug/storage/2026/01/REAL-ESTATE-SECTOR-FY-2025-26.pdf>
- <https://ursb.go.ug/>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Zambia (ZM)

**Research batch:** AFRICA-011 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** ZMW
**Legal-source languages recorded:** English

**Local-jurisdiction scope:**

  - **units:**   - 10 provinces; districts, cities, municipalities and councils
  - **legalEffect:** National tax and company laws apply. Local authorities impose business levies, property rates, trading licences and planning/building permits; mining and special economic zone rules may differ.
  - **jurisdictionCaptureRequired:**   - province
  - district
  - localAuthority
  - businessAddress
  - regulatedActivity
  - miningLicenceArea
  - **subnationalRuleStatus:** Council-level fees and permits vary; capture local authority and current annual fee schedule.

### Business registration and formation

- **authorities:**   - Patents and Companies Registration Agency (PACRA)
  - Zambia Development Agency (ZDA)
  - Zambia Revenue Authority (ZRA)
- **framework:**   - Companies Act No. 10 of 2017
  - Business Regulatory Act and investment legislation
  - Beneficial ownership provisions and PACRA rules
- **requirements:**   - Register company with PACRA and file beneficial ownership particulars under current rules.
  - Obtain TPIN and register tax types with ZRA; obtain council business levy/trading permit.
  - Foreign investors should confirm ZDA registration, investment incentives and reserved activities.
  - Register employees with NAPSA and other mandatory social schemes.
- **Research status:** `pacra-company-registration-and-zra-framework-identified-current-ubo-and-investment-conditions-pending`

### Tax obligations

- **authority:** Zambia Revenue Authority (ZRA)
- **primaryLaw:**   - Income Tax Act Cap. 323, consolidated through 2025 plus 2026 amendments
  - Value Added Tax Act Cap. 331 and 2026 changes
  - Customs and Excise Act Cap. 322
  - 2026 Budget and Finance Acts
- **corporateIncomeTax:**   - **rate:** 30
  - **note:** 30% standard; 35% telecommunications; 15% tourism, farming/agro-processing and public benefit organisations; 10% organic/chemical fertiliser manufacturing and non-traditional export farming; 0% ceramic products; 20% copper-cathode value addition; mining 30%; 5% turnover tax for turnover above ZMW 30,000 up to ZMW 5 million; minimum alternative tax 1% of turnover from 1 January 2026.
- **vat:**   - **standardRate:** 16
  - **note:** 16% standard; 0% reduced; registration threshold ZMW 800,000 annual or ZMW 200,000 per quarter; voluntary registration for ZMW 400,000-800,000.
- **obligations:**   - ZRA 2026 Budget Highlights summarises amendments to tax laws for 2026 and distinguishes measures requiring parliamentary approval from measures effective as announced.
  - Register TPIN and applicable income tax, VAT, withholding, PAYE, turnover and customs obligations.
  - Use enacted 2026 legislation and statutory commencement, not every budget proposal as law.
  - Confirm e-invoicing/Smart Invoice requirements, filing cadence and payment deadlines from ZRA current notices.
  - Register with the Patents and Companies Registration Agency (OPC) for a private company (minimum nominal capital ZMW 20,000; two directors, at least one resident; company secretary except small private companies).
  - Register with the Zambia Revenue Authority for a single taxpayer identification number and VAT where thresholds are met.
  - Register employers with NAPSA and comply with the 1% skills development levy, 1% NHIF and tourism levy where applicable.
  - Register with the local municipal council for a business/trading licence and pay the business levy; obtain fire clearance.
  - Apply the 1% minimum alternative tax and the 5% turnover tax band where applicable.
- **Research status:** `2026 budget and tax statutes reviewed; OPC registration fees and minimum alternative tax commencement to be transcribed`

### Payroll and social security

- **authorities:**   - National Pension Scheme Authority (NAPSA)
  - Workers' Compensation Fund Control Board
  - ZRA for PAYE
- **framework:**   - National Pension Scheme Act No. 40 of 1996, as amended
  - Workers' Compensation Act No. 10 of 1999
  - Income Tax Act PAYE provisions
- **requirements:**   - Register employers and eligible employees with NAPSA and remit contributions using current wage ceiling and contribution schedule.
  - Register with Workers' Compensation Fund and comply with assessments and accident reporting.
  - Operate PAYE and payroll reporting with ZRA; verify rates, ceilings and due dates.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `napsa-and-workers-compensation-contribution-schedules-pending`

### Employment, health and safety

- **framework:**   - Employment Code Act No. 3 of 2019
  - Occupational Health and Safety Act No. 36 of 2010
  - Workers' Compensation Act
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, collective relations and foreign worker rules.
  - Apply OHS workplace requirements, inspections and accident reporting.
  - Verify current minimum wage orders, sector-specific rules and amendments.
- **Research status:** `employment-code-and-osh-framework-identified-current-wage-orders-pending`

### Data protection and cyber

- **framework:**   - Data Protection Act No. 3 of 2021
  - Cyber Security and Cyber Crimes Act No. 2 of 2021
- **authority:** Data Protection Commissioner / Office of the Data Protection Commissioner
- **requirements:**   - Register data controllers/processors where required and comply with processing principles, rights, security, DPO, breach and cross-border transfer provisions.
  - Verify regulations, registration categories, transfer approvals and regulator enforcement guidance.
- **Research status:** `2021-data-protection-statute-identified-implementation-rules-pending`

### AML and beneficial ownership

- **framework:**   - Financial Intelligence Centre Act No. 46 of 2010, as amended
  - Prohibition and Prevention of Money Laundering Act No. 14 of 2001 and amendments
  - Companies Act beneficial ownership provisions
- **authorities:**   - Financial Intelligence Centre
  - Bank of Zambia and sector supervisors
- **requirements:**   - Map CDD, UBO, PEP, sanctions, records, internal controls and STR reporting for accountable institutions.
  - Confirm PACRA beneficial ownership filing and update requirements.
  - Apply current FIC directives and sector regulations.
- **Research status:** `aml-and-beneficial-ownership-filing-rules-pending`

### Accounting, audit and records

- **framework:**   - Companies Act No. 10 of 2017
  - Accountants Act and Zambia Institute of Chartered Accountants standards; IFRS/IFRS for SMEs
- **requirements:**   - Maintain statutory books, registers and annual financial statements.
  - Audit requirements and thresholds depend on company type, size, public interest and regulated status.
  - Confirm annual returns, filing and retention obligations.
- **Research status:** `audit-threshold-and-record-retention-matrix-pending`

### Sector, customs and environment

- **framework:**   - Customs and Excise Act and COMESA/SADC trade instruments
  - Environmental Management Act No. 12 of 2011
  - Mines and Minerals Development Act and sector laws
- **requirements:**   - Apply customs classification, valuation, origin and import/export permits.
  - Mining, energy, financial services, telecom, health, gaming and transport require sector licences and reporting.
  - Environmental assessment, mine closure, water, waste and local council planning approvals depend on site.
- **Research status:** `sector-and-local-authority-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - ZRA tax audit, assessment, penalties and appeals
  - PACRA company filing and UBO enforcement
  - NAPSA and workers compensation contribution recovery
  - Data Protection Commissioner and FIC enforcement
  - Labour and environmental inspection
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** Current 2026 tax amendments and regulatory rules require article-level sanction mapping.
- **Research status:** `2026-tax-and-regulatory-sanctions-matrix-pending`

### Open verification items

- Obtain enacted 2026 Finance/Tax amendment Acts and reconcile with ZRA budget highlights.
- Transcribe current Income Tax and VAT rates, thresholds, exemptions and due dates.
- Verify NAPSA and Workers' Compensation rates and payroll deadlines.
- Confirm Data Protection Act regulations, registration, breach and transfer rules.
- Verify current AML amendments, FIC guidance and PACRA beneficial ownership filings.
- Map local council fees, mining licences, environmental permits and sector requirements.
- Confirm the 1% minimum alternative tax commenced 1 January 2026 and its interaction with turnover tax.
- Confirm OPC fees and the resident-director/company-secretary rules for small private companies.
- Mining and manufacturing rates vary by activity and charge year; map by activity rather than a single rate.

### Source URLs recorded in the profile

- <https://www.deloitte.com/content/dam/assets-shared/docs/services/tax/2026/dttl-tax-zambiahighlights-2026.pdf>
- <https://www.pacra.org.zm/>
- <https://www.undp.org/sites/g/files/zskgke326/files/2025-10/undp_kpmg_zambia_2026_national_budget_highlights.pdf>
- <https://www.zra.org.zm/>
- <https://www.zra.org.zm/wp-content/uploads/2026/11/2026-Budget-Highlights.pdf>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Zimbabwe (ZW)

**Research batch:** AFRICA-011 · **Research date recorded:** 2026-12-05 · **Status:** `draft-researched-profile-not-production-verified`

**Currency:** ZWG
**Legal-source languages recorded:** English, Shona, Ndebele

**Local-jurisdiction scope:**

  - **units:**   - 10 provinces; metropolitan provinces and local authorities; 92 districts
  - **legalEffect:** National tax and company law applies. Rural district councils and urban local authorities impose business licences, property rates, planning and service charges; special economic zones and mining regimes have specific rules.
  - **jurisdictionCaptureRequired:**   - province
  - district
  - localAuthority
  - businessAddress
  - regulatedActivity
  - specialEconomicZone
  - **subnationalRuleStatus:** Local authority fees, rates and permits vary by council and year; capture local authority and currency denomination.

### Business registration and formation

- **authorities:**   - Companies and Intellectual Property Office (CIPZ)
  - Zimbabwe Investment and Development Agency (ZIDA)
  - Zimbabwe Revenue Authority (ZIMRA)
- **framework:**   - Companies and Other Business Entities Act [Chapter 24:31]
  - Zimbabwe Investment and Development Agency Act
  - Beneficial ownership and company regulations
- **requirements:**   - Register company under Companies and Other Business Entities Act and file beneficial ownership details.
  - Obtain ZIMRA tax registration and relevant tax clearances; register for tax heads applicable to business.
  - Foreign investment and special economic zone incentives require ZIDA licensing and conditions.
  - Obtain local authority trading and premises permits and sector licences.
- **Research status:** `companies-and-other-business-entities-framework-identified-current-cipz-and-zida-filing-process-pending`

### Tax obligations

- **authority:** Zimbabwe Revenue Authority (ZIMRA)
- **primaryLaw:**   - Income Tax Act Chapter 23:06
  - VAT Act Chapter 23:12
  - Finance Act No. 7 of 2025 and 2026 measures
  - Customs and Excise Act Chapter 23:02
  - Tax Administration and Revenue Authority legislation
- **corporateIncomeTax:**   - **rate:** 25
  - **note:** 25% corporate income tax plus a 3% AIDS levy on tax payable, giving 25.75% effective; 15% for pension funds and qualifying BKPO foreign specialists; 20% on dividends from companies incorporated outside Zimbabwe; DMTT applies from 1 January 2026 to covered persons in groups with EUR 750m+ consolidated revenue in at least two of four preceding years, to reach a 15% effective rate.
- **vat:**   - **standardRate:** 15.5
  - **note:** 15.5% from 1 January 2026 (15% previously); compulsory registration above USD 25,000 taxable supplies per 12-month moving period; increased thresholds for Category C/D operators.
- **obligations:**   - ZIMRA Public Notice 50 of 2026 states Finance Act No. 7 of 2025 changes effective 1 January 2026 have been configured in TaRMS, including gaming operator tax, presumptive rental income tax and withholding tax on digital services.
  - ZIMRA official acts index lists Income Tax Act, VAT Act, Finance Acts and Customs and Excise Act; index currently shows consolidations to 1 December 2024, so 2025/2026 amendments must be applied separately.
  - ZIMRA rate page lists company/trust income tax at 25% but sector, export and special zone rates vary; verify current currency and Finance Act amendments before use.
  - VAT standard rate stated by ZIMRA at 15.5%; confirm effective date and any special rates/zero-rating changes.
  - Register with the Office of the Registrar of Companies (Companies and Intellectual Property Office) and obtain a certificate; private company registration is USD 60.
  - Register with ZIMRA for a Business Partner Number and register for CIT, PAYE and VAT above the threshold.
  - Register with NSSA and comply with 4.5% employer/employee contributions, 1% manpower development levy and 0.5% standards development levy.
  - Account for the 3% AIDS levy on tax payable and the DMTT where applicable.
  - Apply 20% CGT on immovable property and unlisted securities acquired on or after 22 February 2019; 15% CGWT at source.
- **Research status:** `Finance Act 7 of 2025 and ZIMRA rates reviewed; DMTT, CGT and registration fees to be transcribed`

### Payroll and social security

- **authorities:**   - National Social Security Authority (NSSA)
  - ZIMRA for PAYE and payroll withholding
- **framework:**   - National Social Security Authority Act Chapter 17:04
  - Pensions and Other Benefits Scheme regulations
  - Workers Compensation Insurance Fund
- **requirements:**   - Register employers and eligible employees with NSSA and remit contributions using current wage ceiling and statutory rates.
  - Register for Workers Compensation Insurance Fund and comply with accident reporting and premiums.
  - Operate PAYE, AIDS levy and other payroll deductions under current ZIMRA guidance; verify currency, rates and remittance calendar.
- **contributionRate:** Not stated in this draft; verify before relying on it.
- **Research status:** `nssa-and-wcif-rates-and-payroll-calendar-pending`

### Employment, health and safety

- **framework:**   - Labour Act Chapter 28:01, as amended
  - Occupational health and safety provisions and Factories and Works Act
  - National Social Security and Workers Compensation rules
- **requirements:**   - Comply with employment contracts, wages, hours, leave, termination, retrenchment, collective bargaining and foreign-worker rules.
  - Apply workplace health and safety, accident notification and workers compensation requirements.
  - Verify current minimum wage orders, sectoral collective agreements and currency-specific wage schedules.
- **Research status:** `labour-code-amendments-minimum-wage-and-osh-rules-pending`

### Data protection and cyber

- **framework:**   - Cyber and Data Protection Act [Chapter 12:07]
  - Postal and Telecommunications Act and cybercrime regulations
- **authority:** Postal and Telecommunications Regulatory Authority of Zimbabwe (POTRAZ) / Data Protection Authority
- **requirements:**   - Register data controllers where required and comply with lawful processing, data subject rights, security, DPO, breach notification and international transfer rules.
  - Confirm current regulations, registration forms, transfer approvals and regulator enforcement guidance.
- **Research status:** `cyber-and-data-protection-act-identified-current-regulations-and-authority-procedures-pending`

### AML and beneficial ownership

- **framework:**   - Money Laundering and Proceeds of Crime Act [Chapter 9:24]
  - Companies and Other Business Entities Act beneficial ownership provisions
  - Financial Intelligence Unit directives
- **authorities:**   - Financial Intelligence Unit
  - Reserve Bank of Zimbabwe and sector supervisors
- **requirements:**   - Map accountable institutions, CDD, beneficial owner, PEP, sanctions, records, internal controls and STR reporting.
  - File and update company beneficial ownership particulars under current company law and registry rules.
  - Apply FIU guidance and sectoral AML rules.
- **Research status:** `aml-and-company-ubo-framework-identified-current-fiu-directives-pending`

### Accounting, audit and records

- **framework:**   - Companies and Other Business Entities Act
  - Public Accountants and Auditors Act
  - Applicable IFRS/IFRS for SMEs and sector reporting
- **requirements:**   - Maintain statutory accounting books, registers and annual financial statements.
  - Audit and filing requirements depend on company type, public interest, size and regulated status.
  - Confirm annual returns, financial statement filing and retention periods.
- **Research status:** `audit-threshold-and-record-retention-matrix-pending`

### Sector, customs and environment

- **framework:**   - Customs and Excise Act
  - Environmental Management Act Chapter 20:27
  - Mines and Minerals Act and special economic zone laws
- **requirements:**   - Apply customs classification, valuation, origin, duties and import/export permits.
  - Mining, banking, insurance, telecom, energy, tourism, health and gaming require sector licences.
  - Environmental impact assessment, waste, water, mine closure and local authority planning permits apply by activity/site.
- **Research status:** `sector-and-local-authority-permit-matrix-pending`

### Enforcement and penalties

- **mechanisms:**   - ZIMRA tax audits, assessments, penalties and tax appeals
  - CIPZ company filing and UBO enforcement
  - NSSA/WCIF contribution recovery
  - POTRAZ data protection/cyber enforcement
  - FIU AML supervision
  - Labour and environmental enforcement
- **penaltyValues:** Not stated in this draft; verify before relying on it.
- **note:** 2026 TaRMS implementation and Finance Act 2025 amendments require provision-level penalty and currency review.
- **Research status:** `2026-amendment-aware-sanctions-and-appeals-matrix-pending`

### Open verification items

- Obtain Finance Act No. 7 of 2025 and all 2026 tax instruments, including current currency and tax denomination rules.
- Verify company income tax, VAT 15.5%, digital services withholding, presumptive rental and gaming taxes.
- Confirm NSSA/WCIF rates, wage ceilings, currency and monthly due dates.
- Verify Labour Act amendments, minimum wage orders and OHS rules.
- Confirm Cyber and Data Protection Act registration, breach and cross-border transfer regulations.
- Verify AML/FIU directives and company beneficial ownership filings.
- Map local authority fees, special economic zone incentives, mining and environmental permits.
- Confirm the DMTT scope and filing mechanism for the company's group revenue.
- Confirm the VAT threshold treatment for Category C/D operators and the currency of account (USD/ZiG).
- Registration fees and the one-stop OSISC process should be confirmed against current Companies Registry guidance.

### Source URLs recorded in the profile

- <https://wts-global.com/wts.com/publications/2026/investors-guide.pdf>
- <https://www.zida.co.zw/>
- <https://www.zimra.co.zw/domestic-taxes/corporate/tax-rates>
- <https://www.zimra.co.zw/domestic-taxes/vat/mechanics-of-vat>
- <https://www.zimra.co.zw/legislation/17-acts>
- <https://zimra.co.zw/public-notices?download=4539%3Apublic-notice-50-of-2026-new-2026-legislation-changes-deployed-in-tarms>

Source URLs are reproduced from the existing draft profile. This report generator does not fetch or independently validate them.

## Current profile inventory

- Country catalogue: 54 entries.
- Non-South-African profiles: 53 across 11 batches.
- Missing non-South-African profiles: none.
- Production-verified non-South-African legal modules: none; all remain gated as research-only.
- Government submission connectors: not activated by this work; each requires an official, supported authority interface and an approved credential/consent model.
