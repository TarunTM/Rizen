-- The leaderboard with faces: the animal you picked, and how many workouts everybody did this
-- month and this year. Run this after the first file.

alter table public.profiles
  add column character text check (char_length(character) between 1 and 30);

-- On its own instead of in save_profile, so an app that doesn't know about it keeps working.
create function public.save_character(p_character text) returns void
language sql security definer set search_path = '' as $$
  update public.profiles set character = p_character, updated_at = now() where id = auth.uid();
$$;
revoke execute on function public.save_character(text) from public, anon, authenticated;
grant execute on function public.save_character(text) to authenticated;

-- As in the first file, with `character`, `doneMonth` and `doneYear` for every member.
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
          'done', (select count(*) from public.checkins c
            where c.user_id = p.id and c.date between monday and monday + 6),
          'doneMonth', (select count(*) from public.checkins c
            where c.user_id = p.id
              and c.date >= month_start and c.date < month_start + interval '1 month'),
          'doneYear', (select count(*) from public.checkins c
            where c.user_id = p.id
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
