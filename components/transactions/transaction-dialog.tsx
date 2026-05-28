"use client";

import * as React from "react";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  LineChart,
  PiggyBank,
  Receipt,
  type LucideIcon,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useUIStore } from "@/lib/ui-store";
import { accountBalance, isInMonth } from "@/lib/finance";
import { canAddTransactionThisMonth } from "@/lib/plan";
import { formatMoney, parseISO, todayISO } from "@/lib/format";
import { toast } from "@/lib/toast";
import {
  TRANSACTION_TYPE_LABEL,
  type TransactionType,
} from "@/lib/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const TYPE_META: Record<
  TransactionType,
  { icon: LucideIcon; active: string }
> = {
  expense: {
    icon: ArrowDownLeft,
    active: "border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-400",
  },
  income: {
    icon: ArrowUpRight,
    active:
      "border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  transfer: {
    icon: ArrowLeftRight,
    active: "border-sky-500 bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  savings: {
    icon: PiggyBank,
    active:
      "border-violet-500 bg-violet-500/10 text-violet-600 dark:text-violet-400",
  },
  investment: {
    icon: LineChart,
    active: "border-primary bg-primary/10 text-primary",
  },
  debt: {
    icon: Receipt,
    active:
      "border-amber-500 bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
};

const TYPE_ORDER: TransactionType[] = [
  "expense",
  "income",
  "transfer",
  "savings",
  "investment",
  "debt",
];

function parseAmount(raw: string): number {
  const digits = raw.replace(/[^0-9]/g, "");
  return digits ? parseInt(digits, 10) : 0;
}

function groupDigits(n: number): string {
  return n > 0 ? n.toLocaleString("id-ID") : "";
}

export function TransactionDialog() {
  const { txDialogOpen, editingTx, defaultType, closeTxDialog } = useUIStore();
  const data = useStore((s) => s.data);
  const addTransaction = useStore((s) => s.addTransaction);
  const updateTransaction = useStore((s) => s.updateTransaction);

  const activeAccounts = data.accounts.filter((a) => !a.isArchived);

  const [type, setType] = React.useState<TransactionType>("expense");
  const [amountStr, setAmountStr] = React.useState("");
  const [accountId, setAccountId] = React.useState("");
  const [toAccountId, setToAccountId] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [occurredOn, setOccurredOn] = React.useState(todayISO());
  const [notes, setNotes] = React.useState("");
  const [tags, setTags] = React.useState("");
  const [isRecurring, setIsRecurring] = React.useState(false);
  const [allowNegative, setAllowNegative] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Reset form whenever the dialog is (re)opened.
  React.useEffect(() => {
    if (!txDialogOpen) return;
    if (editingTx) {
      setType(editingTx.type);
      setAmountStr(groupDigits(editingTx.amount));
      setAccountId(editingTx.accountId);
      setToAccountId(editingTx.toAccountId ?? "");
      setCategoryId(editingTx.categoryId ?? "");
      setOccurredOn(editingTx.occurredOn);
      setNotes(editingTx.notes ?? "");
      setTags(editingTx.tags.join(", "));
      setIsRecurring(editingTx.isRecurring);
    } else {
      setType(defaultType);
      setAmountStr("");
      setAccountId(activeAccounts[0]?.id ?? "");
      setToAccountId(activeAccounts[1]?.id ?? "");
      setCategoryId("");
      setOccurredOn(todayISO());
      setNotes("");
      setTags("");
      setIsRecurring(false);
    }
    setAllowNegative(false);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [txDialogOpen, editingTx, defaultType]);

  const amount = parseAmount(amountStr);
  const isTransfer = type === "transfer";
  const isOutflow = type !== "income";
  const catKind = type === "income" ? "income" : "expense";
  const categories = data.categories.filter((c) => c.kind === catKind);

  const sourceAccount = activeAccounts.find((a) => a.id === accountId);
  const othersTx = data.transactions.filter((t) => t.id !== editingTx?.id);
  const projected = sourceAccount
    ? accountBalance(sourceAccount, othersTx) + (isOutflow ? -amount : amount)
    : 0;
  const willGoNegative = isOutflow && sourceAccount && projected < 0;

  function submit() {
    setError(null);
    if (amount <= 0) return setError("Masukkan jumlah lebih dari nol.");
    if (!accountId) return setError("Pilih akun terlebih dahulu.");
    if (isTransfer) {
      if (!toAccountId) return setError("Pilih akun tujuan transfer.");
      if (toAccountId === accountId)
        return setError("Akun asal dan tujuan tidak boleh sama.");
    }
    if (willGoNegative && !allowNegative) {
      return setError(
        `Saldo ${sourceAccount?.name} akan minus (${formatMoney(
          projected,
        )}). Centang "izinkan saldo minus" untuk melanjutkan.`,
      );
    }

    // Plan limit check (only when creating a new transaction)
    if (!editingTx) {
      const d = parseISO(occurredOn);
      const monthCount = data.transactions.filter((t) =>
        isInMonth(t.occurredOn, d.getFullYear(), d.getMonth()),
      ).length;
      if (!canAddTransactionThisMonth(data.profile.plan, monthCount)) {
        toast("Batas transaksi tercapai", {
          tone: "error",
          description:
            "Paket Free dibatasi 100 transaksi/bulan. Upgrade ke Pro untuk tak terbatas.",
        });
        return;
      }
    }

    const cleanTags = tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 10);

    const payload = {
      type,
      amount,
      accountId,
      toAccountId: isTransfer ? toAccountId : null,
      categoryId: isTransfer ? null : categoryId || null,
      occurredOn,
      notes: notes.trim() || undefined,
      tags: cleanTags,
      isRecurring,
    };

    if (editingTx) {
      updateTransaction(editingTx.id, payload);
      toast("Transaksi diperbarui", { tone: "success" });
    } else {
      addTransaction(payload);
      toast("Transaksi ditambahkan", {
        tone: "success",
        description: `${TRANSACTION_TYPE_LABEL[type]} ${formatMoney(amount)}`,
      });
    }
    closeTxDialog();
  }

  if (activeAccounts.length === 0 && txDialogOpen) {
    return (
      <Dialog
        open={txDialogOpen}
        onOpenChange={(o) => !o && closeTxDialog()}
        title="Belum ada akun"
        description="Tambahkan minimal satu akun atau dompet sebelum mencatat transaksi."
        footer={
          <Button onClick={closeTxDialog} variant="outline">
            Mengerti
          </Button>
        }
      />
    );
  }

  return (
    <Dialog
      open={txDialogOpen}
      onOpenChange={(o) => !o && closeTxDialog()}
      title={editingTx ? "Edit Transaksi" : "Catat Transaksi"}
      footer={
        <>
          <Button variant="outline" onClick={closeTxDialog}>
            Batal
          </Button>
          <Button onClick={submit}>
            {editingTx ? "Simpan" : "Tambah"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        {/* Type selector */}
        <div className="grid grid-cols-3 gap-2">
          {TYPE_ORDER.map((t) => {
            const meta = TYPE_META[t];
            const TypeIcon = meta.icon;
            const selected = type === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setType(t)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-xl border py-2.5 text-xs font-semibold transition-all",
                  selected
                    ? meta.active
                    : "border-input text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <TypeIcon className="size-4" />
                {TRANSACTION_TYPE_LABEL[t]}
              </button>
            );
          })}
        </div>

        {/* Amount */}
        <div className="space-y-1.5">
          <Label htmlFor="amount">Jumlah</Label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-semibold text-muted-foreground">
              Rp
            </span>
            <Input
              id="amount"
              inputMode="numeric"
              autoComplete="off"
              value={amountStr}
              onChange={(e) => setAmountStr(groupDigits(parseAmount(e.target.value)))}
              placeholder="0"
              className="h-14 pl-11 text-2xl font-bold"
            />
          </div>
        </div>

        {/* Accounts */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

        {/* Date */}
        <div className="space-y-1.5">
          <Label htmlFor="date">Tanggal</Label>
          <Input
            id="date"
            type="date"
            value={occurredOn}
            onChange={(e) => setOccurredOn(e.target.value)}
          />
        </div>

        {/* Notes + tags */}
        <div className="space-y-1.5">
          <Label htmlFor="notes">Catatan</Label>
          <Textarea
            id="notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="mis. Makan siang bareng tim"
            rows={2}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="tags">Tags (pisahkan dengan koma)</Label>
          <Input
            id="tags"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="kerja, makan"
          />
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isRecurring}
            onChange={(e) => setIsRecurring(e.target.checked)}
            className="size-4 rounded border-input accent-primary"
          />
          Tandai sebagai transaksi berulang
        </label>

        {willGoNegative && (
          <label className="surface-warning flex items-center gap-2 rounded-lg p-2.5 text-sm">
            <input
              type="checkbox"
              checked={allowNegative}
              onChange={(e) => setAllowNegative(e.target.checked)}
              className="size-4 rounded border-input accent-amber-600"
            />
            Izinkan saldo minus untuk {sourceAccount?.name}
          </label>
        )}

        {error && <p className="form-error">{error}</p>}
      </div>
    </Dialog>
  );
}
