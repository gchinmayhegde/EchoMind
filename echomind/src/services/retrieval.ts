import { db, type Chunk } from '../db/database';

const STOP_WORDS = new Set(['the', 'is', 'in', 'at', 'of', 'on', 'and', 'a', 'to']);

export const searchRelevantChunks = async (query: string, docId: number): Promise<Chunk[]> => {
  const tokens = query.toLowerCase()
    .split(/\s+/)
    .filter(word => word.length > 2 && !STOP_WORDS.has(word));

  if (tokens.length === 0) return [];

  const allChunks = await db.chunks.where('docId').equals(docId).toArray();

  const scoredChunks = allChunks.map(chunk => {
    let score = 0;
    const lowerText = chunk.text.toLowerCase();

    if (lowerText.includes(query.toLowerCase())) {
      score += 50; 
    }

    tokens.forEach(token => {
      if (lowerText.includes(token)) {
        score += 10;
        const count = lowerText.split(token).length - 1;
        score += count * 2;
      }
    });

    return { chunk, score };
  });

  return scoredChunks
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map(item => item.chunk);
};