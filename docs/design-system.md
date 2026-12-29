# design-system.md — Rizen

Source: the final Figma screens (Home, Workout Plans, Create Plan, Profile). Dark theme only in v1.
If the older "The RIZEN Design System" page (Milestone 3) says something else, the final screens win.

## Colour
| Token | Hex | Use |
|---|---|---|
| bg | #0B0F1A | App background |
| surface | #161B2A | Cards, text fields, chips |
| surface2 | #1F2638 | Fields inside a card, empty progress tracks |
| border | #2A3142 | Lines around cards and fields, dividers |
| borderFaint | #1A2130 | Line above the bar with the main button |
| primary (lime) | #C8FF3D | Only what to do now: main button, "Next" on the keypad, "Resume", the set to tick next. And the week strip on Home |
| progress (dawn) | #A9B8F5 | Progress and what you did: rings, bars, charts, ticked sets, days you trained. 35% as a line, 14% behind text |
| secondary (purple) | #7C5CFF | Rank, XP accents |
| flame | #FF6B35 | Streak, rest timer |
| amber | #E0A22A | First place, stars you give a workout |
| info (blue) | #4DA3FF | Streak freezes (on the same blue at 15%) |
| danger | #FF4D6D | Delete, log out (on the same red at 20%) |
| text | #FFFFFF | Primary text, what is selected or active, links |
| textSecondary | #9CA3AF | Secondary text |
| textSoft | #E5E7EB | The line about you on Profile |
| textTertiary | #5A637B | Placeholders, column names, inactive tabs |
| chartMuted | #647089 | Bars of a chart that aren't the one you look at (3.4:1 on a card) |
| navBar | #10141F | Bottom navigation, keypad |
| recordSheet | #12171F | The Record sheet |
| badgeDisc | #050C14 | The disc behind the icon of a badge |
| placeYou, placeFirst, placeOther | #3D4C96, #6B4708, #8593BC | The big number on a column of the leaderboard |
| hillFar, hillNear, sun | #141B30, #10162A, #A9B8F5 | The landscape behind the leaderboard and the first questions |

Text on lime: #0B0F1A.

**One colour, one meaning (Tarun, 27 Dec 2026).** Lime was on everything, so no button stood out. Now:
- Lime = do this now. One lime button on a page; the others are secondary or outlined.
  One exception: the ticks and the dot of the week strip on Home, because showing up is the brand.
- Dawn = progress and what you did. White = selected, active, or text you can tap.
- Flame = streak and rest timer. Amber = first place. Blue = streak freezes.
- Personal records are neutral: "PR" in white on surface2.
- Tags and numbers without one of these meanings stay grey or white.

This overrides the colours in the Figma screens. Sizes and layout still follow Figma.

**Gradients:** current plan card #1B2335 → #121726 and today's workout #28324A → #10141F, top to
bottom. Exercise tiles are diagonal, with #0B0F1A at 30% on top. The colour shows the muscle group:

| Chest | Back | Legs | Arms | Shoulders | Core |
|---|---|---|---|---|---|
| #2FD3B5 → #3B82F6 | #7C3AED → #4DA3FF | #FF6B35 → #FFC93C | #FF4D6D → #7C3AED | #5CC8FF → #2B4FC7 | #FFC93C → #FF6B35 |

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
| heading | 18 / 700 | "New Plan" |
| cardTitle | 16 / 700 | Card titles, main buttons |
| rowTitle | 15 / 700 | Names in a list, big choices |
| input | 15 / 500 | Text you type |
| body | 14 / 500 | "Log sets, reps and weight." |
| bodyStrong | 14 / 700 | Field names, small buttons |
| chip | 13 / 700 | "Chest" |
| caption | 12 / 500 | "Barbell · Chest" |
| captionStrong | 12 / 700 | "Day 4 of 6" |
| label | 12 / 700, uppercase, +1% tracking | "CREATED BY YOU" |
| tag | 10 / 700 | "ACTIVE", bottom navigation |

## Spacing and shape
- 4-pt grid: 4 · 8 · 12 · 16 · 20 · 24 · 32
- Corner radius: 8 (fields in a card) · 10 (exercise tiles) · 12 (number choices) · 14 (text fields,
  goal choices) · 16 (cards, main buttons) · 18 (current plan, sets card) · 22 (sheets) · 28 (Record
  sheet) · full (chips, small buttons)
- Tap target ≥ 48dp. Things drawn smaller, such as chips, get an invisible frame of 48.
- Screen padding: on tabs 16 for text and 8 for cards. On pages you open, 20.

## Components
- **Main button:** lime fill, dark text, radius 16, height 56, lime glow (0 6 20, 16%)
- **Secondary button:** surface, border. **Danger button:** danger text on danger at 20%
- **Small button:** pill, height 32–35. Lime fill for the main action ("Start"), else surface2 with a border.
  Switched on ("Added") = white with dark text
- **Round button:** 40, surface, border, one icon
- **Segmented control:** surface2 track, white active pill
- **Progress ring:** dawn stroke on surface2 track, straight ends, % or "2/4" in the centre
- **XP bar:** dawn fill, "3,250 / 4,500 XP" label
- **Chips:** pill, surface, border, height 34; selected = white fill, dark text
- **Choices (goal, days):** height 52, surface, border, grey text; selected = surface2, white
  border and white text. Not a white fill: several big ones would compete with the main button
- **Text field:** surface, border, radius 14, height 56, icon at the start
- **Card:** surface, radius 16, 16 padding. On pages you open it also has a border.
- **Sheet:** slides up from the bottom, surface, radius 22
- **Record sheet:** recordSheet, radius 28, dark shadow (0 −14 52, 72%). The page behind it is dimmed
  and blurred.
- **Set row (logger):** height 56, number fields 44 high on bg with a line of 1.5. The set to do now
  sits on surface2. Ticked = dawn numbers, faint dawn line, dawn check. The next one to tick
  has a lime ring. The set number
  is in a circle of 28 and an open check is a filled circle of 32, both on surface2. Below the rows:
  "Add Set" and "Remove Set" as outlined buttons of 48.
- **Keypad:** keys 52 high on surface2, radius 12. + and − in white text, "Next" as a lime key
- **Rest bar:** surface, flame line on top that gets shorter, big numbers, two buttons of 48
- **Number cards (summary):** two in a row, small grey name above a white stat.
- **Streak (Home):** flame in a circle of 32 (flame at 16%), number in stat. Without a
  streak the flame is grey, next to "Best 33".
- **Streak sheet:** opens from the streak on Home. Now and Best, then a card with the freezes you have left:
  a circle of 32 for each of the 2, blue if you have it, grey if not. Home itself doesn't count freezes.
- **Week strip (Home):** on the background, right below your name and streak, as on the Stats page in
  Figma. 7 columns of 38, Monday first: letter (14 / 700, grey), then a circle of 28. Today = white letter
  with a lime dot of 5 above it. Workout done = lime with a dark check, made up on a rest day =
  lime outline with a check, rest = moon on surface2, freeze = blue snowflake, moved to the next rest day =
  arrow, still to come = outline, missed = only a small dot. Opens History.
- **Bar chart (Steps):** bars 24 wide, rounded 4 at the top, on one thin line. One dawn bar, the others in
  chartMuted. The number of that bar is written above the chart, tap another bar to see its own.
- **Calendar:** 7 columns of at least 48. Day with a workout = dawn circle of 36, today = white outline
- **XP card (summary):** "+325 XP" as a dawn title in the centre, below it one line for each reason
- **Level card (Home):** below the week strip. Ring of 72 with the number exactly in
  the middle and LEVEL (6 / 700) right above it. 6 between name, XP and bar. The name of
  your rank, XP bar, and the emblem of the rank (70). Before the first workout:
  "Do a workout to unlock your rank" and a faint Iron emblem with a lock. Opens "XP and Ranks".
- **Rank emblem:** the six pictures from Figma in `assets/ranks/`. Not reached = 35 %, with a lock.
- **Daily cards (Home):** two of the full width, one below the other. Name in grey, the number as display,
  on the right white "Log today", or grey once you did. Below it the weight line (112 high) or the steps bar.
- **Steps page:** "Stop typing your steps" with one lime button until the phone counts. After that the
  number field is only there for days nobody counted, or that you typed yourself.
- **Weight line:** 7-day average in dawn (2.5), what you logged as grey dots, the day you look at with a
  white ring. Thin lines at round weights with the number on the left, dates below. Shows at least 2 kg. Never red or green, and no
  word about good or bad.
- **Profile header:** page name, search and settings, then the cover (127 high, edge to edge) with the
  avatar of 80 over its lower edge. Name (20 / 700) with a white "LVL 6" pill, one line about you,
  "Current Split" pill (27 high), two buttons of 40 on surface, radius 10.
- **Avatar:** dark initials on silver, #E3E8FA → #8494D8, like the ring of the logo, 80 on Profile and 50 in Settings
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
- **Leaderboard:** a landscape before sunrise, with the ring of our logo coming up behind the hills. Everybody
  stands on a column that climbs to the right: the closer to your own goal, the higher. Others are 104 wide in
  slate, you are 134 wide in dawn with a white "You", first place is amber. On the column: name, place, "4 of 5".
  You start in the middle. The columns fade into the page and rise once, one after the other (0.4 s).
  Alone in a group: two dashed columns that say "Invite".
- **Today (in a group):** card with radius 28. Awake in colour with a dawn check = trained today. Grey and asleep =
  not yet, with a small "Nudge" below it, afterwards "Nudged". No red, and nothing about missed days.
- **A nudge you got:** looks like a message: the character of your friend and a bubble on surface2.
- **Characters:** 12 gym animals of our own, drawn like stickers with a light outline, each awake and asleep.
  `assets/characters/` has the PNGs the app uses (360 × 360) and `assets/characters/svg/` the drawings. To change
  one: open the SVG in Figma, export it as a PNG of 360 × 360 with the same name. Asleep = grey (72%) and darker (74%).
- **Group pictures:** round, 8 white icons on the gradients of the muscle groups, 4 in a row
- **While something loads:** grey shapes in the place of what comes (`Skeleton.tsx`), not a spinner on an empty page
- **First questions:** one question on a page. On top the landscape of the leaderboard, at most 36% of the height,
  with our ring of up to 148 in the middle: with each answer it climbs from behind the hills (0.7 s) and gets
  brighter, until it is all there on the last page. Over it Back, five dawn bars and "Skip". Then the question as
  display, one grey line and the answers. The next page comes in from the right by 32 (0.24 s), Back from the left.
  Without movement if the phone has animations switched off.
- **Big choice:** an answer with a page for itself. At least 72 high, surface, border, radius 16: cardTitle and what it
  means for you in grey. Chosen = surface2, white border and a check, as on the small choices.
- **First week:** the picture (56) and name of the plan, then one line for each workout: "Today", "Fri", "Mon" and
  its name, with the muscles below it as long as there are no more than 4.
- **A page that breaks:** "This page didn’t open", that everything you logged is saved, "Try again" and "Go back". Only
  that page: the tab bar and the other pages stay (`PageError.tsx`).
- **Asking for statistics (end of the summary):** a normal card with "No thanks" and "Yes, that’s fine" next to each
  other, both secondary. Nobody gets pushed to say yes, and the lime button stays "Done".
- **Sign-in:** the ring (120) in the centre, title, one grey line, then the form. Google is a pill on
  surface2 below "OR".
- **Page header:** round back button and a centred title. Settings has a plain arrow and a big title.
- **Solid icons:** play, bolt, flame and the ones in Settings are copied from Figma into
  `src/components/SolidIcons.tsx`. All other icons are lucide outlines.
- **Settings row:** height 56, solid icon of 24, cardTitle, the current choice in grey, white chevron, faint
  line below it. Opens a sheet or a page.
- **Switch:** 48 × 28, dawn with a dark dot when on. The whole row can be tapped.
- **Bottom nav:** 5 tabs; Record in the centre; active = white icon and label
- **Splash:** ring of 169 with its centre at 37 % of the height, RIZEN and "Rise. Focus. Become." below it
  (`assets/splash-name.png`), a line of 150, a soft lime light in the corner, three dots at 116 and the version at
  47 from the bottom. The ring rises from the middle in 0.5 s, all of it takes 1.5 s, tap to skip. If the phone has
  animations switched off, nothing moves.
