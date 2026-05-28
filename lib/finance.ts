// Pure financial calculation utilities. No side effects, no I/O — fully testable.
//
// Money-effect convention (effect on the account a transaction is recorded against):
//   income      -> +amount on accountId
//   expense     -> -amount on accountId
//   debt        -> -amount on accountId        (debt payment leaves the account)
//   savings     -> -amount on accountId        (money set aside)
//   investment  -> -amount on accountId        (money invested)
//   transfer    -> -amount on accountId, +amount on toAccountId
//
// Period metrics (calendar month in v1):
//   income      = Σ income
//   expense     = Σ (expense + debt)            ("spending")
//   saved       = Σ (savings + investment)
//   netCashflow = income − expense − saved      (= change in liquid balance)
//   savingRate  = income>0 ? (income − expense)/income * 100 : 0

import type {
  Account,
  Asset,
  Budget,
  Goal,
  Liability,
  Transaction,
  TransactionType,
} from "./types";
import { parseISO } from "./format";

export const SPENDING_TYPES: TransactionType[] = ["expense", "debt"];
export const SAVED_TYPES: TransactionType[] = ["savings", "investment"];

export function monthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function isInMonth(iso: string, year: number, month0: number): boolean {
  const d = parseISO(iso);
  return d.getFullYear() === year && d.getMonth() === month0;
}

/** Net effect of a single transaction on a given account id. */
export function txEffectOnAccount(t: Transaction, accountId: string): number {
  if (t.accountId === accountId) {
    if (t.type === "income") return t.amount;
    return -t.amount; // expense, debt, savings, investment, transfer (out)
  }
  if (t.type === "transfer" && t.toAccountId === accountId) {
    return t.amount; // transfer in
  }
  return 0;
}

export function accountBalance(
  account: Account,
  transactions: Transaction[],
): number {
  return transactions.reduce(
    (sum, t) => sum + txEffectOnAccount(t, account.id),
    account.initialBalance,
  );
}

export function totalBalance(
  accounts: Account[],
  transactions: Transaction[],
): number {
  return accounts
    .filter((a) => !a.isArchived)
    .reduce((sum, a) => sum + accountBalance(a, transactions), 0);
}

export interface PeriodSummary {
  income: number;
  expense: number; // spending (expense + debt)
  saved: number; // savings + investment
  netCashflow: number;
  savingRate: number; // percent
}

export function summarizePeriod(
  transactions: Transaction[],
  year: number,
  month0: number,
): PeriodSummary {
  let income = 0;
  let expense = 0;
  let saved = 0;
  for (const t of transactions) {
    if (!isInMonth(t.occurredOn, year, month0)) continue;
    if (t.type === "income") income += t.amount;
    else if (SPENDING_TYPES.includes(t.type)) expense += t.amount;
    else if (SAVED_TYPES.includes(t.type)) saved += t.amount;
  }
  const netCashflow = income - expense - saved;
  const savingRate = income > 0 ? ((income - expense) / income) * 100 : 0;
  return { income, expense, saved, netCashflow, savingRate };
}

/** Spending per category id for a month (expense + debt). */
export function spendingByCategory(
  transactions: Transaction[],
  year: number,
  month0: number,
): Map<string, number> {
  const map = new Map<string, number>();
  for (const t of transactions) {
    if (!isInMonth(t.occurredOn, year, month0)) continue;
    if (!SPENDING_TYPES.includes(t.type)) continue;
    const key = t.categoryId ?? "uncategorized";
    map.set(key, (map.get(key) ?? 0) + t.amount);
  }
  return map;
}

export type BudgetStatus = "safe" | "warning" | "over";

export function budgetStatus(spent: number, limit: number): BudgetStatus {
  if (limit <= 0) return "safe";
  const pct = (spent / limit) * 100;
  if (pct > 100) return "over";
  if (pct >= 80) return "warning";
  return "safe";
}

export interface BudgetProgress {
  budget: Budget;
  spent: number;
  remaining: number;
  pct: number;
  status: BudgetStatus;
  dailyAllowance: number;
}

export function budgetProgress(
  budget: Budget,
  transactions: Transaction[],
  now = new Date(),
): BudgetProgress {
  const period = parseISO(budget.periodMonth);
  const spending = spendingByCategory(
    transactions,
    period.getFullYear(),
    period.getMonth(),
  );
  const spent = spending.get(budget.categoryId) ?? 0;
  const remaining = budget.limitAmount - spent;
  const pct =
    budget.limitAmount > 0 ? (spent / budget.limitAmount) * 100 : 0;
  const daysLeft = daysRemainingInMonth(period, now);
  const dailyAllowance = daysLeft > 0 ? Math.max(0, remaining) / daysLeft : 0;
  return {
    budget,
    spent,
    remaining,
    pct,
    status: budgetStatus(spent, budget.limitAmount),
    dailyAllowance,
  };
}

function daysRemainingInMonth(period: Date, now: Date): number {
  const sameMonth =
    period.getFullYear() === now.getFullYear() &&
    period.getMonth() === now.getMonth();
  const lastDay = new Date(
    period.getFullYear(),
    period.getMonth() + 1,
    0,
  ).getDate();
  if (!sameMonth) return lastDay; // past/future month: spread over the whole month
  return Math.max(1, lastDay - now.getDate() + 1);
}

// Net worth ---------------------------------------------------------------

export function assetsTotal(assets: Asset[]): number {
  return assets.reduce((s, a) => s + a.currentValue, 0);
}

export function liabilitiesTotal(liabilities: Liability[]): number {
  return liabilities.reduce((s, l) => s + l.balance, 0);
}

export interface NetWorth {
  liquid: number; // sum of account balances
  otherAssets: number; // assets table
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
}

export function computeNetWorth(
  accounts: Account[],
  transactions: Transaction[],
  assets: Asset[],
  liabilities: Liability[],
): NetWorth {
  const liquid = totalBalance(accounts, transactions);
  const otherAssets = assetsTotal(assets);
  const totalAssets = liquid + otherAssets;
  const totalLiabilities = liabilitiesTotal(liabilities);
  return {
    liquid,
    otherAssets,
    totalAssets,
    totalLiabilities,
    netWorth: totalAssets - totalLiabilities,
  };
}

export function growthPercent(current: number, previous: number): number {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / Math.abs(previous)) * 100;
}

// Goals -------------------------------------------------------------------

export interface GoalProgress {
  pct: number;
  remaining: number;
  monthsLeft: number | null;
  suggestedMonthly: number | null;
  done: boolean;
}

export function goalProgress(goal: Goal, now = new Date()): GoalProgress {
  const pct =
    goal.targetAmount > 0
      ? Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)
      : 0;
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  let monthsLeft: number | null = null;
  let suggestedMonthly: number | null = null;
  if (goal.deadline) {
    const d = parseISO(goal.deadline);
    monthsLeft =
      (d.getFullYear() - now.getFullYear()) * 12 +
      (d.getMonth() - now.getMonth());
    if (monthsLeft > 0) suggestedMonthly = remaining / monthsLeft;
  }
  return { pct, remaining, monthsLeft, suggestedMonthly, done: remaining <= 0 };
}

// Investments -------------------------------------------------------------

export function investmentGain(
  avgBuy: number,
  currentPrice: number,
  quantity: number,
): { value: number; gain: number; gainPct: number } {
  const value = currentPrice * quantity;
  const cost = avgBuy * quantity;
  const gain = value - cost;
  const gainPct = cost > 0 ? (gain / cost) * 100 : 0;
  return { value, gain, gainPct };
}

/** Income vs expense series for the last N months ending at `now`. */
export interface MonthlyPoint {
  date: Date;
  income: number;
  expense: number;
  saved: number;
  net: number;
}

export function monthlySeries(
  transactions: Transaction[],
  months: number,
  now = new Date(),
): MonthlyPoint[] {
  const points: MonthlyPoint[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const s = summarizePeriod(transactions, d.getFullYear(), d.getMonth());
    points.push({
      date: d,
      income: s.income,
      expense: s.expense,
      saved: s.saved,
      net: s.netCashflow,
    });
  }
  return points;
}
