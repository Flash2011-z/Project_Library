import Link from "next/link";
import { StitchBand } from "@/components/StitchBand";

export default function NotFound() {
  return (
    <>
      <StitchBand />
      <main className="mx-auto flex max-w-md flex-1 flex-col items-center justify-center gap-4 px-5 py-20 text-center">
        <p className="font-display text-5xl text-red-ink">পাতাটি পাওয়া যায়নি</p>
        <p className="text-muted">হয়তো ঠিকানাটা ভুল লেখা হয়েছে।</p>
        <Link href="/" className="rounded-xl bg-teal px-5 py-3 font-bold text-cream">হোমে ফিরে যান</Link>
      </main>
    </>
  );
}
