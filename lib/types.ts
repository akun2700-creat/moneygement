// Domain model for Moneygement.
// All monetary values are plain numbers in the user's primary currency (IDR by default).
// All dates are ISO strings: occurredOn/deadline use "YYYY-MM-DD"; createdAt uses full ISO.

export type Plan = "free" | "pro";

export type PrimaryGoal =
  | "control_spending"
  | "save"
  | "pay_debt"
  | "invest"
  | "track_assets";

export type AccountType =
  | "cash"
  | "bank"
  | "ewallet"
  | "credit"
  | "investment"
  | "savings"
  | "other";

export type TransactionType =
  | "income"
  | "expense"
  | "transfer"
  | "savings"
  | "investment"
  | "debt";

export type CategoryKind = "income" | "expense";

export type AssetType =
  | "cash"
  | "bank"
  | "ewallet"
  | "gold"
  | "stocks"
  | "mutualfund"
  | "crypto"
  | "property"
  | "vehicle"
  | "custom";

export type LiabilityType =
  | "credit_card"
  | "personal_loan"
  | "paylater"
  | "mortgage"
  | "other";

export interface Profile {
  id: string;
  name: string;
  email: string;
  currency: string; // ISO 4217, default "IDR"
  monthlyIncome: number;
  budgetCycleDay: number; // 1..28
  primaryGoal: PrimaryGoal;
  plan: Plan;
  onboarded: boolean;
}

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  initialBalance: number;
  currency: string;
  icon: string; // lucide icon name
  color: string; // hex
  isArchived: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  kind: CategoryKind;
  icon: string;
  color: string;
  isDefault: boolean;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number; // always positive; sign is derived from type
  accountId: string;
  toAccountId?: string | null; // only for transfers
  categoryId?: string | null;
  occurredOn: string; // "YYYY-MM-DD"
  notes?: string;
  tags: string[];
  paymentMethod?: string;
  isRecurring: boolean;
  createdAt: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  periodMonth: string; // "YYYY-MM-01"
  limitAmount: number;
}

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  currentValue: number;
  purchaseValue?: number;
  acquiredOn?: string;
  notes?: string;
}

export interface Liability {
  id: string;
  name: string;
  type: LiabilityType;
  balance: number;
  monthlyPayment?: number;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string; // "YYYY-MM-DD"
  accountId?: string | null;
  color: string;
}

export interface NetWorthSnapshot {
  id: string;
  capturedOn: string; // "YYYY-MM-DD"
  totalAssets: number;
  totalLiabilities: number;
}

export type Frequency = "daily" | "weekly" | "monthly" | "yearly";

export interface RecurringRule {
  id: string;
  type: TransactionType;
  amount: number;
  accountId: string;
  toAccountId?: string | null;
  categoryId?: string | null;
  frequency: Frequency;
  startDate: string; // "YYYY-MM-DD"
  endDate?: string | null;
  autoCreate: boolean;
  notes?: string;
  nextDueOn: string; // "YYYY-MM-DD"
}

export interface AppData {
  profile: Profile;
  accounts: Account[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  assets: Asset[];
  liabilities: Liability[];
  goals: Goal[];
  snapshots: NetWorthSnapshot[];
  recurringRules: RecurringRule[];
}

// Labels (Indonesian-localized) ------------------------------------------------

export const ACCOUNT_TYPE_LABEL: Record<AccountType, string> = {
  cash: "Tunai",
  bank: "Rekening Bank",
  ewallet: "E-Wallet",
  credit: "Kartu Kredit",
  investment: "Investasi",
  savings: "Tabungan",
  other: "Aset Lain",
};

export const TRANSACTION_TYPE_LABEL: Record<TransactionType, string> = {
  income: "Pemasukan",
  expense: "Pengeluaran",
  transfer: "Transfer",
  savings: "Menabung",
  investment: "Investasi",
  debt: "Bayar Utang",
};

export const ASSET_TYPE_LABEL: Record<AssetType, string> = {
  cash: "Tunai",
  bank: "Saldo Bank",
  ewallet: "E-Wallet",
  gold: "Emas",
  stocks: "Saham",
  mutualfund: "Reksa Dana",
  crypto: "Crypto",
  property: "Properti",
  vehicle: "Kendaraan",
  custom: "Kustom",
};

export const LIABILITY_TYPE_LABEL: Record<LiabilityType, string> = {
  credit_card: "Kartu Kredit",
  personal_loan: "Pinjaman Pribadi",
  paylater: "Paylater",
  mortgage: "KPR / Cicilan Rumah",
  other: "Utang Lain",
};

export const FREQUENCY_LABEL: Record<Frequency, string> = {
  daily: "Harian",
  weekly: "Mingguan",
  monthly: "Bulanan",
  yearly: "Tahunan",
};

export const PRIMARY_GOAL_LABEL: Record<PrimaryGoal, string> = {
  control_spending: "Mengontrol pengeluaran",
  save: "Menabung",
  pay_debt: "Melunasi utang",
  invest: "Investasi",
  track_assets: "Melacak aset",
};
