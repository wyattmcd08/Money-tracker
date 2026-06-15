"use client";

import { format } from "date-fns";
import { motion } from "framer-motion";
import { ArrowLeft, Bell, Check, Plus } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import Sheet from "@/components/Sheet";
import { Card, EmptyState, PageSkeleton } from "@/components/ui";
import { upcomingSubscriptions } from "@/lib/analytics";
import { money } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Subscription } from "@/lib/types";

const SUB_EMOJI = ["📺", "🎬", "🎧", "💪", "📱", "🛡️", "🚗", "☁️", "📰", "🎮"];

export default function SubscriptionsPage() {
  const { data, hydrated, addSubscription, updateSubscription, deleteSubscription, paySubscription } =
    useStore();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Subscription | null>(null);
  const [justPaid, setJustPaid] = useState<string | null>(null);

  const upcoming = useMemo(() => upcomingSubscriptions(data.subscriptions), [data.subscriptions]);
  const monthlyTotal = data.subscriptions.reduce((a, s) => a + s.amount, 0);

  if (!hydrated) return <PageSkeleton />;

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            aria-label="Back to dashboard"
            className="pressable -ml-1 grid h-10 w-10 place-items-center rounded-full text-ink-2"
          >
            <ArrowLeft size={22} />
          </Link>
          <div>
            <h1 className="text-[26px] font-bold tracking-tight">Subscriptions</h1>
            <p className="text-sm font-medium text-ink-2">Recurring bills, all in one place</p>
          </div>
        </div>
        <button
          onClick={() => setFormOpen(true)}
          aria-label="Add subscription"
          className="pressable grid h-10 w-10 place-items-center rounded-full bg-accent-soft text-accent"
        >
          <Plus size={20} strokeWidth={2.5} />
        </button>
      </header>

      <Card className="hero-card text-center !py-7">
        <p className="text-[12px] font-semibold uppercase tracking-widest text-white/55">
          Monthly recurring
        </p>
        <p className="mt-1 text-4xl font-bold tracking-tight">
          <AnimatedNumber value={monthlyTotal} />
        </p>
        <p className="mt-1 text-[13px] font-medium text-white/55">
          {data.subscriptions.length} active · {money(monthlyTotal * 12)} / year
        </p>
      </Card>

      {data.subscriptions.length === 0 ? (
        <EmptyState
          emoji="🔁"
          title="No subscriptions tracked"
          body="Add Netflix, Spotify, the gym — anything that bills you monthly — and never get surprised again."
        >
          <button
            onClick={() => setFormOpen(true)}
            className="pressable rounded-2xl bg-accent py-3.5 text-sm font-bold text-black/85"
          >
            Add a subscription
          </button>
        </EmptyState>
      ) : (
        <div className="space-y-3">
          {upcoming.map(({ sub, due, daysUntil }, i) => {
            const dueSoon = daysUntil <= 3;
            return (
              <motion.div
                key={sub.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              >
                <Card className="flex items-center gap-4 !p-4">
                  <button
                    onClick={() => setEditing(sub)}
                    className="flex min-w-0 flex-1 items-center gap-4 text-left"
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-surface-2 text-2xl">
                      {sub.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-bold">{sub.name}</span>
                      <span
                        className={`flex items-center gap-1 text-xs font-semibold ${
                          dueSoon ? "text-danger" : "text-ink-3"
                        }`}
                      >
                        {dueSoon && <Bell size={11} />}
                        {daysUntil === 0
                          ? "Due today"
                          : daysUntil === 1
                            ? "Due tomorrow"
                            : `Due ${format(due, "MMM d")} · in ${daysUntil} days`}
                      </span>
                    </span>
                    <span className="tnum text-[15px] font-bold">{money(sub.amount)}</span>
                  </button>
                  <button
                    onClick={() => {
                      paySubscription(sub.id);
                      setJustPaid(sub.id);
                      navigator.vibrate?.(10);
                      setTimeout(() => setJustPaid(null), 1800);
                    }}
                    aria-label={`Mark ${sub.name} paid`}
                    className={`pressable grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors ${
                      justPaid === sub.id
                        ? "bg-accent text-black/85"
                        : "bg-surface-2 text-ink-2"
                    }`}
                  >
                    <Check size={16} strokeWidth={2.8} />
                  </button>
                </Card>
              </motion.div>
            );
          })}
          <p className="px-2 text-center text-xs font-medium text-ink-3">
            Tap ✓ to log this month&apos;s payment as an expense
          </p>
        </div>
      )}

      <Sheet
        open={formOpen || !!editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit subscription" : "New subscription"}
      >
        <SubForm
          key={editing?.id ?? "new"}
          initial={editing ?? undefined}
          onSubmit={(sub) => {
            if (editing) updateSubscription(editing.id, sub);
            else addSubscription(sub);
            setFormOpen(false);
            setEditing(null);
          }}
          onDelete={
            editing
              ? () => {
                  deleteSubscription(editing.id);
                  setEditing(null);
                }
              : undefined
          }
        />
      </Sheet>
    </div>
  );
}

function SubForm({
  initial,
  onSubmit,
  onDelete,
}: {
  initial?: Subscription;
  onSubmit: (s: Omit<Subscription, "id">) => void;
  onDelete?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [emoji, setEmoji] = useState(initial?.emoji ?? "📺");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [dueDay, setDueDay] = useState(initial ? String(initial.dueDay) : "1");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const parsed = parseFloat(amount);
  const day = parseInt(dueDay, 10);
  const valid = name.trim().length > 0 && !isNaN(parsed) && parsed > 0 && day >= 1 && day <= 28;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        onSubmit({
          name: name.trim(),
          emoji,
          amount: Math.round(parsed * 100) / 100,
          dueDay: day,
          category: "subscriptions",
        });
      }}
      className="space-y-5"
    >
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1">
        {SUB_EMOJI.map((e) => (
          <button
            key={e}
            type="button"
            onClick={() => setEmoji(e)}
            className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-2xl transition-all ${
              emoji === e ? "bg-accent-soft ring-2 ring-accent" : "bg-surface-2"
            }`}
          >
            {e}
          </button>
        ))}
      </div>

      <input
        type="text"
        placeholder="Name (e.g. Netflix)"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full rounded-2xl bg-surface-2 px-4 py-3.5 text-[15px] outline-none placeholder:text-ink-3 focus:ring-2 focus:ring-accent/50"
      />

      <div className="flex gap-3">
        <div className="flex flex-1 items-center rounded-2xl bg-surface-2 px-4">
          <span className="text-ink-3">$</span>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            placeholder="Monthly cost"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="tnum w-full bg-transparent px-2 py-3.5 text-[15px] outline-none placeholder:text-ink-3"
          />
        </div>
        <div className="flex flex-1 items-center gap-2 rounded-2xl bg-surface-2 px-4">
          <span className="whitespace-nowrap text-[13px] font-medium text-ink-3">Due day</span>
          <input
            type="number"
            inputMode="numeric"
            min="1"
            max="28"
            value={dueDay}
            onChange={(e) => setDueDay(e.target.value)}
            className="tnum w-full bg-transparent py-3.5 text-[15px] outline-none"
          />
        </div>
      </div>
      <p className="-mt-3 px-1 text-[11px] font-medium text-ink-3">
        Day of the month (1–28) the payment is due
      </p>

      <button
        type="submit"
        disabled={!valid}
        className="pressable w-full rounded-2xl bg-accent py-4 text-[15px] font-bold text-black/85 disabled:opacity-35"
      >
        {initial ? "Save subscription" : "Add subscription"}
      </button>

      {onDelete && (
        <button
          type="button"
          onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
          className="pressable w-full rounded-2xl py-3 text-sm font-semibold text-danger"
        >
          {confirmDelete ? "Tap again to confirm delete" : "Delete subscription"}
        </button>
      )}
    </form>
  );
}
