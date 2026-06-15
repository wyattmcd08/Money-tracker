"use client";

import { format, isToday, isYesterday } from "date-fns";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import Sheet from "@/components/Sheet";
import TransactionForm from "@/components/TransactionForm";
import TransactionItem from "@/components/TransactionItem";
import { Card, EmptyState, PageSkeleton, PageTitle } from "@/components/ui";
import { useQuickAdd } from "@/components/AppShell";
import { monthTotals, spendingByCategory } from "@/lib/analytics";
import { CATEGORY_MAP } from "@/lib/categories";
import { fromISODate, money, moneyAuto, pct } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { CategoryId, Transaction } from "@/lib/types";

type TypeFilter = "all" | "expense" | "income";

export default function SpendingPage() {
  const { data, hydrated, updateTransaction, deleteTransaction } = useStore();
  const { openAdd } = useQuickAdd();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [catFilter, setCatFilter] = useState<CategoryId | null>(null);
  const [editing, setEditing] = useState<Transaction | null>(null);

  const txs = data.transactions;
  const { spent } = useMemo(() => monthTotals(txs), [txs]);
  const slices = useMemo(() => spendingByCategory(txs), [txs]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = txs
      .filter((t) => {
        if (typeFilter !== "all" && t.type !== typeFilter) return false;
        if (catFilter && !(t.type === "expense" && t.category === catFilter)) return false;
        if (q) {
          const hay = `${t.note ?? ""} ${CATEGORY_MAP[t.category].label}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date));

    const byDay = new Map<string, Transaction[]>();
    for (const t of filtered) {
      const list = byDay.get(t.date) ?? [];
      list.push(t);
      byDay.set(t.date, list);
    }
    return [...byDay.entries()];
  }, [txs, query, typeFilter, catFilter]);

  if (!hydrated) return <PageSkeleton />;

  const dayLabel = (iso: string) => {
    const d = fromISODate(iso);
    if (isToday(d)) return "Today";
    if (isYesterday(d)) return "Yesterday";
    return format(d, "EEEE, MMM d");
  };

  return (
    <div className="space-y-5">
      <PageTitle
        title="Spending"
        subtitle={`${money(spent)} spent in ${format(new Date(), "MMMM")}`}
      />

      {txs.length === 0 ? (
        <EmptyState
          emoji="🧾"
          title="No transactions yet"
          body="Everything you add shows up here, grouped by day with search and filters."
        >
          <button
            onClick={openAdd}
            className="pressable rounded-2xl bg-accent py-3.5 text-sm font-bold text-black/85"
          >
            Add a transaction
          </button>
        </EmptyState>
      ) : (
        <>
          {/* Category breakdown chips */}
          {slices.length > 0 && (
            <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5">
              {slices.map((s) => {
                const meta = CATEGORY_MAP[s.category];
                const Icon = meta.icon;
                const active = catFilter === s.category;
                return (
                  <button
                    key={s.category}
                    onClick={() => setCatFilter(active ? null : s.category)}
                    className={`card pressable min-w-[112px] !rounded-2xl p-3.5 text-left transition-all ${
                      active ? "ring-2" : ""
                    }`}
                    style={active ? ({ ["--tw-ring-color" as string]: meta.color } as React.CSSProperties) : undefined}
                  >
                    <span
                      className="grid h-9 w-9 place-items-center rounded-xl"
                      style={{ background: `${meta.color}1f` }}
                    >
                      <Icon size={17} style={{ color: meta.color }} />
                    </span>
                    <p className="mt-2 text-xs font-bold">{meta.label}</p>
                    <p className="tnum text-[13px] font-bold">{moneyAuto(s.total)}</p>
                    <p className="tnum text-[11px] font-semibold" style={{ color: meta.color }}>
                      {pct(s.pct)} of month
                    </p>
                  </button>
                );
              })}
            </div>
          )}

          {/* Search + type filter */}
          <div className="space-y-3">
            <div className="card flex items-center gap-2.5 !rounded-2xl px-4 py-3">
              <Search size={18} className="shrink-0 text-ink-3" />
              <input
                type="search"
                placeholder="Search transactions…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full bg-transparent text-[15px] outline-none placeholder:text-ink-3"
              />
            </div>
            <div className="flex gap-2">
              {(["all", "expense", "income"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className={`pressable rounded-full px-4 py-2 text-[13px] font-semibold capitalize transition-colors ${
                    typeFilter === t
                      ? "bg-ink text-bg"
                      : "bg-surface-2 text-ink-2"
                  }`}
                >
                  {t === "all" ? "All" : t === "expense" ? "Expenses" : "Income"}
                </button>
              ))}
              {catFilter && (
                <button
                  onClick={() => setCatFilter(null)}
                  className="pressable rounded-full bg-accent-soft px-4 py-2 text-[13px] font-semibold text-accent"
                >
                  {CATEGORY_MAP[catFilter].label} ✕
                </button>
              )}
            </div>
          </div>

          {/* Grouped list */}
          {groups.length === 0 ? (
            <p className="py-10 text-center text-sm font-medium text-ink-3">
              Nothing matches those filters.
            </p>
          ) : (
            <div className="space-y-4">
              {groups.map(([iso, list], gi) => {
                const dayTotal = list.reduce(
                  (a, t) => a + (t.type === "expense" ? t.amount : 0),
                  0
                );
                return (
                  <motion.section
                    key={iso}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(gi * 0.04, 0.3) }}
                  >
                    <div className="mb-1.5 flex items-baseline justify-between px-2">
                      <p className="text-[13px] font-bold text-ink-2">{dayLabel(iso)}</p>
                      {dayTotal > 0 && (
                        <p className="tnum text-xs font-semibold text-ink-3">
                          −{money(dayTotal)}
                        </p>
                      )}
                    </div>
                    <Card className="!p-2.5">
                      {list.map((t) => (
                        <TransactionItem
                          key={t.id}
                          tx={t}
                          onTap={() => setEditing(t)}
                          onDelete={() => deleteTransaction(t.id)}
                        />
                      ))}
                    </Card>
                  </motion.section>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Edit sheet */}
      <Sheet open={!!editing} onClose={() => setEditing(null)} title="Edit transaction">
        {editing && (
          <TransactionForm
            initial={editing}
            onSubmit={(tx) => {
              updateTransaction(editing.id, tx);
              setEditing(null);
            }}
            onDelete={() => {
              deleteTransaction(editing.id);
              setEditing(null);
            }}
          />
        )}
      </Sheet>
    </div>
  );
}
