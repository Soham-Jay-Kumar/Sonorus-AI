import { fetchExplanation } from '@/services/apiClient';
import { ENABLED_STORAGE_KEY, getEnabled } from '@/services/enabledStorage';
import { getNotes, getVocab, saveNote, deleteNote } from '@/services/mockApi';
import { updateActionBadge } from '@/utils/actionBadge';
import type {
  ExtensionMessage,
  ExplainResponse,
  DeleteNoteResponse,
  GetNotesResponse,
  SaveNoteResponse,
  VocabResponse,
} from '@/types';

void getEnabled().then(updateActionBadge);

chrome.runtime.onInstalled.addListener(() => {
  void chrome.storage.local.get(ENABLED_STORAGE_KEY).then((result) => {
    if (result[ENABLED_STORAGE_KEY] === undefined) {
      void chrome.storage.local.set({ [ENABLED_STORAGE_KEY]: true });
    }
  });
});

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName !== 'local' || !changes[ENABLED_STORAGE_KEY]) return;
  const enabled = changes[ENABLED_STORAGE_KEY].newValue !== false;
  updateActionBadge(enabled);
});

chrome.runtime.onMessage.addListener(
  (message: ExtensionMessage, _sender, sendResponse) => {
    const handle = async () => {
      switch (message.type) {
        case 'EXPLAIN': {
          const explanation = await fetchExplanation(message.text, message.pageUrl);
          const response: ExplainResponse = { explanation };
          return response;
        }
        case 'VOCAB': {
          const terms = await getVocab(message.text, message.sentences);
          const response: VocabResponse = { terms };
          return response;
        }
        case 'SAVE_NOTE': {
          const note = await saveNote(message.note);
          const response: SaveNoteResponse = { note };
          return response;
        }
        case 'GET_NOTES': {
          const notes = await getNotes();
          const response: GetNotesResponse = { notes };
          return response;
        }
        case 'DELETE_NOTE': {
          await deleteNote(message.id);
          const response: DeleteNoteResponse = { success: true };
          return response;
        }
        default:
          throw new Error('Unknown message type');
      }
    };

    handle()
      .then(sendResponse)
      .catch((error: unknown) => {
        const errMsg =
          error instanceof Error ? error.message : 'Something went wrong';
        sendResponse({ error: errMsg });
      });

    return true;
  },
);
