#!/usr/bin/env python3
"""Check local HTML links and asset references before publishing GitHub Pages."""
from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys

ROOT = Path(__file__).resolve().parents[1]
SKIP_SCHEMES = {"http", "https", "mailto", "tel", "javascript", "data"}
errors: list[str] = []
checked = 0


class References(HTMLParser):
    def __init__(self, page: Path):
        super().__init__(convert_charrefs=True)
        self.page = page

    def handle_starttag(self, tag: str, attrs):
        global checked
        values = dict(attrs)
        candidates = []
        for key in ("href", "src", "action", "poster"):
            value = values.get(key)
            if value:
                candidates.append((key, value.strip()))
        for key, value in candidates:
            if not value or value.startswith("#"):
                continue
            parsed = urlsplit(value)
            if parsed.scheme.lower() in SKIP_SCHEMES or parsed.netloc:
                continue
            raw_path = unquote(parsed.path)
            if not raw_path:
                continue
            target = (ROOT / raw_path.lstrip("/")) if raw_path.startswith("/") else (self.page.parent / raw_path)
            target = target.resolve()
            try:
                target.relative_to(ROOT.resolve())
            except ValueError:
                errors.append(f"{self.page.relative_to(ROOT)}: {key} escapes site root: {value}")
                continue
            if target.is_dir():
                target = target / "index.html"
            checked += 1
            if not target.is_file():
                errors.append(f"{self.page.relative_to(ROOT)}: missing {key} target {value}")


pages = sorted(ROOT.rglob("*.html"))
for page in pages:
    if any(part in {".git", ".github"} for part in page.parts):
        continue
    parser = References(page)
    try:
        parser.feed(page.read_text(encoding="utf-8"))
        parser.close()
    except (OSError, UnicodeError) as exc:
        errors.append(f"{page.relative_to(ROOT)}: cannot read HTML ({exc})")

if errors:
    print(f"Local link check failed: {len(errors)} issue(s) across {len(pages)} HTML pages.")
    for error in errors:
        print(f"- {error}")
    sys.exit(1)

print(f"Local link check passed: {checked} local references across {len(pages)} HTML pages.")
