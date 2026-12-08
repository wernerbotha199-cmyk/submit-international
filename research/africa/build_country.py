"""
SubMIT International — Africa Compliance Seed-Data Generator
============================================================
Builds country profile objects for submit-international-backend/src/data/compliance/
from a structured research record, in the exact schema the runtime expects.

Usage (from repo root):
    python research/africa/build_country.py --code KE --record research/africa/records/KE.json
    python research/africa/build_country.py --batch 002 --records research/africa/records/
    python research/africa/validate.py

The generated profile is merged into the existing batch JSON (or created if new).
Nothing here is legal advice; every record carries its own confidence and
open-verification fields so the runtime can keep research-only status honest.
"""

import argparse
import json
import os
import sys
from datetime import date, datetime, timezone

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DATA_DIR = os.path.join(REPO_ROOT, "submit-international-backend", "src", "data", "compliance")
RESEARCH_DIR = os.path.join(REPO_ROOT, "research", "africa")

# Ten minimum research slots, in order. Each maps to a topic category and a CSV slot id.
SLOTS = [
    ("S1", "entity-registration", "businessFormation"),
    ("S2", "annual-returns", "businessFormation"),
    ("S3", "direct-tax", "tax"),
    ("S4", "indirect-tax", "tax"),
    ("S5", "payroll-withholding", "payrollAndSocialSecurity"),
    ("S6", "social-insurance", "payrollAndSocialSecurity"),
    ("S7", "employment", "employmentAndOhs"),
    ("S8", "ohs-hygiene", "employmentAndOhs"),
    ("S9", "local-permits", "sectorCustomsEnvironment"),
    ("S10", "risk-overlays", "dataProtectionAndCyber"),
]

SLOT_TO_CATEGORY = {f"{s}-{r}": cat for s, r, cat in SLOTS}
SLOT_IDS = [f"{s}-{r}" for s, r, _ in SLOTS]

TOPIC_KEYS = [
    "businessFormation",
    "tax",
    "payrollAndSocialSecurity",
    "employmentAndOhs",
    "dataProtectionAndCyber",
    "amlAndBeneficialOwnership",
    "accountingAuditAndRecords",
    "sectorCustomsEnvironment",
    "enforcementAndPenalties",
]

# Reasonable defaults for fields that are always present.
DEFAULT_REVIEW_STATUS = "primary-source-review-pending"
DEFAULT_EVIDENCE_CONFIDENCE = "low"
DEFAULT_PUBLICATION_STATUS = "research-only"


def slugify(text: str) -> str:
    """Make a stable uppercase slug for obligation ids."""
    out = []
    for ch in text.upper():
        if ch.isalnum():
            out.append(ch)
        elif ch in " -_/.":
            out.append("-")
    return "".join(out).strip("-")


def make_obligation(code: str, slot_id: str, category: str, title: str, *, authority: str = "",
                   applicability: str = "", trigger: str = "", required_action: str = "",
                   form_or_portal: str = None, deadline: str = None, deadline_status: str = "",
                   legal_instrument: str = "", source_urls: list[str] | None = None,
                   source_citations: list[dict] | None = None, effective_from=None,
                   review_status: str = DEFAULT_REVIEW_STATUS, evidence_confidence: str = DEFAULT_EVIDENCE_CONFIDENCE,
                   unresolved_questions: str = "", automation_eligible: bool = False) -> dict:
    """Build one obligation record in the app's exact schema."""
    sources = list(source_citations or [])
    if not sources and source_urls:
        for url in source_urls:
            sources.append({"url": url, "citation": "Official source identified during research; verify current text before operational use."})

    slot_prefix = slot_id.split("-", 1)[0] if "-" in slot_id else slot_id
    return {
        "id": f"{code}-{slugify(slot_id)}",
        "researchSlotId": slot_id,
        "category": category,
        "title": title,
        "authority": authority,
        "applicability": applicability,
        "trigger": trigger,
        "requiredAction": required_action,
        "formOrPortal": form_or_portal or None,
        "deadline": deadline or None,
        "deadlineStatus": deadline_status,
        "legalInstrument": legal_instrument,
        "sourceCitations": sources,
        "effectiveFrom": effective_from,
        "reviewStatus": review_status,
        "evidenceConfidence": evidence_confidence,
        "unresolvedQuestions": unresolved_questions,
        "publicationStatus": DEFAULT_PUBLICATION_STATUS,
        "automationEligible": automation_eligible,
    }


def build_country(record: dict) -> dict:
    """
    Build a country profile from a research record.

    Record shape (research/africa/records/<CC>.json):
    {
      "code": "KE",
      "name": "Kenya",
      "region": "Eastern Africa",
      "officialWorkingLanguageForLegalSources": ["English", "Swahili"],
      "currency": "KES",
      "subnationalModel": {...},
      "topics": {
        "businessFormation": {"authorities": [...], "framework": [...], "requirements": [...], "sourceUrls": [...], "status": "..."},
        ...
      },
      "obligations": {
        "S1-entity-registration": { ...obligation field overrides... },
        ...
      },
      "researchStatus": "in-progress",
      "openVerificationItems": [...]
    }
    """
    code = record["code"].upper()
    name = record["name"]

    # Build the 9 topic profiles. If a topic has no record, emit an explicit
    # research-only placeholder rather than silently omitting it.
    topics = {}
    for topic in TOPIC_KEYS:
        t = (record.get("topics") or {}).get(topic)
        if not t:
            topics[topic] = {
                "status": "research-in-progress",
                "requirements": [],
                "note": "No verified research recorded for this topic yet.",
            }
            continue
        # Normalise to the app's flexible topic schema (authorities vs authority,
        # sourceUrls, framework, requirements, status, plus any domain-specific keys).
        out = dict(t)
        out.setdefault("status", "research-in-progress")
        topics[topic] = out

    # Build obligations from the 10 slots. Include only slots with real content;
    # placeholders are not emitted so the runtime does not mistake absence for a rule.
    obligations = []
    for slot_code, slot_slug, category in SLOTS:
        slot_id = f"{slot_code}-{slot_slug}"
        override = (record.get("obligations") or {}).get(slot_id)
        if not override:
            continue
        # Required fields: title at minimum. Everything else is optional but should be filled.
        title = override.get("title") or f"{slot_code} {slot_slug.replace('-', ' ')}"
        obligations.append(make_obligation(
            code=code,
            slot_id=slot_id,
            category=override.get("category", category),
            title=title,
            authority=override.get("authority", ""),
            applicability=override.get("applicability", ""),
            trigger=override.get("trigger", ""),
            required_action=override.get("requiredAction", override.get("required_action", "")),
            form_or_portal=override.get("formOrPortal", override.get("form_or_portal")),
            deadline=override.get("deadline"),
            deadline_status=override.get("deadlineStatus", override.get("deadline_status", "")),
            legal_instrument=override.get("legalInstrument", override.get("legal_instrument", "")),
            source_urls=override.get("sourceUrls", override.get("source_urls")),
            source_citations=override.get("sourceCitations", override.get("source_citations")),
            effective_from=override.get("effectiveFrom", override.get("effective_from")),
            review_status=override.get("reviewStatus", override.get("review_status", DEFAULT_REVIEW_STATUS)),
            evidence_confidence=override.get("evidenceConfidence", override.get("evidence_confidence", DEFAULT_EVIDENCE_CONFIDENCE)),
            unresolved_questions=override.get("unresolvedQuestions", override.get("unresolved_questions", "")),
            automation_eligible=override.get("automationEligible", override.get("automation_eligible", False)),
        ))

    profile = {
        "code": code,
        "name": name,
        "officialWorkingLanguageForLegalSources": record.get("officialWorkingLanguageForLegalSources", []),
        "currency": record.get("currency", ""),
        "subnationalModel": record.get("subnationalModel", {
            "units": "Not yet specified in the research record.",
            "legalEffect": "National rules presumed; subnational variation not yet researched.",
            "jurisdictionCaptureRequired": [],
            "subnationalRuleStatus": "Not researched.",
        }),
        "localisation": record.get("localisation", {
            "administrativeLanguage": record.get("officialWorkingLanguageForLegalSources", []),
            "translationStatus": "No legal translation is represented as certified by this dataset.",
        }),
        "researchStatus": record.get("researchStatus", "in-progress"),
        "openVerificationItems": record.get("openVerificationItems", []),
        "topics": topics,
    }

    # Include only the topic keys that exist in the app's schema (kept for compatibility).
    # The app reads topic keys directly; we store them flat as the batch format requires.
    flat = {k: v for k, v in profile["topics"].items()}
    profile.pop("topics")
    profile.update(flat)

    if obligations:
        profile["obligations"] = obligations

    return profile


def find_batch_file(batch_id: str) -> str:
    return os.path.join(DATA_DIR, f"africa-batch-{batch_id}.json")


def upsert_country(batch_id: str, profile: dict) -> str:
    """Insert or update a country in a batch JSON file. Returns 'created' or 'updated'."""
    path = find_batch_file(batch_id)
    if os.path.exists(path):
        with open(path, "r", encoding="utf-8") as f:
            batch = json.load(f)
        for i, c in enumerate(batch.get("countries", [])):
            if c.get("code") == profile["code"]:
                batch["countries"][i] = profile
                action = "updated"
                break
        else:
            batch.setdefault("countries", []).append(profile)
            action = "created"
    else:
        batch = {
            "schemaVersion": "1.1.0",
            "batch": f"AFRICA-{batch_id}",
            "researchAsOf": date.today().isoformat(),
            "releaseStatus": "research-in-progress",
            "publicationPolicy": "Research draft only. Production activation requires clause-level primary-source review, commencement confirmation and local counsel sign-off.",
            "countries": [profile],
            "subnationalCoveragePolicy": "Local authority by-laws and permit schedules require location-specific primary-source verification.",
        }
        action = "created"

    # Keep countries sorted by code for deterministic diffs.
    batch["countries"] = sorted(batch["countries"], key=lambda c: c.get("code", ""))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(batch, f, ensure_ascii=False, indent=2)
    return action


def load_record(code: str, records_dir: str) -> dict:
    path = os.path.join(records_dir, f"{code.upper()}.json")
    if not os.path.exists(path):
        raise FileNotFoundError(f"Research record not found: {path}")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


def main():
    parser = argparse.ArgumentParser(description="Build an Africa compliance country profile from a research record.")
    parser.add_argument("--code", help="Two-letter country code (e.g. KE).")
    parser.add_argument("--batch", help="Three-digit batch id (e.g. 002).")
    parser.add_argument("--records", default=os.path.join(RESEARCH_DIR, "records"), help="Directory of <CC>.json research records.")
    parser.add_argument("--print", dest="print_only", action="store_true", help="Print the profile instead of writing.")
    args = parser.parse_args()

    code = (args.code or "").upper()
    if not code:
        parser.error("--code is required (or use --batch with a records directory)")

    record = load_record(code, args.records)
    profile = build_country(record)

    if args.print_only:
        print(json.dumps(profile, ensure_ascii=False, indent=2))
        return

    batch_id = args.batch
    if not batch_id:
        # Infer the batch from the existing file containing the country, else default 001.
        batch_id = "001"
        for n in range(1, 12):
            p = find_batch_file(f"{n:03d}")
            if os.path.exists(p):
                with open(p, "r", encoding="utf-8") as f:
                    b = json.load(f)
                if any(c.get("code") == code for c in b.get("countries", [])):
                    batch_id = f"{n:03d}"
                    break

    action = upsert_country(batch_id, profile)
    print(f"{action.upper()}: {profile['code']} ({profile['name']}) -> africa-batch-{batch_id}.json")
    print(f"  obligations: {len(profile.get('obligations', []))}")
    print(f"  topics: {sum(1 for t in TOPIC_KEYS if t in profile)}")


if __name__ == "__main__":
    main()