import { useCallback } from 'react';
import type {
  DeleteNoteResponse,
  ExplainResponse,
  ExtensionMessage,
  GetNotesResponse,
  SaveNoteResponse,
  VocabResponse,
} from '@/types';

type MessageResponseMap = {
  EXPLAIN: ExplainResponse;
  VOCAB: VocabResponse;
  SAVE_NOTE: SaveNoteResponse;
  GET_NOTES: GetNotesResponse;
  DELETE_NOTE: DeleteNoteResponse;
};

function isErrorResponse(
  value: unknown,
): value is { error: string } {
  return (
    typeof value === 'object' &&
    value !== null &&
    'error' in value &&
    typeof (value as { error: unknown }).error === 'string'
  );
}

function normalizeExtensionError(error: unknown): Error {
  const message = error instanceof Error ? error.message : 'Something went wrong';

  if (
    message.includes('Extension context invalidated') ||
    message.includes('Receiving end does not exist') ||
    !chrome.runtime?.id
  ) {
    return new Error(
      'Sonorus AI was updated or reloaded. Refresh this page, then try again.',
    );
  }

  return error instanceof Error ? error : new Error(message);
}

export function useExtensionMessage() {
  const sendMessage = useCallback(
    async <T extends ExtensionMessage['type']>(
      message: Extract<ExtensionMessage, { type: T }>,
    ): Promise<MessageResponseMap[T]> => {
      try {
        const response = await chrome.runtime.sendMessage(message);

        if (isErrorResponse(response)) {
          throw new Error(response.error);
        }

        return response as MessageResponseMap[T];
      } catch (error) {
        throw normalizeExtensionError(error);
      }
    },
    [],
  );

  return { sendMessage };
}
