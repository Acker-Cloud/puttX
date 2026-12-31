/* COSMIC, the bonus nine: an arcade after dark, and every hole is one of its machines. Skee-ball, pinball,
   space raiders, air hockey, the roller coaster, the maze chase, the plinko wall, the speedway and the last boss. */
/* an arc of points round (cx, cz), from heading a0 to a1 in degrees (0 is +z, 90 is +x) */
const C99_ARC = (cx, cz, r, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [+(cx + r * dsin(a)).toFixed(3), +(cz + r * dcos(a)).toFixed(3)];
});
const C99_PEN = (cx, cz, r, n = 24) => C99_ARC(cx, cz, r, 0, 360, n).slice(0, n);
/* a lane leaving (cx, cz) at heading a, from r0 to r1 out and w either side: near left, far left, far right, near right */
const C99_LANE = (cx, cz, a, r0, r1, w) => {
  const s = dsin(a * Math.PI / 180), c = dcos(a * Math.PI / 180);
  return [[r0, w], [r1, w], [r1, -w], [r0, -w]].map(([d, e]) => [+(cx + s * d + c * e).toFixed(3), +(cz + c * d - s * e).toFixed(3)]);
};
/* an eighth of a banked turn of the speedway, round (cx, cz) at heading a: it pulls the ball in and along */
const C99_CURVE = (cx, cz, a) => {
  const s = dsin(a * Math.PI / 180), c = dcos(a * Math.PI / 180);
  return { surf: 'fast', push: [+(1.4 * c - 2.4 * s).toFixed(3), +(-1.4 * s - 2.4 * c).toFixed(3)], poly: C99_ARC(cx, cz, 2.1, a - 22.5, a + 22.5, 5).concat(C99_ARC(cx, cz, 1.2, a + 22.5, a - 22.5, 5)) };
};
registerWorld(99, { holes: [
  /* 1. skee-ball with a grin: the pad throws the ball at the big face, so pace alone picks the score. Just right goes
     straight in the mouth, short rolls in at a corner of the smile, and long means an eye: both of them see the ball
     to the edge of the cup */
  { par: 3, sol: [[-1.5,0.845,0]], tee: [0, 0.5], cup: [0, 3.95],
    floors: [[[-0.7, 0], [0.7, 0], [0.7, 1.1], [0.3, 1.55], [0.3, 2.75], [-0.3, 2.75], [-0.3, 1.55], [-0.7, 1.1]], C99_PEN(0, 4.0, 1.5, 30)],
    walls: [[[-0.3, 2.53], [-0.3, 1.55], [-0.7, 1.1], [-0.7, 0], [0.7, 0], [0.7, 1.1], [0.3, 1.55], [0.3, 2.53]], C99_ARC(0, 4.0, 1.5, 168.5, -168.5, 28), [[-0.55, 4.42], [0.55, 4.42]], C99_ARC(0, 3.95, 0.55, 108, 252, 14)],
    tiers: [{ poly: C99_ARC(0, 4.0, 1.65, -169, 169, 28).concat(C99_ARC(0, 4.0, 1.515, 169, -169, 28)), h: 0.22 }, { poly: rect(-0.45, 1.55, -0.315, 2.6), h: 0.22 }, { poly: rect(0.315, 1.55, 0.45, 2.6), h: 0.22 }],
    tubes: [{ a: [0.6, 4.9], b: [0, 3.68], dir: 0, keep: 0, add: 0.3, color: '#ffd66e' }, { a: [-0.6, 4.9], b: [0, 3.68], dir: 0, keep: 0, add: 0.3, color: '#ffd66e' }],
    kicks: [{ x: 0, z: 2.15, r: 0.24, up: 2.6 }] },
  /* 2. pinball, backwards: up the plunger lane, round the arch and down through the bumpers, and this time the
     ball is meant to go down the drain, past two flippers that would rather it did not */
  { par: 3, crazy: true, sol: [[10.5,0.72,0]], tee: [-1.25, 0.5], cup: [0.3, 0.55], aim0: 0,
    shape: [[-1.55, 0], [-0.95, 0], [-0.95, 1.9], [-0.25, 1.2], [-0.25, 0.1], [0.85, 0.1], [0.85, 1.2], [1.55, 1.9], ...C99_ARC(0, 4.4, 1.55, 90, -90, 18)],
    inner: [[[-0.95, 1.9], [-0.95, 4.0]], [[1.55, 4.3], [1.1, 3.75]]],
    ramps: [{ x0: -1.7, z0: 1.42, x1: 1.7, z1: 6.1, axis: 'z', h0: 0, h1: 0.55 }],
    zones: [{ surf: 'fast', push: [0, 2.4], poly: rect(-1.55, 1.0, -0.95, 2.6) }],
    posts: [{ x: 0.3, z: 3.8, r: 0.16, e: 1.5 }, { x: -0.2, z: 3.05, r: 0.16, e: 1.5 }, { x: 0.8, z: 3.05, r: 0.16, e: 1.5 }],
    movers: [{ kind: 'swing', x: -0.25, z: 1.2, len: 0.36, ang: 90, amp: 32, period: 1.9, phase: 0, look: 'flipper' },
      { kind: 'swing', x: 0.85, z: 1.2, len: 0.36, ang: 270, amp: 32, period: 1.9, phase: 0.95, look: 'flipper' }] },
  /* 3. space raiders: three ranks march side to side a step at a time; slip out from behind the bunkers, count
     the beat, and get past the mother ship on her rounds */
  { par: 3, sol: [[30,0.875,0]], tee: [0, 0.5], cup: [0, 6.7],
    shape: rect(-1.6, 0, 1.6, 7.6),
    inner: [[[-1.1, 1.5], [-0.75, 1.5]], [[-0.22, 1.5], [0.22, 1.5]], [[0.75, 1.5], [1.1, 1.5]]],
    movers: [2.5, 3.5, 4.5].flatMap((z, i) => [-1.05, -0.35, 0.35, 1.05].map(x => ({ kind: 'slide', ax: x - (i % 2 ? -0.22 : 0.22), az: z, bx: x + (i % 2 ? -0.22 : 0.22), bz: z, r: 0.16, period: 2.6, phase: 0, rest: 0.4, look: 'raider' })))
      .concat([{ kind: 'slide', ax: -1.05, az: 5.6, bx: 1.05, bz: 5.6, r: 0.22, period: 3.8, phase: 0, look: 'mothership' }]) },
  /* 4. air hockey: a table of ice, a striker circling the middle, a goalie on the line; find the bank that
     beats them both and the goal is the hole */
  { par: 3, sol: [[329,0.47,0]], tee: [0, 0.5], cup: [0, 7.3],
    shape: [[-1.1, 0], [1.1, 0], [1.5, 0.4], [1.5, 6.1], [1.1, 6.5], [0.42, 6.5], [0.42, 7.9], [-0.42, 7.9], [-0.42, 6.5], [-1.1, 6.5], [-1.5, 6.1], [-1.5, 0.4]],
    zones: [{ surf: 'ice', poly: rect(-1.5, 1.1, 1.5, 6.5) }],
    posts: [{ x: 1.0, z: 4.7, r: 0.13, e: 1.2 }, { x: 0, z: 4.7, r: 0.13, e: 1.2 }, { x: -1.0, z: 4.7, r: 0.13, e: 1.2 }],
    movers: [{ kind: 'orbit', x: 0, z: 3.3, rx: 0.7, rz: 0.35, r: 0.19, w: 1.6, phase: 0, look: 'mallet' },
      { kind: 'slide', ax: -0.45, az: 5.95, bx: 0.45, bz: 5.95, r: 0.19, period: 2.4, phase: 0, look: 'mallet' }] },
  /* 5. (auto) the roller coaster: up the chain lift, over the top and down the drop, through two loops, round
     the far turn, off the end of the track and round and round the whirlpool. One putt, one ticket */
  { par: 4, auto: true, sol: [[0, 0.75, 0]], tee: [0, 0.5], cup: [3.0, 4.6], aim0: 0,
    floors: [[[-0.3, 0], [0.3, 0], [0.3, 3.0], [0.2, 3.3], [0.2, 5.3], [0.48, 5.5], [0.48, 7.6], [0.2, 7.9], [0.2, 8.4], ...C99_ARC(1.0, 8.4, 0.8, -90, 90, 14), [1.8, 6.2], [2.2, 6.2], ...C99_ARC(1.0, 8.4, 1.2, 90, -90, 18), [-0.2, 3.3], [-0.3, 3.0]],
      C99_PEN(3.0, 4.6, 1.4)],
    walls: [[[2.2, 6.2], ...C99_ARC(1.0, 8.4, 1.2, 90, -90, 18), [-0.2, 6.6], [-0.2, 5.3], [-0.2, 4.3], [-0.2, 3.3], [-0.3, 3.0], [-0.3, 2.1], [-0.3, 1.2], [-0.3, 0], [0.3, 0], [0.3, 1.2], [0.3, 2.1], [0.3, 3.0], [0.2, 3.3], [0.2, 4.3], [0.2, 5.3], [0.48, 5.5], [0.48, 7.6], [0.2, 7.9], ...C99_ARC(1.0, 8.4, 0.8, -90, 90, 14), [1.8, 6.2]],
      C99_ARC(3.0, 4.6, 1.4, -20, 292, 26)],
    tiers: [{ poly: rect(-0.4, 3.0, 0.4, 3.7), h: 0.6 }, { poly: C99_PEN(3.0, 4.6, 1.5), h: 0 }],
    ramps: [{ x0: -0.4, z0: 1.2, x1: 0.4, z1: 3.0, axis: 'z', h0: 0, h1: 0.6 }, { x0: -0.3, z0: 3.7, x1: 0.3, z1: 5.2, axis: 'z', h0: 0.6, h1: 0 }],
    zones: [{ surf: 'fast', push: [0, 2.6], poly: rect(-0.3, 1.2, 0.3, 3.0) }, { surf: 'fast', poly: rect(-0.2, 3.7, 0.5, 6.2) }, { surf: 'fast', poly: rect(-0.2, 6.2, 2.2, 9.7) }],
    drains: [{ x: 3.0, z: 4.6, r: 1.4, depth: 0.4, flat: 0.12 }],
    kicks: [{ x: 2.0, z: 6.6, r: 0.14, up: 2.2, v: 3, dir: 180 }],
    tubes: [{ a: [0, 6.0], b: [0.28, 6.0], dir: 0, loop: 0.5, min: 2, keep: 0.95 }, { a: [0.28, 7.1], b: [0, 7.1], dir: 0, loop: 0.42, min: 1.8, keep: 0.95 }] },
  /* 6. the maze chase: four dodgems on patrol, a warp tunnel from side to side, and a power pad in each far
     corner; either one opens a door of the pen in the middle where the cup is kept */
  { par: 5, crazy: true, sol: [[30,0.8,0],[70,1,0.5],[8.5,0.47,0]], tee: [0, 0.45], cup: [0, 3.8], aim0: 40,
    shape: rect(-1.85, 0, 1.85, 7.3),
    inner: [[[-0.4, 1.75], [0.4, 1.75]], [[-1.15, 1.2], [-1.15, 2.4]], [[1.15, 1.2], [1.15, 2.4]],
      [[-0.32, 3.1], [-0.7, 3.1], [-0.7, 4.5], [-0.32, 4.5]], [[0.32, 3.1], [0.7, 3.1], [0.7, 4.5], [0.32, 4.5]],
      [[-1.85, 3.1], [-1.42, 3.1]], [[-1.85, 4.5], [-1.42, 4.5]], [[1.85, 3.1], [1.42, 3.1]], [[1.85, 4.5], [1.42, 4.5]],
      [[-0.4, 5.6], [0.4, 5.6]], [[-1.15, 5.2], [-1.15, 6.4], [-0.7, 6.4]], [[1.15, 5.2], [1.15, 6.4], [0.7, 6.4]]],
    movers: [{ kind: 'orbit', x: 0, z: 1.75, rx: 0.72, rz: 0.46, r: 0.13, w: 1.3, phase: 0, look: 'dodgem' }, { kind: 'orbit', x: 0, z: 5.6, rx: 0.72, rz: 0.46, r: 0.13, w: -1.3, phase: 1.6, look: 'dodgem' },
      { kind: 'slide', ax: 1.06, az: 2.95, bx: 1.06, bz: 4.65, r: 0.13, period: 4.2, phase: 0, look: 'dodgem' }, { kind: 'slide', ax: -1.06, az: 4.65, bx: -1.06, bz: 2.95, r: 0.13, period: 4.2, phase: 0, look: 'dodgem' }],
    tubes: [{ a: [1.6, 3.5], b: [-1.6, 4.1], dir: 90, keep: 0.8, add: 0.3, color: '#6fc0df' }, { a: [-1.6, 3.5], b: [1.6, 4.1], dir: 270, keep: 0.8, add: 0.3, color: '#ef7d6d' }],
    keys: [{ x: -1.5, z: 6.85, r: 0.14 }, { x: 1.5, z: 6.85, r: 0.14 }],
    doors: [{ line: [[-0.32, 3.1], [0.32, 3.1]], off: 0 }, { line: [[-0.32, 4.5], [0.32, 4.5]], off: 1 }] },
  /* 7. the plinko wall: roll the ball off the top and it clatters down through the pins into one of five
     pockets; the middle one pays best, the outside ones worst, and where you let go is all the say you get */
  { par: 3, sol: [[0,0.375,0],[-60.62,0.18,0]], tee: [0, 0.5], cup: [0, 8.5],
    floors: [rect(-1.2, 0, 1.2, 6.0), C99_PEN(0, 8.0, 1.5)],
    walls: [[[1.2, 5.2], [1.2, 4.2], [1.2, 3.2], [1.2, 2.2], [1.2, 1.3], [1.2, 0], [-1.2, 0], [-1.2, 1.3], [-1.2, 2.2], [-1.2, 3.2], [-1.2, 4.2], [-1.2, 5.2], [-1.2, 6.0], [1.2, 6.0], [1.2, 5.2]],
      ...[-0.72, -0.24, 0.24, 0.72].map(x => [[x, 5.2], [x, 6.0]]), ring(C99_PEN(0, 8.0, 1.5))],
    tiers: [{ poly: rect(-1.3, -0.1, 1.3, 1.3), h: 0.8 }],
    ramps: [{ x0: -1.3, z0: 1.3, x1: 1.3, z1: 5.1, axis: 'z', h0: 0.8, h1: 0 }],
    posts: [1.9, 2.5, 3.1, 3.7, 4.3, 4.9].flatMap((z, i) => (i % 2 ? [-0.72, -0.24, 0.24, 0.72] : [-0.96, -0.48, 0, 0.48, 0.96]).map(x => ({ x: x || (i % 4 ? 0.02 : -0.02), z, r: 0.045, look: 'pin' }))),
    tubes: [{ a: [0, 5.65], b: [0, 7.4], dir: 0, keep: 0, add: 0.8, color: '#ffd66e' },
      { a: [0.48, 5.65], b: [0.8, 7.2], dir: 0, keep: 0, add: 0.8, color: '#6fc0df' }, { a: [-0.48, 5.65], b: [-0.8, 7.2], dir: 0, keep: 0, add: 0.8, color: '#6fc0df' },
      { a: [0.96, 5.65], b: [0.35, 6.85], dir: 90, keep: 0, add: 0.6, color: '#ef7d6d' }, { a: [-0.96, 5.65], b: [-0.35, 6.85], dir: 270, keep: 0, add: 0.6, color: '#ef7d6d' }] },
  /* 8. the speedway: one lap, flat out. Hit the boost strips, thread the traffic, and the pit wall at the end
     of the lap turns you in to the winner's circle */
  { par: 3, crazy: true, sol: [[228,0.875,0],[109,0.845,0]], tee: [-0.05, 2.95], cup: [1.6, 4.9], aim0: 0,
    shape: [[-0.5, 2.5], ...C99_ARC(1.6, 5.3, 2.1, -90, 90, 20), ...C99_ARC(1.6, 2.3, 2.1, 90, 230, 16), [0.4, 2.5]],
    inner: [[...C99_ARC(1.6, 2.3, 1.2, 238, 90, 16), ...C99_ARC(1.6, 5.3, 1.2, 90, -90, 18), [0.4, 2.5]], [[1.0, 3.7], [2.2, 3.7]]],
    zones: [{ surf: 'fast', push: [0, 3.4], poly: rect(-0.5, 3.7, 0.4, 4.7) }, { surf: 'fast', push: [0, -3.4], poly: rect(2.8, 2.9, 3.7, 3.9) },
      ...[-67.5, -22.5, 22.5, 67.5].map(a => C99_CURVE(1.6, 5.3, a)), ...[112.5, 157.5].map(a => C99_CURVE(1.6, 2.3, a)),
      { surf: 'fast', push: [0.8, 2.8], poly: [...C99_ARC(1.6, 2.3, 2.1, 205, 230, 4), [0.4, 2.5], ...C99_ARC(1.6, 2.3, 1.2, 238, 205, 4)] }, C99_CURVE(1.6, 2.3, 202.5)],
    movers: [{ kind: 'orbit', x: 3.25, z: 4.6, rx: 0.13, rz: 0.4, r: 0.13, w: -1.6, phase: 0, look: 'dodgem' }] },
  /* 9. the last boss: fired across the gap into its engine room, where the core pulls at everything that rolls by. Knock
     out the three generators in the arms, watch the three shields down the trench drop one by one, then take the one long
     shot at the port */
  { par: 7, crazy: true, sol: [[48,0.875,0],[290,1,0],[153,0.875,0],[97,0.375,0],[121.5,0.675,0],[321.5,0.97,0]], tee: [0, 0.45], cup: [0, 11.2],
    floors: [[[-0.4, 0], [0.4, 0], [0.4, 0.85], [0.27, 1.1], [0.27, 1.75], [-0.27, 1.75], [-0.27, 1.1], [-0.4, 0.85]], C99_PEN(0, 4.1, 1.75, 36),
      C99_LANE(0, 4.1, 90, 1.6, 3.3, 0.5), C99_LANE(0, 4.1, -90, 1.6, 3.3, 0.5), C99_LANE(0, 4.1, 138, 1.6, 3.0, 0.42), [[-0.35, 5.7], [0.35, 5.7], [0.35, 10.3], [0.6, 10.6], [0.6, 11.8], [-0.6, 11.8], [-0.6, 10.6], [-0.35, 10.3]]],
    walls: [[[-0.27, 1.75], [-0.27, 1.1], [-0.4, 0.85], [-0.4, 0], [0.4, 0], [0.4, 0.85], [0.27, 1.1], [0.27, 1.75]],
      [[-0.35, 10.3], [-0.6, 10.6], [-0.6, 11.8], [0.6, 11.8], [0.6, 10.6], [0.35, 10.3], [0.35, 8.5], [0.35, 7.6], [0.35, 6.7], ...C99_ARC(0, 4.1, 1.75, 11.5, 73.4, 10), [3.3, 4.6], [3.3, 3.6],
        ...C99_ARC(0, 4.1, 1.75, 106.6, 124.1, 3), ...C99_LANE(0, 4.1, 138, 1.6, 3.0, 0.42).slice(1, 3).reverse(), ...C99_ARC(0, 4.1, 1.75, 151.9, 253.4, 16), [-3.3, 3.6], [-3.3, 4.6],
        ...C99_ARC(0, 4.1, 1.75, 286.6, 348.5, 10), [-0.35, 6.7], [-0.35, 7.6], [-0.35, 8.5], [-0.35, 10.3]]],
    wells: [{ x: 0, z: 4.62, r: 1.1, a: 0.6 }],
    posts: [{ x: 0, z: 4.62, r: 0.22, top: 0.4, look: 'core' }],
    kicks: [{ x: 0, z: 1.4, r: 0.2, up: 3.2, v: 2, dir: 0 }],
    keys: [{ x: 2.95, z: 4.1, r: 0.14 }, { x: -2.95, z: 4.1, r: 0.14 }, { x: 1.77, z: 2.13, r: 0.14 }],
    doors: [{ line: [[-0.35, 6.7], [0.35, 6.7]], off: 0 }, { line: [[-0.35, 7.6], [0.35, 7.6]], off: 1 }, { line: [[-0.35, 8.5], [0.35, 8.5]], off: 2 }],
    movers: [{ kind: 'spin', x: 2.3, z: 4.1, len: 0.34, blades: 2, w: 1.6, phase: 0, look: 'fan' }, { kind: 'slide', ax: -2.25, az: 3.84, bx: -2.25, bz: 4.36, r: 0.13, period: 2.2, phase: 0, look: 'mallet' },
      { kind: 'pop', x: 1.34, z: 2.61, r: 0.14, period: 2.8, phase: 0, look: 'popper' }] },
] });
