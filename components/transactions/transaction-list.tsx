"use client";

import * as React from "react";
import { ArrowRight, Pencil, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { useUIStore } from "@/lib/ui-store";
import { toast } from "@/lib/toast";
import { formatMoney, relativeDay } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { Icon } from "@/components/icon";
import { cn } from "@/lib/utils";

function amountDisplay(t: Transaction): { text: string; cls: string } {
  if (t.type === "income")
    return { text: `+${formatMoney(t.amount)}`, cls: "text-emerald-600" };
  if (t.type === "transfer")
    return { text: formatMoney(t.amount), cls: "text-foreground" };
  return { text: `-${formatMoney(t.amount)}`, cls: "text-rose-600" };
}

export function TransactionList({
  transactions,
  groupByDate = true,
}: {
  transactions: Transaction[];
  groupByDate?: boolean;
}) {
  const { categories, accounts } = useStore((s) => s.data);
  const deleteTransaction = useStore((s) => s.deleteTransaction);
  const openTxDialog = useUIStore((s) => s.openTxDialog);

  const catById = React.useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  );
  const accById = React.useMemo(
    () => new Map(accounts.map((a) => [a.id, a])),
    [accounts],
  );

  const groups = React.useMemo(() => {
    if (!groupByDate) return [["", transactions]] as [string, Transaction[]][];
    const map = new Map<string, Transaction[]>();
    for (const t of transactions) {
      const key = t.occurredOn;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(t);
    }
    return [...map.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [transactions, groupByDate]);

  return (
    <div className="space-y-4">
      {groups.map(([date, items]) => (
        <div key={date || "all"}>
          {groupByDate && date && (
            <p className="mb-1.5 px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {relativeDay(date)}
            </p>
          )}
          <div className="divide-y divide-border overflow-hidden rounded-2xl border bg-card">
            {items.map((t) => {
              const cat = t.categoryId ? catById.get(t.categoryId) : undefined;
              const acc = accById.get(t.accountId);
              const toAcc = t.toAccountId ? accById.get(t.toAccountId) : undefined;
              const amt = amountDisplay(t);
              const color = cat?.color ?? "#64748b";
              return (
                <div
                  key={t.id}
                  className="group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-accent/50"
                >
                  <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl"
                    style={{ background: `${color}26`, color }}
                  >
                    <Icon name={cat?.icon ?? "ArrowLeftRight"} className="size-[18px]" />
                  </span>
                  <button
                    onClick={() => openTxDialog(t)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate text-sm font-semibold text-foreground">
                      {t.notes || cat?.name || "Transaksi"}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                      {acc?.name}
                      {t.type === "transfer" && toAcc && (
                        <>
                          <ArrowRight className="size-3" />
                          {toAcc.name}
                        </>
                      )}
                      {cat && t.type !== "transfer" && (
                        <>
                          <span className="text-border">·</span> {cat.name}
                        </>
                      )}
                      {t.isRecurring && (
                        <span className="rounded-full bg-muted px-1.5 text-[10px]">
                          Berulang
                        </span>
                      )}
                    </p>
                  </button>
                  <span className={cn("num text-sm font-semibold", amt.cls)}>
                    {amt.text}
                  </span>
                  <div className="flex items-center opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => openTxDialog(t)}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                      aria-label="Edit"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        deleteTransaction(t.id);
                        toast("Transaksi dihapus", { tone: "success" });
                      }}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Hapus"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
