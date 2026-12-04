import { FormEvent, useMemo, useState } from 'react';
import { Check, Plus, Search, Trash2 } from 'lucide-react';
import { TodoItem, TodoPriority } from '../types/workspace';
import {
  filterAndSortTodos,
  formatShortDate,
  getTodayISO,
} from '../utils/calculations';

interface TodoViewProps {
  todos: TodoItem[];
  onAddTodo: (input: {
    title: string;
    category: string;
    priority: TodoPriority;
    dueDate: string;
  }) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onClearCompleted: () => void;
}

export function TodoView({
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onClearCompleted,
}: TodoViewProps) {
  const today = getTodayISO();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Coursework');
  const [priority, setPriority] = useState<TodoPriority>(TodoPriority.Medium);
  const [dueDate, setDueDate] = useState(today);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed'>(
    'all'
  );
  const [priorityFilter, setPriorityFilter] = useState<'all' | TodoPriority>(
    'all'
  );
  const [search, setSearch] = useState('');

  const filteredTodos = useMemo(
    () =>
      filterAndSortTodos(todos, {
        status: statusFilter,
        priority: priorityFilter,
        search,
      }),
    [todos, statusFilter, priorityFilter, search]
  );

  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - activeCount;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a task title before adding.');
      return;
    }
    setError('');
    onAddTodo({
      title,
      category: category.trim() || 'General',
      priority,
      dueDate: dueDate || today,
    });
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            To-Do List
          </h1>
          <p className="text-sm text-slate-500">
            <span className="font-mono tabular-nums">{activeCount}</span> open ·{' '}
            <span className="font-mono tabular-nums">{completedCount}</span>{' '}
            completed
          </p>
        </div>
        {completedCount > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Clear completed ({completedCount})
          </button>
        )}
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-4">
            <label
              htmlFor="todo-title"
              className="block text-xs font-medium text-slate-700"
            >
              Task title
            </label>
            <input
              id="todo-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Submit lab report or buy lab notebook"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="todo-category"
              className="block text-xs font-medium text-slate-700"
            >
              Category
            </label>
            <input
              id="todo-category"
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="Coursework"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="todo-priority"
              className="block text-xs font-medium text-slate-700"
            >
              Priority
            </label>
            <select
              id="todo-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TodoPriority)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value={TodoPriority.High}>High</option>
              <option value={TodoPriority.Medium}>Medium</option>
              <option value={TodoPriority.Low}>Low</option>
            </select>
          </div>

          <div className="md:col-span-4 flex flex-col justify-end">
            <label
              htmlFor="todo-due"
              className="block text-xs font-medium text-slate-700"
            >
              Due date
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="todo-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 font-mono focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                Add Task
              </button>
            </div>
          </div>
        </div>
        {error && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-600">
            {error}
          </p>
        )}
      </form>

      {/* Filter & Task List Container */}
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 pb-4 border-b border-slate-100 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter tasks by status"
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              {(['all', 'active', 'completed'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === tab
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <label htmlFor="todo-priority-filter" className="sr-only">
              Filter by priority
            </label>
            <select
              id="todo-priority-filter"
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as 'all' | TodoPriority)
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="all">All priorities</option>
              <option value={TodoPriority.High}>High priority</option>
              <option value={TodoPriority.Medium}>Medium priority</option>
              <option value={TodoPriority.Low}>Low priority</option>
            </select>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <label htmlFor="todo-search" className="sr-only">
              Search tasks
            </label>
            <input
              id="todo-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        {filteredTodos.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              {todos.length === 0
                ? 'Your to-do list is empty.'
                : 'No tasks match the current filter.'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {todos.length === 0
                ? 'Add your first task using the form above.'
                : 'Try switching status tabs or clearing your search query.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100" data-testid="todo-list">
            {filteredTodos.map((todo) => {
              const isOverdue = !todo.completed && todo.dueDate < today;
              return (
                <li
                  key={todo.id}
                  className="flex items-center justify-between gap-4 py-3.5 transition-colors hover:bg-slate-50/60"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleTodo(todo.id)}
                      aria-label={
                        todo.completed
                          ? `Mark "${todo.title}" incomplete`
                          : `Mark "${todo.title}" complete`
                      }
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                        todo.completed
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : 'border-slate-300 bg-white text-transparent hover:border-blue-600'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>

                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          todo.completed
                            ? 'text-slate-400 line-through'
                            : 'text-slate-900'
                        }`}
                      >
                        {todo.title}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        <span>{todo.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span
                          className={
                            todo.priority === TodoPriority.High
                              ? 'font-medium text-red-600'
                              : todo.priority === TodoPriority.Medium
                                ? 'font-medium text-amber-700'
                                : 'text-slate-500'
                          }
                        >
                          {todo.priority === TodoPriority.High
                            ? 'High priority'
                            : todo.priority === TodoPriority.Medium
                              ? 'Medium priority'
                              : 'Low priority'}
                        </span>
                        <span aria-hidden="true"> · </span>
                        <span
                          className={`font-mono tabular-nums ${
                            isOverdue ? 'font-medium text-red-600' : ''
                          }`}
                        >
                          {isOverdue
                            ? `Overdue (${formatShortDate(todo.dueDate, today)})`
                            : `Due ${formatShortDate(todo.dueDate, today)}`}
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteTodo(todo.id)}
                    aria-label={`Delete task "${todo.title}"`}
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-red-600 shrink-0"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
