// Localized formatting helpers (IDR / id-ID by default).

const idNumber = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

/** "Rp1.250.000" (negative -> "-Rp1.250.000"). */
export function formatMoney(amount: number, currency = "IDR"): string {
  const symbol = currencySymbol(currency);
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? "-" : "";
  return `${sign}${symbol}${idNumber.format(Math.abs(rounded))}`;
}

/** Signed for ledgers: "+Rp45.000" / "-Rp45.000". */
export function formatSignedMoney(amount: number, currency = "IDR"): string {
  const sign = amount > 0 ? "+" : amount < 0 ? "-" : "";
  return `${sign}${formatMoney(Math.abs(amount), currency).replace("-", "")}`;
}

/** Compact: "Rp1,25 jt", "Rp750 rb", "Rp2,1 M". */
export function formatCompactMoney(amount: number, currency = "IDR"): string {
  const symbol = currencySymbol(currency);
  const sign = amount < 0 ? "-" : "";
  const abs = Math.abs(amount);
  if (abs >= 1_000_000_000)
    return `${sign}${symbol}${trim(abs / 1_000_000_000)} M`;
  if (abs >= 1_000_000) return `${sign}${symbol}${trim(abs / 1_000_000)} jt`;
  if (abs >= 1_000) return `${sign}${symbol}${trim(abs / 1_000)} rb`;
  return `${sign}${symbol}${idNumber.format(abs)}`;
}

function trim(n: number): string {
  return n
    .toLocaleString("id-ID", { maximumFractionDigits: 1 })
    .replace(/,0$/, "");
}

export function currencySymbol(currency: string): string {
  switch (currency) {
    case "IDR":
      return "Rp";
    case "USD":
      return "$";
    case "EUR":
      return "€";
    case "SGD":
      return "S$";
    default:
      return currency + " ";
  }
}

export function formatNumber(n: number): string {
  return idNumber.format(n);
}

export function formatPercent(value: number, digits = 0): string {
  return `${value.toLocaleString("id-ID", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  })}%`;
}

const dateFmt = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const dayMonthFmt = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
});

const monthFmt = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
});

const monthShortFmt = new Intl.DateTimeFormat("id-ID", { month: "short" });

export function formatDate(iso: string): string {
  return dateFmt.format(parseISO(iso));
}

export function formatDayMonth(iso: string): string {
  return dayMonthFmt.format(parseISO(iso));
}

export function formatMonth(iso: string): string {
  return monthFmt.format(parseISO(iso));
}

export function formatMonthShort(date: Date): string {
  return monthShortFmt.format(date);
}

/** Parse "YYYY-MM-DD" as local date (avoids UTC off-by-one). */
export function parseISO(iso: string): Date {
  const [datePart] = iso.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}

/** Today as "YYYY-MM-DD" (local). */
export function todayISO(): string {
  return toISODate(new Date());
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Relative day label in Indonesian: "Hari ini", "Kemarin", or full date. */
export function relativeDay(iso: string): string {
  const d = parseISO(iso);
  const now = new Date();
  const startOfDay = (x: Date) =>
    new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round(
    (startOfDay(now) - startOfDay(d)) / (1000 * 60 * 60 * 24),
  );
  if (diff === 0) return "Hari ini";
  if (diff === 1) return "Kemarin";
  if (diff > 1 && diff < 7) return `${diff} hari lalu`;
  return formatDate(iso);
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
