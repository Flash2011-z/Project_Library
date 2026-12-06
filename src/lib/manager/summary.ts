import { dhakaDate, monthStartISO, todayISO } from "./dates";
import { bakiStatus } from "./baki";
import type { Expense, SaleBalance, Summary } from "./types";

type SaleLite = { soldAt: string; total: number };

/** Works out the overview numbers from this month's sales and expenses and all open baki. */
export function computeSummary(monthSales: SaleLite[], monthExpenses: Expense[], openBaki: SaleBalance[]): Summary {
  const today = todayISO();
  const month = monthStartISO();
  const todays = monthSales.filter((s) => dhakaDate(s.soldAt) === today);
  const debtors = new Set(openBaki.map((s) => s.customerPhone ?? s.customerName ?? s.id));
  const overdue = new Set(openBaki.filter((s) => bakiStatus(s, today) === "late").map((s) => s.customerPhone ?? s.customerName ?? s.id));
  return {
    todaySales: todays.reduce((n, s) => n + s.total, 0),
    todaySaleCount: todays.length,
    todayExpenses: monthExpenses.filter((e) => e.spentOn === today).reduce((n, e) => n + e.amount, 0),
    monthSales: monthSales.filter((s) => dhakaDate(s.soldAt) >= month).reduce((n, s) => n + s.total, 0),
    monthExpenses: monthExpenses.filter((e) => e.spentOn >= month).reduce((n, e) => n + e.amount, 0),
    totalDue: openBaki.reduce((n, s) => n + s.due, 0),
    debtorCount: debtors.size,
    overdueCount: overdue.size,
  };
}
