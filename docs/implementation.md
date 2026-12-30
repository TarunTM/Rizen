# implementation.md — Rizen v1

Build in order. Tick each box when done. One phase at a time.
Estimates are part-time with Claude Code. Total is about 9–11 weeks.

## Phase 1 — Foundation (~1 week)
- [x] Create Expo app (TypeScript template) with Expo Router
- [x] Theme: `src/theme/colors.ts`, `typography.ts`, `spacing.ts` from `docs/design-system.md`
- [x] Load Inter fonts; dark background everywhere
- [x] Bottom tabs: Home · Plans · Record (centre) · Groups · Profile, with placeholder screens
- [x] Shared components: Button (primary / secondary), Card, Chip, ProgressRing, XPBar
- [x] SQLite + Drizzle setup with the schema from `src/db/schema.ts` (see data model below)
- [x] Jest set up for `src/lib/`
- [ ] Runs on the Nothing Phone 2a ✅

## Phase 2 — Plans (~1–1.5 weeks)
- [x] Seed the exercise library (~200, open-source dataset) into SQLite
- [x] Exercise list: search + filter by muscle
- [x] 4 starter plans seeded
- [x] Plans tab: current plan card ("Day 4 of 6"), created by you, starter (saved plans come with "Save plan" in v1.1)
- [x] Plan builder: Basics (name, goal, days/week, rest days) → Add exercises → Sets & reps → Save
- [x] Edit, duplicate, delete, set as current

## Phase 3 — Live logger + summary (~2 weeks) ⭐ core
- [x] Record: a sheet with today's session preloaded, Start / Start empty workout
- [x] Active session store (Zustand), persisted to SQLite on every change
- [x] Set rows: previous, weight, reps, ✓; prefilled from last time
- [x] Steppers + numeric keypad
- [x] Rest timer that auto-starts on tick, +30s / skip, background notification
- [x] Add / remove set, add / swap / reorder exercise
- [x] Resume the session after the app is killed
- [x] Finish flow (unticked-set confirm, discard)
- [x] One-screen summary: duration, sets, volume, PRs
- [x] `pr.ts` + tests

## Phase 4 — Home, streak, weekly goal, Comeback (~1–1.5 weeks)
- [x] `streak.ts` + tests (rest days, swap day, freezes, at least 2 workout days)
- [x] Home: streak + freezes, today card (workout / rest / Comeback), week strip (goal ring taken off Home in Dec 2026; it is still on the Record sheet)
- [x] Last workout vs last time; recent PRs; weekly volume chart (taken off Home in Dec 2026)
- [x] History calendar + session detail
- [x] Comeback: trigger, trimmed session, card
- [x] Local notifications: reminder, missed-day nudge (max 1/day)

## Phase 5 — XP, levels, badges (~1 week)
- [x] `xp.ts` + tests (values, anti-cheat, level curve)
- [x] XP + level bar on summary and Profile
- [x] 8 badges + unlock logic; inline unlock on summary
- [x] Profile: lifetime stats, best streak, badges with progress, all-time PRs, settings (name, weekly goal, kg/lb, reminders)

## Added after Phase 5 (asked for by Tarun)
- [x] Daily weight on Home: log per day, 7-day average, 30-day line
- [x] Daily steps on Home: typed in by hand, 7-day bars, goal in Settings
- [x] Ranks on the level card, Profile and summary; "XP and Ranks" page that explains it
- [x] Splash screen from Figma, then straight to Home; not in the middle of a workout
- [x] Steps counted by the phone (Health Connect, `react-native-health-connect` 5.2): code, tried with a stand-in
- [ ] A test build of Rizen on the phone, and real steps in it (Expo Go can't read Health Connect)
  - Build it in Expo's cloud: `npx eas-cli@latest build -p android -e preview`
- [x] Privacy policy in the app: in Settings, on the sign-in page, and when you tap it in Health Connect
- [ ] Before the Play Store: declare the steps permission in the Play Console (Tarun, see `docs/play-store.md`)

## Phase 6 — Auth, sync, basic Groups (~1.5–2 weeks)
The tables and rules are in the Supabase project in Mumbai, `vbtlzatrcancddfsntvc` (28 Dec 2026), and tested there. On 30 Dec 2026 with two test accounts on two simulators: sign up, the first questions, a group, the invite link, joining, a nudge, a workout that shows up at the friend, logging in on a second phone, and deleting an account in the app and on the website. Nothing of it is left on the server.
- [x] Sign-in with email + password: sign up, log in, new password, log out, delete account
- [x] Sync: push local workouts → Supabase (local stays the source of truth)
- [x] Groups: create, join with a code, invite, leave, remove a member, new code
- [x] Several groups per person, up to 10 (asked for by Tarun; was planned for v1.1)
- [x] Weekly leaderboard for each group (goal %, top 10 + me pinned)
- [x] Check-ins on workout finish; nudge on the Groups page (max 1/member/day)
- [x] Row-Level Security rules
- [x] Supabase project connected: `docs/supabase-setup.md` part 1
- [x] Sign-up page: name, email and password, or Google. Also works with the link Supabase emails
- [x] Turn off Confirm email for now (Tarun, `docs/supabase-setup.md` part 2)
- [x] New look for Groups (asked for by Tarun): a list like WhatsApp, and a leaderboard with characters on columns
- [x] Leaderboard of the month and the year; 12 characters to pick from (`supabase/4-characters-and-leaderboard.sql`)
- [ ] Google sign-in: the app is ready, also in Expo Go. Needs the Google key (Tarun, part 3)
- [ ] Nudge as a push notification: the code is there, needs part 5 and the installed app
- [ ] Email service (SMTP), before the beta
- [x] Invite link: opens the app with the code filled in, also after signing up first
- [x] Log in before you see the app (asked for by Tarun; it still opens without a connection once you are in)
- [x] Everything in your account: profile, settings, plans, weight, steps, badges and workouts, and back again on a new phone
- [x] Log out button in Settings
- [ ] Move the demo data into Tarun's account (later)

## Phase 7 — Polish + beta (~1–2 weeks)
- [x] Onboarding flow (≤ 90 s to first workout): five questions, a first week that fits your answers, then Start
- [x] Empty states, loading states, error states. Checked with an empty account, on a small phone and with large text
- [x] Statistics: activation, week-4 retention, Comeback conversion. From the server with `supabase/numbers.sql`, and in PostHog from people who say yes: `docs/analytics.md`
- [ ] PostHog account and key (Tarun, `docs/analytics.md` part 2). Until then the app doesn't ask and sends nothing
- [x] Website: start page, privacy policy, invite page and a page to delete your account (`website/`, on GitHub Pages)
- [ ] Buy rizenapp.in and move the website there (Tarun)
- [x] Ready for the beta: build settings, pictures (`store/`), and every text and answer for the Play Store: `docs/play-store.md`
- [ ] Closed beta with friends / gym (Tarun, `docs/play-store.md`: internal testing first)

## v1.1 — Saved and shared plans (after the beta; the rest of v1.1 is in the PRD, section 13)
Designs: Figma, "App in the new style, version 2" (Workout Plans, Share plan, Shared plan).
- [ ] Share a plan you made with one of your groups
- [ ] Shared plan page: who shared it, the days and exercises, Save plan
- [ ] "Saved plans" on the Plans tab: your own copy, with who it is from (`plans.source` already allows `saved`)
- [ ] Share a plan by link: it opens the Shared plan page, or the website if you don't have the app
- [ ] Trainer plans: the trainer's name and a "Trainer" tag. First decide who gets the tag (PRD, section 15)

## Data model (SQLite now, mirrored in Supabase in Phase 6)
| Table | Key fields |
|---|---|
| users | id, name, goal, experience, weekly_goal (empty: as the plan), units, level, xp, step_goal, reminder_time, nudges, character, had_group, onboarded (you had the first questions), account_id (whose account has the workouts) |
| exercises | id, name, muscle, equipment, image, cues, position (common ones first) |
| plans | id, name, goal, days_per_week, rest_days, is_current, source |
| daily_log | day, weight (kg), steps (typed), steps_counted (by the phone) |
| rest_schedule | from_day, rest_days (one row for every change of rest days) |
| plan_days | plan_id, day_index, name |
| plan_exercises | plan_day_id, exercise_id, position, rest_sec |
| plan_sets | plan_exercise_id, set_no, reps, weight (one row per set) |
| workouts | id, plan_day_id, date, started_at, ended_at, rest_started_at, rest_ends_at, volume, xp, xp_parts (what it was for), is_comeback, rating, notes, changed_at, sent_at (to know what to send) |
| sets | workout_id, exercise_id, position, set_no, weight, reps, done, done_at, rest_sec, is_pr |
| streak_state | current, best, freezes, last_evaluated_date (empty until Phase 6, see learnings) |
| user_badges | badge_id, unlocked_at |

Only on the server (`supabase/`):

| Table | Key fields |
|---|---|
| profiles | id, name, weekly_goal, character: all a group sees of you, next to your check-ins |
| workouts | user_id + id, and the fields of the phone; the sets are in one field (`sets`) |
| groups | id, name, icon, code, owner_id |
| group_members | user_id + group_id, joined_at |
| checkins | made by the server from each workout: day, name of the workout, minutes |
| nudges | to_user + day (so one a day), from_user |
| account_data | user_id + part (`profile`, `plans`, `days`, `badges`), data, updated_at: `supabase/3-account-data.sql` |
| join_attempts, push_tokens | against guessing codes; where a nudge notification goes |
