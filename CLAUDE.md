# PuttX: notes for Claude Code

Hard one-file 3D mini golf for players around 12: ten worlds of three 18-hole courses, two extras (PAR 2 is
course 98, COSMIC course 99), a DS-style putter swing, a pro shop. The shipped `index.html` is
**generated** by `npm run build` from:

- `src/shell.html`: CSS and scene markup
- `src/game.js`: the game script (sim, save, audio, render, play, scenes, fx, boot)
- `src/shop.js`: the pro shop (coins, putters, balls), inlined before boot
- `courses/cNN.sim.js` + `courses/cNN.look.js`: one course's holes (sim region) and look (render)
- three.js r170 from `node_modules`

Never hand-edit or Read `index.html` (the three.js line is ~690 KB). Edit the sources and run
`npm run build`; `build-check` fails when `index.html` is stale. `SPEC.md` is the design,
`docs/COURSE_GUIDE.md` the hole format and course brief, `docs/RESEARCH.md` the feature backlog.

## Rules the suites enforce

- Zero words on the web page: numerals and symbols only. `aria-label`s are fine. The exceptions are the
  logo on the title sign (`data-logo`) and golf's scoreboard labels (`LABELS` in `tests/lib.cjs`).
  The iOS app is different: it names its menus and buttons in plain words.
- No fail states: every hole finishes (the stroke cap, double par, auto-sinks); stars and bests only go up.
- Tap targets at least 64 px rendered at 1024x768 (88 stage px buttons).
- Glass and broadcast UI, web and app: the tokens and components in `docs/design/glass/spec.md`, exact placement in
  `docs/design/glass/geometry.md` (`layout-check` measures it). The course fills the screen, one glass bar at its foot, heavy
  slanted figures, one accent. In play nothing covers the aim line or the hole. `contrast-check` measures every pair.
  The 3D course is realistic: procedural turf, material borders, landscaping, a real cup.
- The `// #region sim` block is DOM-free, THREE-free and deterministic (no Math.random, no
  clocks). `tests/sim.cjs` runs it in Node straight from `src/` and `courses/`. Keep it that way.
  The pro shop may change how a swing gesture becomes (angle, power) via `FEEL`, never the sim.
- Every hole: par proven by the solver (`sol`), at most 4% of tee shots ace, nothing stuffed
  into anything (`holes-check`).
- Honour `prefers-reduced-motion` for anything decorative.
- No em dashes anywhere.

## Working here

    npm ci && npx playwright-core install chromium
    npm run build                          # src/ + courses/ + three.js -> index.html
    npm test                               # every suite (builds preview/test.html itself)
    npm run lint                           # ESLint over the assembled game script, 0 findings
    npm run solve -- --course 5 --bot      # prove pars, print sol arrays, measure difficulty
    node scripts/resolve.cjs [--course 5]  # after a physics change: re-prove every hole, write sols back
    PUTTX_ONLY=5 node tests/holes-check.cjs  # one course's holes
    npm run shot -- --course 5 [--swing]   # PNGs of every hole in preview/shots/
    python3 -m http.server 4173            # then http://localhost:4173/?hole=1-3 or ?map

## iOS port

`ios/` is a native Swift port (`docs/IOS.md`). Holes stay authored in JS: after any course or sim
change run `node scripts/export-ios.cjs`, and mirror sim changes in `ios/PuttXCore/Sources/PuttXCore/Sim.swift`
in the same evaluation order. `cd ios/PuttXCore && swift test -c release` must stay bit-exact with JS.
