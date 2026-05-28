"use client";

import * as React from "react";
import { Pencil, Plus, Target, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { goalProgress } from "@/lib/finance";
import { formatMoney, formatDate } from "@/lib/format";
import type { Goal } from "@/lib/types";
import { toast } from "@/lib/toast";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { GoalDialog, ContributeDialog } from "@/components/goals/goal-dialogs";

export default function GoalsPage() {
  const data = useStore((s) => s.data);
  const deleteGoal = useStore((s) => s.deleteGoal);

  const [goalDialog, setGoalDialog] = React.useState(false);
  const [editing, setEditing] = React.useState<Goal | null>(null);
  const [contribFor, setContribFor] = React.useState<Goal | null>(null);
  const [contribOpen, setContribOpen] = React.useState(false);

  return (
    <>
      <PageHeader
        title="Tujuan Keuangan"
        description="Wujudkan impian finansialmu, selangkah demi selangkah."
        action={
          <Button
            onClick={() => {
              setEditing(null);
              setGoalDialog(true);
            }}
            className="gap-1.5"
          >
            <Plus className="size-4" /> Tambah
          </Button>
        }
      />

      {data.goals.length === 0 ? (
        <EmptyState
          icon={Target}
          title="Belum ada tujuan"
          description="Buat tujuan seperti dana darurat, beli laptop, atau liburan."
          action={
            <Button
              onClick={() => {
                setEditing(null);
                setGoalDialog(true);
              }}
              className="gap-1.5"
            >
              <Plus className="size-4" /> Buat tujuan
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {data.goals.map((g) => {
            const p = goalProgress(g);
            return (
              <Card key={g.id} className="group p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex size-10 items-center justify-center rounded-xl"
                      style={{ background: `${g.color}1a`, color: g.color }}
                    >
                      <Target className="size-5" />
                    </span>
                    <div>
                      <p className="font-semibold text-foreground">{g.name}</p>
                      {g.deadline && (
                        <p className="text-xs text-muted-foreground">
                          Target {formatDate(g.deadline)}
                        </p>
                      )}
                    </div>
                  </div>
                  {p.done ? (
                    <Badge variant="success">Tercapai 🎉</Badge>
                  ) : (
                    <div className="flex opacity-0 transition-opacity group-hover:opacity-100">
                      <button
                        onClick={() => {
                          setEditing(g);
                          setGoalDialog(true);
                        }}
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                      >
                        <Pencil className="size-4" />
                      </button>
                      <button
                        onClick={() => {
                          deleteGoal(g.id);
                          toast("Tujuan dihapus", { tone: "success" });
                        }}
                        className="rounded-md p-1.5 text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <div className="mb-1.5 flex items-end justify-between">
                    <span className="text-lg font-bold">
                      {formatMoney(g.currentAmount)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      / {formatMoney(g.targetAmount)}
                    </span>
                  </div>
                  <Progress value={p.pct} indicatorClassName="bg-primary" />
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>{Math.round(p.pct)}% tercapai</span>
                    {p.suggestedMonthly && p.monthsLeft ? (
                      <span>
                        Saran {formatMoney(p.suggestedMonthly)}/bln ·{" "}
                        {p.monthsLeft} bln lagi
                      </span>
                    ) : (
                      <span>Sisa {formatMoney(p.remaining)}</span>
                    )}
                  </div>
                </div>

                {!p.done && (
                  <Button
                    variant="outline"
                    className="mt-4 w-full gap-1.5"
                    onClick={() => {
                      setContribFor(g);
                      setContribOpen(true);
                    }}
                  >
                    <Plus className="size-4" /> Tambah tabungan
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <GoalDialog
        open={goalDialog}
        onOpenChange={setGoalDialog}
        editing={editing}
      />
      <ContributeDialog
        open={contribOpen}
        onOpenChange={setContribOpen}
        goal={contribFor}
      />
    </>
  );
}
