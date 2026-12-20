# Shia Resource Hub — Project Status

## Current status

**Public discovery directory / Phase 5 improvements** — 21 December 2026

The latest build includes fully curated Collections, explicit primary-language labels where the record supports them, and clearer failure handling when required resource datasets cannot load. Deployment status is tracked in the latest GitHub Actions Pages run.

## Product principle

**Need → relevant resources → practical next step → learning path**

## Current product scope

- 102 active resource listings, including Urdu devotional-literature, majalis/lecture and Quran/tafsir resources, plus the Maktabat al-Wilayah Shia/Hawza library app.
- Three ShiaMultimedia records are temporarily withheld after the provider domain redirected to an unrelated host; see the resource link review log.
- Three Thaqalayn URLs were updated to the provider's confirmed current official domain.
- Searchable directory with category, language, age, format and access filters.
- English, Urdu, Arabic-script normalization and common Roman Urdu search support.
- Static resource detail pages for search-engine and social crawler readability.
- Need-first discovery, Collections, Parent Support, Ulema Support, Youth and Kids Videos.
- Eight Learning Paths, each with preparation guidance, estimated time, steps and expected outcomes.
- Shareable Learning Path and Collection links.
- All seven Collections now use explicit resource IDs (no fragile free-text query fallback).
- Primary language is distinguished from other available languages only where provider presentation or a clearly language-specific page supports that distinction; seven records currently carry this field.
- Homepage, resource directory, resource detail, Collections and Learning Path loaders show visible retry states when required data fails; required resource datasets no longer silently degrade into empty partial results.
- Public curation and trust-label policy; no unsupported general “Verified” badge.
- Resource suggestions and per-resource problem reports open prefilled GitHub issue drafts for human review; neither flow automatically publishes, changes or removes listings.
- Latest automated link-health snapshot checked 102 unique URLs: 85 reachable, 11 blocked/rate-limited, 4 network errors and 2 server errors; zero cross-domain redirects and no 404/410 responses. Non-success results remain review candidates, not automatic removal decisions.

## Trust and limitations

Shia Resource Hub is a discovery directory, not a religious authority or scholarly verification service. Resource inclusion does not authenticate narrations, settle historical disputes or endorse every claim on an external site. “Listed as free” is a changeable directory note. “Official source” is withheld unless evidence and a review date are recorded.

## Next priorities

1. Test current deployment on real Android/iOS and desktop browsers.
2. Run keyboard-only, screen-reader and color-contrast checks.
3. Check outbound URLs and current access status across all listings.
4. Recruit actual users from different personas and observe task completion.
5. Improve Arabic-first and Urdu lecture/book coverage with evidence-backed entries.
6. Continue adding author, publisher, edition and review metadata only when reliable source evidence is available.
7. Reassess search coverage from real user search logs and test sessions.

## Current release recommendation

Share as a **public discovery directory / beta** with the scope and trust caveats visible. Do not describe it as a fully verified scholarly library or comprehensive research platform.

See:
- [Phase 5 User Experience Audit](docs/PHASE-5-USER-EXPERIENCE-AUDIT.md)
- [QA Checklist](QA_CHECKLIST.md)
- [Human User Testing Guide](docs/HUMAN-USER-TESTING-GUIDE.md)
- [How We Curate](curation.html)
- [Resource Curation & Trust Standards](docs/RESOURCE-CURATION-STANDARDS.md)
