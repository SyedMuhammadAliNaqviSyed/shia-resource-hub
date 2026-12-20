#!/usr/bin/env python3
"""Regression test for prefilled per-resource GitHub issue links."""
import importlib.util
from pathlib import Path
from urllib.parse import parse_qs, urlparse

SCRIPT = Path(__file__).with_name("generate-resource-pages.py")
SPEC = importlib.util.spec_from_file_location("resource_page_generator", SCRIPT)
MODULE = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(MODULE)

resource = {
    "id": "sample-resource",
    "name": "Sample Resource & Guide",
    "url": "https://example.org/resource",
}
url = MODULE.resource_report_url(resource)
parsed = urlparse(url)
query = parse_qs(parsed.query)

assert parsed.netloc == "github.com"
assert parsed.path.endswith("/issues/new")
assert query.get("template") == ["resource-review.md"]
assert query.get("title") == ["Resource review: Sample Resource & Guide"]
body = query.get("body", [""])[0]
assert "Resource ID: sample-resource" in body
assert "Resource URL: https://example.org/resource" in body
assert "Evidence or suggested correction:" in body
assert body.splitlines()[0] == "Resource ID: sample-resource"
assert body.splitlines()[1] == "Resource URL: https://example.org/resource"

page = MODULE.make_page(resource, [resource])
assert "Report a problem" in page
assert "resource-review.md" in page

print("Resource report link tests passed.")
