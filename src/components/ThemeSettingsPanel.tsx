import { ACCENT_PRESETS, type AccentColorId, type ThemeMode } from '@/types/theme';

interface ThemeSettingsProps {
  mode: ThemeMode;
  accent: AccentColorId;
  onModeChange: (mode: ThemeMode) => void;
  onAccentChange: (accent: AccentColorId) => void;
}

export function ThemeSettingsPanel({
  mode,
  accent,
  onModeChange,
  onAccentChange,
}: ThemeSettingsProps) {
  return (
    <div className="space-y-6">
      <section>
        <h2 className="text-xs font-medium uppercase tracking-wider text-sonorus-muted">
          Theme
        </h2>
        <p className="mt-1 text-sm text-sonorus-cream">
          Switch between dark and light mode across Sonorus AI.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {(['dark', 'light'] as ThemeMode[]).map((option) => {
            const selected = mode === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => onModeChange(option)}
                className={`rounded-lg border px-3 py-2 text-sm font-medium capitalize transition-colors duration-sonorus ${
                  selected
                    ? 'border-sonorus-indigo bg-sonorus-indigo text-white'
                    : 'border-sonorus-border bg-sonorus-surface text-sonorus-cream hover:border-sonorus-indigo/50'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="text-xs font-medium uppercase tracking-wider text-sonorus-muted">
          Button color
        </h2>
        <p className="mt-1 text-sm text-sonorus-cream">
          Choose the accent color used for primary buttons and highlights.
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {ACCENT_PRESETS.map((preset) => {
            const selected = accent === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onAccentChange(preset.id)}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors duration-sonorus ${
                  selected
                    ? 'border-sonorus-indigo bg-sonorus-surface'
                    : 'border-sonorus-border bg-sonorus-surface/60 hover:border-sonorus-indigo/40'
                }`}
              >
                <span
                  className="h-4 w-4 shrink-0 rounded-full border border-white/20"
                  style={{ backgroundColor: preset.color }}
                />
                <span className="font-medium text-sonorus-cream">{preset.label}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
