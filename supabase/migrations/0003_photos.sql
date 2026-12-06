-- Islamia Library: product photos.
-- Run after 0002_sms.sql in Supabase: SQL Editor > New query > paste > Run.

alter table books add column if not exists image_url text;

-- Public bucket: anyone can view photos; only staff can add, change or remove them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('book-photos', 'book-photos', true, 2097152, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

drop policy if exists "staff uploads book photos" on storage.objects;
drop policy if exists "staff updates book photos" on storage.objects;
drop policy if exists "staff deletes book photos" on storage.objects;

create policy "staff uploads book photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'book-photos' and public.is_staff());
create policy "staff updates book photos" on storage.objects for update to authenticated
  using (bucket_id = 'book-photos' and public.is_staff());
create policy "staff deletes book photos" on storage.objects for delete to authenticated
  using (bucket_id = 'book-photos' and public.is_staff());
