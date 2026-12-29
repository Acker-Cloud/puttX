# UI overhaul: the Clubhouse

Decided. The owner approved the Clubhouse direction (deep club green, ivory scorecard paper, brass, one
serif with tabular numerals, monoline glyphs) and it is built in the web game.

- **The design:** `docs/design/ui-overhaul/final-spec.md`, with the approved frames and the mockup they
  come from in `docs/design/ui-overhaul/final/`. The three directions it was chosen from, and the
  judges' notes, sit beside it.
- **In the code:** tokens, the drawn kit and every scene's rules are the numbered sections of the
  `<style>` in `src/shell.html`; the glyphs are its `<symbol id="g-...">` sprite, drawn with `I(name)` in
  `src/game.js`, next to `win`, `layout`, `medal`, `coin`, `gold` and `tok`.
- **Course windows:** `courseStill` photographs a real hole of each course while no hole is in play and
  keeps the picture in IndexedDB; until then a painted window stands in.
- **Icons:** `docs/icons/`, rendered by `node scripts/render-icons.cjs`.
- **To look at it:** `node scripts/ui-shots.cjs <folder> [scene,scene]` photographs every scene at iPad
  and phone sizes.

## Rules that hold

- Zero words on screen: numerals and symbols only (`aria-label`s are fine; the logo is the one
  exception). The suites check it.
- Tap targets at least 88 stage px (the stage is 1200 x 700, scaled to fit); no text under 20.
- One offline file: system font stacks and inline SVG, no web fonts or external assets.
- `prefers-reduced-motion` stills everything decorative. No em dashes anywhere.
