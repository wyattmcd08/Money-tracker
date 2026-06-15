"use client";

import { format } from "date-fns";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Flame,
  Gauge,
  PiggyBank,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import ProgressRing from "@/components/ProgressRing";
import TransactionItem from "@/components/TransactionItem";
import TrendArea from "@/components/charts/TrendArea";
import { useQuickAdd } from "@/components/AppShell";
import { Card, EmptyState, PageSkeleton, SectionHeader } from "@/components/ui";
import {
  balance,
  budgetStreak,
  dailyAverage,
  dailySpendSeries,
  financialScore,
  insights,
  monthTotals,
  spentToday,
  totalSaved,
  upcomingSubscriptions,
} from "@/lib/analytics";
import { money, moneyAuto } from "@/lib/format";
import { useStore } from "@/lib/store";

const stagger = {
  animate: { transition: { staggerChildren: 0.06 } },
};
const rise = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } },
};

export default function Dashboard() {
  const { data, hydrated, loadDemoData } = useStore();
  const { openAdd } = useQuickAdd();
  const { transactions: txs, settings, subscriptions, goals } = data;

  const stats = useMemo(() => {
    const { spent, income } = monthTotals(txs);
    return {
      balance: balance(txs, settings.startingBalance),
      spent,
      income,
      saved: totalSaved(txs),
      today: spentToday(txs),
      avg: dailyAverage(txs),
      remaining: Math.max(0, settings.monthlyBudget - spent),
      budgetUsed: settings.monthlyBudget > 0 ? spent / settings.monthlyBudget : 0,
      score: financialScore(txs, settings.monthlyBudget),
      streak: budgetStreak(txs, settings.monthlyBudget),
      week: dailySpendSeries(txs, 7).map((d) => ({ label: d.label, value: d.spent })),
      tips: insights(txs, settings.monthlyBudget),
      upcoming: upcomingSubscriptions(subscriptions).slice(0, 3),
      recent: [...txs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5),
    };
  }, [txs, settings, subscriptions]);

  if (!hydrated) return <PageSkeleton />;

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const empty = txs.length === 0;
  const weekTotal = stats.week.reduce((a, d) => a + d.value, 0);

  return (
    <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-6">
      {/* Greeting */}
      <motion.header variants={rise} className="flex items-center justify-between px-1">
        <div>
          <p className="text-sm font-medium text-ink-2">{format(new Date(), "EEEE, MMMM d")}</p>
          <h1 className="text-[26px] font-bold tracking-tight">
            {greeting}
            {settings.name ? `, ${settings.name}` : ""}
          </h1>
        </div>
        <Link
          href="/settings"
          aria-label="Settings"
          className="pressable grid h-11 w-11 place-items-center rounded-full bg-surface-2 text-lg font-bold text-accent"
        >
          {settings.name ? settings.name[0].toUpperCase() : "✦"}
        </Link>
      </motion.header>

      {/* Hero balance card */}
      <motion.section variants={rise} className="hero-card rounded-[1.75rem] p-6">
        <p className="text-[13px] font-semibold uppercase tracking-widest text-white/55">
          Current balance
        </p>
        <p className="mt-1 text-[40px] font-bold leading-tight tracking-tight">
          <AnimatedNumber value={stats.balance} />
        </p>

        <div className="mt-5 flex gap-3">
          <div className="flex-1 rounded-2xl bg-white/8 px-4 py-3 backdrop-blur-sm">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-emerald-300">
              <TrendingUp size={13} /> Income
            </p>
            <p className="tnum mt-0.5 text-[17px] font-bold">
              <AnimatedNumber value={stats.income} format={moneyAuto} />
            </p>
          </div>
          <div className="flex-1 rounded-2xl bg-white/8 px-4 py-3 backdrop-blur-sm">
            <p className="flex items-center gap-1 text-[11px] font-semibold text-rose-300">
              <TrendingDown size={13} /> Spent
            </p>
            <p className="tnum mt-0.5 text-[17px] font-bold">
              <AnimatedNumber value={stats.spent} format={moneyAuto} />
            </p>
          </div>
        </div>

        {settings.monthlyBudget > 0 && (
          <div className="mt-5">
            <div className="flex items-baseline justify-between text-[12px] font-semibold">
              <span className="text-white/55">Budget left this month</span>
              <span className="tnum text-white/90">{moneyAuto(stats.remaining)}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/12">
              <motion.div
                className="h-full rounded-full"
                style={{
                  background:
                    stats.budgetUsed > 0.9
                      ? "linear-gradient(90deg,#FB7185,#F43F5E)"
                      : "linear-gradient(90deg,#34D399,#2DD4BF)",
                }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, stats.budgetUsed * 100)}%` }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        )}
      </motion.section>

      {empty ? (
        <motion.div variants={rise}>
          <EmptyState
            emoji="🌱"
            title="Let's get your money in view"
            body="Add your first transaction with the + button, or explore Lume with realistic demo data."
          >
            <button
              onClick={openAdd}
              className="pressable rounded-2xl bg-accent py-3.5 text-sm font-bold text-black/85"
            >
              Add first transaction
            </button>
            <button
              onClick={loadDemoData}
              className="pressable rounded-2xl bg-surface-2 py-3.5 text-sm font-bold text-ink"
            >
              Load demo data
            </button>
          </EmptyState>
        </motion.div>
      ) : (
        <>
          {/* Stat grid */}
          <motion.section variants={rise} className="grid grid-cols-2 gap-3">
            <Card className="!p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-2">
                <PiggyBank size={14} className="text-accent" /> Total saved
              </p>
              <p className="tnum mt-1 text-[22px] font-bold tracking-tight">
                <AnimatedNumber value={stats.saved} format={moneyAuto} />
              </p>
            </Card>
            <Card className="!p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-2">
                <CalendarDays size={14} className="text-sky-400" /> Today
              </p>
              <p className="tnum mt-1 text-[22px] font-bold tracking-tight">
                <AnimatedNumber value={stats.today} format={moneyAuto} />
              </p>
              <p className="tnum text-[11px] font-medium text-ink-3">
                avg {money(stats.avg)}/day
              </p>
            </Card>
            <Card className="!p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-2">
                <Gauge size={14} className="text-violet-400" /> Money score
              </p>
              <div className="mt-1 flex items-center gap-2">
                <p className="tnum text-[22px] font-bold tracking-tight">
                  {stats.score ?? "–"}
                </p>
                {stats.score !== null && (
                  <span className="text-[11px] font-semibold text-ink-3">/ 100</span>
                )}
              </div>
            </Card>
            <Card className="!p-4">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-2">
                <Flame size={14} className="text-orange-400" /> Streak
              </p>
              <p className="mt-1 text-[22px] font-bold tracking-tight">
                {stats.streak}
                <span className="ml-1 text-[12px] font-semibold text-ink-3">
                  day{stats.streak === 1 ? "" : "s"} on budget
                </span>
              </p>
            </Card>
          </motion.section>

          {/* Insights */}
          {stats.tips.length > 0 && (
            <motion.section variants={rise} className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5">
              {stats.tips.map((tip, i) => (
                <div
                  key={i}
                  className="card flex min-w-[78%] items-start gap-3 !rounded-2xl p-4 sm:min-w-[48%]"
                >
                  <span
                    className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                      tip.tone === "up"
                        ? "bg-danger-soft text-danger"
                        : tip.tone === "down"
                          ? "bg-accent-soft text-accent"
                          : "bg-surface-2 text-ink-2"
                    }`}
                  >
                    {tip.tone === "up" ? (
                      <TrendingUp size={15} />
                    ) : tip.tone === "down" ? (
                      <TrendingDown size={15} />
                    ) : (
                      <Sparkles size={15} />
                    )}
                  </span>
                  <p className="text-[13px] font-medium leading-snug text-ink-2">{tip.text}</p>
                </div>
              ))}
            </motion.section>
          )}

          {/* Weekly trend */}
          <motion.section variants={rise}>
            <Card>
              <div className="mb-1 flex items-baseline justify-between">
                <p className="text-[15px] font-bold">This week</p>
                <p className="tnum text-sm font-bold text-ink-2">{money(weekTotal)}</p>
              </div>
              <TrendArea data={stats.week} mini height={96} />
            </Card>
          </motion.section>

          {/* Upcoming bills */}
          {stats.upcoming.length > 0 && (
            <motion.section variants={rise}>
              <SectionHeader title="Upcoming bills" href="/subscriptions" />
              <Card className="!p-2">
                {stats.upcoming.map(({ sub, due, daysUntil }) => (
                  <Link
                    key={sub.id}
                    href="/subscriptions"
                    className="flex items-center gap-3.5 rounded-2xl px-3 py-2.5 active:bg-surface-2"
                  >
                    <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-surface-2 text-xl">
                      {sub.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{sub.name}</span>
                      <span
                        className={`text-xs font-medium ${
                          daysUntil <= 3 ? "text-danger" : "text-ink-3"
                        }`}
                      >
                        {daysUntil === 0
                          ? "Due today"
                          : daysUntil === 1
                            ? "Due tomorrow"
                            : `Due ${format(due, "MMM d")}`}
                      </span>
                    </span>
                    <span className="tnum text-[15px] font-bold">{money(sub.amount)}</span>
                  </Link>
                ))}
              </Card>
            </motion.section>
          )}

          {/* Savings goals preview */}
          {goals.length > 0 && (
            <motion.section variants={rise}>
              <SectionHeader title="Savings goals" href="/savings" />
              <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5">
                {goals.map((g) => {
                  const p = g.target > 0 ? Math.min(1, g.saved / g.target) : 0;
                  return (
                    <Link key={g.id} href="/savings" className="card min-w-[46%] !rounded-2xl p-4">
                      <ProgressRing progress={p} size={64} strokeWidth={6} color={g.color}>
                        <span className="text-xl">{g.emoji}</span>
                      </ProgressRing>
                      <p className="mt-2 truncate text-[13px] font-bold">{g.name}</p>
                      <p className="tnum text-xs font-semibold text-ink-3">
                        {Math.round(p * 100)}% of {moneyAuto(g.target)}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </motion.section>
          )}

          {/* Recent transactions */}
          <motion.section variants={rise}>
            <SectionHeader title="Recent activity" href="/spending" />
            <Card className="!p-3">
              {stats.recent.map((t) => (
                <TransactionItem key={t.id} tx={t} />
              ))}
            </Card>
          </motion.section>

          {goals.length === 0 && (
            <motion.div variants={rise}>
              <Link
                href="/savings"
                className="card pressable flex items-center gap-3 !rounded-2xl p-4"
              >
                <span className="text-2xl">🎯</span>
                <span className="flex-1">
                  <span className="block text-sm font-bold">Set your first savings goal</span>
                  <span className="text-xs text-ink-2">
                    Watch progress rings fill as you save
                  </span>
                </span>
              </Link>
            </motion.div>
          )}
        </>
      )}
    </motion.div>
  );
}
