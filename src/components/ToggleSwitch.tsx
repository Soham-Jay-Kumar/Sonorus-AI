interface ToggleSwitchProps {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  compact?: boolean;
  label?: string;
}

export function ToggleSwitch({
  enabled,
  onChange,
  compact = false,
  label = 'Sonorus AI',
}: ToggleSwitchProps) {
  const switchButton = (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={enabled ? 'Turn Sonorus off' : 'Turn Sonorus on'}
      onClick={() => onChange(!enabled)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-sonorus ${
        enabled ? 'bg-sonorus-indigo' : 'bg-sonorus-border'
      }`}
    >
      <span
        className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform duration-sonorus ${
          enabled ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );

  if (compact) {
    return switchButton;
  }

  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-sonorus-cream">{label}</p>
        <p className="text-xs text-sonorus-muted">
          {enabled ? 'Highlight toolbar is on' : 'Highlight toolbar is off'}
        </p>
      </div>
      {switchButton}
    </div>
  );
}
