/* world 10, sky kingdom (the finale): floating islands at different heights joined by ramps,
   rainbow bridges and jumps (falling off is out of bounds), wind fans, cloud-ice, windmills,
   gates, teleport tubes, crater cups on hilltops and tilted greens. */
/* a tier poly padded past its island's edge, so walls on that edge stand on the island's height both sides */
const C10_PAD = (x0, z0, x1, z1) => rect(x0 - 0.1, z0 - 0.1, x1 + 0.1, z1 + 0.1);
/* a round pen of n wall corners (a sky whirlwind's rim), and an arc of points from heading a0 to a1 (degrees, 0 is +z) */
const C10_PEN = (cx, cz, r, n = 24) => Array.from({ length: n }, (_, i) => [+(cx + r * dsin(i * 2 * Math.PI / n)).toFixed(3), +(cz + r * dcos(i * 2 * Math.PI / n)).toFixed(3)]);
const C10_ARC = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [+(cx + r * dsin(a)).toFixed(3), +(cz + r * dcos(a)).toFixed(3)]; });
registerWorld(10, { holes: [
  /* 1. sky steps: a narrow ramp bridge up to the cup island; overcook it and you fly off the back */
  { par: 2, sol: [[2,0.76,0]], tee: [0, 0.6], cup: [0.55, 5.4],
    floors: [rect(-0.8, 0, 0.8, 2.4), rect(-0.3, 2.4, 0.3, 3.6), rect(-1.2, 3.6, 1.2, 6.4)],
    walls: [[[-0.3, 2.4], [-0.8, 2.4], [-0.8, 0], [0.8, 0], [0.8, 2.4], [0.3, 2.4]]],
    ramps: [{ x0: -0.3, z0: 2.4, x1: 0.3, z1: 3.6, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-1.2, 3.6, 1.2, 6.4), h: 0.3 }],
    bumps: [{ x: 0.55, z: 5.4, r: 0.4, h: -0.05 }, { x: 0.1, z: 4.6, r: 0.4, h: 0.1 }] },
  /* 2. rainbow fan: a narrow fast bridge with a crosswind fan; aim into the wind */
  { par: 3, sol: [[10,0.72,0],[48,0.64,0]], tee: [0, 0.6], cup: [-0.4, 6.6],
    floors: [rect(-0.7, 0, 0.7, 1.6), rect(-0.25, 1.6, 0.25, 5.2), rect(-1, 5.2, 1, 7.4)],
    walls: [[[-0.25, 1.6], [-0.7, 1.6], [-0.7, 0], [0.7, 0], [0.7, 1.6], [0.25, 1.6]], [[1, 6.2], [1, 7.4], [-1, 7.4], [-1, 6.6]]],
    zones: [{ surf: 'fast', push: [1.4, 0], poly: rect(-0.25, 2.6, 0.25, 4.2) }, { surf: 'fast', poly: rect(-0.25, 1.6, 0.25, 2.6) }, { surf: 'fast', poly: rect(-0.25, 4.2, 0.25, 5.2) }] },
  /* 3. sky jump: a kicker off the high tee island over the gap, or the long rainbow round the side */
  { par: 2, sol: [[10.25,0.92,0]], tee: [0, 0.6], cup: [-0.45, 6.75], inner: [[[-0.9, 5.7], [0.15, 5.7]]],
    floors: [rect(-0.7, 0, 0.7, 2.6), rect(-0.9, 3.6, 0.9, 7.4), [[0.7, 0.9], [1.6, 0.9], [1.6, 5], [0.9, 5], [0.9, 4.4], [1.1, 4.4], [1.1, 1.5], [0.7, 1.5]]],
    walls: [[[-0.7, 2.6], [-0.7, 0], [0.7, 0], [0.7, 0.9], [1.6, 0.9], [1.6, 5], [0.9, 5]], [[0.7, 1.5], [0.7, 2.6]], [[-0.9, 3.6], [-0.9, 7.4], [0.9, 7.4], [0.9, 5]]],
    tiers: [{ poly: rect(-0.7, 0, 0.7, 2.6), h: 0.3 }, { poly: [[0.7, 0.9], [1.6, 0.9], [1.6, 5], [1.1, 5], [1.1, 1.5], [0.7, 1.5]], h: 0.3 }],
    ramps: [{ x0: -0.7, z0: 2.1, x1: 0.7, z1: 2.6, axis: 'z', h0: 0.3, h1: 0.42 }, { x0: 1.1, z0: 3.4, x1: 1.6, z1: 5, axis: 'z', h0: 0.3, h1: 0 }],
    zones: [{ surf: 'fast', poly: [[1.1, 1.5], [1.6, 1.5], [1.6, 3.4], [1.1, 3.4]] }],
    bumps: [{ x: -0.45, z: 6.75, r: 0.6, h: 0.16 }, { x: -0.45, z: 6.75, r: 0.26, h: -0.07 }] },
  /* 4. cloud meadow (long green): a 12 m sky green with a false front, a swale on the left and a
     ridge on the right; lag it up the slope and read the drift toward the cup on the back shelf */
  { par: 3, sol: [[6,0.96,0]], tee: [0, 0.6], cup: [-0.9, 10.6], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [1.6, 1.5], [2.4, 4], [2.6, 7], [2.2, 10], [1.4, 12.4], [-0.6, 12.8], [-2, 11.2], [-2.4, 8], [-2.2, 4.5], [-1.6, 1.5]],
    tiers: [{ poly: rect(-3, -1, 3, 14), h: 0, sx: 0.012, sz: 0.03 }, { poly: rect(-3, 5.5, 3, 14), h: 0.143, sx: 0.012, sz: 0.004 }],
    bumps: [{ x: 1.2, z: 8, r: 1.6, h: 0.12 }, { x: -1, z: 3.5, r: 1.5, h: -0.08 }, { x: 1.4, z: 2.5, r: 1.2, h: 0.08 }] },
  /* 5. windmill tunnel: time the cloud windmill and run the tunnel through the mill house straight at
     the cup, or take a side lane round the mill and putt back across the green */
  { par: 2, sol: [[0,0.6,0]], tee: [0, 0.6], cup: [0, 7.3], aim0: 0,
    shape: [[-0.9, 0], [0.9, 0], [0.9, 1.7], [1.7, 2.5], [1.7, 7.4], [0.9, 8.4], [-0.9, 8.4], [-1.7, 7.4], [-1.7, 2.5], [-0.9, 1.7]],
    inner: [ring(rect(-1.0, 3.7, -0.2, 5.1)), ring(rect(0.2, 3.7, 1.0, 5.1))],
    tiers: [{ poly: rect(-1.0, 3.7, -0.2, 5.1), h: 0.3 }, { poly: rect(0.2, 3.7, 1.0, 5.1), h: 0.3 }],
    zones: [{ surf: 'fast', poly: rect(-0.2, 3.7, 0.2, 5.1) }],
    bumps: [{ x: 0, z: 6.2, r: 0.45, h: 0.08 }],
    movers: [{ kind: 'spin', x: 0.45, z: 2.85, len: 0.5, blades: 1, w: 3.6, phase: 0.4, look: 'sails' }] },
  /* 6. high road, low road: hold the two bare rainbow ridges to the green (one brave diagonal threads
     both), or tumble into a sunken garden and climb its ramp back up; one garden hides a sand trap */
  { crazy: true, par: 3, sol: [[2,0.76,0],[58,0.76,0]], tee: [0, 0.6], cup: [-0.7, 9.7], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 1.4], [1.6, 2.0], [1.6, 10.6], [-1.6, 10.6], [-1.6, 2.0], [-0.8, 1.4]],
    tiers: [{ poly: rect(-0.9, -0.1, 0.9, 1.8), h: 0.35 }, { poly: rect(-0.2, 1.8, 0.2, 4.6), h: 0.35 }, { poly: rect(-1.7, 4.6, 1.7, 5.8), h: 0.35 },
      { poly: rect(0.1, 5.8, 0.5, 8.4), h: 0.35 }, { poly: rect(-1.7, 8.4, 1.7, 10.7), h: 0.35 }],
    ramps: [{ x0: 0.9, z0: 3.4, x1: 1.7, z1: 4.6, axis: 'z', h0: 0, h1: 0.35 }, { x0: -1.7, z0: 3.4, x1: -0.9, z1: 4.6, axis: 'z', h0: 0, h1: 0.35 },
      { x0: 0.9, z0: 7.2, x1: 1.7, z1: 8.4, axis: 'z', h0: 0, h1: 0.35 }, { x0: -1.7, z0: 7.2, x1: -0.9, z1: 8.4, axis: 'z', h0: 0, h1: 0.35 }],
    zones: [{ surf: 'fast', poly: rect(-0.2, 1.8, 0.2, 4.6) }, { surf: 'fast', poly: rect(0.1, 5.8, 0.5, 8.4) }, { surf: 'sand', poly: rect(-0.8, 6.2, -0.1, 7.3) }] },
  /* 7. gale steps: two ramp bridges up two islands while a fan blows across the middle one */
  { par: 3, sol: [[178,0.8,0],[20.5,0.98,0]], tee: [-0.2, 0.6], cup: [0.6, 7.6],
    floors: [rect(-0.8, 0, 0.8, 2), rect(-0.6, 2, 0, 3), rect(-1.4, 3, 1.4, 5), rect(0.6, 5, 1.2, 6), rect(-1, 6, 1.4, 8.4)],
    walls: [[[-0.6, 2], [-0.8, 2], [-0.8, 0], [0.8, 0], [0.8, 2], [0, 2]], [[-1, 6.6], [-1, 8.4], [1.4, 8.4], [1.4, 6.8]]],
    ramps: [{ x0: -0.6, z0: 2, x1: 0, z1: 3, axis: 'z', h0: 0, h1: 0.25 }, { x0: 0.6, z0: 5, x1: 1.2, z1: 6, axis: 'z', h0: 0.25, h1: 0.5 }],
    tiers: [{ poly: C10_PAD(-1.4, 3, 1.4, 5), h: 0.25 }, { poly: C10_PAD(-1, 6, 1.4, 8.4), h: 0.5 }],
    zones: [{ push: [-1.5, 0], poly: rect(-1.4, 3.4, 1.4, 4.7) }],
    bumps: [{ x: -0.2, z: 7.1, r: 0.45, h: 0.12 }] },
  /* 8. rainbow terrace (long green): a 9 m kidney green in two tiers joined by a broad bank; the
     whole green leans right, a swale waits at the front and a low hump guards the top tier */
  { par: 2, sol: [[0,1,0]], tee: [0, 0.6], cup: [0.8, 8.4],
    shape: [[-1, 0], [1, 0], [1.8, 2], [2, 5], [2.2, 8], [1.5, 9.6], [0, 9.9], [-1.6, 9.2], [-2, 6.5], [-1.4, 4.5], [-1.8, 2]],
    tiers: [{ poly: rect(-3, -1, 3, 4), h: 0, sx: -0.015 }, { poly: rect(-3, 4, 3, 5.5), h: -0.32, sx: -0.015, sz: 0.08 }, { poly: rect(-3, 5.5, 3, 11), h: 0.175, sx: -0.015, sz: -0.01 }],
    bumps: [{ x: 1.1, z: 2.2, r: 1.1, h: -0.07 }, { x: -0.9, z: 7.6, r: 1.3, h: 0.1 }] },
  /* 9. double horseshoe: ride the back board round the first rainbow bend, race down the hill
     into the second and climb out to the cup on its crown */
  { crazy: true, par: 2, sol: [[352,0.92,0],[0,0.44,0]], tee: [0, 0.6], cup: [3.6, 4.7], aim0: 354,
    shape: [[0.5, 0], [-0.5, 0], ...C10_ARC(0.9, 4.4, 1.4, 270, 450, 12), ...C10_ARC(2.7, 1.6, 0.4, 270, 90, 6), [3.1, 5.6], [4.1, 5.6],
      ...C10_ARC(2.7, 1.6, 1.4, 90, 270, 12), ...C10_ARC(0.9, 4.4, 0.4, 450, 270, 6)],
    tiers: [{ poly: rect(1.2, 0.1, 4.2, 1.6), h: -0.35 }, { poly: rect(3.0, 1.6, 4.2, 5.7), h: -0.35 }],
    ramps: [{ x0: 1.2, z0: 1.6, x1: 2.4, z1: 4.4, axis: 'z', h0: -0.35, h1: 0 }],
    zones: [{ surf: 'fast', poly: [...C10_ARC(0.9, 4.4, 1.4, 270, 450, 12), ...C10_ARC(0.9, 4.4, 0.4, 450, 270, 6)] },
      { surf: 'fast', poly: [...C10_ARC(2.7, 1.6, 1.4, 270, 90, 12), ...C10_ARC(2.7, 1.6, 0.4, 90, 270, 6)] }],
    bumps: [{ x: 3.6, z: 4.7, r: 0.5, h: 0.08 }, { x: 3.6, z: 4.7, r: 0.24, h: -0.05 }] },
  /* 10. crown crater: the cup in a crater on top of a big hill, ringed by cloud-ice that slides you off */
  { par: 3, sol: [[0,0.9,0]], tee: [0, 0.6], cup: [0, 6],
    floors: [rect(-0.7, 0, 0.7, 2), rect(-0.3, 2, 0.3, 3.4), ring([[-1.6, 3.4], [1.6, 3.4], [2.1, 4.6], [2.1, 7.4], [1.6, 8.4], [-1.6, 8.4], [-2.1, 7.4], [-2.1, 4.6]]).slice(0, 8)],
    walls: [[[-0.3, 2], [-0.7, 2], [-0.7, 0], [0.7, 0], [0.7, 2], [0.3, 2]], [[-1.6, 8.4], [1.6, 8.4]]],
    ramps: [{ x0: -0.3, z0: 2, x1: 0.3, z1: 3.4, axis: 'z', h0: 0.2, h1: 0 }],
    tiers: [{ poly: rect(-0.8, -0.1, 0.8, 2), h: 0.2 }],
    zones: [{ surf: 'ice', poly: rect(-2.1, 3.4, 2.1, 5.1) }, { surf: 'ice', poly: rect(-2.1, 6.9, 2.1, 8.4) }, { surf: 'ice', poly: rect(-2.1, 5.1, -0.9, 6.9) }, { surf: 'ice', poly: rect(0.9, 5.1, 2.1, 6.9) }],
    bumps: [{ x: 0, z: 6, r: 1.1, h: 0.35 }, { x: 0, z: 6, r: 0.32, h: -0.07 }] },
  /* 11. gatehouse: a golden gate sweeps the bare bridge, a tilted court drains to the tube, and
     cloud bumpers guard the cup on the high keep (or climb the side ramp) */
  { par: 4, sol: [[357,0.7,0],[15,0.5,0],[40,0.31,0]], tee: [0, 0.6], cup: [0.55, 8.4],
    floors: [rect(-0.7, 0, 0.7, 2.2), rect(-0.3, 2.2, 0.3, 4.2), rect(-1.4, 4.2, 1.4, 6), rect(0.6, 6, 1.1, 7), rect(-1, 7, 1.2, 9)],
    walls: [[[-0.3, 2.2], [-0.7, 2.2], [-0.7, 0], [0.7, 0], [0.7, 2.2], [0.3, 2.2]], [[0.6, 6], [-1.4, 6], [-1.4, 4.2], [-0.3, 4.2]],
      [[-1, 8.2], [-1, 9], [1.2, 9], [1.2, 7.8]]],
    tiers: [{ poly: rect(-1.4, 4.2, 1.4, 6), h: 0.1, sx: 0.06 }, { poly: C10_PAD(-1, 7, 1.2, 9), h: 0.4 }],
    ramps: [{ x0: -0.3, z0: 3.6, x1: 0.3, z1: 4.2, axis: 'z', h0: 0, h1: 0.12 }, { x0: 0.6, z0: 6, x1: 1.1, z1: 7, axis: 'z', h0: 0.15, h1: 0.4 }],
    posts: [{ x: 0.1, z: 8.2, r: 0.13, look: 'cloud' }, { x: 0.85, z: 7.85, r: 0.13, look: 'cloud' }],
    movers: [{ kind: 'gate', ax: -0.62, az: 3.2, bx: 0.62, bz: 3.2, len: 0.3, ang: 90, period: 2.6, look: 'goldgate' }],
    tubes: [{ a: [-0.95, 5.5], b: [-0.4, 7.35], dir: 0 }] },
  /* 12. cloud hopper: four islands stepping down over gaps; too soft and you drop between them */
  { par: 2, sol: [[350.5,0.84,0]], tee: [0, 0.6], cup: [0.65, 8.05],
    floors: [rect(-0.7, 0, 0.7, 2), rect(-0.9, 2.3, 0.9, 4), rect(-0.9, 4.3, 0.9, 6), rect(-1.2, 6.3, 1.2, 8.6)],
    walls: [[[-0.7, 2], [-0.7, 0], [0.7, 0], [0.7, 2]], [[-1.2, 7.6], [-1.2, 8.6], [1.2, 8.6], [1.2, 7.3], [0, 7.3]]],
    tiers: [{ poly: C10_PAD(-0.7, 0, 0.7, 2), h: 0.6 }, { poly: rect(-0.9, 2.3, 0.9, 4), h: 0.4 }, { poly: rect(-0.9, 4.3, 0.9, 6), h: 0.2 }, { poly: rect(-1.3, 6.3, 1.3, 8.7), h: 0.258, sz: -0.03 }],
    zones: [{ push: [1.3, 0], poly: rect(-0.9, 4.3, 0.9, 6) }],
    bumps: [{ x: 0.3, z: 3.1, r: 0.35, h: 0.08 }, { x: 0.65, z: 8.05, r: 0.3, h: -0.05 }] },
  /* 13. thunder run: up a railed diagonal rainbow into a headwind, past a windmill on the high island,
     then off the kicker down onto a tilted crater green */
  { crazy: true, par: 4, sol: [[214,0.6,0],[44,1,1.5],[58,0.8,0]], tee: [0, 0.6], cup: [0.3, 8.6], aim0: 30,
    floors: [rect(-0.8, 0, 0.8, 2), [[-0.25, 2], [0.25, 2], [1.85, 4.4], [1.35, 4.4]], rect(0.6, 4.4, 2.6, 6.2), rect(-0.6, 6.6, 2.8, 9.4)],
    walls: [[[1.35, 4.4], [-0.25, 2], [-0.8, 2], [-0.8, 0], [0.8, 0], [0.8, 2], [0.25, 2], [1.85, 4.4]], [[-0.6, 9.4], [2.8, 9.4], [2.8, 6.6]]],
    ramps: [{ x0: -0.25, z0: 2, x1: 1.85, z1: 4.4, axis: 'z', h0: 0, h1: 0.3 }, { x0: 1.2, z0: 5.7, x1: 2, z1: 6.2, axis: 'z', h0: 0.3, h1: 0.42 }],
    tiers: [{ poly: rect(0.6, 4.4, 2.6, 6.2), h: 0.3 }, { poly: C10_PAD(-0.6, 6.6, 2.8, 9.4), h: 0.15, sx: -0.05 }],
    zones: [{ surf: 'fast', push: [-0.3, -0.45], poly: [[-0.25, 2], [0.25, 2], [1.85, 4.4], [1.35, 4.4]] }],
    movers: [{ kind: 'orbit', x: 1.6, z: 5.05, rx: 0.3, rz: 0.3, r: 0.12, w: 1.8, phase: 0, look: 'bee' }] },
  /* 14. cloud bobsleigh: down the slick half-pipe from the high tower, weaving wall to wall round its cloud posts; come out on the felt side, not the sand, and turn over the bridge to the crowned cup */
  { par: 3, crazy: true, sol: [[4,0.96,0],[48,0.72,0]], tee: [0, 0.5], cup: [3.7, 7.7], aim0: 0,
    floors: [rect(-0.6, 0, 0.6, 7.0), rect(-1.4, 7.0, 1.4, 9.6), rect(1.4, 8.5, 2.6, 9.3), rect(2.6, 6.9, 4.6, 9.6)],
    walls: [[[-0.6, 6.9], [-0.6, 4.3], [-0.6, 1.6], [-0.6, 0], [0.6, 0], [0.6, 1.6], [0.6, 4.3], [0.6, 6.9]], [[-1.4, 7.0], [-1.4, 9.6], [1.4, 9.6], [1.4, 9.3], [2.6, 9.3], [2.6, 9.6], [4.6, 9.6], [4.6, 6.9], [3.4, 6.9]], [[1.4, 7.0], [1.4, 8.5], [2.6, 8.5], [2.6, 6.9]]],
    tiers: [{ poly: rect(-0.7, -0.1, 0.7, 1.6), h: 0.8 }, { poly: rect(-0.7, 1.6, 0.7, 7.0), h: 0.88, sz: -0.05 }, { poly: rect(0.12, 1.6, 0.7, 7.0), h: 0.844, sx: 0.3, sz: -0.05 }, { poly: rect(-0.7, 1.6, -0.12, 7.0), h: 0.844, sx: -0.3, sz: -0.05 },
      { poly: rect(-1.5, 7.0, 1.5, 9.7), h: 0.3 }, { poly: rect(2.6, 6.8, 4.7, 9.7), h: 0.4 }],
    ramps: [{ x0: 1.4, z0: 8.5, x1: 2.6, z1: 9.4, axis: 'x', h0: 0.3, h1: 0.4 }],
    posts: [{ x: 0, z: 3.2, r: 0.12, look: 'cloud' }, { x: 0.3, z: 5.6, r: 0.1, look: 'cloud' }],
    zones: [{ surf: 'fast', poly: rect(-0.6, 1.6, 0.6, 7.0) }, { surf: 'sand', poly: C10_PEN(-0.65, 8.85, 0.7) }],
    bumps: [{ x: 3.7, z: 7.7, r: 0.5, h: 0.095 }, { x: 3.7, z: 7.7, r: 0.24, h: -0.05 }] },
  /* 15. sky links (long green): a 14 m sweeping green that falls left to right over a broad ridge
     and a swale; the cup sits on a soft crown at the back */
  { par: 3, sol: [[1.25,0.97,0]], tee: [0, 0.6], cup: [1.2, 12.2], aim0: 5,
    shape: [[-0.9, 0], [0.9, 0], [1.8, 3], [2.8, 6], [3.2, 9], [2.8, 12], [1.6, 14], [-0.2, 14.2], [-1.2, 12.5], [-1, 9.5], [-1.8, 6.5], [-2, 3]],
    tiers: [{ poly: rect(-3, -1, 4, 15), h: 0, sx: -0.02, sz: 0.008 }],
    bumps: [{ x: 0.2, z: 6.5, r: 2.2, h: 0.15 }, { x: 1.8, z: 9.5, r: 1.5, h: -0.1 }, { x: 1.2, z: 12.2, r: 1.2, h: 0.06 }, { x: -0.6, z: 3, r: 1.4, h: -0.06 }] },
  /* 16. the castle of three doors: pick a door past the sliding portcullis; the gold one lines you up with the kicker on the rampart, the blue one leaves you in the sand yard, the red one against the far wall; then jump the gap to the crown isle, or cross the thin bridge */
  { par: 4, sol: [[2,0.64,0],[100,0.72,0]], tee: [0, 0.5], cup: [4.0, 7.1], aim0: 0, castle: [-1.5, 5.5, 1.5, 6.1],
    floors: [rect(-0.7, 0, 0.7, 1.8), rect(-0.3, 1.8, 0.3, 2.8), rect(-1.5, 2.8, 1.5, 5.4), rect(-1.7, 6.4, 1.7, 9.4), rect(1.7, 8.8, 2.4, 9.2), rect(2.4, 6.2, 4.8, 9.4)],
    walls: [[[-0.3, 2.8], [-0.3, 1.8], [-0.7, 1.8], [-0.7, 0], [0.7, 0], [0.7, 1.8], [0.3, 1.8], [0.3, 2.8]], [[-0.3, 2.8], [-1.5, 2.8], [-1.5, 5.4], [1.5, 5.4], [1.5, 2.8], [0.3, 2.8]],
      [[-0.5, 4.7], [-0.5, 4.85], [-0.17, 5.4]], [[0.5, 4.7], [0.5, 4.85], [0.17, 5.4]], [[1.7, 9.2], [1.7, 9.4], [-1.7, 9.4], [-1.7, 6.4], [1.7, 6.4], [1.7, 7.5]], [[1.7, 8.3], [1.7, 8.8]], [[2.4, 7.3], [2.4, 6.2], [4.8, 6.2], [4.8, 9.4], [2.4, 9.4], [2.4, 9.2]]],
    ramps: [{ x0: 1.25, z0: 7.5, x1: 1.75, z1: 8.3, axis: 'x', h0: 0.25, h1: 0.36 }, { x0: 1.7, z0: 8.75, x1: 2.4, z1: 9.25, axis: 'x', h0: 0.25, h1: 0.1 }],
    tiers: [{ poly: rect(-1.8, 6.3, 1.8, 9.5), h: 0.25 }, { poly: rect(2.4, 6.1, 4.9, 9.5), h: 0.1 }],
    zones: [{ surf: 'sand', poly: rect(-1.7, 6.4, -0.6, 7.5) }],
    bumps: [{ x: 4.0, z: 7.1, r: 0.5, h: 0.14 }, { x: 4.0, z: 7.1, r: 0.24, h: -0.05 }],
    movers: [{ kind: 'swing', x: 0, z: 4.35, len: 0.5, ang: 180, amp: 65, period: 2.8, phase: 0, look: 'wicket' }],
    tubes: [{ a: [0, 5.05], b: [0.0, 7.9], dir: 90, keep: 0, add: 0.7, color: '#ffd66e' }, { a: [1.0, 5.05], b: [-1.2, 6.8], dir: 0, keep: 0, add: 0.8, color: '#6fc0df' }, { a: [-1.0, 5.05], b: [-1.2, 8.6], dir: 90, keep: 0, add: 0.6, color: '#ef7d6d' }] },
  /* 17. the sliding door: one golden bar slides across two doorways, so one is always open; the right one is a kicker over the gap, the left one a slick stair down; then climb the bare rainbow to the crown isle */
  { par: 4, crazy: true, sol: [[20,0.88,0],[52,0.72,0]], tee: [0, 0.5], cup: [-0.5, 11.9], aim0: 0,
    floors: [rect(-1.2, 0, 1.2, 4.0), rect(-1.2, 4.0, -0.4, 5.0), rect(0.5, 4.0, 1.1, 6.6), rect(-1.6, 6.6, 1.6, 8.8), rect(0.1, 8.8, 0.6, 10.4), rect(-1.3, 10.4, 1.3, 12.7)],
    walls: [[[-1.2, 5.0], [-1.2, 0], [1.2, 0], [1.2, 4.0], [1.1, 4.0]], [[-0.4, 5.0], [-0.4, 3.4]], [[-0.4, 4.0], [0.5, 4.0], [0.5, 3.4]], [[0.6, 8.8], [1.6, 8.8], [1.6, 6.6], [1.1, 6.6]], [[-1.6, 8.0], [-1.6, 8.8], [0.1, 8.8]], [[-1.3, 11.7], [-1.3, 12.7], [1.3, 12.7], [1.3, 11.7]]],
    ramps: [{ x0: -1.3, z0: 4.2, x1: -0.4, z1: 5.0, axis: 'z', h0: 0.3, h1: 0.45 }, { x0: 0.5, z0: 4.6, x1: 1.1, z1: 6.6, axis: 'z', h0: 0.3, h1: 0.1 }, { x0: 0.05, z0: 8.8, x1: 0.65, z1: 10.4, axis: 'z', h0: 0.1, h1: 0.35 }],
    tiers: [{ poly: rect(-1.3, -0.1, 1.3, 4.6), h: 0.3 }, { poly: rect(-1.7, 6.6, 1.7, 8.9), h: 0.1 }, { poly: rect(-1.4, 10.4, 1.4, 12.8), h: 0.35 }],
    zones: [{ surf: 'fast', poly: rect(0.5, 4.0, 1.1, 6.6) }],
    bumps: [{ x: -0.5, z: 11.9, r: 0.5, h: 0.1 }, { x: -0.5, z: 11.9, r: 0.24, h: -0.05 }],
    movers: [{ kind: 'slide', ax: -0.6, az: 3.1, bx: 0.6, bz: 3.1, r: 0.16, period: 3.8, phase: 0, rest: 0.35, look: 'swan' }] },
  /* 18. the crown kingdom: tube or windy rainbow to the windmill isle, off the kicker onto the
     cloud-ice court past the golden gate, then up the royal ramp to the crater cup on the crown */
  { crazy: true, par: 5, sol: [[180,1,1.5],[356,0.68,0.5],[34,0.52,0]], tee: [0, 0.6], cup: [0.3, 11.8],
    floors: [rect(-0.8, 0, 0.8, 2.2), rect(-0.22, 2.2, 0.22, 4.6), rect(-1.4, 4.6, 1.4, 6.6), rect(-1.6, 7.6, 1.6, 10), rect(-0.35, 10, 0.35, 11), rect(-1, 11, 1, 12.6)],
    /* the finale is hard, not hopeless: railed rainbow, walled windmill isle (only the kicker open), walled ice court, railed crown ramp */
    walls: [[[-0.26, 2.2], [-0.8, 2.2], [-0.8, 0], [0.8, 0], [0.8, 2.2], [0.26, 2.2]],
      [[-0.26, 2.2], [-0.26, 4.6], [-1.4, 4.6], [-1.4, 6.6], [-0.5, 6.6]], [[0.26, 2.2], [0.26, 4.6], [1.4, 4.6], [1.4, 6.6], [0.5, 6.6]],
      [[-1.6, 7.6], [-1.6, 10], [-0.28, 10], [-0.28, 11], [-1, 11], [-1, 12.6], [1, 12.6], [1, 11], [0.28, 11], [0.28, 10], [1.6, 10], [1.6, 7.6]]],
    tiers: [{ poly: rect(-1.4, 4.6, 1.4, 6.6), h: 0.3 }, { poly: rect(-1.6, 7.6, 1.6, 10), h: 0.1 }, { poly: C10_PAD(-1, 11, 1, 12.6), h: 0.45 }],
    ramps: [{ x0: -0.22, z0: 2.2, x1: 0.22, z1: 4.6, axis: 'z', h0: 0, h1: 0.3 }, { x0: -0.5, z0: 6.2, x1: 0.5, z1: 6.6, axis: 'z', h0: 0.3, h1: 0.4 },
      { x0: -0.35, z0: 10, x1: 0.35, z1: 11, axis: 'z', h0: 0.1, h1: 0.45 }],
    zones: [{ surf: 'fast', push: [-1.1, 0], poly: rect(-0.22, 3, 0.22, 3.9) }, { surf: 'fast', poly: rect(-0.22, 2.2, 0.22, 3) }, { surf: 'fast', poly: rect(-0.22, 3.9, 0.22, 4.6) },
      { surf: 'ice', poly: rect(-1.6, 7.6, 1.6, 10) }],
    bumps: [{ x: 0.3, z: 11.8, r: 0.5, h: 0.12 }, { x: 0.3, z: 11.8, r: 0.24, h: -0.05 }],
    movers: [{ kind: 'spin', x: -0.5, z: 5.5, len: 0.36, blades: 2, w: 1.7, phase: 0, look: 'sails' }, { kind: 'gate', ax: -0.95, az: 8.9, bx: 0.95, bz: 8.9, len: 0.4, ang: 90, period: 2.8, look: 'hedge' }],
    tubes: [{ a: [0.5, 1.7], b: [0.8, 4.95], dir: 0 }] },
] });
