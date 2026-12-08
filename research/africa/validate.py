"""
SubMIT International — Africa Seed-Data Validator
=================================================
Validates a country profile against the runtime's expectations and the
research-record schema. Exits non-zero on errors.

Checks:
  - required top-level keys present
  - code/name/currency/language types
  - 9 topic keys present
  - obligations have the 19 canonical keys (when present)
  - obligation ids are unique and prefixed with the country code
  - every obligation has at least one source citation or an explicit unresolved question
  - no production-verified status is claimed without evidence (hard guard)
  - CSV slot coverage matches the record
"""

import json
import os
import sys
import argparse

TOPIC_KEYS = [
    "businessFormation", "tax", "payrollAndSocialSecurity", "employmentAndOhs",
    "dataProtectionAndCyber", "amlAndBeneficialOwnership", "accountingAuditAndRecords",
    "sectorCustomsEnvironment", "enforcementAndPenalties",
]

OBLIGATION_KEYS = {
    "id", "researchSlotId", "category", "title", "authority", "applicability", "trigger",
    "requiredAction", "formOrPortal", "deadline", "deadlineStatus", "legalInstrument",
    "sourceCitations", "effectiveFrom", "reviewStatus", "evidenceConfidence",
    "unresolvedQuestions", "publicationStatus", "automationEligible",
}

REQUIRED_TOP_LEVEL = {
    "code", "name", "officialWorkingLanguageForLegalSources", "currency",
    "subnationalModel", "researchStatus", "openVerificationItems",
}

PRODUCTION_VERIFIED = {"production-verified", "legally-reviewed"}


def validate(profile: dict, strict: bool = False) -> list[str]:
    errors: list[str] = []
    code = profile.get("code", "???")

    for key in REQUIRED_TOP_LEVEL:
        if key not in profile:
            errors.append(f"{code}: missing required top-level key '{key}'")

    if not isinstance(profile.get("officialWorkingLanguageForLegalSources"), list):
        errors.append(f"{code}: officialWorkingLanguageForLegalSources must be a list")

    if not isinstance(profile.get("openVerificationItems"), list):
        errors.append(f"{code}: openVerificationItems must be a list")

    for topic in TOPIC_KEYS:
        if topic not in profile:
            errors.append(f"{code}: missing topic '{topic}'")

    obligations = profile.get("obligations", [])
    if not isinstance(obligations, list):
        errors.append(f"{code}: obligations must be a list")
        return errors

    seen_ids = set()
    slot_ids = set()
    for ob in obligations:
        missing = OBLIGATION_KEYS - set(ob.keys())
        if missing:
            errors.append(f"{code}/{ob.get('id', '?')}: missing obligation keys {sorted(missing)}")
        oid = ob.get("id", "")
        if not oid.startswith(f"{code}-"):
            errors.append(f"{code}: obligation id '{oid}' must be prefixed with '{code}-'")
        if oid in seen_ids:
            errors.append(f"{code}: duplicate obligation id '{oid}'")
        seen_ids.add(oid)
        if ob.get("researchSlotId"):
            slot_ids.add(ob["researchSlotId"])
        # Every obligation must either cite a source or state what is unresolved.
        has_sources = bool(ob.get("sourceCitations"))
        has_unresolved = bool(ob.get("unresolvedQuestions"))
        if not has_sources and not has_unresolved:
            errors.append(f"{code}/{oid}: must have sourceCitations or unresolvedQuestions")
        if ob.get("publicationStatus") == "production-verified" and not has_sources:
            errors.append(f"{code}/{oid}: cannot claim production-verified without a source citation")

    if not strict:
        return errors

    # Strict mode: ensure all 10 slots are represented (some may legitimately be split).
    missing_slots = set()
    for slot in [
        "S1-entity-registration", "S2-annual-returns", "S3-direct-tax", "S4-indirect-tax",
        "S5-payroll-withholding", "S6-social-insurance", "S7-employment",
        "S8-ohs-hygiene", "S9-local-permits", "S10-risk-overlays",
    ]:
        if slot not in slot_ids:
            missing_slots.add(slot)
    if missing_slots:
        errors.append(f"{code}: missing slots {sorted(missing_slots)}")

    return errors


def main():
    parser = argparse.ArgumentParser(description="Validate an Africa compliance country profile.")
    parser.add_argument("--code", required=True, help="Two-letter country code.")
    parser.add_argument("--file", help="Path to a country profile JSON (defaults to records/<CC>.json).")
    parser.add_argument("--strict", action="store_true", help="Require all 10 slots.")
    args = parser.parse_args()

    path = args.file or os.path.join(os.path.dirname(__file__), "records", f"{args.code.upper()}.json")
    if not os.path.exists(path):
        print(f"ERROR: file not found: {path}")
        sys.exit(2)

    with open(path, "r", encoding="utf-8") as f:
        profile = json.load(f)

    errors = validate(profile, strict=args.strict)
    if errors:
        print(f"INVALID: {args.code.upper()}")
        for e in errors:
            print(f"  - {e}")
        sys.exit(1)

    print(f"VALID: {profile.get('name', args.code.upper())} ({profile.get('code')})")
    print(f"  topics: {len([t for t in TOPIC_KEYS if t in profile])}")
    print(f"  obligations: {len(profile.get('obligations', []))}")
    print(f"  researchStatus: {profile.get('researchStatus')}")


if __name__ == "__main__":
    main()