# Course authoring guide

PuttX v2 has 10 worlds of three 18-hole courses for players around 12: world w is courses w, w + 10
and w + 20 (world 3 is courses 3, 13 and 23). Each course is two files:

- `courses/cNN.sim.js` holds the holes. It is pure data inlined into the deterministic sim region, so no `THREE`, DOM, `Math.random` or clocks.
- `courses/cNN.look.js` sets `WORLD_LOOK[N]`: colours, props, custom post and mover meshes, decor and per-frame `tick`. It may use `THREE`.
  Courses w + 10 and w + 20 inherit everything from `WORLD_LOOK[w]` and set only what they change
  (a time-of-day palette, new props, new mover meshes), so `WORLD_LOOK[13] = { felt: ..., sky: [...] }` is enough.

`scripts/build.cjs` inlines both into `index.html`. Do not edit `index.html`, `src/` or anything outside your two files.

## Coordinates and units

Units are metres and seconds, and y is up. A hole lies in the x-z plane, and the tee usually sits near z = 0.5 with play heading toward +z.
- **Angles** are degrees, 0 is +z and 90 is +x. On screen, from behind the ball, +x is to the **left**.
- **Ball** radius is 0.0255 and **cup** radius is 0.075.
- **Walls** are 0.1 thick (`WALL_HALF` 0.05) and stand 0.15 over the highest ground next to them.
- **Full power** rolls about 17 m on felt. Keep holes inside about 14 x 14 m; most are 3-8 m long.
- **Lanes** need to be at least 0.6 m wide between wall centre lines, and choke points at least 0.4 m (the ball is 0.1 wide).

## A hole

```js
registerWorld(N, { g: 1, feltMu: 0.075, holes: [
  { par: 3, sol: [[12.5, 0.62, 0], [181, 0.3, 0]], tee: [0, 0.5], cup: [1.8, 6.2], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 4], [2.4, 4], [2.4, 7], [-0.6, 7]],      // walled: one floor + its outline wall
    inner: [[[-0.6, 2.5], [0.2, 2.5]]],                                           // extra wall polylines
    tiers: [{ poly: rect(-0.6, 4, 2.4, 7), h: 0.25, sx: 0, sz: 0.02 }],          // raised (optionally tilted) plateau
    ramps: [{ x0: -0.6, z0: 3, x1: 0.6, z1: 4, axis: 'z', h0: 0, h1: 0.25 }],   // rises h0 -> h1 along +axis; beats tiers
    bumps: [{ x: 1.2, z: 5.5, r: 0.5, h: 0.12 }],                                 // gaussian hill (h > 0) or bowl (h < 0)
    drains: [{ x: 1.8, z: 6.2, r: 1.2, depth: 0.3 }],                             // coin-funnel bowl: flat at the bottom (put the cup there), steepening inward
    zones: [{ surf: 'sand', poly: rect(...) }, { surf: 'water', poly: ... }, { push: [0, 1.2], poly: ... }],
    posts: [{ x, z, r, e?, top?, look? }],                                        // e > 1 is a bumper that adds speed
    movers: [{ kind: 'spin', x, z, len, w, phase, blades?: 2, look? },           // arm(s) through a hub; blades 2 = windmill cross
             { kind: 'slide', ax, az, bx, bz, r, period, phase?, look? },        // disc easing A <-> B
             { kind: 'gate', ax, az, bx, bz, len, ang, period, phase?, look? },  // wall bar of half-length len, heading ang, easing A <-> B
             { kind: 'orbit', x, z, rx, rz?, r, w, phase?, look? },              // disc going round (x, z), rx across and rz along; w in rad/s, its sign the way round
             { kind: 'swing', x, z, len, ang, amp, period, phase?, look? },      // arm hinged at (x, z), swinging amp degrees either side of ang
             { kind: 'pop', x, z, r, period, phase?, look? }],                   // disc that comes up at (x, z), stands a while and goes down again
    tubes: [{ a: [x, z], b: [x, z], dir: 90, keep?: 0.7, add?: 0.3 },          // mouth a swallows the ball, b spits it out heading dir
            { a, b, dir, loop: 0.4, min: 2.4, keep: 0.9 },                       // a loop-the-loop (see Machinery)
            { a, b, dir, outs: [{ under: 1.2, b, dir }, { under: 2.4, b, dir }] }], // a sorter: which exit depends on the speed
    kicks: [{ x, z, r: 0.18, up: 2.4, v?: 2, dir?: 0 }],                         // a launch pad
    wells: [{ x, z, r: 1.2, a: 0.9 }],                                           // pulls the ball in (a > 0) or pushes it away (a < 0)
    keys: [{ x, z, r: 0.13 }],                                                   // switches 0, 1, 2...: pressed by rolling over them, for the rest of the hole
    doors: [{ line: [[x, z], [x, z]], off: 0 }],                                 // a wall that is gone once switch 0 is pressed (on: 0 = a wall that comes up)
    bridges: [{ poly: rect(...), on: 0 }],                                       // floor over a gap once switch 0 is pressed
  },
] });
```

- **Helpers:** use `rect(x0, z0, x1, z1)` and `ring(pts)`.
- **Walled hole:** use `shape`. It is one floor with a closed outline wall.
- **Open hole** (gaps, drop-offs, floating platforms): use `floors: [poly, ...]` and `walls: [polyline, ...]` yourself. A ball that leaves every floor falls, and below y = -1 it is out of bounds: back to where it was putted from, plus one stroke.
- **Height** is the ramp under (x, z), else the last tier containing it, else 0, plus every bump. Tiers can be tilted with `sx`/`sz` (rise per metre in x/z, about the origin).
- **Cliffs:**
  - Ground that rises more than 3 cm under the ball's leading edge is a cliff face, and the ball bounces off it. Going **up** a tier needs a ramp.
  - Going **down** off a tier edge is a real drop, with air time and a landing bounce.
  - Wall off tier edges you don't want the ball to drop from.
- **Crests:** the ball leaves the ground wherever the ground falls away faster than gravity can bend its path, so fast balls get air off hill tops and ramp lips.
- **Surfaces** (rolling friction mu):

  | Surface | mu | Effect |
  |---|---|---|
  | felt | 0.075 | default |
  | fast | 0.04 | |
  | ice | 0.02 | |
  | sand | 0.4 | |
  | mud | 0.75 | |
  | water | | hazard: the ball goes back to where it was putted from, plus one stroke |

- **Push zones** are conveyors and fans: `{ push: [ax, az], poly }` is a constant acceleration in m/s² while the ball rolls on the zone. A push can be combined with `surf`.
- **Tubes:**
  - A rolling ball whose centre comes within 0.12 of mouth `a` vanishes for 0.45 s.
  - It then comes out at `b` heading `dir` at `speed * keep + add` (defaults 0.7 and 0.3).
  - Mouths and exits must sit on flat floor, at least 0.19 from wall lines. The exit needs 0.3 m of clear floor in its direction.
- **Machinery** (`tests/mech-check.cjs` holds the physics to this):
  - **Loop:** the ball enters at `a` heading `dir` (any angle within 60 degrees), at `min` m/s or more goes over the top and leaves at `b` at `keep` of its speed;
    slower, it climbs part way and slides back out at about half its speed. From the side or behind it rolls on under. `loop` is the radius, 0.3 to 0.6. Put `b` 0.2 to
    0.3 m to one side of `a` and level with it, both at least 0.19 from walls, with 0.35 m of clear run in and out. `min`: 1.6 is easy, 2.4 firm, 3.2 a real hit
    (full power leaves the putter at 5.4 and rolls at about 3.9). It is the only mouth with a speed gate, so it can guard the short way.
  - **Launch pad:** throws the ball up at `up` m/s: height `up^2 / 19.6`, flight `up / 4.9` s, landing at speed x flight away (2.2 clears a wall, 3 a deck 0.4 high).
    With `v` and `dir` every ball flies the same way, a cannon; without them it keeps its own speed and heading, so pace decides where it lands. In a walled hole
    (`shape`) walls hold a flying ball in; use `floors` + `walls` for one that must fly over them. Give the landing 0.8 m or more to run out.
  - **Well:** strongest half way out, nothing at the middle or the rim. `a` 0.4 bends a putt gently, 0.9 swings it round, 1.6 swallows slow balls. Flat floor only. A
    ball a well catches comes to rest inside it, so never put one where that leaves no putt out. Pushing wells guard a cup beautifully (r well short of the cup).
  - **Sorter:** `outs` in order of `under`; a ball faster than all of them leaves at `b`. One chevron is slow, two firm, three hard. Make each way out worth something.
  - **Switches:** up to 3 a hole. A switch is pressed in passing and stays pressed from putt to putt, through a penalty too. `doors`, `bridges`, `kicks` and `wells`
    take `on: k` or `off: k`. Doors and bridges wear their switch's colour and shape. Doors are 0.1 thick walls: keep them off tees, cups, tubes and movers' sweeps,
    ending on the walls they close. A bridge is a rectangle that overlaps the floor at each end by about 1 cm, at the same height. A hole must never lock: whatever is
    pressed, in whatever order, the cup can still be reached from everywhere a ball can lie. This is what makes par 5, 6 and 7 natural: fetch, open, cross, finish.
- **Cup:** a real hole. A ball whose centre crosses the lip falls; the far lip turns it in or throws it out.
  - Dead centre drops up to about 1.9 m/s; the further off centre, the slower it must be. An edge ball only drops crawling.
  - Hot balls hop out over the back or lip out round the side; firm ones rattle the liner and drop.
  - The turf dips 6 mm within 0.22 m of the cup, so a dying putt is drawn in a little.
- **Walls** meet the ball at its equator: a rolling ball comes off a rail at about half its speed into the rail and flatter
  than it went in, then checks as it grips again. Banks are real but dead; a hard knock hops.
- **The border rule:** a ball that stops with its edge within 2.5 cm of a wall or post is placed 12 cm out, square to it.
- **Movers** stand on their own ground and are 0.22 m tall (a sliding disc: its own diameter):
  - A flying ball passes over one, a ball that has dropped below its footing passes under it, and a ball that comes down on top of one bounces off the top.
  - A mover that catches a ball against a wall or a post squeezes it out; the squeeze adds no speed.
  - A gate at the foot of a deck (a door in the deck's edge) stands on the floor below, so it rises to the deck by itself (`rise`, worked out by `makeHole`):
    it shows from the deck and shuts the doorway to a hopping ball. Nothing to author.
  - A gate or a disc whose travel runs past the edge of its floor (into a slot in the wall, out over a gap) keeps its floor's height out there (`foot`, also worked out by `makeHole`).
  - A slide or a gate can wait at each end: `rest` (0 to 0.7) is the share of each way it stands still first, then it dashes.
  - A pop is up for `up` of its period (0.45 unless given) and takes 0.32 s each way. It lifts a ball off its top and shoves one off its rim; while it is
    down there is nothing there to hit. Leave it up for at least 0.9 s, long enough to read.
  - A swing's hinge may stand on a wall, but then no part of the swing may close on that wall: the wedge between them would hold a ball.
  - No mover's path crosses another's.
  - **The sweep rule:** a ball that stops anywhere a mover ever covers is placed clear of it, at the nearest fair spot outside the sweep
    (up to 1 m away, never across a wall, a cliff or water), so a mover never knocks a resting ball. Keep sweeps narrow enough to step out of:
    spinner and swing arms of 0.9 m at most, and on an orbit `rx + r` no more than that.
- **`aim0`** is the opening aim at the tee in degrees. Set it whenever the cup is not the way to go from the tee: blind doglegs, tubes, bank shots.
- **`par`** is 2 to 7 (6 from world 7, 7 from world 9). The stroke cap is double par: the ball auto-sinks and the hole scores double par, so there are no fail states.
- **`sol`** is a list of `[angle, power, t0]` from `scripts/tune.cjs --write`. `holes-check` replays it, so it must sink within par.
- **Course options** on `registerWorld`: `g` is the gravity scale (space is 0.427) and `feltMu` is the felt friction.

## Showpiece flags

- **`crazy: true`** marks a course's four hardest holes, by playing them: an average player's strokes over par, which
  `tune.cjs --hardest` measures and `scripts/hardest.cjs` writes in. Never set it by hand or for how a hole looks. The
  tracker records birdies, eagles and albatrosses on them, and the map marks them (the app adds the word HARD).
  `holes-check` allows 3 to 6 a course; Cosmic has two and Par 2 none.
- **`auto: true`** marks an "automatic" hole: a long, absurd, multi-stage route (ramps, banked
  turns, rails, tubes, funnels) that a well-struck putt rides all the way into the cup. It must
  look mental and play easy. Its `sol` is a single ace, and `holes-check` requires at least half of
  21 putts around that line (aim +-0.6 degrees, power +-0.036) to ace; the 4% ace gate does not
  apply. At most 2 per course, and usually par 3 or 4 so the ace is an albatross or eagle.

## Look file

```js
WORLD_LOOK[N] = {
  felt, wall, ground /* or null for a void */, sky: [top, bottom], fog, flag, icon /* inline SVG, 64x64 viewBox */,
  sand, ice, mud, fast, water /* lava? make it orange */, push, skirt /* side faces of raised floors */, tube,
  jingle: [hz, ...],
  prop(r) { return group },          // scenery outside the course; r() is a seeded random. Placed >= 0.5 m from any floor or wall
  post(p, look) { return group },    // custom mesh for posts with your `look` tag (default: a wall-coloured cylinder)
  decor(group, h) {},                 // anything extra; keep it off the course and out of the camera's way
  tick(group, dt, t) {},              // per frame; honour reducedMotion() for decoration
};
```

Look rules:
- Bright, chunky, rounded, flat colours, like the courses already there.
- The white ball must read at 3:1 or better against your felt and your surfaces.
- Keep geometry low-poly: one shadow light, 60 fps on an iPad.
- Decor must never sit on or float over the playing surface, and must not block the camera behind the tee.

## The curve: every world harder than the last

An average player (aim 1.7 degrees, pace 8%) should finish a hole this many strokes over par, on average over the course. `scripts/tune.cjs` measures it.
`step` counts courses in the order they are played: world w's courses w, w + 10, w + 20 are steps 3w - 2, 3w - 1, 3w. The target is `-0.4 + 0.35 (e^(0.07 (step - 1)) - 1)`.

| World | Average over par | Par total of a course | Feel |
|---|---|---|---|
| 1 | -0.4 to -0.35 | 50 to 56 | friendly: wide lanes, one idea a hole, birdies all round |
| 2 | -0.3 to -0.25 | 52 to 58 | still friendly, two ideas a hole |
| 3 | -0.2 to -0.15 | 54 to 62 | easy, but you start to think |
| 4 | -0.1 to 0 | 58 to 66 | you notice: a wrong choice costs a stroke |
| 5 | 0.05 to 0.2 | 62 to 70 | real lines, real timing |
| 6 | 0.25 to 0.4 | 66 to 74 | hard: narrow, high, hot |
| 7 | 0.5 to 0.7 | 70 to 78 | hard: locked doors, blind pipes, the first par 6s |
| 8 | 0.75 to 1 | 74 to 84 | hard: gravity itself |
| 9 | 1.1 to 1.4 | 80 to 92 | harder than anything before; par 7 allowed |
| 10 | 1.55 to 1.9 | 88 to 108 | bonkers: giant multi-stage monsters, many par 6s and 7s |

- **Inside a course** it climbs too: holes 1 to 4 sit about 0.4 under the course's target, 15 to 18 about 0.4 over. A breather now and then is good.
- **Hard, never cheap.** Hard comes from more to plan, tighter lines, timing, pace control, reading slopes. It never comes from a cup on a slope (putts from
  under a metre must drop 85% of the time in every world), from a green that throws a good putt back to the tee, from a landing nobody could see coming, or from
  a coin toss. A sharp player should reach par about half the time in worlds 6 to 9 and one time in four in world 10, and never hit the cap more than one time in four.
- **More strokes, not more misery.** A world 10 hole is long because it has six things to do, each a small win, with a safe place to lie after each one.
- **Courses 2 and 3 of a world** are more intricate as well as a step harder: at least 8 (then 10) holes of 3 or more distinct sections.
- **The last hole of a world** (hole 18 of course w + 20) is its boss: the biggest, strangest thing in that world, everything it taught, par at the top of its range.
- **No two holes alike.** Say each hole's one idea in its comment. If it could be any other hole's comment, it needs another idea.

The machinery comes in one piece at a time, and stays in play from then on:

| World | New here |
|---|---|
| 1 construction | the loop, big and forgiving (`min` 1.6) |
| 2 desert | launch pads: canyon jumps |
| 3 jungle | sorters: the temple's pipes |
| 4 snow | switches and doors |
| 5 pirates | switches and bridges: drawbridges and gangplanks |
| 6 volcano | cannons (pads with `v` and `dir`) and pushing wells: vents |
| 7 castle | two and three switches, doors that shut behind you (`on`), secret passages |
| 8 space | pulling wells: planets to swing round |
| 9 candy | a factory: belts, sorters, loops and switches in one machine |
| 10 sky | everything, at once |

## Long greens

Every course has 3 or 4 **long greens**: open, real-golf-course putting surfaces 8 to 15 m long
(full power rolls about 17 m), with broad tilted tiers, swales and ridges (wide, low bumps, r 1 to
3 m, h 0.05 to 0.2) and a cup on a flat spot. No gimmicks: the challenge is reading the break and
the pace. They must be makeable: par 2 or 3, and the solver's line should be a single smooth lag
or a lag and a tap-in.

## Auto holes: make them mental

An auto hole is a Rube Goldberg ride: at least 4 stages, e.g. a chute, a banked turn, a tube that
spits the ball at a fixed speed into a drain that spirals it round and round into the cup, or a
drain whose drop leads into a second drain. It must still nearly play itself (the holes-check rule:
its `sol` is one ace, and at least 11 of the 21 putts within 0.6 degrees and 0.036 power of it ace too).

Lessons from re-proving every auto hole under the real cup (no magnet pulls a slow ball in any more):

- **Centre the cup's bowl on the cup** and give it `flat: 0.12`. A wider flat bottom leaves a ring
  beside the cup where a slow, spiralling ball simply stops.
- **Centre each fling in its window.** With `keep: 0` everything after a tube is deterministic, so
  scan the tube's `add` (and `dir`) and pick the middle of the range that sinks, not one lucky value.
- **Put a tube mouth where the ball really runs.** A ball round a banked bend rides the outside rail;
  20-9's mouth moved under that line instead of the lane's centre.
- `node scripts/resolve.cjs --course N` checks and searches auto holes by this rule.

## Design brief: harder, for 12-year-olds

- **Shape of a course:** holes 1-5 are a warm-up that teaches the course's signature mechanic, 6-12 combine it with others, 13-18 are hard, and hole 18 is the showpiece.
- **Multi-part holes:** at least 5 holes per course are crazy 3-4 part holes. That means 3 or 4 distinct sections joined by ramps, drops, tubes or gaps: upper deck, then tube, then lower green, then a guarded cup.
- **Drains** (`drains: [{ x, z, r, depth, flat? }]`): a coin-funnel bowl. Its bottom is flat out to
  `flat` (default CUP_R + 0.07, about 0.145; use 0.12 under a cup, see above); outside that the floor rises,
  gently at the rim and steeply near the middle. A ball fed in sideways at the right pace spirals
  round one to three laps before it drops; too slow and it stops on the shallow rim. Feed one from a
  tube with `keep: 0` and a fixed `add` for a deterministic spiral. Depth 0.2 to 0.35, r 0.9 to 1.6.
- **Big hills** belong everywhere: bumps up to h 0.35, steep banks, crater cups, tilted greens that need reading.
- **Not a gimme:** at most 4% of tee shots may ace (`holes-check` enforces this). Aces should take a precise bank or a deliberate tube.
- **Difficulty and par total:** the table under The curve.
- **Risk-reward:** offer a short risky line (narrow ramp, tube, water carry) next to a safe longer line wherever you can.
- **Clean layouts:**
  - Every wall, post, mover, tube and zone sits cleanly; nothing overlaps or pokes through anything.
  - The cup sits on flat ground with clear approach space.
  - Movers never sweep the tee, the cup or a post, sit on flat ground, and keep a full ball of room (0.16 m) from every wall and post.
  - No gate slides lengthwise into a wall slot where a ball can be caught between the bar's end and the wall.
  - A mover's model matches what the sim collides with at ball height (see Mover models).
  - `holes-check` enforces most of this; the screenshots catch the rest.

## Mover models

A mover's `look` names a model in `MOVER_LOOKS` (`src/game.js`); each world's models sit at the end of its first
course's look file (`courses/c01.look.js` to `c10.look.js`, and `c99.look.js`), and any course of that world may use them.

| World | What moves there |
|---|---|
| 1 construction | crane, digger, barrier, girder, boom, wreck, roller, mixer, dumper, pile |
| 2 desert | weed, sandstone, armadillo, minecart, scorpion, rattler, corral, devil, whim |
| 3 jungle | turtle, stonehead, frog, idol, totem, door, bamboo, python, croc |
| 4 snow | snowball, gondola, iceblock, groomer, penguin, sled, seal, slalom, yeti, flake |
| 5 pirates | cannon, barrel, bridge, crate, crab, shark, kraken, mimic, sailboom, wheel, capstan |
| 6 volcano | lavaball, basalt, obsidian, geyser, salamander, dragontail, golem |
| 7 castle | ghost, pumpkin, skull, spider, knight, rook, cat, cauldron, zombie, portcullis, crypt, bookcase, windmill, broom, clockhand, halberd |
| 8 space | airlock, laser, satellite, robotarm, ufo, asteroid, martian, rover |
| 9 candy | wagon, engine, lollipop, donut, cane, press, gumball, jelly, gummy |
| 10 sky | sails, bee, tulip, wicket, goldgate, swan, balloon, hedge, cloud |
| bonus nine | neonsign, flipper, popper, fan, dodgem, mallet, raider, mothership |

- **Where it stands:** on y = 0, its middle (or its hinge) at the origin, facing +z.
- **What the ball meets** is what is drawn at ball height: a bar of half-length `len` and half-width 0.05 along local z (a swing's from the hinge to +z, a
  spin's one per blade at `i * PI / blades`), or a disc of radius `r`. Anything wider goes above 0.25 m or lies flat.
- **Build it with `moverKit()`**, the shop's model kit plus struts, wires, lumps, rocks and skins. Materials that look the same are merged, so a model
  costs one draw for each material, and `moverPart` one more for each part that moves by itself.
- **Round things roll:** `moverRoll(g, part, radius, hop?)` turns the part by the metres it has gone. Wheels: `moverAxle`.
- **Things with a front face the way they go:** set `g.userData.turn = true` on a slide and it turns round at each end; an orbit always looks ahead.
- **Things that come up:** `moverRise(g, part, height)`. This is the game, so it also runs under reduced motion; everything else on a model holds still.
- **Legs, wings, bubbles:** `part.userData.ch = { rx: [c, rate, a, f, p, ...] }` is `c + rate * t + sum a * sin(f * t + p)` on one axis (`px py pz rx ry rz`);
  with `part.userData.by = 1` the `t` is metres gone, so a walk keeps pace with the ground. The app replays the same numbers.
- **Rocks** are closed: `rockMesh(r, seed, material, squash?)`. Never push a mesh's corners about one at a time: each triangle has corners of its own and
  the rock tears open along every edge (`render-check` looks for torn meshes).
- No more than twelve movers in the game wear one look, and a third of all movers do something other than slide to and fro.

## Workflow (your course only)

Set `CHROMIUM=/opt/pw-browsers/chromium-1194/chrome-linux/chrome` for the screenshot tool.

```sh
node scripts/tune.cjs --hole N-7,N-8 --write              # par proven (sol written back), three players, held to the curve: 5 to 40 s a hole
node scripts/tune.cjs --course N --write                  # the whole course: a few minutes, once near the end
PUTTX_ONLY=N node tests/holes-check.cjs                   # well formed, nothing stuffed, sol replays, not a gimme
PUTTX_ONLY=N node tests/lint.cjs                          # 0 findings
PUTTX_ONLY=N N=150 node scripts/mover-fuzz.cjs            # after any hole with movers: prints only the putt count when clean
node scripts/shot.cjs --course N [--hole N-7]             # PNGs in preview/shots/cNN/: LOOK at them
```

- Give a new hole `sol: []`; `tune --write` fills it. After any change to a hole run it again; the old `sol` may be stale.
- A tune line reads: strokes over par for the new, average and sharp player, the target, then for the average player the rate of hitting the cap, balls lost,
  putts that got nowhere, seconds a putt rolls, putts under a metre that drop, aces, and rounds at par or better. Notes at the end say what to look at.
- The Mac has 10 cores shared with other agents: `--jobs 3` at most, and tune holes one or two at a time while you design.
- Never run `npm test` or `npm run build`, never write `index.html`, and never commit; the lead integrates.
