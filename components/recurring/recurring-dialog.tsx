"use client";

import * as React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { todayISO } from "@/lib/format";
import {
  FREQUENCY_LABEL,
  TRANSACTION_TYPE_LABEL,
  type Frequency,
  type RecurringRule,
  type TransactionType,
} from "@/lib/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { MoneyInput } from "@/components/money-input";
import { cn } from "@/lib/utils";

const TYPES: TransactionType[] = [
  "expense",
  "income",
  "transfer",
  "debt",
  "savings",
  "investment",
];

export function RecurringDialog({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  editing?: RecurringRule | null;
}) {
  const data = useStore((s) => s.data);
  const addRecurring = useStore((s) => s.addRecurring);
  const updateRecurring = useStore((s) => s.updateRecurring);
  const isPro = data.profile.plan === "pro";
  const activeAccounts = data.accounts.filter((a) => !a.isArchived);

  const [type, setType] = React.useState<TransactionType>("expense");
  const [amount, setAmount] = React.useState(0);
  const [accountId, setAccountId] = React.useState("");
  const [toAccountId, setToAccountId] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [frequency, setFrequency] = React.useState<Frequency>("monthly");
  const [startDate, setStartDate] = React.useState(todayISO());
  const [endDate, setEndDate] = React.useState("");
  const [autoCreate, setAutoCreate] = React.useState(false);
  const [notes, setNotes] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    if (editing) {
      setType(editing.type);
      setAmount(editing.amount);
      setAccountId(editing.accountId);
      setToAccountId(editing.toAccountId ?? "");
      setCategoryId(editing.categoryId ?? "");
      setFrequency(editing.frequency);
      setStartDate(editing.startDate);
      setEndDate(editing.endDate ?? "");
      setAutoCreate(editing.autoCreate);
      setNotes(editing.notes ?? "");
    } else {
      setType("expense");
      setAmount(0);
      setAccountId(activeAccounts[0]?.id ?? "");
      setToAccountId(activeAccounts[1]?.id ?? "");
      setCategoryId("");
      setFrequency("monthly");
      setStartDate(todayISO());
      setEndDate("");
      setAutoCreate(false);
      setNotes("");
    }
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editing]);

  const isTransfer = type === "transfer";
  const catKind = type === "income" ? "income" : "expense";
  const categories = data.categories.filter((c) => c.kind === catKind);

  function save() {
    if (amount <= 0) return setError("Masukkan jumlah lebih dari nol.");
    if (!accountId) return setError("Pilih akun.");
    if (isTransfer && (!toAccountId || toAccountId === accountId))
      return setError("Pilih akun tujuan transfer yang berbeda.");

    const payload = {
      type,
      amount,
      accountId,
      toAccountId: isTransfer ? toAccountId : null,
      categoryId: isTransfer ? null : categoryId || null,
      frequency,
      startDate,
      endDate: endDate || null,
      autoCreate: isPro ? autoCreate : false,
      notes: notes.trim() || undefined,
    };

    if (editing) {
      updateRecurring(editing.id, payload);
      toast("Aturan diperbarui", { tone: "success" });
    } else {
      addRecurring(payload);
      toast("Transaksi berulang dibuat", { tone: "success" });
    }
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Transaksi Berulang" : "Transaksi Berulang"}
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
        <div className="flex flex-wrap gap-2">
          {TYPES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                type === t
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-input bg-background hover:bg-accent",
              )}
            >
              {TRANSACTION_TYPE_LABEL[t]}
            </button>
          ))}
        </div>

        <div className="space-y-1.5">
          <Label>Jumlah</Label>
          <MoneyInput value={amount} onChange={setAmount} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>{isTransfer ? "Dari akun" : "Akun"}</Label>
            <Select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              {activeAccounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
          </div>
          {isTransfer ? (
            <div className="space-y-1.5">
              <Label>Ke akun</Label>
              <Select
                value={toAccountId}
                onChange={(e) => setToAccountId(e.target.value)}
              >
                <option value="">Pilih akun…</option>
                {activeAccounts
                  .filter((a) => a.id !== accountId)
                  .map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
              </Select>
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label>Kategori</Label>
              <Select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Tanpa kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Frekuensi</Label>
            <Select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value as Frequency)}
            >
              {(Object.keys(FREQUENCY_LABEL) as Frequency[]).map((f) => (
                <option key={f} value={f}>
                  {FREQUENCY_LABEL[f]}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Mulai</Label>
            <Input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Berakhir (opsional)</Label>
          <Input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label>Catatan</Label>
          <Input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="mis. Gaji bulanan, Netflix"
          />
        </div>

        {isPro ? (
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={autoCreate}
              onChange={(e) => setAutoCreate(e.target.checked)}
              className="size-4 rounded border-input accent-primary"
            />
            Buat transaksi otomatis saat jatuh tempo
          </label>
        ) : (
          <div className="flex items-center justify-between rounded-lg bg-primary/5 p-3 text-sm">
            <span className="flex items-center gap-2 text-muted-foreground">
              <Sparkles className="size-4 text-primary" />
              Otomatis saat jatuh tempo (Pro)
            </span>
            <Link href="/pricing" className="font-medium text-primary hover:underline">
              Upgrade
            </Link>
          </div>
        )}

        {error && (
          <p className="form-error">
            {error}
          </p>
        )}
      </div>
    </Dialog>
  );
}
