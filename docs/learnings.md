# learnings.md — Rizen

Things learned while building. Claude Code adds a line after any surprise, bug or decision.

| Date | Learning |
|---|---|
| 2026-12-26 | The Figma screens are from an earlier version. If Figma and `docs/` disagree, `docs/` wins (for example, the 4th tab is Groups, not Progress). Figma is still the reference for look and layout. |
| 2026-12-26 | We use Expo SDK 58 because the Expo Go app on the Play Store runs SDK 58 only. A newer or older SDK would not open on the phone without a custom build. |
| 2026-12-26 | `overrides` in `package.json` pins `react-dom` to the same version as `react`. Expo Router pulls it in for web, npm picked a newer one, and every install after that failed. When upgrading Expo, change it to match `react`. |
| 2026-12-26 | `textTertiary` is only 3.3:1 on our background (readable text needs 4.5:1), so it is for hints and disabled items only. |
| 2026-12-26 | Import icons and fonts one at a time (`lucide-react-native/icons/house`, `@expo-google-fonts/inter/700Bold`). Importing from the package root loads every icon and all 18 font files. |
| 2026-12-26 | Three text styles are not in `design-system.md`: `button` (15 / 700), `caption` (12 / 600, normal case, for chips) and `tabLabel` (10 / 700, for the bottom nav). The chip height (34) and the outline (1.5) come from Figma. Add them to the design system if you agree. |
| 2026-12-26 | New page and TypeScript says its link is wrong? The list of pages is generated. `npm run typecheck` refreshes it first; so does starting the app. |
| 2026-12-26 | The database has a few fields the data model table doesn't list. `name` on plan days ("Push Day") and on workouts, so history keeps its title after a plan is edited or deleted. `position` on plan exercises and sets, so reordering is possible. |
| 2026-12-26 | Changing the database: edit `src/db/schema.ts`, then run `npm run db:generate -- --name what_changed`. It writes the SQL and copies it into `src/db/migrations/index.ts`, because the app can't open `.sql` files on the phone. Drizzle's own way needs an extra Babel plugin. |
| 2026-12-26 | Never change the database with foreign keys on. When SQLite replaces a table, it deletes the old one, and that also deletes every row pointing to it. In a test, replacing `workouts` wiped all sets. `src/db/client.ts` switches the keys off first, then on again. |
| 2026-12-26 | `db.transaction()` in Drizzle on Expo is not async. With an `async` function inside, it saves before the work is finished. Use `.run()`, `.get()` and `.all()` inside it, without `await`. |
| 2026-12-26 | To decide in Phase 2: Figma's plan builder sets reps and weight for each set, but the data model stores one value per exercise. Matching Figma needs one more table. |
| 2026-12-26 | Exercise images (Phase 2): line drawings from github.com/everkinetic/data, licence CC BY-SA 4.0. The app must credit them, and recoloured versions keep the same licence. 269 exercises have a drawing. 20 are listed without one (dumbbell shoulder press, chin-ups, barbell row and others) and a few basics are missing (hip thrust, plank, face pull), so those get a plain tile. |
| 2026-12-26 | The bottom nav copies the "nav wrap" component in Figma, which all final screens use: flat, and Record is a normal icon that turns lime when active. The raised Record button is an older idea from the design system page. When those two disagree, copy the final screens. |
| 2026-12-26 | The bottom nav has its own colours (`navBar`, `navBorder`, `navInactive`), because Figma uses slightly different ones there than `design-system.md`. The grey of inactive tabs is 3.1:1, below the 4.5:1 advised for small text. |
