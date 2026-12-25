# learnings.md — Rizen

Things learned while building. Claude Code adds a line after any surprise, bug or decision.

| Date | Learning |
|---|---|
| 2026-12-26 | The Figma screens are from an earlier version. `docs/` decides **what** exists (for example, the 4th tab is Groups, not Progress). The final Figma screens decide **how it looks**. `design-system.md` was updated to their values in Phase 2. |
| 2026-12-26 | We use Expo SDK 58 because the Expo Go app on the Play Store runs SDK 58 only. A newer or older SDK would not open on the phone without a custom build. |
| 2026-12-26 | `overrides` in `package.json` pins `react-dom` to the same version as `react`. Expo Router pulls it in for web, npm picked a newer one, and every install after that failed. When upgrading Expo, change it to match `react`. |
| 2026-12-26 | `textTertiary` has a contrast of only 3.2:1 on our background and 2.9:1 on cards (small text needs 4.5:1). Figma uses it for inactive tabs, placeholders, column names and the "50% complete" line. Don't use it for anything people must read. |
| 2026-12-26 | Import icons and fonts one at a time (`lucide-react-native/icons/house`, `@expo-google-fonts/inter/700Bold`). Importing from the package root loads every icon and all 18 font files. |
| 2026-12-26 | New page and TypeScript says its link is wrong? The list of pages is generated. `npm run typecheck` refreshes it first; so does starting the app. |
| 2026-12-26 | The database has a few fields the data model table doesn't list. `name` on plan days ("Push Day") and on workouts, so history keeps its title after a plan is edited or deleted. `position` on plan exercises and sets, so reordering is possible, and on exercises, so lists start with the common lifts. |
| 2026-12-26 | Changing the database: edit `src/db/schema.ts`, then run `npm run db:generate -- --name what_changed`. It writes the SQL and copies it into `src/db/migrations/index.ts`, because the app can't open `.sql` files on the phone. Drizzle's own way needs an extra Babel plugin. |
| 2026-12-26 | Never change the database with foreign keys on. When SQLite replaces a table, it deletes the old one, and that also deletes every row pointing to it. In a test, replacing `workouts` wiped all sets. `src/db/prepare.ts` switches the keys off first, then on again. |
| 2026-12-26 | `db.transaction()` in Drizzle on Expo is not async. With an `async` function inside, it saves before the work is finished. Use `.run()`, `.get()` and `.all()` inside it, without `await`. |
| 2026-12-26 | Every set in a plan has its own reps and weight, as in Figma. They are rows in `plan_sets`, so `plan_exercises` no longer stores sets, reps and weight. |
| 2026-12-26 | Exercise drawings come from github.com/everkinetic/data, licence CC BY-SA 4.0. The app must credit them, and our white versions keep the same licence (see `assets/exercises/LICENSE.md`). 207 of our 221 exercises have one, the other 14 show a dumbbell. The project's own list is incomplete: many drawings are loose files in `src/images-web` and `src/images-png-unknown`, and a few titles are wrong. So check every new picture by eye. |
| 2026-12-26 | The bottom nav copies the "nav wrap" component in Figma, which all final screens use: flat, and Record is a normal icon that turns lime when active. The raised Record button is an older idea from the design system page. When those two disagree, copy the final screens. |
| 2026-12-26 | React Native 0.88 draws gradients and glows by itself (`backgroundImage`, `boxShadow`), so no extra package is needed. Both live in `src/theme/effects.ts`. |
| 2026-12-26 | The exercise library lives in the code (`src/db/library/`) and is copied into the database, so plans and history can point to it. At every start the app compares a fingerprint of the library with the one saved in the database, and only updates if they differ. So after a change: restart the app, nothing else. |
| 2026-12-26 | How plans work: a plan has one day for each workout in the week (5 days a week = 5 days to fill), 2 to 6 of them, and starts again after the last one. "Day 4 of 6" is the day after the one you finished last, so a missed day never skips a workout. Rest days are fixed weekdays. Editing a starter plan makes your own copy. |
| 2026-12-26 | The plan builder works on a draft (`src/lib/planDraft.ts`). Only "Save Plan" writes it to the database, in one go. Leaving earlier asks first, with `usePreventRemove`: call `repeat()` to continue going back, or the function it returns before you go somewhere else. |
| 2026-12-26 | To return to a tab or a page that is already open, use `router.dismissTo()`. `push` puts a second copy on top, and the back button then leads through both. |
| 2026-12-26 | Questions such as "Delete this plan?" use our own `Sheet`, not React Native's `Alert`: it matches the design and also works in a browser preview. |
