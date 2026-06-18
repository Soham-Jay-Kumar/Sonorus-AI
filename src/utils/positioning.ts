import type { ToolbarPosition } from '@/types';

const TOOLBAR_WIDTH = 320;
const VIEWPORT_PADDING = 12;
export const SELECTION_TOOLBAR_GAP = 12;

export function getToolbarPosition(
  rect: DOMRect,
  toolbarHeight = 120,
): ToolbarPosition {
  const selectionCenterX = rect.left + rect.width / 2;
  const belowTop = rect.bottom + SELECTION_TOOLBAR_GAP;
  const aboveTop = rect.top - toolbarHeight - SELECTION_TOOLBAR_GAP;

  const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_PADDING;
  const spaceAbove = rect.top - VIEWPORT_PADDING;
  const fitsBelow = spaceBelow >= toolbarHeight;
  const fitsAbove = spaceAbove >= toolbarHeight + SELECTION_TOOLBAR_GAP;

  let top = belowTop;

  if (fitsBelow) {
    top = belowTop;
  } else if (fitsAbove) {
    top = aboveTop;
  } else if (spaceBelow >= spaceAbove) {
    top = belowTop;
  } else {
    top = aboveTop;
  }

  // Never let the toolbar overlap the highlighted text.
  const overlapsSelection =
    top < rect.bottom + SELECTION_TOOLBAR_GAP &&
    top + toolbarHeight > rect.top - SELECTION_TOOLBAR_GAP;

  if (overlapsSelection) {
    top = fitsBelow || spaceBelow >= spaceAbove ? belowTop : aboveTop;
  }

  let left = selectionCenterX - TOOLBAR_WIDTH / 2;
  const maxLeft = window.innerWidth - TOOLBAR_WIDTH - VIEWPORT_PADDING;
  left = Math.max(VIEWPORT_PADDING, Math.min(left, maxLeft));

  return { top, left };
}

export function truncateText(text: string, maxLength: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength)}...`;
}
