"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { todayISO, uid } from "./format";
import {
  AppData,
  DEFAULT_SETTINGS,
  EMPTY_DATA,
  Goal,
  Settings,
  Subscription,
  Transaction,
} from "./types";

const STORAGE_KEY = "lume.data.v1";

interface StoreApi {
  data: AppData;
  /** False until localStorage has been read on the client */
  hydrated: boolean;
  addTransaction: (tx: Omit<Transaction, "id">) => void;
  updateTransaction: (id: string, patch: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  addGoal: (goal: Omit<Goal, "id">) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  /** Adds funds to a goal and logs a matching savings transaction */
  addToGoal: (id: string, amount: number) => void;
  addSubscription: (sub: Omit<Subscription, "id">) => void;
  updateSubscription: (id: string, patch: Partial<Subscription>) => void;
  deleteSubscription: (id: string) => void;
  /** Logs this month's payment for a subscription as an expense */
  paySubscription: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  loadDemoData: () => void;
  resetAll: () => void;
}

const StoreContext = createContext<StoreApi | null>(null);

function sanitize(raw: unknown): AppData {
  if (!raw || typeof raw !== "object") return EMPTY_DATA;
  const r = raw as Partial<AppData>;
  return {
    transactions: Array.isArray(r.transactions) ? r.transactions : [],
    goals: Array.isArray(r.goals) ? r.goals : [],
    subscriptions: Array.isArray(r.subscriptions) ? r.subscriptions : [],
    settings: { ...DEFAULT_SETTINGS, ...(r.settings ?? {}) },
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(EMPTY_DATA);
  const [hydrated, setHydrated] = useState(false);
  const skipPersist = useRef(true);

  // Hydrate from localStorage after mount. localStorage is unavailable during
  // SSR/static export, so this can't move into a useState initializer.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setData(sanitize(JSON.parse(raw)));
    } catch {
      // Corrupt data — start fresh rather than crash
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (skipPersist.current) {
      skipPersist.current = false;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage full or unavailable — keep the app usable in-memory
    }
  }, [data, hydrated]);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    const theme = data.settings.theme;
    const apply = () => {
      const dark =
        theme === "dark" ||
        (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      root.classList.toggle("dark", dark);
    };
    apply();
    if (theme === "system") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      mq.addEventListener("change", apply);
      return () => mq.removeEventListener("change", apply);
    }
  }, [data.settings.theme]);

  const addTransaction = useCallback((tx: Omit<Transaction, "id">) => {
    setData((d) => ({ ...d, transactions: [{ ...tx, id: uid() }, ...d.transactions] }));
  }, []);

  const updateTransaction = useCallback((id: string, patch: Partial<Transaction>) => {
    setData((d) => ({
      ...d,
      transactions: d.transactions.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  }, []);

  const deleteTransaction = useCallback((id: string) => {
    setData((d) => ({ ...d, transactions: d.transactions.filter((t) => t.id !== id) }));
  }, []);

  const addGoal = useCallback((goal: Omit<Goal, "id">) => {
    setData((d) => ({ ...d, goals: [...d.goals, { ...goal, id: uid() }] }));
  }, []);

  const updateGoal = useCallback((id: string, patch: Partial<Goal>) => {
    setData((d) => ({
      ...d,
      goals: d.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    }));
  }, []);

  const deleteGoal = useCallback((id: string) => {
    setData((d) => ({ ...d, goals: d.goals.filter((g) => g.id !== id) }));
  }, []);

  const addToGoal = useCallback((id: string, amount: number) => {
    setData((d) => {
      const goal = d.goals.find((g) => g.id === id);
      if (!goal || amount <= 0) return d;
      const tx: Transaction = {
        id: uid(),
        type: "expense",
        category: "savings",
        amount,
        note: `→ ${goal.name}`,
        date: todayISO(),
        goalId: id,
      };
      return {
        ...d,
        goals: d.goals.map((g) => (g.id === id ? { ...g, saved: g.saved + amount } : g)),
        transactions: [tx, ...d.transactions],
      };
    });
  }, []);

  const addSubscription = useCallback((sub: Omit<Subscription, "id">) => {
    setData((d) => ({ ...d, subscriptions: [...d.subscriptions, { ...sub, id: uid() }] }));
  }, []);

  const updateSubscription = useCallback((id: string, patch: Partial<Subscription>) => {
    setData((d) => ({
      ...d,
      subscriptions: d.subscriptions.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));
  }, []);

  const deleteSubscription = useCallback((id: string) => {
    setData((d) => ({ ...d, subscriptions: d.subscriptions.filter((s) => s.id !== id) }));
  }, []);

  const paySubscription = useCallback((id: string) => {
    setData((d) => {
      const sub = d.subscriptions.find((s) => s.id === id);
      if (!sub) return d;
      const tx: Transaction = {
        id: uid(),
        type: "expense",
        category: sub.category,
        amount: sub.amount,
        note: sub.name,
        date: todayISO(),
        recurring: true,
      };
      return { ...d, transactions: [tx, ...d.transactions] };
    });
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }, []);

  const loadDemoData = useCallback(() => {
    // Imported lazily so demo generation code stays out of the critical path
    import("./demo").then(({ buildDemoData }) => setData(buildDemoData()));
  }, []);

  const resetAll = useCallback(() => {
    setData(EMPTY_DATA);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, []);

  const api = useMemo<StoreApi>(
    () => ({
      data,
      hydrated,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addGoal,
      updateGoal,
      deleteGoal,
      addToGoal,
      addSubscription,
      updateSubscription,
      deleteSubscription,
      paySubscription,
      updateSettings,
      loadDemoData,
      resetAll,
    }),
    [
      data,
      hydrated,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addGoal,
      updateGoal,
      deleteGoal,
      addToGoal,
      addSubscription,
      updateSubscription,
      deleteSubscription,
      paySubscription,
      updateSettings,
      loadDemoData,
      resetAll,
    ]
  );

  return <StoreContext.Provider value={api}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreApi {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
