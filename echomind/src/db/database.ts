import Dexie, { type EntityTable } from 'dexie';

export interface Document {
  id?: number;
  title: string;
  category: string;
  createdAt: number;
}

export interface Chunk {
  id?: number;
  docId: number;
  text: string;
  pageNumber: number;
  index: number;
}

const db = new Dexie('EchoMindDB') as Dexie & {
  documents: EntityTable<Document, 'id'>;
  chunks: EntityTable<Chunk, 'id'>;
};

db.version(2).stores({
  documents: '++id, title, category, createdAt',
  chunks: '++id, docId, text' 
});

export { db };