# learnings.md — Rizen

Things learned while building. Claude Code adds a line after any surprise, bug or decision.

| Date | Learning |
|---|---|
| 2026-12-26 | The Figma screens are from an earlier version. If Figma and `docs/` disagree, `docs/` wins (for example, the 4th tab is Groups, not Progress). Figma is still the reference for look and layout. |
| 2026-12-26 | We use Expo SDK 58 because the Expo Go app on the Play Store runs SDK 58 only. A newer or older SDK would not open on the phone without a custom build. |
| 2026-12-26 | `overrides` in `package.json` pins `react-dom` to the same version as `react`. Expo Router pulls it in for web, npm picked a newer one, and every install after that failed. When upgrading Expo, change it to match `react`. |
| 2026-12-26 | `textTertiary` is only 3.3:1 on our background (readable text needs 4.5:1), so it is for hints and disabled items only. Inactive tabs use `textSecondary`, although Figma shows them fainter. |
| 2026-12-26 | Import icons and fonts one at a time (`lucide-react-native/icons/house`, `@expo-google-fonts/inter/700Bold`). Importing from the package root loads every icon and all 18 font files. |
| 2026-12-26 | Two text styles are not in `design-system.md`: `button` (15 / 700) and `caption` (12 / 600, normal case), for button labels and tab names. The chip height (34) and the outline (1.5) come from Figma. Add them to the design system if you agree. |
| 2026-12-26 | New page and TypeScript says its link is wrong? The list of pages is generated. `npm run typecheck` refreshes it first; so does starting the app. |
