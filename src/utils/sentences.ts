const SENTENCE_END = /(?<=[.!?])\s+(?=[A-Z"'(\[])/;

export function splitIntoSentences(text: string): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];

  const rough = normalized.split(SENTENCE_END);
  const sentences: string[] = [];

  for (const part of rough) {
    const trimmed = part.trim();
    if (trimmed) sentences.push(trimmed);
  }

  return sentences.length > 0 ? sentences : [normalized];
}

export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function wordBoundaryRegex(word: string): RegExp {
  return new RegExp(`\\b${escapeRegExp(word)}\\b`, 'i');
}

export function sentenceContainsWord(sentence: string, word: string): boolean {
  const cleaned = word.replace(/[^a-zA-Z'-]/g, '');
  if (!cleaned) return false;
  return wordBoundaryRegex(cleaned).test(sentence);
}

export function findSentenceForWord(
  word: string,
  sentences: string[],
  fallbackText: string,
): string {
  const match = sentences.find((sentence) => sentenceContainsWord(sentence, word));
  if (match) return match;

  const fromFallback = splitIntoSentences(fallbackText).find((sentence) =>
    sentenceContainsWord(sentence, word),
  );
  if (fromFallback) return fromFallback;

  return fallbackText.trim();
}
