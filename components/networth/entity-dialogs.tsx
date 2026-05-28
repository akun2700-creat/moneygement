"use client";

import * as React from "react";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import {
  ASSET_TYPE_LABEL,
  LIABILITY_TYPE_LABEL,
  type Asset,
  type AssetType,
  type Liability,
  type LiabilityType,
} from "@/lib/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { MoneyInput } from "@/components/money-input";

export function AssetDialog({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  editing?: Asset | null;
}) {
  const addAsset = useStore((s) => s.addAsset);
  const updateAsset = useStore((s) => s.updateAsset);

  const [name, setName] = React.useState("");
  const [type, setType] = React.useState<AssetType>("gold");
  const [currentValue, setCurrentValue] = React.useState(0);
  const [purchaseValue, setPurchaseValue] = React.useState(0);
  const [acquiredOn, setAcquiredOn] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name);
      setType(editing.type);
      setCurrentValue(editing.currentValue);
      setPurchaseValue(editing.purchaseValue ?? 0);
      setAcquiredOn(editing.acquiredOn ?? "");
    } else {
      setName("");
      setType("gold");
      setCurrentValue(0);
      setPurchaseValue(0);
      setAcquiredOn("");
    }
    setError(null);
  }, [open, editing]);

  function save() {
    if (!name.trim()) return setError("Masukkan nama aset.");
    const payload = {
      name: name.trim(),
      type,
      currentValue,
      purchaseValue: purchaseValue || undefined,
      acquiredOn: acquiredOn || undefined,
    };
    if (editing) {
      updateAsset(editing.id, payload);
      toast("Aset diperbarui", { tone: "success" });
    } else {
      addAsset(payload);
      toast("Aset ditambahkan", { tone: "success" });
    }
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Aset" : "Tambah Aset"}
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
          <Label>Nama aset</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="mis. Emas Antam, Reksa Dana"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Jenis</Label>
          <Select
            value={type}
            onChange={(e) => setType(e.target.value as AssetType)}
          >
            {(Object.keys(ASSET_TYPE_LABEL) as AssetType[]).map((t) => (
              <option key={t} value={t}>
                {ASSET_TYPE_LABEL[t]}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Nilai saat ini</Label>
            <MoneyInput value={currentValue} onChange={setCurrentValue} />
          </div>
          <div className="space-y-1.5">
            <Label>Nilai beli (opsional)</Label>
            <MoneyInput value={purchaseValue} onChange={setPurchaseValue} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Tanggal perolehan (opsional)</Label>
          <Input
            type="date"
            value={acquiredOn}
            onChange={(e) => setAcquiredOn(e.target.value)}
          />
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

export function LiabilityDialog({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  editing?: Liability | null;
}) {
  const addLiability = useStore((s) => s.addLiability);
  const updateLiability = useStore((s) => s.updateLiability);

  const [name, setName] = React.useState("");
  const [type, setType] = React.useState<LiabilityType>("paylater");
  const [balance, setBalance] = React.useState(0);
  const [monthlyPayment, setMonthlyPayment] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name);
      setType(editing.type);
      setBalance(editing.balance);
      setMonthlyPayment(editing.monthlyPayment ?? 0);
    } else {
      setName("");
      setType("paylater");
      setBalance(0);
      setMonthlyPayment(0);
    }
    setError(null);
  }, [open, editing]);

  function save() {
    if (!name.trim()) return setError("Masukkan nama utang.");
    const payload = {
      name: name.trim(),
      type,
      balance,
      monthlyPayment: monthlyPayment || undefined,
    };
    if (editing) {
      updateLiability(editing.id, payload);
      toast("Utang diperbarui", { tone: "success" });
    } else {
      addLiability(payload);
      toast("Utang ditambahkan", { tone: "success" });
    }
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Utang" : "Tambah Utang"}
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
          <Label>Nama utang</Label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="mis. Paylater, KPR, Cicilan motor"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Jenis</Label>
          <Select
            value={type}
            onChange={(e) => setType(e.target.value as LiabilityType)}
          >
            {(Object.keys(LIABILITY_TYPE_LABEL) as LiabilityType[]).map((t) => (
              <option key={t} value={t}>
                {LIABILITY_TYPE_LABEL[t]}
              </option>
            ))}
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Sisa utang</Label>
            <MoneyInput value={balance} onChange={setBalance} />
          </div>
          <div className="space-y-1.5">
            <Label>Cicilan/bulan (opsional)</Label>
            <MoneyInput value={monthlyPayment} onChange={setMonthlyPayment} />
          </div>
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
