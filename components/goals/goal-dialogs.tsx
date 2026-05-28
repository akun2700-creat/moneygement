"use client";

import * as React from "react";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import type { Goal } from "@/lib/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { MoneyInput } from "@/components/money-input";
import { ColorPicker, PALETTE } from "@/components/accounts/account-dialog";

export function GoalDialog({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  editing?: Goal | null;
}) {
  const data = useStore((s) => s.data);
  const addGoal = useStore((s) => s.addGoal);
  const updateGoal = useStore((s) => s.updateGoal);

  const [name, setName] = React.useState("");
  const [target, setTarget] = React.useState(0);
  const [current, setCurrent] = React.useState(0);
  const [deadline, setDeadline] = React.useState("");
  const [accountId, setAccountId] = React.useState("");
  const [color, setColor] = React.useState(PALETTE[0]);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name);
      setTarget(editing.targetAmount);
      setCurrent(editing.currentAmount);
      setDeadline(editing.deadline ?? "");
      setAccountId(editing.accountId ?? "");
      setColor(editing.color);
    } else {
      setName("");
      setTarget(0);
      setCurrent(0);
      setDeadline("");
      setAccountId("");
      setColor(PALETTE[0]);
    }
    setError(null);
  }, [open, editing]);

  function save() {
    if (!name.trim()) return setError("Masukkan nama tujuan.");
    if (target <= 0) return setError("Masukkan target lebih dari nol.");
    const payload = {
      name: name.trim(),
      targetAmount: target,
      currentAmount: current,
      deadline: deadline || undefined,
      accountId: accountId || null,
      color,
    };
    if (editing) {
      updateGoal(editing.id, payload);
      toast("Tujuan diperbarui", { tone: "success" });
    } else {
      addGoal(payload);
      toast("Tujuan dibuat", { tone: "success" });
    }
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Tujuan" : "Tambah Tujuan"}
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
          <Label>Nama tujuan</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="mis. Dana Darurat, Beli Laptop"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Target</Label>
            <MoneyInput value={target} onChange={setTarget} />
          </div>
          <div className="space-y-1.5">
            <Label>Sudah terkumpul</Label>
            <MoneyInput value={current} onChange={setCurrent} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Target tanggal (opsional)</Label>
            <Input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Akun (opsional)</Label>
            <Select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
            >
              <option value="">Tidak ada</option>
              {data.accounts
                .filter((a) => !a.isArchived)
                .map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
            </Select>
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Warna</Label>
          <ColorPicker value={color} onChange={setColor} />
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

export function ContributeDialog({
  open,
  onOpenChange,
  goal,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  goal: Goal | null;
}) {
  const contributeGoal = useStore((s) => s.contributeGoal);
  const [amount, setAmount] = React.useState(0);

  React.useEffect(() => {
    if (open) setAmount(0);
  }, [open]);

  function save() {
    if (!goal || amount <= 0) return;
    contributeGoal(goal.id, amount);
    toast("Tabungan ditambahkan", { tone: "success" });
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={goal ? `Tabung untuk ${goal.name}` : "Tabung"}
      footer={
        <>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Batal
          </Button>
          <Button onClick={save}>Tambah</Button>
        </>
      }
    >
      <div className="space-y-1.5">
        <Label>Jumlah</Label>
        <MoneyInput value={amount} onChange={setAmount} />
      </div>
    </Dialog>
  );
}
