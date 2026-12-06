import { stockInfo, type Stock } from "@/lib/catalog";

export function StockPill({ stock }: { stock: Stock }) {
  const s = stockInfo[stock];
  return (
    <span className={`inline-block self-start rounded-full px-2.5 py-0.5 text-xs font-bold ${s.className}`}>
      {s.label}
    </span>
  );
}
