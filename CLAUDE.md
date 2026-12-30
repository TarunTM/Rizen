# CLAUDE.md — Rizen

Rules and context for Claude Code. Read this first, every session.

## What we're building
Rizen (Rise + Zen) is a gym workout tracker for **inconsistent gym-goers**.
Positioning: *the gym tracker that gets you back after you miss.*
Full spec: `docs/PRD.md`. Build plan: `docs/implementation.md`. UI tokens: `docs/design-system.md`.

## Owner
Tarun is a UI/UX designer, not a full-time developer. He has no Kotlin experience and is learning React Native.
- Explain *why* in 1–2 lines when you make a non-obvious choice.
- Keep changes small and reviewable. One feature per session.
- Before you finish a session, tell him exactly how to see the result on his phone.

## Stack (decided)
- **Expo (React Native) + TypeScript (strict)**, Expo Router for navigation
- **Android first** (test device: Nothing Phone 2a). iOS later from the same code.
- **expo-sqlite + Drizzle ORM**: local database, the source of truth. Offline-first.
- **Zustand**: app state (for example, the active workout session)
- **Inter** font via `@expo-google-fonts/inter`; icons via `lucide-react-native`
- **Supabase** (auth, sync, groups) arrives only in **Phase 6**. Don't add it before then.

## Rules
1. **Logging is sacred.** The live logger must work offline, autosave every change, and survive the app being killed.
2. Use tokens from `src/theme/` only. No hard-coded colours, font sizes or spacing in screens.
3. Tap targets ≥ 48dp. Screens must be usable one-handed.
4. Ask before adding any new dependency. Say what it's for and its size.
5. No features outside the current phase in `docs/implementation.md`.
6. Copy rule: never shame the user. No "You broke your streak" or "You failed". Use "Let's get back in".
7. After each task, tick it in `docs/implementation.md` and add anything surprising to `docs/learnings.md`.
8. Commit after each working task, with a clear message.

## Navigation (v1)
Floating glass bar: **Home · Plans · Groups · Profile (your picture)**, and beside it the round **Record** button.
Meals gets a tab between Plans and Groups in v1.1.

## Folder structure
```
app/                 # Expo Router screens
  sign-in.tsx        # comes first: nothing else opens without an account
  (app)/             # everything behind the login
    (tabs)/          # home, plans, record, groups, profile
    workout/         # live logger, summary
src/
  theme/             # colors.ts, typography.ts, spacing.ts
  components/        # shared UI (Button, Card, ProgressRing, XPBar, Chip…)
  db/                # schema.ts, migrations, queries
  cloud/             # accounts, sync, groups, statistics (Supabase, PostHog)
  stores/            # zustand stores
  lib/               # xp.ts, streak.ts, pr.ts (pure logic + tests)
docs/                # PRD.md, implementation.md, design-system.md, learnings.md, and guides
supabase/            # SQL files for the server; numbers.sql only reads
website/             # GitHub Pages: privacy policy, invites. `npm run website` publishes it
store/               # pictures for the Play Store
```

## Commands
- `npx expo start`: dev server (scan the QR code with Expo Go, or use a dev build)
- `npx expo run:android`: native dev build on a connected phone
- `npm test`: unit tests for `src/lib/`

## Logic that must have unit tests
- `streak.ts`: plan-based streak (rest days count, swap day, freezes)
- `xp.ts`: XP per action, anti-cheat (≥ 10 min and ≥ 3 ticked sets), level curve
- `pr.ts`: PR detection (best weight, estimated 1RM, best volume)
