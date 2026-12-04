import { ArrowRight, Check } from 'lucide-react';
import {
  TodoPriority,
  WorkspaceModule,
  WorkspaceState,
} from '../types/workspace';
import {
  calculateAttendanceStats,
  calculateExpenseSummary,
  calculateHabitWeeklyStats,
  calculateStudyProgress,
  formatCurrency,
  formatShortDate,
  getTodayISO,
  summarizeAttendancePortfolio,
} from '../utils/calculations';

interface OverviewViewProps {
  state: WorkspaceState;
  onNavigate: (module: WorkspaceModule) => void;
  onToggleTodo: (id: string) => void;
  onToggleHabitToday: (habitId: string, dateISO: string) => void;
  onToggleStudySession: (id: string) => void;
  onMarkAttendance: (courseId: string, status: 'present' | 'absent') => void;
}

export function OverviewView({
  state,
  onNavigate,
  onToggleTodo,
  onToggleHabitToday,
  onToggleStudySession,
  onMarkAttendance,
}: OverviewViewProps) {
  const today = getTodayISO();
  const activeTodos = state.todos.filter((t) => !t.completed);
  const dueTodayCount = activeTodos.filter((t) => t.dueDate <= today).length;
  const expenseSummary = calculateExpenseSummary(
    state.transactions,
    state.monthlyBudget
  );
  const studyProgress = calculateStudyProgress(state.studySessions);
  const habitsCompletedToday = state.habits.filter((h) =>
    h.completedDates.includes(today)
  ).length;
  const attendanceSummary = summarizeAttendancePortfolio(state.courses);
  const pinnedNotes = state.notes.filter((n) => n.pinned).slice(0, 2);
  const displayNotes =
    pinnedNotes.length > 0 ? pinnedNotes : state.notes.slice(0, 2);

  return (
    <div className="space-y-6">
      <section aria-labelledby="overview-heading">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1
              id="overview-heading"
              className="text-2xl font-semibold tracking-tight text-slate-900"
            >
              Daily Workspace Overview
            </h1>
            <p className="text-sm text-slate-500">
              All six personal and study trackers synced in one place for{' '}
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
              .
            </p>
          </div>
        </div>

        {/* 6-metric overview strip in a single flat grid */}
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <button
            type="button"
            onClick={() => onNavigate(WorkspaceModule.Todos)}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                To-Do List
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-700" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {activeTodos.length}
              </span>
              <span className="text-sm text-slate-500">open tasks</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {dueTodayCount} due today ·{' '}
              {state.todos.filter((t) => t.completed).length} completed
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(WorkspaceModule.Expenses)}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Expense Tracker
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-700" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {formatCurrency(expenseSummary.totalExpense)}
              </span>
              <span className="text-sm text-slate-500">spent</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              <span
                className={
                  expenseSummary.remainingBudget < 0
                    ? 'font-medium text-red-600'
                    : 'text-slate-600'
                }
              >
                {formatCurrency(expenseSummary.remainingBudget)} remaining
              </span>{' '}
              · {expenseSummary.budgetUsedPercent}% of budget
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(WorkspaceModule.Study)}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Study Planner
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-700" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {(studyProgress.totalCompletedMinutes / 60).toFixed(1)}h
              </span>
              <span className="text-sm text-slate-500">
                of {(studyProgress.totalPlannedMinutes / 60).toFixed(1)}h planned
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {studyProgress.completionRate}% session completion ·{' '}
              {studyProgress.bySubject.length} subjects
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(WorkspaceModule.Habits)}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Habit Tracker
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-700" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {habitsCompletedToday}/{state.habits.length}
              </span>
              <span className="text-sm text-slate-500">checked today</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {state.habits.length > 0
                ? `${Math.round((habitsCompletedToday / state.habits.length) * 100)}% daily progress`
                : 'No habits configured'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(WorkspaceModule.Attendance)}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Attendance Tracker
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-700" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {attendanceSummary.overallPercent.toFixed(1)}%
              </span>
              <span className="text-sm text-slate-500">overall</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {attendanceSummary.atRiskCount > 0 ? (
                <span className="font-medium text-red-600">
                  {attendanceSummary.atRiskCount} course below target
                </span>
              ) : (
                <span className="font-medium text-emerald-700">
                  All courses on track
                </span>
              )}{' '}
              · {state.courses.length} courses
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(WorkspaceModule.Notes)}
            className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Notes Application
              </span>
              <ArrowRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-700" />
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                {state.notes.length}
              </span>
              <span className="text-sm text-slate-500">saved notes</span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              {state.notes.filter((n) => n.pinned).length} pinned ·{' '}
              {new Set(state.notes.map((n) => n.folder)).size} folders
            </p>
          </button>
        </div>
      </section>

      {/* Interactive Workbench Rows */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Priority Tasks */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Priority To-Dos
              </h2>
              <p className="text-xs text-slate-500">
                Check off tasks directly or open full list
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(WorkspaceModule.Todos)}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              Open To-Do List
            </button>
          </div>

          {activeTodos.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500">
                All tasks are complete.
              </p>
              <button
                type="button"
                onClick={() => onNavigate(WorkspaceModule.Todos)}
                className="mt-3 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200"
              >
                Add a task
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {activeTodos.slice(0, 4).map((todo) => (
                <li
                  key={todo.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleTodo(todo.id)}
                      aria-label={`Mark "${todo.title}" as complete`}
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-slate-300 bg-white text-transparent transition-colors hover:border-blue-600 focus-visible:outline-2 focus-visible:outline-blue-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </button>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {todo.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {todo.category} ·{' '}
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
                        </span>{' '}
                        · {formatShortDate(todo.dueDate, today)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Daily Habits & Attendance Pulse */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Today&apos;s Habits
              </h2>
              <p className="text-xs text-slate-500">
                Quick check-in for {formatShortDate(today, today)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(WorkspaceModule.Habits)}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              Open Habit Matrix
            </button>
          </div>

          {state.habits.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500">No habits tracked yet.</p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {state.habits.map((habit) => {
                const doneToday = habit.completedDates.includes(today);
                const stats = calculateHabitWeeklyStats(habit, today);
                return (
                  <li
                    key={habit.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-900">
                        {habit.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {habit.cue} ·{' '}
                        <span className="font-mono tabular-nums">
                          {stats.streak}d streak
                        </span>{' '}
                        ·{' '}
                        <span className="font-mono tabular-nums">
                          {stats.completedLast7}/{stats.targetPerWeek}
                        </span>{' '}
                        this week
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleHabitToday(habit.id, today)}
                      aria-label={
                        doneToday
                          ? `Undo "${habit.name}" for today`
                          : `Complete "${habit.name}" for today`
                      }
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        doneToday
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {doneToday ? 'Done today' : 'Check in'}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Study Sessions & Attendance */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Upcoming Study Blocks
              </h2>
              <p className="text-xs text-slate-500">
                Planned deep-work sessions
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(WorkspaceModule.Study)}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              Open Study Planner
            </button>
          </div>

          {state.studySessions.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500">
                No study sessions scheduled.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {state.studySessions.slice(0, 4).map((session) => (
                <li
                  key={session.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => onToggleStudySession(session.id)}
                      aria-label={`Toggle study session "${session.topic}"`}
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
                        className={`truncate text-sm font-medium ${
                          session.completed
                            ? 'text-slate-400 line-through'
                            : 'text-slate-900'
                        }`}
                      >
                        {session.topic}
                      </p>
                      <p className="text-xs text-slate-500">
                        {session.subject} ·{' '}
                        <span className="font-mono tabular-nums">
                          {session.durationMinutes} min
                        </span>{' '}
                        · {formatShortDate(session.date, today)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Attendance Watch & Pinned Notes */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Course Attendance &amp; Notes
              </h2>
              <p className="text-xs text-slate-500">
                Live class standing and pinned references
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(WorkspaceModule.Attendance)}
              className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              Open Attendance
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {state.courses.slice(0, 3).map((course) => {
              const stats = calculateAttendanceStats(
                course.attended,
                course.total,
                course.targetPercent
              );
              return (
                <div
                  key={course.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {course.code} — {course.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      <span className="font-mono tabular-nums">
                        {course.attended}/{course.total}
                      </span>{' '}
                      (
                      <span className="font-mono tabular-nums font-medium text-slate-800">
                        {stats.percentage.toFixed(1)}%
                      </span>
                      ) ·{' '}
                      <span
                        className={
                          stats.status === 'below'
                            ? 'font-medium text-red-600'
                            : stats.status === 'borderline'
                              ? 'font-medium text-amber-700'
                              : 'font-medium text-emerald-700'
                        }
                      >
                        {stats.statusLabel}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onMarkAttendance(course.id, 'present')}
                      aria-label={`Mark Present for ${course.code}`}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      + Present
                    </button>
                    <button
                      type="button"
                      onClick={() => onMarkAttendance(course.id, 'absent')}
                      aria-label={`Mark Absent for ${course.code}`}
                      className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      + Absent
                    </button>
                  </div>
                </div>
              );
            })}

            {displayNotes.length > 0 && (
              <div className="pt-4 mt-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-slate-500">
                    Pinned Notes
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate(WorkspaceModule.Notes)}
                    className="text-xs font-medium text-blue-700 hover:text-blue-800"
                  >
                    View all notes
                  </button>
                </div>
                <div className="space-y-2">
                  {displayNotes.map((note) => (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => onNavigate(WorkspaceModule.Notes)}
                      className="block w-full text-left py-1.5 hover:text-blue-700 transition-colors"
                    >
                      <p className="truncate text-sm font-medium text-slate-900">
                        {note.title}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {note.folder} · {note.content.replace(/\s+/g, ' ')}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
