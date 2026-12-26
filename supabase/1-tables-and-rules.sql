-- Rizen's server. Paste this whole file into the SQL Editor of a new Supabase project and run it.
--
-- Two kinds of data:
--   * Yours alone: profiles and workouts. Row Level Security shows each person only their own rows.
--   * Shared with your group: name, weekly goal and check-ins. No app can read those tables. The
--     functions below hand out exactly what a group may see: never weights, reps, ratings or notes.

-- ───────────────────────── Yours alone ─────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 30),
  -- Workouts per week
  weekly_goal integer not null default 3 check (weekly_goal between 1 and 7),
  updated_at timestamptz not null default now()
);

-- A copy of your finished workouts. The phone stays the source of truth.
create table public.workouts (
  user_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  -- Made on the phone
  id text not null check (char_length(id) <= 64),
  name text not null check (char_length(name) between 1 and 100),
  -- Your own calendar day at the start
  date date not null,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  volume real not null default 0,
  xp integer not null default 0,
  xp_parts jsonb,
  is_comeback boolean not null default false,
  rating integer,
  notes text check (char_length(notes) <= 5000),
  -- All sets in one piece, so a workout is never saved halfway.
  sets jsonb not null default '[]' check (pg_column_size(sets) < 200000),
  updated_at timestamptz not null default now(),
  primary key (user_id, id),
  check (ended_at >= started_at)
);

-- ───────────────────────── Groups ─────────────────────────

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 30),
  icon text not null check (char_length(icon) between 1 and 30),
  code text not null unique,
  -- Checked at the very end: when an owner deletes their account, pass_on_group comes first.
  owner_id uuid not null references public.profiles (id) deferrable initially deferred,
  created_at timestamptz not null default now()
);
create index on public.groups (owner_id);

create table public.group_members (
  user_id uuid not null references public.profiles (id) on delete cascade,
  group_id uuid not null references public.groups (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (user_id, group_id)
);
create index on public.group_members (group_id);

-- What your group sees of a workout
create table public.checkins (
  user_id uuid not null,
  workout_id text not null,
  name text not null,
  date date not null,
  minutes integer not null,
  ended_at timestamptz not null,
  primary key (user_id, workout_id),
  foreign key (user_id, workout_id) references public.workouts (user_id, id) on delete cascade
);
create index on public.checkins (user_id, date);

-- The key allows one nudge a day for each person, no matter how many friends and groups they have.
create table public.nudges (
  to_user uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  from_user uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (to_user, day)
);
create index on public.nudges (from_user);

create table public.join_attempts (
  user_id uuid not null references public.profiles (id) on delete cascade,
  at timestamptz not null default now()
);
create index on public.join_attempts (user_id, at);

-- Where to send a notification
create table public.push_tokens (
  token text primary key check (char_length(token) <= 200),
  user_id uuid not null references public.profiles (id) on delete cascade
);
create index on public.push_tokens (user_id);

-- ───────────────────────── Row Level Security ─────────────────────────

alter table public.profiles enable row level security;
alter table public.workouts enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.checkins enable row level security;
alter table public.nudges enable row level security;
alter table public.join_attempts enable row level security;
alter table public.push_tokens enable row level security;

-- Supabase opens every new table to the app. Close them all, then open what the app needs.
revoke all on public.profiles, public.workouts, public.groups, public.group_members,
  public.checkins, public.nudges, public.join_attempts, public.push_tokens
  from anon, authenticated;

grant select on public.profiles to authenticated;
create policy "Read your own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

grant select, insert, update on public.workouts to authenticated;
create policy "Read your own workouts" on public.workouts
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Add your own workouts" on public.workouts
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Change your own workouts" on public.workouts
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- ───────────────────────── What happens by itself ─────────────────────────

-- Every finished workout becomes a check-in.
create function public.make_checkin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.checkins (user_id, workout_id, name, date, minutes, ended_at)
  values (
    new.user_id, new.id, new.name, new.date,
    round(extract(epoch from new.ended_at - new.started_at) / 60), new.ended_at
  )
  on conflict (user_id, workout_id) do update
    set name = excluded.name, date = excluded.date, minutes = excluded.minutes,
        ended_at = excluded.ended_at;
  return null;
end $$;
create trigger make_checkin after insert or update on public.workouts
  for each row execute function public.make_checkin();

-- If the owner goes, the group goes to whoever is in it the longest. The last one out ends it.
create function public.pass_on_group() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  next_owner uuid;
begin
  select m.user_id into next_owner from public.group_members m
    where m.group_id = old.group_id order by m.joined_at, m.user_id limit 1;
  if next_owner is null then
    delete from public.groups where id = old.group_id;
  else
    update public.groups set owner_id = next_owner
      where id = old.group_id and owner_id = old.user_id;
  end if;
  return null;
end $$;
create trigger pass_on_group after delete on public.group_members
  for each row execute function public.pass_on_group();

-- ───────────────────────── Helpers, not for the app ─────────────────────────

-- Six letters and numbers. Without 0, O, 1, I and L: people read them wrong.
create function public.new_code() returns text
language plpgsql volatile set search_path = '' as $$
declare
  letters constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  bytes bytea;
  made text;
begin
  loop
    bytes := uuid_send(gen_random_uuid());
    made := '';
    for i in 0..5 loop
      made := made || substr(letters, get_byte(bytes, i) % 31 + 1, 1);
    end loop;
    exit when not exists (select 1 from public.groups g where g.code = made);
  end loop;
  return made;
end $$;

-- The phone knows which day it is for you. Somewhere on earth it is a day earlier or later, more
-- than that is made up.
create function public.check_day(day date) returns date
language plpgsql stable set search_path = '' as $$
begin
  if day is null or abs(day - (now() at time zone 'utc')::date) > 1 then
    raise exception 'wrong_day';
  end if;
  return day;
end $$;

-- Ten groups are plenty, and it keeps the Groups page fast. Your profile is locked until we are
-- done, so two taps at once can't slip through together.
create function public.has_room() returns boolean
language plpgsql volatile set search_path = '' as $$
begin
  perform 1 from public.profiles where id = auth.uid() for update;
  return (select count(*) from public.group_members where user_id = auth.uid()) < 10;
end $$;

-- ───────────────────────── What the app can call ─────────────────────────

create function public.save_profile(p_name text, p_weekly_goal integer) returns void
language sql security definer set search_path = '' as $$
  insert into public.profiles (id, name, weekly_goal)
  values (auth.uid(), trim(p_name), p_weekly_goal)
  on conflict (id) do update
    set name = excluded.name, weekly_goal = excluded.weekly_goal, updated_at = now();
$$;

-- Gives back the id of the new group.
create function public.create_group(p_name text, p_icon text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  new_id uuid;
begin
  if not public.has_room() then
    raise exception 'too_many_groups';
  end if;
  insert into public.groups (name, icon, code, owner_id)
    values (trim(p_name), p_icon, public.new_code(), auth.uid()) returning id into new_id;
  insert into public.group_members (user_id, group_id) values (auth.uid(), new_id);
  return new_id;
end $$;

-- Says what went wrong instead of raising it: an error would also undo the count of attempts.
create function public.join_group(p_code text) returns text
language plpgsql security definer set search_path = '' as $$
declare
  found_id uuid;
begin
  -- So nobody can guess codes until one fits
  delete from public.join_attempts where user_id = auth.uid() and at < now() - interval '1 hour';
  if (select count(*) from public.join_attempts where user_id = auth.uid()) >= 10 then
    return 'too_many_attempts';
  end if;
  insert into public.join_attempts (user_id) values (auth.uid());

  -- Locked, so the last member can't end the group at this very moment.
  select id into found_id from public.groups where code = upper(trim(p_code)) for update;
  if found_id is null then
    return 'wrong_code';
  end if;
  if exists (
    select 1 from public.group_members where user_id = auth.uid() and group_id = found_id
  ) then
    return 'joined';
  end if;
  if not public.has_room() then
    return 'too_many_groups';
  end if;
  insert into public.group_members (user_id, group_id) values (auth.uid(), found_id)
    on conflict do nothing;
  return 'joined';
end $$;

create function public.leave_group(p_group uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.group_members where user_id = auth.uid() and group_id = p_group;
$$;

create function public.remove_member(p_group uuid, p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  delete from public.group_members m using public.groups g
    where m.group_id = p_group and m.user_id = p_user and p_user <> auth.uid()
      and g.id = m.group_id and g.owner_id = auth.uid();
  if not found then
    raise exception 'not_allowed';
  end if;
  -- Or they would come straight back with the old code.
  update public.groups set code = public.new_code() where id = p_group;
end $$;

create function public.reset_code(p_group uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.groups set code = public.new_code()
    where id = p_group and owner_id = auth.uid();
  if not found then
    raise exception 'not_allowed';
  end if;
end $$;

create function public.nudge(p_user uuid, p_today date) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform public.check_day(p_today);
  if p_user = auth.uid() or not exists (
    select 1 from public.group_members me
    join public.group_members them on them.group_id = me.group_id
    where me.user_id = auth.uid() and them.user_id = p_user
  ) then
    raise exception 'not_allowed';
  end if;
  if exists (select 1 from public.checkins where user_id = p_user and date = p_today) then
    raise exception 'already_trained';
  end if;
  insert into public.nudges (to_user, day, from_user) values (p_user, p_today, auth.uid())
    on conflict do nothing;
  if not found then
    raise exception 'already_nudged';
  end if;
end $$;

-- Everything the Groups pages show, in one go: a list of your groups, the one you joined first on top.
create function public.get_groups(p_today date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  monday date := date_trunc('week', public.check_day(p_today))::date;
begin
  return (
    select coalesce(jsonb_agg(jsonb_build_object(
      'id', g.id,
      'name', g.name,
      'icon', g.icon,
      'code', g.code,
      'ownerId', g.owner_id,
      'youId', auth.uid(),
      'members', (
        select jsonb_agg(jsonb_build_object(
          'id', p.id,
          'name', p.name,
          'goal', p.weekly_goal,
          'done', (select count(*) from public.checkins c
            where c.user_id = p.id and c.date between monday and monday + 6),
          'trainedToday', exists (select 1 from public.checkins c
            where c.user_id = p.id and c.date = p_today),
          'nudgedToday', exists (select 1 from public.nudges n
            where n.to_user = p.id and n.day = p_today)
        ) order by m.joined_at, p.id)
        from public.group_members m join public.profiles p on p.id = m.user_id
        where m.group_id = g.id
      ),
      'checkins', (
        select coalesce(jsonb_agg(jsonb_build_object(
          'id', c.workout_id, 'userId', c.user_id, 'workout', c.name,
          'date', c.date, 'minutes', c.minutes
        ) order by c.ended_at desc), '[]')
        from (
          select k.* from public.checkins k
          join public.group_members m on m.user_id = k.user_id
          where m.group_id = g.id and k.date between monday and monday + 6
          order by k.ended_at desc limit 100
        ) c
      ),
      -- Only in the groups you share with them: another group may not know them.
      'nudgedBy', (
        select p.name from public.nudges n
        join public.profiles p on p.id = n.from_user
        join public.group_members m on m.user_id = n.from_user and m.group_id = g.id
        where n.to_user = auth.uid() and n.day = p_today
      )
    ) order by mine.joined_at, g.id), '[]')
    from public.group_members mine join public.groups g on g.id = mine.group_id
    where mine.user_id = auth.uid()
  );
end $$;

create function public.save_push_token(p_token text) returns void
language sql security definer set search_path = '' as $$
  insert into public.push_tokens (token, user_id) values (p_token, auth.uid())
  -- Somebody else signed in on this phone.
  on conflict (token) do update set user_id = excluded.user_id;
$$;

create function public.remove_push_token(p_token text) returns void
language sql security definer set search_path = '' as $$
  delete from public.push_tokens where token = p_token and user_id = auth.uid();
$$;

-- Your account and everything in it. What is on your phone stays there.
create function public.delete_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;

-- Supabase also opens every new function to everybody, signed in or not.
revoke execute on function
  public.make_checkin(),
  public.pass_on_group(),
  public.new_code(),
  public.check_day(date),
  public.has_room(),
  public.save_profile(text, integer),
  public.create_group(text, text),
  public.join_group(text),
  public.leave_group(uuid),
  public.remove_member(uuid, uuid),
  public.reset_code(uuid),
  public.nudge(uuid, date),
  public.get_groups(date),
  public.save_push_token(text),
  public.remove_push_token(text),
  public.delete_account()
  from public, anon, authenticated;
grant execute on function
  public.save_profile(text, integer),
  public.create_group(text, text),
  public.join_group(text),
  public.leave_group(uuid),
  public.remove_member(uuid, uuid),
  public.reset_code(uuid),
  public.nudge(uuid, date),
  public.get_groups(date),
  public.save_push_token(text),
  public.remove_push_token(text),
  public.delete_account()
  to authenticated;
