/* world 6, course 26: the caldera. The volcano's masterpiece: stacked basalt decks, switchback
   ramps up the crater wall, chained lava tubes from crater to crater, sliding basalt gates over
   the drops, and two lava-tube expresses that ride a good putt all the way in.
   Crater cups: a cone plus a narrower bowl at one spot leaves a flat floor for the cup. */
const V26_CRATER = (x, z, k = 1) => [{ x, z, r: 1.1 * k, h: 0.32 }, { x, z, r: 0.55 * k, h: -0.2 }];
const V26_LAVA = poly => ({ surf: 'water', poly });
const V26_MUD = poly => ({ surf: 'mud', poly });
const V26_COL = (x, z, r = 0.12) => ({ x, z, r, top: 0.3, look: 'basalt' });
/* points on a circle, from angle a0 to a1 in degrees (0 is +z, 90 is +x) */
const V26_ARC = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + dsin(a) * r, cz + dcos(a) * r]; });
/* a steam vent in the floor: it pushes the ball away, hardest half way out */
const V26_VENT = (x, z, r = 0.8, a = 1.2) => ({ x, z, r, a: -a });
/* lava over a whole lake but for the rocks standing in it: its outline runs out to each rock, round it and back */
const V26_HOLES = (lake, rocks) => { const area = p => p.reduce((s, q, i) => { const n = p[(i + 1) % p.length]; return s + q[0] * n[1] - n[0] * q[1]; }, 0); return [...lake, lake[0], ...rocks.flatMap(r => { const q = area(r) * area(lake) > 0 ? r.slice().reverse() : r; return [...q, q[0], lake[0]]; })]; };
registerWorld(26, { holes: [
  /* 1: the two lava domes: great swellings in the road with lava down both flanks. Dead over the top and the ball runs on; a shade off, and the dome rolls it down its side. One before the corner and one after, and lava past the corner */
  { par: 4, sol: [[4.5,0.825,0],[98,0.595,0]], tee: [0, 0.5], cup: [4.6, 7.9], aim0: 0, shape: [[-1.6, 0], [1.6, 0], [1.6, 6.4], [5.4, 6.4], [5.4, 8.8], [-1.6, 8.8]],
    bumps: [{ x: 0, z: 3.7, r: 1.4, h: 0.3 }, { x: 2.7, z: 7.6, r: 0.95, h: 0.2 }],
    zones: [V26_LAVA([[-1.6, 2.4], [-1.1, 2.7], [-0.8, 3.7], [-1.1, 4.7], [-1.6, 5.0]]), V26_LAVA([[1.6, 2.4], [1.1, 2.7], [0.8, 3.7], [1.1, 4.7], [1.6, 5.0]]), V26_LAVA([[-1.6, 8.2], [-1.2, 8.5], [0.7, 8.5], [1.0, 8.8], [-1.6, 8.8]]), V26_LAVA([[1.9, 6.4], [2.2, 6.75], [2.7, 6.9], [3.2, 6.75], [3.5, 6.4]]), V26_LAVA([[1.9, 8.8], [2.2, 8.45], [2.7, 8.3], [3.2, 8.45], [3.5, 8.8]])] },
  /* 2: up the ramp to the crater shelf; its tube drops you by the cup green below (3 stages) */
  { par: 3, sol: [[190.5,0.95,0],[-1.5,0.97,0]], tee: [0, 0.5], cup: [-1.9, 1.6], aim0: 0,
    shape: [[-0.7, 0], [0.7, 0], [0.7, 5.6], [-2.8, 5.6], [-2.8, 0.4], [-1.2, 0.4], [-1.2, 3.6], [-0.7, 3.6]],
    ramps: [{ x0: -0.7, z0: 1.8, x1: 0.7, z1: 3, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-0.8, 3, 0.8, 5.7), h: 0.3 }, { poly: rect(-1.25, 3.6, -0.7, 5.7), h: 0.3 }],
    bumps: [...V26_CRATER(0, 4.6, 0.65), ...V26_CRATER(-1.9, 1.6, 0.85)],
    tubes: [{ a: [0, 4.6], b: [-2.3, 4.6], dir: 180 }],
    zones: [V26_LAVA(rect(-2.8, 3.2, -2.05, 3.7)), V26_MUD(rect(-1.6, 3.2, -1.2, 3.6))] },
  /* 3: long green: the moving crust: two lanes of it either side of a rib of rock. The right one runs your way, fast, and straight at a pool of lava; the left one runs against you, and wants everything you have */
  { par: 3, sol: [[3,0.875,0],[-88.37,0.25,0]], tee: [0, 0.6], cup: [-1.0, 11.0], aim0: 20, shape: rect(-1.8, 0, 1.8, 11.8), inner: [[[0, 2.6], [0, 7.2]]],
    zones: [{ surf: 'fast', push: [0, 0.8], poly: rect(-1.8, 3.0, 0, 6.6) }, { surf: 'fast', push: [0, -1.0], poly: rect(0, 3.0, 1.8, 6.6) }, V26_LAVA([[-1.8, 8.7], [-0.2, 8.8], [0.25, 9.2], [0.25, 9.6], [-0.2, 10.0], [-1.8, 10.1]]), V26_LAVA(rect(-1.8, 11.55, 0.7, 11.8))], posts: [V26_COL(-0.45, 10.75)] },
  /* 4: two lava rivers, two bridges, a boulder on the second (3 stages) */
  { par: 3, sol: [[42,0.625,0],[298.5,0.93,0]], tee: [0, 0.5], cup: [0.6, 7.8], shape: rect(-1.5, 0, 1.5, 8.8),
    bumps: [{ x: -0.3, z: 4.2, r: 0.5, h: 0.26 }, ...V26_CRATER(0.6, 7.8, 0.85)],
    movers: [{ kind: 'pop', x: -0.7, z: 6, r: 0.18, period: 3, phase: 0, look: 'geyser' }],
    zones: [V26_LAVA(rect(-1.5, 2.6, 0.35, 3.1)), V26_LAVA(rect(-0.35, 5.2, 1.5, 5.7)), V26_MUD(rect(0.9, 3.1, 1.5, 3.5)), V26_LAVA(rect(-1.5, 8.5, 0, 8.8))] },
  /* 5: the double vortex: down the chute, off the banked corner and into the lava tube, spat at a fixed
     pace round vortex one into a second tube, then spat into the last vortex and round and round into
     the cup (auto, 5 stages) */
  { par: 4, auto: true, sol: [[0,0.75,0]], tee: [0, 0.5], cup: [5.4, 2.6], aim0: 0,
    shape: [[-0.4, 0], [7, 0], [7, 5.4], [1.6, 5.4], [1.2, 5.6], [0.4, 5.6], [-0.4, 4.8]],
    inner: [[[0.4, 0], [0.4, 3.6], [1.2, 5.0], [2.1, 5.0], [2.1, 5.4]], [[3.7, 0], [3.7, 5.4]]],
    tiers: [{ poly: rect(-0.5, -0.1, 0.4, 1.6), h: 0.3 }],
    ramps: [{ x0: -0.4, z0: 1.6, x1: 0.4, z1: 3.2, axis: 'z', h0: 0.3, h1: 0 }],
    drains: [{ x: 2.3, z: 2, r: 1.4, depth: 0.3, flat: 0.11 }, { x: 5.4, z: 2.6, r: 1.5, depth: 0.38 }],
    tubes: [{ a: [1.8, 5.2], b: [1.4, 0.5], dir: 0, keep: 0, add: 1.1 }, { a: [2.3, 2], b: [6.4, 0.6], dir: 0, keep: 0, add: 1.2 }],
    zones: [{ surf: 'fast', poly: rect(-0.4, 1.6, 0.4, 3.2) }] },
  /* 6: the rim road: ride the big wall all the way round the crater, or dare the bare basalt beam straight across the lava to the flag (crazy) */
  { par: 3, crazy: true, sol: [[180,0.55,0],[58.5,0.22,0]], tee: [0.35, 0.5], cup: [1.4, 3.4], aim0: 0,
    shape: [[-2.1, 0], [1.2, 0], ...V26_ARC(0, 4.6, 2.1, 145, -90, 24)],
    zones: [V26_LAVA(rect(-1.3, 1.0, 0.2, 2.6)), V26_LAVA(rect(0.47, 1.0, 1.6, 2.6)), V26_LAVA(rect(-1.3, 2.6, -0.1, 4.6)), V26_LAVA(V26_ARC(0, 4.6, 1.4, 0, 360, 30))] },
  /* 7: the rim walk: a bare basalt mesa over the lava, no rails; bank off the one board round the corner and past the column and stop it on the pad */
  { par: 2, sol: [[354,0.75,0]], tee: [0.2, 0.5], cup: [2.55, 3.2], aim0: 355, shape: rect(-1.6, -0.6, 4, 5.6),
    tiers: [{ poly: rect(-0.6, -0.65, 0.6, 4.6), h: 0.3 }, { poly: rect(0.6, 2.8, 3, 4.6), h: 0.3 }],
    inner: [[[-0.6, 3.6], [0.1, 4.09]]],
    zones: [V26_LAVA(rect(-1.6, -0.6, -0.6, 5.6)), V26_LAVA(rect(-0.6, 4.6, 4, 5.6)), V26_LAVA(rect(0.6, -0.6, 4, 2.8)), V26_LAVA(rect(3, 2.8, 4, 4.6))], posts: [V26_COL(1.3, 3.62, 0.15)] },
  /* 8: lava falls: four decks stepping down through offset gaps, a gate on the first (crazy, 4 stages) */
  { par: 4, crazy: true, sol: [[138,0.875,0],[47.5,0.825,0]], tee: [0, 0.5], cup: [-0.6, 10.4], shape: rect(-1.2, 0, 1.2, 11.2),
    inner: [[[-1.2, 2.8], [-0.35, 2.8]], [[0.35, 2.8], [1.2, 2.8]], [[-1.2, 5.6], [0.3, 5.6]], [[-0.3, 8.4], [1.2, 8.4]]],
    tiers: [{ poly: rect(-1.4, -0.2, 1.4, 2.8), h: 0.42 }, { poly: rect(-1.4, 2.8, 1.4, 5.6), h: 0.28 }, { poly: rect(-1.4, 5.6, 1.4, 8.4), h: 0.14 }],
    movers: [{ kind: 'swing', x: 0, z: 2.4, len: 0.6, ang: 180, amp: 65, period: 3, phase: 0, look: 'dragontail' }],
    posts: [V26_COL(-0.2, 9.8), V26_COL(-1.0, 9.8)],
    zones: [V26_LAVA(rect(0.4, 4, 1.2, 4.6)), V26_LAVA(rect(-1.2, 5.2, 0.05, 5.6)), V26_LAVA(rect(-1.2, 6.8, -0.4, 7.4)), V26_LAVA(rect(0, 8.0, 1.2, 8.4)), V26_LAVA(rect(0.2, 10.8, 1.2, 11.2)), V26_MUD(rect(-1.2, 3.8, -0.6, 4.4))] },
  /* 9: the cinder steps: a stepped pyramid with a ramp on the east face and another on the west, so it is up, along the north side, up again, and back over the top to the flag; and no rail on any of it */
  { par: 5, sol: [[354,1,0],[310,1,0],[240,0.77,0]], tee: [2.3, 0.6], cup: [0.3, 3.5], aim0: 0, shape: [[-3, 0], [3, 0], [3, 3.2], [3, 4.4], [3, 7.3], [-3, 7.3], [-3, 4.6], [-3, 3.2], [-3, 2.0]],
    tiers: [{ poly: rect(-3.1, 5.4, 3.1, 7.4), h: 0.13 }, { poly: rect(1.5, 4.4, 3.1, 5.4), h: 0.13 }, { poly: rect(-3.1, 4.6, -1.3, 5.4), h: 0.13 }, { poly: rect(-1.3, 2.4, 1.5, 5.4), h: 0.26 }, { poly: rect(-3.1, 2.0, -1.3, 3.2), h: 0.26 }],
    ramps: [{ x0: 1.5, z0: 3.2, x1: 3, z1: 4.4, axis: 'z', h0: 0, h1: 0.13 }, { x0: -3, z0: 3.2, x1: -1.3, z1: 4.6, axis: 'z', h0: 0.26, h1: 0.13 }], inner: [[[-3, 2.0], [-1.3, 2.0]], [[-1.3, 5.4], [0.2, 5.4]]],
    zones: [V26_LAVA([[-3, 0], [1.0, 0], [0.7, 1.2], [0.9, 2.4], [-1.3, 2.4], [-1.3, 2.0], [-3, 2.0]])], posts: [V26_COL(0.6, 6.3), V26_COL(-2.1, 5.75)] },
  /* 10: the leap: off the kicker over the lava into the sunken pit, where the steep back bank gives an overhit ball back; or walk it round the ash causeway (3 stages) */
  { par: 2, sol: [[7.5,0.99,0]], tee: [0, 0.5], cup: [1.75, 5.7], aim0: 0,
    shape: [[-1.3, 0], [2.2, 0], [2.2, 4.3], [2.2, 6.0], [2.2, 7.4], [-1.3, 7.4], [-1.3, 6.0], [-1.3, 4.3]],
    inner: [[[1.4, 1.2], [1.4, 4.3]]],
    ramps: [{ x0: -0.6, z0: 2.4, x1: 0.6, z1: 3.3, axis: 'z', h0: 0, h1: 0.27 }, { x0: -1.3, z0: 6.0, x1: 2.2, z1: 7.4, axis: 'z', h0: -0.08, h1: 0.34 }],
    tiers: [{ poly: rect(-1.4, 4.3, 2.3, 7.5), h: -0.08 }],
    zones: [V26_LAVA(rect(-1.3, 3.3, 1.4, 4.3)), V26_LAVA(rect(-1.3, 2.4, -0.6, 3.3)), V26_MUD(rect(1.45, 2.4, 2.2, 3.0))], posts: [V26_COL(1.35, 5.4)] },
  /* 11: the relay: the near gun drops you in the ash with a walk to the second gun; the far one, behind the columns, fires you straight down the barrel of the second, and that one fires you at the flag */
  { par: 4, sol: [[229.5,0.925,0],[108.5,0.825,0],[319,0.97,0]], tee: [0.8, 0.5], cup: [0.7, 10.6], aim0: 0, shape: rect(-1.4, 0, 1.4, 11.4),
    kicks: [{ x: 0.8, z: 2.35, r: 0.2, up: 4.6, v: 2.2, dir: 0 }, { x: -0.8, z: 2.35, r: 0.15, up: 4.6, v: 2.2, dir: 0 }, { x: -0.8, z: 6.0, r: 0.15, up: 4.6, v: 2.2, dir: 0 }], inner: [[[-0.2, 11.4], [-0.2, 9.4]]],
    zones: [V26_LAVA(rect(-1.4, 2.8, 1.4, 4.0)), { surf: 'sand', poly: rect(0.2, 4.4, 1.4, 5.9) }, V26_LAVA(rect(-1.4, 6.5, 1.4, 7.7)), V26_LAVA(rect(1.0, 8.6, 1.4, 9.9))], posts: [V26_COL(-0.4, 1.95), V26_COL(-0.6, 1.3), V26_COL(-0.4, 5.6), V26_COL(0.5, 9.9)] },
  /* 12: the lava cannon: putt down the funnel into the breech and it fires you over the lava lake into the ash;
         your pace sets the range (crazy, 4 stages) */
  { par: 2, crazy: true, sol: [[-0.56,0.6,0],[127.43,0.21,0]], tee: [0, 0.5], cup: [0.35, 8.7], aim0: 0, shape: rect(-1.2, 0, 1.2, 10.6),
    inner: [[[-1.2, 1.4], [-0.3, 2.9]], [[1.2, 1.4], [0.3, 2.9]], [[-1.2, 2.9], [1.2, 2.9]]],
    ramps: [{ x0: -1.2, z0: 3.7, x1: 1.2, z1: 4.7, axis: 'z', h0: 0, h1: 0.3 }],
    tubes: [{ a: [0, 2.68], b: [0, 3.3], dir: 0, keep: 0.39, add: 4 }],
    zones: [V26_LAVA(rect(-1.2, 4.7, 1.2, 5.9)), V26_MUD(rect(-1.2, 5.9, 1.2, 8.4)), V26_MUD(rect(-1.2, 9, 1.2, 10.6)), V26_MUD(rect(-1.2, 8.4, -0.3, 9)), V26_MUD(rect(0.65, 8.4, 1.2, 9))] },
  /* 13: the fire hoop: enough pace to go right round the hoop is enough to clear the crack behind it, and that is the short way; anything less goes round by the vent, with lava at both its elbows */
  { par: 4, sol: [[6,1,0],[281.5,0.97,0]], tee: [0, 0.5], cup: [-1.0, 8.7], aim0: 335, shape: rect(-1.8, 0, 1.8, 9.9),
    tubes: [{ a: [-1.35, 3.9], b: [-1.12, 3.9], dir: 0, loop: 0.42, min: 2.6, keep: 0.88 }], tiers: [{ poly: rect(-1.9, 2.8, -0.72, 5.0), h: 0 }],
    inner: [[[-1.8, 2.8], [-1.6, 3.2], [-1.6, 6.2]], [[-0.4, 2.4], [-0.85, 3.2], [-0.85, 6.2], [0.4, 6.2], [0.4, 8.0]]],
    wells: [V26_VENT(0.5, 4.2, 0.85, 2.45)], posts: [{ x: -1.05, z: 3.42, r: 0.07, top: 0.3, look: 'basalt' }, V26_COL(-1.15, 7.3), V26_COL(-0.2, 8.68), V26_COL(0.92, 6.7)],
    zones: [V26_LAVA(rect(-1.6, 4.9, -0.85, 5.06)), V26_LAVA([[1.8, 3.2], [1.4, 3.4], [1.12, 4.2], [1.12, 5.0], [1.35, 5.5], [1.8, 5.8]]), V26_LAVA([[-0.8, 4.0], [-0.3, 4.3], [-0.15, 4.9], [-0.3, 5.5], [-0.8, 5.8]]), V26_LAVA([[1.8, 8.9], [1.3, 9.0], [1.1, 9.5], [-1.8, 9.5], [-1.8, 9.9], [1.8, 9.9]])] },
  /* 14: the lava rollers: three basalt swells with lava in half of each trough; lay up swell by swell or thread one long diagonal (3 stages) */
  { par: 4, sol: [[174,0.875,0],[48.5,0.625,0]], tee: [-0.6, 0.5], cup: [-0.5, 8.3], aim0: 9, shape: rect(-1.2, 0, 1.2, 9.4),
    ramps: [{ x0: -1.2, z0: 1.6, x1: 1.2, z1: 2.2, axis: 'z', h0: 0, h1: 0.12 }, { x0: -1.2, z0: 2.2, x1: 1.2, z1: 2.8, axis: 'z', h0: 0.12, h1: 0 },
      { x0: -1.2, z0: 3.7, x1: 1.2, z1: 4.3, axis: 'z', h0: 0, h1: 0.18 }, { x0: -1.2, z0: 4.3, x1: 1.2, z1: 4.9, axis: 'z', h0: 0.18, h1: 0 },
      { x0: -1.2, z0: 5.8, x1: 1.2, z1: 6.4, axis: 'z', h0: 0, h1: 0.1 }, { x0: -1.2, z0: 6.4, x1: 1.2, z1: 7, axis: 'z', h0: 0.1, h1: 0 }],
    zones: [V26_LAVA(rect(0.1, 2.85, 1.2, 3.65)), V26_LAVA(rect(-1.2, 4.95, -0.08, 5.75)), V26_LAVA(rect(0.1, 7.05, 1.2, 7.85))] },
  /* 15: the chimney: two steam lifts, one above the other. Up the first to the ledge, over to the second and up to the roof, then off the roof into the crater far below */
  { par: 5, crazy: true, sol: [[225,0.875,0],[211.5,1,0],[59,0.885,0]], tee: [-0.6, 0.5], cup: [-0.4, 10.2], aim0: 30, shape: [[-1.4, 0], [1.4, 0], [1.4, 3.1], [1.4, 5.9], [1.4, 6.1], [1.4, 8.6], [1.4, 11.6], [-1.4, 11.6], [-1.4, 8.6], [-1.4, 6.1], [-1.4, 5.9], [-1.4, 3.1]],
    kicks: [{ x: 1.0, z: 2.55, r: 0.2, up: 4.1, v: 1.05, dir: 0 }, { x: -0.95, z: 5.55, r: 0.2, up: 4.1, v: 1.05, dir: 0 }], tiers: [{ poly: rect(-1.5, 3.0, 1.5, 6.0), h: 0.44 }, { poly: rect(-1.5, 6.0, 1.5, 8.6), h: 0.88 }, { poly: rect(-1.5, 8.6, 1.5, 11.7), h: 0.44 }],
    inner: [[[-1.4, 3.0], [0.6, 3.0]], [[-0.5, 6.0], [1.4, 6.0]], [[-1.4, 8.6], [0.3, 8.6]], [[0.95, 8.6], [1.4, 8.6]]], bumps: V26_CRATER(-0.4, 10.2, 0.8),
    movers: [{ kind: 'slide', ax: -0.25, az: 7.5, bx: 1.05, bz: 7.5, r: 0.16, period: 2.8, phase: 0, rest: 0.3, look: 'lavaball' }],
    zones: [V26_LAVA([[1.4, 5.2], [0.2, 5.1], [-0.2, 5.5], [-0.2, 5.95], [1.4, 5.95]]), V26_LAVA(rect(0.7, 10.6, 1.4, 11.6))], posts: [V26_COL(0.35, 2.1), V26_COL(-0.35, 4.5)] },
  /* 16: the two valves: a vent blows down each doorway and turns back anything but the straightest, hardest putt. Shut its valve and you can stroll through; the first is in the corner, the second behind the basalt gate */
  { par: 5, crazy: true, sol: [[-14.56,0.6,0],[120,0.925,0],[-1.5,0.345,0]], tee: [0.9, 0.6], cup: [-0.9, 9.4], aim0: 315, shape: rect(-1.8, 0, 1.8, 10.4),
    inner: [[[-1.8, 3.2], [-0.36, 3.2]], [[0.36, 3.2], [1.8, 3.2]], [[-1.8, 6.8], [-0.36, 6.8]], [[0.36, 6.8], [1.8, 6.8]]],
    wells: [{ ...V26_VENT(0, 4.05, 0.92, 2.5), off: 0 }, { ...V26_VENT(0, 7.65, 0.92, 2.5), off: 1 }], keys: [{ x: -1.4, z: 2.5, r: 0.14 }, { x: 1.4, z: 6.3, r: 0.14 }],
    movers: [{ kind: 'gate', ax: 0.9, az: 5.35, bx: 1.38, bz: 5.35, len: 0.26, ang: 90, period: 3.2, phase: 0, rest: 0.35, look: 'basalt' }],
    zones: [V26_LAVA(rect(-1.8, 3.25, -1.1, 4.6)), V26_LAVA(rect(1.1, 3.25, 1.8, 4.6)), V26_LAVA(rect(-1.8, 6.85, -1.1, 8.2)), V26_LAVA(rect(1.1, 6.85, 1.8, 8.2)), V26_LAVA(rect(-1.8, 10.08, 1.8, 10.4))], posts: [V26_COL(-0.5, 1.6), V26_COL(-0.4, 9.0)] },
  /* 17: long green: the hourglasses: 13 m of leaning ash pinched to a ball's nerve three times over, left, right and left, by lava from both sides. Waist to waist, or two in one if you can see the line */
  { par: 4, sol: [[307.5,1,0],[340,0.825,0],[88.5,0.375,0]], tee: [0.4, 0.5], cup: [0.8, 12.5], aim0: 350, shape: rect(-2.1, 0, 2.1, 13.6),
    tiers: [{ poly: rect(-2.2, -0.1, 2.2, 13.7), h: 0.12, sx: 0.018 }], bumps: [{ x: 0.6, z: 5.8, r: 1.1, h: 0.08 }, { x: -0.6, z: 9.0, r: 1.1, h: -0.06 }],
    zones: [[3.8, -0.9], [7.4, 0.8], [10.6, -0.7]].flatMap(([z, x]) => [V26_LAVA([[-2.1, z - 0.8], [x - 0.82, z - 0.4], [x - 0.48, z], [x - 0.82, z + 0.4], [-2.1, z + 0.8]]), V26_LAVA([[2.1, z - 0.8], [x + 0.82, z - 0.4], [x + 0.48, z], [x + 0.82, z + 0.4], [2.1, z + 0.8]])]) },
  /* 18: the caldera: two guns on the brink. The right one fires you to the west ledge, where the gong brings a bridge of basalt up out of the lava; the left one to the east ledge, past the vent, and out along a bare rib. Either way to the
     rock in the middle, where the salamander runs, and up the last ramp to the crater (4 stages) */
  { par: 5, crazy: true, sol: [[30,0.25,0],[350,0.8,0],[271.5,0.3,0],[-3,0.92,0]], tee: [0, 0.6], cup: [0, 10.4], aim0: 330,
    floors: [[[-4.2, 0], [-2.6, 0], [-2.6, 5.4], [-1.2, 5.4], [-1.2, 6.2], [-2.6, 6.2], [-2.6, 5.4], [-2.6, 0], [4.2, 0], [4.2, 12], [-4.2, 12]]],
    walls: [ring(rect(-4.2, 0, 4.2, 12)), [[-0.7, 8.64], [-1.72, 8.64], [-1.72, 11.62], [1.72, 11.62], [1.72, 8.64], [0.7, 8.64]], [[-2.72, 3.6], [-2.72, 5.4]], [[-2.72, 6.2], [-2.72, 6.48], [-4.2, 6.48]], [[2.72, 3.6], [2.72, 5.55]], [[2.72, 6.37], [2.72, 6.48], [4.2, 6.48]]],
    tiers: [{ poly: rect(-4.3, -0.1, 4.3, 12.1), h: 0 }, { poly: rect(-1.2, -0.1, 1.2, 2.2), h: 0.3 }, { poly: rect(-4.3, 2.4, -2.6, 6.6), h: 0.3 }, { poly: rect(2.6, 2.4, 4.3, 6.6), h: 0.3 }, { poly: rect(1.1, 5.6, 2.7, 6.32), h: 0.3 }, { poly: rect(-1.2, 4.9, 1.2, 7.4), h: 0.3 }, { poly: rect(-1.8, 8.6, 1.8, 11.7), h: 0.5 }, { poly: rect(-2.61, 5.41, -1.19, 6.19), h: 0.3 }],
    ramps: [{ x0: -0.7, z0: 7.4, x1: 0.7, z1: 8.6, axis: 'z', h0: 0.3, h1: 0.5 }],
    kicks: [{ x: -0.75, z: 1.65, r: 0.24, up: 4.8, v: 2.6, dir: 300 }, { x: 0.75, z: 1.65, r: 0.24, up: 4.8, v: 2.6, dir: 60 }],
    keys: [{ x: -3.7, z: 6.1, r: 0.15 }], bridges: [{ poly: rect(-2.61, 5.41, -1.19, 6.19), on: 0 }], doors: [{ line: [[-2.72, 5.4], [-2.72, 6.2]], off: 0 }],
    movers: [{ kind: 'orbit', x: 0, z: 6.2, rx: 0.6, r: 0.15, w: 1.1, phase: 0, look: 'salamander' }], bumps: V26_CRATER(0, 10.4, 1.05), wells: [V26_VENT(3.6, 5.0, 0.5, 0.9)],
    zones: [V26_MUD(rect(-4.2, 2.4, -2.6, 3.5)), V26_MUD(rect(2.6, 2.4, 4.2, 3.5)), V26_LAVA(V26_HOLES(rect(-4.2, 0, 4.2, 12), [rect(-1.2, 0, 1.2, 2.2), rect(-4.2, 2.4, -2.6, 6.6), rect(2.6, 2.4, 4.2, 6.6), rect(1.2, 5.6, 2.6, 6.32), rect(-1.2, 4.9, 1.2, 7.4), rect(-0.7, 7.4, 0.7, 8.6), rect(-1.8, 8.6, 1.8, 11.7), rect(-2.6, 5.4, -1.2, 6.2)]))] },
] });
