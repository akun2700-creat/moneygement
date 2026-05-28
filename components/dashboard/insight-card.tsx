import { Icon } from "@/components/icon";
import type { Insight, InsightTone } from "@/lib/insights";
import { cn } from "@/lib/utils";

const toneStyle: Record<InsightTone, { card: string; icon: string }> = {
  positive: {
    card: "border-emerald-500/20 bg-emerald-500/[0.07]",
    icon: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
  warning: {
    card: "border-amber-500/20 bg-amber-500/[0.07]",
    icon: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  },
  danger: {
    card: "border-rose-500/20 bg-rose-500/[0.07]",
    icon: "bg-rose-500/15 text-rose-600 dark:text-rose-400",
  },
  info: {
    card: "border-sky-500/20 bg-sky-500/[0.07]",
    icon: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  },
};

export function InsightCard({ insight }: { insight: Insight }) {
  const tone = toneStyle[insight.tone];
  return (
    <div className={cn("flex items-start gap-3 rounded-2xl border p-4", tone.card)}>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          tone.icon,
        )}
      >
        <Icon name={insight.icon} className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">{insight.title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
          {insight.detail}
        </p>
      </div>
    </div>
  );
}
