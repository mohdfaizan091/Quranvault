# Architecture decisions

## ADR-001: Universal Entry is the personal-knowledge primitive

**Decision:** Introduce `Entry` as the canonical user-owned note with extensible `kind`, optional `verseRefs`, optional source/entry links, and `schemaVersion`. Keep legacy `Verse` temporarily as a compatibility/migration source.

**Why:** A separate model per lesson, thought, question, book note, and action would recreate the rigid v1 limitation. A universal Entry preserves filters and specialised views without forcing every note to have a Quran reference.

**Not chosen:** Storing arbitrary JSON blobs only. That is flexible but weakens indexing, validation, migration safety, and query ergonomics.

## ADR-002: Sections are user-owned trees; Inbox is system-protected

**Decision:** Model a user-scoped adjacency tree (`parentId`, `order`) with a fixed Inbox system section. All other default sections are ordinary user-editable records.

**Why:** This supports nesting, reorder, and future changes without hard-coding a religious taxonomy. Inbox gives capture a safe default and prevents unfiled content from becoming invisible.

**Not chosen:** A fixed category enum. It would conflict with the user’s explicit need to redefine the product through use.

## ADR-003: Markdown-backed rich editing with a safe renderer

**Decision:** Persist Entry bodies as Markdown plus structured optional action metadata; introduce a mature editor only in Phase 5, with autosave and sanitised rendering.

**Why:** Markdown is portable for export/import, supports the requested primitives, is easy to version, and avoids storing unsafe arbitrary HTML.

**Not chosen:** Raw HTML. It creates a larger XSS and portability surface; a ProseMirror/Tiptap JSON-only store complicates export and future migrations.

## ADR-004: Quran content is fetched per-surah behind providers

**Decision:** Do not bundle a Quran dataset until licensing is verified. Use distinct `QuranTextProvider` and `TranslationProvider` interfaces, fetch/cache per-surah, retain per-response provenance, and show attribution in the reader.

**Why:** This meets the license-first requirement, keeps the reader fast, and isolates source changes.

**Not chosen:** Shipping a whole-Quran JSON bundle now. Current source redistribution rights are unverified, and it would unnecessarily increase the web payload.

## ADR-005: Legacy Verse migration is additive and reversible operationally

**Decision:** Create a migration script with dry-run, idempotency marker, audit output, and rollback instructions. For each legacy Verse, create a bookmarked verse and an Entry of `kind=reflection` using the original personal lesson and verse reference. Legacy routes remain read-compatible during transition.

**Why:** Existing reflections are personal data and must not be destructively transformed or lost.

**Not chosen:** In-place repurposing of the Verse collection. It destroys a clean migration boundary and makes rollback/testing difficult.

## ADR-006: Feature flags are server-owned configuration

**Decision:** Add a small typed server configuration for gated v2 capabilities; flags default off for unfinished/optional features and are never a substitute for authorization.

**Why:** The product will evolve through use, so safe incremental rollout matters.

**Not chosen:** Client-only environment checks. They can be bypassed and cannot protect incomplete server endpoints.
