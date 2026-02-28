import type { FicheSDD } from './ecos-types';
import { getTombabiliteLabel } from './ecos-types';

/**
 * Generate a printable "Je dis / Je fais / Je conclus" sheet for one or more SDDs
 */
export function printSddSheet(sdds: FicheSDD[]) {
  const html = sdds.map(sdd => generateSddHtml(sdd)).join('<div class="page-break"></div>');
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  printWindow.document.write(`<!DOCTYPE html><html><head>
    <meta charset="utf-8" />
    <title>Fiches SDD - Révision ECOS</title>
    <style>
      * { margin: 0; padding: 0; box-sizing: border-box; }
      body { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; color: #1a1a1a; padding: 12mm; }
      .page-break { page-break-after: always; margin-top: 20px; }
      .sdd-sheet { max-width: 100%; }
      .header { border-bottom: 2px solid #333; padding-bottom: 8px; margin-bottom: 12px; }
      .header h1 { font-size: 16px; margin-bottom: 2px; }
      .header .meta { display: flex; gap: 12px; font-size: 10px; color: #666; }
      .header .tombabilite { font-weight: bold; padding: 1px 6px; border-radius: 3px; }
      .section { margin-bottom: 10px; break-inside: avoid; }
      .section-title { font-size: 12px; font-weight: 700; background: #f0f0f0; padding: 4px 8px; margin-bottom: 4px; border-left: 3px solid #333; }
      .section-title.je-dis { border-left-color: #3b82f6; background: #eff6ff; }
      .section-title.je-fais { border-left-color: #22c55e; background: #f0fdf4; }
      .section-title.je-conclus { border-left-color: #a855f7; background: #faf5ff; }
      .section-content { padding: 4px 8px; white-space: pre-wrap; line-height: 1.5; }
      .reflexes-box { border: 2px solid #22c55e; border-radius: 6px; padding: 8px; margin-top: 10px; break-inside: avoid; }
      .reflexes-box h3 { color: #16a34a; font-size: 11px; margin-bottom: 4px; }
      .pieges-box { border: 2px solid #ef4444; border-radius: 6px; padding: 8px; margin-top: 6px; break-inside: avoid; }
      .pieges-box h3 { color: #dc2626; font-size: 11px; margin-bottom: 4px; }
      .phrases-box { border: 2px solid #3b82f6; border-radius: 6px; padding: 8px; margin-top: 6px; break-inside: avoid; }
      .phrases-box h3 { color: #2563eb; font-size: 11px; margin-bottom: 4px; }
      ul { padding-left: 16px; }
      li { margin-bottom: 2px; }
      @media print {
        body { padding: 8mm; }
        .page-break { page-break-after: always; }
      }
    </style>
  </head><body>${html}</body></html>`);
  printWindow.document.close();
  setTimeout(() => printWindow.print(), 500);
}

function generateSddHtml(sdd: FicheSDD): string {
  const tomb = getTombabiliteLabel(sdd.tombabilite);
  const tombColor = sdd.tombabilite === 'haute' ? '#dc2626' : sdd.tombabilite === 'moyenne' ? '#f59e0b' : '#22c55e';

  const sectionHtml = (title: string, content: string | undefined, cssClass: string = '') => {
    if (!content?.trim()) return '';
    return `<div class="section"><div class="section-title ${cssClass}">${title}</div><div class="section-content">${content}</div></div>`;
  };

  const listHtml = (items: string[]) => items.length > 0
    ? `<ul>${items.map(i => `<li>${i}</li>`).join('')}</ul>` : '';

  return `<div class="sdd-sheet">
    <div class="header">
      <h1>SDD ${sdd.numero} — ${sdd.titre}</h1>
      <div class="meta">
        <span>Famille ${sdd.famille} · ${sdd.familleLabel}</span>
        <span class="tombabilite" style="color:${tombColor};background:${tombColor}15">🎯 ${tomb.label}</span>
        <span>${'⭐'.repeat(sdd.difficulte)} Difficulté</span>
        ${sdd.specialites.length > 0 ? `<span>${sdd.specialites.join(', ')}</span>` : ''}
      </div>
    </div>

    ${sdd.resumeRapide ? `<div class="section"><div class="section-title">📋 RÉSUMÉ RAPIDE</div><div class="section-content"><strong>${sdd.resumeRapide}</strong></div></div>` : ''}

    ${sectionHtml('🗣️ JE DIS — Phrases clés & Annonce', [
      sdd.phrasesCles?.length ? '💎 Phrases clés :\n' + sdd.phrasesCles.map(p => `  • "${p}"`).join('\n') : '',
      sdd.annonce ? '\n📢 Annonce :\n' + sdd.annonce : '',
      sdd.communicationInterpro ? '\n📞 Communication interpro :\n' + sdd.communicationInterpro : '',
    ].filter(Boolean).join('\n'), 'je-dis')}

    ${sectionHtml('🩺 JE FAIS — Interrogatoire, Examen, Bilan, Gestes', [
      sdd.interrogatoireCible ? '💬 Interrogatoire :\n' + sdd.interrogatoireCible : '',
      sdd.examenCliniqueCible ? '\n🩺 Examen clinique :\n' + sdd.examenCliniqueCible : '',
      sdd.bilanPremiereIntention ? '\n🔬 Bilan :\n' + sdd.bilanPremiereIntention : '',
      sdd.procedure ? '\n🔧 Geste/Procédure :\n' + sdd.procedure : '',
    ].filter(Boolean).join('\n'), 'je-fais')}

    ${sectionHtml('🧠 JE CONCLUS — Diagnostic, Traitement, Surveillance, Éducation', [
      sdd.strategieDiagnostique ? '🧠 Stratégie diagnostique :\n' + sdd.strategieDiagnostique : '',
      sdd.principesTraitement ? '\n💊 Traitement :\n' + sdd.principesTraitement : '',
      sdd.surveillance ? '\n👁 Surveillance :\n' + sdd.surveillance : '',
      sdd.educationPatient ? '\n🎓 Éducation patient :\n' + sdd.educationPatient : '',
    ].filter(Boolean).join('\n'), 'je-conclus')}

    ${sdd.reflexesECOS?.length > 0 ? `<div class="reflexes-box"><h3>⚡ RÉFLEXES ECOS</h3>${listHtml(sdd.reflexesECOS.map(r => '✓ ' + r))}</div>` : ''}
    ${sdd.piegesFrequents?.length > 0 ? `<div class="pieges-box"><h3>⚠️ PIÈGES FRÉQUENTS</h3>${listHtml(sdd.piegesFrequents.map(p => '✗ ' + p))}</div>` : ''}
    ${sdd.aNeJamaisOublier?.length > 0 ? `<div class="phrases-box"><h3>🚨 À NE JAMAIS OUBLIER</h3>${listHtml(sdd.aNeJamaisOublier)}</div>` : ''}
  </div>`;
}
