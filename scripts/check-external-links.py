#!/usr/bin/env python3
"""Create a cautious snapshot of external resource URL health.

This script reports HTTP/network observations only. It never edits resource
records, marks listings verified, or removes resources automatically.
"""
from __future__ import annotations

import concurrent.futures
import datetime as dt
import json
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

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
TIMEOUT_SECONDS = 12
MAX_WORKERS = 8
USER_AGENT = "ShiaResourceHub-LinkHealth/1.0 (+https://github.com/SyedMuhammadAliNaqviSyed/shia-resource-hub)"


def request_url(url: str, method: str) -> tuple[int | None, str, str]:
    request = urllib.request.Request(
        url,
        method=method,
        headers={"User-Agent": USER_AGENT, "Range": "bytes=0-0"},
    )
    try:
        with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
            return response.status, response.geturl(), ""
    except urllib.error.HTTPError as exc:
        return exc.code, exc.geturl() or url, str(exc.reason or "")
    except (urllib.error.URLError, TimeoutError, OSError) as exc:
        return None, url, str(getattr(exc, "reason", exc))


def classify_response(url: str, status: int | None, final_url: str) -> str:
    source_host = (urlsplit(url).hostname or "").lower().removeprefix("www.")
    final_host = (urlsplit(final_url).hostname or "").lower().removeprefix("www.")
    if source_host and final_host and source_host != final_host:
        return "redirected_external"
    if status is None:
        return "network_error"
    if 200 <= status < 400:
        return "reachable"
    if status in (401, 403, 407, 429):
        return "blocked_or_rate_limited"
    if status in (404, 410):
        return "not_found"
    if 500 <= status < 600:
        return "server_error"
    if 400 <= status < 500:
        return "client_error_review"
    return "uncertain"


def check_url(url: str) -> dict[str, str | int]:
    status, final_url, detail = request_url(url, "HEAD")
    method = "HEAD"
    if status in (405, 501):
        status, final_url, detail = request_url(url, "GET")
        method = "GET (range fallback)"

    classification = classify_response(url, status, final_url)
    return {
        "url": url,
        "final_url": final_url,
        "method": method,
        "status": status if status is not None else "no response",
        "classification": classification,
        "detail": detail[:240],
    }


def load_urls() -> list[str]:
    urls: set[str] = set()
    for filename in DATA_FILES:
        path = ROOT / "data" / filename
        records = json.loads(path.read_text(encoding="utf-8"))
        if not isinstance(records, list):
            raise ValueError(f"{path.relative_to(ROOT)} must contain a JSON array")
        for record in records:
            if isinstance(record, dict):
                url = str(record.get("url") or "").strip()
                if url.startswith(("https://", "http://")):
                    urls.add(url)
    return sorted(urls)


def main() -> None:
    urls = load_urls()
    with concurrent.futures.ThreadPoolExecutor(max_workers=MAX_WORKERS) as pool:
        results = list(pool.map(check_url, urls))

    counts: dict[str, int] = {}
    for result in results:
        key = str(result["classification"])
        counts[key] = counts.get(key, 0) + 1

    generated = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    lines = [
        "# External Resource Link Health Snapshot",
        "",
        f"- Generated: {generated}",
        f"- Unique external URLs checked: {len(results)}",
        "- Method: HTTP HEAD, with a small ranged GET fallback for servers that reject HEAD (405/501).",
        "",
        "## Important interpretation",
        "",
        "This is an automated availability snapshot, not a scholarly review or a guarantee that a resource is safe, accurate, free, or permanently available. Some providers block automated requests. A cross-domain redirect, 401/403/429 response, timeout, or server error must be reviewed before any listing is changed. Cross-domain redirects are highlighted separately even when the final response is otherwise successful. No resource record is modified by this workflow.",
        "",
        "## Summary",
        "",
        "| Result | Count |",
        "|---|---:|",
    ]
    for key in ("reachable", "not_found", "redirected_external", "blocked_or_rate_limited", "server_error", "client_error_review", "network_error", "uncertain"):
        lines.append(f"| {key.replace('_', ' ')} | {counts.get(key, 0)} |")

    needs_review = [r for r in results if r["classification"] != "reachable"]
    lines.extend(["", "## URLs requiring human review", ""])
    if not needs_review:
        lines.append("No non-reachable or uncertain responses were observed in this run.")
    else:
        for result in needs_review:
            lines.append(
                f"- **{result['classification']}** (HTTP {result['status']}, {result['method']}): "
                f"[{result['url']}]({result['url']})"
            )
            if result["final_url"] != result["url"]:
                lines.append(f"  - Final URL: {result['final_url']}")
            if result["detail"]:
                lines.append(f"  - Note: {result['detail']}")

    output = ROOT / "link-health-report.md"
    output.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Checked {len(results)} unique URLs; report written to {output.name}.")
    print(json.dumps(counts, sort_keys=True))


if __name__ == "__main__":
    main()
