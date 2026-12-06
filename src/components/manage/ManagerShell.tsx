"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { StitchBand } from "@/components/StitchBand";
import { shop } from "@/config/shop";
import { getStore } from "@/lib/manager/store";
import { BookIcon, HomeIcon, LedgerIcon, ReceiptIcon, WalletIcon } from "@/components/icons";
import { ErrorNote, Field, inputClass, PrimaryButton } from "./ui";

const tabs = [
  { href: "/manage/", label: "হোম", Icon: HomeIcon },
  { href: "/manage/sale/", label: "বিক্রি", Icon: ReceiptIcon },
  { href: "/manage/baki/", label: "বাকি", Icon: LedgerIcon },
  { href: "/manage/expenses/", label: "খরচ", Icon: WalletIcon },
  { href: "/manage/books/", label: "বই", Icon: BookIcon },
];

export function ManagerShell({ children }: { children: React.ReactNode }) {
  const store = getStore();
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const path = usePathname();

  useEffect(() => {
    store.isSignedIn().then(setSignedIn);
  }, [store]);

  if (signedIn === null) return <div className="min-h-dvh bg-paper" />;
  if (!signedIn) return <Login onDone={() => setSignedIn(true)} />;

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      {store.mode === "demo" && (
        <p className="bg-marigold px-4 py-1.5 text-center text-[13px] font-semibold text-ink">
          ডেমো: নমুনা তথ্য শুধু এই ফোনে থাকছে, কোনো SMS যাবে না
        </p>
      )}
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col gap-4 px-5 pt-4 pb-28">{children}</main>
      <nav aria-label="প্রধান মেনু" className="fixed inset-x-0 bottom-0 z-20 border-t-[1.5px] border-line bg-card pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto grid h-[68px] max-w-xl grid-cols-5">
          {tabs.map((t) => {
            const on = t.href === "/manage/" ? path === "/manage" || path === "/manage/" : path.startsWith(t.href.slice(0, -1));
            return (
              <Link key={t.href} href={t.href} aria-current={on ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 text-[13px] font-bold ${on ? "text-red-ink" : "text-muted"}`}>
                <span aria-hidden="true" className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${on ? "bg-blush" : ""}`}>
                  <t.Icon size={22} />
                </span>
                {t.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const store = getStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await store.signIn(email, password);
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <StitchBand />
      <form onSubmit={submit} className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 px-6 py-10">
        <div className="relative rounded-3xl bg-red p-6 text-cream">
          <div aria-hidden="true" className="pointer-events-none absolute inset-2 rounded-[18px] border-2 border-dashed border-[#ffd68c]/55" />
          <p className="relative text-sm font-semibold text-[#ffd68c]">{shop.name}</p>
          <h1 className="relative font-display text-4xl">দোকানের হিসাব</h1>
        </div>
        {store.mode === "demo" && (
          <p className="rounded-xl bg-sand px-4 py-3 text-sm text-marigold-deep">
            ডেমো চলছে: যেকোনো ইমেইল ও পাসওয়ার্ড দিয়ে ঢুকুন।
          </p>
        )}
        <Field label="ইমেইল">
          <input type="email" required autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </Field>
        <Field label="পাসওয়ার্ড">
          <input type="password" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} />
        </Field>
        <ErrorNote message={error} />
        <PrimaryButton type="submit" disabled={busy}>{busy ? "ঢুকছি…" : "ঢুকুন"}</PrimaryButton>
      </form>
    </div>
  );
}
