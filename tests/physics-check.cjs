/* physics-check (Node): the hand-rolled rigid-ball physics. A putt slides, then rolls at 5/7 of its
   launch speed; the cup is a real hole (dead centre beats the edge; too hot hops or lips out off the
   far lip, firm rattles in); a rolling ball checks off a rail and a hard knock hops; walls bank,
   surfaces change roll-out, slopes break the ball with the exact incline force, crests launch it,
   landings bounce, cliffs stop it, tiers and ramps carry it up, tubes move it, water and the void
   cost a stroke, conveyors push, movers (arms, windmills, gates, discs) hit it, results are
   deterministic, and no putt ever escapes a walled hole, tunnels, or rolls forever. */
'use strict';
const { check, done } = require('./lib.cjs');
const { loadSim, regionSource } = require('./sim.cjs');
const S = loadSim();
const R = S.BALL_R + S.WALL_HALF;

check('ball is half the v2 ball (0.051)', Math.abs(S.BALL_R - 0.0255) < 1e-9, String(S.BALL_R));
const straight = S.makeHole({ par: 2, tee: [0, 0.5], cup: [0, 3.5], shape: S.rect(-0.6, 0, 0.6, 4) });

/* 1. a soft putt stops on the felt; a struck ball slides, and the turf spins it up to a true roll */
const soft = S.simulatePutt(straight, [0, 0.5], 0, 0);
check('soft putt stops on the felt', soft.end === 'stop' && soft.z > 0.55 && soft.z < 0.8 && Math.abs(soft.x) < 1e-9, JSON.stringify(soft));
{
  const lane = S.makeHole({ tee: [0, 0.5], cup: [0, 39.5], shape: S.rect(-0.6, 0, 0.6, 40) });
  const b = S.launch(S.newBall(lane, 0, 0.5), 0, 0.6), v0 = Math.hypot(b.vx, b.vz);
  let t = 0, n = 0, end = null, slid = null, vr = 0;
  for (; !end && n < 240 * 40; n++) { end = S.stepBall(lane, b, t); t += S.SIM_DT; if (slid === null && !b.slide) { slid = b.z - 0.5; vr = Math.hypot(b.vx, b.vz); } }
  const total = b.z - 0.5, spinOk = Math.abs(b.wx) < 1e-9;
  check('a putt launches with no spin, slides, then rolls at about 5/7 of its launch speed', Math.abs(vr / v0 - 5 / 7) < 0.06, JSON.stringify({ ratio: +(vr / v0).toFixed(3) }));
  check('the slide covers 10-25% of the putt, as on a real green', slid / total > 0.1 && slid / total < 0.25, JSON.stringify({ slid: +slid.toFixed(2), total: +total.toFixed(2) }));
  const r = S.launch(S.newBall(lane, 0, 0.5), 0, 0.6);
  for (let i = 0; i < 240; i++) S.stepBall(lane, r, i * S.SIM_DT);
  check('a rolling ball spins exactly with its speed (v = w R)', !r.slide && Math.abs(r.wx * S.BALL_R - r.vz) < 1e-9 && spinOk, JSON.stringify({ wR: r.wx * S.BALL_R, vz: r.vz }));
}

/* 2. the cup is a real hole: slow drops, the centre catches faster balls than the edge, a hot ball
   strikes the far lip and hops or lips out, a firm one rattles the liner and drops */
const longCup = S.makeHole({ tee: [0, 0.5], cup: [0, 3.5], shape: S.rect(-0.6, 0, 0.6, 12) });
const over = (x, v) => { const b = S.newBall(longCup, x, 3.5 - S.CUP_R - 0.012); b.vz = v; b.wx = v / S.BALL_R; let t = 0, end = null; for (let i = 0; i < 2400 && !end; i++) { end = S.stepBall(longCup, b, t); t += S.SIM_DT; } return { end, hits: b.hits.map(h => h[0]) }; };
const capV = x => { let v = 0; for (let u = 0.05; u <= 4.0001; u += 0.05) { if (over(x, u).end === 'sunk') v = u; else if (v) break; } return +v.toFixed(2); };
/* Holmes (1991): the fastest putt a hole of radius R catches dead centre, (2R - r) sqrt(g / 2r). Offsets are shares of the cup, so the test follows its size */
const HOLMES = (2 * S.CUP_R - S.BALL_R) * Math.sqrt(S.G / (2 * S.BALL_R)), edge = k => k * S.CUP_R;
const caps = [0, 0.4, 0.7, 0.9].map(k => capV(edge(k)));
check('a slow ball over the cup is sunk', over(0, 0.5).end === 'sunk');
check('the cup is 2.5 to 3.2 balls across, near a real one', S.CUP_R / S.BALL_R > 2.5 && S.CUP_R / S.BALL_R < 3.2, String(S.CUP_R));
check('dead centre catches what Holmes says it should, or up to 30% more', caps[0] >= HOLMES * 0.92 && caps[0] <= HOLMES * 1.3, JSON.stringify([HOLMES, caps]));
check('the further off centre, the slower it must be to drop', caps.every((c, i) => i === 0 || c < caps[i - 1]), JSON.stringify(caps));
check('dead centre at 3.6 m/s strikes the far lip and hops out', over(0, 3.6).end !== 'sunk' && over(0, 3.6).hits.includes('lip'), JSON.stringify(over(0, 3.6)));
check('1.9 m/s along the edge lips out', over(edge(0.86), 1.9).end !== 'sunk' && over(edge(0.86), 1.9).hits.includes('lip'), JSON.stringify(over(edge(0.86), 1.9)));
check('a firm putt can rattle the liner and still drop', [0.75, 0.84, 0.92, 1, 1.09, 1.17].map(k => k * HOLMES).some(v => { const r = over(0, v); return r.end === 'sunk' && r.hits.includes('rattle'); }));
check('a crawling ball at the very edge still drops', over(edge(1.01), 0.15).end === 'sunk');
check('the turf dips a few mm toward the cup, flat at the bottom', Math.abs(S.groundH(longCup, 0, 3.5) + S.DISH_D) < 1e-9 && S.groundH(longCup, 0, 3.5 + S.DISH_R) === 0 && S.groundH(longCup, 0, 3.6) < S.groundH(longCup, 0, 3.65));

/* 3. some straight power from the tee sinks it */
let sinks = 0;
for (let p = 0; p <= 1.0001; p += 0.02) if (S.simulatePutt(straight, [0, 0.5], 0, p).end === 'sunk') sinks++;
check('a straight putt from the tee can sink', sinks > 0, 'sinking powers: ' + sinks);

/* 4. walls bank: the ball reflects and stays inside the wall's thickness */
{
  const b = S.launch(S.newBall(straight, 0, 0.5), 45, 0.6);
  let t = 0, hit = false;
  for (let i = 0; i < 2000 && !hit; i++) { S.stepBall(straight, b, t); t += S.SIM_DT; hit = b.hits.some(h => h[0] === 'wall'); }
  check('wall hit reflects the ball back across the lane', hit && b.vx < 0 && b.x <= 0.6 - R + 1e-9, JSON.stringify({ x: b.x, vx: b.vx }));
}
/* a rolling ball meets a rail at its equator: it keeps its topspin through the bounce, so it checks
   as the turf grips again and comes off flatter; a hard knock lifts it off the turf */
{
  const box = S.makeHole({ tee: [0, 0.5], cup: [0, 0.4], shape: S.rect(-20, 0, 20, 6) });
  const rail = (v, ang) => {
    const a = ang * Math.PI / 180, b = S.newBall(box, 0, 5.5); b.vx = Math.sin(a) * v; b.vz = Math.cos(a) * v; b.wx = b.vz / S.BALL_R; b.wz = -b.vx / S.BALL_R;
    let t = 0, pre = null, after = null, hop = 0, k = 0;
    for (let i = 0; i < 4800 && !after; i++) { const pv = [b.vx, b.vz]; S.stepBall(box, b, t); t += S.SIM_DT; if (!pre && b.hits.length) pre = pv; if (pre) { k++; hop = Math.max(hop, b.y); if (k > 30 && !b.slide && !b.air) after = [b.vx, b.vz]; } }
    return { n: -after[1] / pre[1], t: ang ? after[0] / pre[0] : 1, out: Math.atan2(after[0], -after[1]) * 180 / Math.PI, hop };
  };
  const a = rail(1.5, 30), hard = rail(3, 0);
  check('off a rail the ball checks: 35-60% of its speed into the rail comes back once it rolls again', a.n > 0.35 && a.n < 0.6 && a.t > 0.65 && a.t < 0.95, JSON.stringify(a));
  check('it comes off flatter than it went in', a.out > 34, JSON.stringify(a));
  check('a hard knock straight into a rail makes the ball hop', hard.hop > 0.01 && rail(0.9, 0).hop === 0, JSON.stringify(hard));
}

/* the real rule for a ball against the border: it is placed out, square to the wall, so the putter has room */
{
  const lane = S.makeHole({ tee: [0, 0.5], cup: [0, 5.5], shape: S.rect(-0.6, 0, 0.6, 6), posts: [{ x: 0.2, z: 3, r: 0.1 }] });
  const tight = S.restSpot(lane, 0.6 - S.WALL_HALF - S.BALL_R - 0.005, 2), open = S.restSpot(lane, 0.1, 2), post = S.restSpot(lane, 0.2, 3 - 0.1 - S.BALL_R - 0.01);
  const x0 = 0.6 - S.WALL_HALF - S.BALL_R - 0.005;
  check('a ball at rest against a wall is placed RELIEF_TO out from it, square to it', Math.abs(tight[1] - 2) < 1e-9 && Math.abs(0.6 - S.WALL_HALF - S.BALL_R - tight[0] - S.RELIEF_TO) < 1e-9 && x0 > tight[0], JSON.stringify(tight));
  /* in a corner it comes out along the bisector, clear of both walls */
  const box = S.makeHole({ tee: [0, 0.5], cup: [0, 5.5], shape: S.rect(-0.6, 0, 0.6, 6) }), cx = 0.6 - S.WALL_HALF - S.BALL_R - 0.002, cz = 6 - S.WALL_HALF - S.BALL_R - 0.002, cr = S.restSpot(box, cx, cz);
  check('a ball wedged in a corner comes out clear of both walls', cr[0] < cx - 0.05 && cr[1] < cz - 0.05, JSON.stringify(cr));
  check('a ball in the open stays where it stopped; a ball against a post is moved off it', open[0] === 0.1 && open[1] === 2 && post[1] < 3 - 0.1 - S.BALL_R - 0.1, JSON.stringify([open, post]));
  /* the foot of a step is a wall too: the ball comes out square to the face, on its own level, and one on top or in the open stays */
  const deck = S.makeHole({ tee: [0, 0.5], cup: [0, 5.5], shape: S.rect(-0.6, 0, 0.6, 6), tiers: [{ poly: S.rect(-0.6, 3, 0.6, 6), h: 0.2 }] });
  const foot = S.restSpot(deck, 0.1, 3 - S.BALL_R - 0.004), lip = S.restSpot(deck, 0.1, 3 + S.BALL_R), away = S.restSpot(deck, 0.1, 2.8), nook = S.restSpot(deck, 0.6 - S.WALL_HALF - S.BALL_R - 0.004, 3 - S.BALL_R - 0.004);
  check('a ball at rest at the foot of a step is placed out from its face, square to it', Math.abs(foot[0] - 0.1) < 1e-9 && 3 - S.BALL_R - 0.004 - foot[1] > S.RELIEF_TO - 1e-9, JSON.stringify(foot));
  check('a ball on the step or away from it stays where it stopped', lip[0] === 0.1 && lip[1] === 3 + S.BALL_R && away[1] === 2.8, JSON.stringify([lip, away]));
  check('a ball in the nook of a wall and a step comes out clear of both', nook[0] < 0.6 - S.WALL_HALF - S.BALL_R - 0.05 && nook[1] < 3 - S.BALL_R - 0.05, JSON.stringify(nook));
  /* a putt that really comes to rest against the right rail (without relief its gap is about 1 mm) */
  const r = S.simulatePutt(lane, [0.45, 0.5], 4, 0.2), d = 0.6 - Math.abs(r.x) - S.WALL_HALF - S.BALL_R;
  check('a putt that dies on the rail ends with room to swing', r.end === 'stop' && d > S.RELIEF_GAP, JSON.stringify(r));
}

/* 5. surfaces: ice > fast > felt > sand > mud roll-out; full power rolls about 17 m */
const lane = (surf, len = 40) => S.makeHole({ tee: [0, 0.5], cup: [0, len - 0.5], shape: S.rect(-0.6, 0, 0.6, len), zones: surf ? [{ surf, poly: S.rect(-0.6, 0, 0.6, len) }] : [] });
const roll = s => S.simulatePutt(lane(s), [0, 0.5], 0, 0.3).z;
const zs = ['ice', 'fast', null, 'sand', 'mud'].map(roll);
check('ice > fast > felt > sand > mud roll-out', zs.every((z, i) => i === 0 || z < zs[i - 1]), JSON.stringify(zs));
const full = S.simulatePutt(lane(null), [0, 0.5], 0, 1).z - 0.5;
check('full power rolls 15.5-19 m on felt, for long lag putts', full > 15.5 && full < 19, full.toFixed(2));

/* 6. a hill to the right breaks the ball left; slope force follows the exact incline */
const hill = S.makeHole({ tee: [0, 0.5], cup: [0, 5.5], shape: S.rect(-1, 0, 1, 6), bumps: [{ x: 0.3, z: 2.5, r: 0.6, h: 0.12 }] });
const brk = S.simulatePutt(hill, [0, 0.5], 0, 0.3);
check('slope breaks the ball away from the hill', brk.x < -0.05, JSON.stringify(brk));
check('groundH matches the bump peak', Math.abs(S.groundH(hill, 0.3, 2.5) - 0.12) < 1e-9);
{
  /* a ball rolling down a 1:2 tilted tier accelerates at 5/7 g sin(theta) cos(theta) horizontally, less rolling resistance */
  const tilt = S.makeHole({ tee: [0, 2], cup: [0, 9], shape: S.rect(-1, 0, 1, 10), tiers: [{ poly: S.rect(-1, 0, 1, 10), h: 5, sz: -0.5 }] });
  const b = S.newBall(tilt, 0, 2);
  for (let i = 0; i < 24; i++) S.stepBall(tilt, b, i * S.SIM_DT);
  const a = b.vz / (24 * S.SIM_DT), want = S.G * 5 / 7 * 0.5 / 1.25 - S.SURF.felt.mu * S.G / Math.sqrt(1.25);   /* minus rolling resistance */
  check('incline force is 5/7 g sin(theta), projected', Math.abs(a - want) / want < 0.08, JSON.stringify({ a, want }));
}

/* 7. crests: a fast ball leaves the ground over a sharp hilltop and bounces on landing */
const crest = S.makeHole({ tee: [0, 0.5], cup: [0, 9.5], shape: S.rect(-1, 0, 1, 10), bumps: [{ x: 0, z: 3, r: 0.5, h: 0.3 }] });
const jump = S.simulatePutt(crest, [0, 0.5], 0, 0.95);
check('a fast ball takes off over a crest and lands', jump.hits.some(h => h[0] === 'land'), JSON.stringify(jump.hits.slice(0, 4)));
check('a slow ball rolls over the same crest without leaving it', !S.simulatePutt(crest, [0, 0.5], 0, 0.42).hits.some(h => h[0] === 'land'));

/* 8. tiers and ramps: up the ramp onto the deck; straight at the deck's face bounces off the cliff */
const deck = S.makeHole({ tee: [0, 0.5], cup: [0, 6], shape: S.rect(-1, 0, 1, 7), tiers: [{ poly: S.rect(-1, 3, 1, 7), h: 0.3 }], ramps: [{ x0: -0.3, z0: 2, x1: 0.3, z1: 3, axis: 'z', h0: 0, h1: 0.3 }] });
const up = S.simulatePutt(deck, [0, 0.5], 0, 0.7), face = S.simulatePutt(deck, [0.7, 0.5], 0, 0.7);
check('a ramp carries the ball up onto a tier', up.z > 3.1 && Math.abs(S.groundH(deck, up.x, up.z) - 0.3) < 1e-9, JSON.stringify(up));
check('a tier face is a cliff: the ball bounces back off it', face.z < 3 && face.hits.some(h => h[0] === 'wall'), JSON.stringify(face));
const drop = S.simulatePutt(deck, [0.7, 6.5], 180, 0.5);
check('rolling off a tier edge falls, lands and carries on', drop.z < 2.6 && drop.hits.some(h => h[0] === 'land'), JSON.stringify(drop));

/* 9. tubes */
const tube = S.makeHole({ tee: [0, 0.5], cup: [1.5, 5], shape: S.rect(-0.6, 0, 2.2, 6), inner: [[[0.8, 0], [0.8, 4]]], tubes: [{ a: [0, 3], b: [1.5, 3], dir: 0 }] });
const tb = S.simulatePutt(tube, [0, 0.5], 0, 0.45);
check('a tube swallows the ball and spits it out at its exit, heading dir', tb.hits.some(h => h[0] === 'tubeIn') && tb.hits.some(h => h[0] === 'tubeOut') && tb.x > 0.9, JSON.stringify([tb.end, tb.x, tb.z]));

/* 10. hazards: water and the void cost a stroke (oob); conveyors push */
const pond = S.makeHole({ tee: [0, 0.5], cup: [0, 5.5], shape: S.rect(-0.6, 0, 0.6, 6), zones: [{ surf: 'water', poly: S.rect(-0.6, 2, 0.6, 3) }] });
check('rolling into water ends the putt as oob', S.simulatePutt(pond, [0, 0.5], 0, 0.3).end === 'oob');
const belt = S.makeHole({ tee: [0, 0.5], cup: [0, 9.5], shape: S.rect(-1, 0, 1, 10), zones: [{ push: [1.5, 0], poly: S.rect(-1, 1, 1, 9) }] });
check('a conveyor pushes the ball sideways', S.simulatePutt(belt, [0, 0.5], 0, 0.3).x > 0.2);

/* 11. determinism */
check('same putt, same result', JSON.stringify(S.simulatePutt(hill, [0.1, 0.7], 13, 0.77)) === JSON.stringify(S.simulatePutt(hill, [0.1, 0.7], 13, 0.77)));

/* 12. low-gravity ramp over a gap: some powers clear it, some fall in */
const gap = S.makeHole({ tee: [0, 0.5], cup: [0, 6.2], g: 0.427, feltMu: 0.19,
  floors: [S.rect(-0.6, 0, 0.6, 3), S.rect(-0.6, 3.8, 0.6, 7)],
  walls: [[[-0.6, 3], [-0.6, 2.2], [-0.6, 0], [0.6, 0], [0.6, 2.2], [0.6, 3]], [[-0.6, 3.8], [-0.6, 7], [0.6, 7], [0.6, 3.8]]],
  ramps: [{ x0: -0.6, z0: 2.2, x1: 0.6, z1: 3, axis: 'z', h: 0.2 }] });
let cleared = 0, fell = 0, stuck = [];
for (let p = 0; p <= 1.0001; p += 0.01) { const r = S.simulatePutt(gap, [0, 0.5], 0, p); if (r.end === 'oob') fell++; else if (r.z > 3.8) cleared++; if (r.end === 'timeout') stuck.push(+p.toFixed(2)); }
check('ramp jump: some powers clear the gap, some fall in', cleared > 0 && fell > 0, JSON.stringify({ cleared, fell }));
check('a ball that friction holds on a ramp stops instead of timing out', stuck.length === 0, 'timeouts at ' + stuck.join());
check('makeHole marks floors-based holes open', gap.open === true && straight.open === false);
check('an airborne ball can fly over a low wall; a rolling ball never passes one', (() => {
  const b = S.newBall(gap, 0, 2); b.air = true; b.y = 1; b.vz = 2; b.vy = 0; let t = 0;
  for (let i = 0; i < 30; i++) { S.stepBall(gap, b, t); t += S.SIM_DT; }
  return !b.hits.some(h => h[0] === 'wall');
})());

/* 13. fuzz: max power into corners, wall ends, slopes, tiers and tubes never escapes, tunnels, NaNs or runs forever */
const ell = S.makeHole({ tee: [0, 0.5], cup: [2.2, 3], shape: [[-0.6, 0], [0.6, 0], [0.6, 2.4], [2.8, 2.4], [2.8, 3.6], [-0.6, 3.6]],
  inner: [[[-0.6, 1.4], [0.2, 1.4]]], bumps: [{ x: 1.5, z: 3, r: 0.4, h: 0.2 }], tiers: [{ poly: S.rect(1.8, 2.4, 2.8, 3.6), h: 0.15 }],
  ramps: [{ x0: 1.4, z0: 2.4, x1: 1.8, z1: 3.6, axis: 'x', h0: 0, h1: 0.15 }] });
let bad = [];
for (const hh of [ell, deck, tube]) for (const from of [hh.tee, [hh.cup[0] - 0.3, hh.cup[1] - 0.3]]) for (let a = 0; a < 360; a += 4) for (const p of [0.35, 1]) {
  const r = S.simulatePutt(hh, from, a, p);
  if (!Number.isFinite(r.x) || !Number.isFinite(r.z) || r.end === 'timeout' || r.end === 'oob' || (r.end !== 'sunk' && !S.onFloor(hh, r.x, r.z))) bad.push([from, a, p, r.end]);
}
check('fuzz: 1080 putts stay on the floor and terminate', bad.length === 0, JSON.stringify(bad.slice(0, 3)));

/* 14. the sim region never reads clocks or randomness */
const src = regionSource();
check('sim region is deterministic and DOM-free', !/Math\.random|Date\b|performance|document|window|THREE/.test(src));
{
  /* the trig the sim uses is fdlibm 5.3 in plain arithmetic: exact same bits in every engine,
     even when Node's own Math.sin/cos/exp uses FMA. Digest verified against fdlibm 5.3 (Java StrictMath). */
  const h = require('crypto').createHash('sha256'), buf = Buffer.allocUnsafe(24);
  let seed = 99; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 20000; i++) {
    const x = (rnd() - 0.5) * 60;
    buf.writeDoubleBE(S.dsin(x), 0); buf.writeDoubleBE(S.dcos(x), 8); buf.writeDoubleBE(S.dexp(-Math.abs(x)), 16);
    h.update(buf);
  }
  const digest = h.digest('hex'), same = digest === '7d8734db5c71e3ce797584afc5357a7f2f29fdca1709b8916cd50a50be564454';
  const raw = src.replace(/const \{ dsin, dcos, dexp \}[\s\S]*?\}\)\(\);/, '');
  check('the sim and every course pack call dsin, dcos and dexp, never Math.sin, cos or exp (engines differ there)', same && !/Math\.(sin|cos|exp|pow)\(|\*\*/.test(raw), same ? 'a Math trig call remains' : 'port differs from fdlibm 5.3: ' + digest);
}

/* ---- obstacles ---- */
const posted = S.makeHole({ tee: [0, 0.5], cup: [0, 4.5], shape: S.rect(-0.6, 0, 0.6, 5), posts: [{ x: 0, z: 2, r: 0.15 }] });
const pr = S.simulatePutt(posted, [0, 0.5], 0, 0.3);
check('post blocks and bounces a straight putt', pr.hits.some(h => h[0] === 'post') && pr.z < 2, JSON.stringify(pr));
const bumper = S.makeHole({ tee: [0, 0.5], cup: [0, 4.5], shape: S.rect(-0.6, 0, 0.6, 5), posts: [{ x: 0.05, z: 2, r: 0.15, e: 1.1 }] });
check('bumper logs a bump', S.simulatePutt(bumper, [0, 0.5], 0, 0.6).hits.some(h => h[0] === 'bump'));

const arm = (phase, w, blades) => S.makeHole({ tee: [0.4, 0.5], cup: [0, 4.5], shape: S.rect(-0.9, 0, 0.9, 5), movers: [{ kind: 'spin', x: 0, z: 2.5, len: 0.7, w, phase, blades }] });
check('arm along the lane lets an off-centre ball past', S.simulatePutt(arm(0, 0), [0.4, 0.5], 0, 0.4).z > 2.6);
check('arm across the lane blocks it', S.simulatePutt(arm(Math.PI / 2, 0), [0.4, 0.5], 0, 0.3).z < 2.5);
check('a windmill (blades 2) blocks where a single arm would not', S.simulatePutt(arm(0, 0, 2), [0.4, 0.5], 0, 0.3).z < 2.5);
const st = S.moverState({ kind: 'spin', x: 0, z: 2.5, len: 0.7, w: 0, phase: Math.PI / 2 }, 0);
check('spin state: arm across x at phase pi/2', Math.abs(st.ax + 0.7) < 1e-9 && Math.abs(st.bx - 0.7) < 1e-9 && Math.abs(st.az - 2.5) < 1e-9);
let pass = 0, block = 0;
for (let t0 = 0; t0 < 4.5; t0 += 0.1) { const r = S.simulatePutt(arm(0, 1.4), [0.4, 0.5], 0, 0.55, t0); if (r.z > 2.6) pass++; else block++; }
check('a spinning arm makes timing matter', pass > 0 && block > 0, JSON.stringify({ pass, block }));

const sl = { kind: 'slide', ax: -0.5, az: 2.5, bx: 0.5, bz: 2.5, r: 0.16, period: 2.4, phase: 0 };
const s0 = S.moverState(sl, 0), s1 = S.moverState(sl, 1.2);
check('slider starts at A and reaches B at half period', Math.abs(s0.x + 0.5) < 1e-9 && Math.abs(s1.x - 0.5) < 1e-9);
const slid = S.makeHole({ tee: [0, 0.5], cup: [0, 4.5], shape: S.rect(-0.6, 0, 0.6, 5), movers: [Object.assign({}, sl, { ax: 0, bx: 0, period: 1000 })] });
check('slider disc bounces the ball', S.simulatePutt(slid, [0, 0.5], 0, 0.5).hits.some(h => h[0] === 'mover'));
check('moverTouch: a ball inside the disc is touched, one far away is not',
  S.moverTouch(slid, S.newBall(slid, 0, 2.6), 0) && !S.moverTouch(slid, S.newBall(slid, 0, 0.5), 0));
const gate = S.makeHole({ tee: [0, 0.5], cup: [0, 4.5], shape: S.rect(-0.9, 0, 0.9, 5), movers: [{ kind: 'gate', ax: 0, az: 2.5, bx: 1.6, bz: 2.5, len: 0.8, ang: 90, period: 1000 }] });
check('a closed gate blocks the lane', S.simulatePutt(gate, [0, 0.5], 0, 0.3).z < 2.5);

/* ---- movers stand on the ground and are only so tall; they never squeeze, and never bother a resting ball ---- */
{
  const run = (h, b, t, secs, each) => { for (let i = 0; i < secs * 240; i++) { const px = b.x, pz = b.z, n = b.hits.length, end = S.stepBall(h, b, t); t += S.SIM_DT; each(b, px, pz, b.hits.slice(n)); if (end) return end; } return null; };
  /* a deck that ends at z = 3 with a windmill over the void beyond it: a ball that rolls off the end falls under the arms */
  const deck = S.makeHole({ tee: [0, 0.5], cup: [0, 1.5], floors: [S.rect(-1, 0, 1, 3)], walls: [[[-1, 3], [-1, 0], [1, 0], [1, 3]]], movers: [{ kind: 'spin', x: 0, z: 3.3, len: 0.9, w: 6, phase: 0, blades: 2 }] });
  let under = 0;
  for (let t0 = 0; t0 < 0.5; t0 += 0.05) { const b = S.newBall(deck, 0.3, 2.9); b.vz = 1.5; S.rollSpin(b); run(deck, b, t0, 2, (q, px, pz, hits) => { if (q.y < -0.06 && hits.some(x => x[0] === 'mover')) under++; }); }
  check('a ball that has dropped off a deck is under the windmill, not hit by it', under === 0, under + ' hits below the deck');
  /* a ball flying over a closed gate clears it */
  const shut = S.makeHole({ tee: [0, 0.5], cup: [0, 4.5], shape: S.rect(-0.9, 0, 0.9, 5), movers: [{ kind: 'gate', ax: 0, az: 2.5, bx: 0, bz: 2.5, len: 0.8, ang: 90, period: 1000 }] });
  const fly = S.newBall(shut, 0, 2.3); fly.air = true; fly.y = 0.5; fly.vz = 2;
  let flyHit = 0; run(shut, fly, 0, 3, (q, px, pz, hits) => { if (hits.some(x => x[0] === 'mover')) flyHit++; });
  check('a ball flying over a gate clears it', flyHit === 0 && fly.z > 2.6, JSON.stringify([flyHit, fly.z]));
  const low = S.newBall(shut, 0, 2.3); low.air = true; low.y = 0.05; low.vz = 2;
  let lowHit = 0; run(shut, low, 0, 3, (q, px, pz, hits) => { if (hits.some(x => x[0] === 'mover')) lowHit++; });
  check('a ball hopping at gate height still hits it', lowHit > 0 && low.z < 2.5, JSON.stringify([lowHit, low.z]));
  /* a ball that comes down on top of a wall, a post or a mover bounces off the top: it is never snapped out sideways */
  const open = S.makeHole({ tee: [0, 0.5], cup: [0, 4.5], floors: [S.rect(-1, 0, 1, 5)], walls: [[[-1, 0], [1, 0], [1, 5], [-1, 5], [-1, 0]], [[-0.5, 2.5], [0.5, 2.5]]],
    posts: [{ x: 0, z: 1.5, r: 0.15 }], movers: [{ kind: 'slide', ax: 0, az: 3.5, bx: 0, bz: 3.5, r: 0.16, period: 1000 }] });
  const drop = (x, z, y) => { const b = S.newBall(open, x, z); b.air = true; b.y = y; b.vy = -1; b.vz = 0.3; let jump = 0; const end = run(open, b, 0, 6, (q, px, pz) => { jump = Math.max(jump, Math.hypot(q.x - px, q.z - pz)); }); return { jump, end, x: b.x, z: b.z }; };
  const onWall = drop(0, 2.49, 0.17), onPost = drop(0.02, 1.45, 0.24), onDisc = drop(0.02, 3.47, 0.34);
  check('a ball landing on top of a wall bounces off it, never snapped through it', onWall.jump < 0.02 && onWall.end === 'stop', JSON.stringify(onWall));
  check('a ball landing on top of a post bounces off it', onPost.jump < 0.02 && onPost.end === 'stop', JSON.stringify(onPost));
  check('a ball landing on top of a sliding disc bounces off it', onDisc.jump < 0.02 && onDisc.end === 'stop', JSON.stringify(onDisc));
  /* a sliding door that closes on a ball against the door jamb: the ball is squeezed out, not shot out */
  const door = S.makeHole({ tee: [0, 0.5], cup: [0, 4.5], shape: S.rect(-1, 0, 1, 5), inner: [[[0.5, 2.5], [1, 2.5]]], movers: [{ kind: 'gate', ax: -0.7, az: 2.5, bx: 0.1, bz: 2.5, len: 0.3, ang: 90, period: 2.6 }] });
  const doorV = 0.4 * 2 * Math.PI / 2.6;   /* the door's top speed */
  let fastest = 0, pinched = 0, pumped = 0;
  for (let k = 0; k < 40; k++) {
    const b = S.newBall(door, 0.2 + (k % 8) * 0.02, 2.44 + Math.floor(k / 8) * 0.03);
    /* the ball lies in the doorway until the door reaches it; a ball at rest reports 'stop' every step, as the play layer's drift sees it */
    for (let i = 0, t = 0; i < 4 * 240; i++, t += S.SIM_DT) {
      const n = b.hits.length, was = Math.hypot(b.vx, b.vz);
      S.stepBall(door, b, t);
      const hits = b.hits.slice(n), now = Math.hypot(b.vx, b.vz);
      fastest = Math.max(fastest, now);
      /* held between the door and the jamb, the ball never leaves a step much faster than it came or than the door moves */
      if (hits.some(x => x[0] === 'mover') && hits.some(x => x[0] === 'wall')) { pinched++; if (now > Math.max(was, doorV) + 0.25) pumped++; }
    }
  }
  check('a gate that squeezes a ball against a wall does not shoot it out', pinched > 0 && pumped === 0 && fastest <= 1.8 * doorV + 0.05, JSON.stringify({ pinched, pumped, fastest: +fastest.toFixed(2), knock: +(1.8 * doorV).toFixed(2) }));
  /* a gate in a deck's doorway stands on the floor below the deck: it rises so it shows from the deck and still shuts the door on a ball in the air */
  const doorway = (gz, more) => S.makeHole(Object.assign({ tee: [0, 0.5], cup: [0, 6], shape: S.rect(-1, 0, 1, 7), tiers: [{ poly: S.rect(-1, 0, 1, 3), h: 0.4 }], movers: [{ kind: 'gate', ax: -0.4, az: gz, bx: 0.4, bz: gz, len: 0.3, ang: 90, period: 3, phase: 0 }] }, more));
  const atEdge = doorway(3), below = doorway(4.5), flatGate = S.makeHole({ tee: [0, 0.5], cup: [0, 6], shape: S.rect(-1, 0, 1, 7), movers: [{ kind: 'gate', ax: -0.4, az: 3, bx: 0.4, bz: 3, len: 0.3, ang: 90, period: 3, phase: 0 }] });
  check('a gate at the foot of a deck rises to the deck, one out on the lower floor or on flat ground does not', Math.abs(atEdge.movers[0].rise - 0.4) < 1e-9 && below.movers[0].rise === 0 && flatGate.movers[0].rise === 0, JSON.stringify([atEdge.movers[0].rise, below.movers[0].rise, flatGate.movers[0].rise]));
  const hop = (h, z0, vz, y) => { const b = S.newBall(h, -0.4, z0); b.air = true; b.y = y; b.vy = 0; b.vz = vz; let hit = false; for (let i = 0; i < 40 && !hit; i++) { S.stepBall(h, b, i * S.SIM_DT); hit = b.hits.some(x => x[0] === 'mover'); } return hit; };
  check('a ball in the air at deck height meets the gate in the deck doorway from either side, and flies over a gate out on the floor', hop(atEdge, 2.6, 2.5, 0.45) && hop(atEdge, 3.4, -2.5, 0.35) && !hop(below, 4.9, -2.5, 0.6), JSON.stringify([hop(atEdge, 2.6, 2.5, 0.45), hop(atEdge, 3.4, -2.5, 0.35), hop(below, 4.9, -2.5, 0.6)]));
  /* a gate whose bar reaches off a step onto lower floor, at the edge of a gap: a ball skimming in low over the gap meets the bar's face, it is not let inside it and popped out the far side */
  const ledge = S.makeHole({ tee: [0, 0.5], cup: [0, 5.5], floors: [S.rect(-1, 0, 1, 2), S.rect(-1, 2.98, 1, 6)], walls: [], tiers: [{ poly: S.rect(-1, 2.98, 0, 6), h: 0.3 }],
    movers: [{ kind: 'gate', ax: -0.3, az: 3, bx: -0.2, bz: 3, len: 0.55, ang: 90, period: 4, phase: 0 }] });
  const skim = S.newBall(ledge, 0.2, 2.5); skim.air = true; skim.y = 0.12; skim.vy = 0.4; skim.vz = 2.2;
  let pop = 0, met = false;
  for (let i = 0; i < 60; i++) { const z0 = skim.z; if (S.stepBall(ledge, skim, i * S.SIM_DT)) break; pop = Math.max(pop, Math.abs(skim.z - z0)); met = met || skim.hits.some(x => x[0] === 'mover'); }
  check('a ball skimming in over a gap meets the face of a gate that stands on higher ground beside it', met && pop < 0.02 && skim.z < 3, JSON.stringify({ met, pop: +pop.toFixed(3), z: +skim.z.toFixed(2) }));
  /* a gate whose travel runs past the edge of its floor (into a wall slot, out over a gap) keeps the height of the floor it stands on:
     it does not drop to the ground beyond, and the ground beyond does not count as its floor when it is measured against a deck */
  const slot = S.makeHole({ tee: [0, 0.5], cup: [0, 3], shape: S.rect(-2, 0, 2, 3.6), tiers: [{ poly: S.rect(-2, 2.4, 2, 3.6), h: 0.3 }],
    movers: [{ kind: 'gate', ax: 0.5, az: 3, bx: 0.5, bz: 3.6, len: 0.3, ang: 0, period: 2.6, phase: 0 }] });
  const slotAt = t => S.moverFoot(slot, slot.movers[0], S.moverState(slot.movers[0], t));
  const slotY = []; for (let t = 0; t < 2.6; t += 0.05) slotY.push(slotAt(t));
  check('a gate on a deck that slides past the deck edge stays at deck height and is not raised', slot.movers[0].rise === 0 && slotY.every(y => Math.abs(y - 0.3) < 1e-9), JSON.stringify({ rise: slot.movers[0].rise, lo: Math.min(...slotY), hi: Math.max(...slotY) }));
  const plank = S.makeHole({ tee: [0, 0.5], cup: [0, 5.5], floors: [S.rect(-1, 0, 1, 2), S.rect(-0.2, 2, 0.2, 5), S.rect(-1, 5, 1, 6)], walls: [], tiers: [{ poly: S.rect(-0.2, 2, 0.2, 5), h: 0.15 }, { poly: S.rect(-1, 5, 1, 6), h: 0.15 }],
    movers: [{ kind: 'gate', ax: -0.45, az: 3.4, bx: 0.45, bz: 3.4, len: 0.25, ang: 90, period: 3, phase: 0 }] });
  const plankY = []; for (let t = 0; t < 3; t += 0.05) plankY.push(S.moverFoot(plank, plank.movers[0], S.moverState(plank.movers[0], t)));
  let fell = 0;
  for (let t0 = 0; t0 < 3; t0 += 0.05) {
    const b = S.newBall(plank, 0.23, 3.2); b.air = true; b.y = 0.08; b.vy = -0.9; b.vz = 2.2;
    for (let i = 0, t = t0; i < 40; i++, t += S.SIM_DT) { const z0 = b.z; if (S.stepBall(plank, b, t)) break; fell = Math.max(fell, Math.abs(b.z - z0)); }
  }
  check('a gate sliding off a raised plank over a gap stays at plank height, and a ball falling past under it is not moved', plank.movers[0].rise === 0 && plankY.every(y => Math.abs(y - 0.15) < 1e-9) && fell < 0.02, JSON.stringify({ rise: plank.movers[0].rise, lo: Math.min(...plankY), hi: Math.max(...plankY), fell: +fell.toFixed(3) }));
  /* but a ball that banks off a rail and then meets an arm side on is an ordinary knock, and still picks up the arm's speed */
  const bank = S.makeHole({ tee: [0, 0.5], cup: [-0.7, 5.5], shape: S.rect(-1, 0, 1, 6), movers: [{ kind: 'spin', x: 0.35, z: 3, len: 0.45, w: 6, phase: 0 }] });
  let knocks = 0, gained = 0;
  for (let t0 = 0; t0 < 1.05; t0 += 0.01) {
    const b = S.launch(S.newBall(bank, -0.4, 1.5), 50, 0.9);
    let wallAt = -99;
    for (let i = 0, t = t0; i < 480; i++, t += S.SIM_DT) {
      const n = b.hits.length, was = Math.hypot(b.vx, b.vz), end = S.stepBall(bank, b, t), hits = b.hits.slice(n);
      if (hits.some(x => x[0] === 'wall')) wallAt = i;
      else if (hits.some(x => x[0] === 'mover') && i - wallAt <= 24) { knocks++; if (Math.hypot(b.vx, b.vz) > Math.max(was, 6 * 0.5) + 0.3) gained++;   /* faster than it came and than the arm's tip: only an uncapped knock does that */ }
      if (end) break;
    }
  }
  check('a ball that banks off a rail into an arm side on is still knocked on, not held back', knocks > 0 && gained > 0, JSON.stringify({ knocks, gained }));
  /* relief from the moving parts: a ball never rests where a mover will come through */
  const never = (h, x, z) => { const b = S.newBall(h, x, z); for (let t = 0; t < 12; t += 1 / 60) if (S.moverTouch(h, b, t)) return false; return true; };
  const mill = S.makeHole({ tee: [0, 0.5], cup: [0, 5.5], shape: S.rect(-1.2, 0, 1.2, 6), movers: [{ kind: 'spin', x: 0, z: 3, len: 0.7, w: 1.2, phase: 0 }] });
  const tip = S.restSpot(mill, -0.69, 3.05), hub = S.restSpot(mill, 0.1, 2.9), far = S.restSpot(mill, 0.4, 1.2);
  check('a ball that stops in a windmill\'s sweep is placed clear of it', !never(mill, -0.69, 3.05) && never(mill, ...tip) && never(mill, ...hub) && Math.hypot(tip[0] + 0.69, tip[1] - 3.05) < 0.25 && Math.hypot(hub[0] - 0.1, hub[1] - 2.9) < 1.01, JSON.stringify([tip, hub]));
  check('a ball that stops outside every sweep stays where it stopped', far[0] === 0.4 && far[1] === 1.2 && !S.inSweep(mill, 0.4, 1.2, S.BALL_R));
  const push = S.makeHole({ tee: [0, 0.5], cup: [0, 5.5], shape: S.rect(-1, 0, 1, 6), inner: [[[-1, 3.6], [0.2, 3.6]]], movers: [{ kind: 'gate', ax: 0, az: 2.4, bx: 0, bz: 3.4, len: 0.6, ang: 90, period: 3 }] });
  const mid = S.restSpot(push, 0.3, 2.9), edge = S.restSpot(push, -0.3, 3.38);
  check('a gate moving broadside sweeps the whole strip between its ends', S.inSweep(push, 0.3, 2.9, 0) && S.inSweep(push, -0.55, 3, 0) && !S.inSweep(push, 0.8, 2.9, S.BALL_R) && never(push, ...mid), JSON.stringify(mid));
  check('relief from a sweep never crosses a wall', never(push, ...edge) && edge[1] < 3.6, JSON.stringify(edge));
  const wide = S.makeHole({ tee: [0, 0.3], cup: [1.7, 0.3], shape: S.rect(-2, 0, 2, 4), movers: [{ kind: 'spin', x: 0, z: 2.2, len: 1.8, w: 0.8, phase: 0 }] });
  const stuck = S.restSpot(wide, 0, 2.6);
  check('a sweep too wide to step out of keeps the ball (the mover knocks it instead)', stuck[0] === 0 && stuck[1] === 2.6);
  check('moverTouch takes a pad', !S.moverTouch(shut, S.newBall(shut, 0, 2.6), 0) && S.moverTouch(shut, S.newBall(shut, 0, 2.6), 0, 0.05));
}

/* ---- the other four motions: orbit, swing, pop, and a rest at the ends ---- */
{
  const lane = (movers, more) => S.makeHole(Object.assign({ tee: [0, 0.5], cup: [0, 6.5], shape: S.rect(-1.2, 0, 1.2, 7), movers }, more)), near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
  /* every state's velocity is the slope of its position, whatever the motion */
  const orbit = { kind: 'orbit', x: 0.1, z: 3, rx: 0.5, r: 0.15, w: 1.7, phase: 0.4 }, oval = { kind: 'orbit', x: 0, z: 3, rx: 0.4, rz: 0.9, r: 0.14, w: -1.3, phase: 1 }, dash = { kind: 'slide', ax: -0.7, az: 3, bx: 0.7, bz: 3.2, r: 0.15, period: 3, phase: 0.3, rest: 0.45 },
    slam = { kind: 'gate', ax: -0.5, az: 3, bx: 0.5, bz: 3, len: 0.3, ang: 90, period: 3, phase: 0, rest: 0.4 }, swing = { kind: 'swing', x: -0.2, z: 3, len: 0.7, ang: 60, amp: 50, period: 2.6, phase: 0.5 }, pop = { kind: 'pop', x: 0, z: 3, r: 0.16, period: 2.8, phase: 0 };
  let slope = 0;
  for (const m of [orbit, oval, dash, slam]) for (let t = 0.013; t < 7; t += 0.171) { const d = 1e-5, a = S.moverState(m, t - d), b = S.moverState(m, t + d), s = S.moverState(m, t); slope = Math.max(slope, Math.abs((b.x - a.x) / (2 * d) - s.vx), Math.abs((b.z - a.z) / (2 * d) - s.vz)); }
  for (let t = 0.013; t < 7; t += 0.171) { const d = 1e-5, a = S.moverState(swing, t - d), b = S.moverState(swing, t + d), s = S.moverState(swing, t); slope = Math.max(slope, Math.abs((b.th - a.th) / (2 * d) - s.w)); const p = S.moverState(pop, t - d), q = S.moverState(pop, t + d), o = S.moverState(pop, t); slope = Math.max(slope, Math.abs((q.r - p.r) / (2 * d) - o.vr)); }
  check('orbit, swing, pop and rest: each one moves at exactly the speed it says it does', slope < 2e-3, 'worst ' + slope);
  /* an orbit keeps to its ring, an oval to its two half widths */
  let off = 0; for (let t = 0; t < 9; t += 0.11) { const s = S.moverState(orbit, t), e = S.moverState(oval, t); off = Math.max(off, Math.abs(Math.hypot(s.x - 0.1, s.z - 3) - 0.5), Math.abs((e.x / 0.4) ** 2 + ((e.z - 3) / 0.9) ** 2 - 1)); }
  check('an orbit runs round its ring, or its oval', off < 1e-9, 'off by ' + off);
  /* a rest waits at both ends and is back in a period */
  const wait = [0, 0.2, 0.5].map(t => S.moverState(Object.assign({}, dash, { phase: 0 }), t).x), other = [1.5, 1.8, 2.1].map(t => S.moverState(Object.assign({}, dash, { phase: 0 }), t).x), back = S.moverState(dash, 4.2), here = S.moverState(dash, 1.2);
  check('a slide with a rest waits at each end, then dashes across', wait.every(x => near(x, -0.7)) && other.every(x => near(x, 0.7)) && near(back.x, here.x) && near(S.moverState(Object.assign({}, dash, { phase: 0 }), 0.675 + 0.4125).x, 0), JSON.stringify([wait, other]));
  /* a swing hangs from its hinge and keeps inside its arc; `both` reaches out of the hinge both ways */
  let wide = 0; for (let t = 0; t < 6; t += 0.03) { const b = S.moverState(swing, t).bars; if (b.length !== 1 || !near(b[0][0], -0.2) || !near(b[0][1], 3) || !near(Math.hypot(b[0][2] + 0.2, b[0][3] - 3), 0.7)) wide = 99; wide = Math.max(wide, Math.abs(Math.atan2(b[0][2] + 0.2, b[0][3] - 3) * 180 / Math.PI - 60)); }
  const two = S.moverState(Object.assign({}, swing, { both: true }), 0.4).bars[0];
  check('a swing turns about its hinge, amp degrees either way', wide > 49.5 && wide < 50.01 && near(two[0] + two[2], -0.4) && near(two[1] + two[3], 6), 'reached ' + wide);
  /* a pop is not there when it is down, stands at its full width when it is up, and grows from nothing */
  let lo = 9, hi = -9, jump = 0, last = null; for (let t = 0; t < 5.6; t += S.SIM_DT) { const r = S.moverState(pop, t).r + S.BALL_R; lo = Math.min(lo, r); hi = Math.max(hi, r); if (last !== null) jump = Math.max(jump, Math.abs(r - last)); last = r; }
  check('a pop grows from nothing to its full width and back, with no jump', lo === 0 && near(hi, 0.16 + S.BALL_R) && jump < 0.006, JSON.stringify([lo, hi, jump]));

  /* what the ball meets: each one stops a putt that comes at the wrong moment and lets one by at the right one */
  const tries = (m, p = 0.42, a = 0) => { let by = 0, hit = 0; const h = lane([m]); for (let t0 = 0; t0 < 6; t0 += 0.1) { const r = S.simulatePutt(h, [0, 0.5], a, p, t0); if (r.hits.some(x => x[0] === 'mover')) hit++; else if (r.z > 3.4) by++; } return { by, hit }; };
  for (const [n, m] of [['orbit', Object.assign({}, orbit, { x: 0 })], ['oval', oval], ['swing', Object.assign({}, swing, { x: -0.6, ang: 45, amp: 45 })], ['pop', pop], ['rest', dash]]) { const r = tries(m); check(`${n}: timing decides whether a putt gets by`, r.by > 3 && r.hit > 3, JSON.stringify(r)); }
  /* a ball lying on a pop's spot is pushed out by it, never thrown across the green or jumped, wherever on it the ball lies */
  let leap = 0, fast = 0, still = 0;
  for (let k = 0; k < 60; k++) {
    const h = lane([pop]), a = k * 2.399, d = k === 0 ? 0 : 0.17 * Math.sqrt(k / 60), b = S.newBall(h, Math.sin(a) * d, 3 + Math.cos(a) * d);
    for (let i = 0; i < 240 * 3; i++) { const x = b.x, z = b.z, v = Math.hypot(b.vx, b.vz); S.stepBall(h, b, i * S.SIM_DT); leap = Math.max(leap, Math.hypot(b.x - x, b.z - z) - v * S.SIM_DT); fast = Math.max(fast, Math.hypot(b.vx, b.vz)); }
    if (Math.hypot(b.x, b.z - 3) < 0.16 + S.BALL_R - 1e-6) still++;
  }
  check('a pop eases a ball off its spot: no leap, no launch, nothing left on it', leap < 0.02 && fast < 2.2 && still === 0, JSON.stringify({ leap: +leap.toFixed(4), fast: +fast.toFixed(2), still }));
  /* in the air: over a pop that is down there is nothing, and one that rises under a ball lifts it instead of snapping it sideways */
  const popH = lane([Object.assign({}, pop, { phase: 0 })]), drop = (t0, y, vz) => { const b = S.newBall(popH, 0.03, 2.98); b.air = true; b.y = y; b.vy = -0.4; b.vz = vz; let j = 0, hit = 0; for (let i = 0; i < 480; i++) { const x = b.x, z = b.z, v = Math.hypot(b.vx, b.vz), n = b.hits.length; if (S.stepBall(popH, b, t0 + i * S.SIM_DT)) break; j = Math.max(j, Math.hypot(b.x - x, b.z - z) - v * S.SIM_DT); if (b.hits.slice(n).some(q => q[0] === 'mover')) hit++; } return { j, hit }; };
  const over = []; for (let t0 = 0; t0 < 2.8; t0 += 0.04) for (const y of [0.05, 0.15, 0.3, 0.45]) if (S.moverState(popH.movers[0], t0).up * 0.32 < y) over.push(drop(t0, y, 0.2).j);
  check('a pop under a ball in the air never snaps it sideways', over.length > 150 && Math.max(...over) < 0.03, 'worst ' + Math.max(...over) + ' of ' + over.length);
  /* the sweep holds everything it ever covers, and not much more: relief and the hole checks rest on it */
  const bad = [];
  for (const [n, m] of [['orbit', orbit], ['oval', oval], ['swing', swing], ['both', Object.assign({}, swing, { both: true, amp: 35 })], ['pop', pop], ['rest', dash], ['slam', slam]]) {
    const h = lane([m]); let inside = 0, loose = 0, seen = 0;
    for (let x = -1.1; x <= 1.1; x += 0.05) for (let z = 1.6; z <= 4.4; z += 0.05) {
      let touch = false; const b = { x, z }; for (let t = 0; t < 10 && !touch; t += 0.02) touch = S.moverTouch(h, b, t);
      const g = S.sweepGap(m, x, z) - S.BALL_R; if (touch) seen++; if (touch && g > 1e-9) inside++; if (!touch && g < -0.02) loose++;
    }
    if (inside || loose > 2 || !seen) bad.push([n, inside, loose, seen]);
  }
  check('the sweep of every motion is what it really covers, no less and hardly more', bad.length === 0, JSON.stringify(bad));
  /* and a ball that stops in one is placed clear of it */
  const freed = [['orbit', orbit, [0.55, 3.1]], ['swing', swing, [0.2, 3.2]], ['pop', pop, [0.05, 3.05]], ['rest', dash, [0.1, 3.1]]].filter(([, m, at]) => { const h = lane([m]), q = S.restSpot(h, ...at); return S.inSweep(h, ...q, S.BALL_R); });
  check('a ball that stops in the way of any of them is placed clear', freed.length === 0, freed.map(f => f[0]).join());
  /* what stands on a deck keeps to the deck, even where it swings or circles out past the edge */
  const deckH = S.makeHole({ tee: [0, 0.5], cup: [0, 3.9], floors: [S.rect(-1, 0, 1, 4.4)], walls: [], tiers: [{ poly: S.rect(-1, 2, 1, 4.4), h: 0.3 }], movers: [{ kind: 'orbit', x: 0.7, z: 3, rx: 0.5, r: 0.12, w: 1, phase: 0 }, { kind: 'swing', x: 1.05, z: 3, len: 0.6, ang: -90, amp: 40, period: 3, phase: 0 }] });
  const ys = []; for (let t = 0; t < 7; t += 0.1) for (const m of deckH.movers) ys.push(S.moverFoot(deckH, m, S.moverState(m, t)));
  check('an orbit or a swing that reaches past the edge of its deck keeps the deck\'s height', ys.every(y => Math.abs(y - 0.3) < 1e-9), JSON.stringify([Math.min(...ys), Math.max(...ys)]));
}

let overCap = 0;
for (let a = 0; a < 360; a += 5) { const b = S.launch(S.newBall(bumper, 0, 1.6), a, 1); let t = 0; for (let i = 0; i < 1200; i++) { if (S.stepBall(bumper, b, t)) break; t += S.SIM_DT; if (Math.hypot(b.vx, b.vz) > S.V_CAP + 1e-9) overCap++; } }
check('bumpers never push the ball past V_CAP', overCap === 0, 'over-cap steps: ' + overCap);

/* a ball the slope presses into a wall, or the cup's lip pull holds on a mound, still settles */
const pinned = S.makeHole({ tee: [0, 0.5], cup: [0, 4], shape: S.rect(-0.8, 0, 0.8, 4.5), bumps: [{ x: 0.25, z: 2.2, r: 0.6, h: 0.12 }] });
const mound = S.makeHole({ par: 3, tee: [0, 0.5], cup: [0, 3.2], shape: S.rect(-1, 0, 1, 4.5), bumps: [{ x: 0, z: 3.2, r: 0.6, h: 0.14 }] });
const pin = S.simulatePutt(pinned, [0, 0.5], 4, 1, 1.2), lip = S.simulatePutt(mound, [0, 0.5], 2, 1, 0.6);
check('a ball pinned against a wall by a slope settles', pin.end !== 'timeout', JSON.stringify([pin.end, pin.x, pin.z]));
check('a ball held at the lip of a mound cup settles', lip.end !== 'timeout', JSON.stringify([lip.end, lip.x, lip.z]));

/* drains: a coin funnel round the cup. Flat where the cup sits, steeper toward the middle, and a ball
   fed in fast and sideways spirals down and drops */
{
  const dh = S.makeHole({ tee: [-1.6, 0.4], cup: [0, 2.5], shape: S.rect(-2, 0, 2, 4.5), drains: [{ x: 0, z: 2.5, r: 1.3, depth: 0.32 }] });
  const flat = [0, 1, 2, 3].every(k => Math.abs(S.groundH(dh, k * 0.03, 2.5) - S.dishY(k * 0.03)[0] + 0.32) < 1e-9);
  const steeper = S.groundH(dh, 0.6, 2.5) - S.groundH(dh, 0.4, 2.5) > S.groundH(dh, 1.2, 2.5) - S.groundH(dh, 1.0, 2.5);
  let laps = 0, best = null;
  for (let p = 0.3; p <= 0.9 && !best; p += 0.02) {
    const b = S.launch(S.newBall(dh, -1.2, 2.5), 0, p);
    let th0 = Math.atan2(b.z - 2.5, b.x), turn = 0, t = 0, end = null;
    for (let i = 0; i < 240 * 25 && !end; i++) { end = S.stepBall(dh, b, t); t += S.SIM_DT; const th = Math.atan2(b.z - 2.5, b.x); let d = th - th0; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; turn += d; th0 = th; }
    if (end === 'sunk' && Math.abs(turn) / (2 * Math.PI) >= 1) { best = p; laps = Math.abs(turn) / (2 * Math.PI); }
  }
  check('a drain is flat under the cup and steepens toward it', flat && steeper);
  check('a ball fed sideways into a drain spirals at least a lap and drops', !!best && laps >= 1, JSON.stringify({ best, laps: +laps.toFixed(2) }));
}

/* a ball rolls down a ramp, it does not skip down it: a soft landing joins the slope */
{
  const rh = S.makeHole({ tee: [0, 0.5], cup: [0, 11], shape: S.rect(-1, 0, 1, 12), tiers: [{ poly: S.rect(-1, 0, 1, 2), h: 1 }], ramps: [{ x0: -1, z0: 2, x1: 1, z1: 6, axis: 'z', h0: 1, h1: 0 }] });
  const b = S.launch(S.newBall(rh, 0, 1.6), 0, 0.12);
  let t = 0, air = 0, foot = null;
  for (let i = 0; i < 240 * 8 && foot === null; i++) { S.stepBall(rh, b, t); t += S.SIM_DT; if (b.air) air++; if (b.z >= 6) foot = Math.hypot(b.vx, b.vz); }
  check('down a 25% ramp the ball rolls (barely leaves the ground) and picks up speed', foot > 2.8 && air < 30, JSON.stringify({ foot, air }));
}

done();
