export type TransactionType = 'income' | 'expense';
export type CategoryId = 'food' | 'gas' | 'shopping' | 'entertainment' | 'subscriptions' | 'car' | 'travel' | 'savings' | 'investments' | 'miscellaneous' | 'income' | 'housing' | 'health';

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category: CategoryId;
  description: string;
  date: string; // ISO string
  recurring: boolean;
  notes?: string;
}

export interface Category {
  id: CategoryId;
  name: string;
  icon: string;
  color: string;
  gradient: string[];
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  icon: string;
  color: string;
  gradient: string[];
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  dueDay: number; // 1-31, day of month
  category: CategoryId;
  icon: string;
  color: string;
  active: boolean;
}

export interface Budget {
  categoryId: CategoryId;
  monthlyLimit: number;
}

export interface AppState {
  transactions: Transaction[];
  savingsGoals: SavingsGoal[];
  subscriptions: Subscription[];
  budgets: Budget[];
  monthlyIncome: number;
  currency: string;
  colorScheme: 'dark' | 'light';
}
