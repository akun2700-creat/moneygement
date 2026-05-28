"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, ScanLine, Sparkles, Upload } from "lucide-react";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import { todayISO } from "@/lib/format";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { MoneyInput } from "@/components/money-input";

type Stage = "idle" | "reading" | "review";

export function ReceiptScannerButton() {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="gap-1.5"
      >
        <ScanLine className="size-4" />
        <span className="hidden sm:inline">Scan struk</span>
      </Button>
      <ReceiptScannerDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

function ReceiptScannerDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
}) {
  const data = useStore((s) => s.data);
  const addTransaction = useStore((s) => s.addTransaction);
  const isPro = data.profile.plan === "pro";

  const [stage, setStage] = React.useState<Stage>("idle");
  const [amount, setAmount] = React.useState(0);
  const [merchant, setMerchant] = React.useState("");
  const [accountId, setAccountId] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");

  const expenseCats = data.categories.filter((c) => c.kind === "expense");
  const activeAccounts = data.accounts.filter((a) => !a.isArchived);

  React.useEffect(() => {
    if (open) {
      setStage("idle");
      setAccountId(activeAccounts[0]?.id ?? "");
      setCategoryId(
        expenseCats.find((c) => c.id === "cat_food")?.id ??
          expenseCats[0]?.id ??
          "",
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files?.[0]) return;
    setStage("reading");
    // Simulated OCR/AI extraction. Replace with a real Vision/LLM call in prod
    // (see docs/PRODUCT.md roadmap). Values below are demo placeholders.
    setTimeout(() => {
      setAmount(47500);
      setMerchant("Indomaret");
      setStage("review");
    }, 1300);
  }

  function save() {
    addTransaction({
      type: "expense",
      amount,
      accountId,
      toAccountId: null,
      categoryId: categoryId || null,
      occurredOn: todayISO(),
      notes: merchant,
      tags: ["struk"],
      isRecurring: false,
    });
    toast("Transaksi dari struk disimpan", { tone: "success" });
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Scan Struk"
      description="Foto struk dan biarkan AI mengisi detailnya."
    >
      {!isPro ? (
        <div className="flex flex-col items-center py-4 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Sparkles className="size-6" />
          </span>
          <p className="mt-3 font-semibold">Fitur Pro</p>
          <p className="mt-1 max-w-xs text-sm text-muted-foreground">
            Scan struk otomatis tersedia di paket Pro. Upgrade untuk mencatat
            transaksi cukup dengan memfoto struk.
          </p>
          <Link href="/pricing" className="mt-4">
            <Button>Upgrade ke Pro</Button>
          </Link>
        </div>
      ) : stage === "idle" ? (
        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors hover:bg-accent">
          <Upload className="size-8 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium">Pilih foto struk</p>
          <p className="text-xs text-muted-foreground">JPG atau PNG</p>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={onFile}
          />
        </label>
      ) : stage === "reading" ? (
        <div className="flex flex-col items-center py-10">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="mt-3 text-sm text-muted-foreground">
            AI sedang membaca struk…
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="surface-success rounded-lg p-2.5 text-xs">
            Hasil dibaca otomatis (demo). Periksa & sesuaikan sebelum simpan.
          </p>
          <div className="space-y-1.5">
            <Label>Merchant / catatan</Label>
            <Input
              value={merchant}
              onChange={(e) => setMerchant(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Jumlah</Label>
            <MoneyInput value={amount} onChange={setAmount} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Akun</Label>
              <Select
                value={accountId}
                onChange={(e) => setAccountId(e.target.value)}
              >
                {activeAccounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Kategori</Label>
              <Select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {expenseCats.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setStage("idle")}>
              Ulang
            </Button>
            <Button onClick={save}>Simpan</Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
