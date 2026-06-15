"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { money, moneyCompact } from "@/lib/format";

interface IncomeExpenseBarsProps {
  data: { label: string; income: number; expense: number }[];
  height?: number;
}

export default function IncomeExpenseBars({ data, height = 200 }: IncomeExpenseBarsProps) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 0, left: -14, bottom: 0 }} barGap={3}>
          <defs>
            <linearGradient id="bar-income" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4ADE80" />
              <stop offset="100%" stopColor="#16A34A" />
            </linearGradient>
            <linearGradient id="bar-expense" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" stroke="var(--border)" vertical={false} />
          <XAxis
            dataKey="label"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--ink-3)", fontSize: 11, fontWeight: 600 }}
            dy={6}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "var(--ink-3)", fontSize: 11 }}
            tickFormatter={(v: number) => moneyCompact(v)}
            width={48}
          />
          <Tooltip
            cursor={{ fill: "var(--surface-2)", radius: 8 }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className="rounded-xl border border-edge bg-bg-elevated px-3 py-2 shadow-xl">
                  <p className="text-[11px] font-semibold text-ink-3">{label}</p>
                  <p className="tnum text-sm font-bold text-accent">
                    +{money((payload.find((p) => p.dataKey === "income")?.value as number) ?? 0)}
                  </p>
                  <p className="tnum text-sm font-bold text-danger">
                    −{money((payload.find((p) => p.dataKey === "expense")?.value as number) ?? 0)}
                  </p>
                </div>
              ) : null
            }
          />
          <Bar dataKey="income" fill="url(#bar-income)" radius={[6, 6, 6, 6]} animationDuration={800} />
          <Bar dataKey="expense" fill="url(#bar-expense)" radius={[6, 6, 6, 6]} animationDuration={800} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
