/** The only module that knows the current translation provider. */
const cache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;
const TIMEOUT_MS = 8000;

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

export const getVerse = async (surah, ayat) => {
  const key = `${surah}:${ayat}`;
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const url = `https://api.alquran.cloud/v1/ayah/${key}/en.asad`;
  let response;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      response = await fetch(url, { signal: controller.signal });
      if (response.ok || (response.status < 500 && response.status !== 429)) break;
    } catch {
      if (attempt === 2) throw Object.assign(new Error('Translation provider is temporarily unavailable'), { statusCode: 503 });
    } finally { clearTimeout(timeout); }
    await wait(150 * (attempt + 1));
  }
  if (!response) throw Object.assign(new Error('Translation provider is temporarily unavailable'), { statusCode: 503 });
  if (!response.ok) throw Object.assign(new Error(response.status === 404 ? 'Verse not found' : 'Translation provider is temporarily unavailable'), { statusCode: response.status === 404 ? 404 : 503 });
  const data = await response.json();
  if (data.code !== 200 || !data.data) throw Object.assign(new Error('Verse not found'), { statusCode: 404 });
  const value = {
    translation: data.data.text,
    surahName: data.data.surah.englishName,
    surahNameArabic: data.data.surah.name,
    source: {
      provider: 'alquran.cloud',
      translationKey: 'en.asad',
      translationName: 'Muhammad Asad',
      sourceUrl: url,
      fetchedAt: new Date(),
    },
  };
  cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS });
  return value;
};
