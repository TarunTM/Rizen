# design-system.md — Rizen

Source: Figma › "The RIZEN Design System" (Milestone 3). Dark theme only in v1.

## Colour
| Token | Hex | Use |
|---|---|---|
| bg | #0B0F1A | App background |
| surface | #141927 | Cards |
| surface2 | #1B2230 | Inputs, nested cards |
| border | #242B3D | Dividers, strokes |
| primary (lime) | #C8FF3D | Main CTA, active tab, progress |
| secondary (purple) | #7C5CFF | Rank, XP accents |
| flame | #DF6032 | Streak, alerts |
| amber | #E0A22A | Badges, warnings |
| text | #FFFFFF | Primary text |
| textSecondary | #9AA3B5 | Secondary text |
| textTertiary | #5C6677 | Hints, disabled |

Text on lime buttons: #0B0F1A.

## Typography (Inter)
| Style | Size / weight | Example |
|---|---|---|
| display | 34 / 700 | "Rise." |
| title | 22 / 700 | "Push Day" |
| stat | 26 / 700 | "3,250 XP" |
| body | 15 / 400 | "Log sets, reps and weight." |
| label | 12 / 600, uppercase, +8% tracking | "TODAY'S WORKOUT" |

## Spacing and shape
- 8-pt grid: 8 · 16 · 24 · 32
- Corner radius: 10 (chips) · 14 (inputs, buttons) · 18 (cards) · 22 (sheets)
- Tap target ≥ 48dp. Screen padding 16.

## Components
- **Primary button:** lime fill, dark text, radius 14, height 52
- **Segmented control:** surface2 track, lime active pill
- **Progress ring:** lime stroke on border-colour track, % in the centre
- **XP bar:** lime fill, "3,250 / 4,500 XP" label
- **Chips:** surface2, radius 10; selected = lime outline
- **Card:** surface, radius 18, 16 padding
- **Bottom nav:** 5 tabs; Record in the centre; active = lime icon and label
