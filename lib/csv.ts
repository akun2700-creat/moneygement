import type { Account, Category, Transaction } from "./types";
import { TRANSACTION_TYPE_LABEL } from "./types";

function escapeCSV(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function toCSV(rows: (string | number)[][]): string {
  return rows
    .map((row) => row.map((cell) => escapeCSV(String(cell))).join(","))
    .join("\n");
}

export function transactionsToCSV(
  transactions: Transaction[],
  accounts: Account[],
  categories: Category[],
): string {
  const accName = (id?: string | null) =>
    accounts.find((a) => a.id === id)?.name ?? "";
  const catName = (id?: string | null) =>
    categories.find((c) => c.id === id)?.name ?? "";

  const header = [
    "Tanggal",
    "Tipe",
    "Jumlah",
    "Kategori",
    "Akun",
    "Ke Akun",
    "Catatan",
    "Tags",
  ];
  const rows = transactions.map((t) => [
    t.occurredOn,
    TRANSACTION_TYPE_LABEL[t.type],
    t.amount,
    catName(t.categoryId),
    accName(t.accountId),
    accName(t.toAccountId),
    t.notes ?? "",
    t.tags.join("; "),
  ]);
  return toCSV([header, ...rows]);
}

export function downloadText(
  filename: string,
  content: string,
  mime = "text/csv;charset=utf-8;",
): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
