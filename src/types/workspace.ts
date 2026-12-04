export enum WorkspaceModule {
  Overview = 'overview',
  Todos = 'todos',
  Expenses = 'expenses',
  Notes = 'notes',
  Study = 'study',
  Habits = 'habits',
  Attendance = 'attendance',
}

export enum TodoPriority {
  High = 'high',
  Medium = 'medium',
  Low = 'low',
}

export interface TodoItem {
  id: string;
  title: string;
  category: string;
  priority: TodoPriority;
  dueDate: string; // YYYY-MM-DD
  completed: boolean;
  createdAt: string;
}

export enum TransactionType {
  Expense = 'expense',
  Income = 'income',
}

export interface ExpenseTransaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string; // YYYY-MM-DD
  note?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  folder: string;
  content: string;
  pinned: boolean;
  updatedAt: string; // ISO string
}

export interface StudySession {
  id: string;
  subject: string;
  topic: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  completed: boolean;
}

export interface HabitItem {
  id: string;
  name: string;
  cue: string;
  targetPerWeek: number;
  completedDates: string[]; // YYYY-MM-DD[]
}

export interface AttendanceCourse {
  id: string;
  code: string;
  name: string;
  attended: number;
  total: number;
  targetPercent: number;
  lastUpdated: string; // YYYY-MM-DD
}

export interface WorkspaceState {
  todos: TodoItem[];
  monthlyBudget: number;
  transactions: ExpenseTransaction[];
  notes: NoteItem[];
  studySessions: StudySession[];
  habits: HabitItem[];
  courses: AttendanceCourse[];
}
