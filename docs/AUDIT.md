# Production audit — 2026-12-27

> **v2 scope update:** This audit originally covered the Verse Journal production-upgrade brief. QuranVault v2 supersedes that brief: the current implementation is therefore also missing the central v2 product model (Section, Entry, Source, Bookmark), a public Quran reader, free-form capture, and all v2 navigation/routes. The existing Verse model remains a migration source, not the future product centre.

## Scope and evidence

This is a read-only code audit of the committed repository state before the production-upgrade implementation phase. I inspected the server, web application, shared package, CI, deployment configuration, tracked environment templates, and repository metadata.

Executed successfully:

- `npm run lint`
- `npm run check-types`
- `npm run test --workspace=server` — 3 tests passed
- `npm run build` — 9 web routes compiled

`npm audit --omit=dev --audit-level=high` could not run because the environment could not resolve `registry.npmjs.org`; this is an environment/network limitation, not a clean audit result. A real authenticated HTTP check was not run in this audit because it requires local Clerk credentials and a live database session.

## Critical

### C-00 — A Clerk secret was committed in the tracked environment template

**Files:** `apps/server/.env.example`, Git history

The tracked template contained a live-format Clerk secret value. Treat it as compromised: rotating the key is mandatory, and removing it from the current file is not sufficient because it remains in Git history.

**Fix:** Rotate/revoke the exposed Clerk key immediately, rewrite repository history with an approved secret-removal process before publishing further, force-push the cleaned history, and add secret scanning in CI.

### C-01 — Translation provenance and attribution are absent

**Files:** `apps/server/src/models/verse.model.js`, `apps/server/src/services/quran.provider.js`, `apps/web/components/VerseCard.tsx`

Saved translations retain no provider, translation key/name, source URL, or fetch timestamp. The UI displays translation text with no attribution. This breaks the required source traceability and makes future provider migration or accurate attribution difficult.

**Fix:** Add immutable `source` provenance to every Verse, return it from the provider, and render visible attribution on every translation surface.

### C-02 — The API cannot meet privacy/deletion obligations

**Files:** `apps/server/src/index.js`, `apps/server/src/routes/*`, `apps/server/src/models/*`

There is no verified Clerk webhook, account-data deletion endpoint, export/import, restore endpoint, or purge process for soft-deleted data. A user cannot exercise their requested data ownership/deletion rights.

**Fix:** Add a signed Clerk webhook route, an authenticated account-deletion flow, verse restore and controlled 30-day purge, plus export/import APIs.

### C-03 — Current authentication SDK is end-of-life

**Files:** `apps/server/package.json`, `apps/server/src/middleware/auth.js`

The server uses `@clerk/clerk-sdk-node`, which Clerk ended support for in January 2025. The current middleware manually extracts and verifies a bearer token without configured authorized-party/issuer validation.

**Fix:** Migrate to `@clerk/express` and use its request authentication middleware with explicit production authorized parties and issuer configuration. Clerk’s [official EOL notice](https://clerk.com/changelog/2025-01-10-node-sdk-eol) names `@clerk/express` as the Express migration path.

## High

### H-01 — Backend validation and error contract are incomplete

**Files:** `apps/server/src/middleware/validate.js`, `apps/server/src/controllers/verse.controller.js`, `apps/server/src/routes/*.js`

Only request bodies are validated. Params and query strings are unvalidated; malformed IDs rely on Mongoose behavior; no unknown-route 404 exists. Error shapes vary between `{ message }`, `{ errors }`, and a different exception response, and development mode exposes stacks.

**Fix:** Add strict Zod schemas for params/query, a safe consistent error envelope/codes shared from `packages/shared`, an explicit API 404 handler, and tests for invalid IDs and cross-account access.

### H-02 — Reading streaks use UTC, not the user’s calendar

**Files:** `apps/server/src/models/readingLog.model.js`, `apps/server/src/services/readingLog.service.js`

`toISOString()` chooses UTC calendar dates. It will count the wrong day for many users and has no IANA timezone/local-date storage, longest streak, or progress against the actual ayat total.

**Fix:** Store the user timezone and local date key; add the static 114-surah metadata table and return current/longest streak plus per-surah covered/total progress.

### H-03 — Verse constraints are incomplete and deletion edge cases are unsafe

**Files:** `apps/server/src/validators/verse.validator.js`, `apps/server/src/services/verse.service.js`, `apps/server/src/controllers/verse.controller.js`

Ayat is only checked as `>= 1`, so invalid references can reach the provider. Delete always returns success even when no owned active document exists. List/search lacks a text index and only list queries explicitly filter soft deletes; no restore/purge lifecycle exists.

**Fix:** Validate against shared surah metadata, return 404 for missing delete targets, add a user-scoped text index/search, and test that deleted and cross-account content never appears.

### H-04 — Provider reliability controls are missing

**Files:** `apps/server/src/services/quran.provider.js`, `apps/server/src/controllers/verse.controller.js`

The external `fetch` has no timeout, retry/backoff, cache, or outage-safe mapped error. Its error message is relayed to clients. A slow/unavailable provider can tie up requests and make saving fragile.

**Fix:** Add an AbortController timeout, bounded retry for transient failures, short cache, safe provider-unavailable response, and provider tests.

### H-05 — Server startup and operations are fragile

**Files:** `apps/server/src/index.js`, `apps/server/src/config/database.js`, `apps/server/src/config/logger.js`

Environment variables are not validated before startup; connection failure immediately exits from inside the DB module; there is no graceful shutdown, readiness route, request ID, request timeout, `trust proxy`, or Mongo connection-aware health state. Logger writes files in containers and does not carry request IDs.

**Fix:** Centralize Zod environment parsing, extract an app factory, add graceful SIGTERM/SIGINT handling, `/ready`, request IDs, stdout-only production logs, and explicit index syncing policy.

### H-06 — Dead AI dependency/code risks violating the content policy

**Files:** `apps/server/package.json`, `apps/server/src/services/ai.service.js`, `apps/server/src/controllers/verse.controller.js`

AI is disabled by default but the controller still sends provider translation to an LLM whenever `AI_ENABLED=true`; Anthropic is unused and Gemini dependencies remain. The upgrade requirement says Quran text must not be sent to an LLM.

**Fix:** Remove the AI service and unused AI dependencies, preserve nullable `aiContext` only for schema compatibility, and add a regression test that save never invokes an AI client.

## Medium

### M-01 — Frontend does not have production state handling or full route set

**Files:** `apps/web/components/ApiView.tsx`, `apps/web/app/*`

Requests have no abort/retry handling, 401 recovery, loading skeletons, retry UI, toast feedback, or consistent error views. Most pages silently render blank while loading or after failure. Missing routes include Settings, Review, collections, quick capture inbox, search/command palette, exports, privacy controls, and offline/PWA support.

**Fix:** Build reusable query/state/toast primitives, then implement the requested routes in priority order starting with Review and Search.

### M-02 — The logged-out experience is incorrectly wrapped in the private app shell

**Files:** `apps/web/app/layout.tsx`, `apps/web/components/AppShell.tsx`, `apps/web/app/page.tsx`, `apps/web/proxy.ts`

`/` is public but renders the dashboard and private navigation shell. There is no public landing page, privacy promise, or clear sign-in CTA. Clerk pages inherit this shell as well.

**Fix:** Use route groups for public/authenticated layouts and a separate public landing page; protect only the private route group.

### M-03 — Accessibility, responsive behavior, and international text support are insufficient

**Files:** `apps/web/app/globals.css`, `apps/web/app/*`, `apps/web/components/*`

Forms lack accessible labels/inline validation semantics, focus styles and ARIA live feedback. There is no dark mode, mobile bottom navigation, reduced-motion handling, RTL strategy, script-appropriate font configuration, manifest, custom error boundary, or noindex metadata for private pages.

**Fix:** Establish accessible shared primitives and theme tokens; add responsive navigation, theme preference, metadata boundaries, manifest, and axe/Lighthouse checks.

### M-04 — Test coverage is insufficient for the declared safety boundary

**Files:** `apps/server/test/*`, `apps/web/package.json`, `.github/workflows/ci.yml`

Only three server unit tests exist; no route integration database/auth tests, web component tests, end-to-end tests, coverage collection/threshold, browser smoke tests, or security regression tests exist.

**Fix:** Add `supertest` plus `mongodb-memory-server` integration coverage, React Testing Library components, Playwright E2E, and CI coverage gates before broad feature expansion.

### M-05 — Deployment and documentation are incomplete

**Files:** `README.md`, `apps/server/render.yaml`, `apps/web/vercel.json`, `docs/*`

There is no Dockerfile, compose setup, operations/runbook document, API reference/OpenAPI, meaningful README, branch-protection guidance, `.nvmrc`, or production deployment documentation. `render.yaml` has only basic process metadata.

**Fix:** Add reproducible runtime/version config, local Compose, non-root multi-stage Docker build, operations/API/runbook docs, and full setup/deployment documentation.

## Low

### L-01 — Formatting and maintainability make review harder

**Files:** most `apps/web/app/*`, controllers/routes

Many entire components and multiple server statements are single lines; server JS has no JSDoc/`checkJs`. The existing `page.module.css` and starter assets are unused, and the README remains the Turborepo template.

**Fix:** Reformat touched files, remove obsolete starter assets only when safe, use JSDoc with `checkJs` rather than a risky server TypeScript migration, and replace starter documentation.

### L-02 — CI security and repository hygiene controls are absent

**Files:** `.github/workflows/ci.yml`, repository root

CI lacks npm audit, dependency update automation, CodeQL, secret scanning, cache configuration, Playwright smoke tests, and branch-protection documentation. Node is CI-pinned but not locally pinned via `.nvmrc`.

**Fix:** Add the requested security/quality workflows and reproducible Node version files after the functional test foundation is in place.

## Positive observations

- All currently configured lint, typecheck, server tests, and production build checks pass.
- The verse provider already has an isolated module, the active Verse queries are user-scoped, tags are normalized, and a partial duplicate index exists.
- API versioning, Helmet, body-size limits, basic CORS allow-listing, and a liveness route already exist.

## Audit conclusion

The repository is a working prototype with a sound initial data boundary, not yet a production-grade private study application. The recommended implementation order is: security/operability foundation; v2 data model and migration; public reader; app shell; notebook/capture; search/reuse; retention; then trust and deployment polish.

## v2 pivot findings

### Critical — The existing UI has no public/private product boundary

**Files:** `apps/web/app/layout.tsx`, `apps/web/app/page.tsx`, `apps/web/components/AppShell.tsx`

The public root route renders an authenticated dashboard shell, and the sidebar replaces the required top-right login/header pattern. There are no Quran public routes or landing page. This must be replaced in Phase 3 rather than incrementally patched.

### Critical — Existing domain model cannot represent the v2 product

**Files:** `apps/server/src/models/verse.model.js`, `apps/server/src/models/readingLog.model.js`

Only Verse and ReadingLog collections exist. There is no flexible free-form Entry, nestable Section, Source, bookmark/highlight, user setting, or feature-flag model. Treat Verse as legacy data and write an idempotent migration in Phase 2; do not overload it further.

### High — Quran reader source is not yet licensed or selected

**Files:** `apps/server/src/services/quran.provider.js`, `docs/CONTENT_SOURCES.md`

The existing provider only fetches a single English translation ayah. It does not supply Uthmani Arabic, language selection, surah metadata, or a documented redistribution licence. Per v2 constraints, no complete Quran dataset may be bundled or cached until the provider licence is verified and recorded.

### High — The interface is prototype-level rather than a v2 notebook

**Files:** `apps/web/app/*`, `apps/web/components/*`

Pages are minimal single-line components; most lack loading, error, empty, accessibility, responsive/mobile, editor, autosave, theme, and public metadata behaviours. The old Verse Journal UI should be replaced in the v2 shell phase, not expanded feature by feature.
