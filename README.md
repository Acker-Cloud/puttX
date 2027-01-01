# PuttX

Hard 3D mini golf for 12 year olds: ten worlds of three 18-hole courses, from a construction yard to a
sky kingdom, with a real putter stroke and a pro shop. One `index.html`, no reading, works offline.
Play at **https://acker-cloud.github.io/puttX/**. The native iPhone and iPad app is in `ios/`.

## How to play

- **Aim:** drag the course left or right; the arrow buttons nudge a quarter degree. The eye shows
  the whole hole from above.
- **Putt:** on the swing pad (right), touch, pull down for the backswing and push back up through
  where you touched. Longer backswing, longer putt.
- **Mishits are real:** decelerate and it comes up short, jab and it runs long, drift sideways and
  you push or pull it, strike off the sweet spot and it dies and twists. The readout after each
  putt shows your path, strike point and tempo.
- **Real physics:** the ball slides off the putter before it rolls, checks off the rails, and the cup is a
  real hole: hit it too hard and it hops out or lips round the edge.
- **Against the rail?** Real mini golf lets you move it out a putter head. PuttX does it for you.
- **Two extras, always open.** Par 2: a real Putt-Putt style course on a summer night, green carpet,
  aluminium rails, eighteen par 2s. Cosmic: nine holes in neon, each one an arcade machine.
- **Friends:** pick 1 to 4 players in the options (the gear, or the three balls on a course map). With two or
  more, a course tees off as pass and play: a crown for each hole's best, a scorecard and a rematch.
- Coins from every hole buy putters (more forgiving) and balls (pure style) in the pro shop.

## For grown-ups

- **No fail states.** After double par the ball rolls itself in. Stars (1 finish, 2 par,
  3 under par) and best scores only ever go up.
- **Hard but fair.** Every par is proven by a solver bot, and a second bot with human-sized aim
  and pace errors measures how hard each hole really is.
- **Quiet mode.** The speaker on the map mutes everything. It sticks.
- **Home screen.** In Safari: Share, then Add to Home Screen. It launches full screen in landscape.
- **Progress** lives in this browser's local storage. Clearing website data resets it.

## Development

See `CLAUDE.md`. `npm ci && npx playwright-core install chromium && npm run build && npm test`.

MIT licence. three.js r170 is inlined under its MIT licence.
