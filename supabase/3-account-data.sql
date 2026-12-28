-- Everything else you have in Rizen, so it is there again when you log in on another phone: your
-- profile and settings, plans, daily weight and steps, and badges. Run this after the first file.
--
-- Yours alone, like workouts. Your group sees none of it.

create table public.account_data (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  part text not null check (part in ('profile', 'plans', 'days', 'badges')),
  -- Written and read by the app only: see src/lib/accountData.ts
  data jsonb not null check (pg_column_size(data) < 1000000),
  updated_at timestamptz not null default now(),
  primary key (user_id, part)
);

alter table public.account_data enable row level security;
revoke all on public.account_data from anon, authenticated;
grant select, insert, update on public.account_data to authenticated;

create policy "Read your own data" on public.account_data
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Add your own data" on public.account_data
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Change your own data" on public.account_data
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Which day of your plan it was. That is how the app knows which day comes next.
alter table public.workouts add column plan_day_id text check (char_length(plan_day_id) <= 100);

-- The phone asks for what is new since last time, so every change needs the time of the server.
create function public.note_time() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
create trigger note_time before insert or update on public.account_data
  for each row execute function public.note_time();
create trigger note_time before insert or update on public.workouts
  for each row execute function public.note_time();
revoke execute on function public.note_time() from public, anon, authenticated;

create index on public.workouts (user_id, updated_at);
