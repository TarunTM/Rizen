# Rizen — PRD (v1 MVP)

Owner: Tarun Madan · Status: Draft v0.2 · Domain: rizenapp.in
Full visual version: Figma › Rizen › PPT Page › "PRD" frame.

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
- **v1:** Home · Plans · Record (centre) · Groups · Profile
- **v2:** Home (profile icon top-right) · Plans · Record · Meals · Groups
- Every screen is at most 2 taps from logging a set. No "coming soon" tabs.

| Page | Answers | Shows |
|---|---|---|
| Home | What do I do today? | Streak (tap it for your freezes), rank + level + XP, today card (workout / rest day / Comeback), Mon–Sun week strip, daily weight and steps, last workout vs last time, recent PRs |
| Groups | How is my crew doing this week? | A list like your chats: name, "2/5 trained today", your place. Inside a group: the leaderboard (goal %, week / month / year), who trained today, who needs a nudge, invite |
| Profile | Who am I over time? | Name, level, rank, current plan, lifetime stats, best streak, badges with progress, all-time PRs, settings |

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
- **v1.1, saved and shared plans:**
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
- **Summary (one screen):** duration, sets, volume, PRs, XP breakdown, level bar, weekly progress, inline badge, optional rating and notes. No "Claim XP".
- **Acceptance:** logging a prefilled set takes ≤ 2 taps.

## 8. Streak (days on plan)
- +1 for each day on plan: a workout on a workout day, or rest on a planned rest day.
- At least 2 workout days a week. Rest days are fixed in the plan. Plan changes apply from next week.
- **Swap day:** a missed workout done on the next rest day keeps the streak.
- **Freeze:** earn 1 per full week on plan, hold max 2, used automatically.
- If it breaks: Comeback card, and the best streak stays visible.

## 9. Weekly goal
- Goal = days per week. Week runs Mon–Sun. Any completed workout counts.
- Weekly goal % powers the Groups leaderboard.

## 10. Comeback mode
- Trigger: streak breaks, or 3+ days with no workout.
- Home Comeback card: "Welcome back. Here's a 25-min version of today's workout."
- Comeback session = main lifts only, ~50–60% of sets. Bonus XP, Comeback Kid badge.
- At most 1 missed-workout nudge per missed planned day; can be turned off.

## 11. Gamification
| Action | XP |
|---|---|
| Planned session | +100 |
| Empty / unplanned workout | +60 |
| New PR | +25 each (max 3) |
| Weekly goal hit | +150 |
| Comeback session | +75 bonus |

- Anti-cheat: only workouts ≥ 10 min with ≥ 3 ticked sets earn XP.
- Levels are lifetime. Level n needs 500 + 250 × (n − 1) XP.
- Weight and steps earn no XP: only training does.
- Steps: counted by the phone if you allow it, else typed in. With both, the higher number shows.
- **Ranks** follow the level and never go down. The first finished workout unlocks Iron, before that the level card says "Do a workout to unlock your rank". Iron · Bronze (level 3) · Silver (6) · Gold (10) · Diamond (14) · Elite Rizen (19).
- Badges (8): First Rep, Week One, Iron Habit (30-day streak), Comeback Kid, PR Hunter, Ten Down, Fifty Strong, Crew Starter.
- **Later:** seasonal ranks (Summer / Monsoon / Winter Arc), soft reset of 2 tiers.

## 12. Groups (basic v1)
1. Create and join several groups, up to 10 each. The Groups tab is a list like the one in WhatsApp, with only
   the name, how many trained today and your place; each group has its own page. Invite with a link, or with
   the code of 6 in it. No member limit
2. Leaderboard by goal %: week (resets Monday), month and year. Everybody stands on a column, you in the
   middle, top 10 + you. Who hasn't trained yet has no place: nobody reads that they are last.
3. Everybody has a character, one of 12 gym animals. Today: awake = trained, asleep = not yet. Tap somebody for
   their workouts of this week (auto-generated, no posts)
4. Nudge: a member gets at most 1 a day, whoever sends it and however many groups they are in. Not if they trained that day.
5. Leave group; the creator can remove members and make a new code. If the creator leaves, whoever is in
   it the longest takes over.
6. A group sees your name, character and weekly goal, your finished workouts of this week (name, day,
   minutes) and how many you did this month and year. Never sets, weights, PRs, body weight, steps or notes.

- **v1.1:** member card + Save plan, emoji reactions, group streaks
- **Never:** follow, discover, public profiles, public feed, in-app chat (v1)

## 13. Roadmap
- **v1:** everything above
- **v1.1:** member card, Save plan, share a plan by link, trainer plans, reactions, plan-day reminders, weekly summary, goals, set types
- **v2:** meal planning
- **Later:** seasonal ranks, challenges, share cards, body metrics and photos, videos, more from Health Connect than steps, wearables

## 14. Metrics
- **North star:** week-4 retention (target ≥ 25%)
- Activation (first workout within 24 h), weekly goal hit rate, Comeback conversion, % of users in a group

## 15. Open questions
- Chat substitute in v1.1: reactions, a WhatsApp link, or both
- Trainer plans in v1.1: who gets the "Trainer" tag, and who checks it
- Comeback trigger, session size, freeze rate
- XP and level curve: tune in beta
