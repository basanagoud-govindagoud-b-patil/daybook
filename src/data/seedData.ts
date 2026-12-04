import {
  TodoPriority,
  TransactionType,
  WorkspaceState,
} from '../types/workspace';
import { addDaysISO, getTodayISO } from '../utils/calculations';

export function createSeedWorkspaceState(): WorkspaceState {
  const today = getTodayISO();
  const yesterday = addDaysISO(today, -1);
  const twoDaysAgo = addDaysISO(today, -2);
  const threeDaysAgo = addDaysISO(today, -3);
  const fourDaysAgo = addDaysISO(today, -4);
  const tomorrow = addDaysISO(today, 1);

  return {
    todos: [
      {
        id: 'todo-1',
        title: 'Submit CS 302 Systems Lab report',
        category: 'Coursework',
        priority: TodoPriority.High,
        dueDate: today,
        completed: false,
        createdAt: `${yesterday}T09:00:00Z`,
      },
      {
        id: 'todo-2',
        title: 'Review Linear Algebra Chapter 5 proofs',
        category: 'Exam Prep',
        priority: TodoPriority.High,
        dueDate: tomorrow,
        completed: false,
        createdAt: `${yesterday}T11:30:00Z`,
      },
      {
        id: 'todo-3',
        title: 'Refill campus transit pass',
        category: 'Errands',
        priority: TodoPriority.Medium,
        dueDate: today,
        completed: false,
        createdAt: `${twoDaysAgo}T14:00:00Z`,
      },
      {
        id: 'todo-4',
        title: 'Email research advisor with slide outline',
        category: 'Coursework',
        priority: TodoPriority.Low,
        dueDate: addDaysISO(today, 3),
        completed: true,
        createdAt: `${threeDaysAgo}T10:15:00Z`,
      },
    ],
    monthlyBudget: 850,
    transactions: [
      {
        id: 'tx-1',
        title: 'Campus Co-op Groceries',
        amount: 64.25,
        type: TransactionType.Expense,
        category: 'Groceries',
        date: today,
        note: 'Weekly meal prep staples',
      },
      {
        id: 'tx-2',
        title: 'Algorithm Design Manual (Used)',
        amount: 48.0,
        type: TransactionType.Expense,
        category: 'Education',
        date: yesterday,
        note: 'Course reference copy',
      },
      {
        id: 'tx-3',
        title: 'Espresso & Toast',
        amount: 7.8,
        type: TransactionType.Expense,
        category: 'Dining',
        date: yesterday,
      },
      {
        id: 'tx-4',
        title: 'Monthly Transit Pass',
        amount: 55.0,
        type: TransactionType.Expense,
        category: 'Transport',
        date: threeDaysAgo,
      },
      {
        id: 'tx-5',
        title: 'Lab TA Biweekly Stipend',
        amount: 420.0,
        type: TransactionType.Income,
        category: 'Income',
        date: fourDaysAgo,
        note: 'Department payroll',
      },
    ],
    notes: [
      {
        id: 'note-1',
        title: 'CS 302 Virtual Memory Summary',
        folder: 'Lectures',
        pinned: true,
        updatedAt: `${today}T08:30:00Z`,
        content:
          'Page tables map virtual page numbers to physical frame numbers.\n\nKey tradeoffs:\n- Multi-level page tables save memory for sparse address spaces.\n- TLB misses cost ~20-100 cycles depending on page walk depth.\n- Copy-on-write fork() avoids copying pages until the first write fault.',
      },
      {
        id: 'note-2',
        title: 'Finals Week Revision Checklist',
        folder: 'Planning',
        pinned: true,
        updatedAt: `${yesterday}T19:45:00Z`,
        content:
          '1. Complete two timed practice exams for Linear Algebra.\n2. Re-derive Dijkstra and Bellman-Ford invariants without notes.\n3. Summarize all lab experiments for Organic Chemistry.',
      },
      {
        id: 'note-3',
        title: 'Weekly Reading Takeaways',
        folder: 'Research',
        pinned: false,
        updatedAt: `${threeDaysAgo}T16:10:00Z`,
        content:
          'Spaced repetition intervals work best when recall prompts test active problem-solving rather than passive recognition. Pair 45-minute deep work blocks with 10-minute handwritten recall summaries.',
      },
    ],
    studySessions: [
      {
        id: 'study-1',
        subject: 'Algorithms',
        topic: 'Dynamic programming & memoization sets',
        date: today,
        durationMinutes: 60,
        completed: true,
      },
      {
        id: 'study-2',
        subject: 'Linear Algebra',
        topic: 'Eigenvalues, diagonalization & SVD',
        date: today,
        durationMinutes: 50,
        completed: false,
      },
      {
        id: 'study-3',
        subject: 'Systems Engineering',
        topic: 'Virtual memory & page replacement',
        date: tomorrow,
        durationMinutes: 75,
        completed: false,
      },
      {
        id: 'study-4',
        subject: 'Algorithms',
        topic: 'Shortest paths & network flow practice',
        date: yesterday,
        durationMinutes: 45,
        completed: true,
      },
    ],
    habits: [
      {
        id: 'habit-1',
        name: 'Morning active recall review',
        cue: 'After first coffee',
        targetPerWeek: 6,
        completedDates: [fourDaysAgo, threeDaysAgo, twoDaysAgo, yesterday, today],
      },
      {
        id: 'habit-2',
        name: '30m strength or run',
        cue: '5:30 PM',
        targetPerWeek: 4,
        completedDates: [threeDaysAgo, yesterday],
      },
      {
        id: 'habit-3',
        name: 'Zero screens after 11 PM',
        cue: 'Before bed',
        targetPerWeek: 7,
        completedDates: [fourDaysAgo, twoDaysAgo, yesterday],
      },
    ],
    courses: [
      {
        id: 'course-1',
        code: 'CS 302',
        name: 'Operating Systems',
        attended: 21,
        total: 24,
        targetPercent: 75,
        lastUpdated: today,
      },
      {
        id: 'course-2',
        code: 'MATH 240',
        name: 'Linear Algebra',
        attended: 17,
        total: 22,
        targetPercent: 75,
        lastUpdated: yesterday,
      },
      {
        id: 'course-3',
        code: 'BIO 118',
        name: 'Cellular Physiology',
        attended: 13,
        total: 19,
        targetPercent: 75,
        lastUpdated: twoDaysAgo,
      },
    ],
  };
}
