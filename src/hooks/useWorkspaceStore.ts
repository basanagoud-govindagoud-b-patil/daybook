import { useCallback, useEffect, useState } from 'react';
import { createSeedWorkspaceState } from '../data/seedData';
import {
  AttendanceCourse,
  ExpenseTransaction,
  HabitItem,
  NoteItem,
  StudySession,
  TodoItem,
  TodoPriority,
  TransactionType,
  WorkspaceState,
} from '../types/workspace';
import { getTodayISO } from '../utils/calculations';

const STORAGE_KEY = 'daybook_workspace_v1';

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function loadInitialState(): WorkspaceState {
  if (typeof window === 'undefined') {
    return createSeedWorkspaceState();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedWorkspaceState();
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    const seed = createSeedWorkspaceState();
    return {
      todos: Array.isArray(parsed.todos) ? parsed.todos : seed.todos,
      monthlyBudget:
        typeof parsed.monthlyBudget === 'number' && parsed.monthlyBudget >= 0
          ? parsed.monthlyBudget
          : seed.monthlyBudget,
      transactions: Array.isArray(parsed.transactions)
        ? parsed.transactions
        : seed.transactions,
      notes: Array.isArray(parsed.notes) ? parsed.notes : seed.notes,
      studySessions: Array.isArray(parsed.studySessions)
        ? parsed.studySessions
        : seed.studySessions,
      habits: Array.isArray(parsed.habits) ? parsed.habits : seed.habits,
      courses: Array.isArray(parsed.courses) ? parsed.courses : seed.courses,
    };
  } catch {
    return createSeedWorkspaceState();
  }
}

export function useWorkspaceStore() {
  const [state, setState] = useState<WorkspaceState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [state]);

  // --- To-Do Actions ---
  const addTodo = useCallback(
    (input: {
      title: string;
      category: string;
      priority: TodoPriority;
      dueDate: string;
    }) => {
      const next: TodoItem = {
        id: createId('todo'),
        title: input.title.trim(),
        category: input.category.trim() || 'General',
        priority: input.priority,
        dueDate: input.dueDate || getTodayISO(),
        completed: false,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, todos: [next, ...prev.todos] }));
    },
    []
  );

  const toggleTodo = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      todos: prev.todos.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      ),
    }));
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      todos: prev.todos.filter((item) => item.id !== id),
    }));
  }, []);

  const clearCompletedTodos = useCallback(() => {
    setState((prev) => ({
      ...prev,
      todos: prev.todos.filter((item) => !item.completed),
    }));
  }, []);

  // --- Expense Actions ---
  const setMonthlyBudget = useCallback((budget: number) => {
    setState((prev) => ({
      ...prev,
      monthlyBudget: Math.max(0, Math.round(budget * 100) / 100),
    }));
  }, []);

  const addTransaction = useCallback(
    (input: {
      title: string;
      amount: number;
      type: TransactionType;
      category: string;
      date: string;
      note?: string;
    }) => {
      const next: ExpenseTransaction = {
        id: createId('tx'),
        title: input.title.trim(),
        amount: Math.round(input.amount * 100) / 100,
        type: input.type,
        category: input.category.trim() || 'Other',
        date: input.date || getTodayISO(),
        note: input.note?.trim() || undefined,
      };
      setState((prev) => ({
        ...prev,
        transactions: [next, ...prev.transactions],
      }));
    },
    []
  );

  const deleteTransaction = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== id),
    }));
  }, []);

  // --- Notes Actions ---
  const addNote = useCallback(
    (input: { title: string; folder: string; content: string; pinned?: boolean }) => {
      const next: NoteItem = {
        id: createId('note'),
        title: input.title.trim(),
        folder: input.folder.trim() || 'General',
        content: input.content,
        pinned: Boolean(input.pinned),
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({ ...prev, notes: [next, ...prev.notes] }));
      return next.id;
    },
    []
  );

  const updateNote = useCallback(
    (
      id: string,
      patch: Partial<Pick<NoteItem, 'title' | 'folder' | 'content' | 'pinned'>>
    ) => {
      setState((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === id
            ? { ...n, ...patch, updatedAt: new Date().toISOString() }
            : n
        ),
      }));
    },
    []
  );

  const deleteNote = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  }, []);

  // --- Study Planner Actions ---
  const addStudySession = useCallback(
    (input: {
      subject: string;
      topic: string;
      date: string;
      durationMinutes: number;
    }) => {
      const next: StudySession = {
        id: createId('study'),
        subject: input.subject.trim(),
        topic: input.topic.trim(),
        date: input.date || getTodayISO(),
        durationMinutes: Math.max(5, Math.round(input.durationMinutes)),
        completed: false,
      };
      setState((prev) => ({
        ...prev,
        studySessions: [next, ...prev.studySessions],
      }));
    },
    []
  );

  const toggleStudySession = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      studySessions: prev.studySessions.map((s) =>
        s.id === id ? { ...s, completed: !s.completed } : s
      ),
    }));
  }, []);

  const deleteStudySession = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      studySessions: prev.studySessions.filter((s) => s.id !== id),
    }));
  }, []);

  // --- Habit Actions ---
  const addHabit = useCallback(
    (input: { name: string; cue: string; targetPerWeek: number }) => {
      const next: HabitItem = {
        id: createId('habit'),
        name: input.name.trim(),
        cue: input.cue.trim() || 'Daily',
        targetPerWeek: Math.min(7, Math.max(1, Math.round(input.targetPerWeek))),
        completedDates: [],
      };
      setState((prev) => ({ ...prev, habits: [...prev.habits, next] }));
    },
    []
  );

  const toggleHabitDate = useCallback((habitId: string, dateISO: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((h) => {
        if (h.id !== habitId) return h;
        const exists = h.completedDates.includes(dateISO);
        return {
          ...h,
          completedDates: exists
            ? h.completedDates.filter((d) => d !== dateISO)
            : [...h.completedDates, dateISO].sort(),
        };
      }),
    }));
  }, []);

  const deleteHabit = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  }, []);

  // --- Attendance Actions ---
  const addCourse = useCallback(
    (input: {
      code: string;
      name: string;
      attended: number;
      total: number;
      targetPercent: number;
    }) => {
      const safeTotal = Math.max(0, Math.round(input.total));
      const safeAttended = Math.min(
        safeTotal,
        Math.max(0, Math.round(input.attended))
      );
      const next: AttendanceCourse = {
        id: createId('course'),
        code: input.code.trim().toUpperCase(),
        name: input.name.trim(),
        attended: safeAttended,
        total: safeTotal,
        targetPercent: Math.min(100, Math.max(1, Math.round(input.targetPercent))),
        lastUpdated: getTodayISO(),
      };
      setState((prev) => ({ ...prev, courses: [...prev.courses, next] }));
    },
    []
  );

  const markAttendance = useCallback(
    (courseId: string, status: 'present' | 'absent') => {
      const today = getTodayISO();
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => {
          if (c.id !== courseId) return c;
          return {
            ...c,
            attended: status === 'present' ? c.attended + 1 : c.attended,
            total: c.total + 1,
            lastUpdated: today,
          };
        }),
      }));
    },
    []
  );

  const adjustAttendanceCounts = useCallback(
    (courseId: string, attended: number, total: number) => {
      const safeTotal = Math.max(0, Math.round(total));
      const safeAttended = Math.min(safeTotal, Math.max(0, Math.round(attended)));
      setState((prev) => ({
        ...prev,
        courses: prev.courses.map((c) =>
          c.id === courseId
            ? {
                ...c,
                attended: safeAttended,
                total: safeTotal,
                lastUpdated: getTodayISO(),
              }
            : c
        ),
      }));
    },
    []
  );

  const deleteCourse = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
    }));
  }, []);

  // --- Workspace Utilities ---
  const resetDemoData = useCallback(() => {
    setState(createSeedWorkspaceState());
  }, []);

  const clearAllData = useCallback(() => {
    setState({
      todos: [],
      monthlyBudget: 800,
      transactions: [],
      notes: [],
      studySessions: [],
      habits: [],
      courses: [],
    });
  }, []);

  return {
    state,
    addTodo,
    toggleTodo,
    deleteTodo,
    clearCompletedTodos,
    setMonthlyBudget,
    addTransaction,
    deleteTransaction,
    addNote,
    updateNote,
    deleteNote,
    addStudySession,
    toggleStudySession,
    deleteStudySession,
    addHabit,
    toggleHabitDate,
    deleteHabit,
    addCourse,
    markAttendance,
    adjustAttendanceCounts,
    deleteCourse,
    resetDemoData,
    clearAllData,
  };
}
