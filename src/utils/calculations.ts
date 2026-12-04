import {
  AttendanceCourse,
  ExpenseTransaction,
  HabitItem,
  StudySession,
  TodoItem,
  TodoPriority,
  TransactionType,
} from '../types/workspace';

export function formatLocalDateISO(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayISO(): string {
  return formatLocalDateISO(new Date());
}

export function addDaysISO(baseISO: string, deltaDays: number): string {
  const [y, m, d] = baseISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + deltaDays);
  return formatLocalDateISO(date);
}

export function getRecentDaysISO(referenceISO: string, count: number): string[] {
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    days.push(addDaysISO(referenceISO, -i));
  }
  return days;
}

export function formatShortDate(isoDate: string, referenceISO?: string): string {
  if (!isoDate) return '';
  if (referenceISO && isoDate === referenceISO) return 'Today';
  if (referenceISO && isoDate === addDaysISO(referenceISO, 1)) return 'Tomorrow';
  if (referenceISO && isoDate === addDaysISO(referenceISO, -1)) return 'Yesterday';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export interface TodoFilterOptions {
  status: 'all' | 'active' | 'completed';
  priority: 'all' | TodoPriority;
  search: string;
}

const PRIORITY_WEIGHT: Record<TodoPriority, number> = {
  [TodoPriority.High]: 0,
  [TodoPriority.Medium]: 1,
  [TodoPriority.Low]: 2,
};

export function filterAndSortTodos(
  todos: TodoItem[],
  options: TodoFilterOptions
): TodoItem[] {
  const query = options.search.trim().toLowerCase();
  return todos
    .filter((item) => {
      if (options.status === 'active' && item.completed) return false;
      if (options.status === 'completed' && !item.completed) return false;
      if (options.priority !== 'all' && item.priority !== options.priority) return false;
      if (
        query &&
        !item.title.toLowerCase().includes(query) &&
        !item.category.toLowerCase().includes(query)
      ) {
        return false;
      }
      return true;
    })
    .slice()
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const weightDiff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
      if (weightDiff !== 0) return weightDiff;
      return a.dueDate.localeCompare(b.dueDate);
    });
}

export interface CategorySpend {
  category: string;
  amount: number;
  percentOfExpense: number;
}

export interface ExpenseSummary {
  totalExpense: number;
  totalIncome: number;
  netCashflow: number;
  remainingBudget: number;
  budgetUsedPercent: number;
  byCategory: CategorySpend[];
}

export function calculateExpenseSummary(
  transactions: ExpenseTransaction[],
  monthlyBudget: number
): ExpenseSummary {
  let totalExpense = 0;
  let totalIncome = 0;
  const categoryTotals = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type === TransactionType.Expense) {
      totalExpense += tx.amount;
      categoryTotals.set(
        tx.category,
        (categoryTotals.get(tx.category) ?? 0) + tx.amount
      );
    } else {
      totalIncome += tx.amount;
    }
  }

  const remainingBudget = monthlyBudget - totalExpense;
  const budgetUsedPercent =
    monthlyBudget > 0 ? Math.min(999, Math.round((totalExpense / monthlyBudget) * 100)) : 0;

  const byCategory: CategorySpend[] = Array.from(categoryTotals.entries())
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount * 100) / 100,
      percentOfExpense:
        totalExpense > 0 ? Math.round((amount / totalExpense) * 100) : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    totalExpense: Math.round(totalExpense * 100) / 100,
    totalIncome: Math.round(totalIncome * 100) / 100,
    netCashflow: Math.round((totalIncome - totalExpense) * 100) / 100,
    remainingBudget: Math.round(remainingBudget * 100) / 100,
    budgetUsedPercent,
    byCategory,
  };
}

export interface StudySubjectProgress {
  subject: string;
  plannedMinutes: number;
  completedMinutes: number;
  sessionCount: number;
  completedCount: number;
}

export interface StudyProgressSummary {
  totalPlannedMinutes: number;
  totalCompletedMinutes: number;
  completionRate: number;
  bySubject: StudySubjectProgress[];
}

export function calculateStudyProgress(
  sessions: StudySession[]
): StudyProgressSummary {
  let totalPlannedMinutes = 0;
  let totalCompletedMinutes = 0;
  const subjectMap = new Map<string, StudySubjectProgress>();

  for (const session of sessions) {
    totalPlannedMinutes += session.durationMinutes;
    if (session.completed) {
      totalCompletedMinutes += session.durationMinutes;
    }
    const existing = subjectMap.get(session.subject) ?? {
      subject: session.subject,
      plannedMinutes: 0,
      completedMinutes: 0,
      sessionCount: 0,
      completedCount: 0,
    };
    existing.plannedMinutes += session.durationMinutes;
    existing.sessionCount += 1;
    if (session.completed) {
      existing.completedMinutes += session.durationMinutes;
      existing.completedCount += 1;
    }
    subjectMap.set(session.subject, existing);
  }

  const bySubject = Array.from(subjectMap.values()).sort(
    (a, b) => b.plannedMinutes - a.plannedMinutes
  );

  const completionRate =
    totalPlannedMinutes > 0
      ? Math.round((totalCompletedMinutes / totalPlannedMinutes) * 100)
      : 0;

  return {
    totalPlannedMinutes,
    totalCompletedMinutes,
    completionRate,
    bySubject,
  };
}

export function calculateHabitStreak(
  completedDates: string[],
  referenceISO: string
): number {
  const dateSet = new Set(completedDates);
  // Allow streak to be active if completed today OR yesterday
  let cursor = dateSet.has(referenceISO)
    ? referenceISO
    : addDaysISO(referenceISO, -1);

  if (!dateSet.has(cursor)) {
    return 0;
  }

  let streak = 0;
  while (dateSet.has(cursor)) {
    streak += 1;
    cursor = addDaysISO(cursor, -1);
  }
  return streak;
}

export function calculateHabitWeeklyStats(
  habit: HabitItem,
  referenceISO: string
): {
  completedLast7: number;
  targetPerWeek: number;
  adherencePercent: number;
  streak: number;
} {
  const last7 = new Set(getRecentDaysISO(referenceISO, 7));
  let completedLast7 = 0;
  for (const date of habit.completedDates) {
    if (last7.has(date)) completedLast7 += 1;
  }
  const target = Math.max(1, habit.targetPerWeek);
  const adherencePercent = Math.min(
    100,
    Math.round((completedLast7 / target) * 100)
  );
  return {
    completedLast7,
    targetPerWeek: target,
    adherencePercent,
    streak: calculateHabitStreak(habit.completedDates, referenceISO),
  };
}

export type AttendanceStatus = 'safe' | 'borderline' | 'below';

export interface AttendanceStats {
  percentage: number;
  status: AttendanceStatus;
  statusLabel: string;
  canSkip: number;
  mustAttend: number;
  guidanceText: string;
}

export function calculateAttendanceStats(
  attended: number,
  total: number,
  targetPercent: number
): AttendanceStats {
  const safeTarget = Math.min(100, Math.max(1, targetPercent));
  if (total <= 0) {
    return {
      percentage: 100,
      status: 'safe',
      statusLabel: 'No sessions yet',
      canSkip: 0,
      mustAttend: 0,
      guidanceText: 'Log your first class session to start tracking.',
    };
  }

  const ratio = attended / total;
  const percentage = Math.round(ratio * 1000) / 10;
  const targetRatio = safeTarget / 100;

  if (percentage < safeTarget) {
    // Solve (attended + x) / (total + x) >= targetRatio
    // attended + x >= targetRatio * total + targetRatio * x
    // x * (1 - targetRatio) >= targetRatio * total - attended
    let mustAttend = 0;
    if (safeTarget >= 100) {
      mustAttend = attended < total ? Infinity : 0;
    } else {
      mustAttend = Math.max(
        1,
        Math.ceil((targetRatio * total - attended) / (1 - targetRatio))
      );
    }
    return {
      percentage,
      status: 'below',
      statusLabel: `Below ${safeTarget}%`,
      canSkip: 0,
      mustAttend: Number.isFinite(mustAttend) ? mustAttend : 0,
      guidanceText: Number.isFinite(mustAttend)
        ? `Attend next ${mustAttend} consecutive ${mustAttend === 1 ? 'class' : 'classes'} to reach ${safeTarget}%.`
        : `Target is 100% — no absences permitted.`,
    };
  }

  // Solve attended / (total + x) >= targetRatio -> x <= attended / targetRatio - total
  const canSkip = Math.max(0, Math.floor(attended / targetRatio - total));
  const isBorderline = canSkip === 0 || percentage - safeTarget < 3;

  return {
    percentage,
    status: isBorderline ? 'borderline' : 'safe',
    statusLabel: isBorderline ? 'On threshold' : 'On track',
    canSkip,
    mustAttend: 0,
    guidanceText:
      canSkip > 0
        ? `Safe buffer: can miss ${canSkip} ${canSkip === 1 ? 'class' : 'classes'} and stay at or above ${safeTarget}%.`
        : `Right at threshold — attend the next class to keep ${safeTarget}%.`,
  };
}

export function summarizeAttendancePortfolio(courses: AttendanceCourse[]): {
  overallPercent: number;
  atRiskCount: number;
} {
  if (courses.length === 0) return { overallPercent: 0, atRiskCount: 0 };
  let attendedSum = 0;
  let totalSum = 0;
  let atRiskCount = 0;

  for (const c of courses) {
    attendedSum += c.attended;
    totalSum += c.total;
    const stats = calculateAttendanceStats(c.attended, c.total, c.targetPercent);
    if (stats.status === 'below') atRiskCount += 1;
  }

  const overallPercent =
    totalSum > 0 ? Math.round((attendedSum / totalSum) * 1000) / 10 : 100;

  return { overallPercent, atRiskCount };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}
