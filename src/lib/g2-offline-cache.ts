/**
 * G2 Offline HUD Cache
 *
 * Pre-loads favorite fiches from Dexie, formats them as HUDScreen[],
 * and stores them in memory for instant display on the G2.
 *
 * When matching returns a result, the hook checks the cache first:
 * - Hit → instant send (0ms formatting)
 * - Miss → format on-the-fly (<1ms, the normal path)
 */

import { db } from './db';
import { formatFicheSDD, type HUDScreen, type HUDFormatterOptions } from './hud-formatter';
import type { FicheSDD } from './ecos-types';

export class G2OfflineCache {
  private cache = new Map<number, HUDScreen[]>();
  private formatOptions: HUDFormatterOptions;

  constructor(options?: Partial<HUDFormatterOptions>) {
    this.formatOptions = {
      language: options?.language ?? 'fr',
      maxLinesPerScreen: options?.maxLinesPerScreen ?? 5,
      maxCharsPerLine: options?.maxCharsPerLine ?? 28,
      stripEmoji: options?.stripEmoji ?? true,
    };
  }

  /**
   * Load all fiches marked as 'favori' and pre-format them.
   */
  async preload(): Promise<void> {
    const favorites = await db.fichesSDD
      .filter((f: FicheSDD) => f.favori === true)
      .toArray();

    this.cache.clear();
    for (const fiche of favorites) {
      if (fiche.id != null) {
        const screens = formatFicheSDD(fiche, this.formatOptions);
        this.cache.set(fiche.id, screens);
      }
    }
  }

  /**
   * Get pre-formatted screens for a fiche, or null if not cached.
   */
  getScreens(ficheId: number): HUDScreen[] | null {
    return this.cache.get(ficheId) ?? null;
  }

  /**
   * Remove a single fiche from the cache (e.g. after edit/unfavorite).
   */
  invalidate(ficheId: number): void {
    this.cache.delete(ficheId);
  }

  /**
   * Clear the entire cache.
   */
  invalidateAll(): void {
    this.cache.clear();
  }

  /**
   * Number of fiches currently cached.
   */
  getCacheSize(): number {
    return this.cache.size;
  }

  /**
   * Update formatting options and re-preload.
   */
  async updateOptions(options: Partial<HUDFormatterOptions>): Promise<void> {
    Object.assign(this.formatOptions, options);
    await this.preload();
  }
}
