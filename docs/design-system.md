# design-system.md — Rizen

Source: Figma, page "Design Canvs New", section "App in the new style, version 2" (final, 31 Dec 2026). Dark theme only in v1.
Soft black and white, neutral glass, and one small pop of neon. Pages without a new design follow the same rules.

## Colour
| Token | Hex | Use |
|---|---|---|
| bg | #0C0D0C | App background |
| surface | #1D1E1D | Text fields, chips, sheets |
| surface2 | #2F302E | Fields inside a card, empty progress tracks |
| border | #3A3C39 | Lines around fields, dividers |
| borderFaint | #242524 | Line above the bar with the main button |
| primary | #F2F3EF | The main button, the set to tick next. Text on it: bg |
| progress | #F2F3EF | Progress and what you did: rings, bars, charts, ticked sets, days you trained. 35% as a line, 14% behind text |
| neon | #C8FF3D | Only the light in the navigation |
| flame | #FF6B35 | Only the flame of the streak (circle behind it: 16%) |
| amber | #E0A22A | First place, stars you give a workout |
| info (blue) | #4DA3FF | Streak freezes (on the same blue at 15%) |
| danger | #FF4D6D | Delete, log out, and when something went wrong (on the same red at 20%) |
| text | #F2F3EF | Titles, numbers, what is selected, text you can tap |
| textSecondary | #B9BDB3 | Descriptions |
| textTertiary | #8E9289 | Labels, units, placeholders (4.5:1 on a card) |
| chartMuted | #747770 | Bars of a chart that aren't the one you look at (3.2:1 on a card) |
| badgeDisc | #0C0D0C | The disc behind the icon of a badge |
| placeYou, placeFirst, placeOther | #6B6E67, #6B4708, #8E9289 | The big number on a column of the leaderboard |
| hillFar, hillNear, sun | #1A1B19, #131412, #F2F3EF | The landscape behind the leaderboard and the first questions |
| keypad | #141513 | Behind the keys of the logger |

**One colour, one meaning (Tarun, 31 Dec 2026).**
- Neon is light, never a button, text or icon. It is under the page that is open, inside the navigation, and nowhere else.
- White = do this now, progress, and what is selected. One white button on a page; the others are glass.
- Orange = the streak. Amber = first place. Blue = streak freezes. Red = delete and errors.
- Everything else is grey: tags, exercise pictures, pictures of the plans.
- Badges, group pictures and the gym animals keep their own colours for now.

**Glass** (`glass` in `src/theme/effects.ts`): white from 12% to 3%, top to bottom, a line of white at 13%, and a soft
shine inside the edge. `glass.card` for cards, `glass.row` for long lists (without the shine), `glass.round` for buttons.
A real blur is only in the navigation: it costs the phone work on every frame, and behind the cards there is only black.

**Exercise tiles:** the white drawing on one grey, #4B4C4B → #242524.

**Badges:** ring and icon share one gradient, from top to bottom. The first four are measured from the
badges in Figma, the other three follow the same recipe with our own colours.

| Tone | Gradient | Badges |
|---|---|---|
| silver | #F8F8F9 → #A9B3C0 → #676D75 | First Rep |
| green | #F0FBE5 → #79E686 → #429D56 | Week One |
| dawn | #F1F4FF → #A9B8F5 → #5566B8 | Iron Habit |
| blue | #DAF4F9 → #3A9FF3 → #235086 | PR Hunter, Ten Down |
| flame | #FFEDE4 → #FF6B35 → #A33D17 | Comeback Kid |
| amber | #FFF4DB → #E0A22A → #8A6116 | Fifty Strong |
| purple | #EFEBFF → #7C5CFF → #45309E | Crew Starter |

## Typography (Inter)
| Style | Size / weight | Example |
|---|---|---|
| display | 28 / 900, −1% tracking | "Workout Plans" |
| title | 22 / 800, −0.5% tracking | "Push Pull Legs" |
| stat | 22 / 900, −0.5% tracking | "52:18" |
| statSmall | 18 / 900 | Numbers next to each other: "5,240" on Last Workout |
| placeLarge, place | 54 and 44 / 900 | Your place on the leaderboard, and the others |
| pageTitle | 28 / 700 | "Settings" |
| name | 20 / 700 | Your name on Profile and in Settings |
| heading | 18 / 700 | "New Plan", and the title of a section: "Last workout" |
| cardTitle | 16 / 700 | Card titles, main buttons |
| rowTitle | 15 / 700 | Names in a list, big choices |
| input | 15 / 500 | Text you type |
| body | 14 / 500 | "Log sets, reps and weight." |
| bodyStrong | 14 / 700 | Field names, small buttons |
| chip | 13 / 700 | "Chest" |
| caption | 12 / 500 | "Barbell · Chest" |
| captionStrong | 12 / 700 | "Day 4 of 6" |
| tag | 10 / 700 | "Active", column names |

Sentence case everywhere: no capitals for labels or section titles.

## Spacing and shape
- 4-pt grid: 4 · 8 · 12 · 16 · 20 · 24 · 32
- Corner radius: 8 (fields in a card) · 10 (exercise tiles) · 12 (number choices, pictures of plans) · 18 (text
  fields, big choices) · 24 (cards) · 28 (sheets) · full (all buttons, chips, search)
- Tap target ≥ 48dp. Things drawn smaller, such as chips, get an invisible frame of 48.
- Screen padding: on tabs 16 and on pages you open 20, the same for text and cards.
- The navigation floats, so a tab ends higher up: `NavigationHeight.ts` tells it how much.

## Components
- **Navigation:** two pieces of glass that float 64 high above the page. A bar with Home, Plans, Groups and your
  picture (28), and beside it the round Record button. Icons only; screen readers get the names. Under the open
  page lies the neon light, and a lighter capsule behind its icon. Both slide along (0.26 s), or jump if the phone has
  animations switched off. The page fades out below it. Android 11 and older: solid dark instead of blurred.
- **Running workout:** its own pill of the same glass, right above the navigation: name, time, and the rest that is left
- **Section:** title in heading, on the right a chevron if there is more to see (`Section.tsx`)
- **Add tile:** dashed line, + and what you add (`AddTile.tsx`)
- **Main button:** white fill, dark text, fully round, height 56
- **Secondary button:** glass. **Danger button:** danger text on danger at 20%
- **Small button:** pill, height 32–35. White for the main action ("Start"), else glass. Switched on ("Added") = white
- **Round button:** 40, glass, one icon. The same one in every header
- **Segmented control:** surface2 track, white active pill
- **Progress ring:** white stroke on surface2 track, straight ends, % or "2/4" in the centre
- **XP bar:** white fill, "3,250 / 4,500 XP" label
- **Chips:** pill, surface, border, height 34; selected = white fill, dark text
- **Choices (goal, days):** height 52, surface, border, grey text; selected = surface2, white
  border and white text. Not a white fill: several big ones would compete with the main button
- **Text field:** surface, border, radius 18, height 56, icon at the start
- **Card:** `glass.card`, radius 24, 16 padding
- **Sheet:** slides up from the bottom, surface, radius 28
- **Record sheet:** surface, radius 28, dark shadow (0 −14 52, 72%). The page behind it is dimmed and blurred. It reaches
  behind the navigation. "Start Workout" stays in place while the rest scrolls, so you see it on every phone.
- **Set row (logger):** height 56, number fields 44 high on bg with a line of 1.5. The set to do now
  sits on surface2. Ticked = white check on a filled circle. The next one to tick
  has a white ring. The set number
  is in a circle of 28 and an open check is a filled circle of 32, both on surface2. Below the rows:
  "Add Set" and "Remove Set" as outlined pills of 48.
- **Keypad:** keys 52 high on surface2, radius 12. + and − in white text, "Next" as a white key
- **Rest bar:** surface, white line on top that gets shorter, big numbers, two pills of 48
- **Number cards (summary):** two in a row, small grey name above a white stat.
- **Streak (Home):** flame in a circle of 32 (flame at 16%), number in stat. Without a
  streak the flame is grey, next to "Best 33".
- **Streak sheet:** opens from the streak on Home. Now and Best, then a card with the freezes you have left:
  a circle of 32 for each of the 2, blue if you have it, grey if not. Home itself doesn't count freezes.
- **Week strip (Home):** on the background, right below your name and streak, as on the Stats page in
  Figma. 7 columns of 38, Monday first: letter (14 / 700, grey), then a circle of 28. Today = white letter
  with a white dot of 5 above it. Workout done = white with a dark check, made up on a rest day =
  white outline with a check, rest = moon on surface2, freeze = blue snowflake, moved to the next rest day =
  arrow, still to come = outline, missed = only a small dot. Opens History.
- **Bar chart (Steps):** bars 24 wide, rounded 4 at the top, on one thin line. One white bar, the others in
  chartMuted. The number of that bar is written above the chart, tap another bar to see its own.
- **Calendar:** 7 columns of at least 48. Day with a workout = white circle of 36, today = white outline. As wide as the
  other cards; on a phone narrower than 378 a bit wider, so a day stays 48
- **XP card (summary):** "+325 XP" as a title in the centre, below it one line for each reason
- **Rank card (Home):** below the week strip. The emblem (88 in a place of 72, Elite Rizen 76), then the rank as title,
  "250 / 350 XP" and the bar. Before the first workout: "Do a workout to unlock your rank" and a faint Iron emblem with a
  lock. As Elite Rizen the bar is full, with the XP of the season. Opens "XP and Ranks".
- **Past seasons (Profile):** a card with a line for each season that is over: emblem of 40, rank, "Winter Arc 2026".
  Only there once a season has ended.
- **Rank emblem:** the six pictures from Figma in `assets/ranks/`, the same for the three steps of a rank. Not reached = 35 %, with a lock.
- **Daily cards (Home):** two of the full width, one below the other. Name in grey, the number as display,
  on the right white "Log today", or grey once you did. Below it the weight line (112 high) or the steps bar.
- **Steps page:** "Stop typing your steps" with one white button until the phone counts. After that the
  number field is only there for days nobody counted, or that you typed yourself.
- **Weight line:** 7-day average in white (2.5), what you logged as grey dots, the day you look at with a
  white ring. Thin lines at round weights with the number on the left, dates below. Shows at least 2 kg. Never red or green, and no
  word about good or bad.
- **Profile header:** page name, search and settings, then the cover (127 high, edge to edge) with the
  avatar of 80 over its lower edge. Name (20 / 700), one line about you,
  "Current Split" pill (27 high), two glass pills of 40.
- **Avatar:** dark initials on silver, #F2F3EF → #9A9D95, like the ring of the logo, 80 on Profile, 50 in Settings, 28 in the navigation
- **Lifetime numbers (Profile):** best streak, workouts and rank in one row, stat above a tag in grey, thin lines of 1 × 40 between
  them. The best streak has the flame in a circle of 24, the rank its emblem with a grey name.
- **Badge:** 64. On Profile in one row that runs off the edge, on Achievements four in a row with the
  name below it. Not earned yet = grey, and its ring fills up in colour.
- **Best set:** exercise tile, name and estimated 1-rep max, the weight as statSmall on the right
- **Group in the list:** like a chat in WhatsApp. No card, from edge to edge, 78 high: round picture of 54, name,
  grey "2/5 trained today", your place on the right ("2nd", amber when first, "–" before your first
  workout of the week). Nothing else. "New group" floats at the bottom, as on Plans.
- **Page of a group:** header like a chat: back, round picture of 40, name with "6 members" below it, invite, menu.
  Then "Leaderboard" with one grey line about you, and Week / Month / Year.
- **Leaderboard:** a dark landscape, with the ring of our logo coming up behind the hills. Everybody
  stands on a column that climbs to the right: the closer to your own goal, the higher. Others are 104 wide in
  dark grey, you are 134 wide in white with a white "You", first place is amber. On the column: name, place, "4 of 5".
  You start in the middle. The columns fade into the page and rise once, one after the other (0.4 s).
  Alone in a group: two dashed columns that say "Invite".
- **Today (in a group):** card. Awake in colour with a white check = trained today. Grey and asleep =
  not yet, with a small "Nudge" below it, afterwards "Nudged". No red, and nothing about missed days.
- **A nudge you got:** looks like a message: the character of your friend and a bubble on surface2.
- **Characters:** 12 gym animals of our own, drawn like stickers with a light outline, each awake and asleep.
  `assets/characters/` has the PNGs the app uses (360 × 360) and `assets/characters/svg/` the drawings. To change
  one: open the SVG in Figma, export it as a PNG of 360 × 360 with the same name. Asleep = grey (72%) and darker (74%).
- **Group pictures:** round, 8 white icons on the gradients of the muscle groups, 4 in a row
- **While something loads:** grey shapes in the place of what comes (`Skeleton.tsx`), not a spinner on an empty page
- **First questions:** one question on a page. On top the landscape of the leaderboard, at most 36% of the height,
  with our ring of up to 148 in the middle: with each answer it climbs from behind the hills (0.7 s) and gets
  brighter, until it is all there on the last page. Over it Back, five white bars and "Skip". Then the question as
  display, one grey line and the answers. The next page comes in from the right by 32 (0.24 s), Back from the left.
  Without movement if the phone has animations switched off.
- **Big choice:** an answer with a page for itself. At least 72 high, surface, border, radius 18: cardTitle and what it
  means for you in grey. Chosen = surface2, white border and a check, as on the small choices.
- **First week:** the picture (56) and name of the plan, then one line for each workout: "Today", "Fri", "Mon" and
  its name, with the muscles below it as long as there are no more than 4.
- **A page that breaks:** "This page didn’t open", that everything you logged is saved, "Try again" and "Go back". Only
  that page: the tab bar and the other pages stay (`PageError.tsx`).
- **Asking for statistics (end of the summary):** a normal card with "No thanks" and "Yes, that’s fine" next to each
  other, both secondary. Nobody gets pushed to say yes, and the white button stays "Done".
- **Sign-in:** the ring (120) in the centre, title, one grey line, then the form. Google is a pill on
  surface2 below "OR".
- **Page header:** round back button and a centred title. Settings has a plain arrow and a big title.
- **Solid icons:** play, bolt, flame and the ones in Settings are copied from Figma into
  `src/components/SolidIcons.tsx`. All other icons are lucide outlines.
- **Settings row:** height 56, solid icon of 24, cardTitle, the current choice in grey, white chevron, faint
  line below it. Opens a sheet or a page.
- **Switch:** 48 × 28, white with a dark dot when on. The whole row can be tapped.
- **Splash:** ring of 169 with its centre at 37 % of the height, RIZEN and "Rise. Focus. Become." below it
  (`assets/splash-name.png`), a line of 150, a soft white light in the corner, three dots at 116 and the version at
  47 from the bottom. The ring rises from the middle in 0.5 s, all of it takes 1.5 s, tap to skip. If the phone has
  animations switched off, nothing moves.
