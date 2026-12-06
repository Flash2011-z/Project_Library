// SAMPLE DATA. These entries show how the catalog works.
// In step 3 the shop manager will add and edit books, and this file goes away.

export type LevelId = "primary" | "junior" | "ssc" | "hsc" | "guide";
export type Stock = "in" | "low" | "out";

export type Book = {
  id: string; // used in the URL: /books/<id>/
  title: string;
  level: LevelId;
  classLabel: string; // e.g. "৮ম শ্রেণি"
  subject: string;
  group?: string; // বিজ্ঞান / মানবিক / ব্যবসায় শিক্ষা
  publisher: string;
  edition: string;
  price: number | null; // null = show "দাম জানতে মেসেজ করুন"
  stock: Stock;
  color: "teal" | "red" | "marigold" | "plum" | "ink";
  isNew?: boolean;
};

export const books: Book[] = [
  { id: "amar-bangla-boi-3", title: "আমার বাংলা বই", level: "primary", classLabel: "৩য় শ্রেণি", subject: "বাংলা", publisher: "NCTB", edition: "২০২৭", price: null, stock: "in", color: "red" },
  { id: "prathomik-gonit-5", title: "প্রাথমিক গণিত", level: "primary", classLabel: "৫ম শ্রেণি", subject: "গণিত", publisher: "NCTB", edition: "২০২৭", price: null, stock: "in", color: "teal", isNew: true },
  { id: "english-for-today-5", title: "English for Today", level: "primary", classLabel: "৫ম শ্রেণি", subject: "ইংরেজি", publisher: "NCTB", edition: "২০২৭", price: null, stock: "low", color: "plum" },
  { id: "gonit-8", title: "গণিত", level: "junior", classLabel: "৮ম শ্রেণি", subject: "গণিত", publisher: "NCTB", edition: "২০২৭", price: null, stock: "in", color: "teal", isNew: true },
  { id: "english-for-today-7", title: "English for Today", level: "junior", classLabel: "৭ম শ্রেণি", subject: "ইংরেজি", publisher: "NCTB", edition: "২০২৭", price: null, stock: "in", color: "plum" },
  { id: "bigyan-6", title: "বিজ্ঞান", level: "junior", classLabel: "৬ষ্ঠ শ্রেণি", subject: "বিজ্ঞান", publisher: "NCTB", edition: "২০২৭", price: null, stock: "out", color: "marigold" },
  { id: "uchchotor-gonit-9-10", title: "উচ্চতর গণিত", level: "ssc", classLabel: "৯ম-১০ম শ্রেণি", subject: "উচ্চতর গণিত", group: "বিজ্ঞান", publisher: "NCTB", edition: "২০২৭", price: null, stock: "low", color: "red", isNew: true },
  { id: "podarthobigyan-9-10", title: "পদার্থবিজ্ঞান", level: "ssc", classLabel: "৯ম-১০ম শ্রেণি", subject: "পদার্থবিজ্ঞান", group: "বিজ্ঞান", publisher: "NCTB", edition: "২০২৭", price: null, stock: "in", color: "teal" },
  { id: "hisabbiggan-9-10", title: "হিসাববিজ্ঞান", level: "ssc", classLabel: "৯ম-১০ম শ্রেণি", subject: "হিসাববিজ্ঞান", group: "ব্যবসায় শিক্ষা", publisher: "NCTB", edition: "২০২৭", price: null, stock: "in", color: "ink" },
  { id: "podarthobigyan-1st-hsc", title: "পদার্থবিজ্ঞান ১ম পত্র", level: "hsc", classLabel: "একাদশ-দ্বাদশ", subject: "পদার্থবিজ্ঞান", group: "বিজ্ঞান", publisher: "[প্রকাশনী]", edition: "২০২৭", price: null, stock: "in", color: "marigold", isNew: true },
  { id: "bangla-sahitya-hsc", title: "বাংলা সাহিত্যপাঠ", level: "hsc", classLabel: "একাদশ-দ্বাদশ", subject: "বাংলা", publisher: "NCTB", edition: "২০২৭", price: null, stock: "in", color: "red" },
  { id: "ict-hsc", title: "তথ্য ও যোগাযোগ প্রযুক্তি", level: "hsc", classLabel: "একাদশ-দ্বাদশ", subject: "ICT", publisher: "[প্রকাশনী]", edition: "২০২৭", price: null, stock: "low", color: "teal" },
  { id: "ssc-test-paper", title: "SSC টেস্ট পেপার", level: "guide", classLabel: "১০ম শ্রেণি", subject: "সব বিষয়", publisher: "[প্রকাশনী]", edition: "২০২৭", price: null, stock: "out", color: "ink" },
  { id: "gonit-guide-8", title: "গণিত গাইড", level: "guide", classLabel: "৮ম শ্রেণি", subject: "গণিত", publisher: "[প্রকাশনী]", edition: "২০২৭", price: null, stock: "in", color: "marigold" },
];
