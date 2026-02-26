export type ThemeName = 'glasses' | 'clinique' | 'standard';

export const THEMES: { id: ThemeName; label: string; className: string }[] = [
  { id: 'glasses', label: 'Smart Glasses', className: 'theme-glasses' },
  { id: 'clinique', label: 'Clinique', className: 'theme-clinique' },
  { id: 'standard', label: 'Standard', className: '' },
];

export function applyTheme(theme: ThemeName) {
  const root = document.documentElement;
  THEMES.forEach(t => root.classList.remove(t.className));
  const found = THEMES.find(t => t.id === theme);
  if (found?.className) {
    root.classList.add(found.className);
  }
}
