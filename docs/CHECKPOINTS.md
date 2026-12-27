# Checkpoints

## C19–C28

**Kya bana:** Quran provider ko `quran.provider.js` mein isolate kiya, AI default off rakha, verse model/validation/pagination harden ki, tag search + related verses, UTC-safe reading logs, Node tests + CI test step, aur complete authenticated Next UI (journal, themes, dashboard, reading, speech builder) add ki. Deploy-readiness ke liye env examples, health check, CORS allow-list aur Vercel/Render configs add hue.

**Why / why not:** Provider boundary rakhi so source change ek file tak limited rahe; controller mein direct API call rakhna quick tha but future migration risky hoti. Speech builder client-side saved notes se banta hai, AI se nahi, so translation kabhi rewrite nahi hoti aur no-credit requirement satisfy hoti hai.

**Devil's advocate:** “Client-side speech filtering mein 100 verses ka limit kyun?”  Personal single-user scope mein responsive aur simple hai, but large journals ke liye dedicated paginated server-side topic-outline endpoint next improvement hoga.

**Verification:** Initial `npm install` Windows EPERM workspace-symlink restriction ki wajah se fail hua (koi dependency needed nahi thi). Uske baad `npm run lint`, `npm run check-types`, `npm run test --workspace=server` (3/3 pass), aur `npm run build` (9 routes compiled) green rahe.
