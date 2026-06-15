import { subDays } from "date-fns";
import { toISODate, uid } from "./format";
import type { AppData, CategoryId, Transaction } from "./types";

/**
 * Deterministic-ish demo dataset: ~4 months of realistic activity so every
 * chart, insight, and streak has something to show.
 */
export function buildDemoData(): AppData {
  const txs: Transaction[] = [];
  const today = new Date();
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const pick = <T,>(arr: T[]) => arr[Math.floor(rand() * arr.length)];

  const spendPatterns: { category: CategoryId; min: number; max: number; chance: number; notes: string[] }[] = [
    { category: "food", min: 8, max: 42, chance: 0.75, notes: ["Chipotle", "Groceries", "Coffee", "Lunch out", "DoorDash", "Trader Joe's"] },
    { category: "gas", min: 28, max: 55, chance: 0.16, notes: ["Shell", "Costco gas", "Chevron"] },
    { category: "shopping", min: 15, max: 120, chance: 0.18, notes: ["Amazon", "Target run", "New shoes", "H&M"] },
    { category: "entertainment", min: 10, max: 60, chance: 0.14, notes: ["Movie night", "Concert tix", "Arcade", "Mini golf"] },
    { category: "car", min: 20, max: 90, chance: 0.05, notes: ["Car wash", "Oil change", "Parking"] },
    { category: "misc", min: 5, max: 45, chance: 0.1, notes: ["Pharmacy", "Haircut", "Gift"] },
  ];

  for (let i = 120; i >= 0; i--) {
    const date = toISODate(subDays(today, i));
    for (const p of spendPatterns) {
      if (rand() < p.chance) {
        txs.push({
          id: uid(),
          type: "expense",
          category: p.category,
          amount: Math.round((p.min + rand() * (p.max - p.min)) * 100) / 100,
          note: pick(p.notes),
          date,
        });
      }
    }
  }

  // Paychecks: 1st and 15th
  for (let m = 4; m >= 0; m--) {
    for (const day of [1, 15]) {
      const d = new Date(today.getFullYear(), today.getMonth() - m, day);
      if (d > today) continue;
      txs.push({
        id: uid(),
        type: "income",
        category: "misc",
        amount: 1450,
        note: "Paycheck",
        date: toISODate(d),
        recurring: true,
      });
    }
  }

  // Monthly subscriptions hitting the card
  const subs = [
    { name: "Netflix", amount: 15.49, dueDay: 4, emoji: "🎬" },
    { name: "Spotify", amount: 11.99, dueDay: 9, emoji: "🎧" },
    { name: "Gym", amount: 34.0, dueDay: 12, emoji: "💪" },
    { name: "Phone bill", amount: 65.0, dueDay: 18, emoji: "📱" },
    { name: "Car insurance", amount: 138.0, dueDay: 22, emoji: "🛡️" },
  ];
  for (let m = 4; m >= 0; m--) {
    for (const s of subs) {
      const d = new Date(today.getFullYear(), today.getMonth() - m, s.dueDay);
      if (d > today) continue;
      txs.push({
        id: uid(),
        type: "expense",
        category: "subscriptions",
        amount: s.amount,
        note: s.name,
        date: toISODate(d),
        recurring: true,
      });
    }
  }

  // Savings + investing habit
  const goalVacation = uid();
  const goalEmergency = uid();
  const goalMacbook = uid();
  let vacationSaved = 0;
  let emergencySaved = 0;
  for (let m = 4; m >= 0; m--) {
    const d = new Date(today.getFullYear(), today.getMonth() - m, 16);
    if (d > today) continue;
    txs.push({ id: uid(), type: "expense", category: "savings", amount: 200, note: "→ Emergency fund", date: toISODate(d), goalId: goalEmergency });
    emergencySaved += 200;
    txs.push({ id: uid(), type: "expense", category: "savings", amount: 120, note: "→ Vacation fund", date: toISODate(d), goalId: goalVacation });
    vacationSaved += 120;
    txs.push({ id: uid(), type: "expense", category: "investments", amount: 150, note: "Index fund buy", date: toISODate(d), recurring: true });
  }

  const deadline = new Date(today.getFullYear(), today.getMonth() + 4, 1);

  return {
    transactions: txs.sort((a, b) => (a.date < b.date ? 1 : -1)),
    goals: [
      { id: goalEmergency, name: "Emergency fund", emoji: "🛟", target: 3000, saved: emergencySaved, color: "#4ADE80" },
      { id: goalVacation, name: "Vacation fund", emoji: "🏝️", target: 1500, saved: vacationSaved, deadline: toISODate(deadline), color: "#2DD4BF" },
      { id: goalMacbook, name: "New MacBook", emoji: "💻", target: 2000, saved: 350, color: "#A78BFA" },
    ],
    subscriptions: subs.map((s) => ({
      id: uid(),
      name: s.name,
      amount: s.amount,
      dueDay: s.dueDay,
      category: "subscriptions" as const,
      emoji: s.emoji,
    })),
    settings: {
      name: "Demo",
      monthlyBudget: 2200,
      startingBalance: 1800,
      theme: "dark",
    },
  };
}
