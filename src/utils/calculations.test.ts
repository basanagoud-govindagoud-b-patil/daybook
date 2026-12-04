import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAttendanceStats,
  calculateExpenseSummary,
  calculateHabitStreak,
  calculateHabitWeeklyStats,
  calculateStudyProgress,
  filterAndSortTodos,
} from './calculations';
import { TodoPriority, TransactionType } from '../types/workspace';

test('attendance calculation computes recovery classes needed when below target', () => {
  // 13 / 20 = 65%, target 75%. Need (13 + x) / (20 + x) >= 0.75 => x >= (15 - 13) / 0.25 = 8
  const stats = calculateAttendanceStats(13, 20, 75);
  assert.equal(stats.percentage, 65);
  assert.equal(stats.status, 'below');
  assert.equal(stats.mustAttend, 8);
  assert.equal(stats.canSkip, 0);
});

test('attendance calculation computes safe skip buffer when above target', () => {
  // 18 / 20 = 90%, target 75%. Can miss floor(18 / 0.75 - 20) = 24 - 20 = 4 classes
  const stats = calculateAttendanceStats(18, 20, 75);
  assert.equal(stats.percentage, 90);
  assert.equal(stats.status, 'safe');
  assert.equal(stats.canSkip, 4);
  assert.equal(stats.mustAttend, 0);
});

test('attendance calculation handles borderline threshold accurately', () => {
  // 15 / 20 = 75%, target 75%. canSkip = 0 -> borderline
  const stats = calculateAttendanceStats(15, 20, 75);
  assert.equal(stats.percentage, 75);
  assert.equal(stats.status, 'borderline');
  assert.equal(stats.canSkip, 0);
});

test('expense summary totals expenses, income, remaining budget, and category shares', () => {
  const summary = calculateExpenseSummary(
    [
      {
        id: '1',
        title: 'Groceries',
        amount: 120.5,
        type: TransactionType.Expense,
        category: 'Food',
        date: '2026-12-01',
      },
      {
        id: '2',
        title: 'Textbooks',
        amount: 79.5,
        type: TransactionType.Expense,
        category: 'Education',
        date: '2026-12-02',
      },
      {
        id: '3',
        title: 'Tutoring Stipend',
        amount: 350,
        type: TransactionType.Income,
        category: 'Income',
        date: '2026-12-03',
      },
    ],
    500
  );

  assert.equal(summary.totalExpense, 200);
  assert.equal(summary.totalIncome, 350);
  assert.equal(summary.netCashflow, 150);
  assert.equal(summary.remainingBudget, 300);
  assert.equal(summary.budgetUsedPercent, 40);
  assert.equal(summary.byCategory[0].category, 'Food');
  assert.equal(summary.byCategory[0].amount, 120.5);
});

test('habit streak counts consecutive days including today or yesterday', () => {
  const streakToday = calculateHabitStreak(
    ['2026-12-01', '2026-12-02', '2026-12-03'],
    '2026-12-03'
  );
  assert.equal(streakToday, 3);

  const streakYesterday = calculateHabitStreak(
    ['2026-12-01', '2026-12-02'],
    '2026-12-03'
  );
  assert.equal(streakYesterday, 2);

  const brokenStreak = calculateHabitStreak(['2026-11-30'], '2026-12-03');
  assert.equal(brokenStreak, 0);

  const weekly = calculateHabitWeeklyStats(
    {
      id: 'h1',
      name: 'Read',
      cue: 'Night',
      targetPerWeek: 5,
      completedDates: ['2026-11-29', '2026-12-01', '2026-12-02', '2026-12-03'],
    },
    '2026-12-03'
  );
  assert.equal(weekly.completedLast7, 4);
  assert.equal(weekly.adherencePercent, 80);
});

test('study progress aggregates planned and completed minutes per subject', () => {
  const progress = calculateStudyProgress([
    {
      id: 's1',
      subject: 'Algorithms',
      topic: 'Dynamic Programming',
      date: '2026-12-03',
      durationMinutes: 60,
      completed: true,
    },
    {
      id: 's2',
      subject: 'Algorithms',
      topic: 'Graph Traversal',
      date: '2026-12-04',
      durationMinutes: 60,
      completed: false,
    },
    {
      id: 's3',
      subject: 'Linear Algebra',
      topic: 'Eigenvalues',
      date: '2026-12-03',
      durationMinutes: 40,
      completed: true,
    },
  ]);

  assert.equal(progress.totalPlannedMinutes, 160);
  assert.equal(progress.totalCompletedMinutes, 100);
  assert.equal(progress.completionRate, 63);
  assert.equal(progress.bySubject[0].subject, 'Algorithms');
  assert.equal(progress.bySubject[0].completedMinutes, 60);
});

test('todo filtering and sorting prioritizes active high-priority items first', () => {
  const result = filterAndSortTodos(
    [
      {
        id: 't1',
        title: 'Completed task',
        category: 'Study',
        priority: TodoPriority.High,
        dueDate: '2026-12-01',
        completed: true,
        createdAt: '2026-12-01T00:00:00Z',
      },
      {
        id: 't2',
        title: 'Low priority',
        category: 'Personal',
        priority: TodoPriority.Low,
        dueDate: '2026-12-02',
        completed: false,
        createdAt: '2026-12-01T00:00:00Z',
      },
      {
        id: 't3',
        title: 'High priority lab',
        category: 'Study',
        priority: TodoPriority.High,
        dueDate: '2026-12-03',
        completed: false,
        createdAt: '2026-12-01T00:00:00Z',
      },
    ],
    { status: 'active', priority: 'all', search: '' }
  );

  assert.equal(result.length, 2);
  assert.equal(result[0].id, 't3');
  assert.equal(result[1].id, 't2');
});
