# Rizen — PRD (v1 MVP)

Owner: Tarun Madan · Status: Draft v0.3 (31 Dec 2026: new look, ranks instead of levels, Meals after the launch) · Domain: rizenapp.in
Full visual version: Figma › Rizen › PPT Page › "PRD" frame.
**Final look:** Figma › page "Design Canvs New" › section "App in the new style, version 2". The app gets it in
Phase 8 of `docs/implementation.md`, one step after the other.

## 1. Problem
People don't struggle to start working out; they struggle to keep going. About 30% of survey respondents dropped off within 2 weeks, and missing 2–3 days often means quitting.
Strong, Hevy and JEFIT track workouts well, but none build a behavioural reinforcement system or design for what happens after a missed day.

**Positioning:** the gym tracker that gets you back after you miss.

## 2. Target user (v1)
- **Primary:** inconsistent gym-goers who know the basics (persona: Marcus, 26, software developer).
- **Secondary:** beginners who need a starter plan.
- **Not for v1:** advanced analytics lifters, runners or cardio-only users, people without gym access.

## 3. Principles
1. Logging is sacred: fastest possible set entry.
2. Reward consistency, not volume.
3. No guilt: a missed day triggers a comeback.
4. Private accountability: invite-only groups, no public feed.
5. Offline first.

## 4. Navigation
- **v1:** Home · Plans · Groups · Profile in one glass bar, and Record as a round button beside it. Icons only.
  The Profile tab is your own picture (or your initials). A neon light sits under the open tab.
- **v1.1:** Home · Plans · Meals · Groups · Profile, and Record. All five fit, so nothing moves.
- Everything you enter yourself is under Record: a workout, your weight, later photos and meals.
- Every screen is at most 2 taps from logging a set. No "coming soon" tabs.

| Page | Answers | Shows |
|---|---|---|
| Home | What do I do today? | Streak (tap it for your freezes), rank + XP, today card (workout / rest day / Comeback), Mon–Sun week strip, daily weight and steps, last workout vs last time, recent PRs |
| Groups | How is my crew doing this week? | A list like your chats: name, "2/5 trained today", your place. Inside a group: the leaderboard (goal %, week / month / year), who trained today, who needs a nudge, invite |
| Profile | Who am I over time? | Name, rank, current plan, lifetime stats, best streak, badges with progress, all-time PRs, settings |

Rules: Home never shows other people. Groups never shows your detailed stats. Profile never shows "today". The current streak appears only on Home.

## 5. Onboarding (target: first workout within 90 s)
1. Log in or sign up first (Google, or email + password). Your account holds everything you have in
   Rizen. After that the app also opens without a connection. No phone OTP: every SMS costs money.
2. Then five questions, one on each page. A tap on an answer goes on by itself, Back and Skip are always there.
   With every answer the ring of the logo climbs: at the end the sun is up.
   1. Goal: Strength / Hypertrophy / Endurance / General. It sets the reps and the rest in your plan
   2. How often you train: just starting / on and off / most weeks. It decides how many days we suggest: 2, 3 or 4
   3. Days per week (2–6) and rest days
   4. Your first week: a starter plan that fits your answers, with the days it falls on. Or another plan, or
      build your own
   5. Reminder time (optional)
3. "You're ready": your first workout with Start. Somebody who came with an invite goes to the group first.
4. The questions come once for each account, not on every phone. Whoever has a plan or a workout already never
   sees them.

## 6. Plans (final, as in Figma)
- Starter plans: Beginner Full Body 2-day, Full Body 3-day, Upper/Lower 4-day, Push Pull Legs
- Custom builder: Basics (name, goal, days/week, rest days) → Add exercises → Sets & reps → Save
- Edit, duplicate, delete, set as current. "Day 4 of 6" progress.
- Exercise library: ~200 exercises (open-source database), image, muscle, equipment, 2–3 cues. No video.
- **v1.2, saved and shared plans:**
  - Share a plan you made with one of your groups, or with anybody by link.
  - Who gets it sees the days and exercises first, then taps Save plan. They get their own copy under
    "Saved plans": nobody can change yours. The copy has your sets and reps, not your weights (see 12.6).
  - Trainer plans: a trainer shares a plan in the same way. It shows the trainer's name and a "Trainer" tag.
    No public trainer profiles and no list of trainers to browse (see "Never" in 12).

## 7. Record: live logger and summary (final, as in Figma, plus logger)
- Today's session preloaded → Start → live logger → Finish → summary
- Set row: set #, previous, weight, reps, ✓. Prefilled from last time.
- Tick a set → rest timer auto-starts (+30s / skip). Background notification.
- Add / remove sets; add / swap / reorder exercises; session timer; running volume
- Offline, autosave, survives being killed. Confirm unticked sets on finish; discard option.
- **Summary (one screen):** duration, sets, volume, PRs, XP breakdown, rank bar, weekly progress, inline badge, optional rating and notes. No "Claim XP".
- **Acceptance:** logging a prefilled set takes ≤ 2 taps.

## 8. Streak (days on plan)
- +1 for each day on plan: a workout on a workout day, or rest on a planned rest day.
- At least 2 workout days a week. Rest days are fixed in the plan. Plan changes apply from next week.
- **Swap day:** a missed workout done on the next rest day keeps the streak.
- **Freeze:** earn 1 per full week on plan, hold max 2, used automatically.
- If it breaks: Comeback card, and the best streak stays visible.

## 9. Weekly goal
- Goal = days per week. Week runs Mon–Sun. Any completed workout of at least 10 min and 3 sets counts, one a day.
- A new goal starts next Monday. In your first week only the workout days that are left count.
- Weekly goal % powers the Groups leaderboard.

## 10. Comeback mode
- Trigger: streak breaks, or 3+ days with no workout.
- Home Comeback card: "Welcome back. Here's a 25-min version of today's workout."
- Comeback session = main lifts only, ~50–60% of sets. Bonus XP, Comeback Kid badge.
- At most 1 missed-workout nudge per missed planned day; can be turned off.

## 11. XP, ranks and seasons
Tables: Figma, "App in the new style, version 2", "Rank system" and "Rank edge cases".
**The idea:** who does the whole own plan is never behind somebody who missed a workout, however many days the plan has.

### How you earn XP
A full week is 450 XP for every plan: the workouts of the week share 300, and the weekly goal adds 150.

| Your weekly goal | One planned workout |
|---|---|
| 2 workouts | +150 |
| 3 | +100 |
| 4 | +75 |
| 5 | +60 |
| 6 | +50 |

| Also | XP |
|---|---|
| Weekly goal reached | +150 |
| Workout without your plan | 60% of a planned one |
| New PR | +25, up to 3 a week |
| Comeback session | +75, at most once in a calendar month |

- Only workouts of at least 10 min with at least 3 ticked sets earn XP.
- Weight and steps earn no XP: only training does.
- Steps: counted by the phone if you allow it, else typed in. With both, the higher number shows.

### 16 ranks, no levels
Iron, Bronze, Silver, Gold and Diamond have three steps, counting up (Iron 1, Iron 2, Iron 3). Elite Rizen is the top and has none.

| Rank | XP to the next step | Step 1 at | Step 2 at | Step 3 at |
|---|---|---|---|---|
| Iron | 150 | first workout | 150 | 300 |
| Bronze | 250 | 450 | 700 | 950 |
| Silver | 350 | 1,200 | 1,550 | 1,900 |
| Gold | 450 | 2,250 | 2,700 | 3,150 |
| Diamond | 600 | 3,600 | 4,200 | 4,800 |
| Elite Rizen | – | 5,400 | | |

- With full weeks you are Elite Rizen in week 12, with 3 PRs a week as well in week 11.
- The first finished workout unlocks Iron 1. Before that the rank card says "Do a workout to unlock your rank".
- The rank card shows the logo, "Silver 1", "250 / 350 XP" and a bar.

### Seasons
- Three a year, 4 months each: Summer Arc (March to June), Monsoon Arc (July to October), Winter Arc (November to February).
- A season starts on the first Monday of its first month, so no week is cut in two. It has 17 or 18 weeks: you can miss 5 and still reach Elite Rizen.
- Then everybody starts at Iron 1 again. Your best rank of every season stays on Profile, and your workouts, PRs, streak and badges stay as they are.
- A rank never goes down during a season, also when you are ill, on holiday or miss a week.
- Copy: a new season is a fresh start for everybody, never something you lost.

### Edge cases
| What happens | Rule |
|---|---|
| Two people finish their plan | They share the place on the leaderboard |
| More workouts than the goal | Still 100%. They count for history and PRs, but give no workout XP |
| The goal or the plan changes in the middle of the week | The new weekly goal starts next Monday. On a Monday before your workout it counts at once |
| Two workouts in one day | One counts for the goal, XP and the leaderboard. The second one is in your history |
| Under 10 min or 3 sets | No XP, and it doesn't count for the goal or the leaderboard. Your streak goes on: you did train |
| You start in the middle of a week | The first week counts only the workout days that are left. Each workout gives its normal XP |
| You join with less than 12 weeks left in the season | Your rank stays through the next season |
| Elite Rizen before the season ends | You stay it until the end. The leaderboard still starts new every Monday |
| A workout past midnight | It counts for the day it started |
| A workout without a connection | It counts for the day you trained, also if it is sent after the season |

- Badges (8): First Rep, Week One, Iron Habit (30-day streak), Comeback Kid, PR Hunter, Ten Down, Fifty Strong, Crew Starter.

## 12. Groups (basic v1)
1. Create and join several groups, up to 10 each. The Groups tab is a list like the one in WhatsApp, with only
   the name, how many trained today and your place; each group has its own page. Invite with a link, or with
   the code of 6 in it. No member limit
2. Leaderboard by goal %: week (resets Monday), month and year. Everybody stands on a column, you in the
   middle, top 10 + you. Who hasn't trained yet has no place: nobody reads that they are last.
   It never looks at ranks: somebody at Iron 1 can be first in a group of Diamonds.
3. Everybody has a character, one of 12 gym animals. Today: awake = trained, asleep = not yet. Tap somebody for
   their workouts of this week (auto-generated, no posts)
4. Nudge: a member gets at most 1 a day, whoever sends it and however many groups they are in. Not if they trained that day.
5. Leave group; the creator can remove members and make a new code. If the creator leaves, whoever is in
   it the longest takes over.
6. A group sees your name, character and weekly goal, your finished workouts of this week (name, day,
   minutes) and how many you did this month and year. Never sets, weights, PRs, body weight, steps or notes.

- The page also has a search in your groups, the members of each group as their characters, Create group at the
  bottom right, and a menu with Create group and Join group.
- **v1.2:** member card + Save plan, emoji reactions, group streaks, friend streaks on Profile
- No cheering while somebody is training.
- **Never:** follow, discover, public profiles, public feed, in-app chat (v1)

## 13. Roadmap
- **v1:** everything above
- **v1.1, the first big update after the launch:** Meals, with full food tracking (section 16)
- **v1.2:** saved and shared plans, share a plan by link, trainer plans, friend streaks, progress photos, member card, reactions, plan-day reminders, weekly summary, goals, set types
- **v2:** meal plans, barcode scanning
- **Later:** challenges, share cards, more body metrics, videos, more from Health Connect than steps, wearables

## 14. Metrics
- **North star:** week-4 retention (target ≥ 25%)
- Activation (first workout within 24 h), weekly goal hit rate, Comeback conversion, % of users in a group

## 15. Open questions
- Search on Home: today it finds exercises. Should it also find people? Then only friends from your groups (12: no discover)
- Friend streaks: what counts as one, and may friends see it? Today a group doesn't see your streak (12.6)
- A weekly goal for a whole group: drawn in Figma, not decided
- Chat substitute in v1.2: reactions, a WhatsApp link, or both
- Trainer plans in v1.2: who gets the "Trainer" tag, and who checks it
- Comeback trigger, session size, freeze rate
- XP for each action and step: tune in beta

## 16. Meals (v1.1, after the launch)
**Why:** people use one app for food and another for workouts. Rizen should do both, so they need only one.
It is not in the launch: workouts have to be right first, and there is no "coming soon" tab until it works.

- Search a food, choose how much, log it. Your day shows calories and protein.
- "Log yesterday's meals again", because most people eat the same things often.
- Works offline for foods you used before, and saves every change at once, like the workout logger.
- Never shame: no red numbers and no "You went over". A day without meals is just empty.
- Private: a group never sees what you eat.

**Food data:** we don't build our own database. Check every licence before we use one.

| Source | What it has | Check first |
|---|---|---|
| Open Food Facts | About 3 million packaged foods | Credit it. Mixed with other data, that database must be open too, so keep it separate |
| USDA FoodData Central | US government food data, public domain | Probably few Indian dishes |
| Indian Nutrient Databank | 1,095 foods and 1,014 Indian recipes, no packaged foods | We haven't found its licence yet |

- In the beta, ask testers which food app they use and what annoys them.
- **Later (v2):** barcode scanning, meal plans.
