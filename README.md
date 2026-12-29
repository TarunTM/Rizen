# Rizen

**The gym tracker that gets you back after you miss.**

Most workout apps are built for people who never skip. Rizen (Rise + Zen) is for everyone else: it makes logging quick, counts rest days as progress, and has a plan ready for the day you return.

<p>
  <img src="docs/screenshots/home.png" width="32%" alt="Home screen with a 34-day streak, level 6, today's leg workout, the weekly goal, and weight and steps" />
  <img src="docs/screenshots/logger.png" width="32%" alt="A leg workout in progress with two of 17 sets ticked and the rest timer running" />
  <img src="docs/screenshots/comeback.png" width="32%" alt="Home screen after a week off, saying Welcome back and offering a 25-minute version of Push Day" />
</p>

## What it does

**Comeback instead of guilt.** After a few missed days, Home offers a shorter version of your next workout, with bonus XP for doing it. Rizen never tells you that you failed.

**Fast logging.** Every set is filled in from last time, so one tap logs it and starts the rest timer. Each change is saved at once, and a workout picks up where it stopped even if the phone closes the app. It all works offline.

**A streak that understands rest.** Planned rest days count. You can move a missed workout to your next rest day, and full weeks earn freezes that cover a missed day.

**XP for showing up.** You earn XP for training, not for lifting heavier than someone else. Your level brings ranks from Iron to Elite Rizen, and neither ever goes down.

**And the rest:**

- 4 starter plans and a plan builder
- 221 exercises with tips, most with a drawing
- Personal records and a history calendar
- Daily weight with a 7-day average, and daily steps
- 8 badges, workout reminders, and kg or lb

<p>
  <img src="docs/screenshots/ranks.png" width="32%" alt="XP and Ranks page showing Silver rank, level 6 and how XP is earned" />
  <img src="docs/screenshots/profile.png" width="32%" alt="Profile with lifetime numbers, badges and all-time records" />
  <img src="docs/screenshots/history.png" width="32%" alt="History calendar for December with 21 workouts" />
</p>

<sub>The screenshots show made-up demo data.</sub>

## Status

In development, Android first. Plans, logging, streaks, Comeback, XP and ranks work today. Accounts, sync and private groups are connected to their server and being tested. Onboarding and a closed beta come next. See the [build plan](docs/implementation.md).

## Run it

You need [Node.js](https://nodejs.org) and an Android phone with [Expo Go](https://expo.dev/go) for SDK 58.

```
git clone https://github.com/TarunTM/Rizen.git
cd Rizen
npm install
npx expo start
```

Scan the QR code with Expo Go. To see every screen filled, open Profile, tap the gear icon and turn on **Demo Data**.

Accounts and groups need a Supabase project of your own, see [supabase-setup.md](docs/supabase-setup.md). You log in before you see the app, so without one only the demo works.

Reading steps from Android's Health Connect needs a build of its own. In Expo Go you type them in.

| Command | What it does |
|---|---|
| `npm test` | Tests for the streak, XP, record and other logic |
| `npm run typecheck` | TypeScript check |
| `npm run db:generate -- --name what_changed` | New database migration after a schema change |
| `npm run website` | Puts the folder `website/` online |

## How it's built

- **Expo (React Native) and TypeScript**, with Expo Router
- **SQLite and Drizzle ORM**: the database on the phone is the source of truth
- **Zustand** for the workout in progress
- **Jest** for the logic in `src/lib`

| Folder | What's in it |
|---|---|
| `app/` | Screens |
| `src/components/` | Shared interface parts |
| `src/theme/` | Colours, type and spacing |
| `src/lib/` | Pure logic with tests: streak, XP, records |
| `src/db/` | Schema, migrations and queries |
| `website/` | [taruntm.github.io/Rizen](https://taruntm.github.io/Rizen/): start page, privacy policy, invite links |
| `docs/` | [Product spec](docs/PRD.md), [design system](docs/design-system.md), [build plan](docs/implementation.md), [learnings](docs/learnings.md) |

## Credits

Product and interface design by Tarun Madan. Code written with [Claude Code](https://claude.com/claude-code).

Exercise drawings by [Everkinetic](https://github.com/everkinetic/data), recoloured, under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See the [details](assets/exercises/LICENSE.md).
