# Phase 5 — User Experience & Resource Discovery Audit

**Project:** Shia Resource Hub  
**Date:** 19 December 2026  
**Status:** Phase 5 implementation deployed; manual device and human-user QA remains

## 1. Evaluation context

An AI evaluator supplied a detailed review after exploring the live site and simulating ten user personas. Its overall score was **68/100**. This is useful qualitative feedback, not a measured human satisfaction score. The evaluator did not fully test a physical mobile device, screen reader, every outbound link or scholarly authenticity.

### Reported persona scores

| Persona | Score / 10 |
|---|---:|
| Beginner | 8.0 |
| Regular Shia user | 7.0 |
| University student | 5.0 |
| Islamic researcher | 4.0 |
| Parent | 8.5 |
| Youth learner | 7.5 |
| Urdu-speaking user | 8.0 |
| Arabic-speaking user | 5.0 |
| English international user | 8.0 |
| Roman Urdu / low-tech user | 6.5 |

### Strongest reported areas

- Need-first discovery, Learning Paths and Collections.
- Parent and beginner experience.
- Calm, consistent visual design.
- Urdu and South Asia orientation.

### Weakest reported areas

- Search coverage for specific Imams and historical topics.
- Source-status clarity and trust.
- Advanced research depth and Arabic-first discovery.
- Sharing curated paths and shortlists.
- Accessibility and real-device validation.

## 2. Technical audit findings

The repository contained **94 unique resource records** before this phase. Eight Learning Paths were present. Every required and optional resource ID in those paths resolved to a record, but the path renderer still linked to the older `resource.html?id=...` route while static resource detail pages were being generated under `resource/{id}/`.

The directory also carried broad legacy `verified` flags in its quality metadata and several resource files, without per-resource evidence URLs and review dates. The old interface still offered a Verified filter/sort and could show “Verified” in the “Why this fits” explanation. That was inconsistent with the project's trust policy.

The source data also had a limited number of direct topic matches:
- Karbala appeared in 3 original resource records.
- Imam Hussain appeared in 2 original records.
- Imam Ali appeared in 1 original record.

These counts describe metadata matches in the original directory, not the full number of books or articles available on external provider websites.

## 3. Changes implemented in this phase

### Search and discovery

- Replaced loose any-token matching with meaningful all-token matching after common English and Roman Urdu filler words are removed.
- Added Unicode normalization for Arabic-script search, including common Arabic letter variants and diacritics.
- Expanded query aliases for Imam Ali, Imam Hussain/Husayn/Husain/Hussein, Karbala, Ashura, Ahl al-Bayt, children and common Roman Urdu book terms.
- Added resource-level `searchTerms` to new topic collection listings.
- Improved natural-language parsing for Roman Urdu child-age and topic queries.
- Removed unsupported verification-based search ranking.

### Topic resource expansion

Four topic-focused Al-Islam.org entries were added:
1. Imam Ali topic collection — https://al-islam.org/library/imam-ali
2. Imam al-Husayn and Karbala collection — https://al-islam.org/library/imam-al-husayn-and-karbala
3. Urdu version of the Imam al-Husayn and Karbala collection — https://al-islam.org/ur/library/imam-al-husayn-and-karbala
4. Introducing the Ahl al-Bayt collection — https://al-islam.org/explore/introducing-ahlul-bayt

The provider pages describe these as topic collections with books, articles, media and related material. These entries improve discovery but do not amount to independent authentication of every item on the provider site.

The audit snapshot originally contained **98 unique resource records**. The directory later grew to 102 records, then three ShiaMultimedia entries were temporarily withheld after their domain redirected to an unrelated host. The current active directory contains **99 unique resource records**, including new AzadariVerse devotional-literature and ShiaViews majalis/lecture entries. Three Thaqalayn links were also updated to the provider's confirmed current official domain.

## 4. Trust and attribution changes

- Removed legacy `verified`, `official` and `sourceLevel` flags from resource data and quality metadata.
- Removed the Verified filter, sort option and card explanation.
- “Official source” is only displayed when a record includes both `officialEvidenceUrl` and `officialCheckedAt`. No existing record is currently marked this way.
- “Free” is now labelled **“Listed as free”** and accompanied by a note that access and terms can change.
- Editorial ranking is explicitly described as discovery ordering, not scholarly verification or religious endorsement.
- Added a public “How we curate” page and a detailed curation standard.

## 5. Learning Paths and sharing

- Updated Learning Path resource links to the generated static `resource/{id}/` detail pages.
- Added share controls to Learning Path and Collection cards.
- Shared links use path/collection-specific URL fragments and scroll/focus the selected card on arrival.
- Added accessible pressed states for path filters and live status messages for share feedback.
- Added a preparation section and a plain-language expected outcome to all eight Learning Paths, so visitors can judge whether a path suits them before starting.
- Updated the deployment data validator to require these preparation and outcome fields on every path.
- Added a human user-testing guide so the 68/100 AI persona assessment can be followed by actual task-based testing.

## 6. Validation performed

- Re-counted all resource datasets: 98 records and 98 unique IDs.
- Confirmed no resource data record retains the legacy `verified` or `official` flags.
- Simulated search matching against the updated data:
  - Karbala: 6 matching records.
  - Imam Hussain: 5 matching records.
  - Imam Ali: 3 matching records.
  - Urdu lecture: 2 records when the Urdu language filter is applied.
  - Kids / bachay: relevant child-oriented matches.
- Confirmed all eight Learning Paths' required and optional IDs resolve against the resource datasets.

These are code/data-level checks. They do not replace browser QA, actual device testing or independent review of outbound resource content.

GitHub Actions run **#363** successfully deployed the latest Phase 5 updates. It passed JavaScript syntax checks, resource-data validation (**98 unique resources, 61 quality overlays, 8 Learning Paths**), all **8 natural-language search regression tests**, generation of 98 static resource pages and the social preview image, artifact upload, and GitHub Pages deployment. The validator now also checks that all eight paths have preparation guidance and expected outcomes. This confirms the production build and deployment pipeline; it does not replace visual browser, device, screen-reader or outbound-link testing.

## 7. Still outstanding

1. Inspect the deployed pages in real Android/iOS and desktop browsers; the deployment action succeeded, but a separate visual browser session was not available for this audit.
2. Run keyboard-only and screen-reader checks; measure color contrast.
3. Continue reviewing outbound URLs and access status for all 99 active resources; the scheduled redirect-aware checker now provides weekly snapshots.
4. Add Arabic-first material and more high-quality Urdu lecture/book listings after checking original providers.
5. Add source-specific evidence records before displaying any Official source label.
6. Recruit actual human users using `docs/HUMAN-USER-TESTING-GUIDE.md` and observe task completion, not just ask for ratings.
7. Review the research experience without making unsupported claims about primary sources or hadith grading.

## 8. Recommended next phase

Prioritize production validation and a small human usability test. Then expand topic coverage using evidence-backed source entries. Avoid adding social feeds, open comments, account systems or AI-generated religious rulings; they add moderation and trust risks without addressing the current discovery gaps.
