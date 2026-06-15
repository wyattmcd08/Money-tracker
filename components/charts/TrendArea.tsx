"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { money, moneyCompact } from "@/lib/format";

interface TrendAreaProps {
  data: { label: string; value: number }[];
  color?: string;
  height?: number;
  /** Hide axes for a compact sparkline look */
  mini?: boolean;
}

export default function TrendArea({
  data,
  color = "var(--accent)",
  height = 180,
  mini = false,
}: TrendAreaProps) {
  const id = mini ? "trend-mini" : "trend-full";
  return (
    <div style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 0, left: mini ? 0 : -14, bottom: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          {!mini && (
            <>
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
            </>
          )}
          <Tooltip
            cursor={{ stroke: "var(--ink-3)", strokeDasharray: "3 3" }}
            content={({ active, payload, label }) =>
              active && payload?.length ? (
                <div className="rounded-xl border border-edge bg-bg-elevated px-3 py-2 shadow-xl">
                  <p className="text-[11px] font-semibold text-ink-3">{label}</p>
                  <p className="tnum text-sm font-bold">{money(payload[0].value as number)}</p>
                </div>
              ) : null
            }
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2.5}
            fill={`url(#${id})`}
            animationDuration={900}
            animationEasing="ease-out"
            dot={false}
            activeDot={{ r: 4, strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
