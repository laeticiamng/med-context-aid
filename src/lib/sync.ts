import { supabase } from '@/integrations/supabase/client';
import { db, MedFiche, ListeningSession } from './db';
import type { FicheSDD, TrainingSession } from './ecos-types';

const BATCH_SIZE = 50;
const PAGE_SIZE = 1000;

const DEBUG = import.meta.env.DEV;
function logApi(label: string, detail?: unknown) {
  if (DEBUG) console.log(`[Sync] ${label}`, detail ?? '');
}

/** Generate a UUID v4 */
function uuid(): string {
  return crypto.randomUUID();
}

/** Fetch all rows from a table with pagination to avoid the 1000-row default limit */
async function fetchAllRows<T = any>(
  table: string,
  filters: { column: string; value: string }[],
  selectColumns = '*',
): Promise<T[]> {
  const allRows: T[] = [];
  let from = 0;
  while (true) {
    let query = (supabase as any).from(table).select(selectColumns).range(from, from + PAGE_SIZE - 1);
    for (const f of filters) {
      query = query.eq(f.column, f.value);
    }
    const { data, error } = await query;
    if (error) throw error;
    if (!data || data.length === 0) break;
    allRows.push(...data);
    if (data.length < PAGE_SIZE) break;
    from += PAGE_SIZE;
  }
  return allRows;
}

/** Upsert rows in batches of BATCH_SIZE */
async function batchUpsert(
  table: string,
  rows: Record<string, unknown>[],
  onConflict: string,
) {
  if (rows.length === 0) return;
  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const chunk = rows.slice(i, i + BATCH_SIZE);
    const { error } = await (supabase as any).from(table).upsert(chunk, { onConflict });
    if (error) throw error;
  }
}

/** Ensure every local record has a syncId */
async function ensureSyncIds() {
  const fiches = await db.fiches.filter(f => !f.syncId).toArray();
  for (const f of fiches) {
    await db.fiches.update(f.id!, { syncId: uuid() });
  }
  const sessions = await db.sessions.filter(s => !s.syncId).toArray();
  for (const s of sessions) {
    await db.sessions.update(s.id!, { syncId: uuid() });
  }
  const trainings = await db.trainingSessions.filter(t => !(t as any).syncId).toArray();
  for (const t of trainings) {
    await db.trainingSessions.update(t.id!, { syncId: uuid() } as any);
  }
}

// ============ FICHES SYNC ============

async function syncFiches(userId: string): Promise<{ pushed: number; pulled: number }> {
  await ensureSyncIds();
  const local = await db.fiches.toArray();

  const remote = await fetchAllRows('user_fiches', [{ column: 'user_id', value: userId }]);

  const remoteMap = new Map((remote || []).map(r => [r.sync_id, r]));
  const localMap = new Map(local.filter(f => f.syncId).map(f => [f.syncId!, f]));

  // Collect rows to push
  const toPush: Record<string, unknown>[] = [];
  for (const f of local) {
    if (!f.syncId) continue;
    const r = remoteMap.get(f.syncId);
    const localTime = f.updatedAt.getTime();
    if (!r || new Date(r.updated_at).getTime() < localTime) {
      toPush.push({
        user_id: userId,
        sync_id: f.syncId,
        titre: f.titre,
        categorie: f.categorie,
        tags: f.tags,
        contenu: f.contenu,
        resume_rapide: f.resumeRapide || null,
        priorite: f.priorite,
        hits: f.hits,
        created_at: f.createdAt.toISOString(),
        updated_at: f.updatedAt.toISOString(),
      });
    }
  }
  logApi('syncFiches push', { count: toPush.length });
  await batchUpsert('user_fiches', toPush, 'user_id,sync_id');

  // Pull remote → local
  let pulled = 0;
  for (const r of (remote || [])) {
    const l = localMap.get(r.sync_id);
    const remoteTime = new Date(r.updated_at).getTime();
    if (!l) {
      await db.fiches.add({
        syncId: r.sync_id,
        titre: r.titre,
        categorie: r.categorie,
        tags: r.tags || [],
        contenu: r.contenu,
        resumeRapide: r.resume_rapide || undefined,
        priorite: r.priorite,
        hits: r.hits,
        createdAt: new Date(r.created_at),
        updatedAt: new Date(r.updated_at),
      });
      pulled++;
    } else if (remoteTime > l.updatedAt.getTime()) {
      await db.fiches.update(l.id!, {
        titre: r.titre,
        categorie: r.categorie,
        tags: r.tags || [],
        contenu: r.contenu,
        resumeRapide: r.resume_rapide || undefined,
        priorite: r.priorite,
        hits: r.hits,
        updatedAt: new Date(r.updated_at),
      });
      pulled++;
    }
  }
  logApi('syncFiches complete', { pushed: toPush.length, pulled });
  return { pushed: toPush.length, pulled };
}

async function syncSessions(userId: string): Promise<{ pushed: number; pulled: number }> {
  const local = await db.sessions.toArray();

  const remote = await fetchAllRows('user_sessions', [{ column: 'user_id', value: userId }]);

  const remoteMap = new Map((remote || []).map(r => [r.sync_id, r]));
  const localMap = new Map(local.filter(s => s.syncId).map(s => [s.syncId!, s]));

  const toPush: Record<string, unknown>[] = [];
  for (const s of local) {
    if (!s.syncId) continue;
    const r = remoteMap.get(s.syncId);
    const localTime = (s.updatedAt || s.startedAt).getTime();
    if (!r || new Date(r.updated_at).getTime() < localTime) {
      toPush.push({
        user_id: userId,
        sync_id: s.syncId,
        started_at: s.startedAt.toISOString(),
        ended_at: s.endedAt?.toISOString() || null,
        transcription: s.transcription,
        fiches_displayed: JSON.stringify(s.fichesDisplayed),
        duration: s.duration || null,
        updated_at: (s.updatedAt || s.startedAt).toISOString(),
      });
    }
  }
  logApi('syncSessions push', { count: toPush.length });
  await batchUpsert('user_sessions', toPush, 'user_id,sync_id');

  let pulled = 0;
  for (const r of (remote || [])) {
    const l = localMap.get(r.sync_id);
    if (!l) {
      await db.sessions.add({
        syncId: r.sync_id,
        startedAt: new Date(r.started_at),
        endedAt: r.ended_at ? new Date(r.ended_at) : undefined,
        transcription: r.transcription,
        fichesDisplayed: typeof r.fiches_displayed === 'string' ? JSON.parse(r.fiches_displayed) : (r.fiches_displayed || []),
        duration: r.duration || undefined,
        updatedAt: new Date(r.updated_at),
      });
      pulled++;
    }
  }
  logApi('syncSessions complete', { pushed: toPush.length, pulled });
  return { pushed: toPush.length, pulled };
}

async function syncSddProgress(userId: string): Promise<{ pushed: number; pulled: number }> {
  const allSdd = await db.fichesSDD.toArray();
  const userProgress = allSdd.filter(s =>
    s.statutRevision !== 'non_vue' || s.notesPersonnelles || s.favori || (s.scoresMoyens?.length > 0)
  );

  const remote = await fetchAllRows('user_sdd_progress', [{ column: 'user_id', value: userId }]);

  const remoteMap = new Map((remote || []).map(r => [r.sdd_numero, r]));

  const toPush: Record<string, unknown>[] = [];
  for (const sdd of userProgress) {
    const r = remoteMap.get(sdd.numero);
    const localDates = sdd.datesDernieresRevisions || [];
    const localLastUpdate = localDates.length > 0
      ? new Date(localDates[localDates.length - 1]).getTime()
      : 0;
    const remoteLastUpdate = r ? new Date(r.updated_at).getTime() : 0;

    if (!r || remoteLastUpdate < localLastUpdate) {
      toPush.push({
        user_id: userId,
        sdd_numero: sdd.numero,
        statut_revision: sdd.statutRevision,
        notes_personnelles: sdd.notesPersonnelles || '',
        scores_moyens: sdd.scoresMoyens || [],
        dates_revisions: sdd.datesDernieresRevisions || [],
        favori: sdd.favori,
        ease_factor: sdd.easeFactor || null,
        interval: sdd.interval || null,
        next_review_date: sdd.nextReviewDate || null,
        updated_at: new Date().toISOString(),
      });
    }
  }
  logApi('syncSddProgress push', { count: toPush.length });
  await batchUpsert('user_sdd_progress', toPush, 'user_id,sdd_numero');

  let pulled = 0;
  for (const r of (remote || [])) {
    const local = allSdd.find(s => s.numero === r.sdd_numero);
    if (!local) continue;

    const localDates = local.datesDernieresRevisions || [];
    const localLastUpdate = localDates.length > 0
      ? new Date(localDates[localDates.length - 1]).getTime()
      : 0;
    const remoteLastUpdate = new Date(r.updated_at).getTime();

    if (remoteLastUpdate > localLastUpdate) {
      await db.fichesSDD.update(local.id!, {
        statutRevision: r.statut_revision as any,
        notesPersonnelles: r.notes_personnelles,
        scoresMoyens: r.scores_moyens || [],
        datesDernieresRevisions: r.dates_revisions || [],
        favori: r.favori,
        easeFactor: r.ease_factor || undefined,
        interval: r.interval || undefined,
        nextReviewDate: r.next_review_date || undefined,
      });
      pulled++;
    }
  }
  return { pushed: toPush.length, pulled };
}

async function syncTrainingSessions(userId: string): Promise<{ pushed: number; pulled: number }> {
  const local = await db.trainingSessions.toArray();

  const remote = await fetchAllRows('user_training_sessions', [{ column: 'user_id', value: userId }]);

  const remoteMap = new Map((remote || []).map(r => [r.sync_id, r]));
  const localMap = new Map(local.filter(t => (t as any).syncId).map(t => [(t as any).syncId!, t]));

  const toPush: Record<string, unknown>[] = [];
  for (const t of local) {
    const syncId = (t as any).syncId;
    if (!syncId) continue;
    const r = remoteMap.get(syncId);
    if (!r) {
      toPush.push({
        user_id: userId,
        sync_id: syncId,
        date: t.date instanceof Date ? t.date.toISOString() : t.date,
        mode: t.mode,
        stations: JSON.stringify(t.stations),
        score_total: t.scoreTotal,
        score_max: t.scoreMax,
        duree_total: t.dureeTotal,
        updated_at: new Date().toISOString(),
      });
    }
  }
  logApi('syncTrainingSessions push', { count: toPush.length });
  await batchUpsert('user_training_sessions', toPush, 'user_id,sync_id');

  let pulled = 0;
  for (const r of (remote || [])) {
    if (!localMap.has(r.sync_id)) {
      await db.trainingSessions.add({
        syncId: r.sync_id,
        date: new Date(r.date),
        mode: r.mode as any,
        stations: typeof r.stations === 'string' ? JSON.parse(r.stations) : (r.stations || []),
        scoreTotal: r.score_total,
        scoreMax: r.score_max,
        dureeTotal: r.duree_total,
      } as any);
      pulled++;
    }
  }
  logApi('syncTrainingSessions complete', { pushed: toPush.length, pulled });
  return { pushed: toPush.length, pulled };
}

// ============ MAIN SYNC ============

export type SyncStatus = 'idle' | 'syncing' | 'success' | 'error';

export interface SyncProgress {
  step: number;
  totalSteps: number;
  label: string;
}

export interface SyncSummary {
  pushed: number;
  pulled: number;
}

const SYNC_STEPS = [
  { fn: syncFiches, label: 'Fiches médicales' },
  { fn: syncSessions, label: 'Sessions d\'écoute' },
  { fn: syncSddProgress, label: 'Progression SDD' },
  { fn: syncTrainingSessions, label: 'Entraînements ECOS' },
];

export async function syncAll(
  userId: string,
  onProgress?: (progress: SyncProgress) => void,
): Promise<SyncSummary> {
  const totalSteps = SYNC_STEPS.length;
  let totalPushed = 0;
  let totalPulled = 0;
  for (let i = 0; i < SYNC_STEPS.length; i++) {
    onProgress?.({ step: i, totalSteps, label: SYNC_STEPS[i].label });
    const { pushed, pulled } = await SYNC_STEPS[i].fn(userId);
    totalPushed += pushed;
    totalPulled += pulled;
  }
  onProgress?.({ step: totalSteps, totalSteps, label: 'Terminé' });
  return { pushed: totalPushed, pulled: totalPulled };
}
