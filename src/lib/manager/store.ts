import { DemoStore } from "./demo-store";
import { SupabaseStore } from "./supabase-store";
import type { ShopStore } from "./types";

let store: ShopStore | null = null;

/**
 * Live mode when the Supabase keys are set (see .env.example), demo mode otherwise.
 * The anon key is safe to ship to the browser: the database's row-level security
 * only lets signed-in staff read or change shop records.
 */
export function getStore(): ShopStore {
  if (!store) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    store = url && key ? new SupabaseStore(url, key) : new DemoStore();
  }
  return store;
}
