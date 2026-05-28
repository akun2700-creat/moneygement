"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";
import { useStore } from "@/lib/store";
import { useMounted } from "@/lib/hooks";
import { PRIMARY_GOAL_LABEL, type PrimaryGoal } from "@/lib/types";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const GOALS = Object.entries(PRIMARY_GOAL_LABEL) as [PrimaryGoal, string][];

function parseAmount(raw: string) {
  const d = raw.replace(/[^0-9]/g, "");
  return d ? parseInt(d, 10) : 0;
}

export default function OnboardingPage() {
  const router = useRouter();
  const mounted = useMounted();
  const authenticated = useStore((s) => s.authenticated);
  const profile = useStore((s) => s.data.profile);
  const completeOnboarding = useStore((s) => s.completeOnboarding);

  const [step, setStep] = React.useState(0);
  const [name, setName] = React.useState("");
  const [currency, setCurrency] = React.useState("IDR");
  const [goal, setGoal] = React.useState<PrimaryGoal>("control_spending");
  const [income, setIncome] = React.useState("");
  const [cycleDay, setCycleDay] = React.useState(1);

  React.useEffect(() => {
    if (mounted) setName(profile.name || "");
  }, [mounted, profile.name]);

  React.useEffect(() => {
    if (mounted && !authenticated) router.replace("/signup");
  }, [mounted, authenticated, router]);

  if (!mounted) return null;

  function finish() {
    completeOnboarding({
      name: name.trim() || "Pengguna",
      currency,
      primaryGoal: goal,
      monthlyIncome: parseAmount(income),
      budgetCycleDay: cycleDay,
    });
    router.push("/dashboard");
  }

  const steps = [
    {
      title: "Halo! Siapa namamu?",
      subtitle: "Kami pakai untuk menyapa dan personalisasi pengalamanmu.",
      body: (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Nama</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="mis. Rafi Pratama"
              autoFocus
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="currency">Mata uang utama</Label>
            <Select
              id="currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              <option value="IDR">Rupiah (IDR)</option>
              <option value="USD">US Dollar (USD)</option>
              <option value="SGD">Singapore Dollar (SGD)</option>
              <option value="EUR">Euro (EUR)</option>
            </Select>
          </div>
        </div>
      ),
    },
    {
      title: "Apa tujuan keuangan utamamu?",
      subtitle: "Kami sesuaikan saran dan dashboard dengan tujuanmu.",
      body: (
        <div className="grid gap-2.5">
          {GOALS.map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setGoal(key)}
              className={cn(
                "flex items-center justify-between rounded-xl border p-3.5 text-left text-sm font-medium transition-colors",
                goal === key
                  ? "border-primary bg-primary/5 text-foreground"
                  : "border-input hover:bg-accent",
              )}
            >
              {label}
              {goal === key && <Check className="size-4 text-primary" />}
            </button>
          ))}
        </div>
      ),
    },
    {
      title: "Sedikit detail keuanganmu",
      subtitle: "Bisa diubah kapan saja di Pengaturan.",
      body: (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="income">Estimasi pemasukan bulanan</Label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                Rp
              </span>
              <Input
                id="income"
                inputMode="numeric"
                value={income ? parseAmount(income).toLocaleString("id-ID") : ""}
                onChange={(e) => setIncome(e.target.value)}
                placeholder="8.000.000"
                className="pl-9"
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cycle">Tanggal awal siklus budget</Label>
            <Select
              id="cycle"
              value={cycleDay}
              onChange={(e) => setCycleDay(Number(e.target.value))}
            >
              {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  Tanggal {d}
                </option>
              ))}
            </Select>
            <p className="text-xs text-muted-foreground">
              mis. pilih tanggal gajian agar budget mengikuti siklusmu.
            </p>
          </div>
        </div>
      ),
    },
  ];

  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center">
          <Logo />
        </div>
        <div className="mb-4 flex gap-1.5">
          {steps.map((_, i) => (
            <div
              key={i}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                i <= step ? "bg-primary" : "bg-muted",
              )}
            />
          ))}
        </div>
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl border bg-card p-6 shadow-sm"
        >
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            {current.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {current.subtitle}
          </p>
          <div className="mt-6">{current.body}</div>
          <div className="mt-6 flex items-center justify-between">
            {step > 0 ? (
              <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>
                Kembali
              </Button>
            ) : (
              <span />
            )}
            <Button
              onClick={() => (isLast ? finish() : setStep((s) => s + 1))}
              className="gap-1.5"
            >
              {isLast ? "Selesai" : "Lanjut"}
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
