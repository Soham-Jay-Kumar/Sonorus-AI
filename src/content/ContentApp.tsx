import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ExplanationPanel } from '@/components/ExplanationPanel';
import { FloatingToolbar } from '@/components/FloatingToolbar';
import { useEnabled } from '@/hooks/useEnabled';
import { useExtensionMessage } from '@/hooks/useExtensionMessage';
import { useSelection } from '@/hooks/useSelection';
import { useTheme } from '@/hooks/useTheme';
import type { PanelMode, VocabTerm } from '@/types';
import { getSentencesFromSelection } from '@/utils/getSelectionContext';
import { getToolbarPosition } from '@/utils/positioning';

interface ContentAppProps {
  shadowHost: HTMLElement;
  themeRoot: HTMLElement;
}

export function ContentApp({ shadowHost, themeRoot }: ContentAppProps) {
  useTheme(themeRoot);
  const { enabled, ready } = useEnabled();
  const { selection, clearToolbar, dismissToolbar } = useSelection(
    shadowHost,
    enabled,
  );
  const { sendMessage } = useExtensionMessage();

  const [panelMode, setPanelMode] = useState<PanelMode>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [explanation, setExplanation] = useState<string | null>(null);
  const [vocabTerms, setVocabTerms] = useState<VocabTerm[]>([]);
  const [saved, setSaved] = useState(false);

  const toolbarPosition = useMemo(() => {
    if (!selection) return null;
    return getToolbarPosition(selection.rect);
  }, [selection]);

  const resetPanel = useCallback(() => {
    setError(null);
    setExplanation(null);
    setVocabTerms([]);
    setSaved(false);
  }, []);

  const closePanel = useCallback(() => {
    setPanelMode(null);
    resetPanel();
  }, [resetPanel]);

  const fetchExplain = useCallback(async () => {
    if (!selection) return;

    setPanelMode('explain');
    setIsLoading(true);
    resetPanel();

    try {
      const { explanation: result } = await sendMessage({
        type: 'EXPLAIN',
        text: selection.text,
        pageUrl: window.location.href,
      });
      setExplanation(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to explain selection');
    } finally {
      setIsLoading(false);
    }
  }, [selection, sendMessage, resetPanel]);

  const fetchVocab = useCallback(async () => {
    if (!selection) return;

    setPanelMode('vocab');
    setIsLoading(true);
    resetPanel();

    try {
      const sentences = getSentencesFromSelection(
        selection.text,
        selection.contextRange,
      );
      const { terms } = await sendMessage({
        type: 'VOCAB',
        text: selection.text,
        sentences,
      });
      setVocabTerms(terms);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load vocabulary');
    } finally {
      setIsLoading(false);
    }
  }, [selection, sendMessage, resetPanel]);

  const saveNote = useCallback(async () => {
    if (!selection) return;

    if (!panelMode) {
      setPanelMode('explain');
    }

    setIsLoading(true);
    setError(null);

    try {
      let noteText = explanation;
      if (!noteText) {
        const result = await sendMessage({
          type: 'EXPLAIN',
          text: selection.text,
          pageUrl: window.location.href,
        });
        noteText = result.explanation;
      }

      setExplanation(noteText);

      await sendMessage({
        type: 'SAVE_NOTE',
        note: {
          sourceText: selection.text,
          explanation: noteText,
          pageUrl: window.location.href,
        },
      });
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save note');
    } finally {
      setIsLoading(false);
    }
  }, [selection, explanation, panelMode, sendMessage]);

  const handleCopy = useCallback(async () => {
    const text =
      panelMode === 'vocab'
        ? vocabTerms
            .map(
              (t) =>
                `${t.word}: ${t.definition}\nSentence: ${t.sentence}`,
            )
            .join('\n\n')
        : explanation;

    if (text) await navigator.clipboard.writeText(text);
  }, [panelMode, vocabTerms, explanation]);

  const handleRetry = useCallback(() => {
    if (panelMode === 'explain') void fetchExplain();
    if (panelMode === 'vocab') void fetchVocab();
  }, [panelMode, fetchExplain, fetchVocab]);

  const handleDismissToolbar = useCallback(() => {
    dismissToolbar();
    closePanel();
  }, [dismissToolbar, closePanel]);

  const prevEnabledRef = useRef<boolean | null>(null);

  useEffect(() => {
    if (ready && prevEnabledRef.current === true && !enabled) {
      dismissToolbar();
      closePanel();
    }
    if (ready) {
      prevEnabledRef.current = enabled;
    }
  }, [enabled, ready, dismissToolbar, closePanel]);

  const prevSelectionTextRef = useRef<string | null>(null);

  useEffect(() => {
    if (!selection?.text) {
      prevSelectionTextRef.current = null;
      return;
    }

    if (
      panelMode &&
      prevSelectionTextRef.current &&
      prevSelectionTextRef.current !== selection.text
    ) {
      closePanel();
    }

    prevSelectionTextRef.current = selection.text;
  }, [selection?.text, panelMode, closePanel, selection]);

  const showToolbar =
    ready && enabled && selection && toolbarPosition && !panelMode;

  return (
    <>
      {showToolbar && (
        <FloatingToolbar
          text={selection.text}
          selectionRect={selection.rect}
          position={toolbarPosition}
          onExplain={() => void fetchExplain()}
          onVocab={() => void fetchVocab()}
          onSave={() => void saveNote()}
          onDismiss={handleDismissToolbar}
        />
      )}

      {enabled && (
        <ExplanationPanel
          mode={panelMode}
          isLoading={isLoading}
          error={error}
          explanation={explanation}
          vocabTerms={vocabTerms}
          onClose={() => {
            closePanel();
            clearToolbar();
          }}
          onSave={() => void saveNote()}
          onCopy={() => void handleCopy()}
          onRetry={handleRetry}
          saveDisabled={saved}
        />
      )}
    </>
  );
}
