# PuttX Clubhouse: the final build spec

Status: ready to build. This supersedes `clubhouse/spec.md` wherever they differ. Sources: `clubhouse/spec.md`
(the winner), `judges.md` (the grafts, folded in below), the live game at 882efdcb.

- **Pictures:** `final/frame-01-home.jpg` to `final/frame-14-shop.jpg` (1800x1050 of a 1200x700 stage).
- **Live source:** `final/mockup.html`. Self-contained; open it plain for every frame or with `#map`, `#done` and so
  on for one. Its `<style>` holds these tokens and components, its `I` table holds every glyph path, `F.<name>` holds
  each layout. Copy geometry and paths from there. **If text and mockup disagree, this text wins.**
- **Icons:** `final/icon.svg` (crest), `final/favicon.svg` (16 to 32 px mark).

3D pictures in the mockup are real renders of the game; hole layouts are real `holeMapSvg` output. Mocked by hand:
the trail in the market preview and the ten market item drawings.

---

## 0. The idea, and what must not change

A members' clubhouse at a very good course: deep green rooms, paper scorecards, engraved brass, one serif. The metal
look (gunmetal plates, chrome logo, neon silhouettes) leaves every menu, HUD, card and the shop.

Two warnings from the judges shape everything:

1. **"A flat green spreadsheet."** So every menu shows the actual game. Home is a live course. World cards, course
   plaques and room backgrounds are renders of real holes. The map draws all 18 real layouts.
2. **"Ten worlds that all look the same."** So each world has its own dyed room, engraved medal and pictures (section 3).

Hard constraints, unchanged: zero words on screen (numerals and symbols only; the logo is the exception), 88 stage px
targets, one offline file with system fonts and inline SVG only, `prefers-reduced-motion`, 60 fps on an iPad, no em
dashes, 3D courses and the sim untouched. Every hole still finishes; stars and bests only go up.

Stage is 1200x700 px, scaled to fit. All numbers below are **stage px** unless marked.

---

## 1. Tokens

### 1.1 CSS (replaces both `:root` blocks in `src/shell.html`)

```css
:root {
  /* green: rooms, primary buttons */
  --green-950: #081D15; --green-900: #0E2A1F; --green-800: #133628; --green-700: #1B4532; --green-600: #24573F; --green-500: #2F6B4E;
  /* ivory: text on dark, paper */
  --ivory-50: #FBF8EF; --ivory-100: #F5F0E1; --ivory-200: #EAE2CB; --ivory-300: #D9CDAB; --paper-cell: #FDFBF4; --paper-low: #EFE8D4; --track: #E7DFC8;
  /* ink: text on paper */
  --ink-900: #17231C; --ink-700: #34443A; --ink-500: #57635A;
  /* brass: the one accent */
  --brass-200: #F2E2B4; --brass-300: #E6CC8C; --brass-400: #D4B46C; --brass-500: #B8934B; --brass-600: #7E6029; --brass-700: #5E4620;
  /* scores and changes only */
  --claret-500: #A5333F; --claret-300: #F29086; --rise: #9FD7B0; --fall: #E9A3A0; --best: #F4DDA0; --next: #FFF4D6;
  /* players 1 to 4 */
  --p1: #F3EEE0; --p2: #E0B44E; --p3: #B93A45; --p4: #3A6A9F;
  /* glass over 3D and over rooms */
  --smoke: rgba(11, 17, 14, .80); --smoke-solid: rgba(11, 17, 14, .92); --smoke-line: rgba(230, 204, 140, .34); --smoke-top: rgba(255, 255, 255, .10);
  --rule: rgba(94, 70, 32, .22); --rule-strong: rgba(94, 70, 32, .42); --scrim: rgba(5, 14, 10, .74);
  /* faces: two stops, never more */
  --brass-face: linear-gradient(#E9CF92, #CDA862); --green-face: linear-gradient(#24573F, #1B4532);
  --paper: radial-gradient(130% 120% at 50% 0, #FDFBF4, #F5F0E1 62%, #EFE8D4);
  /* the room: overridden per world, section 3 */
  --room-hi: #24573F; --room-mid: #133628; --room-lo: #081D15;
  --room: radial-gradient(120% 100% at 50% -12%, var(--room-hi), var(--room-mid) 46%, var(--room-lo) 100%);
  /* radii */
  --r-xs: 4px; --r-sm: 8px; --r-md: 14px; --r-lg: 18px; --r-xl: 24px; --r-pill: 999px;
  /* elevation */
  --e1: 0 1px 0 rgba(94, 70, 32, .16), 0 2px 5px rgba(23, 35, 28, .10);
  --e2: 0 2px 6px rgba(4, 12, 8, .26), 0 10px 26px rgba(4, 12, 8, .30);
  --e3: 0 8px 18px rgba(4, 12, 8, .32), 0 30px 80px rgba(4, 12, 8, .52);
  /* type */
  --serif: ui-serif, "New York", "Iowan Old Style", Charter, "Bitstream Charter", "Palatino Linotype", Palatino, Cambria, Caladea, "Noto Serif", serif;
  /* motion */
  --ease-out: cubic-bezier(.2, .7, .2, 1); --t-press: 90ms; --t-state: 180ms; --t-card: 260ms; --t-sheet: 280ms;
}
```

Delete every `--v-*`, `--metal`, `--steel`, `--acc*` token once nothing uses it (step W8). `--green-500` is only for
hole drawings on dark. No blue except ball 4, world dyes and water in hole drawings.

### 1.2 Type

One family, `--serif`, everywhere. `font-variant-numeric: lining-nums tabular-nums` on `#stage`. Georgia is not in the
stack: its old-style numerals wobble.

| Role | Size / line | Weight |
|---|---|---|
| Score on the done card | 112 / 1 | 700 |
| Ball on the pass screen | 128 / 1 | 700 |
| Hero numerals (options players, done relative) | 58 to 60 / 1 | 700 |
| Card totals, course number | 48 to 56 / 1 | 700 |
| HUD strokes, home course number | 42 to 44 / 1 | 600 to 700 |
| Chips | 32 / 1 | 600 |
| Card tags, wallets' second value | 26 to 28 / 1 | 600 |
| Table cells, denominators, subtotal | 20 to 22 / 1 | 500 to 700 |

**Nothing is smaller than 20.** Thousands use U+202F (thin no-break space): `1 240`. Denominators are `/ 54` at 22,
weight 500, 72% opacity on dark or `--ink-500` on paper. Relative scores use U+2212, `+n` and `±0` (section 7.2).

### 1.3 Spacing

Unit 4. Edge margin 24. Top bar is y 24 to 112 (88 high), gaps 12. Content starts at y 126 to 136 and ends by 676.
Card inner padding 16 to 32. Joined controls use a 1 px `--smoke-line` rule inset 14.

### 1.4 Motion

| What | Motion |
|---|---|
| Press | `scale(.96)`, 90 ms, all buttons; face brightness .94. No translate, no shadow change |
| Scene change | existing `#wipeEl` recoloured `--green-950`; content fades 0 to 1 over 180 ms |
| Sheet (options, tracker) | rises 24 px and fades, 280 ms `--ease-out`; scrim fades 180 ms |
| Done card | rises 40 px and fades, 280 ms, starts 350 ms after the ball drops |
| Stars | opacity 0 to 1 and scale .8 to 1, 260 ms, at 250 / 400 / 550 ms (matches the existing sounds) |
| Values (strokes, wallet) | old one leaves up 10 px, new one enters from below, 180 ms |
| Segments | selected plate slides, 180 ms |
| Grid entrance | fade and 12 px rise, 260 ms, 30 ms stagger, 300 ms total cap |
| Current course ball | drops once, 14 px, 400 ms, then rests. **No endless hopping, glinting or pulsing anywhere** |
| Pass ball | outer ring breathes scale 1 to 1.04, 2.4 s; the only loop, because it is waiting for a tap |

Under `prefers-reduced-motion: reduce` everything above is instant: no transform, no stagger, no loop, home shows a
still frame. No bounce curves (`1.6` overshoots go).

### 1.5 Contrast, measured

WCAG 2 ratios computed by script from the hex values. Glass is measured over **pure white**, worse than any snow.

| Pair | Ratio | Need |
|---|---|---|
| ink-900 / ink-700 / ink-500 on paper-low | 13.27 / 8.44 / 5.14 | 4.5 |
| ink-500 on segment track / on best wash | 4.73 / 4.70 | 4.5 |
| claret-500 on paper-low / on best wash | 5.46 / 4.99 | 4.5 |
| ink-900 on best wash | 12.13 | 4.5 |
| brass-600 glyph on paper-low / best wash | 4.78 / 4.37 | 3 |
| green-600 stat pip on paper-low | 6.84 | 3 |
| green-900 on the darkest brass stop | 6.84 | 4.5 |
| ivory-50 / brass-200 on the lightest green stop | 7.88 / 6.50 | 4.5 |
| ivory-50 / brass-300 on green-900 | 14.44 / 9.77 | 4.5 |
| ivory-50 / ivory-200 / brass-300 on smoke | 9.85 / 8.09 / 6.66 | 4.5 |
| rise / fall / claret-300 on smoke | 6.39 / 5.09 / 4.54 | 4.5 |
| ivory-50 at 72% on smoke | 6.02 | 4.5 |
| ink-900 on balls 1, 2 | 14.01 / 8.35 | 4.5 |
| ivory-50 on balls 3, 4 | 5.27 / 5.28 | 4.5 |
| focus ring: brass-300 on green-950 / green-900 on paper | 11.18 / 12.53 | 3 |
| ten world rooms: ivory-50 on `hi`, lowest (world 4) | 6.33 | 4.5 |
| ten world rooms: brass-200 emblem on `hi`, lowest (4) | 5.23 | 3 |
| ten world rooms: ivory 72% on `mid`, lowest (4) | 6.68 | 4.5 |
| ten world rooms: brass-300 on `lo`, lowest (5) | 11.08 | 4.5 |

Rules that follow from the numbers:

- `--smoke` never goes below .80 alpha (.72, as first proposed, was not kept).
- brass-500 on paper is 2.77: a decorative border only. Anything brass that carries meaning on paper is brass-600.
- Empty star outlines (1.9) and locked cards are deliberately quiet; the lock glyph carries the state.

---

## 2. Base components

Build these as CSS classes and small string helpers in `game.js`, next to `STAR_SVG`. **One sprite:** a hidden
`<svg id="sprite">` right after `<body>` with a `<symbol id="g-NAME" viewBox="0 0 32 32">` per glyph, and
`const I = (n, s = 36) => '<svg class="ic" ...><use href="#g-' + n + '"/></svg>'`. Paths come from table `I` in the
mockup. Glyphs are stroke 2, round caps, no fill, `currentColor`; class `s` parts are filled.

| Component | Spec |
|---|---|
| **Icon button** `.btn` | 88x88, `--r-lg`, `--smoke`, inset 1 px `--smoke-line`, inset top 1 px `--smoke-top`, `--e2`; glyph 36 ivory-50 |
| **Paper button** `.btn.paper` | 88x88 on paper: `linear-gradient(#fff, #F6F1E3)`, inset 1 px `--rule-strong`, `--e1`; glyph ink-700 |
| **Primary** `.btn.go` | on paper: `--green-face`, brass-200 content. On dark: `--brass-face`, green-900 content |
| **Play disc** | circle, `--green-face`, brass-200 play glyph; sits inside a brass row, not its own target |
| **Chip** `.chip` | 88 high, `--r-lg`, smoke, padding 0 22, gap 12, 32 px numerals. Not tappable |
| **Joined capsule** | one smoke plate, two or three 88x88 buttons (transparent), 1 px rules between. Buttons keep their own ids |
| **Badge** | min 36x36 pill, brass-300, green-900 numeral 22/700, 3 px green-900 ring; offset -8/-10 from the corner. Hidden never: a count of 1 is shown quiet (ivory 16% fill, ivory text, no ring) on home, normal elsewhere |
| **Hole column** `hc(n, par)` | two stacked cells, `--r-md`, 3:2. Number on `--brass-face` in green-900 700; below, flag glyph and par in ivory on green-900. `.inv` for use on brass: number on green-800 in ivory, par on ivory 62% in green-900 |
| **Medal** `medal(w, s)` | circle, `radial-gradient(circle at 50% 22%, room-hi, room-lo)`, rings 1.5 brass-400, 4 dark, 5 brass 55%; emblem at .56 of the size, brass-200 |
| **Star** | 24 grid, rounded joins; filled `#EFD592` to `#C39A4C` with a 1 px `#7E6029` edge; empty is a 1.6 outline of `currentColor` at 38% |
| **Coin / gold ball / token** | `coin()` brass disc with a pin flag; `gold()` dimpled gold ball; `tok()` green poker chip with the rewind arrow. In the mockup |
| **Ball** `partyBall(p, size)` | flat player colour plus inset light and shade; numeral at .54, ink-900 on 1 and 2, ivory-50 on 3 and 4. Under 30 px: no numeral, order and count carry it |
| **Score mark** `mark(score, par)` | par: plain. One under: 2 px claret circle, claret numeral. Two or more under: double circle. One over: 2 px ink box. Two or more over: double box. **An ace: filled brass disc**, green-900 numeral. Keep classes `mk b e o d`, add `a` |
| **Segment** | track `--track`, `--r-lg`, padding 6, gap 6, inner shadow. Selected plate `--green-face`, ivory. Others ink-500. On dark: track `rgba(4,12,8,.5)`, selected `--brass-face` with green-900 |
| **Paper sheet** | `--paper`, `--r-xl`, `--e3`, inset 1 px white edge, 5% feTurbulence grain as an inline data URL. Header band: room gradient, 2 px brass-400 rule under it |
| **Award pill** | 52 high, green-800, inset 1.5 px brass-400, brass-200 `+n` 28 |

### States, everywhere

| State | Rule |
|---|---|
| Pressed | `.btn:active, .card:active`: scale .96 and brightness .94 |
| Focused | `:focus-visible`: `outline: 3px solid var(--brass-300); outline-offset: 3px; box-shadow` gains `0 0 0 3px var(--green-900)` between. Visible on paper and on 3D |
| Selected / current | 4 px brass-300 ring, then 3 px dark ring. Never colour alone: a tick, a ball or a play glyph too |
| Locked | desaturated picture under the room dye, lock glyph, numeral stays. Tap still plays `boink` and shakes 6 px (still under reduced motion) |
| Disabled | 45% opacity, `aria-disabled`; only used for the pager's ends and a buy that cannot be afforded |
| Hover (mouse) | brightness 1.06 only |

### Glass fallback

`backdrop-filter: blur(14px) saturate(1.1)` only on HUD and home plates, at most eight at once. Inside
`@supports not (backdrop-filter: blur(1px))` and under `.lowfx` on `#stage`, `--smoke` becomes `--smoke-solid` and the
filter goes. Set `.lowfx` when the frame loop averages under 50 fps over 2 s on a hole; it stays for the session. Menus
over a room never blur: the plate is over a gradient already.

---

## 3. What each world brings

Three layers, all quiet, none a silhouette or a neon colour.

**a. The room.** `setRoom(w)` writes `--room-hi/mid/lo` on `#stage`. Used by the `world`, `map` and `card` scenes, by
medals, and by each `.wcard` locally. Home, options, profiles and shop stay club green (row 0).

| World | hi | mid | lo | Emblem |
|---|---|---|---|---|
| 0 club | `#24573F` | `#133628` | `#081D15` | none |
| 1 construction | `#66501C` | `#3B2E12` | `#1A1408` | cone |
| 2 desert | `#7A3F22` | `#472313` | `#1F0F08` | saguaro |
| 3 jungle | `#2C6336` | `#183A20` | `#0A1C0F` | stepped temple |
| 4 snow | `#2F617C` | `#193A4C` | `#0A1B25` | peak |
| 5 pirate | `#1F6470` | `#113B43` | `#071D22` | anchor |
| 6 volcano | `#74302A` | `#421B18` | `#1C0B0A` | volcano |
| 7 haunted | `#51407E` | `#2E244B` | `#141022` | keep |
| 8 space | `#343C86` | `#1C2150` | `#0B0D24` | ringed planet |
| 9 candy | `#84375E` | `#4C1F36` | `#220D18` | wrapped sweet |
| 10 castle | `#35579B` | `#1E335F` | `#0C162B` | crown |
| 98 classic, 99 bonus | club green | | | windmill, bolt |

**b. The emblem.** Monoline glyphs `w1` to `w10`, `w98`, `w99`, struck in brass on a medal. They replace `look.icon` in
menus only; `lookOf(w).icon` stays in the data for anything in 3D.

**c. The window.** A real render of one of the world's holes. This is what keeps the menus alive.

`courseStill(c)` in `game.js` returns a cached 720x420 canvas or `null`. It follows `studioShot` in `shop.js`: same
renderer, saved and restored viewport and scissor, `drawImage` out.

- Build the hole with `buildHoleScene`, hide putter, ball and aim aids, place the camera, render once, copy.
- Camera: `c = ` centre of the floor box, `e = ` its larger side, `d = max(2.6, e * r)`; position
  `c - dir(aim + yaw) * d`, height `.9 + e * h`; look at `c`; the aim camera's fov. **Call
  `camera.clearViewOffset()` first and restore after** (`setHand` sets it to +60 or -60 for the hand), or that offset leaks in.

| World | Hole | yaw | r | h | | World | Hole | yaw | r | h |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1-18 | .50 | .50 | .34 | | 6 | 6-18 | .55 | .62 | .42 |
| 2 | 12-8 | .62 | .50 | .30 | | 7 | 7-18 | .75 | .50 | .28 |
| 3 | 3-18 | .55 | .42 | .30 | | 8 | 8-18 | .50 | .52 | .32 |
| 4 | 4-18 | .60 | .60 | .33 | | 9 | 9-18 | .60 | .62 | .40 |
| 5 | 5-18 | .62 | .60 | .36 | | 10 | 10-18 | .60 | .62 | .42 |

Any other course: its own 18th hole (bonus: 9th) with yaw .6, r .55, h .34.

- **Budget.** A build was measured at roughly 150 to 550 ms on a loaded Mac, with first ones up to 4 s. So: only in menus,
  one per idle slot (`requestIdleCallback`, else `setTimeout`), at least 600 ms apart, first one 400 ms after the scene
  settles, never within 300 ms of a touch, never while a hole is live. Order: what is on screen, open before locked.
- **Cache.** Memory, then IndexedDB store `stills`, key `BUILD_ID + ':' + c`, JPEG .8 blobs; drop other build ids. If
  IndexedDB fails, say nothing and carry on.
- **Until it exists** the window shows `--room` with the emblem at 96 px, brass-200 at 60%. When it lands it fades in over
  260 ms. Every layout must look finished in that state: test it.
- It replaces the scene the title was flying over, so set a dirty flag that makes `showTitle` rebuild its hole.
- Room backgrounds on `world`, `map`, `card`: the same still, `blur(9px) saturate(.9)`, under
  `linear-gradient(room-mid 74%, room-lo 94%)`. Blur once into a canvas, not with a live filter.

`#backdrop` keeps its element; `paintBackdrop` now draws only the room (gradient plus blurred still) when the scene or
still changes. `paintWorld`, `TITLE_ACCENT`, `backdropLoop`'s timers and the live card canvases are deleted.

---

## 4. Scenes

Boxes are `left, top, width, height`. "Keep" lists the ids that tests or code click or read: they must survive with the
same meaning.

### 4.1 Home, `#title` (frames 01, 02)

The 3D flyover runs full-bleed, throttled to 30 fps; reduced motion renders one frame. Over it, a shade:
`linear-gradient(90deg, rgba(8,20,14,.93), rgba(8,20,14,.80) 34%, rgba(8,20,14,.18) 58%, transparent 74%)` plus a bottom
fade to `rgba(4,12,8,.55)` from 62%. The flyover hole is the hole you would carry on with, so home changes as you
progress. Shift the view so the subject sits right of x 600 (`setViewOffset`, x offset -230 stage px; `setHand` puts its own offset back when a hole starts).

| Element | Box | Content |
|---|---|---|
| `#metalLogo` (keep id, keep `data-logo`) | 52, 42, 420x112 | "Putt" as one path (PT Serif Bold outline, already in the mockup as the wordmark path) in ivory-50, then the X drawn as two crossed brass putters with claret grips. No live text, no font dependency |
| `#titleGo` | **48, 176, 496x144** | brass row: play disc 92, world medal 48 and course numeral 42, the next hole's real layout 100, inverted hole column 78x100 |
| `#homeCourses` (new) | 48, 334, 496x90 | map medal, star, `204 / 1 620`, chevron. Opens `#worlds` |
| `#homePlayers` (new) | 48, 436, 496x90 | users medal, four ball places filled to the count, count badge, chevron. Opens `#settings` |
| `#homeShop` (new) | 48, 538, 496x90 | bag medal, coin total, gold-ball total. Opens `#shop` |
| `#homeProfile` (new) | 988, 24, 88x88 | medal with the slot numeral. Opens `#profiles` |
| `#homeSet` (new) | 1088, 24, 88x88 | gear. Opens `#settings` |
| `#dailyBtn` | 704, 564, 472x108 | brass calendar tab 96 wide with the day of the month, that hole's world medal, hole column 68x84, flame and streak, seven dots, play disc 60 |

- `#titleGo` is 144 high because the ui-check asks for a rendered 120 px at 1024 wide (144 x .853 = 122.9). Do not
  shrink it.
- **Fresh install** (no save): the row shows play, world 1, hole 1; it opens `#profiles`, as today. **Everything done:**
  it shows the last course played, hole 1.
- **Two or more players** (frame 02): it becomes the tee-off row. The layout is replaced by the players' balls (50, overlapped
  12), the hole column shows hole 1 of the current course, and it starts a party round there.
- Daily done today: the play disc becomes a tick on green-face and the dot fills. No streak: flame and `0`.
- `#titleStrip` stays in the DOM, `hidden`, until nothing calls `renderTitleStrip`; then both go.
- Do not move `#setBtn` or `#shopBtn` here: the shop and ui checks look for them inside `#worlds`.

### 4.2 Options, `#settings` (frame 03)

Move `#settings` out of `#worlds` to a direct child of `#stage` (z-index above scenes) so home, worlds and the map open
the same sheet. Scrim `--scrim`; tapping it closes. Panel `#setPanel` 150, 78, 900x544.

- Header band 104 high: gear 42 in brass-300, a fading brass hairline, `#setClose` (tick, brass, 88x88 at right 8 top 8).
- **Players first.** Users glyph 46 in brass-600, then a segment 764x176: `#partyN1` to `#partyN4`, each a numeral 58 over
  its balls (26). `role="radiogroup"`, `aria-checked`.
- Rule at y 340, then three segments 260x124, 28 apart:
  - `#soundBtn`: **one** button, both states drawn (speaker, muted speaker), selected plate slides. Keep the `.off` class: tests
    toggle it.
  - `#neonSet`: one button, sun and moon. Keep `.on`.
  - `#handL`, `#handR`: two buttons, a pad drawn on the left or right of a screen. Keep `.on`.
- Changing the count during a round applies to the **next** round only; the round in play is not touched.
- The count is saved with the profile. That is a save-shape question owned by the multiplayer branch: use its field.

### 4.3 Profiles, `#profiles` (no frame)

Stays a full scene. Club green room. `#profilesBack` 24, 24. Three `.pcard` paper cards 328x452 at left 72 / 440 / 808
(existing `x`), top 136.

- Used: green spine across the top 72 high with the slot numeral 44; the player's own ball 132 centred at y 170; star
  total 36 and coin total 28 on one line at y 300; furthest world as a 56 medal with its numeral at y 352. `.last` gets the
  selected ring.
- Empty: paper at 60%, dashed 2 px `--rule-strong` inner border inset 14, plus glyph 72 in brass-600.
- Under each used card at y 600: `.bin` 88x88 paper button (x + 50) and `.cont` primary 146x88 (x + 146) with play glyph and
  `.hn` hole numeral. `.bin.armed`: claret-500 fill, ivory glyph, shakes once, disarms after 3 s as today.
- Keep: `#profileRow`, `.pcard`, `.empty`, `.last`, `.bin`, `.armed`, `.cont`, `.hn`.

### 4.4 Worlds, `#worlds` (frame 04)

Top bar: `#worldsHome` 24; `#classicBtn` 124, 190 wide (windmill medal 52, `18`, stars); `#bonusBtn` 326, 190 wide (bolt
medal, `9`, stars); star chip 528 with `n / 1 620`; `#mapWallet` right edge 976; `#shopBtn` 988; `#setBtn` 1088.

`#worldGrid`: five by two of `.wcard` 216x262 at left `24 + 234k`, top 130 and 410. Each: still 216x184, 2 px brass-400
rule, foot 80 in the world's own room gradient; medal 64 over the rule at left 14; numeral 26 under it; right side star
total 28 over three 22x6 pips, one per course finished. Inset 1 px brass at 50%.

- Current world (holds the next hole): selected ring.
- Locked: still grayscale and dimmed under `room-mid` at 62%, emblem at 60%, lock glyph 28 instead of stars. **The dye stays
  readable**, so the locked half of the board still shows ten places, not ten grey boxes.
- Keep: ten children, `.locked`, click to `world`, `boink` on locked.

### 4.5 World, `#world` (frame 05)

Top bar: `#worldBack`, `#worldBadge` (medal 56, numeral 38), star chip `n / 162`, `#neonBtn` right 124, `#trophyBtn` right 24.

`#worldNodes`: three `.cnode` plaques 368x492 at left 24 / 416 / 808, top 156. The current one is 368x532 at top 136 with
the selected ring. Each: still 340 high (380 current); course numeral on a 92 brass tile, overlapping the still's bottom
left; paper foot with star count `/ 54`, bolt and crazy count, and an 18-segment progress bar (done green-600, rest rule).

- Current adds a play disc 92 bottom right of the still, and `#worldBall` (36, ivory) resting on the numeral tile. Keep
  `.show`.
- Finished: progress all green, a brass tick 36 on the still's top right.
- Locked: still grayscale 60%, tile `#CFC7B1` with ink-500 numeral, lock for the star, foot at 55%.
- `.cnode` must stop being centred on `left/top`: set the box directly. `#worldPath` and `#worldDecor` go.
- The no-overlap test includes the badge, back and trophy: top 136 clears them (bar ends at 112).

### 4.6 Map, `#map` (frame 06)

The whole scorecard is the menu. Top bar: `#mapBack`; `#mapBadge` (medal and course numeral); star chip `n / 54`;
`#mapLost` (gold ball, `n / 18`); `#practiceBtn` right 124; `#partyBtn` right 24 with the count badge.

Paper sheet 24, 126, 1152x458, padding 9 / 8. Two nines in `#holePath`, 214 high, 10 apart: nine columns of 114 and a
totals column, 1 px rules.

**Each `.node` is one whole column, 114x214, and the entire column is the target.** Top to bottom: header 44 (room-mid;
hole numeral 27, flag and par 20); the real layout 88; `.best` as a score mark 40; three 22 px stars.

| Column state | Look |
|---|---|
| Played | as above |
| Next | header brass-face, cell `--next`, 3 px brass-500 inner ring, play glyph in place of the best |
| Open, unplayed (practice) | as next without the ring or the brass header |
| Locked | header mixed 28% toward grey, lock in place of par, cell `#E9E2CF`, layout at 42%, no stars |
| Crazy | bolt 16 in brass-300 at the header's left. Keep `.crazy` |

Totals column: `1-9` / `10-18` in brass-300 on room-lo, par, strokes 44, stars. The bonus course has one nine: centre it.

Footer: strokes and relative chip 24, 602, 80 high; **`#teeBtn` (new)**, brass, 828, 596, 348x92: next hole's layout, inverted hole
column, play disc. It starts the next hole.

- `holeMapSvg(h, aim, pal)` gains a palette argument; palettes `PAPER` and `DARK` are in the mockup. The tee circle keeps an
  ivory fill in both. Cache by hole and palette: 18 strings per visit.
- **Practice on:** practice button selected (brass face), every column open, stars hidden, `#teeBtn` shows the target glyph.
- **Night on:** no colour change. A moon 28 beside the badge numeral.
- **Two or more players:** every column is open, stars and bests hide, and `#teeBtn` shows the players' balls and hole 1. If the
  multiplayer branch lets a party start on any column, that behaviour wins.
- `#partyPick`: superseded by the segment in options. Until that branch merges, restyle it as a paper sheet with the same
  ids and leave it working. After: `#partyBtn` opens `#settings`.
- Keep: `#holePath .node`, `.locked`, `.star.on`, `.best`, `#mapBadgeN`, `#mapLostN`.

### 4.7 The hole HUD, `#hole` (frames 07, 08)

First, a scrim across the top: `linear-gradient(rgba(0,0,0,.34), transparent)`, 170 high, pointer-events none.

| Element | Box | Notes |
|---|---|---|
| `#homeBtn` | 24, 24, 88x88 | |
| bug (new wrapper `#hudBug`) | 124, 24, 262x88 | one plate. Holds `#hudHole` and `#hudPar` as a hole column 92x88, then `#hudStrokes`: putter glyph 32, numeral 44, and one pip per stroke of par filling as you play. Over par, the pips turn claret-300 |
| `#mulliganBtn` | 398, 24, 88x88 | `#mulliganN` is the badge |
| `#hudMode`, `#partyChip` | right 24, top 24, 88 high | mode glyph and value; or the player's ball 52, rule, order as 28 px balls with the current one ringed |
| `#guideBtn` + `#readBtn` + `#viewBtn` | 24, bottom 124, 88 wide | joined column; guide only in practice (266 high, else 177) |
| `#aimL` + `#aimR` | 24, bottom 24, 177x88 | joined row |
| `#swingPad` | right 24, top 316, **120x360, size unchanged** | radius 30 |
| `#shotPanel` | centred, bottom 24, 84 high | strike line with a green sweet spot and the hit marked, rule, power numeral 44 |
| `#pinTag` | above the cup, 52 high pill | ruler and distance; rule; arrow and rise in cm, `--rise` or `--fall`. 10 px caret below |
| `#lostPop`, `#replayTag`, `#updateBtn` | centre top 124 | smoke pill, gold ball `+1`; rewind and play glyphs; arrow in a brass 88 button |

- `#pinTag`: clamp `v.y` to **.46** (was .55) so it always sits under the top bar.
- Swing pad drawing: dashed brass strike line, ivory ball, resting arrow ivory-200. While swinging, the finger's path back is
  ivory, the stroke through brass-300; off line it turns claret-300. **Style only:** the gesture maths, sizes and ids
  (`padPath`, `padLine`, `padHint`, `padBack`, `padFwd`, `padStart`) are not touched.
- **Left-handed** (`#hole.lefty`): the pad goes to left 24 and both capsules to right 24. The top bar does not move.
- The HUD must fit at least 88 px targets with nothing overlapping at 1024x768.

### 4.8 Intro, `#holeBanner` (frame 09)

A lower third: 210, 496, 780x148, smoke, 3 px brass-400 top edge, square top corners, `--r-xl` below. Hole column
104x112, layout 118 in the `DARK` palette, rule, distance and rise, course medal 64 and numeral. Rises 24 px in 260 ms,
leaves with a fade as the camera lands. Any tap skips, as today.

### 4.9 Done card, `#holeDone` (frame 10)

**Docked low and wide, no scrim**, so the ball, flag, confetti and any bought celebration stay visible. 40, 398, 1120x270,
with a bottom fade behind it. Five parts, left to right:

1. Hole column spine 112 wide, full height: hole 62, par 36 (`#donePar`).
2. 324 wide: `#doneStrokes` as the big score mark, 172, numeral 112; then the relative score 60 in `#doneDiff`.
3. 270 wide: three stars 64; three goals 64 (`#doneObj .obj`: under par, no wall touched, lost ball found). Won: green disc,
   brass ring, tick badge 26. Not won: ink-500 glyph in a rule ring.
4. `#doneMap`, `#doneRetry`: paper buttons 88.
5. `#doneNext`: green 164x200 with the **next hole's layout** and its numeral and play glyph. After the last hole: the scorecard glyph.

Award pills sit on the top edge at right 72, top 372: `#doneCoins` (`+70`), and a token pill when three goals pay one.
`#doneBadge` keeps its class contract (`show` plus `birdie`, `eagle`, `alb`, `ace`) and its text, but moves: it is a 44 px pill on
the top edge over part 2, holding the score mark for that feat and the relative score. Birds are gone.

Practice: parts 3's goals and the pills are `visibility: hidden`; stars stay.

### 4.10 Pass screen, `#partyPass` (frame 11)

Waits for a tap. **Remove the 1.6 s timer** in `partyFinish`. The whole screen is the button. Hole view, blurred, under 72%
scrim; hole column 92x96 at top 36; the next player's ball 232 at centre 600, 322 with a 3 px ring at 280 and a fainter one
at 328; order strip at the bottom, 116 high, 112 per player in playing order: finished players show their score mark, the current
one is ringed with a putter glyph, waiting ones sit at 50% with a dot. Ignore taps for the first 350 ms so a stray one does
not skip it.

### 4.11 Hole scoreboard, `#partyDone` (no frame)

Same dock as the done card, 40, 398, 1120x270: hole spine; then a column per player (up to four, 168 wide) with ball 56, score
mark 72 and running total 32; unique best has the `--best` wash and a small tee glyph (it has the honour next). Ties: no wash,
the honour rule stays as coded. Then `#partyMap` and `#partyNextBtn` as in 4.9. `#partyRows` stays the container; `.prow` becomes a
column. The tee glyph keeps class `crown` because `party-check` looks for it.

### 4.12 Scorecard, `#card` (frame 12 is the party card)

Paper sheet `#cardPanel` 24, 24, 1152x652 in the world's room. Header band 92: medal 60, course numeral, hairline, users and
count (party) or star total `n / 54` (solo). Two nines, 786 wide at 24, 112: rows 38 high (header, par, one per player);
columns `76px repeat(9, 1fr) 92px`.

- **Solo:** three rows, so rows grow to 72 and marks to 44 (numeral 27). Right rail 294 wide at 834: `#cardTotal` 96, `#cardDiff`
  52, then a tally of marks made (ace, double, circle). `#cardStars` in the header.
- **Party:** a cell that is the **only** lowest score on that hole gets `--best`; a tie gets nothing. Right rail ranks players: rank,
  ball, total, relative. Tied totals share a rank (1, 1, 3) and are both dressed as winners. Winner row: best wash, brass
  ring, trophy (class `crown`, inside `#cardStars`).
- Buttons, bottom right: `#cardMap` paper 88; solo `#cardNext` green 194x88; party **`#cardRetry` (new)** green 194x88, retry glyph and
  the balls: `startParty(party.n, party.course)`, so same players, same course, hole 1, player 1 first.
- `#cardTotal` in a party holds the winning total (the winner row's numeral); do not add a second copy.
- Keep: `#cardRow` with one child per nine; `.sc.hd .lb .par .me .sub`; `.sc.lb .pball` count = players x nines.

### 4.13 Tracker, `#tracker` (no frame)

Paper sheet 60, 60, 1080x580, room header band 92 with trophy glyph and `#trackClose` tick. `#trackTotals`: four tiles 240x104, a 56 mark
and the count 44: circle, double circle, triple circle (three under), brass disc (ace). `#trackGrid`: crazy holes only, cells 88x76,
`course` pips, hole numeral 22 and its mark, unplayed cells show par in ink-500. The grid scrolls inside the sheet. Keep four children in
`#trackTotals` and the `.tc` cells.

### 4.14 Shop, `#shop` (frame 14)

Club green. `#shopAwning` goes. Top bar: `#shopBack` (returns to the scene that opened it, default `worlds`, which is what
the tests expect); tabs as one dark segment 124, 20, 404x100, four 96x88 buttons: `#shopTabPutters`, `#shopTabBalls`, `#shopTabMull`,
`#shopTabGold`; `#shopWallet` at right 24 with coins and tokens.

- Left, `#shopStage`: paper 24, 136, 372x540. `#shopView` 352x238 in a 16 radius green-800 well (`studioShot` bg `#133628`). `#shopStats`: spirit
  level, metronome, dashed arrow, five pips each: base green-600, **gained brass-500, lost claret-500 outline**. `#shopAction` brass 336x92:
  coin and price, or tick when owned, or a lock.
- Right, `#shopGrid`: five by two, cards 144x214 at left `416 + 154k`, top 136 and 362. Still 160 high on ivory (`thumbFor` bg `#F5F0E1`),
  tag 54.
- Pager: `#shopPrev` 416, `#shopNext` right 24, both top 588; `#shopDots` between.
- Mulligan packs: one tall card per existing pack (440 high, sharing the 760 width, 10 apart), its token count drawn stacked and as `+n`, the price in the tag. `#shopMullArt` in the well.

| Card state | Look |
|---|---|
| For sale | coin and price |
| Too dear `.poor` | price in ink-500. The buy button shakes and boinks; it is never hidden |
| Owned `.owned` | green tick |
| Equipped `.equipped` | tag green-700, brass tick |
| Selected `.sel` | selected ring |
| Premium `.premium` | inset 2 px brass-400 frame |

### 4.15 Gold market, the fourth tab (frame 13)

Cosmetic only. Same grid and pager, so it is the same shop, but the pictures sit in **dark velvet cases**
(`radial-gradient(90% 80% at 50% 30%, #1E4C38, #0A2018)`) because trails and sparks cannot be seen on ivory.

- Wallet leads with the gold-ball total, then coins.
- Card: category glyph 24 top left (trail, burst, cup with arrow, flag), the item drawn or rendered large, tag with gold ball and
  price.
- **Feat lock:** art at 38%, lock disc 60, tag shows the feat's glyph and `7 / 10`, a 5 px brass-500 bar fills along the bottom edge.
  When the feat is met the lock goes and the price appears. Selecting a locked item still previews it: seeing it is the
  reason to earn it.
- **Live preview** `#shopView` grows to 352x316 and plays the selected effect in a loop: ball rolls in (1.2 s), drops, celebration
  (1.6 s), pause (.8 s). Use a tiny fixed set: turf, cup, flag, ball. Reduced motion: one still frame at the effect's best moment.
- Under it, four category discs 68 showing which slot the item fills. They are indicators, not buttons.
- One item can be equipped per category; none is allowed: tapping the action on an equipped item takes it off.
- Same card states as 4.14. A poor buy boinks. Nothing is ever taken away.
- Ids and item list: **the market branch wins.** `#shopTabGold` is this spec's name only if that branch has none.

### 4.16 Practice, guide, daily, night, replay, rotate

- Practice: the HUD's `#hudMode` shows the target; mulligan badge `∞`; done card as noted. The guide's ghost line is brass-300.
- Daily: `#hudMode` calendar and streak. Friend's putt: ghost glyph and their score. Keep `.practice`, `.daily`, `.friend`.
- Night is a look for the 3D courses. It changes no UI colour.
- `#rotate`: `--room`, a phone glyph 120 in brass-300 turning a quarter once.
- `#wipeEl`: `--green-950`.

---

## 5. New and removed DOM

**New:** `#sprite`, `#homeCourses`, `#homePlayers`, `#homeShop`, `#homeProfile`, `#homeSet`, `#hudBug`, `#teeBtn`, `#cardRetry`, `#partyN1`
and `#shopTabGold` (last two from the in-flight branches if they named them).
**Moved:** `#settings` to a child of `#stage`; `#hudHole`, `#hudPar`, `#hudStrokes` into `#hudBug`.
**Removed:** `#shopAwning`, `#worldPath`, `#worldDecor`, `#pathLine`, then `#titleStrip`; `paintWorld`, `TITLE_ACCENT`, `BIRD_SVG`, chrome logo spans.
**Everything else keeps its id.**

The two in-flight features were not read while writing this: their worktrees are separate. First job after they merge: list
their ids and classes, and where this spec proposes a different name, keep theirs.

---

## 6. iOS

Same layouts, same numbers. `StageMetrics` keeps its own stage size (about 1100x540 on an iPhone, 1200x900 on a 13-inch iPad) and
its minimum scale, so anchor to edges: top bar to the top, docks to the bottom, centre the paper sheets.

| Web | Swift file | Type |
|---|---|---|
| Tokens | `UI/Theme.swift` | new `enum Club` (colours, radii, `font(size, weight)`); `Toy` becomes a thin alias, removed last |
| `--serif` | `UI/Theme.swift` | `.system(size:weight:design: .serif).monospacedDigit()`: New York, so iOS and Safari match |
| Buttons, press, focus | `UI/Theme.swift` | `ClubButtonStyle(kind: .smoke/.paper/.green/.brass)` replaces `ToyButtonStyle` and `MetalButtonStyle` |
| Segments | `UI/Theme.swift` | `SegmentStyle` |
| Smoke | `UI/Theme.swift` | `Club.smoke` fill over `.ultraThinMaterial`; with Reduce Transparency, the solid .92 fill and no material |
| Paper, header band, chips, wallet | `UI/Components.swift` | `PaperSheet`, `HeaderBand`, `TopBar`, `Wallet` |
| Hole column, score mark, medal, star, ball | `UI/Components.swift` | new `HoleColumn`, `ScoreMark`, `Medal`; restyle `StarView`, `PartyBall` |
| Glyph sprite | `UI/HudIcons.swift`, `Assets.xcassets/Art` | `Glyph(name)`, template PDFs or SVGs exported from the web sprite by `export-ui.cjs` |
| Rooms and stills | `UI/WorldScene.swift` | new `RoomBackground(world)`; stills are **baked** into the asset catalogue, not rendered at run time |
| Home | `Scenes/Menus.swift` `TitleView`, `LogoSign` | `TitleArt.swift`, `TitleMetal.swift`, `TitleWorlds.swift` are deleted |
| Profiles, worlds, world, map, options | `Scenes/Menus.swift` | `ProfilesView`, `WorldsView`, `WorldView`, `MapView`, `SettingsPanel` |
| HUD, intro, done | `Scenes/HoleView.swift`, `UI/HudIcons.swift` | `HoleView`, `TeeSign`, `DoneCard`, `SwingPad`, `AimButton`, `PinTag`, `ShotPanel` |
| Party | `Scenes/Party.swift` | `PartyPick`, `PartyOverlay`, `PartyCard`, `PartyChip`; `Crown` becomes tee or trophy |
| Card, tracker | `Scenes/CardView.swift`, `Scenes/Birds.swift` | `CardView`, `TrackerPanel`; `BirdIcon` becomes `ScoreMark` |
| Shop and market | `Scenes/Shop.swift` | `ShopView`, `ShopPreview`, `StatIcon`, `Token`, `PackArt`, `PremiumRim` |
| Extras | `Scenes/Extras.swift` | `MulliganButton`, `LostPop`, `GoalsRow`, `DailyButton`, `ReplayTag` |

What differs from the web, on purpose:

- **Stills are baked** by a new `scripts/export-stills.cjs` (Playwright, same camera table) into `Assets.xcassets/Stills`, 32 images at 1080x630,
  JPEG .8 (estimated 4 MB in all, not measured). Re-run when a course's look changes.
- Home uses the RealityKit view for the flyover if the phone holds 60; otherwise the baked still with a slow 12 s, 3% push. Reduce
  Motion: still.
- `holeMapSvg` layouts come from the hole data already in `PuttXCore`, drawn with `Canvas`, same two palettes.
- Haptics: light on press, medium on a selection change, success on a star.
- Dynamic Type does not scale the stage; every control has an `accessibilityLabel` and an `accessibilityIdentifier` equal to the web id.
- `scripts/export-gear.cjs`: thumbnails re-shot on `#F5F0E1`.
- `LaunchSky.colorset` becomes `#0E2A1F`, both appearances.
- `AppIcon` 1024: rendered from `icon.svg` with `#field` `rx="0"`, no alpha.

---

## 7. Assets, tests, docs

### 7.1 Icons

- Copy `final/icon.svg` to `docs/icons/icon.svg` and `final/favicon.svg` to `docs/icons/favicon.svg`.
- `scripts/render-icons.cjs`: for bleed outputs set `#field` `rx` to 0 and the page background to `#133628` (was `#fff8ec`); for the maskable
  one also scale the crest group to 80% so the crop is safe. Add `favicon-32.png`, `favicon-16.png` from the favicon.
- `src/shell.html`: `<link rel="icon">` points at the favicon, not the crest. `theme-color` and the manifest's `theme_color`
  and `background_color`: `#0E2A1F`.

### 7.2 Tests

Never loosen one. Changes needed:

| Suite | Change |
|---|---|
| all relative scores | add `rel(d)`: `±0`, `+n`, U+2212 and n. `extras-check` matches `/^\u2212[0-9]$/`, `ui-check` and `party-check` compare with `rel` output. Same strictness, right glyph. Change with the code, in one commit |
| ui-check, home | the seven home buttons exist, are 88 stage px, do not overlap, and lead where 4.1 says; a fresh install still goes to profiles |
| ui-check, options | opens from home, worlds and map; the player segment is first; closes to the scene that opened it |
| ui-check, map | `#teeBtn` starts the first unplayed hole and overlaps no `.node`; `document.elementFromPoint` at each column's four inner corners returns that node |
| ui-check, type | no visible text renders under 20 stage px outside `[data-logo]` |
| ui-check, worlds | windows look finished with no still: medal and dye present when `courseStill` returns `null` |
| party-check | the pass screen is still up after 3 s; a tap moves it on; a tie gets no wash; `#cardRetry` starts the same course with the same players |
| shop-check | four tabs, no overlaps; `shopBack` returns to its opener; feat-locked cards show `n / N` and cannot be bought; reduced motion runs no preview loop |
| play-check | a swing gives the same angle and power as before the restyle for a recorded gesture (record it on main first) |
| perf-check | a still is never built while a hole is live; home renders at most 31 frames a second |
| new `contrast-check.cjs` | reads the tokens from `shell.html`, recomputes table 1.5, fails under its need |
| ios-check | expects the stills and glyphs in the catalogue |

### 7.3 Docs

- `CLAUDE.md`, replace the "Toybox UI" rule with:

  > - Clubhouse UI: the tokens and components in `docs/design/ui-overhaul/final-spec.md` (green rooms, paper, brass, one serif).
  >   Two-stop faces, soft shadows, one accent. No numeral under 20 stage px, no endless animation. Each world has its own room
  >   colours and emblem. `contrast-check` measures every pair. The 3D course is realistic: procedural turf, material
  >   borders, landscaping, a real cup.

- `SPEC.md` line 14 has the same rule. Changing `SPEC.md` needs the owner's say-so: flag it in the PR.
- `docs/IOS.md`: stills export, `Club`, deleted title files. `docs/UI_OVERHAUL.md`: mark as decided, link here.

---

## 8. Build order

The game is playable and the suites pass after every step. Web and iOS run in parallel after step 0.

**0. Shared, first, small (web builder).** Merge or rebase on the two in-flight branches and reconcile ids. Add tokens beside the old ones,
the sprite, `I`, `hc`, `medal`, `mark`, `rel`, `setRoom`, the `holeMapSvg` palette argument, `contrast-check`. Icons, manifest, theme colour.
Nothing else changes on screen. iOS starts from this commit.

| Web | iOS |
|---|---|
| **W1** base classes: `.btn`, `.chip`, badge, segment, paper, focus, press, reduced motion. Old scenes pick up the new skin and stay usable | **I1** `Club`, `ClubButtonStyle`, components, glyph export |
| **W2** HUD, swing pad drawing, pin tag, intro | **I2** `HoleView`, `HudIcons`, `SwingPad` |
| **W3** done card, party scoreboard, pass screen | **I3** `DoneCard`, `Party` |
| **W4** map, scorecards, tracker | **I4** `MapView`, `CardView`, `Birds` |
| **W5** `courseStill`, cache, rooms; worlds, world | **I5** `export-stills.cjs` output, `RoomBackground`, `WorldsView`, `WorldView` |
| **W6** home, options, profiles, lifted `#settings` | **I6** `TitleView`, `SettingsPanel`, `ProfilesView`; delete the three title files |
| **W7** shop and market, preview | **I7** `Shop` |
| **W8** delete `--v-*`, metal, `paintWorld`, birds, dead ids. Docs | **I8** delete `Toy`, metal, dead assets |

File ownership so they never collide: web owns `src/`, `tests/`, `scripts/` except `export-*`, `docs/`; iOS owns `ios/` and
`scripts/export-*.cjs`. `index.html` is generated: on conflict, rebuild it.

**Done means:** every suite passes; `npm run lint` has 0 findings; each scene is screenshotted at 1024x768 and at an iPhone
landscape size and compared with its frame; the HUD is checked on snow (world 4), candy (9) and night; a full hole is played by
hand on a real iPad at 60 fps; `swift test -c release` still matches JS bit for bit.

---

## 9. Choices that settle earlier arguments

| Question | Answer |
|---|---|
| Neon silhouettes or none? | None. Real renders replace them: more alive, and it is the game |
| Ten by three board of all 30 courses (Broadcast)? | No. Too small to be a target or a picture. Ten windows, then three plaques |
| Green HUD glass? | Neutral smoke. Green glass disappears on green turf |
| Birds and crowns? | Golf's own marks, tee and trophy. The words birdie and eagle are not needed to read a circle |
| Round-to-par on the HUD? | Dropped. The game does not track it mid-round, and par pips say what matters now |
| Done card in the middle? | Docked low. It covered the thing being celebrated and would hide what the market sells |
| Pass screen timer? | Tap only. 1.6 s is not long enough to hand over an iPad |
