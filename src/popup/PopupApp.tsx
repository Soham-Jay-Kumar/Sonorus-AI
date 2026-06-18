import { useCallback, useEffect, useState } from 'react';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { LoadingState } from '@/components/LoadingState';
import { NoteCard } from '@/components/NoteCard';
import { ToggleSwitch } from '@/components/ToggleSwitch';
import { ThemeSettingsPanel } from '@/components/ThemeSettingsPanel';
import { useExtensionMessage } from '@/hooks/useExtensionMessage';
import { useEnabled } from '@/hooks/useEnabled';
import { useTheme } from '@/hooks/useTheme';
import { updateActionBadge } from '@/utils/actionBadge';
import type { Note } from '@/types';

type PopupView = 'notes' | 'appearance';

export function PopupApp() {
  const [themeRoot, setThemeRoot] = useState<HTMLElement | null>(null);
  const { settings, setMode, setAccent } = useTheme(themeRoot, { syncDocument: true });
  const { enabled, setEnabled } = useEnabled();
  const { sendMessage } = useExtensionMessage();
  const [view, setView] = useState<PopupView>('notes');
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const loadNotes = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { notes: result } = await sendMessage({ type: 'GET_NOTES' });
      setNotes(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load notes');
    } finally {
      setIsLoading(false);
    }
  }, [sendMessage]);

  const handleDeleteNote = useCallback(
    async (id: string) => {
      try {
        await sendMessage({ type: 'DELETE_NOTE', id });
        setNotes((current) => current.filter((note) => note.id !== id));
        setExpandedId((current) => (current === id ? null : current));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to delete note');
      }
    },
    [sendMessage],
  );

  const handleToggleEnabled = useCallback(
    async (next: boolean) => {
      await setEnabled(next);
      updateActionBadge(next);
    },
    [setEnabled],
  );

  useEffect(() => {
    void loadNotes();
  }, [loadNotes]);

  return (
    <div
      ref={setThemeRoot}
      className="flex h-[520px] w-[380px] flex-col bg-sonorus-navy font-sans text-sonorus-cream"
    >
      <header className="border-b border-sonorus-border px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-semibold tracking-wide text-sonorus-cream">
              SONORUS AI
            </h1>
            <p className="text-xs text-sonorus-muted">
              {enabled ? 'On — highlight text to use' : 'Off — toolbar hidden'}
            </p>
          </div>
          <ToggleSwitch
            compact
            enabled={enabled}
            onChange={(next) => void handleToggleEnabled(next)}
          />
        </div>
        <nav className="mt-3 flex gap-1 rounded-lg bg-sonorus-surface p-1">
          <button
            type="button"
            onClick={() => setView('notes')}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-sonorus ${
              view === 'notes'
                ? 'bg-sonorus-indigo text-white'
                : 'text-sonorus-cream hover:bg-sonorus-bg/40'
            }`}
          >
            Notes
          </button>
          <button
            type="button"
            onClick={() => setView('appearance')}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors duration-sonorus ${
              view === 'appearance'
                ? 'bg-sonorus-indigo text-white'
                : 'text-sonorus-cream hover:bg-sonorus-bg/40'
            }`}
          >
            Appearance
          </button>
        </nav>
      </header>

      {view === 'notes' ? (
        <>
          <main className="flex flex-1 flex-col overflow-hidden px-4 py-4">
            <h2 className="mb-3 text-xs font-medium uppercase tracking-wider text-sonorus-muted">
              Recent Notes
            </h2>

            <div className="flex-1 space-y-2 overflow-y-auto">
              {isLoading && <LoadingState label="Loading notes..." />}
              {!isLoading && error && (
                <ErrorState message={error} onRetry={() => void loadNotes()} />
              )}
              {!isLoading && !error && notes.length === 0 && (
                <EmptyState
                  title="No notes yet"
                  description="Highlight text on any webpage and tap Save to keep explanations for later."
                />
              )}
              {!isLoading &&
                !error &&
                notes.map((note) => (
                  <NoteCard
                    key={note.id}
                    note={note}
                    expanded={expandedId === note.id}
                    onToggle={() =>
                      setExpandedId((current) =>
                        current === note.id ? null : note.id,
                      )
                    }
                    onDelete={() => void handleDeleteNote(note.id)}
                  />
                ))}
            </div>
          </main>

          <footer className="border-t border-sonorus-border px-4 py-3">
            <p className="text-center text-xs text-sonorus-muted">
              Highlight text on any page to get started
            </p>
          </footer>
        </>
      ) : (
        <main className="flex-1 overflow-y-auto px-4 py-4">
          <ThemeSettingsPanel
            mode={settings.mode}
            accent={settings.accent}
            onModeChange={setMode}
            onAccentChange={setAccent}
          />
        </main>
      )}
    </div>
  );
}
