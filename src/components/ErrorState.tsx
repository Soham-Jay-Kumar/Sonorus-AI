interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="animate-fade-in rounded-lg border border-sonorus-error-border bg-sonorus-error-bg p-4">
      <p className="text-sm font-medium text-sonorus-error-title">Something went wrong</p>
      <p className="mt-1 text-sm text-sonorus-error-text">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-md bg-sonorus-indigo px-3 py-1.5 text-sm font-medium text-white transition-colors duration-sonorus hover:bg-sonorus-indigo-hover"
        >
          Try again
        </button>
      )}
    </div>
  );
}
