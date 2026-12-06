import { toBn } from "@/lib/bn";
import { shop } from "@/config/shop";
import { bnDate, daysBetween, todayISO } from "./dates";
import type { SaleBalance } from "./types";

export type BakiStatus = "late" | "today" | "soon";

export function bakiStatus(s: SaleBalance, today = todayISO()): BakiStatus {
  if (!s.dueDate) return "soon";
  const d = daysBetween(today, s.dueDate);
  return d < 0 ? "late" : d === 0 ? "today" : "soon";
}

export function statusLabel(s: SaleBalance, today = todayISO()): string {
  const st = bakiStatus(s, today);
  if (st === "today") return "আজ দেওয়ার কথা";
  if (st === "late") return `মেয়াদ পার, ${toBn(daysBetween(s.dueDate!, today))} দিন`;
  return s.dueDate ? `${toBn(daysBetween(today, s.dueDate))} দিন বাকি` : "তারিখ ঠিক হয়নি";
}

/** Normalises a Bangladeshi mobile number to 01XXXXXXXXX, or returns null if it isn't one. */
export function normalizePhone(input: string): string | null {
  const latin = input.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/\D/g, "");
  const local = latin.startsWith("880") ? "0" + latin.slice(3) : latin;
  return /^01[3-9]\d{8}$/.test(local) ? local : null;
}

// Bangla SMS use Unicode: one SMS holds 70 characters, longer ones are split into
// 67-character parts and each part is charged. These templates stay within one SMS.

/** How many SMS parts a message costs (Unicode counting). */
export function smsParts(text: string): number {
  const n = text.length;
  return n <= 70 ? 1 : Math.ceil(n / 67);
}

const money = (n: number) => "৳" + toBn(n.toLocaleString("en-IN"));

export function receiptSms(_name: string, total: number, due: number, dueDate: string | null): string {
  if (due > 0) {
    return dueDate
      ? `${shop.name}: বাকি ${money(due)} রইল, দেবেন ${bnDate(dueDate)}। ধন্যবাদ।`
      : `${shop.name}: বাকি ${money(due)} রইল। ধন্যবাদ।`;
  }
  return `${shop.name}: ${money(total)} এর কেনাকাটার জন্য ধন্যবাদ।`;
}

export function reminderSms(s: SaleBalance): string {
  return s.dueDate
    ? `${shop.name}: আপনার ${money(s.due)} বাকি, কথা ছিল ${bnDate(s.dueDate)}।`
    : `${shop.name}: আপনার ${money(s.due)} বাকি আছে। সুবিধামতো দিয়ে যাবেন।`;
}
