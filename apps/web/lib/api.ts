export type Verse = { _id: string; surah: number; ayat: number; surahName: string; surahNameArabic?: string; translation: string; personalLesson: string; tags: string[]; createdAt: string; source?: { provider: string; translationKey: string; translationName: string; sourceUrl?: string } };
const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
const baseUrl = `${configuredApiUrl.replace(/\/$/, '')}${configuredApiUrl.replace(/\/$/, '').endsWith('/api/v1') ? '' : '/api/v1'}`;
export async function api<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...init.headers } });
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json') ? await response.json() : null;
  if (!response.ok) throw new Error(payload?.message || `Request failed (${response.status})`);
  return payload.data as T;
}
