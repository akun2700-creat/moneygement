"use client";

import * as React from "react";
import { useStore } from "@/lib/store";
import { canAddAccount } from "@/lib/plan";
import { toast } from "@/lib/toast";
import { ACCOUNT_TYPE_LABEL, type Account, type AccountType } from "@/lib/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { MoneyInput } from "@/components/money-input";
import { Icon, ICON_NAMES } from "@/components/icon";
import { cn } from "@/lib/utils";

export const PALETTE = [
  "#10b981", "#1e40af", "#0ea5e9", "#7c3aed", "#ec4899",
  "#f97316", "#eab308", "#ef4444", "#14b8a6", "#64748b",
];

export function ColorPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (c: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {PALETTE.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onChange(c)}
          style={{ background: c }}
          className={cn(
            "size-7 rounded-full ring-offset-2 transition-all",
            value === c && "ring-2 ring-foreground",
          )}
          aria-label={c}
        />
      ))}
    </div>
  );
}

export function IconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (i: string) => void;
}) {
  return (
    <div className="grid max-h-32 grid-cols-8 gap-1.5 overflow-y-auto rounded-lg border p-2">
      {ICON_NAMES.map((name) => (
        <button
          key={name}
          type="button"
          onClick={() => onChange(name)}
          className={cn(
            "flex aspect-square items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent",
            value === name && "bg-primary/10 text-primary",
          )}
        >
          <Icon name={name} />
        </button>
      ))}
    </div>
  );
}

export function AccountDialog({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  editing?: Account | null;
}) {
  const data = useStore((s) => s.data);
  const addAccount = useStore((s) => s.addAccount);
  const updateAccount = useStore((s) => s.updateAccount);

  const [name, setName] = React.useState("");
  const [type, setType] = React.useState<AccountType>("bank");
  const [balance, setBalance] = React.useState(0);
  const [color, setColor] = React.useState(PALETTE[0]);
  const [icon, setIcon] = React.useState("Wallet");
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name);
      setType(editing.type);
      setBalance(editing.initialBalance);
      setColor(editing.color);
      setIcon(editing.icon);
    } else {
      setName("");
      setType("bank");
      setBalance(0);
      setColor(PALETTE[0]);
      setIcon("Wallet");
    }
    setError(null);
  }, [open, editing]);

  function save() {
    if (!name.trim()) return setError("Masukkan nama akun.");
    if (editing) {
      updateAccount(editing.id, {
        name: name.trim(),
        type,
        initialBalance: balance,
        color,
        icon,
      });
      toast("Akun diperbarui", { tone: "success" });
    } else {
      if (!canAddAccount(data.profile.plan, data.accounts.length)) {
        toast("Batas akun tercapai", {
          tone: "error",
          description: "Paket Free dibatasi 3 akun. Upgrade ke Pro.",
        });
        return;
      }
      addAccount({
        name: name.trim(),
        type,
        initialBalance: balance,
        currency: data.profile.currency,
        icon,
        color,
        isArchived: false,
      });
      toast("Akun ditambahkan", { tone: "success" });
    }
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Akun" : "Tambah Akun"}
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
          <Label htmlFor="acc-name">Nama akun</Label>
          <Input
            id="acc-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="mis. BCA, GoPay, Dompet"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Jenis</Label>
            <Select
              value={type}
              onChange={(e) => setType(e.target.value as AccountType)}
            >
              {(Object.keys(ACCOUNT_TYPE_LABEL) as AccountType[]).map((t) => (
                <option key={t} value={t}>
                  {ACCOUNT_TYPE_LABEL[t]}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>{editing ? "Saldo awal" : "Saldo saat ini"}</Label>
            <MoneyInput
              value={balance}
              onChange={setBalance}
              allowNegative={type === "credit"}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Warna</Label>
          <ColorPicker value={color} onChange={setColor} />
        </div>
        <div className="space-y-1.5">
          <Label>Ikon</Label>
          <IconPicker value={icon} onChange={setIcon} />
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
