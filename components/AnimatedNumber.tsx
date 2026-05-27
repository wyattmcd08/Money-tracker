'use client';
import { useEffect, useRef, useState } from 'react';

interface Props {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}

export default function AnimatedNumber({
  value,
  duration = 1000,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
}: Props) {
  const [display, setDisplay] = useState(0);
  const startTime = useRef<number | null>(null);
  const startValue = useRef(0);
  const rafId = useRef<number | null>(null);

  useEffect(() => {
    startValue.current = display;
    startTime.current = null;

    const animate = (timestamp: number) => {
      if (!startTime.current) startTime.current = timestamp;
      const progress = Math.min((timestamp - startTime.current) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease out cubic
      setDisplay(startValue.current + (value - startValue.current) * eased);
      if (progress < 1) {
        rafId.current = requestAnimationFrame(animate);
      } else {
        setDisplay(value);
      }
    };

    rafId.current = requestAnimationFrame(animate);
    return () => {
      if (rafId.current) cancelAnimationFrame(rafId.current);
    };
  }, [value]);

  const formatted = display.toFixed(decimals);
  const parts = formatted.split('.');
  const intStr = parseInt(parts[0]).toLocaleString();
  const decStr = parts[1] ? `.${parts[1]}` : '';

  return (
    <span className={className}>
      {prefix}
      {intStr}
      {decStr}
      {suffix}
    </span>
  );
}
