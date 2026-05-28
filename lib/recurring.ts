import type { Frequency, RecurringRule } from "./types";
import { parseISO, toISODate } from "./format";

/** Advance a date by one interval of the given frequency. */
export function addInterval(date: Date, freq: Frequency, n = 1): Date {
  const d = new Date(date);
  switch (freq) {
    case "daily":
      d.setDate(d.getDate() + n);
      break;
    case "weekly":
      d.setDate(d.getDate() + 7 * n);
      break;
    case "monthly":
      d.setMonth(d.getMonth() + n);
      break;
    case "yearly":
      d.setFullYear(d.getFullYear() + n);
      break;
  }
  return d;
}

export function stepISO(iso: string, freq: Frequency): string {
  return toISODate(addInterval(parseISO(iso), freq));
}

/** First occurrence on/after `ref`, walking forward from `startDate`. */
export function nextOnOrAfter(
  startDate: string,
  freq: Frequency,
  refISO: string,
): string {
  let d = parseISO(startDate);
  const ref = parseISO(refISO);
  let guard = 0;
  while (d < ref && guard++ < 2000) d = addInterval(d, freq);
  return toISODate(d);
}

export function isRuleActive(rule: RecurringRule, refISO: string): boolean {
  if (rule.endDate && rule.nextDueOn > rule.endDate) return false;
  return true;
}

export function isRuleDue(rule: RecurringRule, todayISOv: string): boolean {
  if (rule.endDate && rule.nextDueOn > rule.endDate) return false;
  return rule.nextDueOn <= todayISOv;
}
