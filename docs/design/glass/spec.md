# The look: glass and broadcast (ACK-610)

Chosen by the owner on 2026-12-29 after they rejected Clubhouse (serif numerals, brass and ivory plates, paper
sheets, boxes in boxes). It replaces Clubhouse on **every** screen, web and iOS. The ten pictures beside this file
are the target, drawn at 956 x 440 pt (an iPhone 18 Pro Max, landscape). Where they disagree: `geometry.md` first, then
this text, then the pictures; where a screen has no picture, extend these rules and stay quiet.

Later the same day the owner asked for more character, a better colour than the first accent, and exact placement.
Hence the gold, the cast (below) and `geometry.md`.

Pictures: `1-home`, `2-snow` (home on a bright course), `3-done` (a hole in one), `3b-over`, `3c-birdie`, `5-worlds` and
`6-world` have the cast; `4-play`, `7-map`, `8-shop`, `9-card`, `a-options` are the quiet screens. `cast` is every
character in its six poses.

## Ideas

1. **The course is the star.** It fills the screen. Nothing sits on a panel unless a finger or a glance needs it.
2. **One glass bar.** Each screen has at most one floating bar along the bottom, and its main action is the gold end
   of that bar. Everything else on the bar is a segment, split by a short slanted hairline. No boxes in boxes.
3. **Slanted heavy figures.** Every number is Barlow Condensed ExtraBold Italic. Big ones are very big.
4. **One accent.** Gold means: do this, or you earned this. Each world also has a tint (`WORLD_TINT` in `src/cast.js`),
   used only for the X of the wordmark, the ring round what is chosen, and the under par chip.
5. **Every world has a character, and it cares.** Numbers are things made of the world's stuff, and someone stands
   beside them. See The cast.

## Tokens

| Token | Value |
|---|---|
| ink | `#0D0E10` (the page, text on gold and on a tint) |
| accent, earned | gold `#FFC83D` |
| tint | one per world, `WORLD_TINT` |
| white | `#FFFFFF`; quiet text 62%, faint 38% (never for something you must read) |
| glass | `rgba(13,14,16,.62)`, blur 30, saturation 1.25; inner ring 1 px white 11%, inner top light 1 px white 16%, shadow `0 12px 34px rgba(0,0,0,.26)` |
| glass, no blur (low power, Reduce Transparency) | `rgba(13,14,16,.88)` |
| cell | `rgba(13,14,16,.44)` with the ring at 10%, on a blurred room |
| radii | bar and buttons 22, cards 18, map cells 14, switch 18 with a 14 plate, options sheet 30 |
| slant | 9 degrees: hairlines, the cut edge of the gold end, under par chips, progress ticks |
| hairline | 1.5 wide, white 20%, 18 clear of the bar's top and bottom |
| scrims over a picture | left: ink 50% to clear at 42% of the width; foot: clear at 60% to ink 35% |
| room (menus) | the course's picture, blur 26, brightness .42, saturation 1.25 |

Figures: `src/fonts/barlow-figures.woff2` (inlined in the page as base64) and
`ios/PuttX/Resources/Fonts/BarlowCondensed-ExtraBoldItalic.ttf` (PostScript name `BarlowCondensed-ExtraBoldItalic`).
Both hold only `0-9 + - / × . , : − –`, a space and the letters of
`PUTTX` and of golf's labels (`A E F H I L N O P R S T U X`); the app's also `B C D G K W Y`, for the names on home and in the gold market. Line height .8. Columns use `tnum`. Under 20 stage px
nothing is set. Thousands take a comma. "of" totals are smaller and at 55%, with no slash.

Players keep their four ball colours. Coins and gold balls keep their gold: they are things, not buttons.
Rooms and course colours come only from the pictures; the ten room dyes go.

## Parts

- **Button**: a glass square, 88 stage px, one line icon (stroke 2). Neighbours that belong together share one glass
  plate with a hairline between them. In the app what can be pressed stands on an edge, 4 pt of it (the gold key 5). Under the
  thumb the face goes down into its bed with a knock, and comes back up with a lighter one; the large ones of the main menu also
  lean to where they are touched, and are lit there. With Reduce Motion the light changes and nothing moves.
- **Bar**: 24 clear of the foot, side to side inside the safe area. The gold end is at the left on home (play) and at
  the right everywhere else (next). Its inner edge is cut at the slant.
- **Picture card**: the course's picture, a dark fade up from the foot, the number low on the left, stars low on the
  right. Chosen: a 3 px ring in the world's tint. Locked: desaturated and dimmed, with a lock.
- **Ticks**: progress is a row of slanted ticks, gold when done.
- **A score against par** is a slanted chip, coloured as on a leaderboard: see Scores, the way golf writes them.
- **Switch**: a dark track, the chosen side a gold plate with ink on it.
- **Stars**: gold when earned, white 34% when not.

## Scores, the way golf writes them

Asked for by the owner on 2026-12-29: exact to a golf scoreboard, and a hole's number and par must be plain at a glance.
Where this disagrees with the pictures, this wins.

- **Labels.** Golf's own scoreboard labels are allowed, and only these: `HOLE` `PAR` `SHOT` `OUT` `IN` `TOT` `THRU`, the
  units `FT` and `IN` right after a distance, and the letters `E` (even), `F` (finished), `T` (tied). Capitals, white 62%, at least 20 stage px, above its number or right
  before it, never alone. Nothing else is written: no player names, no "birdie", no "next".
- **The flag no longer means par.** Every flag-and-number pair that meant par becomes `PAR 3`. A hole is `HOLE 7`. In a grid
  or a row of eighteen the hole's number stands alone, since the row or the page is labelled. World and course keep the
  emblem and the course's number, set apart from the hole by a hairline: emblem 1 | HOLE 16 | PAR 5.
- **While playing**: three cells, `HOLE 3` | `PAR 2` | `SHOT 1`, label over number, the hole's number biggest. SHOT is
  the shot being played, as on television: 1 on the tee, still 1 while that ball rolls, 2 once it has stopped. The ticks
  under them are the shots par allows; shots past par are white outlines, not red.
- **Against par**: a true minus or a plus and the number, `-2`, `+1` (minus is U+2212), and `E` for even. Never 0, never a
  plus-or-minus. Under par is red, as on every leaderboard: white figures on a `#C8102E` chip. Even is `E` and over par is
  its number, both white on an ink chip with the hairline ring. Gold and the world's tint no longer mean under par.
- **Marks round a score** on a card: birdie a circle, eagle or better two circles, bogey a square, double bogey or worse
  two squares, par nothing. The figure stays white. A hole in one has the marks its par gives it, filled gold with ink.
- **The scorecard** reads as a paper one: a label column at the left, then 1 to 9 and `OUT`, below it 10 to 18, `IN` and
  `TOT`. Rows in order: `HOLE`, `PAR`, then the score (one row a player). OUT, IN and TOT have both the par and the score.
  An unplayed hole is blank, not 0 and not a dash.
- **A leaderboard** (pass and play): place, player, against par, `THRU`, total strokes, in that order. Lowest first. Ties
  share a place with a T: 1, T2, T2, 4. THRU is the last hole finished, `F` after the eighteenth.
- **Read aloud** stays in words: "hole 3, par 2, shot 1", "even par", "two under".

## Screens

- **Main menu** (iOS): the next hole's picture, moved aside for one column of buttons at the left, each with its name and under it
  what it is. Career, large and gold, with where it is; then the two that are one hole at a time, quick play (PICK ANY HOLE) and
  the hole of the day (NEW EVERY DAY: today's page of the calendar, what it pays, the days in a row, and a tick and NEW TOMORROW
  once it is played); then, lower, multiplayer (2-4 PLAYERS), Cosmic (9 RETRO HOLES) and Par 2 (18 EASY HOLES). In the corner who is
  playing, a button of its own (the character in a round window on its own sky, the name, SWITCH PLAYER: 16 stage px between them,
  and as much or more at either end), and off it the shop and options. The number is not there: it comes up as the lens goes on to
  career, which is the same place. The lens stays by the flag and the character, which stand clear of the buttons: the putt that
  plays itself is on the career screen only. The hole of the day is only here.
- **Players** (iOS): PICK A PLAYER. Three, each with a name and one of the ten characters, and a save of their own. A touch on a card
  makes the game theirs and goes back to the main menu, and the end of the plate under it says so: PLAYING with a tick, or SWITCH in
  gold. Erase and edit beside it.
- **Quick play** (iOS): PICK A HOLE. The ten worlds in one strip, the world's three courses and RANDOM on the top row, and the course's
  holes as on its map; what is closed has a lock. It opens on the course you last picked from, or else the one you are in. A touch
  plays the hole, what is scored counts as ever, next is the next of the course, and the way out is back here (HOLES). RANDOM is any
  hole that is open, never one of the last dozen, and next is another. Somebody new has only one open, so Par 2's are in it too.
- **Multiplayer** (iOS): how many, which course, play. Career is always for one.
- **Career** (Home on the web): the course's picture; the hole's number left of the flag and the character right of it, both the same way
  off from it. Top row: the wordmark, a hairline, the world's icon with the course, the flag with par; settings at the
  right, and the way into profiles beside it, showing the slot's number. The bar: play, the hole of the day, stars (to
  the worlds), players, wallet (to the shop). With two or more players the bar's play end shows their balls.
- **Hole complete**: when the ball has dropped and had its moment, the scene gives way to the course's picture. The
  strokes stand left of the flag, the chip above them at the left edge, the stars over the character. Under par three
  characters leap and confetti flies; par, one waves; over par, one slumps. Bar: the three challenges, coins, map, again,
  and next with its layout and number. Everything today's card can do stays (replay, mulligan, daily, the lost gold ball).
- **Worlds**: one way up (iOS; the web still has ten tiles). Each world is a slice of its first course's ground under its
  own sky, higher than the last by how hard it is, and a ball's flight in dots joins flag to tee: gold as far as it is
  played. You swipe along it and the lens climbs. The bar: the way up from the side (ten steps, gold as played; a finger
  on it goes there), the world's stars, how hard it is, and the way in. A gold pin stands on the flag of the world you are
  on. A closed world is its shape in the haze with a lock, and on the next one the holes until it opens.
- **How hard**: five slanted bars going up, white, as many as are filled. World 10 has a sixth that stands past the end.
- **World**: its three courses as three steps up through its sky, each over a plate: stars, the strokes against par (what
  it asks before it is played), how hard, and a tick a hole. The one with the next hole is larger and has the gold end.
- **Map**: every hole's picture from above fills its cell, with its number and par over it and its best and stars under it.
  A flame (on iOS with the word HARD) marks the course's hardest holes, a gold edge and foot the next one; a closed one is in shade.
- **Scorecard**: the course, its number and its character stand behind the card's top edge under their own sky.
- **Shop**: the picked item stands on a round of turf with a gold edge, under a softbox. A finger turns it, a tap tries it.
  Buying: the coins leave the wallet as it counts down, the item rises, and it lands with a ring and a first stroke.
- **Between screens**: the lens goes in to what was touched and out of it again, .32 s, and a touch on the way is taken.
  What two screens share (a world's ground) stays one thing in one place all the way. Reduce Motion: a fade.
- **Playing**: as `4-play`. The swing pad's contact line is gold. Every tool that exists today stays, in glass.
- **Options**: as pictured; on iOS also About, which has what an app for children must say of privacy, and the font's licence.
  The shop's stage and cards are dark (`#1B1D22`,
  `#23262C`), so gear is lit like a product photo.
- **Profiles, pass, party board, party card, tracker, gold market, hole intro, banners**: the same parts. Pass: the
  player's ball large over the dimmed course, one row of glass beneath. Boards and cards: rows like `9-card`.

## The cast

`src/cast.js` makes it all, in a studio of its own (never the hole's scene): `castArt({ w, text })` a number,
`castArt({ w, mood })` a character, `castArt({ w, mood, part: 'shadow' })` its shadow alone. `castOf(course)` says whose.
The web takes them when they are needed and keeps them; iOS has them as files (`scripts/export-cast.cjs`, 324 pictures and
`cast.json` in `ios/PuttX/Resources/Cast`). Both lay them over the same course picture:

- One unit is the height of a number. Over a picture shown W wide with the flag in the middle, the lens makes one unit
  `0.62 / (6 x .461) x W` = .2242 W, and the ground under the flag is .0976 W below the picture's middle. At 956 x 440
  that is a 206 to 214 number standing on y 313. `HERO_AT` has a metre of level turf on both sides of the flag.
- Middles stand 248 / 956 of the width either side of the flag. A character is .97 of a number tall as drawn.
- A picture is placed by its `left` (its middle) and `foot` (the ground), and grows from that point.

Motion, in seconds. `spring(x) = 1 - exp(-7.5x) cos(13x)`, `ease(x) = 1 - (1 - x)^3`.

- **Arriving**: the picture eases from 1.045 to 1 in 1.1. The number grows from the ground by `spring` at .15, the
  character leaps in at .45. On worlds each tile follows the last by .04.
- **Idle**: breathing, height 1 +/- .014 and width 1 -/+ .008 at 2.6 rad/s; a blink of .13 every 3.4; three quick
  waves every 5.2. Characters on one screen are out of step with each other.
- **A hop** of .7: crouch for .16 of it (height .87, width 1.09, pose hop), up and down a parabola (pose yay, stretched
  to 1.09 at both ends), land for .2 (.88 back to 1). The shadow stays down, shrinks and fades as the character rises.
- **Touch it** and it hops, with a sound. It is a button with a label, at least 64 / 88 both ways, and does nothing else.
- **Under par**: hops of 40, 24, 24 high, out of step, .55 as high after 3; a lean of +/- 4 degrees. Stars punch in from
  1.7 one after another from .75, .2 apart. The chip slides in at .45. Confetti from both sides of the flag, once.
- **Over par**: it lands idle, then at .9 sags into aww, swaying 2.5 degrees.
- **Reduce Motion**: everything is simply there in its last state. No breathing, blinking, hops or confetti.
- Idle motion moves layers, it does not draw the 3D again. It stops when the screen is covered or the app is not in front.

## Rules that still hold

No words on screen but the wordmark and golf's scoreboard labels (above). Targets at least 88 stage px (64 pt). Text at least 4.5:1 and graphics 3:1,
measured over the brightest course (snow, clouds, candy) and the darkest. Reduce Motion: no drift, no focus pull, no
slides. Blue never carries meaning. No em dashes in code or docs. The 3D courses, the sim and the rules do not change.

## The pictures

`heroStart` in `src/game.js` takes them: 96 looks through a real lens for iOS (`scripts/export-stills.cjs`), fewer on
the web, where each frame adds one, so home comes into
focus and then the picture rests as a still.
