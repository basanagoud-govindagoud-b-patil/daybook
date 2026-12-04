import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Check, Pause, Play, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { StudySession } from '../types/workspace';
import {
  calculateStudyProgress,
  formatShortDate,
  getTodayISO,
} from '../utils/calculations';

interface StudyPlannerViewProps {
  sessions: StudySession[];
  onAddSession: (input: {
    subject: string;
    topic: string;
    date: string;
    durationMinutes: number;
  }) => void;
  onToggleSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
}

export function StudyPlannerView({
  sessions,
  onAddSession,
  onToggleSession,
  onDeleteSession,
}: StudyPlannerViewProps) {
  const today = getTodayISO();
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [date, setDate] = useState(today);
  const [durationStr, setDurationStr] = useState('45');
  const [error, setError] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('all');

  // Interactive Focus Timer
  const [timerMode, setTimerMode] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running]);

  const switchTimerMode = (mode: 'focus' | 'break') => {
    setRunning(false);
    setTimerMode(mode);
    setSecondsLeft(mode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const resetTimer = () => {
    setRunning(false);
    setSecondsLeft(timerMode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const formattedClock = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(
    secondsLeft % 60
  ).padStart(2, '0')}`;

  const progress = useMemo(() => calculateStudyProgress(sessions), [sessions]);

  const subjects = useMemo(
    () => Array.from(new Set(sessions.map((s) => s.subject))).sort(),
    [sessions]
  );

  const filteredSessions = useMemo(() => {
    return sessions
      .filter((s) => subjectFilter === 'all' || s.subject === subjectFilter)
      .slice()
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return a.date.localeCompare(b.date);
      });
  }, [sessions, subjectFilter]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const duration = Number.parseInt(durationStr, 10);
    if (!subject.trim()) {
      setError('Enter a subject name.');
      return;
    }
    if (!topic.trim()) {
      setError('Enter a study topic.');
      return;
    }
    if (!Number.isFinite(duration) || duration < 5) {
      setError('Duration must be at least 5 minutes.');
      return;
    }
    setError('');
    onAddSession({
      subject,
      topic,
      date: date || today,
      durationMinutes: duration,
    });
    setTopic('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Study Planner
        </h1>
        <p className="text-sm text-slate-500">
          Schedule focused study blocks, track subject hours, and run timed
          sessions
        </p>
      </div>

      {/* Top Row: Focus Timer + Subject Hours Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Focus Timer
            </h2>
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => switchTimerMode('focus')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  timerMode === 'focus'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                25m Focus
              </button>
              <button
                type="button"
                onClick={() => switchTimerMode('break')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  timerMode === 'break'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                5m Break
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center py-2">
            <p
              data-testid="study-timer-clock"
              className="font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums"
            >
              {formattedClock}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {secondsLeft === 0
                ? 'Session complete'
                : timerMode === 'focus'
                  ? 'Deep study interval'
                  : 'Short recovery interval'}
            </p>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              {running ? (
                <>
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" />
                  Start
                </>
              )}
            </button>
            <button
              type="button"
              onClick={resetTimer}
              aria-label="Reset study timer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Subject Hours
              </h2>
              <p className="text-xs text-slate-500">
                <span className="font-mono tabular-nums">
                  {(progress.totalCompletedMinutes / 60).toFixed(1)}h
                </span>{' '}
                completed of{' '}
                <span className="font-mono tabular-nums">
                  {(progress.totalPlannedMinutes / 60).toFixed(1)}h
                </span>{' '}
                planned ({progress.completionRate}%)
              </p>
            </div>
          </div>

          {progress.bySubject.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-500">
              Add a study block below to start tracking subject hours.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              {progress.bySubject.map((item) => {
                const pct =
                  item.plannedMinutes > 0
                    ? Math.round(
                        (item.completedMinutes / item.plannedMinutes) * 100
                      )
                    : 0;
                return (
                  <div key={item.subject}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800">
                        {item.subject}
                      </span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        {item.completedMinutes}/{item.plannedMinutes} min ({pct}%)
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full bg-blue-700 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Add Session Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-3">
            <label
              htmlFor="study-subject"
              className="block text-xs font-medium text-slate-700"
            >
              Subject
            </label>
            <input
              id="study-subject"
              type="text"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Organic Chemistry"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="study-topic"
              className="block text-xs font-medium text-slate-700"
            >
              Topic / Goal
            </label>
            <input
              id="study-topic"
              type="text"
              value={topic}
              onChange={(e) => {
                setTopic(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Reaction mechanisms problem set"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="study-duration"
              className="block text-xs font-medium text-slate-700"
            >
              Duration (min)
            </label>
            <input
              id="study-duration"
              type="number"
              min="5"
              step="5"
              value={durationStr}
              onChange={(e) => {
                setDurationStr(e.target.value);
                if (error) setError('');
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-3 flex flex-col justify-end">
            <label
              htmlFor="study-date"
              className="block text-xs font-medium text-slate-700"
            >
              Scheduled date
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="study-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                Schedule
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

      {/* Study Queue */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <h2 className="text-base font-semibold text-slate-900">
            Study Schedule
          </h2>

          <div className="flex items-center gap-2">
            <label htmlFor="study-subject-filter" className="sr-only">
              Filter by subject
            </label>
            <select
              id="study-subject-filter"
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
            >
              <option value="all">All subjects</option>
              {subjects.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-slate-700">
              No study blocks scheduled.
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Schedule a session above to plan your revision.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {filteredSessions.map((session) => (
              <li
                key={session.id}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => onToggleSession(session.id)}
                    aria-label={
                      session.completed
                        ? `Mark "${session.topic}" incomplete`
                        : `Mark "${session.topic}" complete`
                    }
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                      session.completed
                        ? 'border-blue-700 bg-blue-700 text-white'
                        : 'border-slate-300 bg-white text-transparent hover:border-blue-600'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-sm font-medium ${
                        session.completed
                          ? 'text-slate-400 line-through'
                          : 'text-slate-900'
                      }`}
                    >
                      {session.topic}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {session.subject} ·{' '}
                      <span className="font-mono tabular-nums">
                        {session.durationMinutes} min
                      </span>{' '}
                      · {formatShortDate(session.date, today)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteSession(session.id)}
                  aria-label={`Delete study session "${session.topic}"`}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-red-600 shrink-0"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
