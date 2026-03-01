/**
 * Gamification system: streaks, badges, daily challenge
 */
import { db } from './db';
import type { FicheSDD } from './ecos-types';

// ─── Types ───
export interface GamificationData {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string; // YYYY-MM-DD
  totalReviews: number;
  totalDays: number;
  badges: Badge[];
  dailyChallengeDate: string;
  dailyChallengeSddNumero: number;
  dailyChallengeCompleted: boolean;
}

export interface Badge {
  id: string;
  label: string;
  icon: string;
  description: string;
  unlockedAt?: string; // ISO date when earned
}

// ─── All possible badges ───
export const ALL_BADGES: Omit<Badge, 'unlockedAt'>[] = [
  { id: 'first_review', label: 'Première révision', icon: '🌱', description: 'Réviser une SDD pour la première fois' },
  { id: 'streak_3', label: '3 jours de suite', icon: '🔥', description: 'Maintenir un streak de 3 jours' },
  { id: 'streak_7', label: 'Semaine parfaite', icon: '⚡', description: 'Maintenir un streak de 7 jours' },
  { id: 'streak_30', label: 'Mois d\'acier', icon: '💎', description: 'Maintenir un streak de 30 jours' },
  { id: 'sdd_10', label: '10 SDD vues', icon: '📖', description: 'Consulter au moins 10 SDD' },
  { id: 'sdd_50', label: '50 SDD vues', icon: '📚', description: 'Consulter au moins 50 SDD' },
  { id: 'sdd_100', label: 'Centurion', icon: '🏛️', description: 'Consulter au moins 100 SDD' },
  { id: 'sdd_356', label: 'Complétiste', icon: '👑', description: 'Avoir vu les 356 SDD' },
  { id: 'mastered_10', label: '10 maîtrisées', icon: '🎯', description: 'Maîtriser 10 SDD' },
  { id: 'mastered_50', label: '50 maîtrisées', icon: '🏆', description: 'Maîtriser 50 SDD' },
  { id: 'mastered_100', label: 'Expert', icon: '🧠', description: 'Maîtriser 100 SDD' },
  { id: 'daily_5', label: '5 défis quotidiens', icon: '📅', description: 'Compléter 5 défis quotidiens' },
  { id: 'daily_20', label: '20 défis quotidiens', icon: '🗓️', description: 'Compléter 20 défis quotidiens' },
];

const GAMIFICATION_KEY = 'gamification';

function today(): string {
  return new Date().toISOString().split('T')[0];
}

/** Seeded random for daily challenge (deterministic per day) */
function dailySeed(dateStr: string): number {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = ((hash << 5) - hash) + dateStr.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export async function getGamificationData(): Promise<GamificationData> {
  const raw = await db.settings.where('key').equals(GAMIFICATION_KEY).first();
  if (raw?.value) {
    try {
      return JSON.parse(raw.value);
    } catch { /* fallthrough */ }
  }
  // Default
  const t = today();
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastActivityDate: '',
    totalReviews: 0,
    totalDays: 0,
    badges: [],
    dailyChallengeDate: t,
    dailyChallengeSddNumero: 1,
    dailyChallengeCompleted: false,
  };
}

async function saveGamificationData(data: GamificationData): Promise<void> {
  const existing = await db.settings.where('key').equals(GAMIFICATION_KEY).first();
  const value = JSON.stringify(data);
  if (existing) {
    await db.settings.update(existing.id!, { value });
  } else {
    await db.settings.add({ key: GAMIFICATION_KEY, value });
  }
}

/**
 * Called after any review activity. Updates streak + checks badges.
 */
export async function recordActivity(fichesSDD: FicheSDD[]): Promise<{ newBadges: Badge[] }> {
  const data = await getGamificationData();
  const t = today();

  // Update streak
  if (data.lastActivityDate !== t) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    if (data.lastActivityDate === yesterdayStr) {
      data.currentStreak++;
    } else if (data.lastActivityDate !== t) {
      data.currentStreak = 1;
    }

    data.longestStreak = Math.max(data.longestStreak, data.currentStreak);
    data.lastActivityDate = t;
    data.totalDays++;
  }

  data.totalReviews++;

  // Check badges
  const newBadges: Badge[] = [];
  const earned = new Set(data.badges.map(b => b.id));

  const vues = fichesSDD.filter(f => f.statutRevision !== 'non_vue').length;
  const maitrisees = fichesSDD.filter(f => f.statutRevision === 'maitrisee').length;
  const dailiesCompleted = data.badges.filter(b => b.id.startsWith('daily_')).length; // approximate

  const checks: [string, boolean][] = [
    ['first_review', data.totalReviews >= 1],
    ['streak_3', data.currentStreak >= 3],
    ['streak_7', data.currentStreak >= 7],
    ['streak_30', data.currentStreak >= 30],
    ['sdd_10', vues >= 10],
    ['sdd_50', vues >= 50],
    ['sdd_100', vues >= 100],
    ['sdd_356', vues >= 356],
    ['mastered_10', maitrisees >= 10],
    ['mastered_50', maitrisees >= 50],
    ['mastered_100', maitrisees >= 100],
  ];

  for (const [id, condition] of checks) {
    if (!earned.has(id) && condition) {
      const badgeDef = ALL_BADGES.find(b => b.id === id)!;
      const badge = { ...badgeDef, unlockedAt: t };
      data.badges.push(badge);
      newBadges.push(badge);
    }
  }

  await saveGamificationData(data);
  return { newBadges };
}

/**
 * Get today's daily challenge SDD number
 */
export function getDailyChallengeSddNumero(totalSdd: number = 356): number {
  const t = today();
  const seed = dailySeed(t);
  return (seed % totalSdd) + 1;
}

/**
 * Mark daily challenge as completed
 */
export async function completeDailyChallenge(): Promise<Badge[]> {
  const data = await getGamificationData();
  const t = today();

  if (data.dailyChallengeDate !== t) {
    data.dailyChallengeDate = t;
    data.dailyChallengeCompleted = false;
  }

  if (!data.dailyChallengeCompleted) {
    data.dailyChallengeCompleted = true;

    // Count total completed dailies
    // We track this via a counter in totalDailies
    const totalDailies = (data as any).totalDailies ?? 0;
    (data as any).totalDailies = totalDailies + 1;

    const earned = new Set(data.badges.map(b => b.id));
    const newBadges: Badge[] = [];

    if (!earned.has('daily_5') && totalDailies + 1 >= 5) {
      const badge = { ...ALL_BADGES.find(b => b.id === 'daily_5')!, unlockedAt: t };
      data.badges.push(badge);
      newBadges.push(badge);
    }
    if (!earned.has('daily_20') && totalDailies + 1 >= 20) {
      const badge = { ...ALL_BADGES.find(b => b.id === 'daily_20')!, unlockedAt: t };
      data.badges.push(badge);
      newBadges.push(badge);
    }

    await saveGamificationData(data);
    return newBadges;
  }

  await saveGamificationData(data);
  return [];
}
