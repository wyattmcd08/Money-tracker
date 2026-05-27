'use client';
import { createContext, useContext, useReducer, useEffect, Dispatch, ReactNode } from 'react';
import { AppState, Transaction, SavingsGoal, Subscription } from './types';
import { DEFAULT_TRANSACTIONS, DEFAULT_SAVINGS_GOALS, DEFAULT_SUBSCRIPTIONS } from './constants';

type Action =
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: string }
  | { type: 'ADD_SAVINGS_GOAL'; payload: SavingsGoal }
  | { type: 'UPDATE_SAVINGS_GOAL'; payload: SavingsGoal }
  | { type: 'DELETE_SAVINGS_GOAL'; payload: string }
  | { type: 'ADD_SUBSCRIPTION'; payload: Subscription }
  | { type: 'UPDATE_SUBSCRIPTION'; payload: Subscription }
  | { type: 'DELETE_SUBSCRIPTION'; payload: string }
  | { type: 'SET_MONTHLY_INCOME'; payload: number }
  | { type: 'LOAD_STATE'; payload: AppState };

const initialState: AppState = {
  transactions: DEFAULT_TRANSACTIONS,
  savingsGoals: DEFAULT_SAVINGS_GOALS,
  subscriptions: DEFAULT_SUBSCRIPTIONS,
  budgets: [],
  monthlyIncome: 4600,
  currency: 'USD',
  colorScheme: 'dark',
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOAD_STATE': return action.payload;
    case 'ADD_TRANSACTION': return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'UPDATE_TRANSACTION': return { ...state, transactions: state.transactions.map(t => t.id === action.payload.id ? action.payload : t) };
    case 'DELETE_TRANSACTION': return { ...state, transactions: state.transactions.filter(t => t.id !== action.payload) };
    case 'ADD_SAVINGS_GOAL': return { ...state, savingsGoals: [...state.savingsGoals, action.payload] };
    case 'UPDATE_SAVINGS_GOAL': return { ...state, savingsGoals: state.savingsGoals.map(g => g.id === action.payload.id ? action.payload : g) };
    case 'DELETE_SAVINGS_GOAL': return { ...state, savingsGoals: state.savingsGoals.filter(g => g.id !== action.payload) };
    case 'ADD_SUBSCRIPTION': return { ...state, subscriptions: [...state.subscriptions, action.payload] };
    case 'UPDATE_SUBSCRIPTION': return { ...state, subscriptions: state.subscriptions.map(s => s.id === action.payload.id ? action.payload : s) };
    case 'DELETE_SUBSCRIPTION': return { ...state, subscriptions: state.subscriptions.filter(s => s.id !== action.payload) };
    case 'SET_MONTHLY_INCOME': return { ...state, monthlyIncome: action.payload };
    default: return state;
  }
}

const StoreContext = createContext<{ state: AppState; dispatch: Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('finance-app-state');
      if (saved) {
        dispatch({ type: 'LOAD_STATE', payload: JSON.parse(saved) });
      }
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem('finance-app-state', JSON.stringify(state));
  }, [state]);

  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

export function useTransactions() {
  const { state } = useStore();
  return state.transactions;
}

export function useSavingsGoals() {
  const { state } = useStore();
  return state.savingsGoals;
}

export function useSubscriptions() {
  const { state } = useStore();
  return state.subscriptions;
}
