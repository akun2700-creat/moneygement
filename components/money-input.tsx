"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function parse(raw: string, allowNegative: boolean): number {
  const neg = allowNegative && raw.trim().startsWith("-");
  const digits = raw.replace(/[^0-9]/g, "");
  const n = digits ? parseInt(digits, 10) : 0;
  return neg ? -n : n;
}

export function MoneyInput({
  value,
  onChange,
  placeholder = "0",
  allowNegative = false,
  className,
  id,
}: {
  value: number;
  onChange: (n: number) => void;
  placeholder?: string;
  allowNegative?: boolean;
  className?: string;
  id?: string;
}) {
  const display = value !== 0 ? value.toLocaleString("id-ID") : "";
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-muted-foreground">
        Rp
      </span>
      <Input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        value={display}
        onChange={(e) => onChange(parse(e.target.value, allowNegative))}
        placeholder={placeholder}
        className={cn("pl-9", className)}
      />
    </div>
  );
}
