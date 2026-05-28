import type { AppData } from "./types";
import {
  budgetProgress,
  spendingByCategory,
  summarizePeriod,
} from "./finance";
import { formatMoney, formatPercent } from "./format";

export type InsightTone = "positive" | "warning" | "danger" | "info";

export interface Insight {
  id: string;
  tone: InsightTone;
  icon: string; // lucide name
  title: string;
  detail: string;
}

/** Build prioritized, human-readable insight cards from the user's data. */
export function generateInsights(data: AppData, now = new Date()): Insight[] {
  const out: Insight[] = [];
  const year = now.getFullYear();
  const month0 = now.getMonth();
  const catName = (id: string) =>
    data.categories.find((c) => c.id === id)?.name ?? "Lainnya";

  const thisMonth = spendingByCategory(data.transactions, year, month0);
  const lastDate = new Date(year, month0 - 1, 1);
  const lastMonth = spendingByCategory(
    data.transactions,
    lastDate.getFullYear(),
    lastDate.getMonth(),
  );

  // 1) Biggest spending category
  const ranked = [...thisMonth.entries()].sort((a, b) => b[1] - a[1]);
  if (ranked.length > 0) {
    const [topId, topAmount] = ranked[0];
    out.push({
      id: "top-category",
      tone: "info",
      icon: "PieChart",
      title: `${catName(topId)} pengeluaran terbesar`,
      detail: `Bulan ini kamu paling banyak keluar untuk ${catName(
        topId,
      )} sebesar ${formatMoney(topAmount)}.`,
    });
  }

  // 2) Month-over-month change for the biggest category
  if (ranked.length > 0) {
    const [topId, topAmount] = ranked[0];
    const prev = lastMonth.get(topId) ?? 0;
    if (prev > 0) {
      const change = ((topAmount - prev) / prev) * 100;
      if (Math.abs(change) >= 10) {
        out.push({
          id: "mom-change",
          tone: change > 0 ? "warning" : "positive",
          icon: change > 0 ? "TrendingUp" : "TrendingDown",
          title: `Pengeluaran ${catName(topId)} ${
            change > 0 ? "naik" : "turun"
          } ${formatPercent(Math.abs(change))}`,
          detail: `Dibanding bulan lalu (${formatMoney(prev)} → ${formatMoney(
            topAmount,
          )}).`,
        });
      }
    }
  }

  // 3) Budget warnings / remaining
  const budgets = data.budgets.filter((b) => {
    const d = new Date(b.periodMonth);
    return d.getFullYear() === year && d.getMonth() === month0;
  });
  let remainingTotal = 0;
  for (const b of budgets) {
    const p = budgetProgress(b, data.transactions, now);
    remainingTotal += Math.max(0, p.remaining);
    if (p.status === "over") {
      out.push({
        id: `budget-over-${b.id}`,
        tone: "danger",
        icon: "AlertTriangle",
        title: `Budget ${catName(b.categoryId)} terlampaui`,
        detail: `Sudah ${formatMoney(p.spent)} dari ${formatMoney(
          b.limitAmount,
        )} (${formatPercent(p.pct)}).`,
      });
    } else if (p.status === "warning") {
      out.push({
        id: `budget-warn-${b.id}`,
        tone: "warning",
        icon: "AlertCircle",
        title: `Budget ${catName(b.categoryId)} hampir habis`,
        detail: `Tersisa ${formatMoney(
          p.remaining,
        )}. Jatah harian ${formatMoney(p.dailyAllowance)}.`,
      });
    }
  }
  if (budgets.length > 0 && remainingTotal > 0) {
    out.push({
      id: "budget-remaining",
      tone: "positive",
      icon: "Wallet",
      title: "Masih ada sisa budget",
      detail: `Kamu masih punya ${formatMoney(
        remainingTotal,
      )} dari total budget bulan ini.`,
    });
  }

  // 4) Saving rate feedback
  const summary = summarizePeriod(data.transactions, year, month0);
  if (summary.income > 0) {
    if (summary.savingRate >= 20) {
      out.push({
        id: "saving-rate",
        tone: "positive",
        icon: "PiggyBank",
        title: `Saving rate ${formatPercent(summary.savingRate)} 🎉`,
        detail: `Kerja bagus! Kamu menyisihkan lebih dari seperlima pemasukan bulan ini.`,
      });
    } else if (summary.savingRate < 0) {
      out.push({
        id: "saving-rate-neg",
        tone: "danger",
        icon: "TrendingDown",
        title: "Pengeluaran melebihi pemasukan",
        detail: `Bulan ini kamu defisit ${formatMoney(
          Math.abs(summary.netCashflow),
        )}. Coba rem pengeluaran tidak penting.`,
      });
    }
  }

  // Prioritize danger > warning > positive > info, cap at 5
  const order: Record<InsightTone, number> = {
    danger: 0,
    warning: 1,
    positive: 2,
    info: 3,
  };
  return out.sort((a, b) => order[a.tone] - order[b.tone]).slice(0, 5);
}
