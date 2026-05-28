"use client";

import * as React from "react";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import type { Category, CategoryKind } from "@/lib/types";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ColorPicker,
  IconPicker,
  PALETTE,
} from "@/components/accounts/account-dialog";
import { cn } from "@/lib/utils";

export function CategoryDialog({
  open,
  onOpenChange,
  editing,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  editing?: Category | null;
}) {
  const addCategory = useStore((s) => s.addCategory);
  const updateCategory = useStore((s) => s.updateCategory);

  const [name, setName] = React.useState("");
  const [kind, setKind] = React.useState<CategoryKind>("expense");
  const [color, setColor] = React.useState(PALETTE[0]);
  const [icon, setIcon] = React.useState("ShoppingBag");
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    if (editing) {
      setName(editing.name);
      setKind(editing.kind);
      setColor(editing.color);
      setIcon(editing.icon);
    } else {
      setName("");
      setKind("expense");
      setColor(PALETTE[0]);
      setIcon("ShoppingBag");
    }
    setError(null);
  }, [open, editing]);

  function save() {
    if (!name.trim()) return setError("Masukkan nama kategori.");
    if (editing) {
      updateCategory(editing.id, { name: name.trim(), kind, color, icon });
      toast("Kategori diperbarui", { tone: "success" });
    } else {
      addCategory({ name: name.trim(), kind, color, icon });
      toast("Kategori ditambahkan", { tone: "success" });
    }
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={editing ? "Edit Kategori" : "Tambah Kategori"}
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
          <Label>Nama kategori</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Tipe</Label>
          <div className="grid grid-cols-2 gap-2">
            {(["expense", "income"] as CategoryKind[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setKind(k)}
                className={cn(
                  "rounded-lg border py-2 text-sm font-medium transition-colors",
                  kind === k
                    ? "border-primary bg-primary/5 text-foreground"
                    : "border-input hover:bg-accent",
                )}
              >
                {k === "expense" ? "Pengeluaran" : "Pemasukan"}
              </button>
            ))}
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
