import {
  findSentenceForWord,
  splitIntoSentences,
  wordBoundaryRegex,
} from '@/utils/sentences';
import type { VocabTerm } from '@/types';

const FUNCTION_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has',
  'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'must',
  'that', 'this', 'these', 'those', 'it', 'its', 'they', 'them', 'their', 'he', 'she',
  'his', 'her', 'we', 'our', 'you', 'your', 'not', 'no', 'if', 'when', 'while', 'than',
]);

interface WordSense {
  clues: RegExp;
  meaning: string;
}

const CONTEXTUAL_SENSES: Record<string, WordSense[]> = {
  significant: [
    { clues: /statistically\s+significant/i, meaning: 'unlikely to happen by chance alone' },
    { clues: /significant\s+(impact|effect|role|difference|change|contribution)/i, meaning: 'large or important enough to matter' },
    { clues: /significant\s+(amount|number|portion|increase|decrease)/i, meaning: 'noticeably large in size or degree' },
  ],
  process: [
    { clues: /process\s+(of|by\s+which|through\s+which|where)/i, meaning: 'a series of steps that leads to a result' },
    { clues: /(natural|biological|chemical|learning|thinking)\s+process/i, meaning: 'a sequence of actions or changes that happens over time' },
  ],
  convert: [
    { clues: /convert(s|ed|ing)?\s+(light|energy|heat|water|carbon)/i, meaning: 'changes something into a different form' },
    { clues: /convert(s|ed|ing)?\s+.+\s+(into|to)\s+/i, meaning: 'transforms one thing into another' },
  ],
  produce: [
    { clues: /produce(s|d|ing)?\s+(oxygen|energy|food|glucose|waste)/i, meaning: 'creates or makes as an output' },
    { clues: /produce(s|d|ing)?\s+/i, meaning: 'causes something to exist or come into being' },
  ],
  absorb: [
    { clues: /absorb(s|ed|ing)?\s+(light|water|energy|nutrients|carbon)/i, meaning: 'takes in and holds something' },
  ],
  essential: [
    { clues: /essential\s+(for|to)\s+/i, meaning: 'absolutely necessary' },
    { clues: /(is|are|was|were)\s+essential/i, meaning: 'required and cannot be left out' },
  ],
  complex: [
    { clues: /complex\s+(process|system|structure|molecule|relationship)/i, meaning: 'made of many connected parts and not simple' },
  ],
  organism: [
    { clues: /organism(s)?\s+(that|which|to|can|live)/i, meaning: 'a living thing, such as a plant, animal, or bacterium' },
  ],
  environment: [
    { clues: /environment(al)?\s+(conditions|factors|changes|impact)/i, meaning: 'relating to the surroundings where something lives or happens' },
    { clues: /(the|an|this|their)\s+environment/i, meaning: 'the surroundings or conditions around something' },
  ],
};

function pickKnownSense(word: string, sentence: string): string | null {
  const senses = CONTEXTUAL_SENSES[word.toLowerCase()];
  if (!senses) return null;

  for (const sense of senses) {
    if (sense.clues.test(sentence)) return sense.meaning;
  }

  return null;
}

function inferFromSyntax(word: string, sentence: string): string {
  const regex = wordBoundaryRegex(word);
  const match = regex.exec(sentence);
  if (!match) {
    return `the meaning intended in this sentence`;
  }

  const before = sentence.slice(0, match.index);
  const after = sentence.slice(match.index + match[0].length);
  const beforeWords = before.trim().split(/\s+/).filter(Boolean);
  const afterWords = after.trim().split(/\s+/).filter(Boolean);
  const lastBefore = beforeWords[beforeWords.length - 1]?.toLowerCase() ?? '';
  const firstAfter = afterWords[0]?.toLowerCase() ?? '';
  const secondAfter = afterWords[1]?.toLowerCase() ?? '';

  if (['is', 'are', 'was', 'were'].includes(firstAfter)) {
    const complement = afterWords.slice(1, 8).join(' ');
    return `the thing being described, which the author says ${firstAfter} ${complement || '...'}`;
  }

  if (['the', 'a', 'an', 'this', 'that', 'each', 'every', 'some', 'any', 'its', 'their', 'his', 'her'].includes(lastBefore)) {
    const nounPhrase = afterWords.slice(0, 5).join(' ');
    return `a key noun${nounPhrase ? ` referring to ${nounPhrase}` : ''} in this sentence`;
  }

  if (lastBefore === 'to' || ['will', 'can', 'may', 'might', 'must', 'should', 'would', 'could'].includes(lastBefore)) {
    const objectPhrase = afterWords.slice(0, 6).join(' ');
    return `an action meaning to ${objectPhrase || 'do something described in the sentence'}`;
  }

  if (['the', 'a', 'an', 'this', 'that', 'his', 'her', 'its', 'their', 'more', 'less'].includes(firstAfter)) {
    const objectPhrase = [firstAfter, secondAfter, afterWords[2]].filter(Boolean).join(' ');
    return `a verb describing what happens to ${objectPhrase}`;
  }

  if (firstAfter && !FUNCTION_WORDS.has(firstAfter)) {
    const described = [firstAfter, secondAfter].filter(Boolean).join(' ');
    return `describes "${described}" — it tells you what kind or how much`;
  }

  const context = [...beforeWords.slice(-3), word, ...afterWords.slice(0, 3)].join(' ');
  return `the specific sense used in "${context}"`;
}

export function buildContextualDefinition(word: string, sentence: string): string {
  const cleaned = word.replace(/[^a-zA-Z'-]/g, '');
  const known = pickKnownSense(cleaned, sentence);
  const inferred = known ?? inferFromSyntax(cleaned, sentence);

  return `In this sentence, "${cleaned}" means ${inferred}.`;
}

function extractDifficultWords(text: string, maxWords: number): string[] {
  const seen = new Set<string>();
  const words: string[] = [];

  for (const raw of text.split(/\s+/)) {
    const word = raw.replace(/[^a-zA-Z'-]/g, '');
    const lower = word.toLowerCase();
    if (word.length <= 5 || FUNCTION_WORDS.has(lower) || seen.has(lower)) continue;
    seen.add(lower);
    words.push(word);
    if (words.length >= maxWords) break;
  }

  return words;
}

export function buildVocabTerms(text: string, pageSentences: string[]): VocabTerm[] {
  const sentences =
    pageSentences.length > 0 ? pageSentences : splitIntoSentences(text);

  const rawWords = text
    .split(/\s+/)
    .map((w) => w.replace(/[^a-zA-Z'-]/g, ''))
    .filter((w) => w.length > 0);

  const words =
    rawWords.length <= 3
      ? [...new Set(rawWords)].slice(0, 3)
      : extractDifficultWords(text, 3);

  const fallbackWords = words.length > 0 ? words : ['selection'];

  return fallbackWords.map((word) => {
    const sentence = findSentenceForWord(word, sentences, text);
    const definition = buildContextualDefinition(word, sentence);

    return {
      word,
      definition,
      sentence,
      example: sentence,
    };
  });
}
