import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { StitchBand } from "@/components/StitchBand";
import { WhatsAppBar } from "@/components/WhatsAppBar";
import { whatsappLink } from "@/config/shop";
import { getBooks } from "@/lib/catalog";
import { CatalogFromUrl, CatalogView } from "./CatalogView";

export const metadata: Metadata = { title: "পাঠ্যবই খুঁজুন" };

export default async function BooksPage() {
  const books = await getBooks();
  return (
    <>
      <StitchBand thin />
      <SiteHeader backHref="/" title="পাঠ্যবই খুঁজুন" />
      <main className="mx-auto w-full max-w-5xl px-5 pt-2">
        <Suspense fallback={<CatalogView books={books} initialLevel="all" />}>
          <CatalogFromUrl books={books} />
        </Suspense>
      </main>
      <SiteFooter />
      <WhatsAppBar href={whatsappLink("আসসালামু আলাইকুম। একটা বই খুঁজছি:")} label="বই না পেলে জিজ্ঞেস করুন" />
    </>
  );
}
