export type CategoryId =
  | "food"
  | "gas"
  | "shopping"
  | "entertainment"
  | "subscriptions"
  | "car"
  | "travel"
  | "savings"
  | "investments"
  | "misc";

export type TxType = "expense" | "income";

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  category: CategoryId;
  note?: string;
  /** ISO date string (yyyy-MM-dd) */
  date: string;
  recurring?: boolean;
  /** Set when this transaction funds a savings goal */
  goalId?: string;
}

export interface Goal {
  id: string;
  name: string;
  emoji: string;
  target: number;
  saved: number;
  /** ISO date string (yyyy-MM-dd) */
  deadline?: string;
  color: string;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  /** Day of month the payment is due (1–28) */
  dueDay: number;
  category: CategoryId;
  emoji: string;
}

export type ThemeMode = "dark" | "light" | "system";

export interface Settings {
  name: string;
  monthlyBudget: number;
  startingBalance: number;
  theme: ThemeMode;
}

export interface AppData {
  transactions: Transaction[];
  goals: Goal[];
  subscriptions: Subscription[];
  settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = {
  name: "",
  monthlyBudget: 2000,
  startingBalance: 0,
  theme: "dark",
};

export const EMPTY_DATA: AppData = {
  transactions: [],
  goals: [],
  subscriptions: [],
  settings: DEFAULT_SETTINGS,
};
