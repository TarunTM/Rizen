-- The leaderboard counts the same as the app: one workout a day, from 10 minutes and 3 ticked sets.
-- A shorter one still shows up under "today": you did train. Run this after file 4.
-- It only adds a column and replaces two functions. No workout is changed or removed.

alter table public.checkins add column counts boolean not null default true;

-- As in the first file, with `counts`.
create or replace function public.make_checkin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.checkins (user_id, workout_id, name, date, minutes, ended_at, counts)
  values (
    new.user_id, new.id, new.name, new.date,
    round(extract(epoch from new.ended_at - new.started_at) / 60), new.ended_at,
    new.ended_at - new.started_at >= interval '10 minutes' and jsonb_array_length(new.sets) >= 3
  )
  on conflict (user_id, workout_id) do update
    set name = excluded.name, date = excluded.date, minutes = excluded.minutes,
        ended_at = excluded.ended_at, counts = excluded.counts;
  return null;
end $$;

-- The check-ins that are there already
update public.checkins c
  set counts = w.ended_at - w.started_at >= interval '10 minutes' and jsonb_array_length(w.sets) >= 3
  from public.workouts w
  where w.user_id = c.user_id and w.id = c.workout_id;

-- As in file 4, but `done`, `doneMonth` and `doneYear` are days with a workout that counts.
create or replace function public.get_groups(p_today date) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  monday date := date_trunc('week', public.check_day(p_today))::date;
  month_start date := date_trunc('month', p_today)::date;
  year_start date := date_trunc('year', p_today)::date;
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
          'character', p.character,
          'goal', p.weekly_goal,
          'done', (select count(distinct c.date) from public.checkins c
            where c.user_id = p.id and c.counts and c.date between monday and monday + 6),
          'doneMonth', (select count(distinct c.date) from public.checkins c
            where c.user_id = p.id and c.counts
              and c.date >= month_start and c.date < month_start + interval '1 month'),
          'doneYear', (select count(distinct c.date) from public.checkins c
            where c.user_id = p.id and c.counts
              and c.date >= year_start and c.date < year_start + interval '1 year'),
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
