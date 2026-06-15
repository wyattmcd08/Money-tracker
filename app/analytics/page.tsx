"use client";

import { format } from "date-fns";
import { motion } from "framer-motion";
import { TrendingDown, TrendingUp } from "lucide-react";
import { useMemo } from "react";
import ProgressRing from "@/components/ProgressRing";
import CategoryDonut from "@/components/charts/CategoryDonut";
import IncomeExpenseBars from "@/components/charts/IncomeExpenseBars";
import SpendHeatmap from "@/components/charts/SpendHeatmap";
import TrendArea from "@/components/charts/TrendArea";
import { Card, EmptyState, PageSkeleton, PageTitle, SectionHeader } from "@/components/ui";
import { useQuickAdd } from "@/components/AppShell";
import {
  dailyAverage,
  dailySpendSeries,
  financialScore,
  monthlySeries,
  monthTotals,
  savingsGrowthSeries,
  spendingByCategory,
  weekComparison,
} from "@/lib/analytics";
import { money, moneyAuto } from "@/lib/format";
import { useStore } from "@/lib/store";

const rise = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } },
};

export default function AnalyticsPage() {
  const { data, hydrated } = useStore();
  const { openAdd } = useQuickAdd();
  const txs = data.transactions;

  const a = useMemo(() => {
    const { spent, income } = monthTotals(txs);
    return {
      spent,
      income,
      slices: spendingByCategory(txs),
      days14: dailySpendSeries(txs, 14).map((d) => ({
        label: format(d.date, "d"),
        value: d.spent,
      })),
      months: monthlySeries(txs, 6),
      growth: savingsGrowthSeries(txs, 6).map((m) => ({ label: m.label, value: m.total })),
      week: weekComparison(txs),
      avg: dailyAverage(txs),
      score: financialScore(txs, data.settings.monthlyBudget),
    };
  }, [txs, data.settings.monthlyBudget]);

  if (!hydrated) return <PageSkeleton />;

  if (txs.length === 0) {
    return (
      <div className="space-y-5">
        <PageTitle title="Analytics" subtitle="Your money, visualized" />
        <EmptyState
          emoji="📊"
          title="Charts are waiting on data"
          body="Add a few transactions and this page lights up with breakdowns, trends, and your money score."
        >
          <button
            onClick={openAdd}
            className="pressable rounded-2xl bg-accent py-3.5 text-sm font-bold text-black/85"
          >
            Add a transaction
          </button>
        </EmptyState>
      </div>
    );
  }

  const weekDelta =
    a.week.lastWeek > 0
      ? ((a.week.thisWeek - a.week.lastWeek) / a.week.lastWeek) * 100
      : null;

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={{ animate: { transition: { staggerChildren: 0.07 } } }}
      className="space-y-6"
    >
      <motion.div variants={rise}>
        <PageTitle title="Analytics" subtitle={format(new Date(), "MMMM yyyy")} />
      </motion.div>

      {/* Score + weekly comparison */}
      <motion.section variants={rise} className="grid grid-cols-2 gap-3">
        <Card className="flex flex-col items-center !p-4 text-center">
          <ProgressRing
            progress={(a.score ?? 0) / 100}
            size={92}
            strokeWidth={8}
            color={
              (a.score ?? 0) >= 70 ? "#34D399" : (a.score ?? 0) >= 40 ? "#FBBF24" : "#F87171"
            }
          >
            <span className="tnum text-2xl font-bold">{a.score ?? "–"}</span>
          </ProgressRing>
          <p className="mt-2 text-xs font-bold text-ink-2">Money score</p>
        </Card>
        <Card className="!p-4">
          <p className="text-xs font-semibold text-ink-2">This week vs last</p>
          <p className="tnum mt-1.5 text-xl font-bold">{money(a.week.thisWeek)}</p>
          <p className="tnum text-xs font-medium text-ink-3">was {money(a.week.lastWeek)}</p>
          {weekDelta !== null && (
            <p
              className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                weekDelta > 0 ? "bg-danger-soft text-danger" : "bg-accent-soft text-accent"
              }`}
            >
              {weekDelta > 0 ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
              {Math.abs(Math.round(weekDelta))}%
            </p>
          )}
        </Card>
      </motion.section>

      {/* Category donut */}
      {a.slices.length > 0 && (
        <motion.section variants={rise}>
          <SectionHeader title="Where it's going" />
          <Card>
            <CategoryDonut slices={a.slices} total={a.spent} />
          </Card>
        </motion.section>
      )}

      {/* Daily trend */}
      <motion.section variants={rise}>
        <SectionHeader title="Last 14 days" />
        <Card>
          <div className="mb-2 flex items-baseline justify-between">
            <p className="text-sm font-semibold text-ink-2">Daily spending</p>
            <p className="tnum text-xs font-semibold text-ink-3">
              avg {money(a.avg)}/day this month
            </p>
          </div>
          <TrendArea
            data={a.days14}
            height={170}
            color="#38BDF8"
          />
        </Card>
      </motion.section>

      {/* Income vs expense */}
      <motion.section variants={rise}>
        <SectionHeader title="Income vs spending" />
        <Card>
          <IncomeExpenseBars
            data={a.months.map((m) => ({ label: m.label, income: m.income, expense: m.expense }))}
          />
          <div className="mt-3 flex justify-center gap-5 text-xs font-semibold text-ink-2">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#4ADE80]" /> Income
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F87171]" /> Spending
            </span>
          </div>
        </Card>
      </motion.section>

      {/* Savings growth */}
      {a.growth.some((g) => g.value > 0) && (
        <motion.section variants={rise}>
          <SectionHeader title="Savings growth" />
          <Card>
            <p className="mb-2 text-sm font-semibold text-ink-2">
              Total set aside ·{" "}
              <span className="tnum font-bold text-accent">
                {moneyAuto(a.growth[a.growth.length - 1].value)}
              </span>
            </p>
            <TrendArea data={a.growth} height={160} color="#34D399" />
          </Card>
        </motion.section>
      )}

      {/* Heatmap */}
      <motion.section variants={rise}>
        <SectionHeader title="Spending heatmap" />
        <Card>
          <SpendHeatmap txs={txs} />
        </Card>
      </motion.section>
    </motion.div>
  );
}
