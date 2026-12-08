"""Shared helpers for building SubMIT Africa research records.

Record shape (research/africa/records/<CC>.json):
  {
    code, name, region, officialWorkingLanguageForLegalSources, currency,
    subnationalModel, localisation, researchStatus, openVerificationItems,
    topics: {...}, obligations: {slotId: {...}}
  }

Each obligation is a dict with the 19 canonical runtime keys. Use ob() to build one.
"""
import json
import os

RECORDS_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "records")


def ob(code, slot, title, *, authority, applicability, trigger, action,
       formOrPortal=None, deadline=None, deadline_status="",
       instrument="", sources=None, effective=None,
       review="official-guidance-checked-statutory-reconciliation-pending",
       confidence="medium", unresolved="", auto=False):
    """Build one obligation with the 19 canonical runtime keys."""
    return {
        "id": f"{code}-{slot}",
        "researchSlotId": slot,
        "category": slot.split("-")[0],
        "title": title,
        "authority": authority,
        "applicability": applicability,
        "trigger": trigger,
        "requiredAction": action,
        "formOrPortal": formOrPortal,
        "deadline": deadline,
        "deadlineStatus": deadline_status,
        "legalInstrument": instrument,
        "sourceCitations": sources or [],
        "effectiveFrom": effective,
        "reviewStatus": review,
        "evidenceConfidence": confidence,
        "unresolvedQuestions": unresolved,
        "publicationStatus": "research-only",
        "automationEligible": auto,
    }


def src(url, citation):
    return {"url": url, "citation": citation}


def base(code, name, region, langs, currency, sub_units, sub_effect, sub_capture,
         sub_status, admin_lang, topics, open_items):
    return {
        "code": code,
        "name": name,
        "region": region,
        "officialWorkingLanguageForLegalSources": langs,
        "currency": currency,
        "subnationalModel": {
            "units": sub_units,
            "legalEffect": sub_effect,
            "jurisdictionCaptureRequired": sub_capture,
            "subnationalRuleStatus": sub_status,
        },
        "localisation": {
            "administrativeLanguage": admin_lang,
            "translationStatus": "No certified legal translation is represented by this dataset.",
        },
        "researchStatus": "in-progress",
        "openVerificationItems": open_items,
        "topics": topics,
        "obligations": {},
    }


def topic(authorities=None, framework=None, requirements=None, source_urls=None,
          status="research-in-progress", note=None, **extra):
    """Build a flexible topic block for the 9-topic schema."""
    t = {"status": status}
    if authorities:
        t["authorities"] = authorities
    if framework:
        t["framework"] = framework
    if requirements:
        t["requirements"] = requirements
    if source_urls:
        t["sourceUrls"] = source_urls
    if note:
        t["note"] = note
    t.update(extra)
    return t


def save(record):
    path = os.path.join(RECORDS_DIR, f"{record['code'].upper()}.json")
    os.makedirs(RECORDS_DIR, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(record, f, ensure_ascii=False, indent=2)
    return path, len(record.get("obligations", [])), len(record.get("topics", {}))