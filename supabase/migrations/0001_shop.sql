-- Islamia Library: shop manager database.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Money is stored in whole taka (integers).

-- ───────────── Staff: who may use the manager ─────────────
-- After creating your father's login (Authentication > Users > Add user),
-- run:  insert into staff (user_id, name) values ('<that user id>', 'আব্বা');
create table staff (
  user_id uuid primary key references auth.users on delete cascade,
  name text not null
);

create or replace function is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from staff where user_id = auth.uid());
$$;

-- ───────────── Books shown on the public site ─────────────
create table books (
  id text primary key,                       -- used in the URL, e.g. 'gonit-8'
  title text not null,
  level text not null,                       -- section id from src/lib/catalog.ts (primary, ssc, madrasa, test, stationery, ...)
  class_label text not null default '',
  subject text not null default '',
  grp text,                                  -- বিজ্ঞান / মানবিক / ব্যবসায় শিক্ষা
  publisher text not null default '',
  edition text not null default '',
  price integer check (price >= 0),          -- null = "message for price"
  stock text not null default 'in' check (stock in ('in','low','out')),
  color text not null default 'teal' check (color in ('teal','red','marigold','plum','ink')),
  is_new boolean not null default false,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

-- ───────────── Customers, sales and baki ─────────────
create table customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text unique,                         -- 01XXXXXXXXX
  created_at timestamptz not null default now()
);

create table sales (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers on delete set null,
  sold_at timestamptz not null default now(),
  total integer not null check (total >= 0),
  paid_now integer not null default 0 check (paid_now >= 0),
  due_date date,                             -- promised payment date when on baki
  remind_after_days integer not null default 0 check (remind_after_days >= 0),
  last_reminded_at timestamptz,
  note text,
  check (paid_now <= total)
);

create table sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references sales on delete cascade,
  book_id text references books on delete set null,
  name text not null,
  qty integer not null default 1 check (qty > 0),
  unit_price integer not null check (unit_price >= 0)
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references sales on delete cascade,
  amount integer not null check (amount > 0),
  paid_at timestamptz not null default now()
);

-- What is still owed on each sale.
create view sale_balances with (security_invoker = true) as
select
  s.*,
  c.name as customer_name,
  c.phone as customer_phone,
  s.total - s.paid_now - coalesce((select sum(p.amount) from payments p where p.sale_id = s.id), 0) as due
from sales s
left join customers c on c.id = s.customer_id;

-- ───────────── Expenses ─────────────
create table expenses (
  id uuid primary key default gen_random_uuid(),
  spent_on date not null default current_date,
  category text not null,                    -- ভাড়া, বিদ্যুৎ, বেতন, বই কেনা, অন্যান্য
  amount integer not null check (amount > 0),
  note text
);

-- ───────────── SMS queue (sent in step 4) ─────────────
create table sms_queue (
  id uuid primary key default gen_random_uuid(),
  phone text not null,
  body text not null,
  kind text not null check (kind in ('receipt','reminder')),
  sale_id uuid references sales on delete set null,
  status text not null default 'pending' check (status in ('pending','sent','failed')),
  error text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

-- ───────────── Security ─────────────
alter table staff enable row level security;
alter table books enable row level security;
alter table customers enable row level security;
alter table sales enable row level security;
alter table sale_items enable row level security;
alter table payments enable row level security;
alter table expenses enable row level security;
alter table sms_queue enable row level security;

create policy "staff read self" on staff for select using (user_id = auth.uid());

create policy "public reads published books" on books for select using (published or is_staff());
create policy "staff writes books" on books for all using (is_staff()) with check (is_staff());

create policy "staff only" on customers for all using (is_staff()) with check (is_staff());
create policy "staff only" on sales for all using (is_staff()) with check (is_staff());
create policy "staff only" on sale_items for all using (is_staff()) with check (is_staff());
create policy "staff only" on payments for all using (is_staff()) with check (is_staff());
create policy "staff only" on expenses for all using (is_staff()) with check (is_staff());
create policy "staff only" on sms_queue for all using (is_staff()) with check (is_staff());

create index on sales (sold_at);
create index on sales (due_date);
create index on payments (sale_id);
create index on expenses (spent_on);
create index on sms_queue (status);

-- ───────────── Record a sale in one step ─────────────
-- items: [{"book_id": "gonit-8" | null, "name": "গণিত ৮ম", "qty": 1, "unit_price": 120}, ...]
create or replace function record_sale(
  p_customer_name text,
  p_customer_phone text,
  p_items jsonb,
  p_paid_now integer,
  p_due_date date,
  p_remind_after_days integer,
  p_sms_body text
) returns uuid
language plpgsql security invoker set search_path = public as $$
declare
  v_customer uuid;
  v_sale uuid;
  v_total integer;
begin
  if not is_staff() then raise exception 'not allowed'; end if;

  select coalesce(sum((i->>'qty')::int * (i->>'unit_price')::int), 0) into v_total
  from jsonb_array_elements(p_items) i;

  if nullif(trim(p_customer_phone), '') is not null then
    insert into customers (name, phone) values (coalesce(nullif(trim(p_customer_name), ''), 'ক্রেতা'), trim(p_customer_phone))
    on conflict (phone) do update set name = coalesce(nullif(trim(excluded.name), ''), customers.name)
    returning id into v_customer;
  elsif nullif(trim(p_customer_name), '') is not null then
    insert into customers (name) values (trim(p_customer_name)) returning id into v_customer;
  end if;

  insert into sales (customer_id, total, paid_now, due_date, remind_after_days)
  values (v_customer, v_total, least(p_paid_now, v_total), p_due_date, coalesce(p_remind_after_days, 0))
  returning id into v_sale;

  insert into sale_items (sale_id, book_id, name, qty, unit_price)
  select v_sale, nullif(i->>'book_id', ''), i->>'name', (i->>'qty')::int, (i->>'unit_price')::int
  from jsonb_array_elements(p_items) i;

  if nullif(trim(p_customer_phone), '') is not null and nullif(p_sms_body, '') is not null then
    insert into sms_queue (phone, body, kind, sale_id) values (trim(p_customer_phone), p_sms_body, 'receipt', v_sale);
  end if;

  return v_sale;
end;
$$;

-- ───────────── "Tell me when it's back" ─────────────
-- Customers leave a phone number on an out-of-stock book. When the shop marks
-- the book in stock again, a reminder SMS is queued for each of them.
create table stock_alerts (
  id uuid primary key default gen_random_uuid(),
  book_id text not null references books on delete cascade,
  phone text not null check (phone ~ '^01[3-9][0-9]{8}$'),
  created_at timestamptz not null default now(),
  notified_at timestamptz,
  unique (book_id, phone)
);
alter table stock_alerts enable row level security;
-- Anyone may leave their number; only staff can read the list.
create policy "anyone can ask" on stock_alerts for insert to anon, authenticated with check (notified_at is null);
create policy "staff reads" on stock_alerts for select using (is_staff());
create policy "staff updates" on stock_alerts for update using (is_staff());

create or replace function queue_back_in_stock() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if old.stock = 'out' and new.stock <> 'out' then
    insert into sms_queue (phone, body, kind)
    select a.phone, 'ইসলামিয়া লাইব্রেরি: "' || new.title || '" এসেছে। দরকার হলে আজই নিয়ে যান।', 'reminder'
    from stock_alerts a where a.book_id = new.id and a.notified_at is null;
    update stock_alerts set notified_at = now() where book_id = new.id and notified_at is null;
  end if;
  return new;
end;
$$;

create trigger books_back_in_stock after update of stock on books
for each row execute function queue_back_in_stock();
