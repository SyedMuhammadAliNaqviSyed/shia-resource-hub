# Resource Curation & Trust Standards

**Project:** Shia Resource Hub  
**Policy version:** 1.0  
**Last updated:** 19 December 2026

## 1. Scope and role

Shia Resource Hub is a curated discovery directory. It points visitors to resources maintained by external publishers, institutions, libraries, media organizations and educators. Inclusion is not an endorsement of every statement or item on an external website.

The Hub is not a religious authority, a marjaʿ's office, a hadith-authentication service, a scholarly peer-review body, or a substitute for qualified religious guidance.

## 2. Minimum review before adding a listing

A reviewer should record or check:

1. **Identity:** resource name and the organization, author, publisher or maintainer where identifiable.
2. **Destination:** the submitted URL opens and leads to the described resource.
3. **Purpose:** a concise, factual description of what a visitor can find there.
4. **Audience:** intended audience and age suitability only where the provider makes this reasonably clear.
5. **Language and format:** supported languages and whether the item is a website, book, video, app, library, course or tool.
6. **Access:** whether the relevant material appears accessible without payment; note limitations, registration, in-app purchases or regional restrictions where known.
7. **Attribution and rights:** retain the original provider link and avoid copying copyrighted content into the Hub.
8. **Duplication and safety:** avoid duplicate listings, misleading descriptions and unsuitable content for the stated audience.

A listing should be corrected or removed if the destination is broken, materially misdescribed, unsafe for its stated audience, or no longer relevant.

## 3. Label definitions

### Listed as free

This means the directory record currently carries a free-access note. It is not a guarantee that all content or features are free, and it is not a promise of future availability. Providers may change access terms. The interface therefore says **“Listed as free”**, not “verified free”.

When the access status is checked in future, record a review date and evidence URL where possible.

### Official source

This label is reserved for a resource demonstrably operated by the named organization or its authorized office. A matching name or logo is not enough.

Before displaying the label, the record must include:
- `officialEvidenceUrl`: a URL that supports the ownership/authorization claim; and
- `officialCheckedAt`: the date the evidence was checked (ISO date recommended).

The UI must not display “Official source” if either field is absent. Legacy boolean `official` flags alone are insufficient.

### Curated pick

This is an editorial discovery preference based on the directory's usefulness criteria. It is not an authenticity, scholarly quality, religious authority or endorsement rating.

### Verified

The Hub does not currently use a general “Verified” label. A broad boolean without per-resource evidence, a clear scope and a review date can create false confidence. Do not add this label back without an approved, narrowly defined verification process.

## 4. Religious and scholarly claims

- Do not infer hadith authenticity, chain grading, historical certainty or a fiqh ruling from a resource's presence in the directory.
- Do not present a publisher's claim as an independent Hub conclusion.
- Preserve author, translator, publisher, edition and original-source information when available.
- For research-oriented material, encourage visitors to inspect the cited primary sources and editions.
- For practical rulings, direct users to the relevant marjaʿ's official office or qualified scholar; do not generate or summarize a ruling as if the Hub issued it.
- If a resource contains disputed or specialized claims, describe the resource neutrally and avoid declaring the issue settled.

## 5. Review workflow

1. Receive a suggestion or identify a candidate.
2. Check identity, URL, purpose, language, audience, access and duplication.
3. Add factual metadata and preserve the original URL.
4. Add label evidence fields only when the criteria above are met.
5. Record a review date for checks that can change (especially access and link availability).
6. Revisit reported broken links or material changes.
7. Remove or correct unsupported labels rather than guessing.

## 6. Data conventions

Suggested metadata for a reviewed listing:

```json
{
  "id": "example-resource",
  "officialEvidenceUrl": "https://example.org/about",
  "officialCheckedAt": "2026-12-19",
  "freeEvidenceUrl": "https://example.org/access",
  "freeCheckedAt": "2026-12-19"
}
```

These fields are examples of a future evidence record, not claims that existing resources have been checked. Do not invent dates or evidence URLs.

### Language metadata

- `languages` lists the languages known to be available in or supported by a resource; it does not necessarily identify the resource's main language.
- `primaryLanguage` may be added only when the provider's own presentation or a clearly language-specific resource record supports that designation.
- The interface displays primary language separately from available languages. Do not infer a primary language merely because a language appears first in the array or because a resource is popular in a particular region.

## 7. Corrections and suggestions

Visitors can suggest a resource or report a problem through the website's Suggest a Resource page. A submission is not automatically accepted or marked official. Every suggestion remains subject to review.

## 8. Current implementation status

- General “Verified” badges and filters are removed.
- Legacy `verified`, `official` and `sourceLevel` flags have been removed from the resource data.
- “Official source” is gated on an evidence URL and review date; no current listing receives that label by default.
- “Listed as free” is explicitly described as a changeable directory access note.
- Editorial ranking is described as discovery ordering, not religious or scholarly verification.
- Available languages and primary language are distinct; primary language is shown only where supported by the record.
