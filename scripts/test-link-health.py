#!/usr/bin/env python3
"""Regression tests for external resource link-health classification."""
import importlib.util
from pathlib import Path

SCRIPT = Path(__file__).with_name("check-external-links.py")
SPEC = importlib.util.spec_from_file_location("check_external_links", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(MODULE)

assert MODULE.classify_response(
    "https://example.org/resource", 200, "https://example.org/resource"
) == "reachable"
assert MODULE.classify_response(
    "https://www.example.org/resource", 403, "https://example.org/resource"
) == "blocked_or_rate_limited"
assert MODULE.classify_response(
    "https://example.org/resource", 302, "https://unrelated.example.net/landing"
) == "redirected_external"
assert MODULE.classify_response(
    "https://example.org/resource", 429, "https://unrelated.example.net/landing"
) == "redirected_external"
assert MODULE.classify_response(
    "https://example.org/resource", 404, "https://example.org/resource"
) == "not_found"
assert MODULE.classify_response(
    "https://example.org/resource", None, "https://example.org/resource"
) == "network_error"

print("External link-health classification tests passed.")
