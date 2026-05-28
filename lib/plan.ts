import type { Plan } from "./types";

export interface PlanLimits {
  maxAccounts: number; // Infinity = unlimited
  maxTxPerMonth: number;
  receiptScanner: boolean;
  investmentTracking: boolean;
  advancedAnalytics: boolean;
  recurring: boolean;
  recapVideo: boolean;
  pdfExport: boolean;
  multiCurrency: boolean;
}

export const PLAN_LIMITS: Record<Plan, PlanLimits> = {
  free: {
    maxAccounts: 3,
    maxTxPerMonth: 100,
    receiptScanner: false,
    investmentTracking: false,
    advancedAnalytics: false,
    recurring: false,
    recapVideo: false,
    pdfExport: false,
    multiCurrency: false,
  },
  pro: {
    maxAccounts: Infinity,
    maxTxPerMonth: Infinity,
    receiptScanner: true,
    investmentTracking: true,
    advancedAnalytics: true,
    recurring: true,
    recapVideo: true,
    pdfExport: true,
    multiCurrency: true,
  },
};

export const PRO_PRICE_MONTHLY = 39000; // IDR
export const PRO_PRICE_YEARLY = 349000; // IDR (~2 months free)

export interface PlanFeature {
  label: string;
  free: boolean | string;
  pro: boolean | string;
}

export const PLAN_FEATURES: PlanFeature[] = [
  { label: "Jumlah akun / dompet", free: "3", pro: "Tak terbatas" },
  { label: "Transaksi per bulan", free: "100", pro: "Tak terbatas" },
  { label: "Dashboard & budget", free: true, pro: true },
  { label: "Input manual & transfer", free: true, pro: true },
  { label: "Analitik lanjutan", free: false, pro: true },
  { label: "Scan struk (OCR)", free: false, pro: true },
  { label: "Tracking investasi", free: false, pro: true },
  { label: "Transaksi berulang otomatis", free: false, pro: true },
  { label: "Export PDF & CSV", free: "CSV", pro: "CSV + PDF" },
  { label: "Video recap bulanan", free: false, pro: true },
  { label: "Multi-currency", free: false, pro: true },
];

export function canAddAccount(plan: Plan, currentCount: number): boolean {
  return currentCount < PLAN_LIMITS[plan].maxAccounts;
}

export function canAddTransactionThisMonth(
  plan: Plan,
  monthCount: number,
): boolean {
  return monthCount < PLAN_LIMITS[plan].maxTxPerMonth;
}
