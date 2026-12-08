-- Run once in Supabase SQL Editor if the setup SQL was already run and the
-- app shows "permission denied for table site_content".
-- These table grants allow the Data API roles to reach the tables; the
-- existing row-level security policies still control which rows/actions work.
grant usage on schema public to anon, authenticated;
grant select on public.site_content to anon, authenticated;
grant insert, update on public.site_content to authenticated;
grant insert on public.messages to anon, authenticated;
grant select, update, delete on public.messages to authenticated;
