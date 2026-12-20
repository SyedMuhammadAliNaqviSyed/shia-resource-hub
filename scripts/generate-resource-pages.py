#!/usr/bin/env python3
"""Generate crawler-readable static resource pages for GitHub Pages."""
from __future__ import annotations

import html
import json
import re
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import quote, urlencode

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://syedmuhammadalinaqvisyed.github.io/shia-resource-hub"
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


def esc(value: object) -> str:
    return html.escape(str(value or ""), quote=True)

def resource_report_url(resource: dict) -> str:
    resource_id = str(resource.get("id") or "")
    resource_name = str(resource.get("name") or resource_id)
    resource_url = str(resource.get("url") or "")
    body = (
        f"Resource ID: {resource_id}\\n"
        f"Resource URL: {resource_url}\\n\\n"
        "What needs review?\\n\\n"
        "Evidence or suggested correction:\\n"
    )
    query = urlencode({
        "template": "resource-review.md",
        "title": f"Resource review: {resource_name}",
        "body": body,
    })
    return f"https://github.com/SyedMuhammadAliNaqviSyed/shia-resource-hub/issues/new?{query}"


def load_resources() -> list[dict]:
    resources: list[dict] = []
    seen: set[str] = set()
    for filename in DATA_FILES:
        path = ROOT / "data" / filename
        with path.open(encoding="utf-8") as handle:
            records = json.load(handle)
        if not isinstance(records, list):
            raise ValueError(f"{path} must contain a JSON array")
        for record in records:
            rid = str(record.get("id", "")).strip()
            if not rid or rid in seen:
                continue
            if not re.fullmatch(r"[A-Za-z0-9_-]+", rid):
                raise ValueError(f"Unsafe resource id: {rid!r}")
            seen.add(rid)
            resources.append(record)

    quality_path = ROOT / "data" / "quality.json"
    quality = json.loads(quality_path.read_text(encoding="utf-8"))
    quality_by_id = {item.get("id"): item for item in quality if item.get("id")}
    return [{**item, **quality_by_id.get(item["id"], {})} for item in resources]


def tag_list(items: object) -> str:
    if not isinstance(items, list):
        return ""
    return "".join(f'<span class="tag">{esc(item)}</span>' for item in items if item)


def related_for(resource: dict, all_resources: list[dict]) -> list[dict]:
    categories = {str(x).casefold() for x in resource.get("categories", [])}
    tags = {str(x).casefold() for x in resource.get("tags", [])}
    scored = []
    for candidate in all_resources:
        if candidate["id"] == resource["id"]:
            continue
        overlap = len(categories & {str(x).casefold() for x in candidate.get("categories", [])})
        overlap += len(tags & {str(x).casefold() for x in candidate.get("tags", [])})
        if candidate.get("type") == resource.get("type"):
            overlap += 1
        if overlap:
            scored.append((overlap, candidate))
    scored.sort(key=lambda pair: (-pair[0], pair[1].get("name", "").casefold()))
    return [item for _, item in scored[:3]]


def make_page(resource: dict, all_resources: list[dict]) -> str:
    name = str(resource.get("name") or "Shia Resource Hub resource")
    description = str(resource.get("description") or "A resource listed in the Shia Resource Hub directory.")
    summary = description[:160]
    rid = resource["id"]
    canonical = f"{BASE}/resource/{quote(rid)}/"
    image = f"{BASE}/assets/social-preview.png"
    external = str(resource.get("url") or "")
    if external and not re.match(r"^https?://", external, re.I):
        external = ""

    badges = []
    if resource.get("official") and resource.get("officialEvidenceUrl") and resource.get("officialCheckedAt"):
        badges.append('<span class="quality-badge official">Official source</span>')
    if resource.get("free"):
        badges.append('<span class="quality-badge free">Listed as free</span>')

    fields = []
    if resource.get("curationNote"):
        fields.append(f'<div class="curation-note"><h3>Why this resource may help</h3><p>{esc(resource["curationNote"])}</p></div>')
    if resource.get("free"):
        fields.append('<div class="access-note"><strong>Access note:</strong> This listing is marked as free in the directory. Provider terms and availability can change; check the original site.</div>')
    for label, key in (("Author", "author"), ("Publisher", "publisher")):
        if resource.get(key):
            fields.append(f'<div><h3>{label}</h3><p>{esc(resource[key])}</p></div>')
    for label, key in (("Categories", "categories"), ("Languages", "languages"),
                       ("Audience", "audience"), ("Tags", "tags")):
        values = resource.get(key) or []
        if values:
            fields.append(f'<div><h3>{label}</h3><div class="tags">{tag_list(values)}</div></div>')

    related = related_for(resource, all_resources)
    related_html = ""
    if related:
        cards = "".join(
            f'<a class="related-card" href="../{quote(item["id"])}/">'
            f'<span class="badge">{esc(item.get("type") or "Resource")}</span>'
            f'<strong>{esc(item.get("name"))}</strong>'
            f'<small>{esc(item.get("description") or "Explore this related resource.")}</small>'
            f'</a>'
            for item in related
        )
        related_html = (
            '<section class="related-resources"><h2>A useful next step</h2>'
            '<p>Explore one of these related resources if you want to go further.</p>'
            f'<div class="related-grid">{cards}</div></section>'
        )

    date_lines = []
    if resource.get("addedAt"):
        date_lines.append(f'<p class="detail-updated">Added to directory: {esc(resource["addedAt"])}</p>')
    if resource.get("updatedAt"):
        date_lines.append(f'<p class="detail-updated">Resource record updated: {esc(resource["updatedAt"])}</p>')
    if resource.get("providerUpdatedAt"):
        date_lines.append(f'<p class="detail-updated">Provider listing last updated: {esc(resource["providerUpdatedAt"])}</p>')
    date_line = "".join(date_lines)

    visit = (
        f'<a class="button" href="{esc(external)}" target="_blank" rel="noopener noreferrer">Visit original resource →</a>'
        if external else ""
    )
    report_link = (
        f'<a class="button secondary-button" href="{esc(resource_report_url(resource))}" '
        'target="_blank" rel="noopener noreferrer">Report a problem</a>'
    )
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(name)} — Shia Resource Hub</title>
<meta name="description" content="{esc(summary)}">
<meta name="theme-color" content="#176b4d">
<meta name="robots" content="index,follow">
<link rel="canonical" href="{esc(canonical)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Shia Resource Hub">
<meta property="og:title" content="{esc(name)} — Shia Resource Hub">
<meta property="og:description" content="{esc(summary)}">
<meta property="og:url" content="{esc(canonical)}">
<meta property="og:image" content="{esc(image)}">
<meta property="og:image:secure_url" content="{esc(image)}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Shia Resource Hub — Discover, Learn, Explore">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(name)} — Shia Resource Hub">
<meta name="twitter:description" content="{esc(summary)}">
<meta name="twitter:image" content="{esc(image)}">
<link rel="icon" href="../../icons/icon-192.svg" type="image/svg+xml">
<link rel="stylesheet" href="../../css/style.css">
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header"><div class="container nav-wrap">
<a class="brand" href="../../index.html"><span class="brand-mark" aria-hidden="true">✦</span><span>Shia Resource Hub</span></a>
<button class="menu-toggle" id="menuToggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="siteNav">☰</button>
<nav id="siteNav" aria-label="Primary navigation">
<a href="../../resources.html">Resources</a><a href="../../videos.html">Kids Videos</a><a href="../../collections.html">Collections</a><a href="../../needs.html">What do you need?</a><a href="../../parent-support.html">Parent support</a><a href="../../ulema-support.html">Ulema support</a><a href="../../youth.html">Youth</a><a href="../../learning-paths.html">Learning Paths</a><a href="../../about.html">About</a>
</nav></div></header>
<main id="main"><section class="section detail-section"><div class="container">
<a class="back-link" id="backToResults" href="../../resources.html">← Back to resources</a>
<article class="detail-card">
<p class="eyebrow">{esc(resource.get("type") or "Resource")}</p>
<h1>{esc(name)}</h1>
{('<div class="quality-row detail-quality">' + ''.join(badges) + '</div>') if badges else ''}
<p class="detail-description">{esc(description)}</p>
<div class="detail-grid">{''.join(fields)}</div>
{related_html}
{date_line}
<div class="detail-actions">{visit}{report_link}
<button type="button" class="button secondary-button" id="shareBtn">Share</button>
<button type="button" class="button secondary-button" id="copyLinkBtn">Copy link</button>
<a class="button secondary-button" href="../../resources.html">Explore more</a>
</div>
</article></div></section></main>
<footer><div class="container footer-inner"><div><strong>Shia Resource Hub</strong><p>Discover. Learn. Explore.</p></div>
<div><a href="../../index.html">Home</a><a href="../../resources.html">Resources</a><a href="../../learning-paths.html">Learning Paths</a><a href="../../collections.html">Collections</a><a href="../../about.html">About</a></div>
<p class="copyright">Built as a community-first resource directory.</p></div></footer>
<script src="../../js/theme.js"></script>
<script>
document.addEventListener('DOMContentLoaded',()=>{{
 const menu=document.getElementById('menuToggle'),nav=document.getElementById('siteNav');
 if(menu&&nav)menu.onclick=()=>{{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Open menu')}};
 const back=document.getElementById('backToResults');
 const from=new URLSearchParams(location.search).get('from');
 if(back&&from){{try{{const target=new URL(from,location.href);const resources=new URL('../../resources.html',location.href);if(target.origin===location.origin&&target.pathname===resources.pathname)back.href=target.href}}catch{{}}}}
 const copy=async()=>{{try{{await navigator.clipboard.writeText(location.href);const b=document.getElementById('copyLinkBtn');if(b){{b.textContent='Copied!';setTimeout(()=>b.textContent='Copy link',1400)}}}}catch{{}}}};
 document.getElementById('copyLinkBtn')?.addEventListener('click',copy);
 document.getElementById('shareBtn')?.addEventListener('click',async()=>{{const data={{title:document.title,text:document.querySelector('meta[name="description"]')?.content||'',url:location.href}};if(navigator.share){{try{{await navigator.share(data)}}catch{{}}}}else copy()}});
}});
</script>
</body></html>"""


def make_social_preview(path: Path) -> None:
    from PIL import Image, ImageDraw, ImageFont
    image = Image.new("RGB", (1200, 630), "#103d31")
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((48, 48, 1152, 582), radius=34, fill="#174f3f", outline="#6ba58b", width=3)
    draw.ellipse((875, -100, 1320, 340), fill="#205f49")
    draw.ellipse((970, 300, 1290, 620), fill="#1a5944")
    font_paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf",
    ]
    regular_paths = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf",
    ]
    def load_font(paths: list[str], size: int):
        for candidate in paths:
            if Path(candidate).exists():
                return ImageFont.truetype(candidate, size)
        return ImageFont.load_default()
    title_font = load_font(font_paths, 64)
    subtitle_font = load_font(regular_paths, 32)
    small_font = load_font(regular_paths, 24)
    draw.rounded_rectangle((102, 120, 180, 198), radius=18, fill="#d9eee2")
    draw.text((123, 127), "✦", font=load_font(font_paths, 48), fill="#174f3f")
    draw.text((105, 250), "Shia Resource Hub", font=title_font, fill="#ffffff")
    draw.text((108, 355), "Discover. Learn. Explore.", font=subtitle_font, fill="#d9eee2")
    draw.line((108, 435, 720, 435), fill="#8dbba4", width=3)
    draw.text((108, 470), "A curated directory for Islamic learning and research", font=small_font, fill="#d9eee2")
    path.parent.mkdir(parents=True, exist_ok=True)
    image.save(path, format="PNG", optimize=True)


def update_sitemap(ids: list[str]) -> None:
    sitemap = ROOT / "sitemap.xml"
    tree = ET.parse(sitemap)
    root = tree.getroot()
    ns = "http://www.sitemaps.org/schemas/sitemap/0.9"
    existing = {node.findtext(f"{{{ns}}}loc") for node in root.findall(f"{{{ns}}}url")}
    for rid in ids:
        loc = f"{BASE}/resource/{quote(rid)}/"
        if loc in existing:
            continue
        node = ET.SubElement(root, f"{{{ns}}}url")
        ET.SubElement(node, f"{{{ns}}}loc").text = loc
        ET.SubElement(node, f"{{{ns}}}changefreq").text = "monthly"
        ET.SubElement(node, f"{{{ns}}}priority").text = "0.6"
    ET.register_namespace("", ns)
    tree.write(sitemap, encoding="utf-8", xml_declaration=True)


def main() -> None:
    resources = load_resources()
    if not resources:
        raise SystemExit("No resources found; refusing to publish an empty resource directory.")
    for resource in resources:
        output = ROOT / "resource" / resource["id"] / "index.html"
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(make_page(resource, resources), encoding="utf-8")
    make_social_preview(ROOT / "assets" / "social-preview.png")
    update_sitemap([resource["id"] for resource in resources])
    print(f"Generated {len(resources)} static resource pages and social preview image.")


if __name__ == "__main__":
    main()
