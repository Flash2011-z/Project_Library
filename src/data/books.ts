// SAMPLE DATA, including the prices. These entries show how the catalog works.
// Most of what the shop sells is guides. Free NCTB textbooks are not sold,
// except the HSC Bangla and English textbooks.
// Once Supabase is connected, the books added in the shop manager are used instead.

// Shop sections ("categories"). To add one, add its id here and an entry in
// `levels` in src/lib/catalog.ts. The database accepts any id.
export type LevelId =
  | "primary" | "junior" | "ssc" | "hsc" | "madrasa" | "honours" | "degree" | "test" | "islamic" | "stationery";
export type Stock = "in" | "low" | "out";

export type Book = {
  id: string; // used in the URL: /books/<id>/
  title: string;
  level: LevelId;
  classLabel: string; // e.g. "৮ম শ্রেণি"; may be empty (stationery)
  subject: string; // may be empty
  group?: string; // বিজ্ঞান / মানবিক / ব্যবসায় শিক্ষা
  publisher: string; // may be empty
  edition: string; // may be empty
  price: number | null; // null = show "দাম জানতে মেসেজ করুন"
  stock: Stock;
  color: "teal" | "red" | "marigold" | "plum" | "ink";
  isNew?: boolean;
  image?: string | null; // photo URL; without one a drawn cover is shown
};

export const books: Book[] = [
  { id: "bangla-guide-5", title: "বাংলা গাইড", level: "primary", classLabel: "৫ম শ্রেণি", subject: "বাংলা", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 220, stock: "in", color: "red", isNew: true },
  { id: "all-in-one-3", title: "অল ইন ওয়ান গাইড", level: "primary", classLabel: "৩য় শ্রেণি", subject: "সব বিষয়", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 350, stock: "in", color: "marigold" },
  { id: "gonit-guide-8", title: "গণিত গাইড", level: "junior", classLabel: "৮ম শ্রেণি", subject: "গণিত", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 350, stock: "in", color: "teal", isNew: true },
  { id: "english-guide-7", title: "English Guide", level: "junior", classLabel: "৭ম শ্রেণি", subject: "ইংরেজি", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 300, stock: "low", color: "plum" },
  { id: "higher-math-guide-ssc", title: "উচ্চতর গণিত গাইড", level: "ssc", classLabel: "৯ম-১০ম শ্রেণি", subject: "উচ্চতর গণিত", group: "বিজ্ঞান", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 480, stock: "low", color: "red", isNew: true },
  { id: "physics-guide-ssc", title: "পদার্থবিজ্ঞান গাইড", level: "ssc", classLabel: "৯ম-১০ম শ্রেণি", subject: "পদার্থবিজ্ঞান", group: "বিজ্ঞান", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 420, stock: "in", color: "teal" },
  { id: "chemistry-guide-ssc", title: "রসায়ন গাইড", level: "ssc", classLabel: "৯ম-১০ম শ্রেণি", subject: "রসায়ন", group: "বিজ্ঞান", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 420, stock: "in", color: "marigold" },
  { id: "biology-guide-ssc", title: "জীববিজ্ঞান গাইড", level: "ssc", classLabel: "৯ম-১০ম শ্রেণি", subject: "জীববিজ্ঞান", group: "বিজ্ঞান", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 400, stock: "out", color: "plum" },
  { id: "accounting-guide-ssc", title: "হিসাববিজ্ঞান গাইড", level: "ssc", classLabel: "৯ম-১০ম শ্রেণি", subject: "হিসাববিজ্ঞান", group: "ব্যবসায় শিক্ষা", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 400, stock: "in", color: "ink" },
  { id: "bangla-sahityapath-hsc", title: "বাংলা সাহিত্যপাঠ", level: "hsc", classLabel: "একাদশ-দ্বাদশ", subject: "বাংলা ১ম পত্র", publisher: "NCTB", edition: "২০২৭", price: 160, stock: "in", color: "red", isNew: true },
  { id: "english-for-today-hsc", title: "English for Today", level: "hsc", classLabel: "একাদশ-দ্বাদশ", subject: "ইংরেজি ১ম পত্র", publisher: "NCTB", edition: "২০২৭", price: 150, stock: "in", color: "plum" },
  { id: "physics-guide-hsc", title: "পদার্থবিজ্ঞান ১ম পত্র গাইড", level: "hsc", classLabel: "একাদশ-দ্বাদশ", subject: "পদার্থবিজ্ঞান", group: "বিজ্ঞান", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 520, stock: "in", color: "marigold", isNew: true },
  { id: "ict-guide-hsc", title: "ICT গাইড", level: "hsc", classLabel: "একাদশ-দ্বাদশ", subject: "তথ্য ও যোগাযোগ প্রযুক্তি", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 390, stock: "low", color: "teal" },
  { id: "dakhil-arabi-guide", title: "আরবি ১ম পত্র গাইড", level: "madrasa", classLabel: "দাখিল ৯ম-১০ম", subject: "আরবি", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 380, stock: "in", color: "teal", isNew: true },
  { id: "alim-hadith-guide", title: "আল-হাদিস গাইড", level: "madrasa", classLabel: "আলিম", subject: "হাদিস", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 420, stock: "low", color: "ink" },
  { id: "honours-accounting-1", title: "হিসাববিজ্ঞানের মূলনীতি", level: "honours", classLabel: "অনার্স ১ম বর্ষ", subject: "হিসাববিজ্ঞান", publisher: "[প্রকাশনী]", edition: "", price: 450, stock: "in", color: "plum" },
  { id: "honours-bangla-1", title: "বাংলা সাহিত্যের ইতিহাস", level: "honours", classLabel: "অনার্স ১ম বর্ষ", subject: "বাংলা", publisher: "[প্রকাশনী]", edition: "", price: 380, stock: "out", color: "red" },
  { id: "degree-islamic-history", title: "ইসলামের ইতিহাস", level: "degree", classLabel: "ডিগ্রি ১ম বর্ষ", subject: "ইসলামের ইতিহাস", publisher: "[প্রকাশনী]", edition: "", price: 300, stock: "in", color: "marigold" },
  { id: "ssc-test-paper", title: "SSC টেস্ট পেপার", level: "test", classLabel: "১০ম শ্রেণি", subject: "সব বিষয়", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 550, stock: "out", color: "ink", isNew: true },
  { id: "hsc-test-paper", title: "HSC টেস্ট পেপার", level: "test", classLabel: "দ্বাদশ", subject: "সব বিষয়", publisher: "[প্রকাশনী]", edition: "২০২৭", price: 600, stock: "in", color: "red" },
  { id: "quran-bangla", title: "কুরআন শরীফ (বাংলা অনুবাদসহ)", level: "islamic", classLabel: "", subject: "কুরআন", publisher: "[প্রকাশনী]", edition: "", price: 950, stock: "in", color: "teal", isNew: true },
  { id: "noorani-qaida", title: "নূরানী কায়দা", level: "islamic", classLabel: "", subject: "কুরআন শিক্ষা", publisher: "[প্রকাশনী]", edition: "", price: 60, stock: "in", color: "marigold" },
  { id: "khata-200", title: "খাতা, ২০০ পৃষ্ঠা", level: "stationery", classLabel: "", subject: "খাতা", publisher: "", edition: "", price: 60, stock: "in", color: "red" },
  { id: "geometry-box", title: "জ্যামিতি বক্স", level: "stationery", classLabel: "", subject: "জ্যামিতি", publisher: "", edition: "", price: 180, stock: "in", color: "plum" },
  { id: "calculator-scientific", title: "সায়েন্টিফিক ক্যালকুলেটর", level: "stationery", classLabel: "", subject: "ক্যালকুলেটর", publisher: "", edition: "", price: 1200, stock: "low", color: "ink" },
];
