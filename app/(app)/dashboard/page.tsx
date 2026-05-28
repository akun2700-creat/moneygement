"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  Plus,
  Repeat,
  Scale,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useUIStore } from "@/lib/ui-store";
import type { AppData } from "@/lib/types";
import {
  budgetProgress,
  computeNetWorth,
  growthPercent,
  monthlySeries,
  spendingByCategory,
  summarizePeriod,
  totalBalance,
} from "@/lib/finance";
import { generateInsights } from "@/lib/insights";
import {
  formatCompactMoney,
  formatDate,
  formatMoney,
  formatMonth,
  formatMonthShort,
  formatPercent,
} from "@/lib/format";
import { StatCard } from "@/components/stat-card";
import { InsightCard } from "@/components/dashboard/insight-card";
import { TransactionList } from "@/components/transactions/transaction-list";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { IncomeExpenseBar, ConicDonut, MiniArea } from "@/components/charts";
import { Icon } from "@/components/icon";
import { statusIndicator } from "@/components/budget-helpers";

export default function DashboardPage() {
  const data = useStore((s) => s.data);
  const openTxDialog = useUIStore((s) => s.openTxDialog);
  const now = React.useMemo(() => new Date(), []);
  const view = useDashboardData(data, now);
  const upcoming = [...data.recurringRules]
    .sort((a, b) => (a.nextDueOn < b.nextDueOn ? -1 : 1))
    .slice(0, 3);

  if (data.accounts.length === 0) {
    return (
      <>
        <PageHeader
          title={`Halo, ${data.profile.name.split(" ")[0]} 👋`}
          description="Yuk mulai dengan menambahkan akun pertamamu."
        />
        <EmptyState
          icon={Wallet}
          title="Belum ada akun"
          description="Tambahkan rekening bank, e-wallet, atau dompet tunai untuk mulai melacak keuanganmu."
          action={
            <Link href="/accounts">
              <Button className="gap-1.5">
                <Plus className="size-4" /> Tambah akun
              </Button>
            </Link>
          }
        />
      </>
    );
  }

  return (
    <>
      <PageHeader
        title={`Halo, ${data.profile.name.split(" ")[0]} 👋`}
        description={`Ringkasan keuanganmu — ${view.monthLabel}`}
        action={
          <Button onClick={() => openTxDialog()} className="gap-1.5">
            <Plus className="size-4" /> Catat
          </Button>
        }
      />

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total saldo"
          value={formatMoney(view.balance)}
          icon={Wallet}
          tone="emerald"
          spark={view.netSeries}
          sub={`Saving rate ${formatPercent(view.summary.savingRate)}`}
        />
        <StatCard
          label="Pemasukan bulan ini"
          value={formatMoney(view.summary.income)}
          icon={TrendingUp}
          tone="emerald"
          spark={view.incomeSeries}
          delta={
            view.prev.income > 0
              ? { value: growthPercent(view.summary.income, view.prev.income) }
              : undefined
          }
        />
        <StatCard
          label="Pengeluaran bulan ini"
          value={formatMoney(view.summary.expense)}
          icon={TrendingDown}
          tone="rose"
          spark={view.expenseSeries}
          delta={
            view.prev.expense > 0
              ? {
                  value: growthPercent(view.summary.expense, view.prev.expense),
                  positiveIsGood: false,
                }
              : undefined
          }
        />
        <StatCard
          label="Net cashflow"
          value={formatMoney(view.summary.netCashflow)}
          icon={Scale}
          tone="indigo"
          spark={view.netSeries}
          sub={view.summary.netCashflow >= 0 ? "Surplus" : "Defisit"}
        />
      </div>

      {/* Charts */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Pemasukan vs Pengeluaran</CardTitle>
          </CardHeader>
          <CardContent>
            <IncomeExpenseBar data={view.barData} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pengeluaran per kategori</CardTitle>
          </CardHeader>
          <CardContent>
            {view.donutData.length > 0 ? (
              <ConicDonut data={view.donutData} totalLabel={view.donutTotalLabel} />
            ) : (
              <p className="py-12 text-center text-sm text-muted-foreground">
                Belum ada pengeluaran bulan ini.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Insights */}
      {view.insights.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 section-title">
            Insight untukmu
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {view.insights.map((ins) => (
              <InsightCard key={ins.id} insight={ins} />
            ))}
          </div>
        </div>
      )}

      {/* Recent + budgets + networth */}
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="section-title">
              Transaksi terakhir
            </h2>
            <Link
              href="/transactions"
              className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
            >
              Lihat semua <ArrowRight className="size-3.5" />
            </Link>
          </div>
          {view.recent.length > 0 ? (
            <TransactionList transactions={view.recent} groupByDate={false} />
          ) : (
            <EmptyState
              title="Belum ada transaksi"
              description="Catat transaksi pertamamu untuk melihat ringkasan di sini."
              action={
                <Button onClick={() => openTxDialog()} className="gap-1.5">
                  <Plus className="size-4" /> Catat transaksi
                </Button>
              }
            />
          )}
        </div>

        <div className="space-y-4">
          <Card className="bg-gradient-to-br from-card to-emerald-500/5 p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon name="TrendingUp" className="size-4 text-primary" />
                <p className="text-base font-semibold">Net Worth</p>
              </div>
              <Link href="/networth" className="text-sm font-normal text-primary hover:underline">
                Detail
              </Link>
            </div>
            <p className="num mt-2 text-2xl font-bold">
              {formatMoney(view.netWorth.netWorth)}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Aset{" "}
              <span className="num font-medium text-emerald-600 dark:text-emerald-400">
                {formatCompactMoney(view.netWorth.totalAssets)}
              </span>{" "}
              · Utang{" "}
              <span className="num font-medium text-rose-600 dark:text-rose-400">
                {formatCompactMoney(view.netWorth.totalLiabilities)}
              </span>
            </p>
            <div className="mt-2">
              <MiniArea
                data={view.netSeries.map((v, i) => ({ label: String(i), value: v }))}
              />
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-base font-semibold">Budget bulan ini</p>
              {view.budgets.length > 0 ? (
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                  {view.budgetUsedPct}% terpakai
                </span>
              ) : (
                <Link href="/budgets" className="text-sm font-normal text-primary hover:underline">
                  Atur
                </Link>
              )}
            </div>
            <div className="mt-3 space-y-3">
              {view.budgets.length > 0 ? (
                view.budgets.slice(0, 4).map((b) => {
                  const cat = view.catById.get(b.budget.categoryId);
                  return (
                    <div key={b.budget.id}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 font-medium text-foreground">
                          <span style={{ color: cat?.color }}>
                            <Icon name={cat?.icon ?? "MoreHorizontal"} className="size-3" />
                          </span>
                          {cat?.name ?? "Kategori"}
                        </span>
                        <span className="num text-muted-foreground">
                          {formatCompactMoney(b.spent)} / {formatCompactMoney(b.budget.limitAmount)}
                        </span>
                      </div>
                      <Progress value={b.pct} indicatorClassName={statusIndicator(b.status)} />
                    </div>
                  );
                })
              ) : (
                <p className="text-sm text-muted-foreground">
                  Belum ada budget.{" "}
                  <Link href="/budgets" className="text-primary hover:underline">Buat sekarang</Link>.
                </p>
              )}
            </div>
          </Card>

          {upcoming.length > 0 && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base">
                  Mendatang
                  <Link href="/recurring" className="text-sm font-normal text-primary hover:underline">
                    Semua
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {upcoming.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Repeat className="size-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">
                        {r.notes || view.catName(r.categoryId ?? "")}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {formatMoney(r.amount)}
                      </span>
                      <span className="flex items-center gap-1 text-xs">
                        <CalendarClock className="size-3.5" />
                        {formatDate(r.nextDueOn)}
                      </span>
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

// Memoized derived values for the dashboard.
function useDashboardData(data: AppData, now: Date) {
  return React.useMemo(() => {
    const y = now.getFullYear();
    const month0 = now.getMonth();
    const monthLabel = formatMonth(
      `${y}-${String(month0 + 1).padStart(2, "0")}-01`,
    );
    const summary = summarizePeriod(data.transactions, y, month0);
    const prevDate = new Date(y, month0 - 1, 1);
    const prev = summarizePeriod(
      data.transactions,
      prevDate.getFullYear(),
      prevDate.getMonth(),
    );
    const balance = totalBalance(data.accounts, data.transactions);
    const netWorth = computeNetWorth(
      data.accounts,
      data.transactions,
      data.assets,
      data.liabilities,
    );
    const series = monthlySeries(data.transactions, 6, now);
    const barData = series.map((p) => ({
      label: formatMonthShort(p.date),
      income: p.income,
      expense: p.expense,
    }));

    const catById = new Map(data.categories.map((c) => [c.id, c]));
    const spendMap = spendingByCategory(data.transactions, y, month0);
    const donutData = [...spendMap.entries()]
      .map(([id, value]) => ({
        name: catById.get(id)?.name ?? "Lainnya",
        value,
        color: catById.get(id)?.color ?? "#94a3b8",
        icon: catById.get(id)?.icon ?? "MoreHorizontal",
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 7);
    const donutTotalLabel = formatCompactMoney(
      [...spendMap.values()].reduce((s, v) => s + v, 0),
    );
    const incomeSeries = series.map((p) => p.income);
    const expenseSeries = series.map((p) => p.expense);
    const netSeries = series.map((p) => p.net);

    const budgets = data.budgets
      .filter((b) => {
        const d = new Date(b.periodMonth);
        return d.getFullYear() === y && d.getMonth() === month0;
      })
      .map((b) => budgetProgress(b, data.transactions, now))
      .sort((a, b) => b.pct - a.pct);
    const budgetUsedPct = budgets.length
      ? Math.round(
          (budgets.reduce((s, b) => s + b.spent, 0) /
            Math.max(
              1,
              budgets.reduce((s, b) => s + b.budget.limitAmount, 0),
            )) *
            100,
        )
      : 0;

    const recent = data.transactions.slice(0, 6);
    const insights = generateInsights(data, now);
    const catName = (id: string) => catById.get(id)?.name ?? "Lainnya";

    return {
      monthLabel,
      summary,
      prev,
      balance,
      netWorth,
      barData,
      donutData,
      donutTotalLabel,
      incomeSeries,
      expenseSeries,
      netSeries,
      budgets,
      budgetUsedPct,
      recent,
      insights,
      catName,
      catById,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, now.getTime()]);
}
