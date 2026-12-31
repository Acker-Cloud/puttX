/* mech-check (Node): the course machinery that is not a mover. Launch pads throw the ball, wells bend
   its line, loops need speed, sorters send a ball by how fast it comes, and switches change the hole
   for the rest of it: doors, bridges, belts, anything that says `on` or `off`. */
'use strict';
const { check, done } = require('./lib.cjs');
const { loadSim } = require('./sim.cjs');
const S = loadSim();
const lane = (o, w = 1, len = 12) => S.makeHole(Object.assign({ key: 't', tee: [0, 0.5], cup: [0, len - 0.6], shape: S.rect(-w, 0, w, len) }, o));
/* a ball rolling at v along +z from (x, z), stepped until it ends or `until` says so */
function roll(h, x, z, v, until = () => false, keys = 0) {
  const b = S.newBall(h, x, z, keys); b.vz = v; b.wx = v / S.BALL_R; let t = 0, end = null, top = 0;
  for (let i = 0; i < 240 * 30 && !end && !until(b); i++) { end = S.stepBall(h, b, t); t += S.SIM_DT; top = Math.max(top, b.y); }
  return { b, end, t, top, hit: k => b.hits.filter(q => q[0] === k).length };
}

/* launch pads */
{
  const h = lane({ kicks: [{ x: 0, z: 3, r: 0.18, up: 2.2 }] });
  const r = roll(h, 0, 2, 2, b => b.hits.some(q => q[0] === 'land'));
  check('a launch pad throws the ball up about up^2 / 2g and it lands further on', r.hit('kick') === 1 && Math.abs(r.top - 2.2 * 2.2 / (2 * S.G)) < 0.05 && r.b.z > 3.4, JSON.stringify({ top: +r.top.toFixed(3), z: +r.b.z.toFixed(2), kicks: r.hit('kick') }));
  const a = roll(lane({ kicks: [{ x: 0, z: 3, r: 0.18, up: 1.5, v: 2.5, dir: 90 }] }, 4), 0, 2, 1, b => b.hits.some(q => q[0] === 'land'));
  check('a pad with a heading sends every ball the same way', a.b.vx > 1.5 && Math.abs(a.b.vz) < 0.1, JSON.stringify({ vx: a.b.vx, vz: a.b.vz }));
  const w = roll(h, 0.6, 2, 2, b => b.z > 5);
  check('a ball that rolls past the pad is left alone', w.hit('kick') === 0 && w.top < 0.01);
}
/* wells */
{
  const drift = a => roll(lane({ wells: a ? [{ x: 0.7, z: 4, r: 1.2, a }] : [] }, 2), 0, 2, 2, b => b.z > 6).b.x;
  const pull = drift(1.2), none = drift(0), push = drift(-1.2);
  check('a well bends the line toward it, and a pushing one away', pull > 0.05 && Math.abs(none) < 1e-9 && push < -0.05, JSON.stringify({ pull, none, push }));
  const end = [0.3, 0.8, 1.4, 2].map(v => roll(lane({ wells: [{ x: 0.2, z: 4, r: 1.2, a: 1.6 }] }, 2), 0, 2, v).end);
  check('every ball a well catches comes to rest', end.every(e => e === 'stop'), end.join());
}
/* loops */
{
  const h = lane({ tubes: [{ a: [0, 4], b: [0.25, 4.2], dir: 0, keep: 0.9, loop: 0.4, min: 2.2 }] });
  const over = roll(h, 0.02, 3, 3.2, b => b.hits.some(q => q[0] === 'tubeOut')), back = roll(h, 0.02, 3, 1.6, b => b.hits.some(q => q[0] === 'tubeOut'));
  check('fast enough goes over the loop and on', over.hit('loop') === 1 && over.b.vz > 2 && over.b.z > 4.1 && Math.abs(over.b.x - 0.25) < 1e-9, JSON.stringify([over.b.x, over.b.z, over.b.vz]));
  check('too slow slides back out of the loop the way it came', back.hit('loop') === 1 && back.b.vz < -0.4 && back.b.z <= 4, JSON.stringify([back.b.x, back.b.z, back.b.vz]));
  const b = S.newBall(h, 0, 4.3); b.vz = -1.5; b.wx = -1.5 / S.BALL_R; let t = 0; for (let i = 0; i < 200; i++) { S.stepBall(h, b, t); t += S.SIM_DT; }
  check('a ball from behind rolls on under it', b.z < 3.9 && !b.hits.some(q => q[0] === 'loop'), String(b.z));
  const c = S.newBall(h, 0, 3.5); c.vz = 3; c.wx = 3 / S.BALL_R; let top = 0, joined = 0, was = null; t = 0;
  for (let i = 0; i < 400 && !c.hits.some(q => q[0] === 'tubeOut'); i++) { S.stepBall(h, c, t); t += S.SIM_DT; if (c.tube) { const p = S.loopSpot(h, c); top = Math.max(top, p[1]); if (was) joined = Math.max(joined, Math.hypot(p[0] - was[0], p[1] - was[1], p[2] - was[2])); was = p; } }
  check('the ball is drawn all the way round the loop with no jump', Math.abs(top - 0.8) < 0.02 && joined < 0.05, JSON.stringify({ top, joined }));
}
/* sorters */
{
  const h = lane({ tubes: [{ a: [0, 4], b: [0, 9], dir: 0, outs: [{ under: 1.2, b: [-0.6, 5], dir: 90 }, { under: 2.4, b: [0.6, 6], dir: -90 }] }] });
  const at = v => { const r = roll(h, 0, 3.8, v, b => b.hits.some(q => q[0] === 'tubeOut')); return [r.b.x, r.b.z].map(q => +q.toFixed(2)).join(); };
  check('a sorter sends a slow, a firm and a hard ball out of three exits', at(0.8) === '-0.6,5' && at(2) === '0.6,6' && at(3) === '0,9', [at(0.8), at(2), at(3)].join(' '));
}
/* switches */
{
  const h = lane({ keys: [{ x: 0.5, z: 2.5, r: 0.12 }, { x: -0.5, z: 2.5, r: 0.12 }], doors: [{ line: [[-1, 5], [1, 5]], off: 0 }], kicks: [{ x: 0, z: 8, r: 0.2, up: 2, on: 1 }] });
  const shut = roll(h, 0, 2, 2.4), key = roll(h, 0.5, 2, 1, b => b.keys), open = roll(h, 0, 4, 2.4, b => b.z > 6.5, 1);
  check('a door is a wall until its switch is pressed', shut.b.z < 5 && shut.hit('wall') >= 1 && open.b.z > 6.4, JSON.stringify([shut.b.z, open.b.z]));
  check('rolling over a switch presses it, once', key.b.keys === 1 && key.hit('key') === 1, JSON.stringify([key.b.keys, key.hit('key')]));
  check('something with `on` is not there before its switch', roll(h, 0, 7, 1.5, b => b.z > 8.3, 1).hit('kick') === 0 && roll(h, 0, 7, 1.5, b => b.z > 8.3, 3).hit('kick') === 1);
  const same = roll(h, 0.5, 2, 3, b => b.z > 6.5);
  check('a door opens in time for the very putt that presses its switch', same.b.z > 6.4, String(same.b.z));
  const bh = S.makeHole({ key: 'b', tee: [0, 0.5], cup: [0, 5.5], floors: [S.rect(-1, 0, 1, 2), S.rect(-1, 3, 1, 6)], walls: [], keys: [{ x: 0.6, z: 1.2, r: 0.12 }], bridges: [{ poly: S.rect(-0.3, 1.99, 0.3, 3.01), on: 0 }] });
  const gap = roll(bh, 0, 1.2, 1.4), cross = roll(bh, 0, 1.2, 1.4, b => b.z > 3.2, 1);
  check('a bridge is a gap until its switch is pressed', gap.end === 'oob' && cross.b.z > 3.1 && !cross.end, JSON.stringify([gap.end, cross.b.z]));
}
/* a round keeps its switches from putt to putt, through a penalty too */
{
  const h = lane({ keys: [{ x: 0, z: 2, r: 0.12 }], doors: [{ line: [[-1, 5], [1, 5]], off: 0 }], zones: [{ poly: S.rect(-1, 8, 1, 9), surf: 'water' }] });
  const rd = S.newRound(h), r = S.simulatePutt(h, h.tee, 0, 0.35, 0, rd.keys);
  S.resolvePutt(rd, r, h.tee);
  check('a round remembers a pressed switch', rd.keys === 1 && r.keys === 1, JSON.stringify([rd.keys, r.keys, r.z]));
  const w = S.simulatePutt(h, rd.at, 0, 1, 0, rd.keys); S.resolvePutt(rd, w, rd.at);
  check('and keeps it after a ball in the water', w.end === 'oob' && rd.keys === 1, JSON.stringify([w.end, w.z, rd.keys]));
  check('a hole without switches is never copied', S.variantOf(lane({}), 0).variants.length === 0);
}
done();
