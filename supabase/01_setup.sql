-- =====================================================================
-- Portfolio backend setup (Supabase)  —  run once in SQL Editor
-- Before running: if your admin login email is NOT itzberlin18@gmail.com,
-- change it in the is_admin() function below.
-- =====================================================================

-- 1) Site content: ONE row that holds everything the site shows
--    (theme, profile, projects, skills, education, contacts, FAQs)
create table if not exists public.site_content (
  id int primary key default 1,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  constraint site_content_single_row check (id = 1)
);

-- 2) Contact-form inbox
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 200),
  subject text check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 1 and 5000),
  read boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3) Data API grants. RLS policies below further restrict each operation.
grant usage on schema public to anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;

-- 4) Who is admin? Only this verified login email can write.
create or replace function public.is_admin()
returns boolean
language sql stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'itzberlin18@gmail.com'
$$;

-- 5) Row Level Security
alter table public.site_content enable row level security;
alter table public.messages     enable row level security;

drop policy if exists "public read content"  on public.site_content;
drop policy if exists "admin insert content" on public.site_content;
drop policy if exists "admin update content" on public.site_content;
create policy "public read content"  on public.site_content for select using (true);
create policy "admin insert content" on public.site_content for insert to authenticated with check (public.is_admin());
create policy "admin update content" on public.site_content for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "anyone can send message" on public.messages;
drop policy if exists "admin read messages"     on public.messages;
drop policy if exists "admin update messages"   on public.messages;
drop policy if exists "admin delete messages"   on public.messages;
create policy "anyone can send message" on public.messages for insert to anon, authenticated with check (read = false);
create policy "admin read messages"     on public.messages for select to authenticated using (public.is_admin());
create policy "admin update messages"   on public.messages for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admin delete messages"   on public.messages for delete to authenticated using (public.is_admin());

-- 6) Image bucket: public read, admin-only upload, images only, max 5 MB
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('portfolio', 'portfolio', true, 5242880,
        array['image/jpeg','image/png','image/webp','image/svg+xml','image/gif'])
on conflict (id) do update
  set public = true,
      file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg','image/png','image/webp','image/svg+xml','image/gif'];

drop policy if exists "public read portfolio images"  on storage.objects;
drop policy if exists "admin insert portfolio images" on storage.objects;
drop policy if exists "admin update portfolio images" on storage.objects;
drop policy if exists "admin delete portfolio images" on storage.objects;
create policy "public read portfolio images"  on storage.objects for select using (bucket_id = 'portfolio');
create policy "admin insert portfolio images" on storage.objects for insert to authenticated with check (bucket_id = 'portfolio' and public.is_admin());
create policy "admin update portfolio images" on storage.objects for update to authenticated using (bucket_id = 'portfolio' and public.is_admin());
create policy "admin delete portfolio images" on storage.objects for delete to authenticated using (bucket_id = 'portfolio' and public.is_admin());
