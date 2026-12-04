import { FormEvent, useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { HabitItem } from '../types/workspace';
import {
  calculateHabitWeeklyStats,
  getRecentDaysISO,
  getTodayISO,
} from '../utils/calculations';

interface HabitViewProps {
  habits: HabitItem[];
  onAddHabit: (input: {
    name: string;
    cue: string;
    targetPerWeek: number;
  }) => void;
  onToggleHabitDate: (habitId: string, dateISO: string) => void;
  onDeleteHabit: (id: string) => void;
}

export function HabitView({
  habits,
  onAddHabit,
  onToggleHabitDate,
  onDeleteHabit,
}: HabitViewProps) {
  const today = getTodayISO();
  const recentDays = useMemo(() => getRecentDaysISO(today, 7), [today]);

  const [name, setName] = useState('');
  const [cue, setCue] = useState('');
  const [targetStr, setTargetStr] = useState('5');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const target = Number.parseInt(targetStr, 10);
    if (!name.trim()) {
      setError('Enter a habit name.');
      return;
    }
    if (!Number.isFinite(target) || target < 1 || target > 7) {
      setError('Weekly target must be between 1 and 7 days.');
      return;
    }
    setError('');
    onAddHabit({
      name,
      cue: cue.trim() || 'Daily',
      targetPerWeek: target,
    });
    setName('');
    setCue('');
  };

  const completedToday = habits.filter((h) =>
    h.completedDates.includes(today)
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Habit Tracker
        </h1>
        <p className="text-sm text-slate-500">
          <span className="font-mono tabular-nums">
            {completedToday}/{habits.length}
          </span>{' '}
          checked today · 7-day rolling consistency grid
        </p>
      </div>

      {/* Add Habit Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label
              htmlFor="habit-name"
              className="block text-xs font-medium text-slate-700"
            >
              Habit
            </label>
            <input
              id="habit-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Read 20 pages before sleep"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="habit-cue"
              className="block text-xs font-medium text-slate-700"
            >
              Time / Cue
            </label>
            <input
              id="habit-cue"
              type="text"
              value={cue}
              onChange={(e) => setCue(e.target.value)}
              placeholder="e.g., After breakfast"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex flex-col justify-end">
            <label
              htmlFor="habit-target"
              className="block text-xs font-medium text-slate-700"
            >
              Days / week
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="habit-target"
                type="number"
                min="1"
                max="7"
                value={targetStr}
                onChange={(e) => {
                  setTargetStr(e.target.value);
                  if (error) setError('');
                }}
                className="w-20 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                Add Habit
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

      {/* 7-Day Check-In Matrix */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        {habits.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              No habits tracked yet.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Add a daily or weekly habit above to start building a streak.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-4 font-medium">Habit</th>
                  {recentDays.map((dayISO) => {
                    const [y, m, d] = dayISO.split('-').map(Number);
                    const dt = new Date(y, m - 1, d);
                    const weekday = dt.toLocaleDateString('en-US', {
                      weekday: 'short',
                    });
                    const isToday = dayISO === today;
                    return (
                      <th
                        key={dayISO}
                        className={`px-2 py-2.5 text-center font-medium ${
                          isToday ? 'text-blue-700' : ''
                        }`}
                      >
                        <div>{weekday}</div>
                        <div className="font-mono text-[11px] tabular-nums">
                          {d}
                        </div>
                      </th>
                    );
                  })}
                  <th className="px-3 py-2.5 text-right font-medium">Streak</th>
                  <th className="px-3 py-2.5 text-right font-medium">7d Goal</th>
                  <th className="py-2.5 pl-2 text-right font-medium">
                    <span className="sr-only">Delete</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {habits.map((habit) => {
                  const stats = calculateHabitWeeklyStats(habit, today);
                  return (
                    <tr key={habit.id} className="hover:bg-slate-50/60">
                      <td className="py-3.5 pr-4 min-w-[200px]">
                        <p className="text-sm font-medium text-slate-900">
                          {habit.name}
                        </p>
                        <p className="text-xs text-slate-500">{habit.cue}</p>
                      </td>

                      {recentDays.map((dayISO) => {
                        const checked = habit.completedDates.includes(dayISO);
                        return (
                          <td key={dayISO} className="px-2 py-3.5 text-center">
                            <button
                              type="button"
                              onClick={() => onToggleHabitDate(habit.id, dayISO)}
                              aria-label={`${
                                checked ? 'Uncheck' : 'Check'
                              } "${habit.name}" for ${dayISO}`}
                              aria-pressed={checked}
                              className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                                checked
                                  ? 'border-blue-700 bg-blue-700 text-white'
                                  : 'border-slate-200 bg-white text-transparent hover:border-slate-400'
                              }`}
                            >
                              <Check className="h-4 w-4" />
                            </button>
                          </td>
                        );
                      })}

                      <td className="px-3 py-3.5 text-right font-mono text-sm font-medium text-slate-900 tabular-nums whitespace-nowrap">
                        {stats.streak}d
                      </td>
                      <td className="px-3 py-3.5 text-right font-mono text-xs text-slate-600 tabular-nums whitespace-nowrap">
                        {stats.completedLast7}/{stats.targetPerWeek} (
                        {stats.adherencePercent}%)
                      </td>
                      <td className="py-3.5 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteHabit(habit.id)}
                          aria-label={`Delete habit "${habit.name}"`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
