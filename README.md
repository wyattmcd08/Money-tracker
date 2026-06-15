# Lume — Money, made light

A premium, mobile-first personal finance tracker that feels like a native iPhone app. Built for clarity and motivation, not spreadsheets.

![Lume](public/icon-512.png)

## Highlights

- **Home dashboard** — animated balance, income/spent, budget ring, money score, on-budget streak, weekly trend, smart insights, upcoming bills, savings goals, and recent activity.
- **Spending** — add / edit / delete transactions, ten color-coded categories with icons, day-grouped list, search, type & category filters, swipe-to-delete, recurring flags.
- **Analytics** — gradient donut breakdown, daily-spend trend, income-vs-expense bars, savings-growth curve, week-over-week comparison, and a spending heatmap calendar.
- **Savings** — multiple goals with progress rings, targets, deadlines, quick "add funds", and a running total set aside.
- **Subscriptions & bills** — recurring tracker with due dates, reminder indicators, monthly/yearly totals, and one-tap "mark paid".
- **Premium UX** — dark/light/auto themes, glassmorphism, spring animations, bottom navigation, floating quick-add, skeleton loading, haptic-style feedback, and full PWA / Add-to-Home-Screen support.

## Tech

- **Next.js 16** (App Router, static export) + **React 19**
- **Tailwind CSS v4**
- **Framer Motion** for animation & gestures
- **Recharts** for charts
- **date-fns** for date math
- **lucide-react** icons
- Data persists locally in `localStorage` — nothing leaves the device.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

Open the app and tap **Load demo data** (home screen or Settings) to explore with a realistic sample dataset.

## Scripts

```bash
npm run build              # static export to ./out
node scripts/gen-icons.mjs # regenerate PWA icons (no dependencies)
```

## Deployment

`next.config.ts` is configured for static export. The included GitHub Actions workflow builds and deploys to GitHub Pages (with the correct `basePath`) on push.
