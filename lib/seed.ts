import type {
  AppData,
  Account,
  Asset,
  Budget,
  Category,
  Goal,
  Liability,
  NetWorthSnapshot,
  RecurringRule,
  Transaction,
} from "./types";
import { toISODate, todayISO } from "./format";
import { nextOnOrAfter } from "./recurring";

// Default Indonesian category set ------------------------------------------

interface CatSeed {
  id: string;
  name: string;
  kind: "income" | "expense";
  icon: string;
  color: string;
}

export const DEFAULT_CATEGORIES: CatSeed[] = [
  // income
  { id: "cat_salary", name: "Gaji", kind: "income", icon: "Banknote", color: "#10b981" },
  { id: "cat_freelance", name: "Freelance", kind: "income", icon: "Laptop", color: "#06b6d4" },
  { id: "cat_business", name: "Bisnis", kind: "income", icon: "Briefcase", color: "#8b5cf6" },
  { id: "cat_gift", name: "Hadiah", kind: "income", icon: "Gift", color: "#ec4899" },
  { id: "cat_invreturn", name: "Hasil Investasi", kind: "income", icon: "TrendingUp", color: "#22c55e" },
  { id: "cat_other_income", name: "Pemasukan Lain", kind: "income", icon: "Plus", color: "#64748b" },
  // expense
  { id: "cat_food", name: "Makan & Minum", kind: "expense", icon: "UtensilsCrossed", color: "#f97316" },
  { id: "cat_transport", name: "Transportasi", kind: "expense", icon: "Car", color: "#3b82f6" },
  { id: "cat_rent", name: "Sewa / Kos", kind: "expense", icon: "Home", color: "#a855f7" },
  { id: "cat_utilities", name: "Tagihan", kind: "expense", icon: "Zap", color: "#eab308" },
  { id: "cat_shopping", name: "Belanja", kind: "expense", icon: "ShoppingBag", color: "#ef4444" },
  { id: "cat_health", name: "Kesehatan", kind: "expense", icon: "HeartPulse", color: "#14b8a6" },
  { id: "cat_entertainment", name: "Hiburan", kind: "expense", icon: "Film", color: "#d946ef" },
  { id: "cat_education", name: "Pendidikan", kind: "expense", icon: "GraduationCap", color: "#0ea5e9" },
  { id: "cat_subscription", name: "Langganan", kind: "expense", icon: "Repeat", color: "#f43f5e" },
  { id: "cat_travel", name: "Liburan", kind: "expense", icon: "Plane", color: "#06b6d4" },
  { id: "cat_family", name: "Keluarga", kind: "expense", icon: "Users", color: "#84cc16" },
  { id: "cat_debt", name: "Utang & Cicilan", kind: "expense", icon: "Receipt", color: "#dc2626" },
  { id: "cat_other_expense", name: "Pengeluaran Lain", kind: "expense", icon: "MoreHorizontal", color: "#64748b" },
];

export function defaultCategories(): Category[] {
  return DEFAULT_CATEGORIES.map((c) => ({ ...c, isDefault: true }));
}

// Demo account set ----------------------------------------------------------

function demoAccounts(createdAt: string): Account[] {
  return [
    { id: "acc_bca", name: "BCA", type: "bank", initialBalance: 4_000_000, currency: "IDR", icon: "Landmark", color: "#1e40af", isArchived: false, createdAt },
    { id: "acc_gopay", name: "GoPay", type: "ewallet", initialBalance: 750_000, currency: "IDR", icon: "Wallet", color: "#0ea5e9", isArchived: false, createdAt },
    { id: "acc_cash", name: "Tunai", type: "cash", initialBalance: 500_000, currency: "IDR", icon: "Banknote", color: "#16a34a", isArchived: false, createdAt },
    { id: "acc_bibit", name: "Bibit", type: "investment", initialBalance: 2_000_000, currency: "IDR", icon: "TrendingUp", color: "#7c3aed", isArchived: false, createdAt },
  ];
}

// Transaction generation ----------------------------------------------------

interface TxTemplate {
  day: number;
  type: Transaction["type"];
  amount: number;
  accountId: string;
  toAccountId?: string;
  categoryId?: string;
  notes: string;
  tags?: string[];
  recurring?: boolean;
}

function monthlyTemplates(monthIndex: number, isCurrent: boolean): TxTemplate[] {
  const base: TxTemplate[] = [
    { day: 1, type: "income", amount: 8_000_000, accountId: "acc_bca", categoryId: "cat_salary", notes: "Gaji bulanan", tags: ["gaji"], recurring: true },
    { day: 2, type: "expense", amount: 2_000_000, accountId: "acc_bca", categoryId: "cat_rent", notes: "Bayar kos", tags: ["kos"], recurring: true },
    { day: 3, type: "expense", amount: 65_000, accountId: "acc_bca", categoryId: "cat_subscription", notes: "Netflix", tags: ["subscription"], recurring: true },
    { day: 3, type: "expense", amount: 54_000, accountId: "acc_bca", categoryId: "cat_subscription", notes: "Spotify", tags: ["subscription"], recurring: true },
    { day: 5, type: "expense", amount: 350_000, accountId: "acc_bca", categoryId: "cat_utilities", notes: "Internet & listrik", tags: ["tagihan"], recurring: true },
    { day: 5, type: "transfer", amount: 500_000, accountId: "acc_bca", toAccountId: "acc_bibit", notes: "Top up reksa dana", tags: ["investasi"], recurring: true },
    { day: 1, type: "transfer", amount: 600_000, accountId: "acc_bca", toAccountId: "acc_gopay", notes: "Top up GoPay", tags: ["ewallet"], recurring: true },
    { day: 1, type: "transfer", amount: 200_000, accountId: "acc_bca", toAccountId: "acc_cash", notes: "Tarik tunai", tags: ["cash"], recurring: true },
    { day: 7, type: "expense", amount: 120_000, accountId: "acc_cash", categoryId: "cat_food", notes: "Belanja mingguan" },
    { day: 9, type: "expense", amount: 250_000, accountId: "acc_bca", categoryId: "cat_shopping", notes: "Belanja online" },
    { day: 12, type: "expense", amount: 90_000, accountId: "acc_gopay", categoryId: "cat_entertainment", notes: "Nonton bioskop" },
    { day: 14, type: "expense", amount: 150_000, accountId: "acc_bca", categoryId: "cat_health", notes: "Vitamin & apotek" },
    { day: 16, type: "expense", amount: 220_000, accountId: "acc_gopay", categoryId: "cat_food", notes: "Makan di luar" },
    { day: 18, type: "debt", amount: 400_000, accountId: "acc_bca", categoryId: "cat_debt", notes: "Cicilan paylater", tags: ["paylater"], recurring: true },
    { day: 20, type: "expense", amount: 75_000, accountId: "acc_gopay", categoryId: "cat_transport", notes: "Gojek mingguan" },
  ];

  // Variable freelance income on alternate months
  if (monthIndex % 2 === 0) {
    base.push({ day: 15, type: "income", amount: 1_500_000, accountId: "acc_bca", categoryId: "cat_freelance", notes: "Project freelance" });
  }

  if (isCurrent) {
    // The explicit demo items from the brief, dated early in the month.
    base.push(
      { day: 4, type: "expense", amount: 45_000, accountId: "acc_gopay", categoryId: "cat_food", notes: "Makan siang" },
      { day: 6, type: "expense", amount: 32_000, accountId: "acc_gopay", categoryId: "cat_food", notes: "Kopi" },
      { day: 8, type: "expense", amount: 28_000, accountId: "acc_gopay", categoryId: "cat_transport", notes: "Gojek ke kantor" },
    );
  }
  return base;
}

function buildTransactions(now: Date): Transaction[] {
  const txs: Transaction[] = [];
  let n = 0;
  const monthsBack = 5;
  for (let i = monthsBack; i >= 0; i--) {
    const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const isCurrent = i === 0;
    const monthIndex = monthDate.getMonth();
    for (const t of monthlyTemplates(monthIndex, isCurrent)) {
      // Don't create transactions in the future for the current month.
      if (isCurrent && t.day > now.getDate()) continue;
      const date = new Date(monthDate.getFullYear(), monthDate.getMonth(), t.day);
      const iso = toISODate(date);
      txs.push({
        id: `txn_${n++}`,
        type: t.type,
        amount: t.amount,
        accountId: t.accountId,
        toAccountId: t.toAccountId ?? null,
        categoryId: t.categoryId ?? null,
        occurredOn: iso,
        notes: t.notes,
        tags: t.tags ?? [],
        paymentMethod: undefined,
        isRecurring: t.recurring ?? false,
        createdAt: new Date(date).toISOString(),
      });
    }
  }
  // newest first
  return txs.sort((a, b) => (a.occurredOn < b.occurredOn ? 1 : -1));
}

function demoBudgets(now: Date): Budget[] {
  const period = toISODate(new Date(now.getFullYear(), now.getMonth(), 1));
  return [
    { id: "bud_food", categoryId: "cat_food", periodMonth: period, limitAmount: 1_500_000 },
    { id: "bud_transport", categoryId: "cat_transport", periodMonth: period, limitAmount: 700_000 },
    { id: "bud_shopping", categoryId: "cat_shopping", periodMonth: period, limitAmount: 1_000_000 },
    { id: "bud_subscription", categoryId: "cat_subscription", periodMonth: period, limitAmount: 300_000 },
    { id: "bud_entertainment", categoryId: "cat_entertainment", periodMonth: period, limitAmount: 400_000 },
  ];
}

function demoAssets(): Asset[] {
  return [
    { id: "ast_gold", name: "Emas Antam 5gr", type: "gold", currentValue: 6_200_000, purchaseValue: 5_500_000, acquiredOn: "2025-03-12", notes: "Logam mulia" },
    { id: "ast_stock", name: "Portofolio Saham IDX", type: "stocks", currentValue: 4_300_000, purchaseValue: 4_000_000, acquiredOn: "2025-06-01" },
  ];
}

function demoLiabilities(): Liability[] {
  return [
    { id: "lia_paylater", name: "Paylater", type: "paylater", balance: 1_200_000, monthlyPayment: 400_000 },
    { id: "lia_cc", name: "Kartu Kredit", type: "credit_card", balance: 850_000, monthlyPayment: 300_000 },
  ];
}

function demoGoals(now: Date): Goal[] {
  const plus = (m: number) =>
    toISODate(new Date(now.getFullYear(), now.getMonth() + m, 1));
  return [
    { id: "goal_emergency", name: "Dana Darurat", targetAmount: 30_000_000, currentAmount: 9_500_000, deadline: plus(12), accountId: "acc_bca", color: "#10b981" },
    { id: "goal_laptop", name: "Beli Laptop", targetAmount: 18_000_000, currentAmount: 5_200_000, deadline: plus(6), accountId: "acc_bibit", color: "#3b82f6" },
    { id: "goal_bali", name: "Liburan Bali", targetAmount: 8_000_000, currentAmount: 2_000_000, deadline: plus(4), accountId: "acc_gopay", color: "#06b6d4" },
  ];
}

function demoSnapshots(now: Date): NetWorthSnapshot[] {
  const snaps: NetWorthSnapshot[] = [];
  for (let i = 5; i >= 1; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const step = 5 - i; // 0..4
    snaps.push({
      id: `snap_${i}`,
      capturedOn: toISODate(d),
      totalAssets: 16_000_000 + step * 1_400_000,
      totalLiabilities: 3_200_000 - step * 220_000,
    });
  }
  return snaps;
}

function demoRecurring(now: Date): RecurringRule[] {
  const start = toISODate(new Date(now.getFullYear(), now.getMonth(), 1));
  const ref = todayISO();
  const mk = (
    partial: Omit<RecurringRule, "id" | "nextDueOn" | "startDate" | "frequency">,
    id: string,
  ): RecurringRule => ({
    ...partial,
    id,
    frequency: "monthly",
    startDate: start,
    nextDueOn: nextOnOrAfter(start, "monthly", ref),
  });
  return [
    mk(
      { type: "income", amount: 8_000_000, accountId: "acc_bca", categoryId: "cat_salary", autoCreate: true, notes: "Gaji bulanan", endDate: null, toAccountId: null },
      "rec_salary",
    ),
    mk(
      { type: "expense", amount: 2_000_000, accountId: "acc_bca", categoryId: "cat_rent", autoCreate: true, notes: "Bayar kos", endDate: null, toAccountId: null },
      "rec_rent",
    ),
    mk(
      { type: "expense", amount: 65_000, accountId: "acc_bca", categoryId: "cat_subscription", autoCreate: true, notes: "Netflix", endDate: null, toAccountId: null },
      "rec_netflix",
    ),
    mk(
      { type: "transfer", amount: 500_000, accountId: "acc_bca", toAccountId: "acc_bibit", categoryId: null, autoCreate: false, notes: "Top up reksa dana", endDate: null },
      "rec_invest",
    ),
  ];
}

export function createSeedData(now = new Date()): AppData {
  const createdAt = new Date(
    now.getFullYear(),
    now.getMonth() - 5,
    1,
  ).toISOString();
  return {
    profile: {
      id: "demo-user",
      name: "Rafi Pratama",
      email: "demo@moneygement.app",
      currency: "IDR",
      monthlyIncome: 8_000_000,
      budgetCycleDay: 1,
      primaryGoal: "control_spending",
      plan: "free",
      onboarded: true,
    },
    accounts: demoAccounts(createdAt),
    categories: defaultCategories(),
    transactions: buildTransactions(now),
    budgets: demoBudgets(now),
    assets: demoAssets(),
    liabilities: demoLiabilities(),
    goals: demoGoals(now),
    snapshots: demoSnapshots(now),
    recurringRules: demoRecurring(now),
  };
}

/** A clean slate (used when a new user finishes onboarding). */
export function createEmptyData(profile: AppData["profile"]): AppData {
  return {
    profile,
    accounts: [],
    categories: defaultCategories(),
    transactions: [],
    budgets: [],
    assets: [],
    liabilities: [],
    goals: [],
    snapshots: [],
    recurringRules: [],
  };
}
