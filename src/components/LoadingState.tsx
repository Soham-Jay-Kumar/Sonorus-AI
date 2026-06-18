export function LoadingState({ label = 'Thinking...' }: { label?: string }) {
  return (
    <div className="space-y-4 animate-fade-in" aria-live="polite">
      <p className="text-sm text-sonorus-muted">{label}</p>
      <div className="space-y-3">
        {[100, 85, 92].map((width) => (
          <div
            key={width}
            className="h-3 rounded-full bg-gradient-to-r from-sonorus-surface via-sonorus-border to-sonorus-surface bg-[length:200%_100%] animate-shimmer"
            style={{ width: `${width}%` }}
          />
        ))}
      </div>
    </div>
  );
}
