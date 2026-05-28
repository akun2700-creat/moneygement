"use client";

import * as React from "react";
import { CalendarClock, Pencil, Plus, Repeat, Trash2, Zap } from "lucide-react";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { formatDate, formatMoney, todayISO } from "@/lib/format";
import {
  FREQUENCY_LABEL,
  TRANSACTION_TYPE_LABEL,
  type RecurringRule,
} from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icon";
import { RecurringDialog } from "@/components/recurring/recurring-dialog";

function amountClass(type: RecurringRule["type"]): string {
  if (type === "income") return "text-emerald-600";
  if (type === "transfer") return "text-foreground";
  return "text-rose-600";
}

export default function RecurringPage() {
  const data = useStore((s) => s.data);
  const postRecurring = useStore((s) => s.postRecurring);
  const deleteRecurring = useStore((s) => s.deleteRecurring);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<RecurringRule | null>(null);

  const today = todayISO();
  const catById = new Map(data.categories.map((c) => [c.id, c]));
  const rules = [...data.recurringRules].sort((a, b) =>
    a.nextDueOn < b.nextDueOn ? -1 : 1,
  );

  return (
    <>
      <PageHeader
        title="Transaksi Berulang"
        description="Gaji, cicilan, langganan, dan tagihan — catat sekali, jalan terus."
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setDialogOpen(true);
            }}
            className="gap-1.5"
          >
            <Plus className="size-4" /> Tambah
          </Button>
        }
      />

      {rules.length === 0 ? (
        <EmptyState
          icon={Repeat}
          title="Belum ada transaksi berulang"
          description="Tambahkan gaji bulanan, cicilan, atau langganan agar tercatat otomatis."
          action={
            <Button
              onClick={() => {
                setEditing(null);
                setDialogOpen(true);
              }}
              className="gap-1.5"
            >
              <Plus className="size-4" /> Buat aturan
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {rules.map((r) => {
            const cat = r.categoryId ? catById.get(r.categoryId) : undefined;
            const color = cat?.color ?? "#64748b";
            const due = r.nextDueOn <= today;
            return (
              <Card key={r.id} className="group p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex size-10 items-center justify-center rounded-xl"
                      style={{ background: `${color}1a`, color }}
                    >
                      <Icon name={cat?.icon ?? "Repeat"} className="size-5" />
                    </span>
                    <div>
                      <p className="font-medium text-foreground">
                        {r.notes || cat?.name || TRANSACTION_TYPE_LABEL[r.type]}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {TRANSACTION_TYPE_LABEL[r.type]} ·{" "}
                        {FREQUENCY_LABEL[r.frequency]}
                      </p>
                    </div>
                  </div>
                  <div className="flex opacity-0 transition-opacity group-hover:opacity-100">
                    <button
                      onClick={() => {
                        setEditing(r);
                        setDialogOpen(true);
                      }}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <Pencil className="size-4" />
                    </button>
                    <button
                      onClick={() => {
                        deleteRecurring(r.id);
                        toast("Aturan dihapus", { tone: "success" });
                      }}
                      className="rounded-md p-1.5 text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-end justify-between">
                  <span className={`text-xl font-bold ${amountClass(r.type)}`}>
                    {formatMoney(r.amount)}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {r.autoCreate && (
                      <Badge variant="success">
                        <Zap className="mr-1 size-3" /> Otomatis
                      </Badge>
                    )}
                    {due ? (
                      <Badge variant="warning">Jatuh tempo</Badge>
                    ) : (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <CalendarClock className="size-3.5" />
                        {formatDate(r.nextDueOn)}
                      </span>
                    )}
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="mt-3 w-full gap-1.5"
                  onClick={() => {
                    postRecurring(r.id);
                    toast("Transaksi dicatat", {
                      tone: "success",
                      description: `${formatMoney(r.amount)} · jadwal berikutnya diperbarui`,
                    });
                  }}
                >
                  <Plus className="size-4" /> Catat sekarang
                </Button>
              </Card>
            );
          })}
        </div>
      )}

      <RecurringDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
      />
    </>
  );
}
