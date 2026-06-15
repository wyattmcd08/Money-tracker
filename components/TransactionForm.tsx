"use client";

import { useState } from "react";
import { CATEGORIES } from "@/lib/categories";
import { todayISO } from "@/lib/format";
import type { CategoryId, Transaction, TxType } from "@/lib/types";

interface TransactionFormProps {
  initial?: Transaction;
  onSubmit: (tx: Omit<Transaction, "id">) => void;
  onDelete?: () => void;
}

export default function TransactionForm({ initial, onSubmit, onDelete }: TransactionFormProps) {
  const [type, setType] = useState<TxType>(initial?.type ?? "expense");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [category, setCategory] = useState<CategoryId>(initial?.category ?? "food");
  const [note, setNote] = useState(initial?.note ?? "");
  const [date, setDate] = useState(initial?.date ?? todayISO());
  const [recurring, setRecurring] = useState(initial?.recurring ?? false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const parsed = parseFloat(amount);
  const valid = !isNaN(parsed) && parsed > 0 && !!date;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid) return;
    if (typeof navigator !== "undefined") navigator.vibrate?.(10);
    onSubmit({
      type,
      amount: Math.round(parsed * 100) / 100,
      category: type === "income" ? "misc" : category,
      note: note.trim() || undefined,
      date,
      recurring: recurring || undefined,
      goalId: initial?.goalId,
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      {/* Expense / income segmented toggle */}
      <div className="relative grid grid-cols-2 rounded-2xl bg-surface-2 p-1">
        <div
          className="absolute inset-y-1 w-[calc(50%-4px)] rounded-xl bg-bg-elevated shadow-md transition-transform duration-200 ease-out border border-edge"
          style={{ transform: type === "income" ? "translateX(calc(100% + 8px))" : "translateX(4px)" }}
        />
        {(["expense", "income"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`relative z-10 rounded-xl py-2.5 text-sm font-semibold capitalize transition-colors ${
              type === t ? (t === "income" ? "text-accent" : "text-ink") : "text-ink-2"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Amount */}
      <div className="flex items-baseline justify-center gap-1 py-2">
        <span className="text-3xl font-semibold text-ink-2">$</span>
        <input
          autoFocus={!initial}
          inputMode="decimal"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="tnum w-44 bg-transparent text-center text-5xl font-bold tracking-tight outline-none placeholder:text-ink-3"
        />
      </div>

      {/* Category grid (expenses only) */}
      {type === "expense" && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-3">Category</p>
          <div className="grid grid-cols-5 gap-2">
            {CATEGORIES.map((c) => {
              const Icon = c.icon;
              const active = category === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setCategory(c.id)}
                  className={`pressable flex flex-col items-center gap-1.5 rounded-2xl py-3 transition-all ${
                    active ? "ring-2" : "bg-surface-2"
                  }`}
                  style={
                    active
                      ? ({ background: `${c.color}1f`, ["--tw-ring-color" as string]: c.color } as React.CSSProperties)
                      : undefined
                  }
                >
                  <Icon size={20} style={{ color: c.color }} />
                  <span className={`text-[10px] font-medium ${active ? "text-ink" : "text-ink-2"}`}>
                    {c.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Note + date */}
      <div className="space-y-3">
        <input
          type="text"
          placeholder={type === "income" ? "Source (e.g. Paycheck)" : "Add a note…"}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full rounded-2xl bg-surface-2 px-4 py-3.5 text-[15px] outline-none placeholder:text-ink-3 focus:ring-2 focus:ring-accent/50"
        />
        <div className="flex gap-3">
          <input
            type="date"
            value={date}
            max={todayISO()}
            onChange={(e) => setDate(e.target.value)}
            className="flex-1 rounded-2xl bg-surface-2 px-4 py-3 text-[15px] outline-none focus:ring-2 focus:ring-accent/50"
          />
          <button
            type="button"
            onClick={() => setRecurring(!recurring)}
            className={`pressable rounded-2xl px-4 text-sm font-semibold transition-colors ${
              recurring ? "bg-accent-soft text-accent" : "bg-surface-2 text-ink-2"
            }`}
          >
            Recurring
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={!valid}
        className="pressable w-full rounded-2xl bg-accent py-4 text-[15px] font-bold text-black/85 shadow-lg shadow-accent/25 transition-opacity disabled:opacity-35"
      >
        {initial ? "Save changes" : type === "income" ? "Add income" : "Add expense"}
      </button>

      {onDelete && (
        <button
          type="button"
          onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
          className="pressable w-full rounded-2xl py-3 text-sm font-semibold text-danger"
        >
          {confirmDelete ? "Tap again to confirm delete" : "Delete transaction"}
        </button>
      )}
    </form>
  );
}
