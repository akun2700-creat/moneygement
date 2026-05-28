"use client";

import * as React from "react";
import { Archive, ArchiveRestore, Pencil, Plus, Trash2, Wallet } from "lucide-react";
import { useStore } from "@/lib/store";
import { accountBalance, totalBalance } from "@/lib/finance";
import { PLAN_LIMITS } from "@/lib/plan";
import { formatMoney } from "@/lib/format";
import { ACCOUNT_TYPE_LABEL, type Account } from "@/lib/types";
import { toast } from "@/lib/toast";
import { cn, darken } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Icon } from "@/components/icon";
import { AccountDialog } from "@/components/accounts/account-dialog";

export default function AccountsPage() {
  const data = useStore((s) => s.data);
  const toggleArchive = useStore((s) => s.toggleArchiveAccount);
  const deleteAccount = useStore((s) => s.deleteAccount);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Account | null>(null);

  const active = data.accounts.filter((a) => !a.isArchived);
  const archived = data.accounts.filter((a) => a.isArchived);
  const limit = PLAN_LIMITS[data.profile.plan].maxAccounts;

  function openAdd() {
    setEditing(null);
    setDialogOpen(true);
  }
  function openEdit(a: Account) {
    setEditing(a);
    setDialogOpen(true);
  }
  function remove(a: Account) {
    if (
      window.confirm(
        `Hapus akun "${a.name}"? Semua transaksi terkait juga akan dihapus.`,
      )
    ) {
      deleteAccount(a.id);
      toast("Akun dihapus", { tone: "success" });
    }
  }

  return (
    <>
      <PageHeader
        title="Akun & Dompet"
        description={
          limit === Infinity
            ? "Kelola semua sumber dana keuanganmu."
            : `${data.accounts.length}/${limit} akun terpakai (paket Free).`
        }
        action={
          <Button onClick={openAdd} className="gap-1.5">
            <Plus className="size-4" /> Tambah
          </Button>
        }
      />

      <Card className="mb-6 bg-gradient-to-br from-primary to-emerald-600 p-5 text-primary-foreground">
        <p className="text-sm text-primary-foreground/80">Total saldo</p>
        <p className="mt-1 text-3xl font-bold">
          {formatMoney(totalBalance(data.accounts, data.transactions))}
        </p>
      </Card>

      {active.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Belum ada akun"
          description="Tambahkan rekening, e-wallet, atau dompet tunai pertamamu."
          action={
            <Button onClick={openAdd} className="gap-1.5">
              <Plus className="size-4" /> Tambah akun
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {active.map((a) => (
            <AccountCard
              key={a.id}
              account={a}
              balance={accountBalance(a, data.transactions)}
              onEdit={() => openEdit(a)}
              onArchive={() => toggleArchive(a.id)}
              onDelete={() => remove(a)}
            />
          ))}
          <button
            onClick={openAdd}
            className="card-hover flex min-h-[150px] flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-card/50 p-5 text-muted-foreground hover:border-primary hover:text-primary"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-muted">
              <Plus className="size-5" />
            </span>
            <p className="text-sm font-semibold">Tambah akun baru</p>
            <p className="text-xs">Bank, e-wallet, kartu kredit, dll.</p>
          </button>
        </div>
      )}

      {archived.length > 0 && (
        <div className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Diarsipkan
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {archived.map((a) => (
              <AccountCard
                key={a.id}
                account={a}
                balance={accountBalance(a, data.transactions)}
                archived
                onEdit={() => openEdit(a)}
                onArchive={() => toggleArchive(a.id)}
                onDelete={() => remove(a)}
              />
            ))}
          </div>
        </div>
      )}

      <AccountDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editing={editing}
      />
    </>
  );
}

function AccountCard({
  account,
  balance,
  archived,
  onEdit,
  onArchive,
  onDelete,
}: {
  account: Account;
  balance: number;
  archived?: boolean;
  onEdit: () => void;
  onArchive: () => void;
  onDelete: () => void;
}) {
  const gradient = account.type === "bank" || account.type === "ewallet";
  const bg = gradient
    ? `linear-gradient(135deg, ${account.color}, ${darken(account.color, 0.32)})`
    : undefined;
  const btn = gradient
    ? "text-white/80 hover:bg-white/20"
    : "text-muted-foreground hover:bg-accent hover:text-foreground";

  return (
    <Card
      style={{ background: bg }}
      className={cn(
        "card-hover group relative overflow-hidden p-5",
        gradient && "border-transparent text-white shadow-lift",
        archived && "opacity-60",
      )}
    >
      {gradient && (
        <div className="pointer-events-none absolute -right-10 -top-10 size-32 rounded-full bg-white/10" />
      )}
      <div className="relative flex items-start justify-between">
        <span
          className={cn(
            "flex size-10 items-center justify-center rounded-xl",
            gradient && "bg-white/15",
          )}
          style={
            gradient
              ? undefined
              : { background: `${account.color}26`, color: account.color }
          }
        >
          <Icon name={account.icon} className="size-5" />
        </span>
        <div className="flex opacity-0 transition-opacity group-hover:opacity-100">
          <button onClick={onEdit} className={cn("rounded-md p-1.5", btn)} aria-label="Edit">
            <Pencil className="size-4" />
          </button>
          <button
            onClick={onArchive}
            className={cn("rounded-md p-1.5", btn)}
            aria-label={archived ? "Pulihkan" : "Arsipkan"}
          >
            {archived ? <ArchiveRestore className="size-4" /> : <Archive className="size-4" />}
          </button>
          <button
            onClick={onDelete}
            className={cn(
              "rounded-md p-1.5",
              gradient
                ? "text-white/80 hover:bg-white/20"
                : "text-muted-foreground hover:bg-rose-50 hover:text-rose-600",
            )}
            aria-label="Hapus"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
      <p
        className={cn(
          "relative mt-4 text-xs uppercase tracking-wider",
          gradient ? "text-white/70" : "text-muted-foreground",
        )}
      >
        {ACCOUNT_TYPE_LABEL[account.type]} · {account.name}
      </p>
      <p className="num relative mt-1 text-2xl font-bold tracking-tight">
        {formatMoney(balance)}
      </p>
    </Card>
  );
}
