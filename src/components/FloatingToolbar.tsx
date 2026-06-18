import { useLayoutEffect, useRef, useState } from 'react';
import type { ToolbarPosition } from '@/types';
import { getToolbarPosition, truncateText } from '@/utils/positioning';

interface FloatingToolbarProps {
  text: string;
  selectionRect: DOMRect;
  position: ToolbarPosition;
  onExplain: () => void;
  onVocab: () => void;
  onSave: () => void;
  onDismiss: () => void;
}

export function FloatingToolbar({
  text,
  selectionRect,
  position,
  onExplain,
  onVocab,
  onSave,
  onDismiss,
}: FloatingToolbarProps) {
  const toolbarRef = useRef<HTMLDivElement>(null);
  const [resolvedTop, setResolvedTop] = useState(position.top);
  const [isPositioned, setIsPositioned] = useState(false);

  useLayoutEffect(() => {
    const toolbar = toolbarRef.current;
    if (!toolbar) return;

    const toolbarHeight = toolbar.offsetHeight;
    const top = getToolbarPosition(selectionRect, toolbarHeight).top;
    setResolvedTop(top);
    setIsPositioned(true);
  }, [selectionRect, position.left, text]);

  return (
    <div
      ref={toolbarRef}
      className="pointer-events-auto absolute z-[2147483647] w-80 animate-fade-in"
      style={{
        top: resolvedTop,
        left: position.left,
        visibility: isPositioned ? 'visible' : 'hidden',
      }}
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="overflow-hidden rounded-xl border border-sonorus-border bg-sonorus-navy shadow-2xl shadow-black/40">
        <div className="flex items-start gap-2 border-b border-sonorus-border px-3 py-2">
          <p className="min-w-0 flex-1 text-[calc(0.75rem+1pt)] text-sonorus-cream line-clamp-2">
            {truncateText(text, 60)}
          </p>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss toolbar"
            className="shrink-0 rounded-md px-1.5 py-0.5 text-sm leading-none text-sonorus-muted transition-colors duration-sonorus hover:bg-sonorus-surface hover:text-sonorus-cream"
          >
            ×
          </button>
        </div>
        <div className="flex items-center gap-1 p-2">
          <button
            type="button"
            onClick={onExplain}
            className="flex-1 rounded-lg bg-sonorus-indigo px-3 py-2 text-sm font-medium text-white transition-colors duration-sonorus hover:bg-sonorus-indigo-hover"
          >
            Explain
          </button>
          <button
            type="button"
            onClick={onVocab}
            className="flex-1 rounded-lg bg-sonorus-indigo px-3 py-2 text-sm font-medium text-white transition-colors duration-sonorus hover:bg-sonorus-indigo-hover"
          >
            Vocab
          </button>
          <button
            type="button"
            onClick={onSave}
            className="rounded-lg px-3 py-2 text-sm font-medium text-sonorus-cream transition-colors duration-sonorus hover:bg-sonorus-surface"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
