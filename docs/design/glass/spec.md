# The look: glass and broadcast (ACK-610)

Chosen by the owner on 2026-12-29 after they rejected Clubhouse (serif numerals, brass and ivory plates, paper
sheets, boxes in boxes). It replaces Clubhouse on **every** screen, web and iOS. The ten pictures beside this file
are the target, drawn at 956 x 440 pt (an iPhone 18 Pro Max, landscape). Where this text and a picture disagree, the
picture wins; where a screen has no picture, extend these rules and stay quiet.

Pictures: `1-home`, `2-snow` (home on a bright course), `3-done`, `4-play`, `5-worlds`, `6-world`, `7-map`, `8-shop`,
`9-card`, `a-options`.

## Ideas

1. **The course is the star.** It fills the screen. Nothing sits on a panel unless a finger or a glance needs it.
2. **One glass bar.** Each screen has at most one floating bar along the bottom, and its main action is the lime end
   of that bar. Everything else on the bar is a segment, split by a short slanted hairline. No boxes in boxes.
3. **Slanted heavy figures.** Every number is Barlow Condensed ExtraBold Italic. Big ones are very big.
4. **One accent.** Lime means: do this, chosen, under par, earned. Nothing decorative is lime.

## Tokens

| Token | Value |
|---|---|
| ink | `#0D0E10` (the page, text on lime) |
| lime | `#D4FF3A` |
| white | `#FFFFFF`; quiet text 62%, faint 38% (never for something you must read) |
| glass | `rgba(13,14,16,.62)`, blur 30, saturation 1.25; inner ring 1 px white 11%, inner top light 1 px white 16%, shadow `0 12px 34px rgba(0,0,0,.26)` |
| glass, no blur (low power, Reduce Transparency) | `rgba(13,14,16,.88)` |
| cell | `rgba(13,14,16,.44)` with the ring at 10%, on a blurred room |
| radii | bar and buttons 22, cards 18, map cells 14, switch 18 with a 14 plate, options sheet 30 |
| slant | 9 degrees: hairlines, the cut edge of the lime end, under par chips, progress ticks |
| hairline | 1.5 wide, white 20%, 18 clear of the bar's top and bottom |
| scrims over a picture | left: ink 50% to clear at 42% of the width; foot: clear at 60% to ink 35% |
| room (menus) | the course's picture, blur 26, brightness .42, saturation 1.25 |

Figures: `src/fonts/barlow-figures.woff2` (inlined in the page as base64) and
`ios/PuttX/Resources/Fonts/BarlowCondensed-ExtraBoldItalic.ttf` (PostScript name `BarlowCondensed-ExtraBoldItalic`).
Both hold only `0-9 + - / × . , : − –`, a space and `P U T X`. Line height .8. Columns use `tnum`. Under 20 stage px
nothing is set. Thousands take a comma. "of" totals are smaller and at 55%, with no slash.

Players keep their four ball colours. Coins and gold balls keep their gold: they are things, not buttons.
Rooms and course colours come only from the pictures; the ten room dyes go.

## Parts

- **Button**: a glass square, 88 stage px, one line icon (stroke 2). Neighbours that belong together share one glass
  plate with a hairline between them.
- **Bar**: 24 clear of the foot, side to side inside the safe area. The lime end is at the left on home (play) and at
  the right everywhere else (next). Its inner edge is cut at the slant.
- **Picture card**: the course's picture, a dark fade up from the foot, the number low on the left, stars low on the
  right. Chosen: a 3 px lime ring. Locked: desaturated and dimmed, with a lock.
- **Ticks**: progress is a row of slanted ticks, lime when done.
- **Under par** is a lime slanted chip, **over par** a slanted outline, par is plain. A hole in one is lime at full size.
- **Switch**: a dark track, the chosen side a lime plate with ink on it.
- **Stars**: white on hole complete and in the map's cells, lime as a count.

## Screens

- **Home**: the wordmark (figures font, X lime), settings top right, the hole number at 186 pt with par and course
  beside it, the bar: play, the hole of the day, stars (to the worlds), players, wallet (to the shop). Profiles: keep
  the way in, as a second button beside settings showing the slot's number. The flag in the picture is plain.
  With two or more players the bar's play end shows their balls.
- **Hole complete**: no sheet. The strokes at 262 pt, the par chip, the stars, over the live course with the left scrim.
  Bar: the three challenges, coins, map, again, and the lime next with its layout and number.
- **Playing**: as `4-play`. The swing pad's contact line is lime. Every tool that exists today stays, in glass.
- **Worlds, world, map, shop, scorecard, options**: as pictured. The shop's stage and cards are dark (`#1B1D22`,
  `#23262C`), so gear is lit like a product photo.
- **Profiles, pass, party board, party card, tracker, gold market, hole intro, banners**: the same parts. Pass: the
  player's ball large over the dimmed course, one row of glass beneath. Boards and cards: rows like `9-card`.

## Rules that still hold

No words on screen but the wordmark. Targets at least 88 stage px (64 pt). Text at least 4.5:1 and graphics 3:1,
measured over the brightest course (snow, clouds, candy) and the darkest. Reduce Motion: no drift, no focus pull, no
slides. Blue never carries meaning. No em dashes in code or docs. The 3D courses, the sim and the rules do not change.

## The pictures

`heroStart` in `src/game.js` takes them: 96 looks through a real lens for iOS (`scripts/export-stills.cjs`), fewer on
the web, where each frame adds one, so home comes into focus and then rests as a still.
