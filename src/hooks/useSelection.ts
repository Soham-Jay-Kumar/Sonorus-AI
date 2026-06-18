import { useCallback, useEffect, useRef, useState } from 'react';
import type { SelectionState } from '@/types';
import {
  afterSelectionSettled,
  readFinalSelection,
  selectionStatesEqual,
} from '@/utils/selection';

function isInsideShadowHost(node: Node | null, host: HTMLElement | null): boolean {
  if (!node || !host) return false;
  return host.contains(node);
}

/** Keys that can finalize a keyboard-driven selection. Shift alone is excluded. */
const KEYBOARD_COMMIT_KEYS = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
]);

export function useSelection(shadowHost: HTMLElement | null, enabled: boolean) {
  const [selection, setSelection] = useState<SelectionState | null>(null);
  const enabledRef = useRef(enabled);
  const shadowHostRef = useRef(shadowHost);

  useEffect(() => {
    enabledRef.current = enabled;
    shadowHostRef.current = shadowHost;
  }, [enabled, shadowHost]);

  const commitSelection = useCallback(() => {
    if (!enabledRef.current) {
      setSelection(null);
      return;
    }

    const next = readFinalSelection(shadowHostRef.current);
    setSelection((current) => (selectionStatesEqual(current, next) ? current : next));
  }, []);

  const scheduleCommit = useCallback(() => {
    afterSelectionSettled(commitSelection);
  }, [commitSelection]);

  /** Clears extension UI state only. Does not touch the page selection. */
  const clearToolbar = useCallback(() => {
    setSelection(null);
  }, []);

  /** Explicit dismiss (e.g. toolbar ×). Clears extension state and page selection. */
  const dismissToolbar = useCallback(() => {
    setSelection(null);
    window.getSelection()?.removeAllRanges();
  }, []);

  useEffect(() => {
    if (!enabled) {
      setSelection(null);
      return;
    }

    const onMouseUp = (event: MouseEvent) => {
      if (isInsideShadowHost(event.target as Node | null, shadowHostRef.current)) {
        return;
      }
      scheduleCommit();
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (!KEYBOARD_COMMIT_KEYS.has(event.key)) return;
      scheduleCommit();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismissToolbar();
    };

    document.addEventListener('mouseup', onMouseUp, { passive: true });
    document.addEventListener('keyup', onKeyUp, { passive: true });
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('mouseup', onMouseUp);
      document.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [enabled, scheduleCommit, dismissToolbar]);

  return { selection, clearToolbar, dismissToolbar };
}
