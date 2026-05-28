"use client";

import * as React from "react";
import { Banknote, Pencil, Plus, Scale, Trash2, TrendingUp } from "lucide-react";
import { useStore } from "@/lib/store";
import {
  accountBalance,
  computeNetWorth,
  growthPercent,
} from "@/lib/finance";
import {
  ACCOUNT_TYPE_LABEL,
  ASSET_TYPE_LABEL,
  LIABILITY_TYPE_LABEL,
  type Asset,
  type Liability,
} from "@/lib/types";
import {
  formatCompactMoney,
  formatMoney,
  formatMonthShort,
  formatPercent,
  parseISO,
} from "@/lib/format";
import { toast } from "@/lib/toast";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { NetWorthArea, ConicDonut } from "@/components/charts";
import { AssetDialog, LiabilityDialog } from "@/components/networth/entity-dialogs";

const ALLOC_COLORS = [
  "#10b981", "#1e40af", "#0ea5e9", "#7c3aed", "#f97316",
  "#eab308", "#ec4899", "#14b8a6", "#64748b", "#ef4444",
];
const INVEST_TYPES = ["stocks", "mutualfund", "crypto", "gold"] as const;

export default function NetWorthPage() {
  const data = useStore((s) => s.data);
  const deleteAsset = useStore((s) => s.deleteAsset);
  const deleteLiability = useStore((s) => s.deleteLiability);

  const [assetDialog, setAssetDialog] = React.useState(false);
  const [editAsset, setEditAsset] = React.useState<Asset | null>(null);
  const [liaDialog, setLiaDialog] = React.useState(false);
  const [editLia, setEditLia] = React.useState<Liability | null>(null);

  const nw = computeNetWorth(
    data.accounts,
    data.transactions,
    data.assets,
    data.liabilities,
  );

  const nwSeries = React.useMemo(() => {
    const snaps = [...data.snapshots]
      .sort((a, b) => (a.capturedOn < b.capturedOn ? -1 : 1))
      .map((s) => ({
        label: formatMonthShort(parseISO(s.capturedOn)),
        value: s.totalAssets - s.totalLiabilities,
      }));
    return [...snaps, { label: "Kini", value: nw.netWorth }];
  }, [data.snapshots, nw.netWorth]);

  const prevNW =
    data.snapshots.length > 0
      ? (() => {
          const last = [...data.snapshots].sort((a, b) =>
            a.capturedOn < b.capturedOn ? 1 : -1,
          )[0];
          return last.totalAssets - last.totalLiabilities;
        })()
      : nw.netWorth;
  const growth = growthPercent(nw.netWorth, prevNW);

  const allocation = React.useMemo(() => {
    const map = new Map<string, number>();
    for (const a of data.accounts.filter((x) => !x.isArchived)) {
      const bal = accountBalance(a, data.transactions);
      if (bal > 0)
        map.set(
          ACCOUNT_TYPE_LABEL[a.type],
          (map.get(ACCOUNT_TYPE_LABEL[a.type]) ?? 0) + bal,
        );
    }
    for (const a of data.assets) {
      if (a.currentValue > 0)
        map.set(
          ASSET_TYPE_LABEL[a.type],
          (map.get(ASSET_TYPE_LABEL[a.type]) ?? 0) + a.currentValue,
        );
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], i) => ({
        name,
        value,
        color: ALLOC_COLORS[i % ALLOC_COLORS.length],
      }));
  }, [data.accounts, data.assets, data.transactions]);

  const investments = data.assets.filter((a) =>
    (INVEST_TYPES as readonly string[]).includes(a.type),
  );

  return (
    <>
      <PageHeader title="Net Worth" description="Kekayaan bersih = aset − utang." />

      {/* Hero */}
      <Card className="mb-4 bg-gradient-to-br from-card to-emerald-500/5 p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Kekayaan bersih</p>
            <p className="mt-1 text-3xl font-bold tracking-tight">
              {formatMoney(nw.netWorth)}
            </p>
          </div>
          <Badge variant={growth >= 0 ? "success" : "danger"}>
            {growth >= 0 ? "+" : ""}
            {formatPercent(growth, 1)}
          </Badge>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-emerald-500/10 p-3">
            <p className="text-xs text-muted-foreground">Total aset</p>
            <p className="font-semibold text-emerald-600 dark:text-emerald-400">
              {formatMoney(nw.totalAssets)}
            </p>
          </div>
          <div className="rounded-xl bg-rose-500/10 p-3">
            <p className="text-xs text-muted-foreground">Total utang</p>
            <p className="font-semibold text-rose-600 dark:text-rose-400">
              {formatMoney(nw.totalLiabilities)}
            </p>
          </div>
        </div>
      </Card>

      <Tabs defaultValue="overview">
        <TabsList className="w-full justify-start overflow-x-auto no-scrollbar">
          <TabsTrigger value="overview">Ringkasan</TabsTrigger>
          <TabsTrigger value="assets">Aset</TabsTrigger>
          <TabsTrigger value="liabilities">Utang</TabsTrigger>
          <TabsTrigger value="investments">Investasi</TabsTrigger>
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview">
          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Perkembangan net worth</CardTitle>
              </CardHeader>
              <CardContent>
                <NetWorthArea data={nwSeries} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Alokasi aset</CardTitle>
              </CardHeader>
              <CardContent>
                {allocation.length > 0 ? (
                  <ConicDonut
                    data={allocation}
                    totalLabel={formatCompactMoney(nw.totalAssets)}
                  />
                ) : (
                  <p className="py-12 text-center text-sm text-muted-foreground">
                    Belum ada aset.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Assets */}
        <TabsContent value="assets">
          <div className="mb-3 flex justify-between">
            <p className="text-sm text-muted-foreground">
              Saldo akun dihitung otomatis. Tambahkan aset lain di sini.
            </p>
            <Button
              size="sm"
              onClick={() => {
                setEditAsset(null);
                setAssetDialog(true);
              }}
              className="gap-1.5"
            >
              <Plus className="size-4" /> Aset
            </Button>
          </div>

          {/* Accounts as assets */}
          <div className="mb-4 divide-y rounded-xl border bg-card">
            {data.accounts
              .filter((a) => !a.isArchived)
              .map((a) => (
                <Row
                  key={a.id}
                  icon={<Banknote className="size-4" />}
                  title={a.name}
                  subtitle={ACCOUNT_TYPE_LABEL[a.type]}
                  value={formatMoney(accountBalance(a, data.transactions))}
                />
              ))}
          </div>

          {data.assets.length === 0 ? (
            <EmptyState
              icon={Scale}
              title="Belum ada aset lain"
              description="Tambahkan emas, properti, kendaraan, atau aset lainnya."
            />
          ) : (
            <div className="divide-y rounded-xl border bg-card">
              {data.assets.map((a) => (
                <Row
                  key={a.id}
                  icon={<Scale className="size-4" />}
                  title={a.name}
                  subtitle={ASSET_TYPE_LABEL[a.type]}
                  value={formatMoney(a.currentValue)}
                  onEdit={() => {
                    setEditAsset(a);
                    setAssetDialog(true);
                  }}
                  onDelete={() => {
                    deleteAsset(a.id);
                    toast("Aset dihapus", { tone: "success" });
                  }}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Liabilities */}
        <TabsContent value="liabilities">
          <div className="mb-3 flex justify-end">
            <Button
              size="sm"
              onClick={() => {
                setEditLia(null);
                setLiaDialog(true);
              }}
              className="gap-1.5"
            >
              <Plus className="size-4" /> Utang
            </Button>
          </div>
          {data.liabilities.length === 0 ? (
            <EmptyState
              icon={Scale}
              title="Tidak ada utang"
              description="Mantap! Tambahkan paylater, cicilan, atau KPR jika ada."
            />
          ) : (
            <div className="divide-y rounded-xl border bg-card">
              {data.liabilities.map((l) => (
                <Row
                  key={l.id}
                  icon={<Scale className="size-4" />}
                  title={l.name}
                  subtitle={`${LIABILITY_TYPE_LABEL[l.type]}${
                    l.monthlyPayment
                      ? ` · cicilan ${formatMoney(l.monthlyPayment)}/bln`
                      : ""
                  }`}
                  value={formatMoney(l.balance)}
                  valueClass="text-rose-600"
                  onEdit={() => {
                    setEditLia(l);
                    setLiaDialog(true);
                  }}
                  onDelete={() => {
                    deleteLiability(l.id);
                    toast("Utang dihapus", { tone: "success" });
                  }}
                />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Investments */}
        <TabsContent value="investments">
          <div className="surface-info mb-3 rounded-lg p-3 text-xs">
            Harga pasar real-time akan tersedia lewat integrasi API (segera). Saat
            ini gain/loss dihitung dari nilai beli vs nilai saat ini yang kamu input.
          </div>
          {investments.length === 0 ? (
            <EmptyState
              icon={TrendingUp}
              title="Belum ada investasi"
              description="Tambahkan saham, reksa dana, emas, atau crypto di tab Aset."
            />
          ) : (
            <div className="space-y-3">
              {investments.map((a) => {
                const gain = a.currentValue - (a.purchaseValue ?? a.currentValue);
                const pct =
                  a.purchaseValue && a.purchaseValue > 0
                    ? (gain / a.purchaseValue) * 100
                    : 0;
                return (
                  <Card key={a.id} className="flex items-center justify-between p-4">
                    <div>
                      <p className="font-medium">{a.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {ASSET_TYPE_LABEL[a.type]}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">{formatMoney(a.currentValue)}</p>
                      <p
                        className={`text-xs font-medium ${
                          gain >= 0 ? "text-emerald-600" : "text-rose-600"
                        }`}
                      >
                        {gain >= 0 ? "+" : ""}
                        {formatMoney(gain)} ({formatPercent(pct, 1)})
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <AssetDialog
        open={assetDialog}
        onOpenChange={setAssetDialog}
        editing={editAsset}
      />
      <LiabilityDialog
        open={liaDialog}
        onOpenChange={setLiaDialog}
        editing={editLia}
      />
    </>
  );
}

function Row({
  icon,
  title,
  subtitle,
  value,
  valueClass,
  onEdit,
  onDelete,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  value: string;
  valueClass?: string;
  onEdit?: () => void;
  onDelete?: () => void;
}) {
  return (
    <div className="group flex items-center gap-3 px-3 py-2.5">
      <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{title}</p>
        <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
      </div>
      <span className={`text-sm font-semibold ${valueClass ?? "text-foreground"}`}>
        {value}
      </span>
      {(onEdit || onDelete) && (
        <div className="flex opacity-0 transition-opacity group-hover:opacity-100">
          {onEdit && (
            <button
              onClick={onEdit}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <Pencil className="size-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              className="rounded-md p-1.5 text-muted-foreground hover:bg-rose-50 hover:text-rose-600"
            >
              <Trash2 className="size-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
