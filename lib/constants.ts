import { Category, CategoryId, Transaction, SavingsGoal, Subscription } from './types';

export const CATEGORIES: Record<CategoryId, Category> = {
  food: { id: 'food', name: 'Food & Dining', icon: '🍕', color: '#FF6B6B', gradient: ['#FF6B6B', '#FF8E53'] },
  gas: { id: 'gas', name: 'Gas & Fuel', icon: '⛽', color: '#4ECDC4', gradient: ['#4ECDC4', '#44A08D'] },
  shopping: { id: 'shopping', name: 'Shopping', icon: '🛍️', color: '#A855F7', gradient: ['#A855F7', '#EC4899'] },
  entertainment: { id: 'entertainment', name: 'Entertainment', icon: '🎬', color: '#F59E0B', gradient: ['#F59E0B', '#EF4444'] },
  subscriptions: { id: 'subscriptions', name: 'Subscriptions', icon: '📱', color: '#3B82F6', gradient: ['#3B82F6', '#8B5CF6'] },
  car: { id: 'car', name: 'Car & Auto', icon: '🚗', color: '#10B981', gradient: ['#10B981', '#059669'] },
  travel: { id: 'travel', name: 'Travel', icon: '✈️', color: '#06B6D4', gradient: ['#06B6D4', '#0EA5E9'] },
  savings: { id: 'savings', name: 'Savings', icon: '💰', color: '#22C55E', gradient: ['#22C55E', '#16A34A'] },
  investments: { id: 'investments', name: 'Investments', icon: '📈', color: '#6366F1', gradient: ['#6366F1', '#8B5CF6'] },
  miscellaneous: { id: 'miscellaneous', name: 'Other', icon: '📦', color: '#94A3B8', gradient: ['#94A3B8', '#64748B'] },
  income: { id: 'income', name: 'Income', icon: '💵', color: '#22C55E', gradient: ['#22C55E', '#16A34A'] },
  housing: { id: 'housing', name: 'Housing', icon: '🏠', color: '#F97316', gradient: ['#F97316', '#FB923C'] },
  health: { id: 'health', name: 'Health', icon: '💊', color: '#EC4899', gradient: ['#EC4899', '#F472B6'] },
};

const today = new Date();
const fmt = (d: Date) => d.toISOString();
const daysAgo = (n: number) => { const d = new Date(today); d.setDate(d.getDate() - n); return fmt(d); };

export const DEFAULT_TRANSACTIONS: Transaction[] = [
  { id: '1', amount: 4200, type: 'income', category: 'income', description: 'Monthly Salary', date: daysAgo(1), recurring: true },
  { id: '2', amount: 850, type: 'expense', category: 'housing', description: 'Rent Payment', date: daysAgo(2), recurring: true },
  { id: '3', amount: 67.50, type: 'expense', category: 'food', description: 'Whole Foods', date: daysAgo(2), recurring: false },
  { id: '4', amount: 45.00, type: 'expense', category: 'gas', description: 'Shell Gas Station', date: daysAgo(3), recurring: false },
  { id: '5', amount: 15.99, type: 'expense', category: 'subscriptions', description: 'Netflix', date: daysAgo(4), recurring: true },
  { id: '6', amount: 9.99, type: 'expense', category: 'subscriptions', description: 'Spotify', date: daysAgo(4), recurring: true },
  { id: '7', amount: 120.00, type: 'expense', category: 'shopping', description: 'Amazon Order', date: daysAgo(5), recurring: false },
  { id: '8', amount: 28.50, type: 'expense', category: 'food', description: 'Chipotle x3', date: daysAgo(5), recurring: false },
  { id: '9', amount: 200.00, type: 'expense', category: 'savings', description: 'Emergency Fund', date: daysAgo(6), recurring: true },
  { id: '10', amount: 35.00, type: 'expense', category: 'entertainment', description: 'Movie Night', date: daysAgo(7), recurring: false },
  { id: '11', amount: 89.00, type: 'expense', category: 'health', description: 'Pharmacy', date: daysAgo(8), recurring: false },
  { id: '12', amount: 18.00, type: 'expense', category: 'food', description: 'Starbucks x6', date: daysAgo(9), recurring: false },
  { id: '13', amount: 500.00, type: 'expense', category: 'investments', description: 'ETF Purchase', date: daysAgo(10), recurring: true },
  { id: '14', amount: 55.00, type: 'expense', category: 'car', description: 'Car Wash + Detail', date: daysAgo(12), recurring: false },
  { id: '15', amount: 320.00, type: 'expense', category: 'travel', description: 'Weekend Trip', date: daysAgo(14), recurring: false },
  { id: '16', amount: 14.99, type: 'expense', category: 'subscriptions', description: 'Disney+', date: daysAgo(15), recurring: true },
  { id: '17', amount: 75.00, type: 'expense', category: 'food', description: 'Dinner Out', date: daysAgo(16), recurring: false },
  { id: '18', amount: 250.00, type: 'expense', category: 'shopping', description: 'Target Run', date: daysAgo(18), recurring: false },
  { id: '19', amount: 400, type: 'income', category: 'income', description: 'Freelance Work', date: daysAgo(20), recurring: false },
  { id: '20', amount: 45.00, type: 'expense', category: 'miscellaneous', description: 'Miscellaneous', date: daysAgo(22), recurring: false },
];

export const DEFAULT_SAVINGS_GOALS: SavingsGoal[] = [
  { id: '1', name: 'Emergency Fund', targetAmount: 10000, currentAmount: 3200, icon: '🛡️', color: '#22C55E', gradient: ['#22C55E', '#16A34A'], deadline: new Date(today.getFullYear(), today.getMonth() + 8, 1).toISOString() },
  { id: '2', name: 'Vacation to Japan', targetAmount: 5000, currentAmount: 1850, icon: '✈️', color: '#06B6D4', gradient: ['#06B6D4', '#0EA5E9'], deadline: new Date(today.getFullYear() + 1, 5, 1).toISOString() },
  { id: '3', name: 'New MacBook Pro', targetAmount: 2500, currentAmount: 2100, icon: '💻', color: '#A855F7', gradient: ['#A855F7', '#EC4899'] },
  { id: '4', name: 'Investment Portfolio', targetAmount: 25000, currentAmount: 6500, icon: '📈', color: '#6366F1', gradient: ['#6366F1', '#8B5CF6'] },
];

export const DEFAULT_SUBSCRIPTIONS: Subscription[] = [
  { id: '1', name: 'Netflix', amount: 15.99, dueDay: 15, category: 'subscriptions', icon: '🎬', color: '#E50914', active: true },
  { id: '2', name: 'Spotify', amount: 9.99, dueDay: 20, category: 'subscriptions', icon: '🎵', color: '#1DB954', active: true },
  { id: '3', name: 'Disney+', amount: 14.99, dueDay: 8, category: 'subscriptions', icon: '🏰', color: '#113CCF', active: true },
  { id: '4', name: 'Gym Membership', amount: 49.99, dueDay: 1, category: 'health', icon: '💪', color: '#F59E0B', active: true },
  { id: '5', name: 'Phone Bill', amount: 85.00, dueDay: 5, category: 'miscellaneous', icon: '📱', color: '#3B82F6', active: true },
  { id: '6', name: 'Car Insurance', amount: 120.00, dueDay: 10, category: 'car', icon: '🚗', color: '#10B981', active: true },
  { id: '7', name: 'iCloud Storage', amount: 2.99, dueDay: 18, category: 'subscriptions', icon: '☁️', color: '#94A3B8', active: true },
];
