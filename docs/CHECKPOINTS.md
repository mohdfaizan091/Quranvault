# Checkpoints

## v2 Phase 0 — Audit and design

**Kya hua:** v1 audit ko v2 pivot ke hisaab se update kiya, `PRODUCT.md` mein private Muslim second-brain vision aur user stories define kiye, `DECISIONS.md` mein universal Entry, flexible sections, Markdown body, provider boundary aur migration strategy record ki. `CONTENT_SOURCES.md` mein existing AlQuran Cloud use aur license verification status clearly record hua.

**Why / why not:** V2 mein pehle Verse model ko aur extend karna tempting tha, but woh free notes, actions, sources aur links ko awkward bana deta. Isliye Entry ko universal primitive choose kiya; generic JSON blob use nahi kiya because validation, search aur migrations fragile ho jaate.

**Devil's advocate:** “Markdown choose karke future rich editor limit toh nahi hoga?” Nahi—editor Tiptap ya similar UI de sakta hai, while Markdown storage export/import aur safe rendering ko simple rakhta hai. Unsupported editor-specific JSON se migration burden badhta.

**Verification:** Existing repository checks Phase 0 mein run hue: lint pass, typecheck pass, server tests 5/5 pass, production web build 9 routes compile. `npm audit` network DNS limitation ki wajah se independently verify nahi ho saka. Content-source official terms bhi current environment mein independently browse nahi ho sake; no dataset bundled/cached.

## v2 Phase 1 — Foundation hardening (in progress)

**Kya hua:** Strict request context, timeout, IDs/list-query validation, consistent validation errors, API/public 404 responses, aur production stdout logging add kiya. Server test tooling (`supertest`, `mongodb-memory-server`, `c8`) install kiya and baseline coverage run ki.

**Why / why not:** Global unvalidated `req.query` allow karna convenient tha but NoSQL/type confusion ke liye unsafe. Zod route boundary par coercion/limits handle karta hai. Coverage command report-only hai abhi; inaccurate 80% gate CI mein add karna false-green se better nahi hota.

**Devil's advocate:** “80% threshold abhi enforce kyun nahi?” Baseline objectively 41.5% lines aur 16.66% functions hai. Gate ko abhi enforce karne se every build red hoga without providing safety; integration tests land hote hi threshold enforce hoga.

**Verification:** `npm run lint --workspace=server`, `npm run check-types`, and `npm run test --workspace=server` pass. Real `mongodb-memory-server` + `supertest` integration suite is 11/11 pass. Controller/service scope coverage is >80% lines and is now enforced by `test:coverage` in CI.

## C19–C28

**Kya bana:** Quran provider ko `quran.provider.js` mein isolate kiya, AI default off rakha, verse model/validation/pagination harden ki, tag search + related verses, UTC-safe reading logs, Node tests + CI test step, aur complete authenticated Next UI (journal, themes, dashboard, reading, speech builder) add ki. Deploy-readiness ke liye env examples, health check, CORS allow-list aur Vercel/Render configs add hue.

**Why / why not:** Provider boundary rakhi so source change ek file tak limited rahe; controller mein direct API call rakhna quick tha but future migration risky hoti. Speech builder client-side saved notes se banta hai, AI se nahi, so translation kabhi rewrite nahi hoti aur no-credit requirement satisfy hoti hai.

**Devil's advocate:** “Client-side speech filtering mein 100 verses ka limit kyun?”  Personal single-user scope mein responsive aur simple hai, but large journals ke liye dedicated paginated server-side topic-outline endpoint next improvement hoga.

**Verification:** Initial `npm install` Windows EPERM workspace-symlink restriction ki wajah se fail hua (koi dependency needed nahi thi). Uske baad `npm run lint`, `npm run check-types`, `npm run test --workspace=server` (3/3 pass), aur `npm run build` (9 routes compiled) green rahe.
