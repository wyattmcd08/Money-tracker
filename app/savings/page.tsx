"use client";

import { differenceInCalendarDays } from "date-fns";
import { motion } from "framer-motion";
import { Pencil, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import AnimatedNumber from "@/components/AnimatedNumber";
import ProgressRing from "@/components/ProgressRing";
import Sheet from "@/components/Sheet";
import { Card, EmptyState, PageSkeleton, PageTitle } from "@/components/ui";
import { totalSaved } from "@/lib/analytics";
import { fromISODate, money, moneyAuto, todayISO } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Goal } from "@/lib/types";

const GOAL_COLORS = ["#34D399", "#2DD4BF", "#A78BFA", "#F472B6", "#FBBF24", "#38BDF8"];
const GOAL_EMOJI = ["🎯", "🚗", "🏝️", "🛟", "💻", "📈", "🏠", "💍", "🎸", "✈️"];

export default function SavingsPage() {
  const { data, hydrated, addGoal, updateGoal, deleteGoal, addToGoal } = useStore();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Goal | null>(null);
  const [funding, setFunding] = useState<Goal | null>(null);

  const saved = useMemo(() => totalSaved(data.transactions), [data.transactions]);

  if (!hydrated) return <PageSkeleton />;

  const goals = data.goals;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between">
        <PageTitle title="Savings" subtitle="Build the future you" />
        <button
          onClick={() => setFormOpen(true)}
          aria-label="New goal"
          className="pressable mt-1 grid h-10 w-10 place-items-center rounded-full bg-accent-soft text-accent"
        >
          <Plus size={20} strokeWidth={2.5} />
        </button>
      </div>

      {/* Total saved hero */}
      <Card className="hero-card !border-white/10 text-center !py-7">
        <p className="text-[12px] font-semibold uppercase tracking-widest text-white/55">
          Total set aside
        </p>
        <p className="mt-1 text-4xl font-bold tracking-tight">
          <AnimatedNumber value={saved} />
        </p>
        <p className="mt-1 text-[13px] font-medium text-white/55">
          savings + investments, all time
        </p>
      </Card>

      {goals.length === 0 ? (
        <EmptyState
          emoji="🎯"
          title="No goals yet"
          body="Create a goal — a car fund, a trip, an emergency cushion — and watch the ring fill up."
        >
          <button
            onClick={() => setFormOpen(true)}
            className="pressable rounded-2xl bg-accent py-3.5 text-sm font-bold text-black/85"
          >
            Create a goal
          </button>
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {goals.map((g, i) => {
            const p = g.target > 0 ? Math.min(1, g.saved / g.target) : 0;
            const daysLeft = g.deadline
              ? differenceInCalendarDays(fromISODate(g.deadline), new Date())
              : null;
            return (
              <motion.div
                key={g.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <Card className="flex items-center gap-5">
                  <ProgressRing progress={p} size={88} strokeWidth={8} color={g.color}>
                    <span className="text-2xl">{g.emoji}</span>
                  </ProgressRing>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[16px] font-bold">{g.name}</p>
                      <button
                        onClick={() => setEditing(g)}
                        aria-label={`Edit ${g.name}`}
                        className="pressable grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-2 text-ink-2"
                      >
                        <Pencil size={14} />
                      </button>
                    </div>
                    <p className="tnum mt-0.5 text-sm font-semibold text-ink-2">
                      {money(g.saved)}{" "}
                      <span className="font-medium text-ink-3">of {moneyAuto(g.target)}</span>
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <span
                        className="tnum rounded-full px-2 py-0.5 text-[11px] font-bold"
                        style={{ background: `${g.color}22`, color: g.color }}
                      >
                        {Math.round(p * 100)}%
                      </span>
                      {daysLeft !== null && (
                        <span className="text-[11px] font-medium text-ink-3">
                          {daysLeft >= 0 ? `${daysLeft} days left` : "past deadline"}
                        </span>
                      )}
                      {p >= 1 && (
                        <span className="text-[11px] font-bold text-accent">Reached! 🎉</span>
                      )}
                    </div>
                    <button
                      onClick={() => setFunding(g)}
                      className="pressable mt-2.5 rounded-xl bg-accent-soft px-3.5 py-1.5 text-[12px] font-bold text-accent"
                    >
                      + Add funds
                    </button>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Create / edit goal */}
      <Sheet
        open={formOpen || !!editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        title={editing ? "Edit goal" : "New goal"}
      >
        <GoalForm
          key={editing?.id ?? "new"}
          initial={editing ?? undefined}
          onSubmit={(goal) => {
            if (editing) updateGoal(editing.id, goal);
            else addGoal(goal);
            setFormOpen(false);
            setEditing(null);
          }}
          onDelete={
            editing
              ? () => {
                  deleteGoal(editing.id);
                  setEditing(null);
                }
              : undefined
          }
        />
      </Sheet>

      {/* Add funds */}
      <Sheet open={!!funding} onClose={() => setFunding(null)} title={`Add to ${funding?.name}`}>
        {funding && (
          <FundForm
            goal={funding}
            onSubmit={(amount) => {
              addToGoal(funding.id, amount);
              setFunding(null);
            }}
          />
        )}
      </Sheet>
    </div>
  );
}

function GoalForm({
  initial,
  onSubmit,
  onDelete,
}: {
  initial?: Goal;
  onSubmit: (g: Omit<Goal, "id">) => void;
  onDelete?: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [emoji, setEmoji] = useState(initial?.emoji ?? "🎯");
  const [target, setTarget] = useState(initial ? String(initial.target) : "");
  const [deadline, setDeadline] = useState(initial?.deadline ?? "");
  const [color, setColor] = useState(initial?.color ?? GOAL_COLORS[0]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const parsedTarget = parseFloat(target);
  const valid = name.trim().length > 0 && !isNaN(parsedTarget) && parsedTarget > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        onSubmit({
          name: name.trim(),
          emoji,
          target: parsedTarget,
          saved: initial?.saved ?? 0,
          deadline: deadline || undefined,
          color,
        });
      }}
      className="space-y-5"
    >
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1">
        {GOAL_EMOJI.map((e) => (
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
        placeholder="Goal name (e.g. Vacation fund)"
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
            step="1"
            placeholder="Target"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
            className="tnum w-full bg-transparent px-2 py-3.5 text-[15px] outline-none placeholder:text-ink-3"
          />
        </div>
        <input
          type="date"
          value={deadline}
          min={todayISO()}
          onChange={(e) => setDeadline(e.target.value)}
          className="flex-1 rounded-2xl bg-surface-2 px-4 py-3 text-[15px] outline-none focus:ring-2 focus:ring-accent/50"
        />
      </div>

      <div className="flex gap-2.5">
        {GOAL_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={`Color ${c}`}
            onClick={() => setColor(c)}
            className="h-9 w-9 rounded-full transition-transform"
            style={{
              background: c,
              transform: color === c ? "scale(1.18)" : "scale(1)",
              boxShadow: color === c ? `0 0 0 3px var(--bg), 0 0 0 5px ${c}` : "none",
            }}
          />
        ))}
      </div>

      <button
        type="submit"
        disabled={!valid}
        className="pressable w-full rounded-2xl bg-accent py-4 text-[15px] font-bold text-black/85 disabled:opacity-35"
      >
        {initial ? "Save goal" : "Create goal"}
      </button>

      {onDelete && (
        <button
          type="button"
          onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}
          className="pressable w-full rounded-2xl py-3 text-sm font-semibold text-danger"
        >
          {confirmDelete ? "Tap again to confirm delete" : "Delete goal"}
        </button>
      )}
    </form>
  );
}

function FundForm({ goal, onSubmit }: { goal: Goal; onSubmit: (amount: number) => void }) {
  const [amount, setAmount] = useState("");
  const parsed = parseFloat(amount);
  const valid = !isNaN(parsed) && parsed > 0;
  const remaining = Math.max(0, goal.target - goal.saved);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) onSubmit(Math.round(parsed * 100) / 100);
      }}
      className="space-y-5"
    >
      <div className="flex items-baseline justify-center gap-1 py-2">
        <span className="text-3xl font-semibold text-ink-2">$</span>
        <input
          autoFocus
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="tnum w-44 bg-transparent text-center text-5xl font-bold tracking-tight outline-none placeholder:text-ink-3"
        />
      </div>

      <div className="flex justify-center gap-2">
        {[25, 50, 100, remaining]
          .filter((v, i, arr) => v > 0 && arr.indexOf(v) === i)
          .map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setAmount(String(Math.round(v * 100) / 100))}
              className="pressable rounded-full bg-surface-2 px-4 py-2 text-[13px] font-bold text-ink-2"
            >
              {v === remaining ? `Finish (${money(v)})` : `$${v}`}
            </button>
          ))}
      </div>

      <p className="text-center text-xs font-medium text-ink-3">
        Logged as a Savings transaction · {money(goal.saved)} of {moneyAuto(goal.target)} so far
      </p>

      <button
        type="submit"
        disabled={!valid}
        className="pressable w-full rounded-2xl bg-accent py-4 text-[15px] font-bold text-black/85 disabled:opacity-35"
      >
        Add {valid ? money(parsed) : "funds"}
      </button>
    </form>
  );
}
