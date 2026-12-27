# QuranVault final report

## Built

- Secure Clerk-scoped Verse Journal API with a translation-provider boundary, duplicate prevention, pagination, normalized tags, soft deletes, related verses, and AI disabled by default.
- UTC-normalized Reading Log API with upsert-per-surah/day, progress totals, and streak calculation.
- Next.js app shell with Clerk sign-in/sign-up, dashboard, verse journal/detail editing, theme explorer, reading UI, and a no-AI speech outline using only saved verses and personal lessons.
- CI lint/type/build/test steps, env templates, production CORS allow-list, health endpoint, and Render/Vercel configuration.

## Deviations

The supplied code did not contain reading-log routes/controllers or a populated shared package, despite the brief describing them as existing; these were created. The service uses Node's built-in test runner rather than adding a testing dependency.

## Known limitations

- The translation provider is an external public API; no caching or fallback is configured.
- Speech Builder filters the loaded journal (up to 100 verses); a future server-side endpoint is appropriate for very large journals.
- A live authenticated API request needs local Clerk and MongoDB configuration, so it cannot be performed safely without those locally configured services.

## Manual steps

1. Set the real Clerk, MongoDB, and production URL values from the included `.env.example` files.
2. Configure Vercel with `NEXT_PUBLIC_API_URL` and Render with the server variables, then deploy only after reviewing production settings.
3. Choose and implement a replacement content source later by changing `apps/server/src/services/quran.provider.js` only.
