# Resource Link Review Log

## 20 December 2026 — ShiaMultimedia domain redirect

Three ShiaMultimedia records have been temporarily withheld from the public directory:

| Resource ID | Previous page |
|---|---|
| `shiamultimedia-urdu` | `https://shiamultimedia.com/` |
| `shiamultimedia-nahjul-balagha-urdu` | `https://shiamultimedia.com/nahjulbalagah2.html` |
| `shiamultimedia-written-nohay` | `https://shiamultimedia.com/writtennohay.html` |

### Reason

The automated link-health snapshot on 20 December 2026 followed requests for all three URLs to the unrelated host `survey-matt.com`, which returned HTTP 429. The same final host was observed for the homepage and both resource paths. Search-index copies still described the older ShiaMultimedia content, but those cached descriptions do not establish that the current domain is controlled by the original provider.

Independent public reputation checks published recent warnings about `survey-matt.com`; those reports are risk signals, not a definitive forensic finding about who controls the redirect. The Hub therefore does not label the domain malicious or claim that the original provider intentionally redirected visitors.

### Action

- Removed the three entries from active resource datasets and the Urdu & South Asia collection.
- Removed their generated detail-page URLs from the source sitemap.
- Preserved the resource IDs and prior page URLs in this review log; Git history retains the previous metadata.
- Added cross-domain redirect detection to the link-health report and regression tests.
- Do not restore these entries until the original provider's official domain or a trusted replacement URL is independently confirmed.

This is a temporary availability/safety hold, not a judgment about the religious content that was previously hosted there.

## 20 December 2026 — Thaqalayn official domain migration

The latest link-health report identified three cross-domain redirects from `thaqalayn.net` to `thaqalayn.com`. Unlike the ShiaMultimedia case, the destination is the current official Thaqalayn site: its About page identifies Thaqalayn Foundation and was updated 18 December 2026. The official homepage lists the Quran, hadith and duas library and says Arabic texts and English/Urdu translations are available.

Action:
- Updated `thaqalayn` to `https://thaqalayn.com/`.
- Updated `thaqalayn-search` to `https://thaqalayn.com/search`.
- Updated `thaqalayn-quran` to `https://thaqalayn.com/quran`.
- Updated the resource language metadata to include Urdu where the current platform says Urdu translations are available.

This is treated as a confirmed provider domain migration, not a suspicious redirect. The provider's own About page and current homepage were used to confirm the destination.
