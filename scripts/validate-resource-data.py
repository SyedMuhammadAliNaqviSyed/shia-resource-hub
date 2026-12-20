#!/usr/bin/env python3
"""Validate Shia Resource Hub resource data before GitHub Pages deployment."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA_FILES = [
    "resources.json",
    "additional-resources.json",
    "research-resources.json",
    "urdu-south-asia-resources.json",
    "expansion-batch-01.json",
    "expansion-batch-02.json",
    "expansion-batch-03.json",
    "expansion-batch-04-iran.json",
]
errors: list[str] = []
resources: list[dict] = []
seen: set[str] = set()


def load_json(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception as exc:  # noqa: BLE001
        errors.append(f"{path.relative_to(ROOT)}: invalid JSON ({exc})")
        return None


for filename in DATA_FILES:
    path = ROOT / "data" / filename
    records = load_json(path)
    if not isinstance(records, list):
        errors.append(f"{path.relative_to(ROOT)}: expected a JSON array")
        continue
    for index, record in enumerate(records):
        where = f"{filename}[{index}]"
        if not isinstance(record, dict):
            errors.append(f"{where}: expected an object")
            continue
        rid = str(record.get("id") or "").strip()
        if not rid:
            errors.append(f"{where}: missing id")
        elif rid in seen:
            errors.append(f"{where}: duplicate id {rid!r}")
        else:
            seen.add(rid)
        for required_text in ("name", "description", "type"):
            if not str(record.get(required_text) or "").strip():
                errors.append(f"{where}: missing {required_text}")
        for required_array in ("categories", "languages", "audience"):
            values = record.get(required_array)
            if not isinstance(values, list) or not values:
                errors.append(f"{where}: {required_array} must be a non-empty array")
        for date_field in ("addedAt", "updatedAt", "providerUpdatedAt"):
            date_value = record.get(date_field)
            if date_value is not None and (
                not isinstance(date_value, str)
                or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date_value)
            ):
                errors.append(f"{where}: {date_field} must use YYYY-MM-DD format")
        primary_language = record.get("primaryLanguage")
        if primary_language is not None and (
            not isinstance(primary_language, str)
            or primary_language not in (record.get("languages") or [])
        ):
            errors.append(f"{where}: primaryLanguage must be one of the listed languages")
        url = str(record.get("url") or "").strip()
        if not re.match(r"^https?://[^\s]+$", url, re.I):
            errors.append(f"{where}: URL must be an absolute HTTP(S) URL")
        for key in ("categories", "languages", "audience", "tags"):
            if key in record and not isinstance(record[key], list):
                errors.append(f"{where}: {key} must be an array")
        if "searchTerms" in record and not isinstance(record["searchTerms"], list):
            errors.append(f"{where}: searchTerms must be an array")
        if "free" in record and not isinstance(record["free"], bool):
            errors.append(f"{where}: free must be a boolean")
        for legacy in ("verified", "official", "sourceLevel"):
            if legacy in record:
                errors.append(f"{where}: unsupported legacy field {legacy!r}")

quality_path = ROOT / "data" / "quality.json"
quality = load_json(quality_path)
quality_ids: set[str] = set()
if not isinstance(quality, list):
    errors.append("data/quality.json: expected a JSON array")
else:
    for index, item in enumerate(quality):
        where = f"quality.json[{index}]"
        if not isinstance(item, dict):
            errors.append(f"{where}: expected an object")
            continue
        rid = str(item.get("id") or "")
        if not rid:
            errors.append(f"{where}: missing id")
        if rid in quality_ids:
            errors.append(f"{where}: duplicate id {rid!r}")
        quality_ids.add(rid)
        if rid not in seen:
            errors.append(f"{where}: references unknown resource {rid!r}")
        if "free" in item and not isinstance(item["free"], bool):
            errors.append(f"{where}: free must be a boolean")
        for legacy in ("verified", "official", "sourceLevel"):
            if legacy in item:
                errors.append(f"{where}: unsupported legacy field {legacy!r}")

sitemap_path = ROOT / "sitemap.xml"
if sitemap_path.exists():
    sitemap_text = sitemap_path.read_text(encoding="utf-8")
    for rid in seen:
        expected = f"https://syedmuhammadalinaqvisyed.github.io/shia-resource-hub/resource/{rid}/"
        if expected not in sitemap_text:
            errors.append(f"sitemap.xml: missing resource URL for {rid!r}")
else:
    errors.append("sitemap.xml: file is missing")

ranking = load_json(ROOT / "data" / "ranking.json")
if isinstance(ranking, dict):
    for rid, value in (ranking.get("scores") or {}).items():
        if rid not in seen:
            errors.append(f"ranking.json: unknown resource id {rid!r}")
        if not isinstance(value, (int, float)):
            errors.append(f"ranking.json: score for {rid!r} must be numeric")

paths = load_json(ROOT / "data" / "learning-paths.json")
if isinstance(paths, list):
    for path in paths:
        if not isinstance(path, dict):
            errors.append("learning-paths.json: each path must be an object")
            continue
        for required_text in ("id", "title", "goal", "estimated_time", "before_you_start", "you_will"):
            if not str(path.get(required_text) or "").strip():
                errors.append(f"learning path {path.get('id')!r}: missing {required_text}")
        for field in ("steps", "optional_steps"):
            for rid in path.get(field, []) or []:
                if rid not in seen:
                    errors.append(f"learning path {path.get('id')!r}: unknown {field} resource {rid!r}")

collections = load_json(ROOT / "data" / "collections-v2.json")
if isinstance(collections, list):
    collection_ids: set[str] = set()
    for index, collection in enumerate(collections):
        where = f"collections-v2.json[{index}]"
        if not isinstance(collection, dict):
            errors.append(f"{where}: expected an object")
            continue
        cid = str(collection.get("id") or "").strip()
        if not cid:
            errors.append(f"{where}: missing id")
        elif cid in collection_ids:
            errors.append(f"{where}: duplicate collection id {cid!r}")
        else:
            collection_ids.add(cid)
        resource_ids = collection.get("resourceIds")
        if not isinstance(resource_ids, list) or not resource_ids:
            errors.append(f"{where}: every collection must have a non-empty curated resourceIds array")
        else:
            if len(resource_ids) != len(set(resource_ids)):
                errors.append(f"{where}: resourceIds contains duplicates")
            for rid in resource_ids:
                if rid not in seen:
                    errors.append(f"{where}: unknown resource id {rid!r}")

if errors:
    print("Resource data validation failed:")
    for error in errors:
        print(f"- {error}")
    sys.exit(1)

print(
    f"Resource data valid: {len(seen)} unique resources, "
    f"{len(quality_ids)} quality overlays, "
    f"{len(paths) if isinstance(paths, list) else 0} learning paths."
)
