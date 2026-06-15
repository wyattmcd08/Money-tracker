import {
  addDays,
  differenceInCalendarDays,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subDays,
  subMonths,
} from "date-fns";
import { CATEGORY_MAP } from "./categories";
import { fromISODate, toISODate } from "./format";
import type { CategoryId, Subscription, Transaction } from "./types";

const txDate = (t: Transaction) => fromISODate(t.date);

export function monthTotals(txs: Transaction[], month: Date = new Date()) {
  let spent = 0;
  let income = 0;
  for (const t of txs) {
    if (!isSameMonth(txDate(t), month)) continue;
    if (t.type === "expense") spent += t.amount;
    else income += t.amount;
  }
  return { spent, income };
}

export function balance(txs: Transaction[], startingBalance: number) {
  return txs.reduce(
    (acc, t) => acc + (t.type === "income" ? t.amount : -t.amount),
    startingBalance
  );
}

export function totalSaved(txs: Transaction[]) {
  return txs
    .filter((t) => t.type === "expense" && (t.category === "savings" || t.category === "investments"))
    .reduce((a, t) => a + t.amount, 0);
}

export interface CategorySlice {
  category: CategoryId;
  total: number;
  pct: number;
  count: number;
}

export function spendingByCategory(
  txs: Transaction[],
  month: Date = new Date()
): CategorySlice[] {
  const totals = new Map<CategoryId, { total: number; count: number }>();
  let sum = 0;
  for (const t of txs) {
    if (t.type !== "expense" || !isSameMonth(txDate(t), month)) continue;
    const cur = totals.get(t.category) ?? { total: 0, count: 0 };
    cur.total += t.amount;
    cur.count += 1;
    totals.set(t.category, cur);
    sum += t.amount;
  }
  return [...totals.entries()]
    .map(([category, { total, count }]) => ({
      category,
      total,
      count,
      pct: sum > 0 ? (total / sum) * 100 : 0,
    }))
    .sort((a, b) => b.total - a.total);
}

/** Daily expense totals for the last `days` days, oldest first */
export function dailySpendSeries(txs: Transaction[], days: number) {
  const today = new Date();
  const series: { date: Date; label: string; spent: number }[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = subDays(today, i);
    series.push({ date: d, label: format(d, "EEE"), spent: 0 });
  }
  for (const t of txs) {
    if (t.type !== "expense") continue;
    const d = txDate(t);
    const idx = days - 1 - differenceInCalendarDays(today, d);
    if (idx >= 0 && idx < days) series[idx].spent += t.amount;
  }
  return series;
}

export function spentBetween(txs: Transaction[], from: Date, to: Date, category?: CategoryId) {
  let sum = 0;
  for (const t of txs) {
    if (t.type !== "expense") continue;
    if (category && t.category !== category) continue;
    const d = txDate(t);
    if (d >= from && d <= to) sum += t.amount;
  }
  return sum;
}

/** This calendar week (Mon-start) vs previous week */
export function weekComparison(txs: Transaction[], category?: CategoryId) {
  const now = new Date();
  const thisStart = startOfWeek(now, { weekStartsOn: 1 });
  const prevStart = subDays(thisStart, 7);
  const thisWeek = spentBetween(txs, thisStart, now, category);
  const lastWeek = spentBetween(txs, prevStart, subDays(thisStart, 1), category);
  return { thisWeek, lastWeek };
}

/** Income vs expense per month for the last `n` months, oldest first */
export function monthlySeries(txs: Transaction[], n: number) {
  const now = new Date();
  const out: { label: string; month: Date; income: number; expense: number }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const m = startOfMonth(subMonths(now, i));
    out.push({ label: format(m, "MMM"), month: m, income: 0, expense: 0 });
  }
  for (const t of txs) {
    const d = txDate(t);
    const slot = out.find((o) => isSameMonth(o.month, d));
    if (!slot) continue;
    if (t.type === "income") slot.income += t.amount;
    else slot.expense += t.amount;
  }
  return out;
}

/** Cumulative savings (savings + investments spend) per month, oldest first */
export function savingsGrowthSeries(txs: Transaction[], n: number) {
  const months = monthlySeries(txs, n).map((m) => ({ label: m.label, month: m.month, added: 0, total: 0 }));
  const first = months[0].month;
  let base = 0;
  for (const t of txs) {
    if (t.type !== "expense" || (t.category !== "savings" && t.category !== "investments")) continue;
    const d = txDate(t);
    if (d < first) {
      base += t.amount;
      continue;
    }
    const slot = months.find((m) => isSameMonth(m.month, d));
    if (slot) slot.added += t.amount;
  }
  let run = base;
  for (const m of months) {
    run += m.added;
    m.total = run;
  }
  return months;
}

/** Spending heatmap cells for the last `weeks` full weeks (Mon-start), oldest first */
export function heatmapCells(txs: Transaction[], weeks: number) {
  const today = new Date();
  const end = today;
  const start = startOfWeek(subDays(today, (weeks - 1) * 7), { weekStartsOn: 1 });
  const byDay = new Map<string, number>();
  for (const t of txs) {
    if (t.type !== "expense") continue;
    byDay.set(t.date, (byDay.get(t.date) ?? 0) + t.amount);
  }
  const cells: { date: Date; iso: string; spent: number; future: boolean }[] = [];
  for (let d = start; d <= end || cells.length % 7 !== 0; d = addDays(d, 1)) {
    const iso = toISODate(d);
    cells.push({ date: d, iso, spent: byDay.get(iso) ?? 0, future: d > end });
    if (cells.length > weeks * 7 + 6) break;
  }
  const max = Math.max(0, ...cells.map((c) => c.spent));
  return { cells, max };
}

/** Consecutive days (ending today) at or under the daily budget. Days with no spending count. */
export function budgetStreak(txs: Transaction[], monthlyBudget: number) {
  if (monthlyBudget <= 0) return 0;
  const daily = monthlyBudget / 30;
  const byDay = new Map<string, number>();
  let earliest: Date | null = null;
  for (const t of txs) {
    if (t.type !== "expense") continue;
    byDay.set(t.date, (byDay.get(t.date) ?? 0) + t.amount);
    const d = txDate(t);
    if (!earliest || d < earliest) earliest = d;
  }
  if (!earliest) return 0;
  let streak = 0;
  let d = new Date();
  while (d >= earliest && streak < 365) {
    const spent = byDay.get(toISODate(d)) ?? 0;
    if (spent > daily) break;
    streak++;
    d = subDays(d, 1);
  }
  return streak;
}

/** 0–100 composite score: budget adherence + savings rate + activity */
export function financialScore(txs: Transaction[], monthlyBudget: number) {
  const { spent, income } = monthTotals(txs);
  if (spent === 0 && income === 0) return null;

  // Budget adherence (50 pts): full marks at <= 80% of pro-rated budget
  let budgetPts = 25;
  if (monthlyBudget > 0) {
    const dayOfMonth = new Date().getDate();
    const proRated = (monthlyBudget / 30) * dayOfMonth;
    const ratio = proRated > 0 ? spent / proRated : 1;
    budgetPts = Math.max(0, Math.min(50, 50 * (1.25 - ratio)));
  }

  // Savings rate (35 pts): saving 20%+ of income is full marks
  const saved = monthTotals(txs).income > 0 ? savedThisMonth(txs) : 0;
  const rate = income > 0 ? saved / income : 0;
  const savingsPts = Math.min(35, (rate / 0.2) * 35);

  // Activity (15 pts): logged something in the last 3 days
  const recent = txs.some(
    (t) => differenceInCalendarDays(new Date(), txDate(t)) <= 3
  );
  const activityPts = recent ? 15 : 0;

  return Math.round(Math.max(0, Math.min(100, budgetPts + savingsPts + activityPts)));
}

export function savedThisMonth(txs: Transaction[], month: Date = new Date()) {
  return txs
    .filter(
      (t) =>
        t.type === "expense" &&
        (t.category === "savings" || t.category === "investments") &&
        isSameMonth(txDate(t), month)
    )
    .reduce((a, t) => a + t.amount, 0);
}

export function spentToday(txs: Transaction[]) {
  const today = new Date();
  return txs
    .filter((t) => t.type === "expense" && isSameDay(txDate(t), today))
    .reduce((a, t) => a + t.amount, 0);
}

/** Average daily spend over the current month so far */
export function dailyAverage(txs: Transaction[]) {
  const { spent } = monthTotals(txs);
  return spent / new Date().getDate();
}

export function nextDueDate(sub: Subscription, from: Date = new Date()): Date {
  const thisMonth = new Date(from.getFullYear(), from.getMonth(), sub.dueDay);
  if (thisMonth >= new Date(from.getFullYear(), from.getMonth(), from.getDate())) {
    return thisMonth;
  }
  return new Date(from.getFullYear(), from.getMonth() + 1, sub.dueDay);
}

export function upcomingSubscriptions(subs: Subscription[]) {
  return subs
    .map((s) => {
      const due = nextDueDate(s);
      return { sub: s, due, daysUntil: differenceInCalendarDays(due, new Date()) };
    })
    .sort((a, b) => a.daysUntil - b.daysUntil);
}

export interface Insight {
  tone: "up" | "down" | "neutral";
  text: string;
}

export function insights(txs: Transaction[], monthlyBudget: number): Insight[] {
  const out: Insight[] = [];
  const slices = spendingByCategory(txs);
  const top = slices[0];

  if (top && top.pct >= 25) {
    out.push({
      tone: "neutral",
      text: `${Math.round(top.pct)}% of this month's spending is going to ${labelOf(top.category)}.`,
    });
  }

  for (const slice of slices.slice(0, 3)) {
    const { thisWeek, lastWeek } = weekComparison(txs, slice.category);
    if (lastWeek >= 20 && thisWeek >= 1) {
      const delta = ((thisWeek - lastWeek) / lastWeek) * 100;
      if (Math.abs(delta) >= 15) {
        out.push({
          tone: delta > 0 ? "up" : "down",
          text: `You spent ${Math.abs(Math.round(delta))}% ${delta > 0 ? "more" : "less"} on ${labelOf(slice.category)} this week.`,
        });
      }
    }
  }

  if (monthlyBudget > 0) {
    const { spent } = monthTotals(txs);
    const used = (spent / monthlyBudget) * 100;
    if (used >= 90) {
      out.push({ tone: "up", text: `Heads up — you've used ${Math.round(used)}% of your monthly budget.` });
    } else if (used > 0 && used <= 50 && new Date().getDate() >= 15) {
      out.push({ tone: "down", text: `Nice pace — only ${Math.round(used)}% of your budget used halfway through the month.` });
    }
  }

  const streak = budgetStreak(txs, monthlyBudget);
  if (streak >= 3) {
    out.push({ tone: "down", text: `${streak}-day streak staying under your daily budget. Keep it going!` });
  }

  return out.slice(0, 3);
}

function labelOf(id: CategoryId) {
  return CATEGORY_MAP[id].label;
}
