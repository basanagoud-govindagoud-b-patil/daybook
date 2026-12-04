import { FormEvent, useMemo, useState } from 'react';
import { Plus, Search, Trash2 } from 'lucide-react';
import { ExpenseTransaction, TransactionType } from '../types/workspace';
import {
  calculateExpenseSummary,
  formatCurrency,
  formatShortDate,
  getTodayISO,
} from '../utils/calculations';

interface ExpenseViewProps {
  monthlyBudget: number;
  transactions: ExpenseTransaction[];
  onSetMonthlyBudget: (budget: number) => void;
  onAddTransaction: (input: {
    title: string;
    amount: number;
    type: TransactionType;
    category: string;
    date: string;
    note?: string;
  }) => void;
  onDeleteTransaction: (id: string) => void;
}

const EXPENSE_CATEGORIES = [
  'Groceries',
  'Education',
  'Dining',
  'Transport',
  'Utilities',
  'Health',
  'Other',
];

export function ExpenseView({
  monthlyBudget,
  transactions,
  onSetMonthlyBudget,
  onAddTransaction,
  onDeleteTransaction,
}: ExpenseViewProps) {
  const today = getTodayISO();
  const [title, setTitle] = useState('');
  const [amountStr, setAmountStr] = useState('');
  const [type, setType] = useState<TransactionType>(TransactionType.Expense);
  const [category, setCategory] = useState('Education');
  const [date, setDate] = useState(today);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetDraft, setBudgetDraft] = useState(String(monthlyBudget));

  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');

  const summary = useMemo(
    () => calculateExpenseSummary(transactions, monthlyBudget),
    [transactions, monthlyBudget]
  );

  const availableCategories = useMemo(() => {
    const set = new Set<string>(EXPENSE_CATEGORIES);
    for (const tx of transactions) set.add(tx.category);
    return Array.from(set);
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions
      .filter((tx) => {
        if (categoryFilter !== 'all' && tx.category !== categoryFilter) {
          return false;
        }
        if (
          q &&
          !tx.title.toLowerCase().includes(q) &&
          !tx.category.toLowerCase().includes(q) &&
          !(tx.note ?? '').toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [transactions, categoryFilter, search]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const numericAmount = Number.parseFloat(amountStr);
    if (!title.trim()) {
      setError('Enter a description for the transaction.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Enter a valid amount greater than 0.');
      return;
    }
    setError('');
    onAddTransaction({
      title,
      amount: numericAmount,
      type,
      category: type === TransactionType.Income ? 'Income' : category,
      date: date || today,
      note,
    });
    setTitle('');
    setAmountStr('');
    setNote('');
  };

  const handleSaveBudget = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseFloat(budgetDraft);
    if (Number.isFinite(parsed) && parsed >= 0) {
      onSetMonthlyBudget(parsed);
      setEditingBudget(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Expense Tracker
          </h1>
          <p className="text-sm text-slate-500">
            Monthly spending ledger, category allocation, and budget cap
          </p>
        </div>

        {!editingBudget ? (
          <button
            type="button"
            onClick={() => {
              setBudgetDraft(String(monthlyBudget));
              setEditingBudget(true);
            }}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            Edit Budget ({formatCurrency(monthlyBudget)})
          </button>
        ) : (
          <form onSubmit={handleSaveBudget} className="flex items-center gap-2">
            <label htmlFor="budget-input" className="sr-only">
              Monthly budget amount
            </label>
            <input
              id="budget-input"
              type="number"
              min="0"
              step="10"
              value={budgetDraft}
              onChange={(e) => setBudgetDraft(e.target.value)}
              className="w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditingBudget(false)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          </form>
        )}
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Spent</p>
          <p
            data-testid="expense-total-spent"
            className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums"
          >
            {formatCurrency(summary.totalExpense)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {summary.budgetUsedPercent}% of budget
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Remaining Budget</p>
          <p
            data-testid="expense-remaining"
            className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${
              summary.remainingBudget < 0 ? 'text-red-600' : 'text-slate-900'
            }`}
          >
            {formatCurrency(summary.remainingBudget)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {summary.remainingBudget < 0
              ? 'Over monthly target'
              : `Out of ${formatCurrency(monthlyBudget)}`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Total Income</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-emerald-700 tabular-nums">
            {formatCurrency(summary.totalIncome)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Logged inflows</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Net Cashflow</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {formatCurrency(summary.netCashflow)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {transactions.length} total entries
          </p>
        </div>
      </div>

      {/* Add Transaction Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-slate-200 bg-white p-5"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          <div className="md:col-span-3">
            <label
              htmlFor="tx-title"
              className="block text-xs font-medium text-slate-700"
            >
              Description
            </label>
            <input
              id="tx-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Textbooks"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="tx-amount"
              className="block text-xs font-medium text-slate-700"
            >
              Amount (USD)
            </label>
            <input
              id="tx-amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amountStr}
              onChange={(e) => {
                setAmountStr(e.target.value);
                if (error) setError('');
              }}
              placeholder="45.50"
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="tx-type"
              className="block text-xs font-medium text-slate-700"
            >
              Type
            </label>
            <select
              id="tx-type"
              value={type}
              onChange={(e) => setType(e.target.value as TransactionType)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              <option value={TransactionType.Expense}>Expense</option>
              <option value={TransactionType.Income}>Income</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="tx-category"
              className="block text-xs font-medium text-slate-700"
            >
              Category
            </label>
            <select
              id="tx-category"
              value={type === TransactionType.Income ? 'Income' : category}
              disabled={type === TransactionType.Income}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-900 disabled:bg-slate-50 disabled:text-slate-400 focus:border-blue-600 focus:outline-none"
            >
              {type === TransactionType.Income ? (
                <option value="Income">Income</option>
              ) : (
                EXPENSE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="md:col-span-3 flex flex-col justify-end">
            <label
              htmlFor="tx-date"
              className="block text-xs font-medium text-slate-700"
            >
              Date
            </label>
            <div className="mt-1.5 flex items-center gap-2">
              <input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-w-0 rounded-lg border border-slate-200 bg-white px-2.5 py-2 font-mono text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                Log Entry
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

      {/* Split Layout: Category Allocation + Transaction Ledger */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Category Breakdown */}
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Spend by Category
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Share of total recorded expenses
          </p>

          {summary.byCategory.length === 0 ? (
            <p className="py-8 text-center text-xs text-slate-500">
              No expense categories recorded yet.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {summary.byCategory.map((item) => (
                <div key={item.category}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800">
                      {item.category}
                    </span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {formatCurrency(item.amount)} ({item.percentOfExpense}%)
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full bg-blue-700 transition-all"
                      style={{ width: `${item.percentOfExpense}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Ledger Table */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <div className="flex flex-col gap-3 pb-4 border-b border-slate-100 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Transaction Ledger
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="tx-cat-filter" className="sr-only">
                Filter by category
              </label>
              <select
                id="tx-cat-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none"
              >
                <option value="all">All categories</option>
                {availableCategories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <label htmlFor="tx-search" className="sr-only">
                  Search transactions
                </label>
                <input
                  id="tx-search"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search ledger..."
                  className="w-44 rounded-lg border border-slate-200 bg-white pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {filteredTransactions.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium text-slate-700">
                No matching transactions.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Log a new entry above or adjust your category filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-medium text-slate-500">
                    <th className="py-2.5 pr-4 font-medium">Entry</th>
                    <th className="py-2.5 px-3 font-medium">Category</th>
                    <th className="py-2.5 px-3 font-medium">Date</th>
                    <th className="py-2.5 px-3 text-right font-medium">Amount</th>
                    <th className="py-2.5 pl-2 text-right font-medium">
                      <span className="sr-only">Delete</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4">
                        <p className="font-medium text-slate-900">{tx.title}</p>
                        {tx.note && (
                          <p className="text-xs text-slate-500">{tx.note}</p>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                        {tx.category}
                      </td>
                      <td className="py-3 px-3 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                        {formatShortDate(tx.date, today)}
                      </td>
                      <td
                        className={`py-3 px-3 text-right font-mono text-sm font-medium tabular-nums whitespace-nowrap ${
                          tx.type === TransactionType.Income
                            ? 'text-emerald-700'
                            : 'text-slate-900'
                        }`}
                      >
                        {tx.type === TransactionType.Income ? '+' : '-'}
                        {formatCurrency(tx.amount)}
                      </td>
                      <td className="py-3 pl-2 text-right">
                        <button
                          type="button"
                          onClick={() => onDeleteTransaction(tx.id)}
                          aria-label={`Delete transaction "${tx.title}"`}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
