import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { monthStartISO } from "./dates";
import { computeSummary } from "./summary";
import type { Book, Expense, NewSale, SaleBalance, ShopStore, SmsKind, SmsStatus } from "./types";

type BookRow = {
  id: string; title: string; level: Book["level"]; class_label: string; subject: string; grp: string | null;
  publisher: string; edition: string; price: number | null; stock: Book["stock"]; color: Book["color"]; is_new: boolean; image_url: string | null;
};

const toBook = (r: BookRow): Book => ({
  id: r.id, title: r.title, level: r.level, classLabel: r.class_label, subject: r.subject, group: r.grp ?? undefined,
  publisher: r.publisher, edition: r.edition, price: r.price, stock: r.stock, color: r.color, isNew: r.is_new, image: r.image_url,
});

const fromBook = (b: Book): BookRow => ({
  id: b.id, title: b.title, level: b.level, class_label: b.classLabel, subject: b.subject, grp: b.group ?? null,
  publisher: b.publisher, edition: b.edition, price: b.price, stock: b.stock, color: b.color, is_new: !!b.isNew, image_url: b.image ?? null,
});

function check<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

/** Live mode: data is stored in the shop's Supabase project. */
export class SupabaseStore implements ShopStore {
  readonly mode = "live" as const;
  private db: SupabaseClient;

  constructor(url: string, anonKey: string) {
    this.db = createClient(url, anonKey);
  }

  async signIn(email: string, password: string) {
    const { error } = await this.db.auth.signInWithPassword({ email, password });
    if (error) throw new Error("ইমেইল বা পাসওয়ার্ড ভুল হয়েছে");
  }
  async signOut() { await this.db.auth.signOut(); }
  async isSignedIn() { return !!(await this.db.auth.getSession()).data.session; }

  async listBooks() {
    return check(await this.db.from("books").select("*").order("updated_at", { ascending: false })).map(toBook);
  }
  async saveBook(b: Book) {
    check(await this.db.from("books").upsert({ ...fromBook(b), updated_at: new Date().toISOString() }));
  }
  async uploadPhoto(bookId: string, photo: Blob) {
    const ext = photo.type === "image/webp" ? "webp" : "jpg";
    const path = `${bookId}-${Date.now()}.${ext}`;
    check(await this.db.storage.from("book-photos").upload(path, photo, { contentType: photo.type, cacheControl: "31536000" }));
    return this.db.storage.from("book-photos").getPublicUrl(path).data.publicUrl;
  }
  async deleteBook(id: string) { check(await this.db.from("books").delete().eq("id", id)); }

  async recordSale(s: NewSale) {
    check(await this.db.rpc("record_sale", {
      p_customer_name: s.customerName,
      p_customer_phone: s.customerPhone,
      p_items: s.items.map((i) => ({ book_id: i.bookId, name: i.name, qty: i.qty, unit_price: i.unitPrice })),
      p_paid_now: s.paidNow,
      p_due_date: s.dueDate,
      p_remind_after_days: s.remindAfterDays,
      p_sms_body: s.smsBody,
    }));
    this.sendNow();
  }

  /** Asks the send-sms function to send what is queued now instead of waiting for the next cron run. */
  private sendNow() {
    this.db.functions.invoke("send-sms").catch(() => { /* cron will send it */ });
  }

  async smsStatus(): Promise<SmsStatus> {
    const r = check(await this.db.from("sms_status").select("*").single()) as { pending: number; failed: number; sent_30d: number };
    return { pending: r.pending, failed: r.failed, sent30d: r.sent_30d };
  }

  async retryFailedSms() {
    check(await this.db.from("sms_queue").update({ status: "pending", error: null }).eq("status", "failed"));
    this.sendNow();
  }

  async listOpenBaki(): Promise<SaleBalance[]> {
    const rows = check(await this.db.from("sale_balances").select("*").gt("due", 0).order("due_date", { ascending: true, nullsFirst: false }));
    const ids = rows.map((r: { id: string }) => r.id);
    const items = ids.length ? check(await this.db.from("sale_items").select("sale_id, name, qty").in("sale_id", ids)) : [];
    return rows.map((r: Record<string, unknown>) => ({
      id: r.id as string,
      soldAt: r.sold_at as string,
      total: r.total as number,
      paidNow: r.paid_now as number,
      due: r.due as number,
      dueDate: r.due_date as string | null,
      remindAfterDays: r.remind_after_days as number,
      lastRemindedAt: r.last_reminded_at as string | null,
      customerName: r.customer_name as string | null,
      customerPhone: r.customer_phone as string | null,
      items: items
        .filter((i: { sale_id: string }) => i.sale_id === r.id)
        .map((i: { name: string; qty: number }) => (i.qty > 1 ? `${i.name} ×${i.qty}` : i.name))
        .join(", "),
    }));
  }

  async recordPayment(saleId: string, amount: number) {
    check(await this.db.from("payments").insert({ sale_id: saleId, amount }));
  }

  async queueSms(phone: string, body: string, kind: SmsKind, saleId?: string) {
    check(await this.db.from("sms_queue").insert({ phone, body, kind, sale_id: saleId ?? null }));
    if (saleId && kind === "reminder") {
      check(await this.db.from("sales").update({ last_reminded_at: new Date().toISOString() }).eq("id", saleId));
    }
    this.sendNow();
  }

  async listExpenses(fromDate: string): Promise<Expense[]> {
    const rows = check(await this.db.from("expenses").select("*").gte("spent_on", fromDate).order("spent_on", { ascending: false }));
    return rows.map((r: Record<string, unknown>) => ({
      id: r.id as string, spentOn: r.spent_on as string, category: r.category as string, amount: r.amount as number, note: r.note as string | null,
    }));
  }
  async addExpense(e: Omit<Expense, "id">) {
    check(await this.db.from("expenses").insert({ spent_on: e.spentOn, category: e.category, amount: e.amount, note: e.note }));
  }
  async deleteExpense(id: string) { check(await this.db.from("expenses").delete().eq("id", id)); }

  async summary() {
    const month = monthStartISO();
    // Month start in Bangladesh time (UTC+6).
    const since = new Date(month + "T00:00:00+06:00").toISOString();
    const [sales, expenses, baki] = await Promise.all([
      this.db.from("sales").select("sold_at, total").gte("sold_at", since).then(check),
      this.listExpenses(month),
      this.listOpenBaki(),
    ]);
    return computeSummary(
      sales.map((s: { sold_at: string; total: number }) => ({ soldAt: s.sold_at, total: s.total })),
      expenses,
      baki,
    );
  }
}
