import { Category, CategoryId } from './types';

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

export const DEFAULT_TRANSACTIONS = [] as const;
export const DEFAULT_SAVINGS_GOALS = [] as const;
export const DEFAULT_SUBSCRIPTIONS = [] as const;
