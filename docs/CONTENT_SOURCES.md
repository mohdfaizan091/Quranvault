# Quran content sources and licensing record

## Current status: no bulk dataset approved

This repository currently calls `api.alquran.cloud` for `en.asad` on demand at the ayah level. It is **not approved as a bundled Quran-reader data source** yet: the implementation has no recorded licence/version/redistribution terms for its Arabic text or translations. No full Quran dataset will be committed, bundled, or pre-populated in a database before that record is verified.

## Existing on-demand provider

| Field | Recorded value |
| --- | --- |
| Provider | AlQuran Cloud API (`https://api.alquran.cloud`) |
| Existing translation key | `en.asad` |
| Display name currently stored | Muhammad Asad |
| Current usage | On-demand ayah lookup for legacy v1 save flow |
| Licence / redistribution permission | **Unverified in this repository** |
| Attribution | Rendered from saved provenance for new v1 Verse records |
| Decision | Keep isolated behind a provider; do not use for v2 bulk caching until official terms are captured here. |

## v2 source-selection requirements

Before implementing the reader’s Arabic, English, Hindi, or Urdu content, record for every chosen edition:

1. The publisher/provider URL and exact edition/version.
2. Licence text or terms URL, including whether client/server caching and redistribution are permitted.
3. Required attribution wording and link.
4. Whether Arabic Uthmani text and each translation may be stored in a database or service-worker cache.
5. A provenance mapping used by `QuranTextProvider`/`TranslationProvider`.

## Default safe approach

Until terms are verified, fetch only requested per-surah content from an official provider endpoint, cache only short-lived server responses where terms allow it, retain the provider response provenance, and display attribution. Do not scrape websites or copy content from unlicensed datasets.

## Verification blocker

The current environment does not expose an internet research tool, so official source terms could not be independently verified during Phase 0. This document deliberately records that absence rather than guessing a licence. Before Phase 4, verify and approve the intended Arabic + English/Hindi/Urdu sources with their official terms.
