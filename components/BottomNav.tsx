"use client";

import { motion } from "framer-motion";
import { ChartPie, House, ReceiptText, Settings, Target } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Home", icon: House },
  { href: "/spending", label: "Spending", icon: ReceiptText },
  { href: "/analytics", label: "Analytics", icon: ChartPie },
  { href: "/savings", label: "Savings", icon: Target },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="glass-nav fixed inset-x-0 bottom-0 z-40 pb-safe">
      <div className="mx-auto grid max-w-lg grid-cols-5">
        {TABS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className="relative flex flex-col items-center gap-1 pb-2 pt-3"
            >
              {active && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute -top-px h-0.5 w-10 rounded-full bg-accent"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <Icon
                size={22}
                strokeWidth={active ? 2.4 : 2}
                className={active ? "text-accent" : "text-ink-3"}
              />
              <span
                className={`text-[10px] font-semibold ${
                  active ? "text-ink" : "text-ink-3"
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
