export interface TextChunk {
  id?: string; 
  docId: number;
  text: string;
  pageNumber: number;
  index: number; 
}

export const createChunks = (fullText: string, docId: number): Omit<TextChunk, 'id'>[] => {
  const CHUNK_SIZE = 1000;
  const OVERLAP = 150;
  
  const chunks: Omit<TextChunk, 'id'>[] = [];
  let startIndex = 0;
  let chunkIndex = 0;

  while (startIndex < fullText.length) {
    let endIndex = startIndex + CHUNK_SIZE;

    if (endIndex < fullText.length) {
      const lastPeriod = fullText.lastIndexOf('.', endIndex);
      if (lastPeriod > startIndex + CHUNK_SIZE / 2) {

        endIndex = lastPeriod + 1;
      } else {
        const lastSpace = fullText.lastIndexOf(' ', endIndex);
        if (lastSpace > startIndex) endIndex = lastSpace;
      }
    }

    const chunkText = fullText.slice(startIndex, endIndex).trim();
    
    if (chunkText.length > 50) {
      chunks.push({
        docId,
        text: chunkText,
        pageNumber: 1, 
        index: chunkIndex++
      });
    }

    startIndex = endIndex - OVERLAP;
  }

  return chunks;
};