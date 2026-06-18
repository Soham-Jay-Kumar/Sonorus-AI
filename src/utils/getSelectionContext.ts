import { splitIntoSentences } from '@/utils/sentences';

const BLOCK_TAGS = new Set([
  'P',
  'LI',
  'TD',
  'TH',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'BLOCKQUOTE',
  'FIGCAPTION',
  'DD',
  'DT',
  'SPAN',
  'A',
  'EM',
  'STRONG',
  'LABEL',
]);

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function getContainingBlock(node: Node): Element | null {
  let current: Node | null = node;

  while (current) {
    if (current.nodeType === Node.ELEMENT_NODE) {
      const element = current as Element;
      if (BLOCK_TAGS.has(element.tagName)) {
        return element;
      }
      if (element.tagName === 'DIV' && element.textContent?.trim()) {
        const hasNestedBlock = element.querySelector('p, li, h1, h2, h3, h4, h5, h6');
        if (!hasNestedBlock) return element;
      }
    }
    current = current.parentNode;
  }

  return null;
}

function scoreSentenceOverlap(sentence: string, selectedText: string): number {
  const sentenceLower = sentence.toLowerCase();
  const selectedLower = selectedText.toLowerCase();

  if (sentenceLower.includes(selectedLower)) return 1000 + selectedLower.length;

  const selectedWords = selectedLower
    .split(/\s+/)
    .map((w) => w.replace(/[^a-z'-]/g, ''))
    .filter((w) => w.length > 2);

  if (selectedWords.length === 0) return 0;

  let score = 0;
  for (const word of selectedWords) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(sentence)) score += word.length;
  }

  return score;
}

export function getSentencesFromSelection(
  selectedText: string,
  contextRange?: Range,
): string[] {
  const normalizedSelectedText = normalizeWhitespace(selectedText);
  if (!normalizedSelectedText) return [];

  let blockText = normalizedSelectedText;

  if (contextRange && document.contains(contextRange.startContainer)) {
    const block = getContainingBlock(contextRange.startContainer);
    if (block?.textContent) {
      blockText = normalizeWhitespace(block.textContent);
    }
  }

  const sentences = splitIntoSentences(blockText);

  const ranked = sentences
    .map((sentence) => ({
      sentence,
      score: scoreSentenceOverlap(sentence, normalizedSelectedText),
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);

  if (ranked.length > 0) {
    return ranked.map(({ sentence }) => sentence);
  }

  return splitIntoSentences(normalizedSelectedText);
}

export function getPrimarySentenceFromSelection(
  selectedText: string,
  contextRange?: Range,
): string {
  const sentences = getSentencesFromSelection(selectedText, contextRange);
  return sentences[0] ?? normalizeWhitespace(selectedText);
}
