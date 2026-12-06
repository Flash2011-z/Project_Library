import { books, type Book, type LevelId, type Stock } from "@/data/books";

export type { Book, LevelId, Stock };

/**
 * The shop's sections, in the order customers see them.
 * `isBook: false` marks non-book items (no class, publisher or edition).
 */
export const levels: { id: LevelId; label: string; hint: string; color: string; isBook: boolean }[] = [
  { id: "primary", label: "প্রাথমিক", hint: "১ম–৫ম শ্রেণির গাইড", color: "bg-red", isBook: true },
  { id: "junior", label: "৬ষ্ঠ–৮ম", hint: "৬ষ্ঠ–৮ম শ্রেণির গাইড", color: "bg-teal", isBook: true },
  { id: "ssc", label: "SSC", hint: "৯ম–১০ম শ্রেণির গাইড", color: "bg-[#c7820c]", isBook: true },
  { id: "hsc", label: "HSC", hint: "গাইড, বাংলা ও ইংরেজি বই", color: "bg-plum", isBook: true },
  { id: "madrasa", label: "মাদ্রাসা", hint: "দাখিল ও আলিমের গাইড", color: "bg-teal", isBook: true },
  { id: "honours", label: "অনার্স", hint: "জাতীয় বিশ্ববিদ্যালয়", color: "bg-plum", isBook: true },
  { id: "degree", label: "ডিগ্রি", hint: "পাস কোর্স", color: "bg-[#c7820c]", isBook: true },
  { id: "test", label: "টেস্ট পেপার", hint: "SSC ও HSC টেস্ট পেপার", color: "bg-red", isBook: true },
  { id: "islamic", label: "কুরআন ও ইসলামি", hint: "কুরআন, কায়দা, ইসলামি বই", color: "bg-[#2a1a14]", isBook: true },
  { id: "stationery", label: "খাতা-কলম", hint: "স্টেশনারি", color: "bg-teal", isBook: false },
];

export function isBookCategory(id: LevelId): boolean {
  return levels.find((l) => l.id === id)?.isBook ?? true;
}

/** "৮ম শ্রেণি · বিজ্ঞান", or whatever parts exist. */
export function subtitle(book: Book): string {
  return [book.classLabel, book.group || book.subject].filter(Boolean).join(" · ") || levelLabel(book.level);
}

export const stockInfo: Record<Stock, { label: string; className: string }> = {
  in: { label: "স্টকে আছে", className: "bg-mint text-teal-deep" },
  low: { label: "অল্প কয়েক কপি", className: "bg-sand text-marigold-deep" },
  out: { label: "শেষ, আনিয়ে দেওয়া যাবে", className: "bg-blush text-red-deep" },
};

type BookRow = {
  id: string; title: string; level: LevelId; class_label: string; subject: string; grp: string | null;
  publisher: string; edition: string; price: number | null; stock: Stock; color: Book["color"]; is_new: boolean; image_url: string | null;
};

let cache: Promise<Book[]> | null = null;

/**
 * The public site's only data source. Runs at build time.
 * With Supabase keys set it reads the books your father manages; otherwise the sample list.
 */
export function getBooks(): Promise<Book[]> {
  cache ??= loadBooks();
  return cache;
}

async function loadBooks(): Promise<Book[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return books;
  const res = await fetch(`${url}/rest/v1/books?select=*&published=eq.true&order=updated_at.desc`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) throw new Error(`Could not load books from Supabase: ${res.status}`);
  const rows = (await res.json()) as BookRow[];
  return rows.map((r) => ({
    id: r.id, title: r.title, level: r.level, classLabel: r.class_label, subject: r.subject, group: r.grp ?? undefined,
    publisher: r.publisher, edition: r.edition, price: r.price, stock: r.stock, color: r.color, isNew: r.is_new, image: r.image_url,
  }));
}

export async function getBook(id: string): Promise<Book | undefined> {
  return (await getBooks()).find((b) => b.id === id);
}

export async function getNewBooks(): Promise<Book[]> {
  return (await getBooks()).filter((b) => b.isNew).slice(0, 8);
}

export async function getRelated(book: Book, count = 2): Promise<Book[]> {
  return (await getBooks())
    .filter((b) => b.id !== book.id && (b.level === book.level || b.subject === book.subject))
    .slice(0, count);
}

export function levelLabel(id: LevelId): string {
  return levels.find((l) => l.id === id)?.label ?? "";
}

export function askMessage(book: Book): string {
  const name = book.classLabel ? `${book.title}, ${book.classLabel}` : book.title;
  return isBookCategory(book.level)
    ? `আসসালামু আলাইকুম। "${name}" বইটি কি আছে? দাম কত?`
    : `আসসালামু আলাইকুম। "${name}" কি আছে? দাম কত?`;
}
