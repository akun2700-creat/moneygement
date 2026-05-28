"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Crown, Minus, Rocket, Sparkles, Sprout } from "lucide-react";
import { useStore } from "@/lib/store";
import { toast } from "@/lib/toast";
import {
  PLAN_FEATURES,
  PRO_PRICE_MONTHLY,
  PRO_PRICE_YEARLY,
} from "@/lib/plan";
import { formatMoney } from "@/lib/format";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function PricingPage() {
  const router = useRouter();
  const authenticated = useStore((s) => s.authenticated);
  const plan = useStore((s) => s.data.profile.plan);
  const setPlan = useStore((s) => s.setPlan);
  const [yearly, setYearly] = React.useState(false);

  const price = yearly ? PRO_PRICE_YEARLY : PRO_PRICE_MONTHLY;

  function upgrade() {
    if (!authenticated) {
      router.push("/signup");
      return;
    }
    setPlan("pro");
    toast("Selamat datang di Pro! 🎉", {
      tone: "success",
      description: "Semua fitur kini terbuka untukmu.",
    });
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
          <Logo />
          <Link href={authenticated ? "/dashboard" : "/"}>
            <Button variant="ghost" size="sm" className="gap-1.5">
              <ArrowLeft className="size-4" />
              Kembali
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-12">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">
            Pilih paket yang pas untukmu
          </h1>
          <p className="mt-3 text-muted-foreground">
            Mulai gratis selamanya. Upgrade kapan saja untuk fitur lengkap.
          </p>

          <div className="mt-6 inline-flex items-center gap-1 rounded-full border bg-card p-1 text-sm">
            <button
              onClick={() => setYearly(false)}
              className={cn(
                "rounded-full px-4 py-1.5 font-medium transition-colors",
                !yearly ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              Bulanan
            </button>
            <button
              onClick={() => setYearly(true)}
              className={cn(
                "rounded-full px-4 py-1.5 font-medium transition-colors",
                yearly ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              Tahunan
              <span className="ml-1.5 text-xs text-emerald-600">hemat 25%</span>
            </button>
          </div>
        </div>

        <div className="mx-auto mt-10 grid max-w-3xl gap-6 sm:grid-cols-2">
          {/* Free */}
          <div className="rounded-2xl border bg-card p-6 shadow-soft">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <Sprout className="size-5" />
              </span>
              <p className="font-semibold">Free</p>
            </div>
            <p className="num mt-3 text-3xl font-bold">Rp0</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Untuk mulai mencatat & budgeting.
            </p>
            {authenticated && plan === "free" ? (
              <ActivePill />
            ) : authenticated ? (
              <Button
                variant="outline"
                className="mt-5 w-full"
                onClick={() => {
                  setPlan("free");
                  toast("Beralih ke paket Free", { tone: "default" });
                }}
              >
                Turunkan ke Free
              </Button>
            ) : (
              <Button
                variant="outline"
                className="mt-5 w-full"
                onClick={() => router.push("/signup")}
              >
                Mulai gratis
              </Button>
            )}
            <ul className="mt-6 space-y-2.5 text-sm">
              {["3 akun / dompet", "100 transaksi / bulan", "Dashboard & budget", "Export CSV"].map(
                (f) => (
                  <li key={f} className="flex items-center gap-2">
                    <Check className="size-4 text-primary" />
                    {f}
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Pro */}
          <div className="relative rounded-2xl border-2 border-primary bg-gradient-to-br from-card to-primary/5 p-6 shadow-lift">
            <Badge className="absolute -top-3 left-6 bg-primary text-primary-foreground">
              <Sparkles className="mr-1 size-3" /> Paling populer
            </Badge>
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Crown className="size-5" />
              </span>
              <p className="font-semibold">Pro</p>
            </div>
            <p className="num mt-3 text-3xl font-bold">
              {formatMoney(yearly ? Math.round(PRO_PRICE_YEARLY / 12) : price)}
              <span className="text-base font-normal text-muted-foreground">
                /bln
              </span>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {yearly
                ? `Ditagih ${formatMoney(PRO_PRICE_YEARLY)} / tahun`
                : "Ditagih bulanan"}
            </p>
            {authenticated && plan === "pro" ? (
              <ActivePill />
            ) : (
              <Button
                variant="gradient"
                className="mt-5 w-full gap-1.5"
                onClick={upgrade}
              >
                <Rocket className="size-4" /> Upgrade ke Pro
              </Button>
            )}
            <ul className="mt-6 space-y-2.5 text-sm">
              {[
                "Akun & transaksi tak terbatas",
                "Analitik lanjutan & insight",
                "Scan struk (OCR)",
                "Tracking investasi",
                "Transaksi berulang otomatis",
                "Export PDF & video recap",
              ].map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="size-4 text-primary" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Comparison table */}
        <div className="mx-auto mt-12 max-w-3xl overflow-hidden rounded-2xl border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left">
                <th className="p-4 font-medium">Fitur</th>
                <th className="p-4 text-center font-medium">Free</th>
                <th className="p-4 text-center font-medium">Pro</th>
              </tr>
            </thead>
            <tbody>
              {PLAN_FEATURES.map((f) => (
                <tr key={f.label} className="border-b last:border-0">
                  <td className="p-4 text-foreground">{f.label}</td>
                  <td className="p-4 text-center">
                    <Cell value={f.free} />
                  </td>
                  <td className="p-4 text-center">
                    <Cell value={f.pro} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}

function ActivePill() {
  return (
    <div className="mt-5 flex w-full items-center justify-center gap-1.5 rounded-lg border border-primary/30 bg-primary/10 py-2.5 text-sm font-semibold text-primary">
      <Check className="size-4" /> Paket aktif
    </div>
  );
}

function Cell({ value }: { value: boolean | string }) {
  if (value === true)
    return <Check className="mx-auto size-4 text-primary" />;
  if (value === false)
    return <Minus className="mx-auto size-4 text-muted-foreground/50" />;
  return <span className="text-muted-foreground">{value}</span>;
}
