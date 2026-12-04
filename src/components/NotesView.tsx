import { useEffect, useMemo, useState } from 'react';
import { Pin, Plus, Search, Trash2 } from 'lucide-react';
import { NoteItem } from '../types/workspace';
import { countWords } from '../utils/calculations';

interface NotesViewProps {
  notes: NoteItem[];
  onAddNote: (input: {
    title: string;
    folder: string;
    content: string;
    pinned?: boolean;
  }) => string;
  onUpdateNote: (
    id: string,
    patch: Partial<Pick<NoteItem, 'title' | 'folder' | 'content' | 'pinned'>>
  ) => void;
  onDeleteNote: (id: string) => void;
}

export function NotesView({
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
}: NotesViewProps) {
  const [selectedId, setSelectedId] = useState<string | null>(
    notes[0]?.id ?? null
  );
  const [search, setSearch] = useState('');
  const [folderFilter, setFolderFilter] = useState('all');

  const folders = useMemo(() => {
    const set = new Set<string>();
    for (const n of notes) set.add(n.folder);
    return Array.from(set).sort();
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes
      .filter((n) => {
        if (folderFilter !== 'all' && n.folder !== folderFilter) return false;
        if (
          q &&
          !n.title.toLowerCase().includes(q) &&
          !n.content.toLowerCase().includes(q) &&
          !n.folder.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }, [notes, search, folderFilter]);

  useEffect(() => {
    if (notes.length === 0) {
      setSelectedId(null);
    } else if (!notes.some((n) => n.id === selectedId)) {
      setSelectedId(notes[0].id);
    }
  }, [notes, selectedId]);

  const activeNote = notes.find((n) => n.id === selectedId) ?? null;

  const handleCreateNote = () => {
    const newId = onAddNote({
      title: 'Untitled Note',
      folder: folderFilter !== 'all' ? folderFilter : 'General',
      content: '',
      pinned: false,
    });
    setSelectedId(newId);
    setSearch('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Notes
          </h1>
          <p className="text-sm text-slate-500">
            <span className="font-mono tabular-nums">{notes.length}</span> saved{' '}
            {notes.length === 1 ? 'note' : 'notes'} · auto-saved locally
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreateNote}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          New Note
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Note Directory */}
        <aside className="rounded-xl border border-slate-200 bg-white p-4 lg:col-span-4">
          <div className="space-y-2.5 pb-3 border-b border-slate-100">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <label htmlFor="notes-search" className="sr-only">
                Search notes
              </label>
              <input
                id="notes-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search titles or content..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="notes-folder-filter"
                className="text-xs font-medium text-slate-500"
              >
                Folder
              </label>
              <select
                id="notes-folder-filter"
                value={folderFilter}
                onChange={(e) => setFolderFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
              >
                <option value="all">All folders</option>
                {folders.map((folder) => (
                  <option key={folder} value={folder}>
                    {folder}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-xs font-medium text-slate-700">
                No notes found.
              </p>
              <button
                type="button"
                onClick={handleCreateNote}
                className="mt-3 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
              >
                Create a note
              </button>
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-slate-100">
              {filteredNotes.map((note) => {
                const isSelected = note.id === activeNote?.id;
                return (
                  <li key={note.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(note.id)}
                      className={`w-full rounded-lg px-3 py-3 text-left transition-colors ${
                        isSelected
                          ? 'bg-slate-100 text-slate-900'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-medium text-slate-900">
                          {note.title || 'Untitled Note'}
                        </span>
                        {note.pinned && (
                          <span className="text-xs font-medium text-blue-700 shrink-0">
                            Pinned
                          </span>
                        )}
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {note.folder} ·{' '}
                        {note.content.trim()
                          ? note.content.replace(/\s+/g, ' ')
                          : 'Empty note'}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </aside>

        {/* Right Editor */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-8">
          {!activeNote ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center text-center">
              <p className="text-sm font-medium text-slate-700">
                Select a note or create a new one.
              </p>
              <button
                type="button"
                onClick={handleCreateNote}
                className="mt-3 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
              >
                New Note
              </button>
            </div>
          ) : (
            <div className="flex h-full flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <label htmlFor="note-folder-input" className="text-xs text-slate-500">
                    Folder
                  </label>
                  <input
                    id="note-folder-input"
                    type="text"
                    value={activeNote.folder}
                    onChange={(e) =>
                      onUpdateNote(activeNote.id, { folder: e.target.value })
                    }
                    className="w-36 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 focus:border-blue-600 focus:outline-none"
                  />
                  <span className="text-xs text-slate-400">·</span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums">
                    {countWords(activeNote.content)} words
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateNote(activeNote.id, { pinned: !activeNote.pinned })
                    }
                    aria-label={
                      activeNote.pinned
                        ? `Unpin note "${activeNote.title}"`
                        : `Pin note "${activeNote.title}"`
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      activeNote.pinned
                        ? 'border-blue-200 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Pin className="h-3.5 w-3.5" />
                    {activeNote.pinned ? 'Pinned' : 'Pin'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteNote(activeNote.id)}
                    aria-label={`Delete note "${activeNote.title}"`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="note-title-input" className="sr-only">
                  Note title
                </label>
                <input
                  id="note-title-input"
                  type="text"
                  value={activeNote.title}
                  onChange={(e) =>
                    onUpdateNote(activeNote.id, { title: e.target.value })
                  }
                  placeholder="Note title..."
                  className="w-full text-xl font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              <div className="flex-1">
                <label htmlFor="note-content-input" className="sr-only">
                  Note content
                </label>
                <textarea
                  id="note-content-input"
                  value={activeNote.content}
                  onChange={(e) =>
                    onUpdateNote(activeNote.id, { content: e.target.value })
                  }
                  placeholder="Write lecture notes, key formulas, or structured summaries..."
                  rows={14}
                  className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
