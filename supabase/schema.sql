-- =====================================================================
--  Website Mom — Supabase schema
--  Tempel seluruh isi file ini ke Supabase Dashboard → SQL Editor → Run.
--  Aman dijalankan ulang (idempotent).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Tipe kategori jadwal
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'schedule_category') then
    create type public.schedule_category as enum ('pribadi', 'keluarga', 'pekerjaan', 'penting');
  end if;
end
$$;

-- ---------------------------------------------------------------------
-- 2. Tabel schedules
-- ---------------------------------------------------------------------
create table if not exists public.schedules (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  date        date not null,
  start_time  time not null,
  end_time    time not null,
  category    public.schedule_category not null default 'pribadi',
  notes       text check (notes is null or char_length(notes) <= 2000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint schedules_time_range check (end_time > start_time)
);

create index if not exists schedules_user_date_idx
  on public.schedules (user_id, date, start_time);

-- ---------------------------------------------------------------------
-- 3. Tabel articles
-- ---------------------------------------------------------------------
create table if not exists public.articles (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  excerpt     text check (excerpt is null or char_length(excerpt) <= 400),
  content     text not null check (char_length(content) between 1 and 50000),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists articles_user_created_idx
  on public.articles (user_id, created_at desc);

-- ---------------------------------------------------------------------
-- 4. Trigger updated_at
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists schedules_set_updated_at on public.schedules;
create trigger schedules_set_updated_at
  before update on public.schedules
  for each row execute function public.set_updated_at();

drop trigger if exists articles_set_updated_at on public.articles;
create trigger articles_set_updated_at
  before update on public.articles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- 5. Hak akses Data API (hanya pengguna yang login)
-- ---------------------------------------------------------------------
revoke all on public.schedules from anon;
revoke all on public.articles  from anon;
grant select, insert, update, delete on public.schedules to authenticated;
grant select, insert, update, delete on public.articles  to authenticated;

-- ---------------------------------------------------------------------
-- 6. Row Level Security — setiap pengguna hanya melihat datanya sendiri
-- ---------------------------------------------------------------------
alter table public.schedules enable row level security;
alter table public.articles  enable row level security;

-- schedules
drop policy if exists "schedules_select_own" on public.schedules;
create policy "schedules_select_own" on public.schedules
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "schedules_insert_own" on public.schedules;
create policy "schedules_insert_own" on public.schedules
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "schedules_update_own" on public.schedules;
create policy "schedules_update_own" on public.schedules
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "schedules_delete_own" on public.schedules;
create policy "schedules_delete_own" on public.schedules
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- articles
drop policy if exists "articles_select_own" on public.articles;
create policy "articles_select_own" on public.articles
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "articles_insert_own" on public.articles;
create policy "articles_insert_own" on public.articles
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "articles_update_own" on public.articles;
create policy "articles_update_own" on public.articles
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "articles_delete_own" on public.articles;
create policy "articles_delete_own" on public.articles
  for delete to authenticated
  using ((select auth.uid()) = user_id);
