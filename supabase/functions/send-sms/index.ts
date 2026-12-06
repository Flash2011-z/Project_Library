// Supabase Edge Function: sends pending SMS from sms_queue through Alpha SMS (sms.net.bd).
//
// Called every 5 minutes by pg_cron (with the x-cron-secret header) and right after
// the shop manager records a sale or a reminder (with the signed-in user's token).
//
// Secrets (Dashboard > Edge Functions > Secrets, or `supabase secrets set`):
//   SMS_API_KEY   API key from the Alpha SMS panel. Without it nothing is sent.
//   CRON_SECRET   Any long random string; the same value goes in the cron job.
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.

import { createClient } from "npm:@supabase/supabase-js@2";

const API = "https://api.sms.net.bd/sendsms";
const BATCH = 50;

type Row = { id: string; phone: string; body: string };

Deno.serve(async (req) => {
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

  if (!(await allowed(req, db))) return json({ error: "not allowed" }, 401);

  const apiKey = Deno.env.get("SMS_API_KEY");
  if (!apiKey) return json({ sent: 0, note: "SMS_API_KEY is not set; messages stay pending" });

  const { data: rows, error } = await db
    .from("sms_queue")
    .select("id, phone, body")
    .eq("status", "pending")
    .order("created_at")
    .limit(BATCH);
  if (error) return json({ error: error.message }, 500);

  let sent = 0;
  let failed = 0;
  for (const row of (rows ?? []) as Row[]) {
    const result = await send(apiKey, row);
    if (result.ok) {
      sent++;
      await db.from("sms_queue").update({ status: "sent", sent_at: new Date().toISOString(), error: null }).eq("id", row.id);
    } else {
      failed++;
      await db.from("sms_queue").update({ status: "failed", error: result.error }).eq("id", row.id);
      if (result.stop) break; // e.g. no balance: stop trying the rest
    }
  }
  return json({ sent, failed });
});

/** Cron (shared secret) or a signed-in staff member may trigger sending. */
async function allowed(req: Request, db: ReturnType<typeof createClient>): Promise<boolean> {
  const secret = Deno.env.get("CRON_SECRET");
  if (secret && req.headers.get("x-cron-secret") === secret) return true;
  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return false;
  const { data } = await db.auth.getUser(token);
  if (!data.user) return false;
  const { data: staff } = await db.from("staff").select("user_id").eq("user_id", data.user.id).maybeSingle();
  return !!staff;
}

async function send(apiKey: string, row: Row): Promise<{ ok: true } | { ok: false; error: string; stop: boolean }> {
  try {
    const res = await fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ api_key: apiKey, msg: row.body, to: "88" + row.phone }),
    });
    const out = await res.json().catch(() => ({}));
    if (out.error === 0) return { ok: true };
    // 405 bad key, 410 account expired, 417 no balance: no point sending the rest.
    const stop = [405, 410, 411, 417].includes(Number(out.error));
    return { ok: false, error: `${out.error ?? res.status}: ${out.msg ?? "unknown error"}`, stop };
  } catch (e) {
    return { ok: false, error: String(e), stop: true };
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}
