/**
 * SM-2 Spaced Repetition Algorithm
 * Adapted for ECOS SDD revision
 */

export interface SM2Result {
  easeFactor: number;
  interval: number;       // days
  nextReviewDate: string; // ISO date string
}

/**
 * Quality ratings:
 * 0 = non_vue (complete blackout)
 * 3 = en_cours (significant difficulty)
 * 5 = maitrisee (perfect response)
 */
export function mapStatusToQuality(status: 'non_vue' | 'en_cours' | 'maitrisee'): number {
  switch (status) {
    case 'maitrisee': return 5;
    case 'en_cours': return 3;
    case 'non_vue': return 0;
  }
}

/**
 * SM-2 algorithm: computes next review date based on quality of response
 */
export function sm2(
  quality: number,
  previousEaseFactor: number = 2.5,
  previousInterval: number = 0,
  repetition: number = 0,
): SM2Result {
  // Clamp quality to 0-5
  const q = Math.max(0, Math.min(5, quality));

  // Calculate new ease factor
  let ef = previousEaseFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
  ef = Math.max(1.3, ef); // minimum ease factor

  let interval: number;
  let rep = repetition;

  if (q < 3) {
    // Failed: reset
    rep = 0;
    interval = 1;
  } else {
    rep++;
    if (rep === 1) {
      interval = 1;
    } else if (rep === 2) {
      interval = 6;
    } else {
      interval = Math.round(previousInterval * ef);
    }
  }

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + interval);

  return {
    easeFactor: Math.round(ef * 100) / 100,
    interval,
    nextReviewDate: nextDate.toISOString().split('T')[0],
  };
}

/**
 * Get cards due for review today, sorted by urgency (most overdue first)
 */
export function getDueCards<T extends { nextReviewDate?: string; easeFactor?: number }>(
  cards: T[],
): T[] {
  const today = new Date().toISOString().split('T')[0];
  return cards
    .filter(c => !c.nextReviewDate || c.nextReviewDate <= today)
    .sort((a, b) => {
      // Cards without review date first (never reviewed)
      if (!a.nextReviewDate && !b.nextReviewDate) return 0;
      if (!a.nextReviewDate) return -1;
      if (!b.nextReviewDate) return 1;
      // Then by date (most overdue first)
      return a.nextReviewDate.localeCompare(b.nextReviewDate);
    });
}

/**
 * Count cards due today
 */
export function countDueToday<T extends { nextReviewDate?: string }>(cards: T[]): number {
  const today = new Date().toISOString().split('T')[0];
  return cards.filter(c => !c.nextReviewDate || c.nextReviewDate <= today).length;
}
