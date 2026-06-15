import type { Metadata, Viewport } from "next";
import { StoreProvider } from "@/lib/store";
import AppShell from "@/components/AppShell";
import "./globals.css";

// next/metadata does not prefix basePath, so do it ourselves for GitHub Pages
const base = process.env.GITHUB_ACTIONS ? "/Money-tracker" : "";

export const metadata: Metadata = {
  title: "Lume — Money, made light",
  description:
    "A premium personal finance tracker. Spending, savings goals, subscriptions, and beautiful analytics.",
  manifest: `${base}/manifest.json`,
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Lume",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#07090F" },
    { media: "(prefers-color-scheme: light)", color: "#F4F5F7" },
  ],
};

// Apply the saved theme before paint to avoid a light/dark flash
const themeScript = `
try {
  var s = JSON.parse(localStorage.getItem("lume.data.v1") || "{}").settings;
  var t = (s && s.theme) || "dark";
  var dark = t === "dark" || (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
} catch (e) {
  document.documentElement.classList.add("dark");
}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="antialiased">
        <div className="app-glow" aria-hidden />
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
