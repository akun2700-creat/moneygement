"use client";

import * as React from "react";
import { FileDown } from "lucide-react";
import { useStore } from "@/lib/store";
import { SPENDING_TYPES, monthlySeries } from "@/lib/finance";
import { generateInsights } from "@/lib/insights";
import { formatMoney, formatMonthShort } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { toast } from "@/lib/toast";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Icon } from "@/components/icon";
import { InsightCard } from "@/components/dashboard/insight-card";
import { IncomeExpenseBar, CategoryDonut } from "@/components/charts";

type Period = "this_month" | "last_month" | "this_year";

export default function AnalyticsPage() {
  const data = useStore((s) => s.data);
  const isPro = data.profile.plan === "pro";
  const [period, setPeriod] = React.useState<Period>("this_month");
  const now = React.useMemo(() => new Date(), []);

  const inPeriod = React.useCallback(
    (t: Transaction) => {
      const d = t.occurredOn;
      if (period === "this_year") return d.startsWith(String(now.getFullYear()));
      const target =
        period === "this_month"
          ? new Date(now.getFullYear(), now.getMonth(), 1)
          : new Date(now.getFullYear(), now.getMonth() - 1, 1);
      return d.startsWith(
        `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, "0")}`,
      );
    },
    [period, now],
  );

  const view = React.useMemo(() => {
    const txs = data.transactions.filter(inPeriod);
    const catById = new Map(data.categories.map((c) => [c.id, c]));

    let income = 0;
    let expense = 0;
    const spend = new Map<string, number>();
    for (const t of txs) {
      if (t.type === "income") income += t.amount;
      else if (SPENDING_TYPES.includes(t.type)) {
        expense += t.amount;
        const k = t.categoryId ?? "uncat";
        spend.set(k, (spend.get(k) ?? 0) + t.amount);
      }
    }

    const ranked = [...spend.entries()]
      .map(([id, value]) => ({
        id,
        name: catById.get(id)?.name ?? "Lainnya",
        color: catById.get(id)?.color ?? "#94a3b8",
        icon: catById.get(id)?.icon ?? "MoreHorizontal",
        value,
      }))
      .sort((a, b) => b.value - a.value);

    const biggest = [...txs]
      .filter((t) => SPENDING_TYPES.includes(t.type))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);

    const series = monthlySeries(data.transactions, 6, now).map((p) => ({
      label: formatMonthShort(p.date),
      income: p.income,
      expense: p.expense,
    }));

    return {
      income,
      expense,
      net: income - expense,
      donut: ranked.slice(0, 7),
      top5: ranked.slice(0, 5),
      biggest,
      series,
      catById,
    };
  }, [data, inPeriod, now]);

  const insights = React.useMemo(() => generateInsights(data, now), [data, now]);
  const totalExpense = view.expense || 1;

  function exportPDF() {
    if (!isPro) {
      toast("Export PDF khusus Pro", {
        tone: "error",
        description: "Upgrade ke Pro untuk mengunduh laporan PDF.",
      });
      return;
    }
    toast("Laporan PDF dibuat (demo)", { tone: "success" });
  }

  return (
    <>
      <PageHeader
        title="Analitik"
        description="Pahami ke mana uangmu pergi."
        action={
          <div className="flex items-center gap-2">
            <Select
              value={period}
              onChange={(e) => setPeriod(e.target.value as Period)}
              className="w-40"
            >
              <option value="this_month">Bulan ini</option>
              <option value="last_month">Bulan lalu</option>
              <option value="this_year">Tahun ini</option>
            </Select>
            <Button variant="outline" onClick={exportPDF} className="gap-1.5">
              <FileDown className="size-4" />
              <span className="hidden sm:inline">PDF</span>
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-3 gap-3">
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Pemasukan</p>
          <p className="mt-1 text-lg font-bold text-emerald-600">
            {formatMoney(view.income)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Pengeluaran</p>
          <p className="mt-1 text-lg font-bold text-rose-600">
            {formatMoney(view.expense)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-muted-foreground">Selisih</p>
          <p
            className={`mt-1 text-lg font-bold ${
              view.net >= 0 ? "text-emerald-600" : "text-rose-600"
            }`}
          >
            {formatMoney(view.net)}
          </p>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Tren 6 bulan</CardTitle>
          </CardHeader>
          <CardContent>
            <IncomeExpenseBar data={view.series} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Pengeluaran per kategori</CardTitle>
          </CardHeader>
          <CardContent>
            {view.donut.length > 0 ? (
              <CategoryDonut data={view.donut} />
            ) : (
              <p className="py-12 text-center text-sm text-muted-foreground">
                Belum ada pengeluaran pada periode ini.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top 5 kategori</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {view.top5.length > 0 ? (
              view.top5.map((c) => (
                <div key={c.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span
                        className="flex size-6 items-center justify-center rounded-md"
                        style={{ background: `${c.color}1a`, color: c.color }}
                      >
                        <Icon name={c.icon} className="size-3.5" />
                      </span>
                      {c.name}
                    </span>
                    <span className="font-medium">{formatMoney(c.value)}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(c.value / totalExpense) * 100}%`,
                        background: c.color,
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">Belum ada data.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Transaksi terbesar</CardTitle>
          </CardHeader>
          <CardContent>
            {view.biggest.length > 0 ? (
              <ul className="divide-y">
                {view.biggest.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between py-2 text-sm"
                  >
                    <span className="truncate">
                      {t.notes ||
                        view.catById.get(t.categoryId ?? "")?.name ||
                        "Transaksi"}
                    </span>
                    <span className="font-medium text-rose-600">
                      {formatMoney(t.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">Belum ada data.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {insights.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Insight bulan ini
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {insights.map((ins) => (
              <InsightCard key={ins.id} insight={ins} />
            ))}
          </div>
        </div>
      )}
    </>
  );
}
