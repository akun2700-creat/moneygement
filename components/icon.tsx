import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  Banknote,
  Bitcoin,
  Briefcase,
  Building2,
  Bus,
  Car,
  Circle,
  Coffee,
  Coins,
  CreditCard,
  Film,
  Gem,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Laptop,
  MoreHorizontal,
  PieChart,
  PiggyBank,
  Plane,
  Plus,
  Receipt,
  Repeat,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  TrendingDown,
  TrendingUp,
  Users,
  UtensilsCrossed,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<string, LucideIcon> = {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  Banknote,
  Bitcoin,
  Briefcase,
  Building2,
  Bus,
  Car,
  Coffee,
  Coins,
  CreditCard,
  Film,
  Gem,
  Gift,
  GraduationCap,
  HeartPulse,
  Home,
  Landmark,
  Laptop,
  MoreHorizontal,
  PieChart,
  PiggyBank,
  Plane,
  Plus,
  Receipt,
  Repeat,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  TrendingDown,
  TrendingUp,
  Users,
  UtensilsCrossed,
  Wallet,
  Zap,
};

/** Curated icon list for category/account pickers. */
export const ICON_NAMES = Object.keys(ICONS);

export function Icon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Cmp = ICONS[name] ?? Circle;
  return <Cmp className={cn("size-4", className)} />;
}
