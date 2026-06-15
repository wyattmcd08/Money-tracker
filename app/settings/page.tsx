"use client";

import {
  ChevronRight,
  Download,
  Moon,
  MonitorSmartphone,
  RefreshCw,
  Sparkles,
  Sun,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Card, PageSkeleton, PageTitle } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { ThemeMode } from "@/lib/types";

const THEMES: { id: ThemeMode; label: string; icon: typeof Moon }[] = [
  { id: "dark", label: "Dark", icon: Moon },
  { id: "light", label: "Light", icon: Sun },
  { id: "system", label: "Auto", icon: MonitorSmartphone },
];

export default function SettingsPage() {
  const { data, hydrated, updateSettings, loadDemoData, resetAll } = useStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const s = data.settings;

  if (!hydrated) return <PageSkeleton />;

  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lume-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const numberField = (
    label: string,
    value: number,
    onChange: (n: number) => void,
    hint?: string
  ) => (
    <label className="block">
      <span className="mb-1.5 block px-1 text-xs font-semibold uppercase tracking-wider text-ink-3">
        {label}
      </span>
      <div className="flex items-center rounded-2xl bg-surface-2 px-4">
        <span className="text-ink-3">$</span>
        <input
          type="number"
          inputMode="decimal"
          min="0"
          value={value === 0 ? "" : value}
          placeholder="0"
          onChange={(e) => {
            const n = parseFloat(e.target.value);
            onChange(isNaN(n) ? 0 : n);
          }}
          className="tnum w-full bg-transparent px-2 py-3.5 text-[15px] outline-none placeholder:text-ink-3"
        />
      </div>
      {hint && <span className="mt-1 block px-1 text-[11px] text-ink-3">{hint}</span>}
    </label>
  );

  return (
    <div className="space-y-6">
      <PageTitle title="Settings" subtitle="Make Lume yours" />

      {/* Profile */}
      <section>
        <Card className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block px-1 text-xs font-semibold uppercase tracking-wider text-ink-3">
              Your name
            </span>
            <input
              type="text"
              placeholder="What should we call you?"
              value={s.name}
              onChange={(e) => updateSettings({ name: e.target.value })}
              className="w-full rounded-2xl bg-surface-2 px-4 py-3.5 text-[15px] outline-none placeholder:text-ink-3 focus:ring-2 focus:ring-accent/50"
            />
          </label>
          {numberField(
            "Monthly budget",
            s.monthlyBudget,
            (n) => updateSettings({ monthlyBudget: n }),
            "Powers the budget bar, streaks, and your money score"
          )}
          {numberField(
            "Starting balance",
            s.startingBalance,
            (n) => updateSettings({ startingBalance: n }),
            "Your balance before any tracked transactions"
          )}
        </Card>
      </section>

      {/* Appearance */}
      <section>
        <Card>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-3">
            Appearance
          </p>
          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-surface-2 p-1.5">
            {THEMES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => updateSettings({ theme: id })}
                className={`pressable flex flex-col items-center gap-1 rounded-xl py-3 text-xs font-bold transition-colors ${
                  s.theme === id
                    ? "bg-bg-elevated text-accent shadow-md border border-edge"
                    : "text-ink-2"
                }`}
              >
                <Icon size={18} />
                {label}
              </button>
            ))}
          </div>
        </Card>
      </section>

      {/* Shortcuts */}
      <section>
        <Card className="!p-2">
          <Link
            href="/subscriptions"
            className="flex items-center gap-3 rounded-2xl px-3 py-3 active:bg-surface-2"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-sky-400/15 text-sky-400">
              <RefreshCw size={18} />
            </span>
            <span className="flex-1 text-[15px] font-semibold">Manage subscriptions</span>
            <ChevronRight size={18} className="text-ink-3" />
          </Link>
        </Card>
      </section>

      {/* Data */}
      <section>
        <Card className="!p-2">
          <button
            onClick={loadDemoData}
            className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left active:bg-surface-2"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-400/15 text-violet-400">
              <Sparkles size={18} />
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-semibold">Load demo data</span>
              <span className="text-xs text-ink-3">Replaces current data with a sample set</span>
            </span>
          </button>
          <button
            onClick={exportData}
            className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left active:bg-surface-2"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent-soft text-accent">
              <Download size={18} />
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-semibold">Export data</span>
              <span className="text-xs text-ink-3">Download everything as JSON</span>
            </span>
          </button>
          <button
            onClick={() => {
              if (confirmReset) {
                resetAll();
                setConfirmReset(false);
              } else {
                setConfirmReset(true);
                setTimeout(() => setConfirmReset(false), 4000);
              }
            }}
            className="flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left active:bg-surface-2"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-danger-soft text-danger">
              <Trash2 size={18} />
            </span>
            <span className="flex-1">
              <span className="block text-[15px] font-semibold text-danger">
                {confirmReset ? "Tap again to erase everything" : "Erase all data"}
              </span>
              <span className="text-xs text-ink-3">
                Deletes all transactions, goals, and subscriptions
              </span>
            </span>
          </button>
        </Card>
      </section>

      <p className="pb-2 text-center text-xs font-medium text-ink-3">
        Lume · your data never leaves this device
        <br />
        Add to Home Screen for the full app experience ✨
      </p>
    </div>
  );
}
