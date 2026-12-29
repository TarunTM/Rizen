-- How is Rizen doing? Paste this whole file into the SQL Editor of Supabase and press Run. It only
-- reads, so run it as often as you like. What the numbers mean: docs/analytics.md.

with
  today as (select (now() at time zone 'Asia/Kolkata')::date as day),
  people as (select id, created_at from auth.users),
  -- The last full week, from Monday to Sunday
  last_week as (select date_trunc('week', day)::date - 7 as monday from today),
  -- Everybody who trained in that week or in the three before it
  active as (
    select distinct w.user_id as id from public.workouts w, last_week
    where w.date between monday - 21 and monday + 6
  ),
  -- From one day with a workout to the next. No next day: still away.
  breaks as (
    select date as since, lead(date) over (partition by user_id order by date) as back
    from (select distinct user_id, date from public.workouts) as days
  ),
  numbers as (
    select 1 as nr, 'First workout within 24 hours of signing up' as what, null as target,
      count(*) as out_of,
      count(*) filter (where exists (
        select 1 from public.workouts w
        where w.user_id = p.id and w.ended_at < p.created_at + interval '24 hours'
      )) as yes
    from people p where p.created_at < now() - interval '24 hours'

    union all
    select 2, 'Still training in week 4 after signing up', '25%',
      count(*),
      count(*) filter (where exists (
        select 1 from public.workouts w
        where w.user_id = p.id and w.ended_at >= p.created_at + interval '28 days'
          and w.ended_at < p.created_at + interval '35 days'
      ))
    from people p where p.created_at < now() - interval '35 days'

    union all
    select 3, 'Reached their weekly goal last week', null,
      count(*),
      count(*) filter (where exists (
        select 1 from public.workouts w, last_week
        where w.user_id = a.id and w.date between monday and monday + 6
          and w.xp_parts @> '[{"for": "weekly goal"}]'
      ))
    from active a

    union all
    select 4, 'Came back after a week or more without a workout', null,
      count(*), count(back)
    from breaks, today where coalesce(back, day) - since > 7 and since > day - 90

    union all
    select 5, 'In a group with somebody else', null,
      count(*),
      count(*) filter (where exists (
        select 1 from public.group_members me
        join public.group_members other
          on other.group_id = me.group_id and other.user_id <> me.user_id
        where me.user_id = a.id
      ))
    from active a
  )
select what, yes, out_of, round(100.0 * yes / nullif(out_of, 0)) || '%' as share, target
from numbers order by nr;
