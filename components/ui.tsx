"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";

/** Section heading with optional "See all" link */
export function SectionHeader({
  title,
  href,
  action,
}: {
  title: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="mb-3 flex items-center justify-between px-1">
      <h2 className="text-[17px] font-bold tracking-tight">{title}</h2>
      {href && (
        <Link
          href={href}
          className="flex items-center gap-0.5 text-[13px] font-semibold text-accent"
        >
          {action ?? "See all"}
          <ChevronRight size={15} />
        </Link>
      )}
    </div>
  );
}

export function Card({
  children,
  className = "",
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  const cls = `card p-5 ${onClick ? "pressable w-full text-left" : ""} ${className}`;
  if (onClick)
    return (
      <button type="button" onClick={onClick} className={cls}>
        {children}
      </button>
    );
  return <div className={cls}>{children}</div>;
}

export function EmptyState({
  emoji,
  title,
  body,
  children,
}: {
  emoji: string;
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-10 text-center">
      <span className="text-4xl">{emoji}</span>
      <p className="text-[17px] font-bold">{title}</p>
      <p className="max-w-xs text-sm leading-relaxed text-ink-2">{body}</p>
      {children && <div className="mt-3 flex flex-col gap-2.5 self-stretch">{children}</div>}
    </div>
  );
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <header className="mb-5 px-1">
      <h1 className="text-[28px] font-bold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-0.5 text-sm font-medium text-ink-2">{subtitle}</p>}
    </header>
  );
}

/** Hydration placeholder */
export function PageSkeleton() {
  return (
    <div className="space-y-4">
      <div className="skeleton h-9 w-44" />
      <div className="skeleton h-44 w-full !rounded-3xl" />
      <div className="grid grid-cols-2 gap-3">
        <div className="skeleton h-24 !rounded-3xl" />
        <div className="skeleton h-24 !rounded-3xl" />
      </div>
      <div className="skeleton h-64 w-full !rounded-3xl" />
    </div>
  );
}
