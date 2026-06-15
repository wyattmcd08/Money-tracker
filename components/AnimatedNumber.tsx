"use client";

import { useMotionValueEvent, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { money } from "@/lib/format";

interface AnimatedNumberProps {
  value: number;
  format?: (n: number) => string;
  className?: string;
}

/** Spring-animated counter with tabular figures */
export default function AnimatedNumber({
  value,
  format = money,
  className,
}: AnimatedNumberProps) {
  const spring = useSpring(0, { stiffness: 90, damping: 24, mass: 0.8 });
  const [display, setDisplay] = useState(() => format(0));

  useEffect(() => {
    spring.set(value);
  }, [value, spring]);

  useMotionValueEvent(spring, "change", (v) => setDisplay(format(v)));

  return <span className={`tnum ${className ?? ""}`}>{display}</span>;
}
