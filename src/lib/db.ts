import Dexie, { type Table } from 'dexie';

export interface MedFiche {
  id?: number;
  titre: string;
  categorie: string;
  tags: string[];
  contenu: string;
  resumeRapide?: string;
  priorite: number;
  hits: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface InvertedIndexEntry {
  id?: number;
  word: string;
  ficheId: number;
  weight: number; // 1 for content, 3 for tags
}

export interface ListeningSession {
  id?: number;
  startedAt: Date;
  endedAt?: Date;
  transcription: string;
  fichesDisplayed: { ficheId: number; titre: string; timestamp: Date }[];
  duration?: number;
}

export interface AppSettings {
  id?: number;
  key: string;
  value: string;
}

class MedContextDB extends Dexie {
  fiches!: Table<MedFiche>;
  invertedIndex!: Table<InvertedIndexEntry>;
  sessions!: Table<ListeningSession>;
  settings!: Table<AppSettings>;

  constructor() {
    super('MedContextDB');
    this.version(1).stores({
      fiches: '++id, titre, categorie, *tags',
      invertedIndex: '++id, word, ficheId',
      sessions: '++id, startedAt',
      settings: '++id, &key',
    });
  }
}

export const db = new MedContextDB();

// Settings helpers
export async function getSetting(key: string): Promise<string | undefined> {
  const entry = await db.settings.where('key').equals(key).first();
  return entry?.value;
}

export async function setSetting(key: string, value: string): Promise<void> {
  const existing = await db.settings.where('key').equals(key).first();
  if (existing) {
    await db.settings.update(existing.id!, { value });
  } else {
    await db.settings.add({ key, value });
  }
}
