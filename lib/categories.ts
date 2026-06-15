import {
  Car,
  Clapperboard,
  Fuel,
  LucideIcon,
  PiggyBank,
  Plane,
  RefreshCw,
  Shapes,
  ShoppingBag,
  TrendingUp,
  UtensilsCrossed,
} from "lucide-react";
import type { CategoryId } from "./types";

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  icon: LucideIcon;
  /** Solid accent color */
  color: string;
  /** Gradient stops for charts */
  gradient: [string, string];
}

export const CATEGORIES: CategoryMeta[] = [
  { id: "food", label: "Food", icon: UtensilsCrossed, color: "#FB923C", gradient: ["#FDBA74", "#F97316"] },
  { id: "gas", label: "Gas", icon: Fuel, color: "#F472B6", gradient: ["#F9A8D4", "#EC4899"] },
  { id: "shopping", label: "Shopping", icon: ShoppingBag, color: "#A78BFA", gradient: ["#C4B5FD", "#8B5CF6"] },
  { id: "entertainment", label: "Entertainment", icon: Clapperboard, color: "#F87171", gradient: ["#FCA5A5", "#EF4444"] },
  { id: "subscriptions", label: "Subscriptions", icon: RefreshCw, color: "#60A5FA", gradient: ["#93C5FD", "#3B82F6"] },
  { id: "car", label: "Car", icon: Car, color: "#FBBF24", gradient: ["#FDE68A", "#F59E0B"] },
  { id: "travel", label: "Travel", icon: Plane, color: "#2DD4BF", gradient: ["#5EEAD4", "#14B8A6"] },
  { id: "savings", label: "Savings", icon: PiggyBank, color: "#4ADE80", gradient: ["#86EFAC", "#22C55E"] },
  { id: "investments", label: "Investments", icon: TrendingUp, color: "#34D399", gradient: ["#6EE7B7", "#10B981"] },
  { id: "misc", label: "Misc", icon: Shapes, color: "#94A3B8", gradient: ["#CBD5E1", "#64748B"] },
];

export const CATEGORY_MAP: Record<CategoryId, CategoryMeta> = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryId, CategoryMeta>;

export const INCOME_COLOR = "#4ADE80";
export const INCOME_GRADIENT: [string, string] = ["#86EFAC", "#22C55E"];
