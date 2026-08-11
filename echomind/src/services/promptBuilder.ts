import { type Chunk } from '../db/database';

export const buildRAGPrompt = (userQuestion: string, relevantChunks: Chunk[]): string => {
  if (relevantChunks.length === 0) {
    return `User Question: ${userQuestion}\n\nNote: No specific context found in the document. Answer based on general knowledge if possible, but admit if you don't know.`;
  }

  const contextBlock = relevantChunks.map((chunk, i) => `
    [SOURCE ${i + 1}] (Page ${chunk.pageNumber})
    ${chunk.text}
  `).join('\n\n');

  return `
    You are a helpful assistant for the "EchoMind" research tool.
    Analyse the following "Context Fragments" extracted from a user's document.
    
    --- CONTEXT FRAGMENTS ---
    ${contextBlock}
    -------------------------
    
    USER QUESTION: "${userQuestion}"
    
    INSTRUCTIONS:
    1. Answer primarily using the provided Context Fragments.
    2. If the answer is in [SOURCE X], cite it like "As mentioned in the document...".
    3. Be concise and professional.
  `;
};