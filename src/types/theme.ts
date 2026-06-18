export type ThemeMode = 'dark' | 'light';

export type AccentColorId =
  | 'indigo'
  | 'blue'
  | 'green'
  | 'rose'
  | 'amber'
  | 'violet'
  | 'teal'
  | 'orange'
  | 'pink'
  | 'brown';

export interface ThemeSettings {
  mode: ThemeMode;
  accent: AccentColorId;
}

export const DEFAULT_THEME_SETTINGS: ThemeSettings = {
  mode: 'dark',
  accent: 'indigo',
};

export interface AccentPreset {
  id: AccentColorId;
  label: string;
  color: string;
  hover: string;
}

export const ACCENT_PRESETS: AccentPreset[] = [
  { id: 'indigo', label: 'Indigo', color: '#6366F1', hover: '#4F46E5' },
  { id: 'blue', label: 'Blue', color: '#3B82F6', hover: '#2563EB' },
  { id: 'green', label: 'Green', color: '#10B981', hover: '#059669' },
  { id: 'rose', label: 'Rose', color: '#F43F5E', hover: '#E11D48' },
  { id: 'amber', label: 'Amber', color: '#F59E0B', hover: '#D97706' },
  { id: 'violet', label: 'Violet', color: '#8B5CF6', hover: '#7C3AED' },
  { id: 'teal', label: 'Teal', color: '#14B8A6', hover: '#0D9488' },
  { id: 'orange', label: 'Orange', color: '#F97316', hover: '#EA580C' },
  { id: 'pink', label: 'Pink', color: '#EC4899', hover: '#DB2777' },
  { id: 'brown', label: 'Brown', color: '#92400E', hover: '#78350F' },
];

export const THEME_STORAGE_KEY = 'themeSettings';
