import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { StitchBand } from "@/components/StitchBand";
import { ListView } from "./ListView";

export const metadata: Metadata = { title: "আমার তালিকা", robots: { index: false } };

export default function ListPage() {
  return (
    <>
      <StitchBand thin />
      <SiteHeader backHref="/books/" title="আমার তালিকা" />
      <main className="mx-auto w-full max-w-xl px-5 pt-1 pb-10">
        <ListView />
      </main>
    </>
  );
}
