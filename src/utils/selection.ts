import type { SelectionState } from '@/types';

export const MIN_SELECTION_LENGTH = 3;
export const MAX_SELECTION_LENGTH = 8000;

function isInsideShadowHost(node: Node | null, host: HTMLElement | null): boolean {
  if (!node || !host) return false;
  return host.contains(node);
}

function isSelectionInDocument(selection: Selection): boolean {
  const anchor = selection.anchorNode;
  const focus = selection.focusNode;
  if (!anchor || !focus) return false;

  return document.contains(anchor) && document.contains(focus);
}

function getRangeRect(range: Range): DOMRect | null {
  const rects = Array.from(range.getClientRects());
  if (rects.length === 0) {
    const rect = range.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return null;
    return rect;
  }

  let top = rects[0].top;
  let left = rects[0].left;
  let right = rects[0].right;
  let bottom = rects[0].bottom;

  for (const rect of rects) {
    top = Math.min(top, rect.top);
    left = Math.min(left, rect.left);
    right = Math.max(right, rect.right);
    bottom = Math.max(bottom, rect.bottom);
  }

  return new DOMRect(left, top, right - left, bottom - top);
}

/**
 * Reads the browser's finalized selection once. `toString().trim()` is the
 * source of truth for selected text. Does not modify the DOM or Selection API.
 */
export function readFinalSelection(shadowHost: HTMLElement | null): SelectionState | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
    return null;
  }

  if (!isSelectionInDocument(selection)) {
    return null;
  }

  const text = selection.toString().trim();
  if (text.length < MIN_SELECTION_LENGTH || text.length > MAX_SELECTION_LENGTH) {
    return null;
  }

  const anchorNode = selection.anchorNode;
  const focusNode = selection.focusNode;
  if (isInsideShadowHost(anchorNode, shadowHost) || isInsideShadowHost(focusNode, shadowHost)) {
    return null;
  }

  const range = selection.getRangeAt(0);
  const rect = getRangeRect(range);
  if (!rect) return null;

  return {
    text,
    rect,
    contextRange: range.cloneRange(),
  };
}

export function selectionStatesEqual(
  current: SelectionState | null,
  next: SelectionState | null,
): boolean {
  if (!current && !next) return true;
  if (!current || !next) return false;

  return (
    current.text === next.text &&
    current.rect.top === next.rect.top &&
    current.rect.left === next.rect.left &&
    current.rect.width === next.rect.width &&
    current.rect.height === next.rect.height
  );
}

/** Run after mouseup/keyup so the browser can finalize the selection first. */
export function afterSelectionSettled(callback: () => void): void {
  requestAnimationFrame(() => {
    requestAnimationFrame(callback);
  });
}
