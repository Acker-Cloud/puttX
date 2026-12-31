#!/usr/bin/env node
/* mover-fuzz: fires putts at every mover on every hole that has one (PUTTX_ONLY=3,13 for some
   courses, N=150 putts a hole) and flags what a moving part must never do: a ball that jumps more
   than a step can carry it (teleport), a mover and a wall hitting in the same step (pinchStep), a
   ball left overlapping a mover (overlapAfter), a ball through the walls of a walled hole
   (escapedWalls), a resting ball a mover keeps knocking (driftLoop, driftNoMove), and a mover that
   carries a ball for over half a second (ride, the mildest). Prints nothing but the putt count when clean. */
'use strict';
const path = require('path');
const ROOT = path.join(__dirname, "..");
const { loadSim } = require(path.join(ROOT, 'tests/sim.cjs'));
const S = loadSim();
const hyp = Math.hypot;
const stats = {}; const examples = {};
function flag(kind, key, info) { stats[kind] = stats[kind] || {}; stats[kind][key] = (stats[kind][key] || 0) + 1; examples[kind] = examples[kind] || {}; if (!examples[kind][key]) examples[kind][key] = info; }
let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
const courses = Object.keys(S.WORLDS).map(Number).sort((a, b) => a - b);
let putts = 0;
for (const w of courses) for (const h of S.WORLDS[w].holes) {
  if (!h.movers.length) continue;
  const N = +process.env.N || 150;
  for (let i = 0; i < N; i++) {
    /* aim roughly at a random mover */
    const m = h.movers[i % h.movers.length], st = S.moverState(m, 0);
    const arm = m.kind === 'swing' && st.bars[0], tx = m.kind === 'spin' ? m.x : arm ? (arm[0] + arm[2]) / 2 : st.x, tz = m.kind === 'spin' ? m.z : arm ? (arm[1] + arm[3]) / 2 : st.z;
    const from = h.tee;
    const ang = Math.atan2(tx - from[0], tz - from[1]) * 180 / Math.PI + (rnd() - 0.5) * 30;
    const power = 0.15 + rnd() * 0.85, t0 = rnd() * 20;
    const b = S.launch(S.newBall(h, from[0], from[1]), ang, power);
    let t = t0, n = 0, end = null, moverHits = 0, lastHit = 0;
    putts++;
    while (!end && n < 240 * 40) {
      const px = b.x, pz = b.z, ps = hyp(b.vx, b.vz), pair = b.air, py = b.y, hl = b.hits.length, pt = !!b.tube;
      end = S.stepBall(h, b, t); t += S.SIM_DT; n++;
      if (pt || b.tube) continue;
      const jump = hyp(b.x - px, b.z - pz), s = hyp(b.vx, b.vz);
      const newHits = b.hits.slice(hl);
      const mh = newHits.filter(x => x[0] === 'mover');
      if (mh.length) {
        moverHits++;
        /* fastest mover surface speed near the ball */
        let ms = 0;
        for (const mm of h.movers) { if (mm.kind === 'spin') ms = Math.max(ms, Math.abs(mm.w) * (mm.len + 0.08)); else { const q = S.moverState(mm, t - S.SIM_DT); ms = Math.max(ms, mm.kind === 'swing' ? Math.abs(q.w) * (mm.len + 0.08) : mm.kind === 'pop' ? Math.abs(q.vr) : hyp(q.vx, q.vz)); } }
        if (s > ps + 2 * ms + 0.3) flag('speedGain', h.key, { ang, power, t0, n, ps, s, ms });
        if (pair && py > S.groundH(h, px, pz) + 0.25 + Math.max(0, ...h.movers.map(q => q.rise || 0))) flag('hitInAir', h.key, { ang, power, t0, n, y: py - S.groundH(h, px, pz) });
        if (newHits.some(x => x[0] === 'wall' || x[0] === 'post')) flag('pinchStep', h.key, { ang, power, t0, n });
      }
      if (jump > ps * S.SIM_DT + 0.03 && !end) flag('teleport', h.key, { ang, power, t0, n, jump, ps });
      /* still overlapping a mover after the step */
      if (!b.air && S.moverTouch(h, b, t - S.SIM_DT) && hyp(b.x - px, b.z - pz) > 0) {
        /* depth */
        let depth = 0;
        for (const mm of h.movers) { const q = S.moverState(mm, t - S.SIM_DT); if (q.bars) for (const [ax, az, bx, bz] of q.bars) { const p = S.closestOnSeg(ax, az, bx, bz, b.x, b.z); depth = Math.max(depth, S.BALL_R + S.WALL_HALF - hyp(b.x - p[0], b.z - p[1])); } else depth = Math.max(depth, (mm.kind === 'pop' ? q.r : mm.r) + S.BALL_R - hyp(b.x - q.x, b.z - q.z)); }
        if (depth > 0.005) flag('overlapAfter', h.key, { ang, power, t0, n, depth });
      }
      if (!Number.isFinite(b.x + b.z + b.y + b.vx + b.vz)) { flag('nan', h.key, { ang, power, t0, n }); break; }
    }
    if (!end) flag('timeout', h.key, { ang, power, t0 });
    if (moverHits > 120) flag('ride>0.5s', h.key, { ang, power, t0, moverHits });
    if (end === 'oob' && !h.open && !h.zones.some(z => z.surf === 'water')) flag('escapedWalls', h.key, { ang, power, t0, x: b.x, z: b.z });
    if (end === 'stop') {
      /* does it rest where a mover will hit it? simulate drift loop */
      let at = S.restSpot(S.variantOf(h, b.keys), b.x, b.z), drifts = 0, tt = t;
      for (let k = 0; k < 240 * 30 && drifts < 12; k++) {
        const rb = S.newBall(h, at[0], at[1], b.keys);
        if (S.moverTouch(h, rb, tt)) {
          drifts++;
          let e2 = null, n2 = 0; const from2 = at.slice();
          while (!e2 && n2 < 240 * 40) { e2 = S.stepBall(h, rb, tt); tt += S.SIM_DT; n2++; }
          if (e2 === 'oob') { if (!h.open && !h.zones.some(z => z.surf === 'water')) flag('driftEscaped', h.key, { ang, power, t0, at: from2 }); at = from2; }
          else if (e2 === 'sunk') break;
          else { const moved = hyp(rb.x - from2[0], rb.z - from2[1]); at = S.restSpot(S.variantOf(h, rb.keys), rb.x, rb.z); if (moved < 0.02) flag('driftNoMove', h.key, { ang, power, t0, at: from2, moved, n2 }); }
        } else tt += S.SIM_DT;
      }
      if (drifts >= 3) flag('driftLoop>=3in30s', h.key, { ang, power, t0, drifts, at });
    }
  }
}
console.log('putts', putts);
for (const k of Object.keys(stats)) { const e = Object.entries(stats[k]).sort((a, b) => b[1] - a[1]); console.log('\n== ' + k + ': ' + e.length + ' holes, ' + e.reduce((a, x) => a + x[1], 0) + ' events'); for (const [key, c] of e.slice(0, 12)) console.log('  ' + key + ' x' + c + '  ' + JSON.stringify(examples[k][key], (kk, v) => typeof v === 'number' ? +v.toFixed(3) : v)); }
