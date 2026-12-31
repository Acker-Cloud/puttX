/* mech-holes: test holes made of the course machinery (launch pads, wells, loops, sorters, switches, doors,
   bridges), each with a fan of putts [from, angle, power, start time, switches pressed]. scripts/export-ios.cjs
   writes them, played by the JS physics, for the Swift physics to match to the bit. */
'use strict';
module.exports = S => {
  const fan = (from, angles, powers, keys = [0]) => keys.flatMap(k => angles.flatMap(a => powers.map((p, i) => [from, a, p, i % 2 ? 0.75 : 0, k])));
  const make = (key, def, putts) => ({ h: Object.assign(S.makeHole(def), { key }), putts });
  const { rect, ring } = S;
  return [
    make('m-1', { tee: [0, 0.5], cup: [0, 7.4], shape: rect(-1.2, 0, 1.2, 8), kicks: [{ x: 0, z: 2, r: 0.2, up: 2.2 }, { x: 0.7, z: 4, r: 0.18, up: 1.6, v: 2.4, dir: -40 }, { x: -0.7, z: 4, r: 0.18, up: 1.4, v: 2 }] }, fan([0, 0.5], [-9, 0, 4, 12], [0.3, 0.5, 0.75, 1])),
    make('m-2', { g: 0.427, tee: [0, 0.5], cup: [0, 7.4], shape: rect(-2, 0, 2, 8), wells: [{ x: 0.7, z: 3, r: 1.1, a: 1.2 }, { x: -0.6, z: 5, r: 0.9, a: -0.9 }], posts: [{ x: 0.7, z: 3, r: 0.12 }] }, fan([0, 0.5], [-10, 0, 8, 15], [0.2, 0.4, 0.6, 0.9])),
    make('m-3', { tee: [0, 0.5], cup: [0, 7.4], shape: rect(-1.2, 0, 1.2, 8), tubes: [{ a: [0, 2], b: [0.25, 2.1], dir: 0, keep: 0.9, loop: 0.4, min: 2.2 }, { a: [0.25, 5], b: [0, 5], dir: 10, loop: 0.5, min: 1.4 }] }, fan([0, 0.5], [-3, 0, 2, 20], [0.3, 0.5, 0.7, 1]).concat(fan([0, 6.6], [180, 184], [0.4, 0.8]))),
    make('m-4', { tee: [0, 0.5], cup: [0, 7.4], shape: rect(-1.2, 0, 1.2, 8), tubes: [{ a: [0, 2.5], b: [0, 6], dir: 0, outs: [{ under: 1.2, b: [-0.8, 3.4], dir: 90 }, { under: 2.4, b: [0.8, 4.4], dir: -60 }] }] }, fan([0, 0.5], [-2, 0, 2], [0.2, 0.35, 0.5, 0.7, 1])),
    make('m-5', { tee: [0, 0.5], cup: [0, 7.4], floors: [rect(-1.2, 0, 1.2, 4), rect(-1.2, 4.6, 1.2, 8)], walls: [[[-1.2, 4], [-1.2, 0], [1.2, 0], [1.2, 4]], ring(rect(-1.2, 4.6, 1.2, 8)).slice(1)],
      keys: [{ x: 0.6, z: 1.6, r: 0.13 }, { x: -0.6, z: 3.4, r: 0.13 }], doors: [{ line: [[-1.2, 2.4], [1.2, 2.4]], off: 0 }, { line: [[-1.2, 6], [0, 6.2], [1.2, 6]], on: 1 }], bridges: [{ poly: rect(-0.4, 3.99, 0.4, 4.61), on: 1 }],
      kicks: [{ x: 0.6, z: 3.4, r: 0.18, up: 1.8, on: 0 }], wells: [{ x: 0, z: 3.2, r: 0.5, a: 0.8, off: 1 }],
      movers: [{ kind: 'slide', ax: -0.7, az: 2, bx: 0.7, bz: 2, r: 0.12, period: 3 }] }, fan([0, 0.5], [-14, 0, 12, 28], [0.35, 0.6, 0.95], [0, 1, 2, 3])),
    /* castle stairs: two decks, each a face to stop under */
    make('m-6', { tee: [0.4, 0.5], cup: [-0.3, 6.8], shape: rect(-0.9, 0, 0.9, 7.6), tiers: [{ poly: rect(-0.9, 2.5, 0.9, 7.6), h: 0.15 }, { poly: rect(-0.9, 4.6, 0.9, 7.6), h: 0.3 }],
      ramps: [{ x0: -0.9, z0: 1.8, x1: -0.35, z1: 2.5, axis: 'z', h0: 0, h1: 0.15 }, { x0: 0.35, z0: 3.9, x1: 0.9, z1: 4.6, axis: 'z', h0: 0.15, h1: 0.3 }], posts: [{ x: -0.45, z: 3.6, r: 0.12 }] }, fan([0.4, 0.5], [324, 0, 20], [0.4, 0.8, 1])),
  ];
};
