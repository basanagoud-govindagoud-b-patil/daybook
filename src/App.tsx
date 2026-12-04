import { useState } from 'react';
import {
  BookOpen,
  CalendarCheck2,
  CheckSquare,
  Download,
  FileText,
  Flame,
  LayoutDashboard,
  Menu,
  Plus,
  RotateCcw,
  Wallet,
  X,
} from 'lucide-react';
import { AttendanceView } from './components/AttendanceView';
import { ExpenseView } from './components/ExpenseView';
import { HabitView } from './components/HabitView';
import { NotesView } from './components/NotesView';
import { OverviewView } from './components/OverviewView';
import { QuickAddModal } from './components/QuickAddModal';
import { StudyPlannerView } from './components/StudyPlannerView';
import { TodoView } from './components/TodoView';
import { useWorkspaceStore } from './hooks/useWorkspaceStore';
import { WorkspaceModule } from './types/workspace';

interface NavItem {
  id: WorkspaceModule;
  label: string;
  icon: typeof LayoutDashboard;
}

const NAV_ITEMS: NavItem[] = [
  { id: WorkspaceModule.Overview, label: 'Overview', icon: LayoutDashboard },
  { id: WorkspaceModule.Todos, label: 'To-Do List', icon: CheckSquare },
  { id: WorkspaceModule.Expenses, label: 'Expense Tracker', icon: Wallet },
  { id: WorkspaceModule.Notes, label: 'Notes', icon: FileText },
  { id: WorkspaceModule.Study, label: 'Study Planner', icon: BookOpen },
  { id: WorkspaceModule.Habits, label: 'Habit Tracker', icon: Flame },
  {
    id: WorkspaceModule.Attendance,
    label: 'Attendance Tracker',
    icon: CalendarCheck2,
  },
];

export default function App() {
  const [activeModule, setActiveModule] = useState<WorkspaceModule>(
    WorkspaceModule.Overview
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const store = useWorkspaceStore();

  const currentNav =
    NAV_ITEMS.find((item) => item.id === activeModule) ?? NAV_ITEMS[0];

  const handleSelectModule = (module: WorkspaceModule) => {
    setActiveModule(module);
    setMobileMenuOpen(false);
  };

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(store.state, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `daybook-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:overflow-y-auto lg:border-r lg:border-slate-200 lg:bg-white">
        <div className="flex h-16 shrink-0 items-center px-6 border-b border-slate-100">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            Daybook
          </span>
        </div>

        <nav aria-label="Workspace modules" className="flex-1 px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeModule;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectModule(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-blue-50 text-blue-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    active ? 'text-blue-700' : 'text-slate-400'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="shrink-0 border-t border-slate-100 p-4 space-y-2">
          <button
            type="button"
            onClick={handleExportJSON}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            <Download className="h-3.5 w-3.5 text-slate-400" />
            <span>Export JSON Backup</span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            >
              <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
              <span>Reset Sample Data</span>
            </button>
          ) : (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
              <p className="text-xs text-slate-700">
                Restore starter entries?
              </p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    store.resetDemoData();
                    setConfirmReset(false);
                  }}
                  className="rounded bg-blue-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-800"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex w-64 max-w-[80vw] flex-col bg-white border-r border-slate-200">
            <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b border-slate-100">
              <span className="font-display text-lg font-bold tracking-tight text-slate-900">
                Daybook
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Mobile workspace modules" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = item.id === activeModule;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectModule(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-blue-50 text-blue-800'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-blue-700' : 'text-slate-400'
                      }`}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="shrink-0 border-t border-slate-100 p-4 space-y-2">
              <button
                type="button"
                onClick={() => {
                  handleExportJSON();
                  setMobileMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <Download className="h-3.5 w-3.5 text-slate-400" />
                <span>Export JSON Backup</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  store.resetDemoData();
                  setMobileMenuOpen(false);
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
                <span>Reset Sample Data</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-sm text-slate-500 min-w-0 truncate">
              <span className="font-medium text-slate-900 lg:hidden">
                Daybook
              </span>
              <span className="lg:hidden text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="hidden lg:inline">Workspace</span>
              <span className="hidden lg:inline text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 truncate">
                {currentNav.label}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Quick Add
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {activeModule === WorkspaceModule.Overview && (
            <OverviewView
              state={store.state}
              onNavigate={handleSelectModule}
              onToggleTodo={store.toggleTodo}
              onToggleHabitToday={store.toggleHabitDate}
              onToggleStudySession={store.toggleStudySession}
              onMarkAttendance={store.markAttendance}
            />
          )}

          {activeModule === WorkspaceModule.Todos && (
            <TodoView
              todos={store.state.todos}
              onAddTodo={store.addTodo}
              onToggleTodo={store.toggleTodo}
              onDeleteTodo={store.deleteTodo}
              onClearCompleted={store.clearCompletedTodos}
            />
          )}

          {activeModule === WorkspaceModule.Expenses && (
            <ExpenseView
              monthlyBudget={store.state.monthlyBudget}
              transactions={store.state.transactions}
              onSetMonthlyBudget={store.setMonthlyBudget}
              onAddTransaction={store.addTransaction}
              onDeleteTransaction={store.deleteTransaction}
            />
          )}

          {activeModule === WorkspaceModule.Notes && (
            <NotesView
              notes={store.state.notes}
              onAddNote={store.addNote}
              onUpdateNote={store.updateNote}
              onDeleteNote={store.deleteNote}
            />
          )}

          {activeModule === WorkspaceModule.Study && (
            <StudyPlannerView
              sessions={store.state.studySessions}
              onAddSession={store.addStudySession}
              onToggleSession={store.toggleStudySession}
              onDeleteSession={store.deleteStudySession}
            />
          )}

          {activeModule === WorkspaceModule.Habits && (
            <HabitView
              habits={store.state.habits}
              onAddHabit={store.addHabit}
              onToggleHabitDate={store.toggleHabitDate}
              onDeleteHabit={store.deleteHabit}
            />
          )}

          {activeModule === WorkspaceModule.Attendance && (
            <AttendanceView
              courses={store.state.courses}
              onAddCourse={store.addCourse}
              onMarkAttendance={store.markAttendance}
              onAdjustCounts={store.adjustAttendanceCounts}
              onDeleteCourse={store.deleteCourse}
            />
          )}
        </main>
      </div>

      <QuickAddModal
        open={quickAddOpen}
        onClose={() => setQuickAddOpen(false)}
        onAddTodo={store.addTodo}
        onAddTransaction={store.addTransaction}
        onAddNote={store.addNote}
      />
    </div>
  );
}
