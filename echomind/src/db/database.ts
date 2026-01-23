import Dexie, { type EntityTable } from 'dexie';

export interface Document {
  id?: number;
  title: string;
  content: string;     
  category: string;
  createdAt: number;
}

const db = new Dexie('EchoMindDB') as Dexie & {
  documents: EntityTable<Document, 'id'>;
};

db.version(1).stores({
  documents: '++id, title, category, createdAt'
});

export {db};