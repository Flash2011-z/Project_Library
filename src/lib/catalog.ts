import { books, type Book, type LevelId, type Stock } from "@/data/books";

export type { Book, LevelId, Stock };

export const levels: { id: LevelId; label: string; hint: string }[] = [
  { id: "primary", label: "প্রাথমিক", hint: "১ম–৫ম শ্রেণি" },
  { id: "junior", label: "৬ষ্ঠ–৮ম", hint: "নিম্ন মাধ্যমিক" },
  { id: "ssc", label: "SSC", hint: "৯ম–১০ম শ্রেণি" },
  { id: "hsc", label: "HSC", hint: "একাদশ–দ্বাদশ" },
  { id: "guide", label: "গাইড", hint: "নোট ও টেস্ট পেপার" },
];

export const stockInfo: Record<Stock, { label: string; className: string }> = {
  in: { label: "স্টকে আছে", className: "bg-mint text-teal-deep" },
  low: { label: "অল্প কয়েক কপি", className: "bg-sand text-marigold-deep" },
  out: { label: "শেষ, আনিয়ে দেওয়া যাবে", className: "bg-blush text-red-deep" },
};

// One place to swap the data source later (step 3: the shop manager's database).
export function getBooks(): Book[] {
  return books;
}

export function getBook(id: string): Book | undefined {
  return books.find((b) => b.id === id);
}

export function getNewBooks(): Book[] {
  return books.filter((b) => b.isNew);
}

export function getRelated(book: Book, count = 2): Book[] {
  return books
    .filter((b) => b.id !== book.id && (b.level === book.level || b.subject === book.subject))
    .slice(0, count);
}

export function levelLabel(id: LevelId): string {
  return levels.find((l) => l.id === id)?.label ?? "";
}

export function askMessage(book: Book): string {
  return `আসসালামু আলাইকুম। "${book.title}, ${book.classLabel}" বইটি কি আছে? দাম কত?`;
}
