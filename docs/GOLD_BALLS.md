# Gold balls: the audit, and the market that spends them

Verdict before the market: **functional, but only once each**. A gold ball paid a one-off reward (a mulligan
token and 15 coins) and filled a counter and a goal. The collected total itself bought nothing.

## What they are

- Gold balls are the hidden lost balls, one a hole at most. Found ones live in `progress.lost`
  (hole key -> 1). `progress.coins` is a separate currency that the pro shop already spends.
- The spot is where one of 180 trial tee putts (36 directions, 5 powers) really comes to rest, the one
  furthest from the tee-to-cup line, clear of walls, posts, tubes, movers, slopes, the tee and the cup
  (src/game.js:2976, src/game.js:2979). So it is always reachable. A hole where no trial putt stops anywhere fair has none.

## Every way one is earned

There is one way: roll over it. `stepLost` (src/game.js:3002) checks a rolling ball, not in the air or a tube,
passing within 0.1 m, and saves on the spot (src/game.js:3008).

| Mode | Counts? |
|---|---|
| Course play and replays of a hole | yes, once |
| Daily hole and a friend's shared putt | yes, once, even on a hole not reached yet |
| Practice | no, the search is off (src/game.js:2997) |
| Pass and play | no, turned off as the party is dressed (src/game.js:2901) |
| Ace replay, ghost | no, only the phases `roll` and `drift` count |

A mulligan taken after the pick-up does not give it back.

**Farming: not possible.** `got` is read from the save as the hole starts, so a found ball is never drawn or
paid again. The ceiling is one a hole for each profile.

## Where they are stored

- Whitelisted in `SAVE_FIELDS` (src/game.js:797), written by `saveProgress` (src/game.js:849), one save for each profile.
- `repairExtras` (src/game.js:2946) keeps only well-formed hole keys whose value is exactly 1.
- They survive a reload. They do not survive erasing the profile, which removes the whole save (src/game.js:852).
- iOS: `PlayerProgress.lost`, found through `findLost`, merged across devices as a union.

## Everything that reads them

| Reader | Use |
|---|---|
| src/game.js:3008 | pays 1 mulligan token and 15 coins, once |
| src/game.js:3040 | goal 3 of a hole: 10 coins the first time, and part of the all-three token. A hole with no gold ball gets the goal for free |
| src/game.js:3834 | the N/18 counter on the map |
| `ios/PuttX/Scenes/Menus.swift`, `ios/PuttX/Model/AppModel.swift` | the same counter and pick-up on iOS |
| src/shop.js (new) | the gold market below |

The map counter divides by the number of holes, not by the number of gold balls, so it can never read 18/18
on a course with a hole that has none. That was so before this change and is left alone.

## The maximum

`node scripts/gold-max.cjs` runs the page's own search over every hole. On the courses as of commit 0bab8dd7:

- **554 gold balls on 567 holes**: 530 of 540 on the 30 main courses, 18 on course 98, 6 of 9 on course 99.
- None on 11-6, 13-12, 24-7, 25-5, 6-7, 16-7, 8-6, 19-9, 30-6, 30-17, 99-4, 99-5 and 99-9.
- Run it again after courses change. The total moves by a few, and the prices rest on it.

## A realistic rate

- A blind tee putt rolls over one 3.1% of the time. At three putts a hole that is at most 0.031 x 3 x 18, about
  1.7 a course, for a player who ignores them. That is an estimate: later putts start nearer the cup, so the real number is lower.
- The proven par line passes over one on 36 holes of 567 (6%): playing well does not collect them.
- They are drawn on the green, so a player who goes for one mostly gives up a putt or two. Going for all of them
  gives up to 18 a course; allowing for misses, 8 to 12 a course is a guess, not a measurement.

| Player | First item (3) | Items to 20 (181 in all) | Dragon alone (90) | Everything (369) |
|---|---|---|---|---|
| ignores them, 1.7 a course | 2 courses | not within one pass of the game | not within one pass | never |
| hunts them, 10 a course | 1 course | 19 courses | 9 courses | most holes of every course |

## The market

What is left to spend is **found minus spent**. `progress.lost` is never touched by buying, so no counter goes
down. `progress.gold` holds a receipt for each item bought (item id -> gold balls paid), and the receipt is both
the ownership and the spending, so the two cannot disagree.

It sells effects only: streaks, cup celebrations, flags and hole in one celebrations. Until 1 January 2027 it also sold two
putters (`g23` the lamp, `g15` the crown) and two balls (`g24` clockwork, `g16` royal). They are in the coin tabs now, with
the same ids and looks: the lamp 1750 coins, the crown 1880, the clockwork ball 1200, the royal ball 1600. Whoever bought one
here keeps it: the repair makes its receipt ownership in the coin tabs, and it no longer counts as spent, so the gold balls
are back. The receipt itself stays in the save, for a device that still runs the older build.

The whole market is 20 items and costs 369 of 554 (67%): everything can be owned with 185 gold balls to spare. The
ones that were there when the market opened cost the same as then or less; a receipt above today's price is brought down to
it by the repair, which hands the difference back.

| Id | Kind | In play | Price | Also needs |
|---|---|---|---|---|
| g1 | trail | gold glitter | 3 |  |
| g19 | trail | cherry petals that flutter down | 4 |  |
| g2 | sink | water crown and splash | 5 |  |
| g3 | flag | pirate flag, rope and doubloons round the cup | 6 |  |
| g4 | trail | ice blue comet tail | 8 |  |
| g20 | flag | chequered race flag | 9 |  |
| g5 | flag | members' pin: brass stick, green silk, laurel, brass collar | 10 |  |
| g6 | sink | ice crystals and rime | 11 |  |
| g7 | ace | six fireworks | 12 | a hole in one on 3 different holes |
| g8 | sink | the green cracks and heals in gold | 13 |  |
| g9 | trail | wide aurora ribbon | 14 |  |
| g21 | trail | soap bubbles that rise and pop | 15 |  |
| g10 | sink | a ghost rises out of the cup | 16 |  |
| g11 | flag | burning torch, flame cloth, lava rim | 17 |  |
| g22 | flag | cherry blossom flag and a glowing paper lantern on a bamboo pole | 18 |  |
| g12 | trail | flames, embers and smoke | 20 | all three goals on 10 holes |
| g13 | sink | coins and gems burst out and land | 21 | every gold ball on one course |
| g14 | ace | a saucer beams the ball up | 22 | a hole in one on 10 different holes |
| g17 | ace | a volcano grows over the cup and erupts | 55 | every gold ball in one world (3 courses) |
| g18 | ace | a gold dragon coils out of the cup and breathes fire | 90 | a hole in one on 30 different holes |

- Feats come from fields the save already has: `holes[k].best === 1`, `obj[k] === 7`, and `lost[k]` or goal bit 4.
  A hole with no gold ball counts as swept once it has been finished, so a sweep is always possible.
- The stock and its sums are in src/shop.js:42, the effects from src/shop.js:485; the clubs and balls themselves are in src/gear.js.
- Looks only: no item touches the sim, the aim, the power, par or a hole.
  The one thing that changes is pacing: the cup is held in view until a worn celebration ends, at most about 2.5 seconds longer than a plain ace. A tap
  skips it straight to the done card.
- Repair (src/shop.js:104): a paid amount outside 1 to the list price is set back in range, and something worn but not owned comes off.
  A receipt for an item this build does not know (a newer build's purchase) is kept and still counts as spent, so an older
  build can never erase or refund it. Effects slots (`trail`, `sink`, `ace`, `flag`) are absent from `equipped` when empty.
- Reduced motion: a trail is a still ribbon that fades, a sink or an ace is one still picture, flags do not wave or burn.

## iOS

`shop.json` carries the gold stock, and `PuttXCore` mirrors the save field, repair, sums, feats, buying and merge, checked
against golden values from the web code. Two devices merge as the union of receipts, at the higher amount paid. No item is
lost or paid for twice. Two devices that spent the same gold balls both keep their items, and the debt shows as 0 left
until more are found. What is worn stays each device's own.

The shop's fourth tab sells the 20 items, with the same previews, feat locks and gold-ball wallet as the web, and they
play on the course. The web's code is the reference: `scripts/export-gear.cjs` writes the meshes, the cards and the numbers
that `GoldFX.swift` in `PuttXCore` is tested against, and the app draws what it says (docs/IOS.md lists the files).
In a party every player gets the profile's trail, celebrations, flag and putter, but rolls a plain ball.
