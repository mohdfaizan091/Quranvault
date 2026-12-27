import { GoogleGenerativeAI } from '@google/generative-ai';

export const generateVerseContext = async (surah, ayat, translation) => {
  if (process.env.AI_ENABLED !== 'true') return null;
  if (!process.env.GEMINI_API_KEY) return null;
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const prompt = `Quran Surah ${surah}, Ayat ${ayat}: "${translation}"
      
Please provide:
1. Literal meaning - what the words literally mean
2. Historical context - when and why this verse was revealed
3. Modern relevance - how this applies today

Respond in JSON format only, no extra text:
{
  "literal": "...",
  "historical": "...",
  "modernRelevance": "..."
}`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return JSON.parse(text.replace(/```json|```/g, '').trim());
};
