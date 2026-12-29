/* world 9, course 29: the grand candy works, the world's masterpiece. Layered wafer decks,
   chained candy-cane pipes, conveyor switchbacks and candy presses guarding the drops. */
const C29_GUM = (x, z, r = 0.13, e = 1.12) => ({ x, z, r, e, look: 'gumdrop' });
const C29_POP = (x, z, len, w, phase = 0, blades = 1) => ({ kind: 'spin', x, z, len, w, phase, blades, look: 'lollipop' });
const C29_PRESS = (ax, az, bx, bz, len, ang, period, phase = 0) => ({ kind: 'gate', ax, az, bx, bz, len, ang, period, phase, look: 'press' });
const C29_BELT = (poly, ax, az) => ({ push: [ax, az], poly });
const C29_PIPE = (a, b, dir, keep, add) => ({ a, b, dir, keep, add, color: '#ef7d6d' });
const C29_MUD = (x0, z0, x1, z1) => ({ surf: 'mud', poly: rect(x0, z0, x1, z1) });
registerWorld(29, { holes: [
  /* 1: a sideways belt, then the half ramp to the terrace */
  { par: 3, sol: [[4.5,0.91,0]], tee: [0, 0.5], cup: [-0.3, 6.6], shape: rect(-0.9, 0, 0.9, 7.5),
    zones: [C29_BELT(rect(-0.9, 1.8, 0.9, 2.8), -1.4, 0)],
    ramps: [{ x0: 0, z0: 3.6, x1: 0.9, z1: 4.6, axis: 'z', h0: 0, h1: 0.2 }],
    tiers: [{ poly: rect(-0.9, 4.6, 0.9, 7.5), h: 0.2 }],
    posts: [C29_GUM(0.3, 5.6)] },
  /* 2: two candy-cane pipes chain three pads */
  { par: 3, sol: [[28,0.84,0],[76,1,0]], tee: [0, 0.5], cup: [0.7, 8.1], aim0: 0,
    floors: [rect(-0.7, 0, 0.7, 2.6), rect(-2.6, 3.2, -0.6, 5.6), rect(-0.7, 6.2, 1.4, 8.8)],
    walls: [ring(rect(-0.7, 0, 0.7, 2.6)), ring(rect(-2.6, 3.2, -0.6, 5.6)), ring(rect(-0.7, 6.2, 1.4, 8.8))],
    zones: [C29_BELT(rect(-2.6, 3.2, -0.6, 4.2), 0, 0.9), C29_MUD(0.2, 7.5, 1.4, 7.65)],
    posts: [C29_GUM(-1.9, 4.8)],
    tubes: [C29_PIPE([0, 2.1], [-1.6, 3.6], 0), C29_PIPE([-1.2, 5.1], [-0.2, 6.6], 20)] },
  /* 3: the sorting line: fight the slow belt up the middle, ride the fast one off its ramp over the chocolate, or take the side belt through the taffy; then the cross belt carries you to a crowned cup */
  { par: 2, sol: [[342,0.84,0],[84,0.32,0]], tee: [0, 0.5], cup: [-1.1, 8.0], aim0: 0,
    shape: [[-0.8, 0], [0.8, 0], [0.8, 1.2], [1.9, 1.8], [1.9, 9.0], [-1.9, 9.0], [-1.9, 1.8], [-0.8, 1.2]],
    inner: [[[0.45, 2.4], [0.45, 5.4]], [[-0.45, 2.4], [-0.45, 5.4]]],
    ramps: [{ x0: 0.45, z0: 3.2, x1: 2.0, z1: 4.6, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(0.45, 4.6, 2.0, 5.4), h: 0.3 }],
    zones: [C29_BELT(rect(0.45, 2.6, 1.9, 4.6), 0, 1.6), C29_BELT(rect(-0.45, 2.6, 0.45, 5.4), 0, -1.8), C29_BELT(rect(-1.9, 2.6, -0.45, 5.4), 0.6, 0.2), { surf: 'water', poly: rect(0.45, 5.4, 1.82, 6.2) },
      C29_MUD(-1.9, 5.6, -0.45, 6.2), C29_BELT(rect(-1.9, 6.4, 1.9, 7.1), 1.2, 0), { surf: 'water', poly: rect(-1.82, 8.6, 1.82, 8.92) }],
    posts: [C29_GUM(-0.1, 6.1)],
    bumps: [{ x: -1.1, z: 8.0, r: 0.45, h: 0.11 }] },
  /* 4: long green: the caramel terraces, three broad leaning tiers stepping down to a back swale */
  { par: 3, sol: [[342.75,0.92,0]], tee: [0, 0.5], cup: [-1.2, 12.8], shape: rect(-2.6, 0, 2.6, 14),
    tiers: [{ poly: rect(-2.6, 0, 2.6, 4.5), h: 0.3, sx: 0.01 }, { poly: rect(-2.6, 6, 2.6, 9), h: 0.15, sx: -0.01 }, { poly: rect(-2.6, 10.5, 2.6, 14), h: 0 }],
    ramps: [{ x0: -2.6, z0: 4.5, x1: 2.6, z1: 6, axis: 'z', h0: 0.3, h1: 0.15 }, { x0: -2.6, z0: 9, x1: 2.6, z1: 10.5, axis: 'z', h0: 0.15, h1: 0 }],
    bumps: [{ x: 1.0, z: 7.5, r: 1.5, h: 0.1 }, { x: -1.0, z: 11.2, r: 1.2, h: -0.07 }] },
  /* 5: the chocolate river: a belt bridge shoves you sideways, or the pipe under; then up to the green */
  { par: 4, crazy: true, sol: [[5,0.96,0]], tee: [0, 0.5], cup: [0.5, 8.4], shape: rect(-1.6, 0, 1.6, 9.2),
    zones: [C29_BELT(rect(-0.3, 2.8, 0.3, 4.2), -0.8, 0), { surf: 'water', poly: rect(-1.6, 2.8, 1.6, 4.2) }, C29_MUD(-0.4, 7.7, 1.6, 7.85)],
    ramps: [{ x0: -1.6, z0: 5.2, x1: 1.6, z1: 6.2, axis: 'z', h0: 0, h1: 0.25 }],
    tiers: [{ poly: rect(-1.6, 6.2, 1.6, 9.2), h: 0.25 }],
    posts: [C29_GUM(-0.8, 7.3)],
    tubes: [C29_PIPE([1.1, 2.2], [1.1, 4.7], 340)] },
  /* 6: the conveyor switchback: belt up, belt across the top deck, then down the return lane */
  { par: 3, sol: [[26,0.64,0],[22,0.72,0]], tee: [0, 0.5], cup: [2.4, 1.4], aim0: 0,
    shape: [[-0.4, 0], [0.4, 0], [0.4, 4.4], [2.0, 4.4], [2.0, 0.8], [2.8, 0.8], [2.8, 5.2], [-0.4, 5.2]],
    ramps: [{ x0: -0.4, z0: 1, x1: 0.4, z1: 3, axis: 'z', h0: 0, h1: 0.3 }, { x0: 2.0, z0: 2.4, x1: 2.8, z1: 4.4, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-0.4, 3, 2.8, 5.2), h: 0.3 }],
    zones: [C29_BELT(rect(-0.4, 1, 0.4, 3), 0, 1.8), C29_BELT(rect(0.4, 4.4, 2.0, 5.2), 1.0, 0), C29_MUD(2.0, 1.95, 2.55, 2.1)],
    posts: [C29_GUM(2.6, 3.0)] },
  /* 7: the candy-cane bridges: crest the humpback bridge to the island and die in the caramel verge, or swim in the chocolate; then turn across the second bridge to the crowned cup */
  { par: 3, sol: [[4,0.56,0],[64,0.72,0]], tee: [0, 0.5], cup: [4.5, 5.9], aim0: 0,
    floors: [rect(-1.2, 0, 1.2, 2.6), rect(-0.35, 2.6, 0.35, 4.6), rect(-1.3, 4.6, 1.3, 6.8), rect(1.3, 6.1, 2.9, 6.8), rect(2.9, 5.2, 5.3, 7.7)],
    walls: [[[0.35, 4.6], [0.35, 2.6], [1.2, 2.6], [1.2, 0], [-1.2, 0], [-1.2, 2.6], [-0.35, 2.6], [-0.35, 4.6], [-1.3, 4.6], [-1.3, 6.8]],
      [[0.35, 4.6], [1.3, 4.6], [1.3, 6.1], [2.9, 6.1], [2.9, 5.2], [5.3, 5.2], [5.3, 7.7], [2.9, 7.7], [2.9, 6.8], [1.3, 6.8]]],
    bumps: [{ x: 0, z: 3.6, r: 0.7, h: 0.16 }, { x: 2.1, z: 6.45, r: 0.6, h: 0.1 }, { x: 4.5, z: 5.9, r: 0.5, h: 0.06 }],
    zones: [C29_MUD(-1.3, 6.4, 0.6, 6.8)] },
  /* 8: the candy mixer cascade: a belt chute up to the pipe bowl, the pipe spins the ball round the wafer deck's
     mixer drain, its plughole pipe drops it to the green and spins it round the second drain, into the cup */
  { par: 4, auto: true, sol: [[0, 0.6, 0]], tee: [0, 0.5], cup: [-0.6, 10.4], aim0: 0,
    floors: [rect(-0.4, 0, 0.4, 4.4), rect(1.0, 4.6, 4.2, 8.0), rect(-2.4, 8.6, 1.2, 12.4)],
    walls: [ring(rect(-0.4, 0, 0.4, 4.4)), ring(rect(1.0, 4.6, 4.2, 8.0)), ring(rect(-2.4, 8.6, 1.2, 12.4))],
    ramps: [{ x0: -0.4, z0: 1, x1: 0.4, z1: 3, axis: 'z', h0: 0, h1: 0.3 }],
    tiers: [{ poly: rect(-0.4, 3, 0.4, 4.4), h: 0.3 }, { poly: rect(1.0, 4.6, 4.2, 8.0), h: 0.25 }],
    zones: [C29_BELT(rect(-0.4, 0.8, 0.4, 3.4), 0, 2.0)],
    bumps: [{ x: 0, z: 3.95, r: 0.35, h: -0.08 }],
    drains: [{ x: 2.6, z: 6.3, r: 1.2, depth: 0.3, flat: 0.13 }, { x: -0.6, z: 10.4, r: 1.2, depth: 0.3, flat: 0.12 }],
    tubes: [C29_PIPE([0, 3.95], [1.35, 7.3], 90, 0, 1.2), C29_PIPE([2.6, 6.3], [0.65, 11.4], 270, 0, 1.2)] },
  /* 9: high road, low road: up the wafer ramp and along the causeway past its belt to drop by the crowned cup, with the chocolate river waiting behind the green; or the long way through the belt, the taffy and the gumdrops */
  { par: 3, crazy: true, sol: [[10,0.92,0]], tee: [1.05, 0.5], cup: [0.2, 8.6], aim0: 0, shape: rect(-1.6, 0, 1.4, 10.0),
    ramps: [{ x0: 0.7, z0: 1.6, x1: 1.4, z1: 2.8, axis: 'z', h0: 0, h1: 0.4 }],
    tiers: [{ poly: rect(0.7, 2.8, 1.4, 6.2), h: 0.4 }],
    zones: [C29_BELT(rect(0.7, 3.8, 1.4, 4.8), -0.6, 0), C29_MUD(-1.6, 4.2, -0.6, 5.2), C29_BELT(rect(-1.6, 2.4, 0.7, 3.4), 0, -1.0), { surf: 'water', poly: rect(-1.52, 9.55, 1.32, 9.92) }],
    bumps: [{ x: 0.2, z: 8.6, r: 0.5, h: 0.08 }],
    posts: [C29_GUM(-0.2, 4.4), C29_GUM(0.1, 5.6), C29_GUM(-0.9, 6.3)] },
  /* 10: long green: the big dipper, a deep wide swale across the middle and a low ridge by the cup */
  { par: 2, sol: [[-2,0.8,0]], tee: [0, 0.5], cup: [-0.6, 10.6], shape: rect(-2.2, 0, 2.2, 12),
    tiers: [{ poly: rect(-2.2, 0, 2.2, 12), h: 0.05, sz: 0.01 }],
    bumps: [{ x: 0, z: 6, r: 2.5, h: -0.18 }, { x: 1.2, z: 9.8, r: 1.0, h: 0.08 }] },
  /* 11: the pinball table: plunge it up the lane and round the top arch, then down the hard candy through the gumdrops and the lollipop to the cup between the flippers */
  { par: 2, crazy: true, sol: [[6,0.8,0]], tee: [-1.5, 0.5], cup: [0.35, 1.5], aim0: 0,
    shape: [[-1.8, 0], [1.8, 0], ...Array.from({ length: 13 }, (_, i) => [+(1.8 * dcos(i * Math.PI / 12)).toFixed(3), +(5.6 + 1.8 * dsin(i * Math.PI / 12)).toFixed(3)]), ],
    inner: [[[-1.2, 0], [-1.2, 5.4]], [[1.8, 2.6], [1.0, 1.9]], [[-1.2, 2.6], [-0.35, 1.9]]],
    tiers: [{ poly: rect(-1.95, -0.1, 1.95, 7.6), h: 0, sz: 0.06 }],
    zones: [{ surf: 'fast', poly: rect(-1.8, 1.9, 1.8, 7.5) }],
    posts: [C29_GUM(0.9, 5.6, 0.16), C29_GUM(-0.3, 5.5, 0.16), C29_GUM(0.3, 4.7, 0.16), C29_GUM(-0.6, 3.6), C29_GUM(1.2, 3.7)],
    movers: [C29_POP(0.3, 3.4, 0.35, 1.8, 0, 1)] },
  /* 12: a tilted hard-candy slab of gumdrops, the pipe down, the crater green */
  { par: 3, sol: [[340,1,0],[16,0.42,0],[12,0.84,0]], tee: [0, 0.5], cup: [0.5, 8.6], shape: rect(-1.4, 0, 1.4, 9.4),
    inner: [[[-1.4, 5], [1.4, 5]]],
    tiers: [{ poly: rect(-1.4, 0, 1.4, 5), h: 0.3, sx: 0.03 }],
    zones: [{ surf: 'fast', poly: rect(-1.4, 1.2, 1.4, 5) }],
    bumps: [{ x: -0.3, z: 7.4, r: 0.5, h: -0.18 }],
    posts: [C29_GUM(0.5, 2.4), C29_GUM(-0.4, 3.0), C29_GUM(0.2, 3.8), C29_GUM(1.0, 4.3), C29_GUM(-1.0, 3.9)],
    tubes: [C29_PIPE([-0.8, 4.5], [-0.8, 5.6], 25)] },
  /* 13: the gingerbread castle: over the drawbridge, through the gate between the turrets, past the gumdrop guard and up the ramp between the battlements to the cup on the keep */
  { par: 3, crazy: true, sol: [[358,0.88,0],[20,0.72,0]], tee: [0, 0.5], cup: [0.9, 7.6], aim0: 0, shape: rect(-1.6, 0, 1.6, 8.2),
    inner: [[[-1.6, 4.0], [-0.4, 4.0]], [[0.4, 4.0], [1.6, 4.0]], [[-1.6, 6.9], [-0.3, 6.9]], [[0.3, 6.9], [1.6, 6.9]]],
    zones: [{ surf: 'water', poly: rect(-1.6, 2.2, -0.4, 3.4) }, { surf: 'water', poly: rect(0.4, 2.2, 1.6, 3.4) }, C29_MUD(-1.6, 3.4, -0.4, 3.95), C29_MUD(0.4, 3.4, 1.6, 3.95)],
    ramps: [{ x0: -0.3, z0: 5.9, x1: 0.3, z1: 6.9, axis: 'z', h0: 0, h1: 0.25 }],
    tiers: [{ poly: rect(-1.6, 6.9, 1.6, 8.2), h: 0.25 }],
    bumps: [{ x: 0.9, z: 7.6, r: 0.45, h: 0.06 }],
    movers: [{ kind: 'slide', ax: -0.7, az: 5.3, bx: 0.7, bz: 5.3, r: 0.2, period: 2.8, look: 'guard' }],
    posts: [{ x: -0.75, z: 4.35, r: 0.14, top: 0.5, look: 'turret' }, { x: 0.75, z: 4.35, r: 0.14, top: 0.5, look: 'turret' }] },
  /* 14: three pipes chain four pads: belt pad, gumdrop pad, the lollipop green */
  { par: 4, sol: [[10,0.44,0],[18,0.6,0],[0,0.56,0]], tee: [0, 0.5], cup: [-0.6, 9.3], aim0: 20,
    floors: [rect(-0.7, 0, 0.7, 2.4), rect(1.2, 3.0, 3.4, 5.2), rect(1.2, 6.0, 3.4, 8.2), rect(-1.6, 6.0, 0.4, 10.0)],
    walls: [ring(rect(-0.7, 0, 0.7, 2.4)), ring(rect(1.2, 3.0, 3.4, 5.2)), ring(rect(1.2, 6.0, 3.4, 8.2)), ring(rect(-1.6, 6.0, 0.4, 10.0))],
    zones: [C29_BELT(rect(1.2, 3.0, 3.4, 4.0), 0, 0.8), { surf: 'fast', poly: rect(1.2, 6.0, 3.4, 8.2) }],
    posts: [C29_GUM(2.2, 7.0), C29_GUM(2.8, 7.5)],
    movers: [C29_POP(-0.6, 8.0, 0.45, 1.4, 0, 1)],
    tubes: [C29_PIPE([0.3, 1.9], [1.6, 3.4], 30), C29_PIPE([3.0, 4.8], [3.0, 6.4], 330), C29_PIPE([1.6, 7.8], [-0.6, 6.4], 0)] },
  /* 15: long green: the sugar dogleg, a broad green leaning right round a ridge at the corner */
  { par: 3, sol: [[332,0.92,0],[14,0.56,0]], tee: [0, 0.5], cup: [4.4, 10.6], aim0: 0, shape: [[-1.5, 0], [1.5, 0], [1.5, 8.5], [5.5, 8.5], [5.5, 12], [-1.5, 12]],
    tiers: [{ poly: [[-1.5, 0], [1.5, 0], [1.5, 8.5], [5.5, 8.5], [5.5, 12], [-1.5, 12]], h: 0.1, sx: -0.012, sz: 0.006 }],
    bumps: [{ x: 0, z: 10, r: 1.4, h: 0.15 }, { x: 3.5, z: 9.6, r: 1.2, h: -0.08 }] },
  /* 16: the switchback: a belt up, a belt across the top, down the return lane into the pipe, out on the green */
  { par: 4, crazy: true, sol: [[36,0.44,0],[26,1,0],[98,0.8,0]], tee: [0, 0.5], cup: [0.4, 8.7], aim0: 0,
    floors: [[[-0.4, 0], [0.4, 0], [0.4, 4.4], [2.0, 4.4], [2.0, 0.4], [2.8, 0.4], [2.8, 5.2], [-0.4, 5.2]], rect(-0.4, 6.2, 2.8, 9.4)],
    walls: [ring([[-0.4, 0], [0.4, 0], [0.4, 4.4], [2.0, 4.4], [2.0, 0.4], [2.8, 0.4], [2.8, 5.2], [-0.4, 5.2]]), ring(rect(-0.4, 6.2, 2.8, 9.4))],
    ramps: [{ x0: -0.4, z0: 1, x1: 0.4, z1: 3, axis: 'z', h0: 0, h1: 0.4 }, { x0: 2.0, z0: 2.4, x1: 2.8, z1: 4.4, axis: 'z', h0: 0, h1: 0.4 }],
    tiers: [{ poly: rect(-0.4, 3, 2.8, 5.2), h: 0.4 }],
    zones: [C29_BELT(rect(-0.4, 1, 0.4, 3), 0, 2.0), C29_BELT(rect(0.4, 4.4, 2.0, 5.2), 1.2, 0), C29_MUD(-0.4, 8.0, 0.0, 8.15), C29_MUD(0.8, 8.0, 2.8, 8.15)],
    posts: [C29_GUM(1.4, 7.4)],
    tubes: [C29_PIPE([2.4, 0.9], [2.4, 6.6], 330)] },
  /* 17: gumdrop pinball on a tilted hard-candy slab, off the far gap, a belt and the taffy */
  { par: 4, sol: [[12.75,0.73,0]], tee: [0, 0.5], cup: [-0.8, 8.6], shape: rect(-1.5, 0, 1.5, 9.5),
    inner: [[[-1.5, 4.5], [0.9, 4.5]]],
    tiers: [{ poly: rect(-1.5, 0, 1.5, 4.5), h: 0.3, sx: -0.03 }],
    zones: [{ surf: 'fast', poly: rect(-1.5, 1.2, 1.5, 4.5) }, C29_BELT(rect(-1.5, 5.5, 1.5, 6.5), -0.9, 0), C29_MUD(-1.5, 7.9, -1.2, 9.5), C29_MUD(-0.4, 7.9, 0.0, 9.5)],
    posts: [C29_GUM(-0.2, 2.6), C29_GUM(0.6, 3.4), C29_GUM(-0.9, 3.6), C29_GUM(0.2, 8.0)] },
  /* 18: the grand works: belt up the ramp, the pipe off the deck, the lollipop terrace, a press over the drop, the taffy green */
  { par: 5, crazy: true, sol: [[328,0.72,0],[92,1,2],[70,1,0]], tee: [0, 0.5], cup: [-0.4, 11.6], aim0: 0,
    floors: [[[-0.6, 0], [0.6, 0], [0.6, 3.5], [3.6, 3.5], [3.6, 6.5], [-0.6, 6.5]], rect(-1.2, 7.4, 3.6, 12.4)],
    walls: [ring([[-0.6, 0], [0.6, 0], [0.6, 3.5], [3.6, 3.5], [3.6, 6.5], [-0.6, 6.5]]), ring(rect(-1.2, 7.4, 3.6, 12.4)),
      [[1.6, 7.4], [1.6, 10.2]], [[2.4, 10.2], [3.6, 10.2]]],
    ramps: [{ x0: -0.6, z0: 1.2, x1: 0.6, z1: 3.5, axis: 'z', h0: 0, h1: 0.44 }],
    tiers: [{ poly: rect(-0.6, 3.5, 3.6, 6.5), h: 0.44 }, { poly: rect(1.6, 7.4, 3.6, 10.2), h: 0.22 }],
    zones: [C29_BELT(rect(-0.6, 1.2, 0.6, 3.5), 0, 2.2), C29_MUD(-1.2, 10.9, -0.7, 11.05), C29_MUD(-0.1, 10.9, 1.6, 11.05)],
    movers: [C29_POP(2.6, 8.6, 0.45, 1.5, 0, 2), C29_PRESS(2.0, 10.0, 2.9, 10.0, 0.4, 90, 2.8)],
    posts: [C29_GUM(1.2, 5.0), C29_GUM(2.2, 5.6), C29_GUM(0.4, 9.0)],
    tubes: [C29_PIPE([3.1, 6.0], [3.1, 7.8], 0)] },
] });
