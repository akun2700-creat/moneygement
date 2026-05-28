import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Tone = "primary" | "emerald" | "rose" | "indigo" | "amber";

const TONES: Record<Tone, { chip: string; spark: string }> = {
  primary: { chip: "bg-primary/10 text-primary", spark: "#10b981" },
  emerald: {
    chip: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    spark: "#10b981",
  },
  rose: {
    chip: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
    spark: "#f43f5e",
  },
  indigo: {
    chip: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400",
    spark: "#6366f1",
  },
  amber: {
    chip: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    spark: "#f59e0b",
  },
};

function sparkPath(values: number[], w = 60, h = 20, pad = 3): string {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const step = w / (values.length - 1);
  return values
    .map((v, i) => {
      const x = i * step;
      const y = h - pad - ((v - min) / range) * (h - pad * 2);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

export function StatCard({
  label,
  value,
  icon: Icon,
  sub,
  delta,
  tone = "primary",
  spark,
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  sub?: string;
  delta?: { value: number; positiveIsGood?: boolean };
  tone?: Tone;
  spark?: number[];
}) {
  const t = TONES[tone];
  return (
    <Card className="card-hover p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
        {Icon && (
          <span
            className={cn(
              "flex size-8 items-center justify-center rounded-lg",
              t.chip,
            )}
          >
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <p className="num mt-3 text-2xl font-bold tracking-tight text-foreground">
        {value}
      </p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px]">
          {delta && <DeltaBadge {...delta} />}
          {sub && <span className="text-muted-foreground">{sub}</span>}
        </div>
        {spark && spark.length > 1 && (
          <svg className="spark" viewBox="0 0 60 20" width="60" height="20">
            <path d={sparkPath(spark)} stroke={t.spark} strokeWidth="1.5" fill="none" />
          </svg>
        )}
      </div>
    </Card>
  );
}

function DeltaBadge({
  value,
  positiveIsGood = true,
}: {
  value: number;
  positiveIsGood?: boolean;
}) {
  const up = value >= 0;
  const good = up === positiveIsGood;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "num inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold",
        good
          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
          : "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      )}
    >
      <Icon className="size-3" />
      {Math.abs(value).toLocaleString("id-ID", { maximumFractionDigits: 1 })}%
    </span>
  );
}
