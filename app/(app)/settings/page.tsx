"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  LogOut,
  Pencil,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import {
  PRIMARY_GOAL_LABEL,
  type Category,
  type PrimaryGoal,
} from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { MoneyInput } from "@/components/money-input";
import { Icon } from "@/components/icon";
import { CategoryDialog } from "@/components/categories/category-dialog";

export default function SettingsPage() {
  const router = useRouter();
  const data = useStore((s) => s.data);
  const updateProfile = useStore((s) => s.updateProfile);
  const setPlan = useStore((s) => s.setPlan);
  const deleteCategory = useStore((s) => s.deleteCategory);
  const resetDemo = useStore((s) => s.resetDemo);
  const logout = useStore((s) => s.logout);

  const p = data.profile;
  const [name, setName] = React.useState(p.name);
  const [currency, setCurrency] = React.useState(p.currency);
  const [income, setIncome] = React.useState(p.monthlyIncome);
  const [cycleDay, setCycleDay] = React.useState(p.budgetCycleDay);
  const [goal, setGoal] = React.useState<PrimaryGoal>(p.primaryGoal);

  const [catDialog, setCatDialog] = React.useState(false);
  const [editCat, setEditCat] = React.useState<Category | null>(null);

  function saveProfile() {
    updateProfile({
      name: name.trim() || "Pengguna",
      currency,
      monthlyIncome: income,
      budgetCycleDay: cycleDay,
      primaryGoal: goal,
    });
    toast("Profil disimpan", { tone: "success" });
  }

  const incomeCats = data.categories.filter((c) => c.kind === "income");
  const expenseCats = data.categories.filter((c) => c.kind === "expense");

  return (
    <>
      <PageHeader title="Pengaturan" description="Kelola profil, paket, dan data." />

      <div className="space-y-6">
        {/* Profile */}
        <Card>
          <CardHeader>
            <CardTitle>Profil</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Nama</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label>Email</Label>
                <Input value={p.email} disabled />
              </div>
              <div className="space-y-1.5">
                <Label>Mata uang</Label>
                <Select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                >
                  <option value="IDR">Rupiah (IDR)</option>
                  <option value="USD">US Dollar (USD)</option>
                  <option value="SGD">Singapore Dollar (SGD)</option>
                  <option value="EUR">Euro (EUR)</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Estimasi pemasukan bulanan</Label>
                <MoneyInput value={income} onChange={setIncome} />
              </div>
              <div className="space-y-1.5">
                <Label>Tanggal awal siklus budget</Label>
                <Select
                  value={cycleDay}
                  onChange={(e) => setCycleDay(Number(e.target.value))}
                >
                  {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>
                      Tanggal {d}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Tujuan utama</Label>
                <Select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value as PrimaryGoal)}
                >
                  {(Object.keys(PRIMARY_GOAL_LABEL) as PrimaryGoal[]).map((g) => (
                    <option key={g} value={g}>
                      {PRIMARY_GOAL_LABEL[g]}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <Button onClick={saveProfile}>Simpan profil</Button>
          </CardContent>
        </Card>

        {/* Plan */}
        <Card>
          <CardHeader>
            <CardTitle>Paket</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Sparkles className="size-5" />
                </span>
                <div>
                  <p className="font-medium">
                    Paket {p.plan === "pro" ? "Pro" : "Free"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {p.plan === "pro"
                      ? "Semua fitur terbuka."
                      : "3 akun, 100 transaksi/bulan."}
                  </p>
                </div>
              </div>
              {p.plan === "pro" ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setPlan("free");
                    toast("Diturunkan ke Free", { tone: "default" });
                  }}
                >
                  Turunkan ke Free
                </Button>
              ) : (
                <Button onClick={() => router.push("/pricing")}>
                  Upgrade ke Pro
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Categories */}
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Kategori</CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditCat(null);
                setCatDialog(true);
              }}
              className="gap-1.5"
            >
              <Plus className="size-4" /> Tambah
            </Button>
          </CardHeader>
          <CardContent className="space-y-5">
            <CategoryGroup
              title="Pemasukan"
              items={incomeCats}
              onEdit={(c) => {
                setEditCat(c);
                setCatDialog(true);
              }}
              onDelete={(c) => {
                deleteCategory(c.id);
                toast("Kategori dihapus", { tone: "success" });
              }}
            />
            <CategoryGroup
              title="Pengeluaran"
              items={expenseCats}
              onEdit={(c) => {
                setEditCat(c);
                setCatDialog(true);
              }}
              onDelete={(c) => {
                deleteCategory(c.id);
                toast("Kategori dihapus", { tone: "success" });
              }}
            />
          </CardContent>
        </Card>

        {/* Data */}
        <Card>
          <CardHeader>
            <CardTitle>Data & Privasi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Data kamu tersimpan di perangkat ini (mode demo). Setiap pengguna
              hanya bisa melihat datanya sendiri.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                className="gap-1.5"
                onClick={() => {
                  if (window.confirm("Muat ulang data contoh? Perubahanmu akan hilang.")) {
                    resetDemo();
                    toast("Data contoh dimuat ulang", { tone: "success" });
                  }
                }}
              >
                <RotateCcw className="size-4" /> Reset data demo
              </Button>
              <Button
                variant="ghost"
                className="gap-1.5 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                onClick={() => {
                  logout();
                  router.push("/");
                }}
              >
                <LogOut className="size-4" /> Keluar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <CategoryDialog
        open={catDialog}
        onOpenChange={setCatDialog}
        editing={editCat}
      />
    </>
  );
}

function CategoryGroup({
  title,
  items,
  onEdit,
  onDelete,
}: {
  title: string;
  items: Category[];
  onEdit: (c: Category) => void;
  onDelete: (c: Category) => void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      <div className="flex flex-wrap gap-2">
        {items.map((c) => (
          <div
            key={c.id}
            className="group flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-2 text-sm"
          >
            <span
              className="flex size-6 items-center justify-center rounded-full"
              style={{ background: `${c.color}1a`, color: c.color }}
            >
              <Icon name={c.icon} className="size-3.5" />
            </span>
            {c.name}
            <button
              onClick={() => onEdit(c)}
              className="text-muted-foreground hover:text-foreground"
              aria-label="Edit"
            >
              <Pencil className="size-3" />
            </button>
            <button
              onClick={() => onDelete(c)}
              className="text-muted-foreground hover:text-rose-600"
              aria-label="Hapus"
            >
              <Trash2 className="size-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
