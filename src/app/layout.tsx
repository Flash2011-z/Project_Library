import type { Metadata, Viewport } from "next";
import { Galada, Hind_Siliguri } from "next/font/google";
import { shop } from "@/config/shop";
import "./globals.css";

const hind = Hind_Siliguri({
  variable: "--font-hind",
  weight: ["400", "500", "600", "700"],
  subsets: ["bengali", "latin"],
  display: "swap",
});

const galada = Galada({
  variable: "--font-galada",
  weight: "400",
  subsets: ["bengali", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: `${shop.name} | ${shop.nameEn}`, template: `%s | ${shop.name}` },
  description: `${shop.area}-এর বইয়ের দোকান। স্কুল-মাদ্রাসার সব শ্রেণির গাইড, টেস্ট পেপার, HSC বাংলা-ইংরেজি বই, অনার্স-ডিগ্রির বই, কুরআন শরীফ আর খাতা-কলম।`,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#a3241b" },
    { media: "(prefers-color-scheme: dark)", color: "#16100c" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${hind.variable} ${galada.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
