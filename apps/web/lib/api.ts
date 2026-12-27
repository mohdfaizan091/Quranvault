export type Verse = { _id: string; surah: number; ayat: number; surahName: string; surahNameArabic?: string; translation: string; personalLesson: string; tags: string[]; createdAt: string };
const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api/v1';
export async function api<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, { ...init, headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', ...init.headers } });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.message || 'Request failed');
  return payload.data as T;
}
