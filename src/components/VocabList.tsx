import { HighlightedSentence } from '@/components/HighlightedSentence';
import type { VocabTerm } from '@/types';

interface VocabListProps {
  terms: VocabTerm[];
}

export function VocabList({ terms }: VocabListProps) {
  return (
    <div className="space-y-3">
      {terms.map((term) => (
        <div
          key={term.word}
          className="rounded-lg border border-sonorus-border bg-sonorus-surface/50 p-3"
        >
          <p className="text-sm font-semibold text-sonorus-indigo">{term.word}</p>
          <p className="mt-2 text-xs font-medium uppercase tracking-wide text-sonorus-muted">
            In this sentence
          </p>
          <p className="mt-1 text-sm italic text-sonorus-explanation">
            &ldquo;
            <HighlightedSentence sentence={term.sentence} word={term.word} />
            &rdquo;
          </p>
          <p className="mt-3 text-sm text-sonorus-explanation">{term.definition}</p>
        </div>
      ))}
    </div>
  );
}
