# analytics.md — Rizen

Does Rizen get people back to the gym? There are two ways to see it. Start with the first.

## 1. The numbers from the server
Works today, for everybody who has an account.

1. Open your project on [supabase.com](https://supabase.com), then **SQL Editor**.
2. Paste all of `supabase/numbers.sql` and press **Run**. It only reads, so run it as often as you like.

| Line | What it tells you | In the PRD |
|---|---|---|
| First workout within 24 hours of signing up | Do people get started? If this is low, look at the first questions and Home. | Activation |
| Still training in week 4 after signing up | The most important one, target 25%. Counts who finished a workout on day 28 to 34. | North star |
| Reached their weekly goal last week | Of everybody who trained in the last 4 full weeks. If it is low, plans or goals are too big. | Weekly goal hit rate |
| Came back after a week or more without a workout | Of all such breaks in the last 90 days. This is what Rizen is for. | Comeback |
| In a group with somebody else | Of everybody who trained in the last 4 full weeks. | Users in a group |

The first weeks say little: with 10 people, one person is 10%. Your own account counts too.

## 2. PostHog
Adds what the server can't know: on which days people open the app, and whether they saw the Comeback card.
**It is off until you add a key.** Without one the app doesn't ask and sends nothing.

### Switch it on
1. Make a free account on [eu.posthog.com](https://eu.posthog.com). It has to be the EU one: the privacy
   policy says the data stays there.
2. Make a project "Rizen". Copy its **project token** from
   [the project settings](https://eu.posthog.com/settings/project). It starts with `phc_`.
3. On the same page, check that **Discard client IP data** is on. In the EU it is by default, and our privacy
   policy says so.
4. Add a line to `.env.local`, then stop `npx expo start` and start it again:

   ```
   EXPO_PUBLIC_POSTHOG_KEY=phc_xxxx
   ```

   For the installed app, send the values to Expo again: `docs/supabase-setup.md` part 4.
5. Finish a workout on your phone, scroll to the end of the summary and say yes. A few seconds later you
   see it in PostHog under **Activity**. Is nothing there? Check the token: PostHog says OK to a wrong one too.

### What the app sends
Only after a yes. The question comes at the end of the summary of a workout, until you answer it, and stays in
Settings under Usage Statistics.

| Event | When | With |
|---|---|---|
| `signed_up` | When the account was made | |
| `app_opened` | Once a day | |
| `comeback_shown` | Once for every break, when Home shows the Comeback card | |
| `workout_finished` | After every workout, also the ones before the yes | `number` (1 = the first), `planned`, `comeback`, `goal_reached` |

Every event has a random number that is made on the phone. It isn't in the account, so don't look for a way to
connect them: the privacy policy promises that we don't. Somebody with two phones counts as two people.

Everything waits on the phone until there is a connection. The code: `src/lib/statistics.ts` decides what
counts, `src/cloud/statistics.ts` sends it. **If you add an event, change three texts with it:** the question
(`STATISTICS_TEXT`), the privacy policy (`website/privacy/`), and Data safety in the Play Console.

### Three charts to make
In PostHog, **New insight**:

1. **Comeback** (Funnel): `comeback_shown`, then `workout_finished` where `comeback` is true. Conversion window: 7 days.
2. **Week 4** (Retention): first time `signed_up`, coming back with `workout_finished`, by week. Read the column
   Week 4.
3. **Opening without training** (Trends): unique users by week of `app_opened` and of `workout_finished`. Far
   apart means people look but don't start.

For "first workout within 24 hours" only use the numbers from the server. PostHog doesn't know who never
finished a workout: we ask after the first one.

The free plan keeps events for one year, and the privacy policy says "a year". If you change the plan, change
the policy too.
