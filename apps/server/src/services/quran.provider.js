/** The only module that knows the current translation provider. */
export const getVerse = async (surah, ayat) => {
  const response = await fetch(`https://api.alquran.cloud/v1/ayah/${surah}:${ayat}/en.asad`);
  if (!response.ok) throw Object.assign(new Error('Translation provider is unavailable'), { statusCode: 502 });
  const data = await response.json();
  if (data.code !== 200 || !data.data) throw Object.assign(new Error('Verse not found'), { statusCode: 404 });
  return {
    translation: data.data.text,
    surahName: data.data.surah.englishName,
    surahNameArabic: data.data.surah.name,
  };
};
