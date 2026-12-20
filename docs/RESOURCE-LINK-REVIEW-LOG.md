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
