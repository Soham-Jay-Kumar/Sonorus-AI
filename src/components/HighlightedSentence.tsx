import { wordBoundaryRegex } from '@/utils/sentences';

interface HighlightedSentenceProps {
  sentence: string;
  word: string;
}

export function HighlightedSentence({ sentence, word }: HighlightedSentenceProps) {
  const cleaned = word.replace(/[^a-zA-Z'-]/g, '');
  if (!cleaned) {
    return <>{sentence}</>;
  }

  const regex = wordBoundaryRegex(cleaned);
  const match = regex.exec(sentence);

  if (!match) {
    return <>{sentence}</>;
  }

  const before = sentence.slice(0, match.index);
  const matched = match[0];
  const after = sentence.slice(match.index + matched.length);

  return (
    <>
      {before}
      <span className="font-medium not-italic text-sonorus-explanation underline decoration-sonorus-indigo decoration-2 underline-offset-[3px]">
        {matched}
      </span>
      {after}
    </>
  );
}
