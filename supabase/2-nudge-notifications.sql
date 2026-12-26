-- Sends a notification when somebody nudges you. Run this after the first file.
-- The server asks Expo to deliver it, so it only arrives once the app can get a push token: see
-- docs/supabase-setup.md.

create extension if not exists pg_net;

create function public.send_nudge() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  sender text;
  messages jsonb;
begin
  select name into sender from public.profiles where id = new.from_user;
  select jsonb_agg(jsonb_build_object(
    'to', token,
    'title', sender || ' is thinking of you',
    'body', 'Let''s get back in. Even a short workout counts.',
    'channelId', 'nudges'
  )) into messages from public.push_tokens where user_id = new.to_user;

  if messages is not null then
    perform net.http_post(
      url := 'https://exp.host/--/api/v2/push/send',
      headers := '{"Content-Type": "application/json"}'::jsonb,
      body := messages
    );
  end if;
  return null;
end $$;
create trigger send_nudge after insert on public.nudges
  for each row execute function public.send_nudge();

revoke execute on function public.send_nudge() from public, anon, authenticated;
