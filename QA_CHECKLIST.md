# Shia Resource Hub — Current QA Checklist

**Last updated:** 21 December 2026  
**Scope:** Static GitHub Pages website, resource directory, search, learning paths and curation labels.

## Automated checks

These checks run in the GitHub Pages deployment workflow:

- [x] JavaScript syntax validation for all files in `js/*.js` and the service worker.
- [x] Resource JSON validation: unique IDs, names, HTTP(S) URLs, metadata shapes and unsupported legacy trust flags.
- [x] Quality overlays and ranking IDs resolve to known resources.
- [x] All Learning Path required and optional resource IDs resolve.
- [x] All seven Collections use explicit curated resource IDs; IDs are validated against the resource directory and duplicates are rejected.
- [x] Optional `primaryLanguage` metadata must match one of the resource's listed languages.
- [x] Every Learning Path has a title, goal, estimated time, preparation guidance and expected outcome.
- [x] Eight regression tests for natural-language search parsing, including Roman Urdu age queries, Urdu/Arabic language signals, video/book intent and topic aliases.
- [x] Search matching regression coverage for dedicated Nahj al-Balagha Urdu audio, nohay/majalis, Imam Ali/Ghadir/Wilayah, Maktabat al-Wilayah and Urdu Quran/Tafsir queries.
- [x] Python syntax validation for all build/validation scripts (AST parse; no bytecode files added to the site artifact).
- [x] Static resource detail page generation for every active resource (102 resource records).
- [x] Homepage, resource directory, resource detail, Collections and Learning Paths show visible error states with retry actions when required data fails; required resource datasets fail as a unit instead of silently rendering partial results.
- [x] Local HTML audit across source and generated pages: local links/assets, URL fragments, duplicate IDs and keyboard skip links.
- [x] Added a separate weekly external-link health workflow; it reports status snapshots without auto-removing or verifying resources.
- [x] First link-health snapshot (run #1): 98 unique URLs checked — 80 reachable, 11 blocked/rate-limited, 6 network errors and 1 server error; no 404/410 response was observed.
- [x] Second link-health snapshot (run #2): 99 unique URLs checked — 82 reachable, 11 blocked/rate-limited, 5 network errors and 1 server error; no 404/410 response was observed.
- [x] Link-health snapshot (run #8): 100 unique URLs checked — 84 reachable, 11 blocked/rate-limited, 4 network errors and 1 server error; zero cross-domain redirects and no 404/410 responses. [Report workflow](https://github.com/SyedMuhammadAliNaqviSyed/shia-resource-hub/actions/runs/50676849128).
- [x] Link-health snapshot (run #9): 102 unique URLs checked — 86 reachable, 11 blocked/rate-limited, 4 network errors and 1 server error; zero cross-domain redirects and no 404/410 responses. [Report workflow](https://github.com/SyedMuhammadAliNaqviSyed/shia-resource-hub/actions/runs/50677011291).
- [x] Latest link-health snapshot (run #10): 102 unique URLs checked — 85 reachable, 11 blocked/rate-limited, 4 network errors and 2 server errors; zero cross-domain redirects and no 404/410 responses. The 17 non-success results need human review; automated blocks, timeouts and 502s do not prove that a resource is gone. [Report workflow](https://github.com/SyedMuhammadAliNaqviSyed/shia-resource-hub/actions/runs/50677158924).
- [x] First redirect-aware snapshot (run #7): 99 unique URLs checked (before Maktabat al-Wilayah was added) — 82 reachable, 11 blocked/rate-limited, 5 network errors and 1 server error; zero cross-domain redirects and no 404/410 responses. [Latest report](https://github.com/SyedMuhammadAliNaqviSyed/shia-resource-hub/actions/runs/50674665839).
- [x] Sitemap and social preview generation.
- [x] GitHub Pages artifact upload and deployment (latest collection, language-metadata and data-loading update: see the latest successful Pages workflow run).
- [x] Service worker updated to prefer network-fresh HTML navigations, retain offline fallback and refresh its cache version.

## Code/data checks completed

- [x] 102 active resource records; 102 unique IDs; no duplicates found.
- [x] Temporarily withheld three ShiaMultimedia listings after their domain redirected to an unrelated host; records are documented in `docs/RESOURCE-LINK-REVIEW-LOG.md`.
- [x] Updated three Thaqalayn URLs to the provider's current official `.com` domain after confirming the migration.
- [x] No legacy `verified` or `official` boolean flags remain in resource records or quality overlays.
- [x] General “Verified” filter and badge removed.
- [x] “Official source” display requires both evidence URL and review date across homepage, search cards and resource details.
- [x] Homepage no longer shows the unsupported “Verified” badge or uses the legacy verified flag for featured-resource selection.
- [x] Homepage resource cards and daily picks use static `resource/{id}/` detail routes.
- [x] Service worker cache version bumped to `srh-shell-v3` alongside the homepage script update.
- [x] Access label is phrased “Listed as free” and includes a changeability note.
- [x] Learning Path links use static `resource/{id}/` detail routes.
- [x] Learning Paths and Collections have share controls with path/collection-specific links.
- [x] All seven Collections use explicit resource IDs rather than fragile search/category fallbacks.
- [x] Primary language is shown separately from the full list of available languages where the source record identifies a single primary language; seven records currently carry source-supported primary-language metadata.
- [x] Imam Ali Holy Shrine listing now describes the official shrine website; Nahj al-Balagha translations include Imam Ali search terms.
- [x] Resource search includes Unicode normalization and Roman Urdu aliases.
- [x] Keyboard skip links added to pages missing them, including the 404 page.
- [x] Suggest a Resource form opens a GitHub issue draft for human review; it does not auto-publish listings.
- [x] Every static and dynamic resource detail page includes a prefilled Report a problem link; submissions open a GitHub issue draft and require human review.

## Historic browser baseline — 12 August 2026

The earlier Phase A smoke-test record covered homepage navigation, Needs, Parent Support, Ulema plan sharing, Kids Videos, resource search/filtering and resource detail/visit routes. This is a historic baseline only; it predates the Phase 5 changes and must not be treated as proof that the latest version has been visually tested.

## Manual checks still required on the current deployment

- [ ] Open homepage, Resources, Learning Paths, Collections, Needs, Parent Support, Kids Videos, Ulema Support, About and How We Curate on a real phone.
- [ ] Repeat on a desktop browser.
- [ ] Try search: `Imam Ali`, `Imam Hussain`, `Karbala`, `Urdu lecture`, `Arabic Quran`, `7 saal ke bachay`, `bache ke liye books`.
- [ ] Confirm filters are applied correctly when a natural-language query is parsed.
- [ ] Open a static resource detail page from search, use Visit, then return and check that search/filter state is retained.
- [ ] Share one Learning Path and one Collection; open each shared link in a fresh tab and confirm the correct card is focused.
- [ ] Test the Suggest a Resource flow up to the GitHub issue draft; do not submit a test issue to the public repository.
- [ ] On a resource detail page, open Report a problem and confirm the draft pre-fills the correct resource ID and URL; close without submitting.
- [ ] Confirm homepage collection cards open the matching explicit-ID collection.
- [ ] Optional technical check: block a required JSON request in browser developer tools, confirm the visible error/retry state, restore the request and retry.
- [ ] Keyboard-only navigation: visible focus, logical order, usable buttons and links.
- [ ] Screen-reader spot check for navigation, result updates, share status and form labels.
- [ ] Check contrast in light and dark themes.
- [ ] Test actual WhatsApp/social preview using the exact deployed URLs; do not infer success from metadata alone.
- [ ] Review the scheduled external-link report and manually inspect links marked broken or uncertain; HTTP blocks, rate limits and timeouts are not proof that a resource is gone.

## Metadata coverage findings

- [x] Audited all 102 active resource records: three listings have source-attributed publishers (`Team Wilayat TV`, `Yellowknife Shia Center`, `Axis SoftMedia Inc.`); two listings have `providerUpdatedAt` dates from their app-store/provider pages; author, edition, Hub update/review dates and official-evidence fields remain unpopulated. 43 records have `addedAt`.
- [ ] Continue adding author, publisher, edition and evidence/review dates only when confirmed from the original provider or a reliable publication record. Do not infer or fabricate missing bibliographic metadata.

## Known limitations

- No automated scholarly authentication, hadith grading or source-critical review is performed.
- External resources can change, move, become paid or disappear after they are listed.
- CI success verifies build/data/search regression checks and deployment, not the visual experience on every browser/device.
- Real human usability sessions are still needed; the 68/100 AI evaluation is not a human satisfaction score.

## Release position

The site is suitable to share as a **public discovery directory / beta** with clear scope and trust caveats. Do not present it as a fully verified scholarly library or comprehensive research platform until the outstanding manual, link and content reviews are completed.
