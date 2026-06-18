export interface Note {
  id: string;
  sourceText: string;
  explanation: string;
  pageUrl: string;
  createdAt: number;
}

export interface VocabTerm {
  word: string;
  definition: string;
  sentence: string;
  example: string;
}

export type PanelMode = 'explain' | 'vocab' | null;

export type MessageType = 'EXPLAIN' | 'VOCAB' | 'SAVE_NOTE' | 'GET_NOTES' | 'DELETE_NOTE';

export interface ExplainRequest {
  type: 'EXPLAIN';
  text: string;
  pageUrl: string;
}

export interface VocabRequest {
  type: 'VOCAB';
  text: string;
  sentences: string[];
}

export interface SaveNoteRequest {
  type: 'SAVE_NOTE';
  note: Omit<Note, 'id' | 'createdAt'>;
}

export interface GetNotesRequest {
  type: 'GET_NOTES';
}

export interface DeleteNoteRequest {
  type: 'DELETE_NOTE';
  id: string;
}

export type ExtensionMessage =
  | ExplainRequest
  | VocabRequest
  | SaveNoteRequest
  | GetNotesRequest
  | DeleteNoteRequest;

export interface ExplainResponse {
  explanation: string;
}

export interface VocabResponse {
  terms: VocabTerm[];
}

export interface SaveNoteResponse {
  note: Note;
}

export interface GetNotesResponse {
  notes: Note[];
}

export interface DeleteNoteResponse {
  success: boolean;
}

export interface SelectionState {
  text: string;
  rect: DOMRect;
  /** Cloned at commit time for sentence context; never written back to the page. */
  contextRange: Range;
}

export interface ToolbarPosition {
  top: number;
  left: number;
}
