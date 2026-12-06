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

export function receiptSms(name: string, total: number, due: number, dueDate: string | null): string {
  const who = name.trim() ? `${name.trim()}, ` : "";
  if (due > 0) {
    const when = dueDate ? ` পরিশোধের তারিখ ${bnDate(dueDate)}।` : "";
    return `${shop.name}: ${who}আজ ৳${toBn(total)} এর বই নিয়েছেন, বাকি ৳${toBn(due)}।${when} ধন্যবাদ।`;
  }
  return `${shop.name}: ${who}আজ ৳${toBn(total)} এর কেনাকাটার জন্য ধন্যবাদ। আবার আসবেন।`;
}

export function reminderSms(s: SaleBalance): string {
  const who = s.customerName ? `${s.customerName}, ` : "";
  const when = s.dueDate ? `${bnDate(s.dueDate)} তারিখে ` : "";
  return `${shop.name}: ${who}আপনার ৳${toBn(s.due)} বাকি ${when}দেওয়ার কথা ছিল। সুবিধামতো সময়ে পরিশোধ করুন। ধন্যবাদ।`;
}
