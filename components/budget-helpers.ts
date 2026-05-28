import type { BudgetStatus } from "@/lib/finance";

export function statusIndicator(status: BudgetStatus): string {
  switch (status) {
    case "over":
      return "bg-rose-500";
    case "warning":
      return "bg-amber-500";
    default:
      return "bg-primary";
  }
}

export function statusVariant(
  status: BudgetStatus,
): "success" | "warning" | "danger" {
  switch (status) {
    case "over":
      return "danger";
    case "warning":
      return "warning";
    default:
      return "success";
  }
}

export function statusLabel(status: BudgetStatus): string {
  switch (status) {
    case "over":
      return "Over budget";
    case "warning":
      return "Hampir habis";
    default:
      return "Aman";
  }
}
