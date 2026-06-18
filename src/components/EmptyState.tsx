interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-sonorus-border bg-sonorus-surface/40 px-4 py-8 text-center">
      <p className="text-sm font-medium text-sonorus-cream">{title}</p>
      <p className="mt-2 text-sm text-sonorus-muted">{description}</p>
    </div>
  );
}
