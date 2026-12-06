import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToList } from "@/components/AddToList";
import { BookCover } from "@/components/BookCover";
import { ListButton } from "@/components/ListButton";
import { BackIcon } from "@/components/icons";
import { SiteFooter } from "@/components/SiteFooter";
import { StockPill } from "@/components/StockPill";
import { WhatsAppBar } from "@/components/WhatsAppBar";
import { shop, whatsappLink } from "@/config/shop";
import { taka } from "@/lib/bn";
import { askMessage, getBook, getBooks, getRelated, levelLabel, subtitle } from "@/lib/catalog";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getBooks()).map((b) => ({ id: b.id }));
}

export async function generateMetadata({ params }: PageProps<"/books/[id]">): Promise<Metadata> {
  const book = await getBook((await params).id);
  return book ? { title: book.classLabel ? `${book.title}, ${book.classLabel}` : book.title } : {};
}

export default async function BookPage({ params }: PageProps<"/books/[id]">) {
  const book = await getBook((await params).id);
  if (!book) notFound();

  const related = await getRelated(book);
  const message = askMessage(book);
  const facts = [
    { k: "ধরন", v: levelLabel(book.level) },
    { k: "শ্রেণি", v: book.classLabel },
    { k: book.group ? "বিভাগ" : "বিষয়", v: book.group || book.subject },
    { k: "প্রকাশক", v: book.publisher },
    { k: "সংস্করণ", v: book.edition },
  ].filter((f) => f.v && !f.v.startsWith("["));

  return (
    <>
      <div className="bg-red text-cream">
        <div className="mx-auto max-w-5xl px-5 pt-4 pb-7">
          <header className="flex items-center justify-between gap-3">
            <Link href="/books/" aria-label="ফিরে যান" className="flex size-11 items-center justify-center rounded-full bg-cream/15 transition-colors hover:bg-cream/25">
              <BackIcon />
            </Link>
            <Link href="/" className="font-display text-[22px] text-[#ffd68c]">{shop.name}</Link>
            <ListButton />
          </header>
          <div className="rise mt-4 flex items-end gap-5">
            <BookCover book={book} size="lg" />
            <div className="flex flex-col gap-1.5 pb-1">
              <StockPill stock={book.stock} />
              <h1 className="text-[26px] font-bold leading-tight md:text-4xl">{book.title}</h1>
              <p className="text-[15px] text-[#ffe3b3]">
                {subtitle(book)}
              </p>
              {book.price ? (
                <p className="text-[22px] font-bold">{taka(book.price)}</p>
              ) : (
                <p className="text-base font-semibold text-[#ffe3b3]">দাম জানতে মেসেজ করুন</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 pt-5 md:grid md:grid-cols-2 md:gap-8">
        <div className="rise flex flex-col gap-4 self-start">
        <div className="w-full">
          <AddToList book={book} detail={subtitle(book)} size="large" />
        </div>
        <dl className="grid grid-cols-2 gap-2">
          {facts.map((f, i) => (
            <div key={f.k} className={`${i === facts.length - 1 && facts.length % 2 ? "col-span-2" : ""} rounded-xl border-[1.5px] border-line bg-card px-3 py-2.5`}>
              <dt className="text-xs text-muted">{f.k}</dt>
              <dd className="text-[15px] font-semibold">{f.v}</dd>
            </div>
          ))}
        </dl>
        </div>

        <div className="rise rise-3 flex flex-col gap-6">
          {related.length > 0 && (
            <section aria-labelledby="related">
              <h2 id="related" className="mb-2.5 text-lg font-bold">সাথে লাগতে পারে</h2>
              <div className="grid grid-cols-2 gap-2.5">
                {related.map((r) => (
                  <Link key={r.id} href={`/books/${r.id}/`} className="flex items-center gap-2.5 rounded-2xl border-[1.5px] border-line bg-card p-2.5 transition-transform hover:-translate-y-0.5">
                    <BookCover book={r} size="sm" />
                    <span className="text-sm font-semibold leading-snug">
                      {r.title}
                      <span className="block text-xs font-normal text-muted">{subtitle(r)}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="preview">
            <h2 id="preview" className="mb-2 text-sm font-semibold text-muted">WhatsApp-এ এই বার্তা চলে যাবে</h2>
            <p className="ml-auto max-w-xs rounded-2xl rounded-br-sm bg-mint px-4 py-2.5 text-[15px] leading-relaxed text-teal-deep">{message}</p>
          </section>
        </div>
      </main>

      <SiteFooter />
      <WhatsAppBar href={whatsappLink(message)} label="WhatsApp-এ জিজ্ঞেস করুন" />
    </>
  );
}
