#!/usr/bin/env python3
"""Check local HTML links, fragments, duplicate IDs and asset references."""
from __future__ import annotations

from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys

ROOT = Path(__file__).resolve().parents[1]
SKIP_SCHEMES = {"http", "https", "mailto", "tel", "javascript", "data"}
errors: list[str] = []
checked = 0
pages = sorted(p for p in ROOT.rglob("*.html") if not any(part in {".git", ".github"} for part in p.parts))
page_ids: dict[Path, set[str]] = {}
fragment_checks: list[tuple[Path, Path, str, str]] = []


class References(HTMLParser):
    def __init__(self, page: Path):
        super().__init__(convert_charrefs=True)
        self.page = page
        self.ids: list[str] = []
        self.has_header = False
        self.has_main = False
        self.has_skip_link = False

    def handle_starttag(self, tag: str, attrs):
        global checked
        values = dict(attrs)
        self.has_header = self.has_header or tag == "header"
        self.has_main = self.has_main or tag == "main"
        if tag == "a" and "skip-link" in (values.get("class") or "").split():
            self.has_skip_link = True
        if values.get("id"):
            self.ids.append(values["id"])
        candidates = []
        for key in ("href", "src", "action", "poster"):
            value = values.get(key)
            if value:
                candidates.append((key, value.strip()))
        for key, value in candidates:
            if not value:
                continue
            parsed = urlsplit(value)
            if parsed.scheme.lower() in SKIP_SCHEMES or parsed.netloc:
                continue
            raw_path = unquote(parsed.path)
            if raw_path.startswith("/"):
                target = ROOT / raw_path.lstrip("/")
            elif raw_path:
                target = self.page.parent / raw_path
            else:
                target = self.page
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
                continue
            if parsed.fragment:
                fragment_checks.append((self.page, target, unquote(parsed.fragment), value))


for page in pages:
    parser = References(page)
    try:
        parser.feed(page.read_text(encoding="utf-8"))
        parser.close()
        counts = Counter(parser.ids)
        for duplicate in sorted(k for k, count in counts.items() if count > 1):
            errors.append(f"{page.relative_to(ROOT)}: duplicate id {duplicate!r}")
        page_ids[page.resolve()] = set(parser.ids)
        if parser.has_header and parser.has_main and not parser.has_skip_link:
            errors.append(f"{page.relative_to(ROOT)}: page header/main should include a keyboard skip link")
    except (OSError, UnicodeError) as exc:
        errors.append(f"{page.relative_to(ROOT)}: cannot read HTML ({exc})")

for source, target, fragment, original in fragment_checks:
    if fragment not in page_ids.get(target, set()):
        errors.append(
            f"{source.relative_to(ROOT)}: missing fragment #{fragment} in "
            f"{target.relative_to(ROOT)} (from {original})"
        )

if errors:
    print(f"Local HTML audit failed: {len(errors)} issue(s) across {len(pages)} pages.")
    for error in errors:
        print(f"- {error}")
    sys.exit(1)

print(
    f"Local HTML audit passed: {len(pages)} pages, {checked} local references, "
    f"{len(fragment_checks)} checked fragments; no duplicate IDs."
)
