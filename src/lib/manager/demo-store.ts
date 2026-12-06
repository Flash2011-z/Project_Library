import { books as sampleBooks } from "@/data/books";
import { addDays, monthStartISO, todayISO } from "./dates";
import { computeSummary } from "./summary";
import type { Book, Expense, NewSale, SaleBalance, ShopStore, SmsKind, SmsStatus } from "./types";

/**
 * Demo mode: everything is kept in this browser (localStorage) with sample data,
 * so the manager can be tried before Supabase is set up. Nothing leaves the phone.
 */

type DemoSale = Omit<SaleBalance, "due"> & { payments: number[] };
type DemoSms = { phone: string; body: string; kind: SmsKind; saleId?: string; at: string };
type DemoData = { books: Book[]; sales: DemoSale[]; expenses: Expense[]; sms: DemoSms[]; signedIn: boolean };

const KEY = "islamia-manager-demo-v1";

function seed(): DemoData {
  const t = todayISO();
  const sale = (id: string, name: string, phone: string, total: number, paid: number, due: string | null, items: string, daysAgo = 0): DemoSale => ({
    id, customerName: name, customerPhone: phone, total, paidNow: paid, dueDate: due, remindAfterDays: 3,
    lastRemindedAt: null, items, payments: [],
    soldAt: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
  });
  return {
    signedIn: false,
    books: sampleBooks,
    sales: [
      sale("s1", "আব্দুল হাকিম", "01700000001", 3200, 0, addDays(t, -5), "৯ম শ্রেণির বই সেট", 20),
      sale("s2", "নাসরিন আক্তার", "01800000002", 1150, 0, addDays(t, -8), "HSC গাইড", 25),
      sale("s3", "রহিম উদ্দিন", "01900000003", 2400, 0, t, "৮ম শ্রেণির বই সেট", 10),
      sale("s4", "সালমা বেগম", "01500000004", 850, 0, t, "পদার্থবিজ্ঞান গাইড", 7),
      sale("s5", "জসিম মাস্টার", "01300000005", 5600, 1000, addDays(t, 9), "স্কুলের জন্য বই", 3),
      sale("s6", "", "", 450, 450, null, "খাতা, কলম", 0),
      sale("s7", "", "", 1200, 1200, null, "গণিত ৮ম, ইংরেজি ৮ম", 0),
    ],
    expenses: [
      { id: "e1", spentOn: t, category: "চা-নাস্তা", amount: 200, note: null },
      { id: "e2", spentOn: t, category: "ভাড়া", amount: 1000, note: "ভ্যান ভাড়া" },
      { id: "e3", spentOn: monthStartISO(), category: "বিদ্যুৎ", amount: 1800, note: null },
    ],
    sms: [],
  };
}

function load(): DemoData {
  if (typeof window === "undefined") return seed();
  const raw = localStorage.getItem(KEY);
  if (raw) {
    try { return JSON.parse(raw) as DemoData; } catch { /* fall through to a fresh seed */ }
  }
  const d = seed();
  localStorage.setItem(KEY, JSON.stringify(d));
  return d;
}

function save(d: DemoData) {
  localStorage.setItem(KEY, JSON.stringify(d));
}

function withDue(s: DemoSale): SaleBalance {
  const { payments, ...rest } = s;
  return { ...rest, due: s.total - s.paidNow - payments.reduce((a, b) => a + b, 0) };
}

const id = () => Math.random().toString(36).slice(2, 10);

export class DemoStore implements ShopStore {
  readonly mode = "demo" as const;

  async signIn() { const d = load(); d.signedIn = true; save(d); }
  async signOut() { const d = load(); d.signedIn = false; save(d); }
  async isSignedIn() { return load().signedIn; }

  async listBooks() { return load().books; }
  async saveBook(book: Book) {
    const d = load();
    const i = d.books.findIndex((b) => b.id === book.id);
    if (i >= 0) d.books[i] = book; else d.books.unshift(book);
    save(d);
  }
  async uploadPhoto(_bookId: string, photo: Blob) {
    // Demo: keep the (already compressed) photo inside the browser as a data URL.
    return await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(r.result as string);
      r.onerror = () => reject(new Error("ছবি পড়া গেল না।"));
      r.readAsDataURL(photo);
    });
  }
  async deleteBook(bookId: string) { const d = load(); d.books = d.books.filter((b) => b.id !== bookId); save(d); }

  async recordSale(s: NewSale) {
    const d = load();
    const total = s.items.reduce((n, i) => n + i.qty * i.unitPrice, 0);
    const saleId = id();
    d.sales.unshift({
      id: saleId, soldAt: new Date().toISOString(), total, paidNow: Math.min(s.paidNow, total),
      dueDate: s.dueDate, remindAfterDays: s.remindAfterDays, lastRemindedAt: null,
      customerName: s.customerName || null, customerPhone: s.customerPhone || null,
      items: s.items.map((i) => (i.qty > 1 ? `${i.name} ×${i.qty}` : i.name)).join(", "), payments: [],
    });
    if (s.customerPhone && s.smsBody) d.sms.push({ phone: s.customerPhone, body: s.smsBody, kind: "receipt", saleId, at: new Date().toISOString() });
    save(d);
  }
  async listOpenBaki() {
    return load().sales.map(withDue).filter((s) => s.due > 0)
      .sort((a, b) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999"));
  }
  async recordPayment(saleId: string, amount: number) {
    const d = load();
    d.sales.find((s) => s.id === saleId)?.payments.push(amount);
    save(d);
  }
  async queueSms(phone: string, body: string, kind: SmsKind, saleId?: string) {
    const d = load();
    d.sms.push({ phone, body, kind, saleId, at: new Date().toISOString() });
    const sale = d.sales.find((s) => s.id === saleId);
    if (sale && kind === "reminder") sale.lastRemindedAt = new Date().toISOString();
    save(d);
  }

  async listExpenses(fromDate: string) {
    return load().expenses.filter((e) => e.spentOn >= fromDate).sort((a, b) => b.spentOn.localeCompare(a.spentOn));
  }
  async addExpense(e: Omit<Expense, "id">) { const d = load(); d.expenses.unshift({ ...e, id: id() }); save(d); }
  async deleteExpense(expenseId: string) { const d = load(); d.expenses = d.expenses.filter((e) => e.id !== expenseId); save(d); }

  async smsStatus(): Promise<SmsStatus> {
    return { pending: load().sms.length, failed: 0, sent30d: 0 };
  }
  async retryFailedSms() {}

  async summary() {
    const d = load();
    const month = monthStartISO();
    return computeSummary(d.sales, d.expenses.filter((e) => e.spentOn >= month), d.sales.map(withDue).filter((s) => s.due > 0));
  }
}

export function resetDemo() {
  localStorage.removeItem(KEY);
}
