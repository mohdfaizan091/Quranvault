export const SURAH_COUNT = 114;
export const TAG_MAX_LENGTH = 40;
export const TAG_MAX_COUNT = 12;
export const PAGE_DEFAULT_LIMIT = 20;
export const PAGE_MAX_LIMIT = 100;

export const normalizeTags = (tags = []) =>
  [...new Set(tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean))];
