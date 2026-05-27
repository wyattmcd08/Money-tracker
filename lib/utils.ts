import { Transaction, CategoryId } from './types';
import { CATEGORIES } from './constants';
import { format, startOfMonth, endOfMonth, isWithinInterval, parseISO, subMonths } from 'date-fns';

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(amount);
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM d, yyyy');
}

export function getMonthTransactions(transactions: Transaction[], date = new Date()): Transaction[] {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  return transactions.filter(t => {
    const d = parseISO(t.date);
    return isWithinInterval(d, { start, end });
  });
}

export function getTotalExpenses(transactions: Transaction[]): number {
  return transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
}

export function getTotalIncome(transactions: Transaction[]): number {
  return transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
}

export function getSpendingByCategory(transactions: Transaction[]): Record<string, number> {
  const expenses = transactions.filter(t => t.type === 'expense');
  return expenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {} as Record<string, number>);
}

export function getMonthlyTrend(transactions: Transaction[], months = 6): { month: string; income: number; expenses: number; savings: number }[] {
  const now = new Date();
  return Array.from({ length: months }, (_, i) => {
    const date = subMonths(now, months - 1 - i);
    const monthTxns = getMonthTransactions(transactions, date);
    const income = getTotalIncome(monthTxns);
    const expenses = getTotalExpenses(monthTxns);
    return { month: format(date, 'MMM'), income, expenses, savings: income - expenses };
  });
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export function getCategoryColor(categoryId: CategoryId): string {
  return CATEGORIES[categoryId]?.color || '#94A3B8';
}

export function getCategoryName(categoryId: CategoryId): string {
  return CATEGORIES[categoryId]?.name || 'Other';
}

export function getCategoryIcon(categoryId: CategoryId): string {
  return CATEGORIES[categoryId]?.icon || '📦';
}

export function getDaysUntil(dueDay: number): number {
  const now = new Date();
  const currentDay = now.getDate();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  if (dueDay >= currentDay) return dueDay - currentDay;
  return daysInMonth - currentDay + dueDay;
}

export function getFinancialScore(income: number, expenses: number, savingsRate: number): number {
  if (income === 0) return 0;
  const expenseRatio = expenses / income;
  const score = Math.max(0, Math.min(100, Math.round((1 - expenseRatio) * 60 + savingsRate * 40)));
  return score;
}
