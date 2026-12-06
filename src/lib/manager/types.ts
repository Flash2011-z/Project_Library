import type { Book } from "@/data/books";

export type { Book };

export type SaleItemInput = { bookId: string | null; name: string; qty: number; unitPrice: number };

export type NewSale = {
  customerName: string;
  customerPhone: string;
  items: SaleItemInput[];
  paidNow: number;
  dueDate: string | null; // YYYY-MM-DD, only when something is left on baki
  remindAfterDays: number;
  smsBody: string | null; // receipt SMS, queued if there is a phone number
};

/** One sale with what is still owed on it. */
export type SaleBalance = {
  id: string;
  soldAt: string; // ISO
  total: number;
  paidNow: number;
  due: number;
  dueDate: string | null;
  remindAfterDays: number;
  lastRemindedAt: string | null;
  customerName: string | null;
  customerPhone: string | null;
  items: string; // short description, e.g. "গণিত ৮ম, খাতা ×২"
};

export type Expense = { id: string; spentOn: string; category: string; amount: number; note: string | null };

export type SmsKind = "receipt" | "reminder";

export type Summary = {
  todaySales: number;
  todaySaleCount: number;
  todayExpenses: number;
  monthSales: number;
  monthExpenses: number;
  totalDue: number;
  debtorCount: number;
  overdueCount: number;
};

export type SmsStatus = { pending: number; failed: number; sent30d: number };

export interface ShopStore {
  readonly mode: "demo" | "live";
  // auth
  signIn(email: string, password: string): Promise<void>;
  signOut(): Promise<void>;
  isSignedIn(): Promise<boolean>;
  // books
  listBooks(): Promise<Book[]>;
  saveBook(book: Book): Promise<void>;
  /** Stores a compressed photo and returns its public URL. */
  uploadPhoto(bookId: string, photo: Blob): Promise<string>;
  deleteBook(id: string): Promise<void>;
  // sales and baki
  recordSale(sale: NewSale): Promise<void>;
  listOpenBaki(): Promise<SaleBalance[]>;
  recordPayment(saleId: string, amount: number): Promise<void>;
  queueSms(phone: string, body: string, kind: SmsKind, saleId?: string): Promise<void>;
  // expenses
  listExpenses(fromDate: string): Promise<Expense[]>;
  addExpense(e: Omit<Expense, "id">): Promise<void>;
  deleteExpense(id: string): Promise<void>;
  // overview
  summary(): Promise<Summary>;
  // SMS sending (step 4)
  smsStatus(): Promise<SmsStatus>;
  retryFailedSms(): Promise<void>;
}
