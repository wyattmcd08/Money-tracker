"use client";

import { format } from "date-fns";
import { motion } from "framer-motion";
import { useState } from "react";
import { heatmapCells } from "@/lib/analytics";
import { money } from "@/lib/format";
import type { Transaction } from "@/lib/types";

/** GitHub-style calendar heatmap of daily spending */
export default function SpendHeatmap({ txs, weeks = 14 }: { txs: Transaction[]; weeks?: number }) {
  const { cells, max } = heatmapCells(txs, weeks);
  const [selected, setSelected] = useState<number | null>(null);

  // Column-major: one column per week, 7 rows (Mon–Sun)
  const columns: (typeof cells)[] = [];
  for (let i = 0; i < cells.length; i += 7) columns.push(cells.slice(i, i + 7));

  const level = (spent: number) => {
    if (max === 0 || spent === 0) return 0;
    const r = spent / max;
    return r > 0.75 ? 4 : r > 0.5 ? 3 : r > 0.25 ? 2 : 1;
  };
  const colors = [
    "var(--surface-2)",
    "rgba(52,211,153,0.25)",
    "rgba(52,211,153,0.45)",
    "rgba(52,211,153,0.7)",
    "var(--accent)",
  ];

  const sel = selected !== null ? cells[selected] : null;

  return (
    <div>
      <div className="flex justify-between gap-[3px]">
        {columns.map((col, ci) => (
          <div key={ci} className="flex flex-1 flex-col gap-[3px]">
            {col.map((c, ri) => {
              const idx = ci * 7 + ri;
              return (
                <motion.button
                  key={c.iso}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: c.future ? 0.25 : 1, scale: 1 }}
                  transition={{ delay: idx * 0.004 }}
                  onClick={() => !c.future && setSelected(selected === idx ? null : idx)}
                  aria-label={`${format(c.date, "MMM d")}: ${money(c.spent)}`}
                  className="aspect-square w-full rounded-[4px]"
                  style={{
                    background: c.future ? "transparent" : colors[level(c.spent)],
                    outline: selected === idx ? "2px solid var(--ink)" : "none",
                    outlineOffset: 1,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-ink-3">
        <span className="font-medium">
          {sel ? `${format(sel.date, "EEE, MMM d")} · ` : `Last ${weeks} weeks · `}
          <span className="tnum font-bold text-ink">{sel ? money(sel.spent) : ""}</span>
          {!sel && "tap a day"}
        </span>
        <span className="flex items-center gap-1">
          Less
          {colors.map((c, i) => (
            <span key={i} className="h-2.5 w-2.5 rounded-[3px]" style={{ background: c }} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}
