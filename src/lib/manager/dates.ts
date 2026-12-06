const TZ = "Asia/Dhaka";

/** Today's date in Bangladesh as YYYY-MM-DD. */
export function todayISO(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(now);
}

export function addDays(iso: string, days: number): string {
  const d = new Date(iso + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** First day of this month in Bangladesh, YYYY-MM-DD. */
export function monthStartISO(now = new Date()): string {
  return todayISO(now).slice(0, 8) + "01";
}

/** Bangladesh date (YYYY-MM-DD) of an ISO timestamp. */
export function dhakaDate(timestamp: string): string {
  return todayISO(new Date(timestamp));
}

/** "৬ ডিসেম্বর" */
export function bnDate(iso: string): string {
  return new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(iso + "T00:00:00Z"));
}

/** "শনিবার, ৬ ডিসেম্বর" */
export function bnLongToday(now = new Date()): string {
  return new Intl.DateTimeFormat("bn-BD", { weekday: "long", day: "numeric", month: "long", timeZone: TZ }).format(now);
}

export function daysBetween(fromISO: string, toISO: string): number {
  return Math.round((Date.parse(toISO + "T00:00:00Z") - Date.parse(fromISO + "T00:00:00Z")) / 86_400_000);
}
