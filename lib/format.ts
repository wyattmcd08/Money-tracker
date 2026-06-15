const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
});

const usdWhole = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export function money(n: number): string {
  return usd.format(n);
}

/** Compact currency for chart axes and tight spaces: $1.2k */
export function moneyCompact(n: number): string {
  if (Math.abs(n) >= 1000) {
    const v = n / 1000;
    return `$${v % 1 === 0 ? v : v.toFixed(1)}k`;
  }
  return usdWhole.format(n);
}

/** Currency without cents when the value is a whole number */
export function moneyAuto(n: number): string {
  return n % 1 === 0 ? usdWhole.format(n) : usd.format(n);
}

export function pct(n: number): string {
  return `${Math.round(n)}%`;
}

export function uid(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

/** Local date as yyyy-MM-dd (avoids UTC shifting from toISOString) */
export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

/** Parse yyyy-MM-dd as a local date */
export function fromISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}
