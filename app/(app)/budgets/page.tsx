"use client";

import * as React from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  PiggyBank,
  Plus,
  Trash2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { budgetProgress } from "@/lib/finance";
import { formatMoney, formatMonth, toISODate } from "@/lib/format";
import type { Budget } from "@/lib/types";
import { toast } from "@/lib/toast";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Icon } from "@/components/icon";
import { BudgetDialog } from "@/components/budgets/budget-dialog";
import {
  statusIndicator,
  statusLabel,
  statusVariant,
} from "@/components/budget-helpers";

export default function BudgetsPage() {
  const data = useStore((s) => s.data);
  const deleteBudget = useStore((s) => s.deleteBudget);

  const [monthDate, setMonthDate] = React.useState(() => {
    const n = new Date();
    return new Date(n.getFullYear(), n.getMonth(), 1);
  });
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Budget | null>(null);

  const periodMonth = toISODate(monthDate);
  const monthBudgets = data.budgets.filter((b) => b.periodMonth === periodMonth);
  const progresses = monthBudgets
    .map((b) => budgetProgress(b, data.transactions, new Date()))
    .sort((a, b) => b.pct - a.pct);

  const totalLimit = monthBudgets.reduce((s, b) => s + b.limitAmount, 0);
  const totalSpent = progresses.reduce((s, p) => s + p.spent, 0);
  const catById = new Map(data.categories.map((c) => [c.id, c]));

  function shiftMonth(delta: number) {
    setMonthDate((d) => new Date(d.getFullYear(), d.getMonth() + delta, 1));
  }
  function openAdd() {
    setEditing(null);
    setDialogOpen(true);
  }
  function openEdit(b: Budget) {
    setEditing(b);
    setDialogOpen(true);
  }

  return (
    <>
      <PageHeader
        title="Budget"
        description="Atur batas pengeluaran per kategori tiap bulan."
        action={
          <Button onClick={openAdd} className="gap-1.5">
            <Plus className="size-4" /> Tambah
          </Button>
        }
      />

      {/* Month switcher */}
      <div className="mb-4 flex items-center justify-between rounded-xl border bg-card p-2">
        <Button variant="ghost" size="icon" onClick={() => shiftMonth(-1)}>
          <ChevronLeft className="size-5" />
        </Button>
        <span className="font-medium capitalize">{formatMonth(periodMonth)}</span>
        <Button variant="ghost" size="icon" onClick={() => shiftMonth(1)}>
          <ChevronRight className="size-5" />
        </Button>
      </div>

      {monthBudgets.length > 0 && (
        <Card className="mb-6 p-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total terpakai</p>
              <p className="text-2xl font-bold">{formatMoney(totalSpent)}</p>
            </div>
            <p className="text-sm text-muted-foreground">
              dari {formatMoney(totalLimit)}
            </p>
          </div>
          <Progress
            className="mt-3"
            value={totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0}
          />
        </Card>
      )}

      {progresses.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="Belum ada budget bulan ini"
          description="Buat budget per kategori agar pengeluaranmu lebih terkontrol."
          action={
            <Button onClick={openAdd} className="gap-1.5">
              <Plus className="size-4" /> Buat budget
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {progresses.map((p) => {
            const cat = catById.get(p.budget.categoryId);
            return (
              <Card key={p.budget.id} className="group p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex size-9 items-center justify-center rounded-lg"
                      style={{
                        background: `${cat?.color ?? "#64748b"}1a`,
                        color: cat?.color ?? "#64748b",
                      }}
                    >
                      <Icon name={cat?.icon ?? "MoreHorizontal"} />
                    </span>
                    <div>
                      <p className="font-medium text-foreground">
                        {cat?.name ?? "Kategori"}
                      </p>
                      <Badge variant={statusVariant(p.status)}>
                        {statusLabel(p.status)}
                      </Badge>
                    </div>
                  </div>
                  <div className="flex opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => openEdit(p.budget)}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      onClick={() => {
                        deleteBudget(p.budget.id);
                        toast("Budget dihapus", { tone: "success" });
                      }}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{formatMoney(p.spent)}</span>
                    <span className="text-muted-foreground">
                      / {formatMoney(p.budget.limitAmount)}
                    </span>
                  </div>
                  <Progress
                    value={p.pct}
                    indicatorClassName={statusIndicator(p.status)}
                  />
                  <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                    <span>
                      {p.remaining >= 0
                        ? `Sisa ${formatMoney(p.remaining)}`
                        : `Lebih ${formatMoney(-p.remaining)}`}
                    </span>
                    <span>Jatah/hari {formatMoney(p.dailyAllowance)}</span>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <BudgetDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
        periodMonth={periodMonth}
      />
    </>
  );
}
