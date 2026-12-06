-- Islamia Library: SMS sending and automatic baki reminders (step 4).
-- Run after 0001_shop.sql, in Supabase: SQL Editor > New query > paste > Run.

-- How many automatic reminders a sale has had (at most 3, a week apart).
alter table sales add column if not exists reminders_sent integer not null default 0;

-- Bangla digits and dates for SMS text: 1450 -> ১৪৫০, 2026-12-14 -> ১৪ ডিসেম্বর
create or replace function bn_digits(t text) returns text language sql immutable as $$
  select translate(t, '0123456789', '০১২৩৪৫৬৭৮৯');
$$;

create or replace function bn_date(d date) returns text language sql immutable as $$
  select bn_digits(extract(day from d)::int::text) || ' ' ||
    (array['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'])[extract(month from d)::int];
$$;

-- Queues reminder SMS for baki that is past its date plus the chosen delay.
-- First reminder on due_date + remind_after_days, then every 7 days, 3 at most.
-- Messages stay within one Bangla SMS (70 characters).
create or replace function queue_due_reminders() returns integer
language plpgsql security definer set search_path = public as $$
declare
  v_count integer;
  v_today date := (now() at time zone 'Asia/Dhaka')::date;
begin
  with due as (
    select b.id, b.customer_phone, b.due, b.due_date
    from sale_balances b
    join sales s on s.id = b.id
    where b.due > 0
      and b.customer_phone is not null
      and b.due_date is not null
      and s.reminders_sent < 3
      and v_today >= b.due_date + s.remind_after_days
      and (s.last_reminded_at is null
           or (s.last_reminded_at at time zone 'Asia/Dhaka')::date <= v_today - 7)
  ), queued as (
    insert into sms_queue (phone, body, kind, sale_id)
    select d.customer_phone,
           'ইসলামিয়া লাইব্রেরি: আপনার ৳' || bn_digits(d.due::text) || ' বাকি, কথা ছিল ' || bn_date(d.due_date) || '।',
           'reminder', d.id
    from due d
    returning sale_id
  )
  update sales set reminders_sent = reminders_sent + 1, last_reminded_at = now()
  where id in (select sale_id from queued);
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke all on function queue_due_reminders() from public, anon, authenticated;

-- Keep "back in stock" texts within one SMS too.
create or replace function queue_back_in_stock() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.stock = 'out' and new.stock <> 'out' then
    insert into sms_queue (phone, body, kind)
    select a.phone, 'ইসলামিয়া লাইব্রেরি: "' || left(new.title, 30) || '" এসেছে।', 'reminder'
    from stock_alerts a where a.book_id = new.id and a.notified_at is null;
    update stock_alerts set notified_at = now() where book_id = new.id and notified_at is null;
  end if;
  return new;
end;
$$;

-- Lets the manager show how SMS sending is going.
create or replace view sms_status with (security_invoker = true) as
select
  count(*) filter (where status = 'pending') as pending,
  count(*) filter (where status = 'failed') as failed,
  count(*) filter (where status = 'sent' and sent_at > now() - interval '30 days') as sent_30d
from sms_queue;
