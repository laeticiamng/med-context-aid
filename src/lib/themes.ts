export type ThemeName = 'medical' | 'glasses' | 'clinique' | 'standard' | 'auto' | 'dark';

export const THEMES: { id: ThemeName; label: string; className: string }[] = [
  { id: 'medical', label: 'Médical', className: 'theme-medical' },
  { id: 'auto', label: 'Auto (système)', className: '' },
  { id: 'standard', label: 'Standard', className: '' },
  { id: 'dark', label: 'Sombre Pro', className: 'theme-dark' },
  { id: 'glasses', label: 'Smart Glasses', className: 'theme-glasses' },
  { id: 'clinique', label: 'Clinique', className: 'theme-clinique' },
];

/** Resolve 'auto' to an actual theme based on system preference */
function resolveTheme(theme: ThemeName): ThemeName {
  if (theme !== 'auto') return theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'standard';
}

export function applyTheme(theme: ThemeName) {
  const root = document.documentElement;
  THEMES.forEach(t => {
    if (t.className) root.classList.remove(t.className);
  });
  const resolved = resolveTheme(theme);
  const found = THEMES.find(t => t.id === resolved);
  if (found?.className) {
    root.classList.add(found.className);
  }
}

/** Listen for system theme changes when in auto mode */
let mediaListener: (() => void) | null = null;

export function setupAutoThemeListener(currentTheme: ThemeName, onChanged?: () => void) {
  // Clean up previous listener
  if (mediaListener) {
    window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', mediaListener);
    mediaListener = null;
  }
  if (currentTheme !== 'auto') return;
  mediaListener = () => {
    applyTheme('auto');
    onChanged?.();
  };
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', mediaListener);
}
