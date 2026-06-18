import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { VocabList } from '@/components/VocabList';
import type { PanelMode, VocabTerm } from '@/types';

interface ExplanationPanelProps {
  mode: PanelMode;
  isLoading: boolean;
  error: string | null;
  explanation: string | null;
  vocabTerms: VocabTerm[];
  onClose: () => void;
  onSave: () => void;
  onCopy: () => void;
  onRetry: () => void;
  saveDisabled?: boolean;
}

export function ExplanationPanel({
  mode,
  isLoading,
  error,
  explanation,
  vocabTerms,
  onClose,
  onSave,
  onCopy,
  onRetry,
  saveDisabled = false,
}: ExplanationPanelProps) {
  if (!mode) return null;

  const title = mode === 'explain' ? 'Explanation' : 'Vocabulary';

  return (
    <div
      className="pointer-events-auto absolute inset-y-0 right-0 z-[2147483646] flex w-[360px] animate-slide-in-right"
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="flex h-full w-full flex-col border-l border-sonorus-border bg-sonorus-navy shadow-2xl shadow-black/50">
        <header className="flex items-center justify-between border-b border-sonorus-border px-4 py-3">
          <h2 className="text-sm font-semibold text-sonorus-cream">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="rounded-md px-2 py-1 text-sonorus-muted transition-colors duration-sonorus hover:bg-sonorus-surface hover:text-sonorus-cream"
          >
            Close
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {isLoading && (
            <LoadingState
              label={mode === 'explain' ? 'Preparing explanation...' : 'Finding vocabulary...'}
            />
          )}
          {!isLoading && error && (
            <ErrorState message={error} onRetry={onRetry} />
          )}
          {!isLoading && !error && mode === 'explain' && explanation && (
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-sonorus-explanation animate-fade-in">
              {explanation}
            </p>
          )}
          {!isLoading && !error && mode === 'vocab' && (
            <VocabList terms={vocabTerms} />
          )}
        </div>

        {!isLoading && !error && (
          <footer className="flex gap-2 border-t border-sonorus-border px-4 py-3">
            {mode === 'explain' && (
              <button
                type="button"
                onClick={onSave}
                disabled={saveDisabled}
                className="flex-1 rounded-lg bg-sonorus-indigo px-3 py-2 text-sm font-medium text-white transition-colors duration-sonorus hover:bg-sonorus-indigo-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                Save to Notes
              </button>
            )}
            <button
              type="button"
              onClick={onCopy}
              className="rounded-lg border border-sonorus-border px-3 py-2 text-sm font-medium text-sonorus-cream transition-colors duration-sonorus hover:bg-sonorus-surface"
            >
              Copy
            </button>
          </footer>
        )}
      </div>
    </div>
  );
}
