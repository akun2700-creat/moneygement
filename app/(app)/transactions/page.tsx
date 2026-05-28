"use client";

import * as React from "react";
import { Download, Plus, Receipt, Search } from "lucide-react";
import { useStore } from "@/lib/store";
import { useUIStore } from "@/lib/ui-store";
import { transactionsToCSV, downloadText } from "@/lib/csv";
import { todayISO } from "@/lib/format";
import {
  TRANSACTION_TYPE_LABEL,
  type Transaction,
  type TransactionType,
} from "@/lib/types";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { TransactionList } from "@/components/transactions/transaction-list";
import { ReceiptScannerButton } from "@/components/transactions/receipt-scanner";

type SortKey = "newest" | "oldest" | "highest" | "lowest";

export default function TransactionsPage() {
  const data = useStore((s) => s.data);
  const openTxDialog = useUIStore((s) => s.openTxDialog);

  const [q, setQ] = React.useState("");
  const [type, setType] = React.useState<TransactionType | "all">("all");
  const [accountId, setAccountId] = React.useState("all");
  const [categoryId, setCategoryId] = React.useState("all");
  const [month, setMonth] = React.useState("all");
  const [sort, setSort] = React.useState<SortKey>("newest");

  const catById = React.useMemo(
    () => new Map(data.categories.map((c) => [c.id, c])),
    [data.categories],
  );
  const accById = React.useMemo(
    () => new Map(data.accounts.map((a) => [a.id, a])),
    [data.accounts],
  );

  const months = React.useMemo(() => {
    const set = new Set(data.transactions.map((t) => t.occurredOn.slice(0, 7)));
    return [...set].sort().reverse();
  }, [data.transactions]);

  const filtered = React.useMemo(() => {
    const term = q.trim().toLowerCase();
    let list = data.transactions.filter((t) => {
      if (type !== "all" && t.type !== type) return false;
      if (accountId !== "all" && t.accountId !== accountId && t.toAccountId !== accountId)
        return false;
      if (categoryId !== "all" && t.categoryId !== categoryId) return false;
      if (month !== "all" && !t.occurredOn.startsWith(month)) return false;
      if (term) {
        const hay = [
          t.notes ?? "",
          t.tags.join(" "),
          catById.get(t.categoryId ?? "")?.name ?? "",
          accById.get(t.accountId)?.name ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
    list = [...list].sort((a, b) => {
      switch (sort) {
        case "oldest":
          return a.occurredOn < b.occurredOn ? -1 : 1;
        case "highest":
          return b.amount - a.amount;
        case "lowest":
          return a.amount - b.amount;
        default:
          return a.occurredOn < b.occurredOn ? 1 : -1;
      }
    });
    return list;
  }, [data.transactions, q, type, accountId, categoryId, month, sort, catById, accById]);

  function exportCSV() {
    const csv = transactionsToCSV(filtered, data.accounts, data.categories);
    downloadText(`transaksi-moneygement-${todayISO()}.csv`, csv);
  }

  return (
    <>
      <PageHeader
        title="Transaksi"
        description={`${filtered.length} transaksi`}
        action={
          <div className="flex items-center gap-2">
            <ReceiptScannerButton />
            <Button
              variant="outline"
              onClick={exportCSV}
              className="gap-1.5"
              disabled={filtered.length === 0}
            >
              <Download className="size-4" />
              <span className="hidden sm:inline">CSV</span>
            </Button>
            <Button onClick={() => openTxDialog()} className="gap-1.5">
              <Plus className="size-4" /> Catat
            </Button>
          </div>
        }
      />

      {/* Filters */}
      <div className="mb-5 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Cari catatan, tag, kategori…"
            className="pl-9"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
          <Select value={type} onChange={(e) => setType(e.target.value as any)}>
            <option value="all">Semua tipe</option>
            {(Object.keys(TRANSACTION_TYPE_LABEL) as TransactionType[]).map((t) => (
              <option key={t} value={t}>
                {TRANSACTION_TYPE_LABEL[t]}
              </option>
            ))}
          </Select>
          <Select value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            <option value="all">Semua akun</option>
            {data.accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </Select>
          <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="all">Semua kategori</option>
            {data.categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Select value={month} onChange={(e) => setMonth(e.target.value)}>
            <option value="all">Semua bulan</option>
            {months.map((mo) => (
              <option key={mo} value={mo}>
                {mo}
              </option>
            ))}
          </Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="highest">Nominal tertinggi</option>
            <option value="lowest">Nominal terendah</option>
          </Select>
        </div>
      </div>

      {filtered.length > 0 ? (
        <TransactionList transactions={filtered} />
      ) : data.transactions.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title="Belum ada transaksi"
          description="Catat pemasukan atau pengeluaran pertamamu."
          action={
            <Button onClick={() => openTxDialog()} className="gap-1.5">
              <Plus className="size-4" /> Catat transaksi
            </Button>
          }
        />
      ) : (
        <EmptyState
          icon={Search}
          title="Tidak ada hasil"
          description="Coba ubah kata kunci atau filter."
        />
      )}
    </>
  );
}
