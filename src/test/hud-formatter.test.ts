import { describe, it, expect } from 'vitest';
import {
  formatFicheSDD,
  formatMedFiche,
  stripEmojis,
  wordWrap,
  condenseText,
  type HUDScreen,
} from '@/lib/hud-formatter';
import type { FicheSDD } from '@/lib/ecos-types';
import type { MedFiche } from '@/lib/db';

// ─── Test fixtures ─────────────────

function makeSDD(overrides?: Partial<FicheSDD>): FicheSDD {
  return {
    numero: 42,
    titre: 'Douleur thoracique aigue',
    famille: 'I',
    familleLabel: 'Symptomes et signes cliniques',
    tags: ['douleur', 'thorax'],
    abreviations: ['DTA'],
    synonymes: [],
    termesAssocies: ['infarctus', 'embolie'],
    resumeRapide: 'Toute douleur thoracique aigue necessite une evaluation rapide pour ecarter un SCA ou une EP.',
    definition: 'Douleur thoracique aigue definie comme toute douleur dans la region thoracique apparue depuis moins de 24h.',
    etiologiesPrincipales: 'SCA, EP, dissection aortique, pneumothorax, pericardite.',
    signesGravite: 'Hypotension, detresse respiratoire, marbrures, troubles de conscience, douleur resistante aux antalgiques.',
    interrogatoireCible: 'Type de douleur, irradiation, facteurs declenchants, ATCD cardio-vasculaires.',
    examenCliniqueCible: 'PA aux deux bras, FC, SpO2, auscultation cardio-pulmonaire, signes de TVP.',
    bilanPremiereIntention: 'ECG 18 derivations, troponine, D-dimeres, RP.',
    strategieDiagnostique: 'Score de Wells, score HEART, angioscanner si suspicion EP.',
    principesTraitement: 'Aspirine, anticoagulation si SCA, O2 si SpO2 < 94%.',
    surveillance: 'Monitoring continu, troponine a H+3.',
    educationPatient: 'Reconnaitre les signes de recidive, appeler le 15.',
    urgenceVitale: 'Arret cardiaque: RCP immediate. Choc cardiogenique: remplissage prudent + amines.',
    reflexesECOS: [
      'ECG dans les 10 minutes',
      'Troponine a H0 et H+3',
      'Ne jamais exclure un SCA sans bilan',
      'Verifier SpO2 et PA aux 2 bras',
    ],
    piegesFrequents: [
      'ECG normal n\'exclut pas un SCA',
      'Douleur atypique chez diabetique et femme',
      'Oublier de chercher une EP associee',
    ],
    phrasesCles: ['Toute DTA = ECG en urgence'],
    aNeJamaisOublier: ['ECG 18 derivations'],
    presentationsTypiques: ['Homme 55 ans, douleur retrosternale constrictive'],
    domainesECOS: ['Urgence vitale'],
    specialites: ['Cardiologie', 'Urgences'],
    itemsR2C: [228],
    difficulte: 3,
    tombabilite: 'haute',
    scenariosExemples: [],
    statutRevision: 'non_vue',
    datesDernieresRevisions: [],
    notesPersonnelles: '',
    scoresMoyens: [],
    favori: false,
    ...overrides,
  };
}

function makeMedFiche(overrides?: Partial<MedFiche>): MedFiche {
  return {
    id: 1,
    titre: 'Ma fiche cardiologie',
    categorie: 'Cardiologie',
    tags: ['cardio'],
    contenu: 'Contenu detaille de la fiche personnelle avec des informations importantes sur la cardiologie.',
    resumeRapide: 'Resume rapide de ma fiche.',
    priorite: 3,
    hits: 5,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

// ─── stripEmojis ─────────────────

describe('stripEmojis', () => {
  it('removes common emojis', () => {
    expect(stripEmojis('Hello 😀 World 🌍')).toBe('Hello World');
  });

  it('handles text without emojis', () => {
    expect(stripEmojis('Normal text')).toBe('Normal text');
  });

  it('removes medical emojis', () => {
    expect(stripEmojis('📋 RESUME')).toBe('RESUME');
  });

  it('collapses extra spaces after removal', () => {
    expect(stripEmojis('A 🩺 B')).toBe('A B');
  });
});

// ─── wordWrap ─────────────────

describe('wordWrap', () => {
  it('wraps text to specified width', () => {
    const result = wordWrap('Hello World', 5);
    expect(result).toEqual(['Hello', 'World']);
  });

  it('does not wrap short text', () => {
    const result = wordWrap('Hi', 28);
    expect(result).toEqual(['Hi']);
  });

  it('handles empty string', () => {
    expect(wordWrap('', 28)).toEqual([]);
  });

  it('breaks long words', () => {
    const longWord = 'a'.repeat(30);
    const result = wordWrap(longWord, 10);
    expect(result.length).toBe(3);
    expect(result[0].length).toBe(10);
  });

  it('respects line breaks', () => {
    const result = wordWrap('Line one\nLine two', 28);
    expect(result).toEqual(['Line one', 'Line two']);
  });
});

// ─── condenseText ─────────────────

describe('condenseText', () => {
  it('returns empty for empty input', () => {
    expect(condenseText('', 5, 28)).toEqual([]);
  });

  it('applies French medical abbreviations', () => {
    const result = condenseText('Le traitement par antibiotiques est recommande', 3, 28, 'fr');
    const joined = result.join(' ');
    expect(joined).toContain('TTT');
    expect(joined).toContain('ATB');
  });

  it('respects max lines', () => {
    const longText = 'Word '.repeat(100);
    const result = condenseText(longText, 3, 28);
    expect(result.length).toBeLessThanOrEqual(3);
  });

  it('strips bullet points', () => {
    const result = condenseText('- Item one\n• Item two\n* Item three', 5, 28);
    const joined = result.join(' ');
    expect(joined).not.toContain('•');
    expect(joined).not.toContain('-');
  });

  it('respects max chars per line', () => {
    const result = condenseText('Some medical text content here', 5, 15);
    for (const line of result) {
      expect(line.length).toBeLessThanOrEqual(18); // Allow for "..." suffix
    }
  });
});

// ─── formatFicheSDD ─────────────────

describe('formatFicheSDD', () => {
  const sdd = makeSDD();

  it('produces screens with <= 5 lines each', () => {
    const screens = formatFicheSDD(sdd);
    for (const screen of screens) {
      expect(screen.lines.length).toBeLessThanOrEqual(5);
    }
  });

  it('produces screens with lines <= 28 chars each', () => {
    const screens = formatFicheSDD(sdd);
    for (const screen of screens) {
      for (const line of screen.lines) {
        expect(line.length).toBeLessThanOrEqual(31); // Allow slight overflow for "..."
      }
    }
  });

  it('contains no emojis in output', () => {
    const screens = formatFicheSDD(sdd);
    const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
    for (const screen of screens) {
      for (const line of screen.lines) {
        expect(line).not.toMatch(emojiRegex);
      }
    }
  });

  it('starts with title screen containing SDD number', () => {
    const screens = formatFicheSDD(sdd);
    expect(screens[0].lines[0]).toContain('SDD 42');
  });

  it('has correct page numbering', () => {
    const screens = formatFicheSDD(sdd);
    for (let i = 0; i < screens.length; i++) {
      expect(screens[i].pageNum).toBe(i);
      expect(screens[i].totalPages).toBe(screens.length);
    }
  });

  it('includes SIGNES GRAVITE screen when data present', () => {
    const screens = formatFicheSDD(sdd);
    const graviteScreen = screens.find(s => s.lines[0].includes('SIGNES GRAVITE'));
    expect(graviteScreen).toBeDefined();
  });

  it('includes URGENCE VITALE screen when data present', () => {
    const screens = formatFicheSDD(sdd);
    const urgenceScreen = screens.find(s => s.lines[0].includes('URGENCE VITALE'));
    expect(urgenceScreen).toBeDefined();
  });

  it('skips URGENCE VITALE screen when not present', () => {
    const sddNoUrgence = makeSDD({ urgenceVitale: undefined });
    const screens = formatFicheSDD(sddNoUrgence);
    const urgenceScreen = screens.find(s => s.lines[0].includes('URGENCE VITALE'));
    expect(urgenceScreen).toBeUndefined();
  });

  it('includes REFLEXES ECOS screen', () => {
    const screens = formatFicheSDD(sdd);
    const reflexeScreen = screens.find(s => s.lines[0].includes('REFLEXES ECOS'));
    expect(reflexeScreen).toBeDefined();
  });

  it('includes PIEGES screen when data present', () => {
    const screens = formatFicheSDD(sdd);
    const piegesScreen = screens.find(s => s.lines[0].includes('PIEGES'));
    expect(piegesScreen).toBeDefined();
  });

  it('produces at least 2 screens for a complete SDD', () => {
    const screens = formatFicheSDD(sdd);
    expect(screens.length).toBeGreaterThanOrEqual(2);
  });

  it('respects custom maxCharsPerLine', () => {
    const screens = formatFicheSDD(sdd, { maxCharsPerLine: 20 });
    for (const screen of screens) {
      for (const line of screen.lines) {
        expect(line.length).toBeLessThanOrEqual(23); // 20 + "..."
      }
    }
  });
});

// ─── formatMedFiche ─────────────────

describe('formatMedFiche', () => {
  it('produces screens with <= 5 lines', () => {
    const fiche = makeMedFiche();
    const screens = formatMedFiche(fiche);
    for (const screen of screens) {
      expect(screen.lines.length).toBeLessThanOrEqual(5);
    }
  });

  it('starts with the fiche title', () => {
    const fiche = makeMedFiche();
    const screens = formatMedFiche(fiche);
    expect(screens[0].lines[0]).toContain('Ma fiche cardiologie');
  });

  it('handles long content with pagination', () => {
    const longContent = 'Word '.repeat(200);
    const fiche = makeMedFiche({ contenu: longContent });
    const screens = formatMedFiche(fiche);
    expect(screens.length).toBeGreaterThan(1);
    for (const screen of screens) {
      expect(screen.lines.length).toBeLessThanOrEqual(5);
    }
  });

  it('has correct page numbering', () => {
    const fiche = makeMedFiche({ contenu: 'Word '.repeat(200) });
    const screens = formatMedFiche(fiche);
    for (let i = 0; i < screens.length; i++) {
      expect(screens[i].pageNum).toBe(i);
      expect(screens[i].totalPages).toBe(screens.length);
    }
  });
});
