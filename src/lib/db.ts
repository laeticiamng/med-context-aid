import Dexie, { type Table } from 'dexie'; // patched types
import type { FicheSDD, TrainingSession } from './ecos-types';

export interface MedFiche {
  id?: number;
  syncId?: string;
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
  weight: number;
  source: 'fiche' | 'sdd';
}

export type MatchSource = 'fiches' | 'ecos' | 'both';

export interface ListeningSession {
  id?: number;
  syncId?: string;
  startedAt: Date;
  endedAt?: Date;
  transcription: string;
  fichesDisplayed: { ficheId: number; titre: string; timestamp: Date }[];
  duration?: number;
  updatedAt?: Date;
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
  fichesSDD!: Table<FicheSDD>;
  trainingSessions!: Table<TrainingSession>;

  constructor() {
    super('MedContextDB');
    this.version(1).stores({
      fiches: '++id, titre, categorie, *tags',
      invertedIndex: '++id, word, ficheId',
      sessions: '++id, startedAt',
      settings: '++id, &key',
    });
    this.version(2).stores({
      fiches: '++id, titre, categorie, *tags',
      invertedIndex: '++id, word, ficheId',
      sessions: '++id, startedAt',
      settings: '++id, &key',
      fichesSDD: '++id, numero, titre, famille, *tags, *specialites, difficulte, tombabilite, statutRevision',
      trainingSessions: '++id, date',
    });
    this.version(3).stores({
      fiches: '++id, titre, categorie, *tags',
      invertedIndex: '++id, word, ficheId, source',
      sessions: '++id, startedAt',
      settings: '++id, &key',
      fichesSDD: '++id, numero, titre, famille, *tags, *specialites, difficulte, tombabilite, statutRevision',
      trainingSessions: '++id, date',
    });
    this.version(4).stores({
      fiches: '++id, titre, categorie, *tags',
      invertedIndex: '++id, word, ficheId, source',
      sessions: '++id, startedAt',
      settings: '++id, &key',
      fichesSDD: '++id, numero, titre, famille, *tags, *specialites, difficulte, tombabilite, statutRevision, nextReviewDate, sourceValidation',
      trainingSessions: '++id, date',
    });
    this.version(5).stores({
      fiches: '++id, titre, categorie, *tags, syncId',
      invertedIndex: '++id, word, ficheId, source',
      sessions: '++id, startedAt, syncId',
      settings: '++id, &key',
      fichesSDD: '++id, numero, titre, famille, *tags, *specialites, difficulte, tombabilite, statutRevision, nextReviewDate, sourceValidation',
      trainingSessions: '++id, date, syncId',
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
