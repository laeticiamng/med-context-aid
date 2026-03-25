/**
 * HUD Formatter for EVEN Realities G2 glasses.
 * Transforms FicheSDD and MedFiche into HUDScreen arrays
 * optimized for the G2 micro-LED display (576x136, 5 lines, ~28 chars/line).
 */

import type { FicheSDD } from './ecos-types';
import type { MedFiche } from './db';

/** HUD screen priority level for display ordering. */
export type HUDPriority = 'critical' | 'high' | 'normal';

/** A single screen page for the G2 HUD display. */
export interface HUDScreen {
  /** Lines of text to display (max 5) */
  lines: string[];
  /** 0-indexed page number */
  pageNum: number;
  /** Total number of pages */
  totalPages: number;
  /** Condensed title of the fiche */
  title: string;
  /** Section identifier for navigation */
  section: string;
  /** Display priority for urgency filtering */
  priority: HUDPriority;
}

/** Options for HUD formatting. */
export interface HUDFormatterOptions {
  /** Max characters per line (default 28, based on 488px / font 21) */
  maxCharsPerLine: number;
  /** Max lines per screen (default 5) */
  maxLinesPerScreen: number;
  /** Strip emoji characters from output (default true) */
  stripEmoji: boolean;
  /** Language for medical abbreviations (default 'fr') */
  language: 'fr' | 'en' | 'de';
}

const DEFAULT_OPTIONS: HUDFormatterOptions = {
  maxCharsPerLine: 28,
  maxLinesPerScreen: 5,
  stripEmoji: true,
  language: 'fr',
};

// ─── Medical abbreviation maps ─────────────────

const ABBREVIATIONS_FR: Record<string, string> = {
  'traitement': 'TTT',
  'traitements': 'TTT',
  'diagnostic': 'Dg',
  'diagnostique': 'Dg',
  'diagnostics': 'Dg',
  'antecedents': 'ATCD',
  'antecedent': 'ATCD',
  'numeration formule sanguine': 'NFS',
  'electrocardiogramme': 'ECG',
  'electroencephalogramme': 'EEG',
  'tomodensitometrie': 'TDM',
  'imagerie par resonance magnetique': 'IRM',
  'radiographie': 'Rx',
  'radiographies': 'Rx',
  'echographie': 'Echo',
  'insuffisance renale': 'IR',
  'insuffisance cardiaque': 'IC',
  'insuffisance respiratoire': 'I. Resp',
  'insuffisance': 'insuff.',
  'hemorragie': 'hemor.',
  'hemorragies': 'hemor.',
  'pression arterielle': 'PA',
  'frequence cardiaque': 'FC',
  'frequence respiratoire': 'FR',
  'temperature': 'T\u00B0',
  'saturation en oxygene': 'SpO2',
  'intraveineuse': 'IV',
  'intramusculaire': 'IM',
  'voie orale': 'PO',
  'per os': 'PO',
  'par jour': '/j',
  'par exemple': 'ex.',
  'c\'est-a-dire': 'cad',
  'patient': 'pt',
  'patients': 'pts',
  'syndrome': 'Sd',
  'syndromes': 'Sd',
  'infection': 'inf.',
  'inflammation': 'inflam.',
  'biologique': 'bio',
  'biologiques': 'bio',
  'hemoglobine': 'Hb',
  'globules blancs': 'GB',
  'globules rouges': 'GR',
  'plaquettes': 'PLQ',
  'creatinine': 'creat.',
  'transaminases': 'TAs',
  'bilirubine': 'bili',
  'prelevement': 'prelev.',
  'prescription': 'Rx',
  'chirurgical': 'chir.',
  'chirurgicale': 'chir.',
  'hospitalisation': 'hospit.',
  'medicament': 'med.',
  'medicaments': 'med.',
  'medicamenteux': 'med.',
  'medicamenteuse': 'med.',
  'antibiotherapie': 'ATB',
  'antibiotique': 'ATB',
  'antibiotiques': 'ATB',
  'anticoagulant': 'AC',
  'anticoagulants': 'AC',
  'corticotherapie': 'CTC',
  'corticoides': 'CTC',
  'oxygene': 'O2',
  'oxygenotherapie': 'O2',
};

const ABBREVIATIONS_EN: Record<string, string> = {
  'treatment': 'Tx',
  'treatments': 'Tx',
  'diagnosis': 'Dx',
  'diagnostic': 'Dx',
  'history': 'Hx',
  'complete blood count': 'CBC',
  'electrocardiogram': 'ECG',
  'electroencephalogram': 'EEG',
  'computed tomography': 'CT',
  'magnetic resonance imaging': 'MRI',
  'x-ray': 'XR',
  'ultrasound': 'US',
  'blood pressure': 'BP',
  'heart rate': 'HR',
  'respiratory rate': 'RR',
  'temperature': 'T',
  'oxygen saturation': 'SpO2',
  'intravenous': 'IV',
  'intramuscular': 'IM',
  'oral': 'PO',
  'per day': '/d',
  'for example': 'e.g.',
  'patient': 'pt',
  'patients': 'pts',
  'syndrome': 'Sd',
  'infection': 'inf.',
  'hemoglobin': 'Hb',
  'white blood cells': 'WBC',
  'red blood cells': 'RBC',
  'platelets': 'PLT',
  'creatinine': 'Cr',
  'antibiotic': 'ABx',
  'antibiotics': 'ABx',
  'anticoagulant': 'AC',
  'oxygen': 'O2',
  'hospitalization': 'hosp.',
  'medication': 'med.',
  'medications': 'meds',
  'surgery': 'Sx',
  'surgical': 'Sx',
  'hemorrhage': 'hem.',
  'prescription': 'Rx',
};

const ABBREVIATIONS_DE: Record<string, string> = {
  'behandlung': 'Beh.',
  'diagnose': 'Dg',
  'diagnostik': 'Dg',
  'anamnese': 'Anam.',
  'blutbild': 'BB',
  'elektrokardiogramm': 'EKG',
  'computertomographie': 'CT',
  'magnetresonanztomographie': 'MRT',
  'roentgen': 'R\u00F6',
  'ultraschall': 'US',
  'blutdruck': 'BD',
  'herzfrequenz': 'HF',
  'atemfrequenz': 'AF',
  'temperatur': 'T\u00B0',
  'sauerstoff': 'O2',
  'intravenos': 'i.v.',
  'intramuskular': 'i.m.',
  'antibiotikum': 'AB',
  'antibiotika': 'AB',
  'patient': 'Pat.',
  'patienten': 'Pat.',
  'krankenhaus': 'KH',
  'medikament': 'Med.',
  'medikamente': 'Med.',
  'operation': 'OP',
  'insuffizienz': 'Insuff.',
  'blutung': 'Blutg.',
};

const ABBREVIATION_MAPS: Record<string, Record<string, string>> = {
  fr: ABBREVIATIONS_FR,
  en: ABBREVIATIONS_EN,
  de: ABBREVIATIONS_DE,
};

// ─── Utility functions ─────────────────

/**
 * Remove all emoji characters from text.
 * Strips Unicode emoji ranges including modifiers and ZWJ sequences.
 */
export function stripEmojis(text: string): string {
  return text
    .replace(/[\u{1F600}-\u{1F64F}]/gu, '')
    .replace(/[\u{1F300}-\u{1F5FF}]/gu, '')
    .replace(/[\u{1F680}-\u{1F6FF}]/gu, '')
    .replace(/[\u{1F1E0}-\u{1F1FF}]/gu, '')
    .replace(/[\u{2600}-\u{26FF}]/gu, '')
    .replace(/[\u{2700}-\u{27BF}]/gu, '')
    .replace(/[\u{FE00}-\u{FE0F}]/gu, '')
    .replace(/[\u{1F900}-\u{1F9FF}]/gu, '')
    .replace(/[\u{1FA00}-\u{1FA6F}]/gu, '')
    .replace(/[\u{1FA70}-\u{1FAFF}]/gu, '')
    .replace(/[\u{200D}]/gu, '')
    .replace(/[\u{20E3}]/gu, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Word-wrap text to fit within maxChars per line.
 * Breaks on word boundaries; never cuts a word in the middle.
 * Long words exceeding maxChars are truncated with "...".
 */
export function wordWrap(text: string, maxChars: number): string[] {
  if (!text || text.trim().length === 0) return [];

  const lines: string[] = [];
  const paragraphs = text.split(/\n/);

  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;

    let currentLine = '';
    for (const word of words) {
      if (word.length > maxChars) {
        // Truncate long words with "..." instead of splitting mid-word
        if (currentLine) {
          lines.push(currentLine);
          currentLine = '';
        }
        lines.push(word.slice(0, maxChars - 3) + '...');
        continue;
      }
      if (currentLine.length === 0) {
        currentLine = word;
      } else if (currentLine.length + 1 + word.length <= maxChars) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
  }

  return lines;
}

/**
 * Condense text into a fixed number of lines, applying medical abbreviations
 * and removing superfluous formatting.
 *
 * Pipeline:
 * 1. Strip emojis
 * 2. Remove bullet points and list markers
 * 3. Collapse multiple newlines/spaces
 * 4. Apply medical abbreviations (longest-first matching)
 * 5. Word-wrap to maxCharsPerLine
 * 6. Truncate to maxLines
 */
export function condenseText(
  text: string,
  maxLines: number,
  maxCharsPerLine: number,
  language: 'fr' | 'en' | 'de' = 'fr'
): string[] {
  if (!text || text.trim().length === 0) return [];

  let processed = text;

  // Strip emojis
  processed = stripEmojis(processed);

  // Remove bullet points and list markers
  processed = processed.replace(/^[\s]*[-\u2022*\u2713\u2717\u2192\u25B8\u25BA\u25CF\u25CB\u25A0\u25A1]\s*/gm, '');
  processed = processed.replace(/^\s*\d+[.)]\s*/gm, '');

  // Collapse multiple newlines and spaces
  processed = processed.replace(/\n{2,}/g, '\n');
  processed = processed.replace(/\s{2,}/g, ' ');
  processed = processed.trim();

  // Apply medical abbreviations (longest first to avoid partial matches)
  const abbrMap = ABBREVIATION_MAPS[language] || ABBREVIATION_MAPS.fr;
  const sortedTerms = Object.keys(abbrMap).sort((a, b) => b.length - a.length);

  for (const term of sortedTerms) {
    const normalizedTerm = term.toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const normalizedRegex = new RegExp(escapeRegex(normalizedTerm), 'gi');
    const tempNormalized = processed.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const replacements: Array<{ start: number; end: number; replacement: string }> = [];

    normalizedRegex.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = normalizedRegex.exec(tempNormalized)) !== null) {
      replacements.push({
        start: match.index,
        end: match.index + match[0].length,
        replacement: abbrMap[term],
      });
    }

    // Apply replacements in reverse order to preserve indices
    for (let i = replacements.length - 1; i >= 0; i--) {
      const r = replacements[i];
      processed = processed.slice(0, r.start) + r.replacement + processed.slice(r.end);
    }
  }

  // Word-wrap the result
  const allLines = wordWrap(processed, maxCharsPerLine);

  // Truncate to maxLines
  if (allLines.length <= maxLines) return allLines;

  const result = allLines.slice(0, maxLines);
  const lastLine = result[maxLines - 1];
  if (lastLine && lastLine.length > maxCharsPerLine - 3) {
    result[maxLines - 1] = lastLine.slice(0, maxCharsPerLine - 3) + '...';
  } else if (allLines.length > maxLines) {
    result[maxLines - 1] = (lastLine || '') + '...';
  }

  return result;
}

/** Escape special regex characters in a string. */
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Truncate a string to fit within maxChars, adding '...' if needed.
 */
function truncate(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars - 3) + '...';
}

/**
 * Build a section screen with a title header and condensed content.
 */
function buildSectionScreen(
  sectionTitle: string,
  content: string,
  opts: HUDFormatterOptions,
  ficheTitle: string,
  section: string,
  priority: HUDPriority
): HUDScreen | null {
  if (!content || content.trim().length === 0) return null;

  const headerLine = truncate(sectionTitle, opts.maxCharsPerLine);
  const contentLines = condenseText(
    content,
    opts.maxLinesPerScreen - 1,
    opts.maxCharsPerLine,
    opts.language
  );

  if (contentLines.length === 0) return null;

  return {
    lines: [headerLine, ...contentLines].slice(0, opts.maxLinesPerScreen),
    pageNum: 0,
    totalPages: 0,
    title: ficheTitle,
    section,
    priority,
  };
}

/**
 * Build a section screen from an array of items (one per line).
 */
function buildListScreen(
  sectionTitle: string,
  items: string[],
  opts: HUDFormatterOptions,
  ficheTitle: string,
  section: string,
  priority: HUDPriority
): HUDScreen | null {
  if (!items || items.length === 0) return null;

  const headerLine = truncate(sectionTitle, opts.maxCharsPerLine);
  const itemLines = items
    .slice(0, opts.maxLinesPerScreen - 1)
    .map(item => {
      const cleaned = opts.stripEmoji ? stripEmojis(item) : item;
      return truncate(cleaned, opts.maxCharsPerLine);
    });

  if (itemLines.length === 0) return null;

  return {
    lines: [headerLine, ...itemLines].slice(0, opts.maxLinesPerScreen),
    pageNum: 0,
    totalPages: 0,
    title: ficheTitle,
    section,
    priority,
  };
}

/** Assign sequential page numbers to a screen array. */
function numberScreens(screens: HUDScreen[]): void {
  for (let i = 0; i < screens.length; i++) {
    screens[i].pageNum = i;
    screens[i].totalPages = screens.length;
  }
}

/**
 * Format a FicheSDD into an array of HUDScreens for the G2 display.
 *
 * Screen layout (empty sections are skipped):
 * 1. TITRE + resume rapide (priority: high)
 * 2. SIGNES DE GRAVITE (priority: critical)
 * 3. URGENCE VITALE (priority: critical) — if present
 * 4. BILAN + TRAITEMENT (priority: high)
 * 5. REFLEXES ECOS (priority: normal)
 * 6. PIEGES (priority: normal) — if present
 */
export function formatFicheSDD(
  fiche: FicheSDD,
  options?: Partial<HUDFormatterOptions>
): HUDScreen[] {
  const opts: HUDFormatterOptions = { ...DEFAULT_OPTIONS, ...options };
  const screens: HUDScreen[] = [];
  const ficheTitle = `SDD ${fiche.numero}`;

  // Screen 1: TITRE + resumeRapide
  const titleLine = truncate(
    `SDD ${fiche.numero} ${opts.stripEmoji ? stripEmojis(fiche.titre) : fiche.titre}`,
    opts.maxCharsPerLine
  );
  const resumeLines = condenseText(
    fiche.resumeRapide || '',
    opts.maxLinesPerScreen - 1,
    opts.maxCharsPerLine,
    opts.language
  );
  screens.push({
    lines: [titleLine, ...resumeLines].slice(0, opts.maxLinesPerScreen),
    pageNum: 0,
    totalPages: 0,
    title: ficheTitle,
    section: 'resume',
    priority: 'high',
  });

  // Screen 2: SIGNES DE GRAVITE
  const graviteScreen = buildSectionScreen(
    'SIGNES DE GRAVITE',
    fiche.signesGravite,
    opts,
    ficheTitle,
    'gravite',
    'critical'
  );
  if (graviteScreen) screens.push(graviteScreen);

  // Screen 3: URGENCE VITALE (optional)
  if (fiche.urgenceVitale) {
    const urgenceScreen = buildSectionScreen(
      'URGENCE VITALE',
      fiche.urgenceVitale,
      opts,
      ficheTitle,
      'urgence',
      'critical'
    );
    if (urgenceScreen) screens.push(urgenceScreen);
  }

  // Screen 4: BILAN + TRAITEMENT
  const bilanLines = condenseText(
    fiche.bilanPremiereIntention || '',
    2,
    opts.maxCharsPerLine,
    opts.language
  );
  const tttLines = condenseText(
    fiche.principesTraitement || '',
    2,
    opts.maxCharsPerLine,
    opts.language
  );
  if (bilanLines.length > 0 || tttLines.length > 0) {
    const header = truncate('BILAN / TTT', opts.maxCharsPerLine);
    const combined = [header, ...bilanLines, ...tttLines].slice(0, opts.maxLinesPerScreen);
    screens.push({
      lines: combined,
      pageNum: 0,
      totalPages: 0,
      title: ficheTitle,
      section: 'bilan',
      priority: 'high',
    });
  }

  // Screen 5: REFLEXES ECOS
  const reflexesScreen = buildListScreen(
    'REFLEXES',
    fiche.reflexesECOS || [],
    opts,
    ficheTitle,
    'reflexes',
    'normal'
  );
  if (reflexesScreen) screens.push(reflexesScreen);

  // Screen 6: PIEGES (optional)
  const piegesScreen = buildListScreen(
    'PIEGES',
    fiche.piegesFrequents || [],
    opts,
    ficheTitle,
    'pieges',
    'normal'
  );
  if (piegesScreen) screens.push(piegesScreen);

  numberScreens(screens);
  return screens;
}

/**
 * Format a FicheSDD in urgent mode.
 * Only shows critical/high-priority content: signes de gravite, urgence vitale, traitement.
 * Maximum 3 screens for rapid consultation.
 */
export function formatUrgent(
  fiche: FicheSDD,
  options?: Partial<HUDFormatterOptions>
): HUDScreen[] {
  const opts: HUDFormatterOptions = { ...DEFAULT_OPTIONS, ...options };
  const screens: HUDScreen[] = [];
  const ficheTitle = `SDD ${fiche.numero}`;

  // Screen 1: SIGNES DE GRAVITE (critical)
  const graviteScreen = buildSectionScreen(
    'SIGNES DE GRAVITE',
    fiche.signesGravite,
    opts,
    ficheTitle,
    'gravite',
    'critical'
  );
  if (graviteScreen) screens.push(graviteScreen);

  // Screen 2: URGENCE VITALE (critical) — if present
  if (fiche.urgenceVitale) {
    const urgenceScreen = buildSectionScreen(
      'URGENCE VITALE',
      fiche.urgenceVitale,
      opts,
      ficheTitle,
      'urgence',
      'critical'
    );
    if (urgenceScreen) screens.push(urgenceScreen);
  }

  // Screen 3: TRAITEMENT (high)
  const tttScreen = buildSectionScreen(
    'TTT',
    fiche.principesTraitement,
    opts,
    ficheTitle,
    'bilan',
    'high'
  );
  if (tttScreen) screens.push(tttScreen);

  numberScreens(screens);
  return screens;
}

/**
 * Format a MedFiche (personal fiche) into HUDScreens.
 * Simpler layout: title + content word-wrapped across pages.
 */
export function formatMedFiche(
  fiche: MedFiche,
  options?: Partial<HUDFormatterOptions>
): HUDScreen[] {
  const opts: HUDFormatterOptions = { ...DEFAULT_OPTIONS, ...options };
  const screens: HUDScreen[] = [];
  const ficheTitle = fiche.titre;

  const titleLine = truncate(
    opts.stripEmoji ? stripEmojis(fiche.titre) : fiche.titre,
    opts.maxCharsPerLine
  );

  const contentText = fiche.resumeRapide
    ? fiche.resumeRapide + '\n' + fiche.contenu
    : fiche.contenu;

  const allContentLines = condenseText(
    contentText,
    999, // Don't limit — we paginate below
    opts.maxCharsPerLine,
    opts.language
  );

  // First page has title + up to (maxLines - 1) content lines
  const firstPageContent = allContentLines.slice(0, opts.maxLinesPerScreen - 1);
  screens.push({
    lines: [titleLine, ...firstPageContent].slice(0, opts.maxLinesPerScreen),
    pageNum: 0,
    totalPages: 0,
    title: ficheTitle,
    section: 'contenu',
    priority: 'normal',
  });

  // Remaining pages
  let offset = opts.maxLinesPerScreen - 1;
  while (offset < allContentLines.length) {
    const pageLines = allContentLines.slice(offset, offset + opts.maxLinesPerScreen);
    screens.push({
      lines: pageLines,
      pageNum: 0,
      totalPages: 0,
      title: ficheTitle,
      section: 'contenu',
      priority: 'normal',
    });
    offset += opts.maxLinesPerScreen;
  }

  numberScreens(screens);
  return screens;
}
