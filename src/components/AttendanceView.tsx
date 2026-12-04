import { FormEvent, useMemo, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { AttendanceCourse } from '../types/workspace';
import {
  calculateAttendanceStats,
  formatShortDate,
  getTodayISO,
  summarizeAttendancePortfolio,
} from '../utils/calculations';

interface AttendanceViewProps {
  courses: AttendanceCourse[];
  onAddCourse: (input: {
    code: string;
    name: string;
    attended: number;
    total: number;
    targetPercent: number;
  }) => void;
  onMarkAttendance: (courseId: string, status: 'present' | 'absent') => void;
  onAdjustCounts: (courseId: string, attended: number, total: number) => void;
  onDeleteCourse: (id: string) => void;
}

export function AttendanceView({
  courses,
  onAddCourse,
  onMarkAttendance,
  onAdjustCounts,
  onDeleteCourse,
}: AttendanceViewProps) {
  const today = getTodayISO();
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [attendedStr, setAttendedStr] = useState('0');
  const [totalStr, setTotalStr] = useState('0');
  const [targetStr, setTargetStr] = useState('75');
  const [error, setError] = useState('');

  const summary = useMemo(
    () => summarizeAttendancePortfolio(courses),
    [courses]
  );

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const attended = Number.parseInt(attendedStr, 10);
    const total = Number.parseInt(totalStr, 10);
    const target = Number.parseInt(targetStr, 10);

    if (!code.trim() || !name.trim()) {
      setError('Enter both a course code and course name.');
      return;
    }
    if (
      !Number.isFinite(attended) ||
      !Number.isFinite(total) ||
      attended < 0 ||
      total < 0
    ) {
      setError('Session counts must be 0 or greater.');
      return;
    }
    if (attended > total) {
      setError('Attended classes cannot exceed total classes.');
      return;
    }
    if (!Number.isFinite(target) || target < 1 || target > 100) {
      setError('Target percentage must be between 1 and 100.');
      return;
    }

    setError('');
    onAddCourse({
      code,
      name,
      attended,
      total,
      targetPercent: target,
    });
    setCode('');
    setName('');
    setAttendedStr('0');
    setTotalStr('0');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Attendance Tracker
          </h1>
          <p className="text-sm text-slate-500">
            Overall average{' '}
            <span className="font-mono font-medium text-slate-800 tabular-nums">
              {summary.overallPercent.toFixed(1)}%
            </span>{' '}
            ·{' '}
            {summary.atRiskCount > 0 ? (
              <span className="font-medium text-red-600">
                {summary.atRiskCount} course below target
              </span>
            ) : (
              <span className="font-medium text-emerald-700">
                All courses meeting target
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Add Course Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-2">
            <label
              htmlFor="course-code"
              className="block text-xs font-medium text-slate-700"
            >
              Course code
            </label>
            <input
              id="course-code"
              type="text"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError('');
              }}
              placeholder="CS 401"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="course-name"
              className="block text-xs font-medium text-slate-700"
            >
              Course name
            </label>
            <input
              id="course-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Distributed Systems"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="course-attended"
              className="block text-xs font-medium text-slate-700"
            >
              Attended
            </label>
            <input
              id="course-attended"
              type="number"
              min="0"
              value={attendedStr}
              onChange={(e) => {
                setAttendedStr(e.target.value);
                if (error) setError('');
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="course-total"
              className="block text-xs font-medium text-slate-700"
            >
              Total held
            </label>
            <input
              id="course-total"
              type="number"
              min="0"
              value={totalStr}
              onChange={(e) => {
                setTotalStr(e.target.value);
                if (error) setError('');
              }}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2 flex flex-col justify-end">
            <label
              htmlFor="course-target"
              className="block text-xs font-medium text-slate-700"
            >
              Target %
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="course-target"
                type="number"
                min="1"
                max="100"
                value={targetStr}
                onChange={(e) => {
                  setTargetStr(e.target.value);
                  if (error) setError('');
                }}
                className="w-16 rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-blue-700 px-3 py-2 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                Add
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

      {/* Course Roster */}
      {courses.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-sm font-medium text-slate-700">
            No courses added yet.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Add your courses above to track attendance margins and recovery
            requirements.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {courses.map((course) => {
            const stats = calculateAttendanceStats(
              course.attended,
              course.total,
              course.targetPercent
            );
            const barColor =
              stats.status === 'below'
                ? 'bg-red-600'
                : stats.status === 'borderline'
                  ? 'bg-amber-600'
                  : 'bg-emerald-600';

            return (
              <article
                key={course.id}
                className="rounded-xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-xs font-mono font-medium text-slate-500">
                      {course.code} · Target {course.targetPercent}% · Updated{' '}
                      {formatShortDate(course.lastUpdated, today)}
                    </p>
                    <h2 className="mt-1 truncate text-base font-semibold text-slate-900">
                      {course.name}
                    </h2>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      data-testid={`attendance-pct-${course.code}`}
                      className="font-mono text-2xl font-semibold text-slate-900 tabular-nums"
                    >
                      {stats.percentage.toFixed(1)}%
                    </p>
                    <p
                      className={`text-xs font-medium ${
                        stats.status === 'below'
                          ? 'text-red-600'
                          : stats.status === 'borderline'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                      }`}
                    >
                      {stats.statusLabel}
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full transition-all ${barColor}`}
                    style={{ width: `${Math.min(100, stats.percentage)}%` }}
                  />
                </div>

                <p className="mt-3 text-xs text-slate-600">
                  {stats.guidanceText}
                </p>

                {/* Controls */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="font-mono tabular-nums font-medium text-slate-900">
                      {course.attended} / {course.total}
                    </span>
                    <span>classes attended</span>
                    <button
                      type="button"
                      onClick={() =>
                        onAdjustCounts(
                          course.id,
                          Math.max(0, course.attended - 1),
                          Math.max(0, course.total - 1)
                        )
                      }
                      disabled={course.total === 0}
                      aria-label={`Undo last session for ${course.code}`}
                      className="rounded border border-slate-200 p-1 text-slate-500 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onMarkAttendance(course.id, 'present')}
                      className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800 whitespace-nowrap"
                    >
                      + Present
                    </button>
                    <button
                      type="button"
                      onClick={() => onMarkAttendance(course.id, 'absent')}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                    >
                      + Absent
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCourse(course.id)}
                      aria-label={`Delete course "${course.name}"`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
