# PuttX for iOS

A full native port: Swift, SwiftUI for the glass and broadcast UI (`docs/design/glass/spec.md`), RealityKit for the course, iPad and iPhone.
Free, no in-app purchases, no ads, no analytics. Core Haptics, Game Center, iCloud saves, game controllers.

## The one rule: JS stays the source of truth for holes

Holes are authored in `courses/cNN.sim.js` and proven by the JS solver. They are not ported by hand.
`scripts/export-ios.cjs` resolves every hole to `ios/PuttXCore/Sources/PuttXCore/Resources/holes.json`
and records golden putts (every hole's `sol` replay plus a fixed fan of 12 shots, each with every
contact) to `ios/PuttXCore/Tests/PuttXCoreTests/Resources/golden.json`.

The Swift sim (`ios/PuttXCore`) is a line-for-line port of `// #region sim` and must match those
putts **to the bit**: same end, same step count, same contacts with the same speeds, same rest spot.
It can, because the JS sim already brings its own fdlibm `sin`/`cos`/`exp` and uses `sqrt`, never
`hypot`. A 1e-10 change to one constant fails hundreds of putts, so the test has teeth.

Changing the physics: change JS, re-prove (`node scripts/resolve.cjs`), re-export, mirror the change
in `Sim.swift` keeping the JS evaluation order, run `swift test`. `npm test` (suite `ios-check`)
fails while the exported JSON is stale; the `ios` workflow runs the parity tests on Apple silicon.

The app icon (the X in gold on turf, the ball on its crossing; normal, dark and tinted) is drawn by
`blender -b -P scripts/render-app-icon.py`, about a minute; `icon-check` measures the three pictures. A phone may keep
showing the icon it had until it is restarted.

    node scripts/export-ios.cjs                     # after any course, look or physics change
    cd ios/PuttXCore && swift test -c release       # parity, about 2 s
    cd ios && xcodegen && open PuttX.xcodeproj      # the app (brew install xcodegen)

The app takes launch arguments for testing: `-route title|career|pick:N|picked:N-M|quick|multi|profiles|editor:N|worlds|world:N|map:N|hole:N-M|card:N|shop`,
`-demo` (a profile with every course played), `-mid` (one part way through world 2), `-players N`, `-hand L`,
`-neon`, `-name ZAC -face 8` (the player's name and character), `-options` (the options sheet open) and `-about` with it,
`-down 0.1,0.5` (the main menu's buttons held down there).
`-then career,title` goes on to those routes, four seconds apart. A profile any of these makes up is never saved, here or in iCloud.
The routes `done:N-M`, `pass:N-M`, `board:N-M`, `partycard:N` and `tiecard:N` open the end-of-hole and party screens
directly. `-route market:g7` opens the shop on a gold item, and `market:g7@2.8` holds its preview 2.8 seconds in.
`-gold g1,g7` wears those items for a run (a putter or a ball from the coin tabs too: `-gold g15,g16`), `-gold all` owns them all and wears none; with `-route done:1-1` (the hole
plays its own ace) that shows an effect on the course, and `-held 1.2` stops it 1.2 seconds in. `ios/scripts/shots.sh`
screenshots every scene on an
iPad and an iPhone simulator; CI uploads them as the `shots` artifact.

What else export-ios writes for the app: `ios/PuttX/Resources/looks.json` (each course's palette, as
`lookOf` resolves it), the UI glyphs as vector SVGs in `ios/PuttX/Assets.xcassets/Art`,
and `play.json` (720 pad gestures scored by the web's `computeStroke`, and `toFixed` cases) for the
stroke tests.

Also from the web, so the app never re-authors what the web already draws:

- `scripts/export-scene.cjs` runs the web's own `buildHoleScene` for every hole in headless Chromium and
  writes the scenery (`ios/PuttX/Scene`: content-hashed meshes, textures, a deflated manifest per hole).
  Anything a course look's `tick` moves becomes a rig with a formula per channel, checked against the
  real tick for 3 s before it is written; the flagstick is a named rig the game poses. Then
  `node scripts/pack-scene.cjs`. `scripts/check-scene.cjs` holds a rebuilt frame to the web's pixels.
- `scripts/export-gear.cjs` builds every pro shop item with `src/gear.js`'s builders and the gold market's meshes with `src/shop.js`'s, and photographs it for its card
  (`ios/PuttX/Resources/Gear/shop-<id>.webp`): a coin putter or ball cut out, so the card shows through, and a gold item
  in the market's dusk. `--only p1,g3` does those alone, and `--out <dir>` writes elsewhere.
- `scripts/export-stills.cjs` photographs a hole of every course with the web's renderer: `home-<course>` for the
  picture behind home, and `still-<course>` for `Still` and `RoomBackground`, which no screen uses since the climb
  (`ios/PuttX/Assets.xcassets/Stills`). Rerun it when a course's look or the hole it shows changes.
- `export-ios` also writes `shop.json` (stock and coin table) and golden values for the extras (lost-ball
  spots, daily keys) and the shop (coins per finish, every putter's feel), held bit-exact by `swift test`.
- `scripts/export-cast.cjs` photographs each world's character and its numbers 1 to 18 (`ios/PuttX/Resources/Cast`, with
  their sizes in `cast.json`).
- `scripts/export-cast3d.cjs` writes the same characters and digits as geometry (`ios/PuttX/Scene/cast`), so they can stand
  on the course itself. Rerun it, then `pack-scene.cjs`, when `src/cast.js` changes.

- `scripts/export-maps.cjs` photographs every hole from above and cuts a slice of every course's ground, with three clouds
  (`ios/PuttX/Resources/Maps`, with where the flag, the tee and the figures stand in `maps.json`). It takes again only what
  changed (a hole, its course's look, or the script), so run it after any course change: `--only h12-8,i2` and `--all`
  force it, `--out <dir>` writes elsewhere. A hole with no picture is drawn as a plan.

The UI is glass and broadcast (`docs/design/glass/spec.md`, with ten pictures, and `geometry.md`): the course fills the
screen, one bar of glass stands at its foot with a coloured end, and every number is a heavy slanted figure.
`ClubLayout` in PuttXCore works out every screen's boxes in points on a grid of 8, from the stage and its safe area;
its tests hold geometry.md's rules on nine iPhones and iPads. `UI/Theme.swift` (`Club`) has the tokens, the glass and the
buttons, `UI/ClubKit.swift` the parts (`GlassBar`, `Plate`, `Lab`, `Against`, `ScoreCell`, `ScoreTable`, `Ticks`, `Still`,
`RoomBackground`); `Ic` draws the web's glyph sprite, exported by `export-ios.cjs` to `Art/g-*`.

- Scores are written the way golf writes them, and only in `PuttXCore/Scoreboard.swift` and `ScoreText`: E for even, a true
  minus or a plus, the marks round a score (circles under par, squares over), a card's OUT, IN and TOT, a leaderboard's
  places (a T for a tie) and THRU, and `Round.shot`, the shot being played. Spoken labels say it in words. The only
  words on screen are the wordmark, golf's labels, which `Lab` draws (HOLE PAR SHOT OUT IN TOT THRU), the names of the
  menus' buttons (`Lab.Word`), and the About page.
- Figures are Barlow Condensed ExtraBold Italic (`Resources/Fonts`, OFL), cut down to digits, signs and the letters of
  PUTTX and those labels: any other letter falls back to the system's face, so nothing else may be set in it. `Fig` draws
  one in a box that is only its ink, so it centres and lines up by eye; `Ic` does the same for a glyph. The app logs
  `FIGURES BarlowCondensed-ExtraBoldItalic` at launch once the font has loaded.
- The one colour is named by what it says, in `Club` only: `accent` (the main action, chosen) and `earned` (stars,
  progress), each with the ink read on it. `under` is the leaderboard's red, for under par and nothing else. A world's own
  tint (`Club.tints`, the web's `WORLD_TINT`) is for the wordmark's X and the ring round what is selected.
- There is one 3D view, `Theatre`, kept for the life of the app. Home, a hole in play and its result are all on it: the
  course on the stage changes (`LoadedCourse`) and who directs it (`HomeDirector`, `HoleDirector`), so play moves the
  camera and loads nothing. A course is made off the main thread where RealityKit allows (`ScenePrep`), the next hole's
  while this one is played (`Theatre.ready`, dropped on a memory warning), and until a new course has drawn three frames
  the last thing seen stays over it: never an empty frame. `Stills` keeps home's last picture for the next launch.
- Where a camera may stand and how it gets from one place to another is worked out in PuttXCore (`HeroShot`, `CameraFlight`,
  `Skyline`) and tested on every hole: nothing of the scenery between it and the flag, no way through a hill.
- `Pace` is how often the course is drawn: 30 a second while home stands by the flag, 60 as its camera moves, the screen's
  own rate in play, and not at all when something covers home or the phone is hot or on Low Power Mode. RealityKit has no
  setting for it, so `Pace` watches at launch for the engine's own display link; if it finds none everything runs at full rate.
- A frame is worth a number of the physics' steps (`Pacer`), the same steps whatever the number: slow motion near the cup,
  and three times as many while a finger holds a slow ball (`Hurry`).
- How each kind of finish is told is `Finish` in PuttXCore: when the number lands, how hard, the chip, the stars, the coins.
  `HoleDirector` plays it on the course and `DoneCard` on the glass, off the same clock. `PuttReplay` is the putt behind it.
- The cast (`UI/Cast.swift`): numbers made of the world's stuff and its character, on home, the worlds, a world and a
  finished hole. How they move is `CastMotion` in PuttXCore, the same curves as `src/cast.js`; `CastStage` plays it on
  layers, `Troupe` on the course, and holds the last pose under Reduce Motion. Pictures are decoded off the main thread, a hole's while it is played.
- Glass is a real blur over the live course, home's picture and the skies (`live`), and plain ink on a cell or a plate that
  stands on one. A menu stands under its course's sky, darkened (`Backdrop`). Under Reduce Transparency every plate is 88% ink.
- Every control is pressed in one way (`UI/Press.swift`): it goes down at once with a click and a knock, stays down long
  enough to be seen (`PressGate` in PuttXCore), and comes up on a spring. `ClubButtonStyle` is the only button style, and
  `GoldKey` the only gold.
- The worlds are a climb (`Scenes/Climb.swift`): `Climb` in PuttXCore says how high and how hard each world is, and
  everything on the way is placed by where the scroll view is. `UI/Maps.swift` has the pictures (`MapStore`), a course on
  its ground (`SliceView`), its sky (`SkyView`, and `Backdrop` behind a menu) and the difficulty bars (`Steep`).
- Screens change in one way (`UI/Passing.swift`, its sums `Passage` in PuttXCore). A new route needs a depth there, and a
  pair of spots if it shares something with its neighbour. Between home and a hole, or two holes, the zoom is the camera's:
  `ScreenChange` only slides the glass away. To and from any other screen the stage goes with the glass on it.
- What is on screen is one value, `AppModel.place`: the route, which visit it is, and the play, set in one step in `go()`.
  It is a `Told` (PuttXCore), written before anyone hears of it. A plain `@Observable` property tells first and writes after,
  and with another change waiting SwiftUI draws in between and never looks again: the app stood on home with a hole asked
  for. Use `Told` for anything a screen hangs on. Each visit is a screen of its own, since one called back before it had
  quite left never appears; and who directs the stage is said in `AppModel.direct()`, not as a screen appears.
- What leaves the stage is kept until a few more frames are drawn (`Theatre.hold`): RealityKit draws on its own thread, and
  the ground is a `LowLevelMesh`, which is freed the moment nothing in Swift holds it.
- The shop's stage (`Scenes/Studio.swift`) is one RealityKit scene for the whole visit.
- A shop picture is a file in the bundle (`Resources/Gear`), drawn by `ShopImage` in `Scenes/Shop.swift`. `ShopArt` decodes
  it off the main thread at about the size it is shown and keeps it; the pages either side of the open one are readied too.
- The shop's cards are one strip, two rows deep, turned four columns at a time (`ShopStrip` in PuttXCore). A last page
  that is not full keeps only the columns it needs and the strip stops at the grid's edge, so any number of items fills
  the view.
- One row, one height: 64 pt for a button and 80 for the bar on a phone, 88 and 104 on an iPad, 24 from the top and the
  foot, and 8 or 16 between. A new control takes its box from `ClubLayout` and joins the tests' lists, never a loose offset.

The bundle id is a placeholder (`com.puttx.app` in `ios/project.yml`); set yours and a team before
running on a device.

## Roadmap

| Phase | What | State |
|---|---|---|
| 1 Core | sim, putts, border relief, rounds, progress, catalog, parity tests, CI | done |
| 2 Shell | XcodeGen project, SwiftUI scenes, one stage scaled for iPad and iPhone, 64 pt targets, no words, CI screenshots | done |
| 3 Play | the DS-style swing with `FEEL`, aim, cameras, a 240 Hz live loop, drift, hit-stop, slow motion, the drop | done |
| 4 Course | RealityKit: exported scenery with its animation, movers with the parts that roll, turn and come up on them (`rigs`), native turf and terrain, sky, fog, the flagstick, neon night (`--neon`, holes/<key>.n.json) | done |
| 5 Sound | the WebAudio synth on AVAudioEngine, neon night's beat; Core Haptics (strike, windup, roll rumble, cup) | done |
| 6 Platform | Game Center, iCloud key-value saves (joined, nothing lost), GameController | done; needs App Store Connect ids |
| 7 Extras | mulligans, lost balls, goals, daily hole, ghosts, ace replay, FX, tracer, pro shop, pass and play, practice and the guide, slope read, birdie tracker | done; shot codes to come |
| 8 Ship | icons, launch screen, accessibility, App Store listing (Kids Category: free, no data collected) | |

Notes:
- The first minute (`Lessons` in PuttXCore says what is due and when it is learned; `Scenes/Coach.swift` shows it). On a
  profile with fewer than twelve holes a ghost hand plays the real pad: the stroke, then the aim, the pace, the slope button and
  a gap, one at a time, each only while the ball waits and after a pause. Any touch ends it, a hole shows each at most three
  times, and what is learned is in the save (`taught`). It draws on the course through `HolePlay.demo`, which the round
  never reads. After a miss that the stroke itself caused, `SlipCard` says how: left, right, too soft, too hard.
- Saves on several devices (`SaveKeeper`, `SaveBook` in PuttXCore; `Platform/CloudSave.swift` is only the two stores).
  The save tests play up to three devices against a fake iCloud in every order; they never touch a real account.
  - Every device writes only its own iCloud key, `puttx.v3.<slot>.<device>`, so none can write over another. A profile is
    all of them joined: the best of each hole, everything bought, found or learned; coins, tokens and birdies earned apart
    add up; the same coins spent twice leave both items and no debt.
  - Joining gives the same whatever comes first, late or twice, and a device writes only when iCloud lacks something it
    has (values, not bytes), so it always goes quiet.
  - A setting's last change wins, on every device.
  - A hole rebuilt since it shipped (`courses/editions.json`, written by `scripts/editions.cjs`, and `ed` in holes.json)
    starts its best score, its ghost and all totals again. Its runs are filed under "7-1@2" (`Catalog.runs`), beside those on
    it as it was, under "7-1". Stars, open doors, aces and first-clear payments are of both. An older build is told of the
    hole as it was, and what it writes is of that too. For a third edition: `editions.cjs --shipped <dir> --edition 3`.
  - An erase notes exactly what it saw (each device's stamps), and that is gone everywhere for good. What it had not seen,
    or came after, stays. No two devices' clocks are ever compared for it, so a wrong clock cannot wipe a profile. An older
    build's save has no stamps, so one that only repeats what was erased and one started afresh with the same or worse
    scores look alike: both go. That is so only for as long as a device is not updated; what is dropped is in SaveBackups.
  - `puttx.save.<slot>` is the copy older builds read and write. It is not made until a day after iCloud first answered
    (keys come down one at a time, so another's arrival proves nothing), and never on
    another device's news alone. An older build keeps one total of everybody's coins, so the copy says which device
    counted what (lines starting "=" in `firsts`, which older builds carry along), and nothing counts twice when that
    phone is updated in its turn.
  - A device's number is in Application Support/device, which no backup takes along. A device silent for two months loses its
    copy in iCloud once another has all of it.
  - A save this build cannot read (`v` above 3, or broken) is never written over. The local save a join or an erase
    replaces is kept in Application Support/SaveBackups: the newest five, and the first of each of the last seven days.
- The gold market (docs/GOLD_BALLS.md): the rules (`Shop`, `Progress`, `Gold`) and every effect's motion (`GoldFX`) are
  in PuttXCore, checked against the web's numbers in `goldfx.json`. The app only draws them: `Render/Gold*.swift`
  (sprites, ribbon, shows, flags, crown), `Audio/GoldSounds.swift`, and the shop's tab, whose logic
  (`Model/GoldMarket.swift`) is apart from its looks (`Scenes/GoldMarketView.swift`, `Scenes/GoldPreview.swift`).
  The tab is a strip of named tiles, ALL and what each of the four kinds has in use, over the open kind's choices. The first
  choice is OFF and one is always in use, so no two clash (`toggleGold`). ALL takes all the
  gold off, or puts on what each kind last wore (`GoldRack`, kept on the device). Only the royal ball wears the crown.
  After changing an effect on the web run `node scripts/export-gear.cjs --only g1,g2 && node scripts/pack-scene.cjs` (the ids that changed), which
  rewrites the meshes, the cards and `goldfx.json`, and match it in `GoldFX.swift`.
- Renderer is RealityKit, not SceneKit (deprecated in 2025).
- Minimum iOS 18.
