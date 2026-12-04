import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { TodoPriority, TransactionType } from '../types/workspace';
import { getTodayISO } from '../utils/calculations';

interface QuickAddModalProps {
  open: boolean;
  onClose: () => void;
  onAddTodo: (input: {
    title: string;
    category: string;
    priority: TodoPriority;
    dueDate: string;
  }) => void;
  onAddTransaction: (input: {
    title: string;
    amount: number;
    type: TransactionType;
    category: string;
    date: string;
  }) => void;
  onAddNote: (input: {
    title: string;
    folder: string;
    content: string;
    pinned?: boolean;
  }) => string;
}

export function QuickAddModal({
  open,
  onClose,
  onAddTodo,
  onAddTransaction,
  onAddNote,
}: QuickAddModalProps) {
  const today = getTodayISO();
  const [kind, setKind] = useState<'todo' | 'expense' | 'note'>('todo');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Coursework');
  const [priority, setPriority] = useState<TodoPriority>(TodoPriority.Medium);
  const [noteBody, setNoteBody] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a title.');
      return;
    }

    if (kind === 'todo') {
      onAddTodo({
        title,
        category: category.trim() || 'General',
        priority,
        dueDate: today,
      });
    } else if (kind === 'expense') {
      const parsed = Number.parseFloat(amount);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        setError('Enter an amount greater than 0.');
        return;
      }
      onAddTransaction({
        title,
        amount: parsed,
        type: TransactionType.Expense,
        category: category.trim() || 'Other',
        date: today,
      });
    } else {
      onAddNote({
        title,
        folder: category.trim() || 'General',
        content: noteBody,
        pinned: false,
      });
    }

    setTitle('');
    setAmount('');
    setNoteBody('');
    setError('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-add-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <h2
            id="quick-add-heading"
            className="text-base font-semibold text-slate-900"
          >
            Quick Capture
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quick capture dialog"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {(['todo', 'expense', 'note'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setKind(tab);
                setError('');
                if (tab === 'expense') setCategory('Education');
                if (tab === 'todo') setCategory('Coursework');
                if (tab === 'note') setCategory('Lectures');
              }}
              className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                kind === tab
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab === 'todo' ? 'To-Do' : tab === 'expense' ? 'Expense' : 'Note'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
          <div>
            <label
              htmlFor="quick-title"
              className="block text-xs font-medium text-slate-700"
            >
              {kind === 'expense' ? 'Expense description' : 'Title'}
            </label>
            <input
              id="quick-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder={
                kind === 'todo'
                  ? 'Finish reading assignment'
                  : kind === 'expense'
                    ? 'Campus lunch'
                    : 'Lecture takeaways'
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          {kind === 'expense' && (
            <div>
              <label
                htmlFor="quick-amount"
                className="block text-xs font-medium text-slate-700"
              >
                Amount (USD)
              </label>
              <input
                id="quick-amount"
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (error) setError('');
                }}
                placeholder="14.50"
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="quick-category"
                className="block text-xs font-medium text-slate-700"
              >
                {kind === 'note' ? 'Folder' : 'Category'}
              </label>
              <input
                id="quick-category"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            {kind === 'todo' && (
              <div>
                <label
                  htmlFor="quick-priority"
                  className="block text-xs font-medium text-slate-700"
                >
                  Priority
                </label>
                <select
                  id="quick-priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TodoPriority)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value={TodoPriority.High}>High</option>
                  <option value={TodoPriority.Medium}>Medium</option>
                  <option value={TodoPriority.Low}>Low</option>
                </select>
              </div>
            )}
          </div>

          {kind === 'note' && (
            <div>
              <label
                htmlFor="quick-note-body"
                className="block text-xs font-medium text-slate-700"
              >
                Content
              </label>
              <textarea
                id="quick-note-body"
                rows={4}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Write note text..."
                className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          )}

          {error && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              Save Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
