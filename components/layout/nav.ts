import {
  CreditCard,
  Flag,
  LayoutDashboard,
  LineChart,
  PieChart,
  PiggyBank,
  Receipt,
  Repeat,
  Settings2,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

// Primary "Menu" group.
export const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transaksi", icon: Receipt },
  { href: "/accounts", label: "Akun & Dompet", icon: CreditCard },
  { href: "/budgets", label: "Budget", icon: PiggyBank },
  { href: "/analytics", label: "Analitik", icon: PieChart },
  { href: "/networth", label: "Net Worth", icon: LineChart },
  { href: "/goals", label: "Tujuan", icon: Flag },
  { href: "/recurring", label: "Berulang", icon: Repeat },
];

// Secondary "Lainnya" group.
export const SECONDARY_NAV: NavItem[] = [
  { href: "/settings", label: "Pengaturan", icon: Settings2 },
];

// Primary destinations shown in the mobile bottom bar (max 4 + center FAB).
export const MOBILE_PRIMARY: NavItem[] = [
  { href: "/dashboard", label: "Beranda", icon: LayoutDashboard },
  { href: "/transactions", label: "Transaksi", icon: Receipt },
  { href: "/budgets", label: "Budget", icon: PiggyBank },
  { href: "/analytics", label: "Analitik", icon: PieChart },
];
