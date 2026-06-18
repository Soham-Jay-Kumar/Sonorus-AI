import type { Note } from '@/types';
import { truncateText } from '@/utils/positioning';

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

interface NoteCardProps {
  note: Note;
  expanded?: boolean;
  onToggle?: () => void;
  onDelete?: () => void;
}

export function NoteCard({
  note,
  expanded = false,
  onToggle,
  onDelete,
}: NoteCardProps) {
  return (
    <div className="rounded-lg border border-sonorus-border bg-sonorus-surface/60 p-3 transition-colors duration-sonorus hover:border-sonorus-indigo/50 hover:bg-sonorus-surface">
      <div className="flex items-start gap-2">
        <button
          type="button"
          onClick={onToggle}
          className="min-w-0 flex-1 text-left"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-medium text-sonorus-cream">
              {truncateText(note.sourceText, 50)}
            </p>
            <span className="shrink-0 text-xs text-sonorus-muted">
              {formatRelativeTime(note.createdAt)}
            </span>
          </div>
          <p className="mt-1 text-xs text-sonorus-muted line-clamp-2">
            {truncateText(note.explanation, 100)}
          </p>
        </button>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete note"
            className="shrink-0 rounded-md px-2 py-1 text-xs font-medium text-sonorus-muted transition-colors duration-sonorus hover:bg-sonorus-error-bg hover:text-sonorus-error-title"
          >
            Delete
          </button>
        )}
      </div>
      {expanded && (
        <div className="mt-3 border-t border-sonorus-border pt-3">
          <p className="text-xs font-medium uppercase tracking-wide text-sonorus-muted">
            Full explanation
          </p>
          <p className="mt-2 whitespace-pre-wrap text-sm text-sonorus-explanation">
            {note.explanation}
          </p>
        </div>
      )}
    </div>
  );
}
