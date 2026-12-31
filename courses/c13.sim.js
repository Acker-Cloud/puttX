/* world 3, course 13, jungle temple at dusk: the same rivers, tunnels and terraces as course 3, but
   every hole has more going on: three-part holes, side tunnels, sliding stone doors and boulders. */
const J13_IDOL = (x, z, r = 0.12) => ({ x, z, r, top: 0.3, look: 'idol' });
const J13_WATER = poly => ({ surf: 'water', poly });
const J13_MUD = poly => ({ surf: 'mud', poly });
/* a curved wall: n straight pieces round (cx, cz) from heading a0 to a1 degrees (0 is +z, 90 is +x) */
const J13_ARC = (cx, cz, r, a0, a1, n = 6) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [+(cx + dsin(a) * r).toFixed(3), +(cz + dcos(a) * r).toFixed(3)];
});
/* a flower: n petals round (cx, cz), the radius r + d cos(n t), one petal at heading a0 */
const J13_FLOWER = (cx, cz, r, d, n, a0, k) => Array.from({ length: k }, (_, i) => {
  const t = i * 2 * Math.PI / k, a = a0 * Math.PI / 180 + t, q = r + d * dcos(n * t);
  return [+(cx + dsin(a) * q).toFixed(3), +(cz + dcos(a) * q).toFixed(3)];
});
/* the outline of a chain of round pads [x, z, r], each overlapping the next */
const J13_BEADS = C => {
  const out = [], R = v => +v.toFixed(3), inside = (p, c) => c && (p[0] - c[0]) * (p[0] - c[0]) + (p[1] - c[1]) * (p[1] - c[1]) < c[2] * c[2];
  const walk = i => {
    const c = C[i], q = C[i + 1], ps = J13_ARC(c[0], c[1], c[2], 180, 540, 24).slice(1);
    let k = i ? ps.findIndex(p => inside(p, C[i - 1])) : 0, done = false;
    for (let n = 0; n < 24; n++) {
      const p = ps[(k + n) % 24];
      if (inside(p, C[i - 1])) continue;
      if (!inside(p, q)) { out.push(p); continue; }
      if (done) continue;
      const dx = q[0] - c[0], dz = q[1] - c[1], d2 = dx * dx + dz * dz, t = (c[2] * c[2] - q[2] * q[2] + d2) / (2 * d2), h = Math.sqrt(c[2] * c[2] / d2 - t * t);
      out.push([R(c[0] + dx * t - dz * h), R(c[1] + dz * t + dx * h)]); walk(i + 1); out.push([R(c[0] + dx * t + dz * h), R(c[1] + dz * t - dx * h)]); done = true;
    }
  };
  walk(0);
  return out.filter((p, i) => { const o = out[(i + 1) % out.length]; return (p[0] - o[0]) * (p[0] - o[0]) + (p[1] - o[1]) * (p[1] - o[1]) > 0.0064; });
};
/* a sun: a disc with n pointed rays out to the radius tip, the ray at the front left open as the way in */
const J13_SUN = (cx, cz, r, tip, n) => Array.from({ length: n }, (_, k) => {
  const a = 180 - (k + 0.5) * 360 / n, w = 180 / n, ray = k < n - 1 ? J13_ARC(cx, cz, tip, a - w, a - w, 1).slice(1) : [];
  return [...J13_ARC(cx, cz, r, a + w - 11, a - w + 11, 2), ...ray];
}).flat();
registerWorld(13, { holes: [
  /* 1: the serpent's tongue: two tips, and the cup in the left one, behind an idol. Bank in off the fork, or let the other tip swallow the ball: firm comes up by the cup, soft goes back to the root */
  { par: 3, sol: [[330,0.855,0]], tee: [0, 0.5], cup: [1.3, 6.2], aim0: 0,
    shape: [[-0.6, 0], [0.6, 0], [0.6, 2.7], [2.05, 5.2], [2.05, 6.9], [1.55, 7.6], [1.05, 6.9], [1.05, 5.4], [0, 3.7], [-1.05, 5.4], [-1.05, 6.9], [-1.55, 7.6], [-2.05, 6.9], [-2.05, 5.2], [-0.6, 2.7]],
    tubes: [{ a: [-1.55, 6.8], b: [1.55, 6.95], dir: 180, keep: 0.3, add: 0.4, outs: [{ under: 1.2, b: [0, 2.6], dir: 0 }] }], posts: [J13_IDOL(1.55, 5.7)] },
  /* 2: the orchid: five petals round a stone heart, every petal a hollow with a stamen at its door, and the cup in the far left one */
  { par: 3, sol: [[12,0.47,0]], tee: [0, 0.5], cup: [1.2, 4.35], aim0: 0,
    shape: J13_FLOWER(0, 2.7, 1.55, 0.85, 5, 180, 60),
    posts: [{ x: 0, z: 2.7, r: 0.26, top: 0.3, look: 'heart' }, ...[36, 108, 252, 324].map(a => ({ x: +(dsin(a * Math.PI / 180) * 0.95).toFixed(3), z: +(2.7 + dcos(a * Math.PI / 180) * 0.95).toFixed(3), r: 0.15, top: 0.3, look: 'stamen' }))],
    bumps: [36, 108, 252, 324].map(a => ({ x: +(dsin(a * Math.PI / 180) * 1.65).toFixed(3), z: +(2.7 + dcos(a * Math.PI / 180) * 1.65).toFixed(3), r: 0.6, h: -0.07 })) },
  /* 3: the dusk lawn, a long green doglegging left: a leaning front with a ridge, a broad bank up to the top tier, a swale before the cup */
  { par: 3, sol: [[348,0.98,0]], tee: [0, 0.5], cup: [-1.9, 10.8],
    shape: [[-1.5, 0], [1.5, 0], [1.5, 6.5], [0.5, 7.5], [0.5, 11.4], [-2.5, 11.4], [-2.5, 6.5], [-1.5, 5.5]],
    tiers: [{ poly: rect(-2.5, 0, 1.5, 6.5), h: 0.05, sx: 0.012 }, { poly: rect(-2.5, 7.3, 1.5, 11.4), h: 0.2 }],
    ramps: [{ x0: -2.5, z0: 6.5, x1: 1.5, z1: 7.3, axis: 'z', h0: 0.05, h1: 0.2 }],
    bumps: [{ x: 0.3, z: 3.5, r: 1.4, h: 0.12 }, { x: -0.6, z: 8.6, r: 1.0, h: -0.07 }] },
  /* 4: the waterfall: drop through the gap to the middle terrace, round the wall, drop to the cup; or the tunnel */
  { par: 3, sol: [[18,0.625,0],[49,0.98,0]], tee: [0, 0.5], cup: [0.4, 6.9], shape: rect(-1, 0, 1, 7.6),
    tiers: [{ poly: rect(-1, 0, 1, 2.6), h: 0.4 }, { poly: rect(-1, 2.6, 1, 4.6), h: 0.2 }],
    inner: [[[-1, 2.6], [-0.3, 2.6]], [[0.3, 2.6], [1, 2.6]], [[-0.4, 4.6], [1, 4.6]]],
    zones: [J13_WATER(rect(0.3, 2.6, 1, 3.3)), J13_MUD(rect(-1, 3.5, -0.2, 4.0))],
    tubes: [{ a: [0.7, 2.1], b: [0.6, 5.1], dir: 0, keep: 0, add: 0.6 }],
    posts: [J13_IDOL(-0.3, 6.3), J13_IDOL(0.75, 6.2, 0.11)], bumps: [{ x: -0.5, z: 5.6, r: 0.45, h: 0.14 }] },
  /* 5: two rivers, two bridges, a boulder behind each */
  { par: 3, sol: [[42,0.925,0],[16.15,0.11,0]], tee: [0, 0.5], cup: [0.3, 6.5], shape: rect(-1, 0, 1, 7.2),
    zones: [J13_WATER(rect(-1, 2.0, -0.05, 2.6)), J13_WATER(rect(0.85, 2.0, 1, 2.6)), J13_WATER(rect(-1, 4.2, -0.85, 4.8)), J13_WATER(rect(0, 4.2, 1, 4.8))],
    movers: [{ kind: 'slide', ax: -0.6, az: 3.4, bx: 0.6, bz: 3.4, r: 0.17, period: 2.4, phase: 0, look: 'stonehead' }, { kind: 'slide', ax: 0.6, az: 5.5, bx: -0.6, bz: 5.5, r: 0.17, period: 3.9, phase: 1, rest: 0.4, look: 'frog' }], bumps: [{ x: -0.3, z: 1.2, r: 0.4, h: 0.1 }] },
  /* 6: the boulder run: the great stone rolls down the corridor and grinds back up it. Follow it in, wait in a niche, and be round the corner before it comes again */
  { par: 3, sol: [[226.5,0.855,0]], tee: [0, 0.5], cup: [1.9, 8.3], aim0: 0,
    shape: [[-0.55, 0], [0.55, 0], [0.55, 2.6], [1.15, 2.6], [1.15, 3.4], [0.55, 3.4], [0.55, 7.6], [2.4, 7.6], [2.4, 8.8], [0.1, 8.8], [-0.55, 8.2], [-0.55, 5.8], [-1.15, 5.8], [-1.15, 5.0], [-0.55, 5.0]],
    movers: [{ kind: 'slide', ax: 0, az: 7.2, bx: 0, bz: 1.5, r: 0.32, period: 6.4, phase: 0, rest: 0.2, look: 'stonehead' }],
    posts: [J13_IDOL(1.35, 8.1)] },
  /* 7: the stepped lawn, a long green: three broad tiers falling away from the tee, a hump on the middle one, a low mound by the cup */
  { par: 2, sol: [[34.5,0.895,0]], tee: [0, 0.5], cup: [-0.5, 11.3], shape: rect(-1.5, 0, 1.5, 12.4),
    tiers: [{ poly: rect(-1.5, 0, 1.5, 4), h: 0.3 }, { poly: rect(-1.5, 4.8, 1.5, 8.5), h: 0.15, sx: 0.01 }, { poly: rect(-1.5, 9.3, 1.5, 12.4), h: 0 }],
    ramps: [{ x0: -1.5, z0: 4, x1: 1.5, z1: 4.8, axis: 'z', h0: 0.3, h1: 0.15 }, { x0: -1.5, z0: 8.5, x1: 1.5, z1: 9.3, axis: 'z', h0: 0.15, h1: 0 }],
    bumps: [{ x: -0.6, z: 6.6, r: 1.3, h: 0.1 }, { x: 0.9, z: 10.2, r: 0.9, h: 0.06 }] },
  /* 8: the lily pond: four pads on the black water, joined at the rims, and a frog at home on each of the middle two */
  { par: 3, sol: [[23.5,0.99,0]], tee: [0, 0.4], cup: [2.55, 5.0], aim0: 40,
    shape: J13_BEADS([[0, 0.95, 1], [1.45, 2.15, 1], [0.35, 3.7, 1], [1.8, 5.1, 1.2]]),
    movers: [{ kind: 'slide', ax: 0.95, az: 2.15, bx: 1.95, bz: 2.15, r: 0.15, period: 3.4, phase: 0, rest: 0.4, look: 'frog' }, { kind: 'slide', ax: 0.85, az: 3.7, bx: -0.15, bz: 3.7, r: 0.15, period: 4.1, phase: 1, rest: 0.4, look: 'frog' }] },
  /* 9: the serpent run: up the stair into the idol's mouth, shot out along the high gallery, off the
     carved corner, down the conveyor into the serpent's tail tunnel, then spat sideways into the
     coin-funnel bowl to spiral round and round into the cup. Hit it firm and straight and watch */
  { par: 3, auto: true, sol: [[0, 0.7, 0]], tee: [0, 0.5], cup: [2.0, 0.7], aim0: 0,
    floors: [rect(-0.35, 0, 0.35, 3.8), [[0.9, 3.2], [3.5, 3.2], [3.5, 0.4], [4.2, 0.4], [4.2, 3.5], [3.8, 3.9], [0.9, 3.9]], rect(0.7, -1.2, 3.3, 2.6)],
    walls: [ring(rect(-0.35, 0, 0.35, 3.8)), ring([[0.9, 3.2], [3.5, 3.2], [3.5, 0.4], [4.2, 0.4], [4.2, 3.5], [3.8, 3.9], [0.9, 3.9]]), ring(rect(0.7, -1.2, 3.3, 2.6))],
    ramps: [{ x0: -0.35, z0: 1.2, x1: 0.35, z1: 2.0, axis: 'z', h0: 0, h1: 0.15 }],
    tiers: [{ poly: rect(-0.35, 2.0, 0.35, 3.8), h: 0.15 }, { poly: [[0.9, 3.2], [3.5, 3.2], [3.5, 0.4], [4.2, 0.4], [4.2, 3.5], [3.8, 3.9], [0.9, 3.9]], h: 0.45 }],
    zones: [{ push: [0, -1.6], poly: rect(3.55, 1.25, 4.15, 3.2) }],
    tubes: [{ a: [0, 3.4], b: [1.25, 3.68], dir: 90, keep: 0, add: 2.4 }, { a: [3.95, 0.85], b: [0.95, -0.6], dir: 10, keep: 0, add: 1.05 }],
    drains: [{ x: 2.0, z: 0.7, r: 1.0, depth: 0.3, flat: 0.12 }] },
  /* 10: the swinging stones: time a putt down the causeway between the pools while three stones swing across it in a wave, or creep round the muddy ledge */
  { par: 3, sol: [[175.5,1,0],[-86.42,0.15,0]], tee: [-0.4, 0.5], cup: [-0.5, 6.6], aim0: 6,
    shape: [[-1.2, 0], [1.8, 0], [1.8, 7.4], [-1.2, 7.4]],
    zones: [J13_WATER(rect(-1.2, 1.7, -0.36, 4.9)), J13_WATER(rect(0.36, 1.7, 0.95, 4.9)), J13_MUD(rect(0.95, 3.0, 1.8, 3.3))],
    movers: [
      { kind: 'slide', ax: -0.8, az: 2.3, bx: 0.8, bz: 2.3, r: 0.14, period: 2.8, phase: 0, look: 'totem' },
      { kind: 'slide', ax: -0.8, az: 3.3, bx: 0.8, bz: 3.3, r: 0.17, period: 2.8, phase: 1.2, look: 'totem' },
      { kind: 'slide', ax: -0.8, az: 4.3, bx: 0.8, bz: 4.3, r: 0.14, period: 2.8, phase: 2.4, look: 'totem' },
    ], posts: [J13_IDOL(-0.2, 5.8)] },
  /* 11: the long climb, a long green: a broad lawn rising away and leaning left, a big ridge, a swale, a mound guarding the back tier */
  { par: 3, sol: [[348,1,0],[9.5,0.635,0]], tee: [0, 0.5], cup: [-1.4, 12.8], shape: rect(-2, 0, 2, 13.6),
    tiers: [{ poly: rect(-2, 0, 2, 8.2), h: 0, sz: 0.012, sx: -0.012 }, { poly: rect(-2, 9.2, 2, 13.6), h: 0.36, sx: 0.012 }],
    ramps: [{ x0: -2, z0: 8.2, x1: 2, z1: 9.2, axis: 'z', h0: 0.098, h1: 0.36 }],
    bumps: [{ x: -0.8, z: 4.0, r: 1.8, h: 0.14 }, { x: 1.0, z: 7.5, r: 1.2, h: -0.08 }, { x: -0.6, z: 11.0, r: 1.0, h: 0.07 }] },
  /* 12: the sleeping serpent: drop off its tail and ride the rail round and round its coils; the pace decides how deep you get, and a boulder rolls across the way in to the heart */
  { par: 3, sol: [[12,0.925,1],[89.47,0.08,0]], tee: [-0.24, 0.5], cup: [1.6, 3.0], aim0: 0,
    shape: [[-0.4, 0], [0.4, 0], ...J13_ARC(1.6, 3, 1.2, 270, 90, 14), ...J13_ARC(1.2, 3, 1.6, 90, -90, 18)],
    tiers: [{ poly: rect(-0.5, -0.1, 0.4, 1.0), h: 0.3 }], ramps: [{ x0: -0.5, z0: 1.0, x1: 0.4, z1: 2.4, axis: 'z', h0: 0.3, h1: 0 }],
    bumps: [{ x: 1.6, z: 3.0, r: 1.4, h: -0.08 }], zones: [{ surf: 'fast', poly: [[-0.4, 2.4], [0.4, 2.4], ...J13_ARC(1.2, 3, 0.8, -90, 90, 12), ...J13_ARC(1.2, 3, 1.6, 90, -90, 18)] }, { surf: 'fast', poly: [...J13_ARC(1.6, 3, 1.2, 270, 90, 14), ...J13_ARC(1.6, 3, 0.4, 90, 270, 8)] }],
    movers: [{ kind: 'slide', ax: 0.62, az: 3.05, bx: 0.94, bz: 3.05, r: 0.1, period: 3.6, phase: 0, rest: 0.3, look: 'frog' }],
    inner: [[...J13_ARC(1.2, 3, 0.8, -90, 90, 12), ...J13_ARC(1.6, 3, 0.4, 90, 270, 8).slice(1)]] },
  /* 13: the stone door slides across the only gap in the temple wall. Drop through it, slip round the inner wall, and cross the last bridge to the idol */
  { par: 4, crazy: true, sol: [[222,0.875,0],[-26.17,0.42,0]], tee: [0, 0.5], cup: [-0.5, 7.6], shape: rect(-1.2, 0, 1.2, 8.4),
    tiers: [{ poly: rect(-1.2, 0, 1.2, 3.0), h: 0.4 }],
    inner: [[[-1.2, 3.0], [-0.35, 3.0]], [[0.35, 3.0], [1.2, 3.0]], [[-1.2, 4.55], [0.45, 4.55]]],
    movers: [{ kind: 'gate', ax: -0.6, az: 3, bx: 0.6, bz: 3, len: 0.25, ang: 90, period: 3.9, phase: 0, rest: 0.3, look: 'door' }],
    zones: [J13_WATER(rect(-1.2, 5.2, -0.2, 5.7)), J13_WATER(rect(0.7, 5.2, 1.2, 5.7))],
    posts: [J13_IDOL(0.3, 6.8)], bumps: [{ x: 0.6, z: 7.6, r: 0.4, h: 0.12 }] },
  /* 14: the labyrinth: the idol sits in the gate. Soft drops you one lane in, hard flings you to the far side, and just firm enough is the heart; or walk the whole square spiral */
  { par: 3, crazy: true, sol: [[18,0.75,0],[218.5,0.74,0]], tee: [-1.6, 0.5], cup: [0.5, 4.5], aim0: 0,
    shape: [[-2.0, 0], [-1.2, 0], [-1.2, 1.6], [2.4, 1.6], [2.4, 6.4], [-2.0, 6.4]],
    inner: [[[-1.2, 1.6], [-1.2, 5.6], [1.6, 5.6], [1.6, 2.4], [-0.4, 2.4], [-0.4, 4.8], [0.8, 4.8], [0.8, 3.2]]],
    tubes: [{ a: [-1.6, 3.4], b: [2.0, 5.2], dir: 180, keep: 0.2, add: 0.2, outs: [{ under: 1.4, b: [-1.6, 5.4], dir: 0 }, { under: 2.3, b: [1.2, 2.9], dir: 270 }] }] },
  /* 15: the leap: launch off the kicker over the gorge, or creep round the narrow ledge through the mud */
  { par: 3, crazy: true, sol: [[24,0.925,0],[88.5,0.595,0]], tee: [0, 0.5], cup: [-0.6, 7.2], aim0: 0,
    floors: [rect(-0.8, 0, 0.8, 3.6), rect(0.8, 1.6, 1.4, 4.4), rect(-1.2, 4.4, 1.4, 8)],
    walls: [[[-0.3, 3.6], [-0.8, 3.6], [-0.8, 0], [0.8, 0], [0.8, 1.6], [1.4, 1.6], [1.4, 8], [-1.2, 8], [-1.2, 4.4], [-0.45, 4.4]], [[0.3, 3.6], [0.8, 3.6], [0.8, 4.4], [0.45, 4.4]]],
    ramps: [{ x0: -0.3, z0: 2.4, x1: 0.3, z1: 3.6, axis: 'z', h0: 0, h1: 0.3 }],
    zones: [J13_MUD(rect(0.8, 2.6, 1.4, 3.2))],
    posts: [J13_IDOL(0.2, 6.6), J13_IDOL(-0.9, 6.0, 0.11)], bumps: [{ x: 0.5, z: 5.6, r: 0.5, h: 0.18 }],
    movers: [{ kind: 'slide', ax: -0.7, az: 5.2, bx: 0, bz: 5.2, r: 0.15, period: 2.6, phase: 0, look: 'stonehead' }] },
  /* 16: the horseshoe: ride the rail round the curved back wall of the leaning gallery; the pace decides how far down the return lane it runs */
  { par: 2, sol: [[18, 0.775, 0]], tee: [-0.5, 1.9], cup: [0.5, 1.0], aim0: -8,
    shape: [[-1, 1.4], [0, 1.4], [0, -0.4], [1, -0.4], [1, 3.2], [0.966, 3.459], [0.866, 3.7], [0.707, 3.907], [0.5, 4.066], [0.259, 4.166], [0, 4.2], [-0.259, 4.166], [-0.5, 4.066], [-0.707, 3.907], [-0.866, 3.7], [-0.966, 3.459], [-1, 3.2]],
    inner: [[[0, 1.4], [0, 3.2]]],
    tiers: [{ poly: [[-1, 1.4], [0, 1.4], [0, 3.2], [1, 3.2], [0.966, 3.459], [0.866, 3.7], [0.707, 3.907], [0.5, 4.066], [0.259, 4.166], [0, 4.2], [-0.259, 4.166], [-0.5, 4.066], [-0.707, 3.907], [-0.866, 3.7], [-0.966, 3.459], [-1, 3.2]], h: 0.23, sx: -0.05 }],
    ramps: [{ x0: 0, z0: -0.4, x1: 1, z1: 3.2, axis: 'z', h0: 0, h1: 0.18 }] },
  /* 17: the crocodile pits: off the ledge into a field of eight pools; thread the narrow necks straight through or bank round the edge, then climb the stair to the altar */
  { par: 3, crazy: true, sol: [[2,0.8,0],[58,0.72,0]], tee: [0, 0.5], cup: [-0.6, 7.5], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 1.5], [1.5, 1.5], [1.5, 8.4], [-1.5, 8.4], [-1.5, 1.5], [-0.7, 1.5]],
    tiers: [{ poly: rect(-1.5, 0, 1.5, 1.5), h: 0.25 }, { poly: rect(-1.5, 6.4, 1.5, 8.4), h: 0.2 }],
    ramps: [{ x0: 0.15, z0: 5.6, x1: 0.75, z1: 6.4, axis: 'z', h0: 0, h1: 0.2 }],
    zones: [J13_WATER(J13_ARC(-0.3, 2.9, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(0.66, 2.9, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(-1, 3.1, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(-0.24, 3.95, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(0.72, 3.95, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(-0.17, 5, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(0.79, 5, 0.25, 0, 330, 11)), J13_WATER(J13_ARC(-0.95, 4.6, 0.25, 0, 330, 11))],
    posts: [J13_IDOL(0, 7.35)] },
  /* 18: the sun temple: over the river, through the stone door, and out onto the ring where the great stone rolls round and round the altar. Follow it round to the stair at the back and
     hide in the sun's rays when it comes, or hit the sun-stone and be thrown right over it onto the altar */
  { par: 5, crazy: true, sol: [[7.5,1,1.5],[279.5,0.99,0]], tee: [0, 0.5], cup: [0, 7.72], aim0: 0,
    shape: [[-1.1, 0], [1.1, 0], [1.1, 3.6], [0.55, 4.1], ...J13_SUN(0, 7.7, 2.35, 3.0, 8), [-0.55, 4.1], [-1.1, 3.6]],
    zones: [J13_WATER(rect(-1.1, 1.9, -0.1, 2.5)), J13_WATER(rect(0.8, 1.9, 1.1, 2.5))],
    tiers: [{ poly: J13_ARC(0, 7.7, 1.15, 23, 337, 12), h: 0.22 }], inner: [J13_ARC(0, 7.7, 1.15, 23, 337, 12)],
    ramps: [{ x0: -0.44, z0: 8.2, x1: 0.44, z1: 8.98, axis: 'z', h0: 0.22, h1: 0 }],
    kicks: [{ x: 0, z: 4.6, r: 0.2, up: 3.5 }],
    movers: [{ kind: 'orbit', x: 0, z: 7.7, rx: 1.72, rz: 1.72, r: 0.3, w: 0.9, phase: 0, look: 'stonehead' }, { kind: 'gate', ax: -0.24, az: 4.1, bx: 0.24, bz: 4.1, len: 0.15, ang: 90, period: 3.6, phase: 1, rest: 0.4, look: 'door' }],
    posts: [J13_IDOL(0.42, 7.4, 0.11), J13_IDOL(-0.42, 7.4, 0.11)] },
] });
