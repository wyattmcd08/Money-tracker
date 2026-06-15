"use client";

import { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { CATEGORY_MAP } from "@/lib/categories";
import { money, pct } from "@/lib/format";
import type { CategorySlice } from "@/lib/analytics";

interface CategoryDonutProps {
  slices: CategorySlice[];
  total: number;
}

/** Gradient donut with tap-to-focus slices and a live center readout */
export default function CategoryDonut({ slices, total }: CategoryDonutProps) {
  const [active, setActive] = useState<number | null>(null);
  const focused = active !== null ? slices[active] : null;

  return (
    <div>
      <div className="relative h-60">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <defs>
              {slices.map((s) => {
                const [from, to] = CATEGORY_MAP[s.category].gradient;
                return (
                  <linearGradient key={s.category} id={`grad-${s.category}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor={from} />
                    <stop offset="100%" stopColor={to} />
                  </linearGradient>
                );
              })}
            </defs>
            <Pie
              data={slices}
              dataKey="total"
              nameKey="category"
              innerRadius="68%"
              outerRadius="100%"
              paddingAngle={3}
              cornerRadius={8}
              strokeWidth={0}
              animationDuration={900}
              animationEasing="ease-out"
              onClick={(_, i) => setActive(active === i ? null : i)}
              onMouseEnter={(_, i) => setActive(i)}
              onMouseLeave={() => setActive(null)}
            >
              {slices.map((s, i) => (
                <Cell
                  key={s.category}
                  fill={`url(#grad-${s.category})`}
                  opacity={active === null || active === i ? 1 : 0.3}
                  style={{ transition: "opacity 0.25s ease", outline: "none", cursor: "pointer" }}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center">
          <div className="text-center">
            <p className="text-xs font-medium text-ink-3">
              {focused ? CATEGORY_MAP[focused.category].label : "This month"}
            </p>
            <p className="tnum text-2xl font-bold tracking-tight">
              {money(focused ? focused.total : total)}
            </p>
            {focused && (
              <p className="text-xs font-semibold" style={{ color: CATEGORY_MAP[focused.category].color }}>
                {pct(focused.pct)} of spending
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 space-y-1">
        {slices.map((s, i) => {
          const meta = CATEGORY_MAP[s.category];
          const Icon = meta.icon;
          return (
            <button
              key={s.category}
              onClick={() => setActive(active === i ? null : i)}
              className={`flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors ${
                active === i ? "bg-surface-2" : ""
              }`}
            >
              <span className="grid h-8 w-8 place-items-center rounded-[10px]" style={{ background: `${meta.color}1f` }}>
                <Icon size={16} style={{ color: meta.color }} />
              </span>
              <span className="flex-1 text-sm font-semibold">{meta.label}</span>
              <span className="tnum text-sm font-bold">{money(s.total)}</span>
              <span className="tnum w-11 text-right text-xs font-semibold text-ink-3">{pct(s.pct)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
