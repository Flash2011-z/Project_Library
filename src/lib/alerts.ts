import { normalizePhone } from "@/lib/manager/baki";

/**
 * Saves a "tell me when it's back" request. Returns false when Supabase isn't
 * connected yet, so the caller can fall back to a WhatsApp message.
 */
export async function requestStockAlert(bookId: string, phoneInput: string): Promise<boolean> {
  const phone = normalizePhone(phoneInput);
  if (!phone) throw new Error("সঠিক মোবাইল নম্বর লিখুন (১১ সংখ্যা)।");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  const res = await fetch(`${url}/rest/v1/stock_alerts`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ book_id: bookId, phone }),
  });
  if (!res.ok && res.status !== 409) throw new Error("এখন সেভ করা গেল না। একটু পরে চেষ্টা করুন।");
  return true;
}
