import Link from "next/link";
import { BookCover } from "@/components/BookCover";
import { ArrowIcon, CapIcon, ChatIcon, MoonIcon, PaperIcon, PenIcon } from "@/components/icons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { StitchBand } from "@/components/StitchBand";
import { StockPill } from "@/components/StockPill";
import { WhatsAppBar } from "@/components/WhatsAppBar";
import { shop, whatsappLink } from "@/config/shop";
import { getBooks, getNewBooks, subtitle, type LevelId } from "@/lib/catalog";

const listMessage = "আসসালামু আলাইকুম। গাইড ও বইয়ের তালিকা পাঠাচ্ছি। সব মিলিয়ে কত পড়বে জানাবেন?";

const classTiles: { id: LevelId; big: string; label: string; bg: string; fg: string }[] = [
  { id: "primary", big: "১–৫", label: "প্রাথমিক", bg: "bg-blush", fg: "text-red-ink" },
  { id: "junior", big: "৬–৮", label: "নিম্ন মাধ্যমিক", bg: "bg-mint", fg: "text-teal-ink" },
  { id: "ssc", big: "৯–১০", label: "SSC", bg: "bg-sand", fg: "text-marigold-deep" },
  { id: "hsc", big: "১১–১২", label: "HSC", bg: "bg-lilac", fg: "text-plum-ink" },
  { id: "madrasa", big: "দাখিল", label: "মাদ্রাসা, আলিম", bg: "bg-mint", fg: "text-teal-ink" },
  { id: "honours", big: "অনার্স", label: "জাতীয় বিশ্ববিদ্যালয়", bg: "bg-blush", fg: "text-red-ink" },
];

const moreTiles: { id: LevelId; label: string; Icon: typeof PenIcon; fg: string }[] = [
  { id: "degree", label: "ডিগ্রি", Icon: CapIcon, fg: "text-plum-ink" },
  { id: "test", label: "টেস্ট পেপার", Icon: PaperIcon, fg: "text-red-ink" },
  { id: "islamic", label: "কুরআন ও ইসলামি", Icon: MoonIcon, fg: "text-teal-ink" },
  { id: "stationery", label: "খাতা-কলম", Icon: PenIcon, fg: "text-marigold-deep" },
];

export default async function Home() {
  const newBooks = await getNewBooks();
  const heroBooks = (await getBooks()).filter((b) => b.color !== "red").slice(3, 6);

  return (
    <>
      <StitchBand />
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-5 pt-3">
        {/* Hero */}
        <section className="rise relative overflow-hidden rounded-3xl bg-red p-6 text-cream md:grid md:grid-cols-[1.3fr_1fr] md:items-center md:gap-8 md:p-10">
          <div aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-[18px] border-2 border-dashed border-[#ffd68c]/55" />
          <div className="relative flex flex-col gap-3">
            <p className="text-sm font-semibold text-[#ffd68c]">{shop.area}, বাগেরহাট</p>
            <h1 className="font-display text-[40px] leading-[1.15] md:text-6xl">
              সব শ্রেণির গাইড,
              <br />
              এক দোকানে
            </h1>
            <p className="max-w-md text-[15px] leading-relaxed md:text-lg">
              প্রথম শ্রেণি থেকে অনার্স, স্কুল ও মাদ্রাসার গাইড, টেস্ট পেপার, HSC-র বাংলা-ইংরেজি বই, অনার্স-ডিগ্রির বই, কুরআন শরীফ আর খাতা-কলম। তালিকার ছবি WhatsApp-এ পাঠান, সব রেডি করে রাখব।
            </p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Link href="/books/" className="flex h-12 items-center gap-2 rounded-xl bg-cream px-5 font-bold text-red transition-transform hover:-translate-y-0.5">
                বই খুঁজুন <ArrowIcon size={18} />
              </Link>
            </div>
          </div>
          <div aria-hidden="true" className="relative hidden h-64 md:block">
            {heroBooks.map((b, i) => (
              <div
                key={b.id}
                className="absolute w-36"
                style={{ left: `${10 + i * 28}%`, top: `${i % 2 ? 18 : 4}%`, transform: `rotate(${[-8, 4, -2][i]}deg)` }}
              >
                <BookCover book={b} />
              </div>
            ))}
          </div>
        </section>

        {/* Which class? Big class numbers first, then the other sections. */}
        <section className="rise rise-2" aria-labelledby="by-class">
          <h2 id="by-class" className="mb-3 text-2xl font-bold">কোন ক্লাসে পড়ো?</h2>
          <nav aria-label="শ্রেণি" className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
            {classTiles.map((t) => (
              <Link
                key={t.id}
                href={`/books/?level=${t.id}`}
                className={`relative flex h-26 flex-col justify-between overflow-hidden rounded-2xl px-3 py-2.5 transition-transform hover:-translate-y-0.5 active:scale-[0.98] ${t.bg}`}
              >
                <span aria-hidden="true" className={`absolute -top-3.5 -right-3.5 size-12 rounded-full border-[1.5px] border-dashed border-current opacity-45 ${t.fg}`} />
                <span className={`font-display text-[30px] leading-none ${t.fg}`}>{t.big}</span>
                <span className="text-[13px] font-bold leading-tight">{t.label}</span>
              </Link>
            ))}
          </nav>
          <h3 className="mt-5 mb-2.5 text-[15px] font-bold text-muted">আরও যা পাবেন</h3>
          <nav aria-label="অন্যান্য" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {moreTiles.map(({ id, label, Icon, fg }) => (
              <Link key={id} href={`/books/?level=${id}`} className="flex h-13 items-center gap-2.5 rounded-2xl border-[1.5px] border-line bg-card px-3 text-[14px] font-bold leading-tight transition-transform hover:-translate-y-0.5">
                <Icon size={20} className={`shrink-0 ${fg}`} />
                {label}
              </Link>
            ))}
          </nav>
        </section>

        {/* Book list service */}
        <section className="rise rise-3 rounded-3xl border-2 border-dashed border-teal-ink bg-card p-6" aria-labelledby="book-list">
          <h2 id="book-list" className="font-display text-[26px] text-teal-ink">পুরো সেট এক বারে</h2>
          <ol className="mt-4 grid gap-3 sm:grid-cols-3">
            {["কোন কোন গাইড লাগবে, তালিকার ছবি তুলুন", "WhatsApp-এ আমাদের পাঠান", "আমরা সেট রেডি করে দাম জানাব, এসে নিয়ে যান"].map((step, i) => (
              <li key={step} className="flex items-center gap-3 text-[15px]">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-marigold font-bold text-ink">
                  {["১", "২", "৩"][i]}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <a
            href={whatsappLink(listMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex h-12 items-center gap-2 rounded-xl bg-teal px-5 font-bold text-cream"
          >
            <ChatIcon size={18} /> তালিকা পাঠান
          </a>
        </section>

        {/* New arrivals */}
        <section className="rise rise-4" aria-labelledby="new-books">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 id="new-books" className="text-xl font-bold">নতুন বছরের গাইড এসেছে</h2>
            <Link href="/books/" className="text-sm font-semibold text-red-ink">সব দেখুন</Link>
          </div>
          <div className="no-scrollbar -mx-5 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-4 sm:px-0">
            {newBooks.map((b) => (
              <Link key={b.id} href={`/books/${b.id}/`} className="flex w-32 shrink-0 snap-start flex-col gap-2 sm:w-auto">
                <BookCover book={b} />
                <span className="truncate text-[13px] text-muted">{subtitle(b)}</span>
                <StockPill stock={b.stock} />
              </Link>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />
      <WhatsAppBar href={whatsappLink(listMessage)} label="WhatsApp-এ যোগাযোগ করুন" />
    </>
  );
}
