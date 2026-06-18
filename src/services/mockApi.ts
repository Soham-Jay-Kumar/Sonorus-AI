import type { Note, VocabTerm } from '@/types';
import { buildVocabTerms } from '@/utils/contextualVocab';

const notes: Note[] = [];

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function truncate(text: string, max: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= max) return trimmed;
  return `${trimmed.slice(0, max)}...`;
}

export async function explainText(text: string): Promise<string> {
  await delay(1200);

  if (text.toLowerCase().includes('error')) {
    throw new Error('Could not generate an explanation. Please try again.');
  }

  const snippet = truncate(text, 80);
  return (
    `Here is a simple explanation of what you highlighted:\n\n` +
    `"${snippet}"\n\n` +
    `Think of this like breaking a big idea into smaller pieces. The main point is that ` +
    `the text is describing a concept and giving context so you can understand how the parts connect.\n\n` +
    `Analogy: imagine you're learning a new recipe. First you read the ingredients (the key terms), ` +
    `then you follow the steps (the logic), and finally you taste the result (the main takeaway).\n\n` +
    `Key takeaway: focus on what the author wants you to understand, not every single word.`
  );
}

export async function getVocab(text: string, sentences: string[] = []): Promise<VocabTerm[]> {
  await delay(1000);

  if (text.toLowerCase().includes('error')) {
    throw new Error('Could not identify vocabulary. Please try again.');
  }

  return buildVocabTerms(text, sentences);
}

export async function saveNote(
  note: Omit<Note, 'id' | 'createdAt'>,
): Promise<Note> {
  await delay(300);

  const saved: Note = {
    ...note,
    id: crypto.randomUUID(),
    createdAt: Date.now(),
  };

  notes.unshift(saved);
  return saved;
}

export async function getNotes(): Promise<Note[]> {
  await delay(150);
  return [...notes];
}

export async function deleteNote(id: string): Promise<boolean> {
  await delay(150);

  const index = notes.findIndex((note) => note.id === id);
  if (index === -1) {
    throw new Error('Note not found.');
  }

  notes.splice(index, 1);
  return true;
}
