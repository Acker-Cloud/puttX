#!/usr/bin/env node
/* gold-max: how many gold balls (hidden lost balls, one a hole at most) the courses really hold, and
   how easily they are found. Runs the page's own search (lostSpot in src/game.js) over every hole.
   Run it after a course change: the gold market's prices (GOLD in src/shop.js) and docs/GOLD_BALLS.md
   rest on the total. Minutes, one core.
   Usage: node scripts/gold-max.cjs [--json]   (PUTTX_ONLY=1,11,21 for some courses) */
'use strict';
const fs = require('fs');
const path = require('path');
const { loadSim } = require('../tests/sim.cjs');

const S = loadSim(), src = fs.readFileSync(path.join(__dirname, '../src/game.js'), 'utf8');
const lib = src.slice(src.indexOf('const LOST_SHOTS'), src.indexOf('function lostStep')).replace('let lostMesh = null;', '');
const names = ['BALL_R', 'WALL_HALF', 'TUBE_R', 'groundH', 'onFloor', 'zoneAt', 'closestOnSeg', 'sweepGap'];
const { LOST_SHOTS, LOST_R, lostScore } = new Function(...names, lib + '\nreturn { LOST_SHOTS, LOST_R, lostScore };')(...names.map(n => S[n]));

/* a putt's path as the pick-up sees it: rolling on the green, not in the air or a tube */
function roll(h, at, a, p, t0, keys = 0) {
  const b = S.launch(S.newBall(h, at[0], at[1], keys), a, p), pts = [];
  let t = t0, n = 0, end = null;   /* 40 s: MAX_SIM_T, as simulatePutt gives up */
  while (!end) {
    end = S.stepBall(h, b, t); t += S.SIM_DT;
    if (!b.air && !b.tube && n % 4 === 0) pts.push(b.x, b.z);
    if (!end && ++n * S.SIM_DT > 40) end = 'timeout';
  }
  return { end, keys: b.keys, at: end === 'stop' ? S.restSpot(S.variantOf(h, b.keys), b.x, b.z) : [b.x, b.z], pts };
}
const passes = (pts, s) => { for (let i = 0; i < pts.length; i += 2) if (Math.hypot(pts[i] - s[0], pts[i + 1] - s[1]) < LOST_R) return true; return false; };

const out = { total: 0, holes: 0, courses: {}, none: [], tee: 0, sol: 0 };
for (const c of S.allCourses()) {
  let n = 0;
  for (const h of S.WORLDS[c].holes) {
    out.holes++;
    let best = 0.25, spot = null;
    const rolls = LOST_SHOTS.map(([a, p]) => roll(h, h.tee, a, p, 0));
    for (const r of rolls) if (r.end === 'stop') { const s = lostScore(h, r.at[0], r.at[1]); if (s > best) { best = s; spot = r.at; } }
    if (!spot) { out.none.push(h.key); continue; }
    n++;
    out.tee += rolls.filter(r => passes(r.pts, spot)).length / rolls.length;
    let at = h.tee, hit = false, keys = 0;
    for (const [a, p, t0] of h.sol || []) { const r = roll(h, at, a, p, t0 || 0, keys); keys = r.keys; hit = hit || passes(r.pts, spot); at = r.at; }
    if (hit) out.sol++;
  }
  out.courses[c] = n; out.total += n;
}
if (process.argv.includes('--json')) console.log(JSON.stringify(out));
else {
  for (const w of S.WORLD_ORDER) console.log(`world ${w}: ${S.coursesOf(w).map(c => out.courses[c]).join(' + ')}`);
  for (const c of S.EXTRAS) if (c in out.courses) console.log(`course ${c}: ${out.courses[c]}`);
  console.log(`${out.total} gold balls on ${out.holes} holes; none on ${out.none.length}: ${out.none.join(' ')}`);
  console.log(`a blind tee putt rolls over one ${(out.tee / out.total * 100).toFixed(1)}% of the time; the proven par line does on ${out.sol} holes`);
}
