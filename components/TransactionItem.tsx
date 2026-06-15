"use client";

import { motion, useAnimationControls, useMotionValue, useTransform } from "framer-motion";
import { ArrowDownLeft, RefreshCw, Trash2 } from "lucide-react";
import { CATEGORY_MAP } from "@/lib/categories";
import { money } from "@/lib/format";
import type { Transaction } from "@/lib/types";

interface TransactionItemProps {
  tx: Transaction;
  onTap?: () => void;
  onDelete?: () => void;
}

/** Row with swipe-left-to-delete and tap-to-edit. The delete layer only
 *  reveals as you drag, so it never bleeds through at rest. */
export default function TransactionItem({ tx, onTap, onDelete }: TransactionItemProps) {
  const controls = useAnimationControls();
  const x = useMotionValue(0);
  const revealOpacity = useTransform(x, [-90, -24, 0], [1, 0.4, 0]);
  const iconScale = useTransform(x, [-90, -36, 0], [1, 0.7, 0.4]);
  const meta = CATEGORY_MAP[tx.category];
  const Icon = meta.icon;
  const isIncome = tx.type === "income";

  return (
    <div className="relative overflow-hidden rounded-2xl">
      {onDelete && (
        <motion.div
          aria-hidden
          style={{ opacity: revealOpacity }}
          className="absolute inset-y-0 right-0 flex w-24 items-center justify-center rounded-2xl bg-danger"
        >
          <motion.span style={{ scale: iconScale }}>
            <Trash2 size={20} className="text-white" />
          </motion.span>
        </motion.div>
      )}
      <motion.button
        type="button"
        drag={onDelete ? "x" : false}
        dragConstraints={{ left: -96, right: 0 }}
        dragElastic={{ left: 0.12, right: 0 }}
        style={{ x }}
        animate={controls}
        onDragEnd={(_, info) => {
          if (info.offset.x < -64 || info.velocity.x < -500) {
            navigator.vibrate?.(15);
            onDelete?.();
          } else {
            controls.start({ x: 0, transition: { type: "spring", stiffness: 500, damping: 36 } });
          }
        }}
        onClick={onTap}
        className="relative flex w-full items-center gap-3.5 rounded-2xl px-1 py-2.5 text-left transition-colors active:bg-surface-2"
      >
        <span
          className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px]"
          style={{ background: isIncome ? "rgba(74,222,128,0.14)" : `${meta.color}1f` }}
        >
          {isIncome ? (
            <ArrowDownLeft size={20} className="text-accent" />
          ) : (
            <Icon size={20} style={{ color: meta.color }} />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5 truncate text-[15px] font-semibold">
            {tx.note || (isIncome ? "Income" : meta.label)}
            {tx.recurring && <RefreshCw size={11} className="shrink-0 text-ink-3" />}
          </span>
          <span className="block text-xs text-ink-3">{isIncome ? "Income" : meta.label}</span>
        </span>
        <span className={`tnum text-[15px] font-bold ${isIncome ? "text-accent" : "text-ink"}`}>
          {isIncome ? "+" : "−"}
          {money(tx.amount)}
        </span>
      </motion.button>
    </div>
  );
}
