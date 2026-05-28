"use client";

import * as React from "react";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import type { Budget } from "@/lib/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { MoneyInput } from "@/components/money-input";

export function BudgetDialog({
  open,
  onOpenChange,
  editing,
  periodMonth,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  editing?: Budget | null;
  periodMonth: string;
}) {
  const data = useStore((s) => s.data);
  const addBudget = useStore((s) => s.addBudget);
  const updateBudget = useStore((s) => s.updateBudget);

  const [categoryId, setCategoryId] = React.useState("");
  const [limit, setLimit] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);

  const used = new Set(
    data.budgets
      .filter((b) => b.periodMonth === periodMonth && b.id !== editing?.id)
      .map((b) => b.categoryId),
  );
  const expenseCats = data.categories.filter(
    (c) => c.kind === "expense" && (!used.has(c.id) || c.id === categoryId),
  );

  React.useEffect(() => {
    if (!open) return;
    if (editing) {
      setCategoryId(editing.categoryId);
      setLimit(editing.limitAmount);
    } else {
      setCategoryId(expenseCats[0]?.id ?? "");
      setLimit(0);
    }
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing]);

  function save() {
    if (!categoryId) return setError("Pilih kategori.");
    if (limit <= 0) return setError("Masukkan limit lebih dari nol.");
    if (editing) {
      updateBudget(editing.id, { categoryId, limitAmount: limit });
      toast("Budget diperbarui", { tone: "success" });
    } else {
      addBudget({ categoryId, periodMonth, limitAmount: limit });
      toast("Budget ditambahkan", { tone: "success" });
    }
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Budget" : "Tambah Budget"}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={save}>{editing ? "Simpan" : "Tambah"}</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label>Kategori</Label>
          <Select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            disabled={!!editing}
          >
            {expenseCats.length === 0 && (
              <option value="">Semua kategori sudah punya budget</option>
            )}
            {expenseCats.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Limit bulanan</Label>
          <MoneyInput value={limit} onChange={setLimit} />
        </div>
        {error && (
          <p className="form-error">
            {error}
          </p>
        )}
      </div>
    </Dialog>
  );
}
