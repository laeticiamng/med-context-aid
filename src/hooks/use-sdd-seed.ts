import { useState, useEffect } from 'react';
import { db } from '@/lib/db';
import { buildEcosSeedData } from '@/lib/ecos-seed-data';
import { buildAdditionalSddData } from '@/lib/ecos-seed-data-extra';
import { buildSddBatch1 } from '@/lib/sdd-batch-1';
import { buildSddBatch2 } from '@/lib/sdd-batch-2';
import { buildSddBatch3 } from '@/lib/sdd-batch-3';
import { buildSddBatch4 } from '@/lib/sdd-batch-4';
import { buildSddBatch5 } from '@/lib/sdd-batch-5';
import { buildSddStubsEnriched } from '@/lib/sdd-stubs-enriched';
import { rebuildIndexForSDD } from '@/lib/indexing';
import { CLINICAL_PATTERNS } from '@/lib/ecos-clinical-patterns';
import { deduplicateAndAudit, generateMissingSdd, inferSourceValidation, remapBatchEntries } from '@/lib/sdd-audit';
import { getAttendusForSdd, getCompetencesForSdd } from '@/lib/r2c-competences';
import { getItemsConnaissanceForSdd, getDefaultItemsR2CForSdd } from '@/lib/r2c-items-connaissance';
import { toast } from 'sonner';

export let seedPromise: Promise<void> | null = null;

export function resetSeedPromise() {
  seedPromise = null;
}

/**
 * Shared hook to ensure SDD data is seeded exactly once across all pages.
 * Returns true when data is ready.
 */
export function useSddSeed(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!seedPromise) {
      seedPromise = initSddData().then(() => {});
    }
    // Minimum 400ms delay so the loading skeleton is always visible
    Promise.all([seedPromise, new Promise(r => setTimeout(r, 500))]).then(() => setReady(true));
  }, []);

  return ready;
}

async function initSddData() {
  const count = await db.fichesSDD.count();
  if (count > 0) {
    // Already seeded — just run audit
    const existing = await db.fichesSDD.toArray();
    const { report } = deduplicateAndAudit(existing);
    if (report.missing.length > 0 || report.duplicates.length > 0 || report.contentMismatches > 0) {
      const msg = [
        report.missing.length > 0 ? `⚠️ ${report.missing.length} SDD manquantes` : '',
        report.duplicates.length > 0 ? `🔄 ${report.duplicates.length} doublons détectés` : '',
        report.contentMismatches > 0 ? `🚫 ${report.contentMismatches} SDD avec contenu incohérent` : '',
        'Réinitialisez la base dans Paramètres pour corriger.',
      ].filter(Boolean).join('\n');
      toast.warning(msg, { duration: 6000 });
    }
    return;
  }

  // Build all seed data — remap batch entries to correct official SDD numbers
  const mainSeed = [
    ...buildEcosSeedData(),
    ...buildAdditionalSddData(),
  ];
  const batchSeed = remapBatchEntries([
    ...buildSddBatch1(),
    ...buildSddBatch2(),
    ...buildSddBatch3(),
    ...buildSddBatch4(),
    ...buildSddBatch5(),
    ...buildSddStubsEnriched(),
  ]);
  const raw = [...mainSeed, ...batchSeed].map(s => ({
    ...s,
    presentationsTypiques: [...(s.presentationsTypiques || []), ...(CLINICAL_PATTERNS[s.numero] || [])],
  }));

  const { cleaned, report } = deduplicateAndAudit(raw);
  const stubs = generateMissingSdd(report.missing);
  const allSdd = [...cleaned, ...stubs]
    .map(s => {
      const effectiveItemsR2C = s.itemsR2C?.length ? s.itemsR2C : getDefaultItemsR2CForSdd(s.numero);
      return {
        ...s,
        sourceValidation: s.sourceValidation || inferSourceValidation(s),
        attendusApprentissage: s.attendusApprentissage?.length ? s.attendusApprentissage : getAttendusForSdd(s.famille),
        competencesGeneriques: s.competencesGeneriques?.length ? s.competencesGeneriques : getCompetencesForSdd(s.numero, s.famille, s.domainesECOS || []),
        itemsR2C: effectiveItemsR2C,
        itemsConnaissanceR2C: s.itemsConnaissanceR2C?.length ? s.itemsConnaissanceR2C : getItemsConnaissanceForSdd(effectiveItemsR2C),
      };
    })
    .sort((a, b) => a.numero - b.numero);

  await db.fichesSDD.bulkAdd(allSdd);
  // Batch index rebuild — process 50 at a time instead of sequentially
  const all = await db.fichesSDD.toArray();
  const BATCH_SIZE = 50;
  for (let i = 0; i < all.length; i += BATCH_SIZE) {
    const batch = all.slice(i, i + BATCH_SIZE);
    await Promise.all(batch.map(sdd => rebuildIndexForSDD(sdd)));
  }

  // Show audit report
  const parts: string[] = [`✅ ${allSdd.length}/356 SDD chargées`];
  if (report.duplicates.length > 0)
    parts.push(`🔄 ${report.duplicates.length} doublons fusionnés`);
  if (report.titlesUpdated > 0)
    parts.push(`📝 ${report.titlesUpdated} titres corrigés (réf. officielle)`);
  if (report.contentMismatches > 0)
    parts.push(`🚫 ${report.contentMismatches} SDD vidées (contenu incohérent avec le titre officiel)`);
  if (stubs.length > 0)
    parts.push(`⚠️ ${stubs.length} SDD créées comme fiches minimales`);
  if (report.missing.length === 0 && report.duplicates.length === 0 && report.contentMismatches === 0)
    parts.push('🎯 Base complète, aucun trou ni doublon');
  toast.success(parts.join('\n'), { duration: 8000 });
}
