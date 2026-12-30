/* the bonus nine, a neon stunt park at dusk: violet felt, candy-pink walls with chrome caps, cyan
   glare ice, striped stunt ramps and traffic pylons, chrome barrels and floodlight masts, and a
   giant chrome loop-the-loop far off the course. Course 99 sits outside the worlds, so this look
   sets every hook itself and inherits nothing it does not want. */
const C99_ICON = '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#3d2f8f"/><circle cx="32" cy="32" r="17" fill="none" stroke="#ff5fa2" stroke-width="6"/><circle cx="32" cy="32" r="17" fill="none" stroke="#2ef2ff" stroke-width="2" stroke-dasharray="6 6"/><path d="M14 46 L50 46 L50 38 Z" fill="#ffd66e"/><circle cx="32" cy="15" r="4" fill="#fffdf7"/></svg>';
const C99_NEON = ['#ff5fa2', '#2ef2ff', '#b6ff2e', '#ffd66e', '#a98bff'];
const c99Glow = (color, k = 0.9) => mat(color, { emissive: color, emissiveIntensity: k, roughness: 0.4 });
const c99Chrome = () => mat('#e4ebf5', { metalness: 0.35, roughness: 0.22 });
/* scenery, all low and chunky: a striped traffic pylon, a chrome barrel with a neon band, a
   little stunt kicker, a floodlight mast */
function c99Prop(r) {
  const g = new THREE.Group(), k = r(), neon = C99_NEON[Math.floor(r() * C99_NEON.length)];
  if (k < 0.3) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.36, 12), mat('#ff8a3d', { roughness: 0.6 })); cone.position.y = 0.2; cone.castShadow = true;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.06, 12), mat('#fffdf7')); band.position.y = 0.2;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.3), mat('#2a2050')); foot.position.y = 0.02;
    g.add(cone, band, foot);
  } else if (k < 0.55) {
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.36, 18), c99Chrome()); barrel.position.y = 0.18; barrel.castShadow = true;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.025, 8, 24), c99Glow(neon)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.24;
    g.add(barrel, ring);
  } else if (k < 0.8) {
    /* a striped stunt kicker: a wedge with candy stripes */
    const shape = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(0.6, 0), new THREE.Vector2(0.6, 0.22)]);
    const wedge = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.36, bevelEnabled: false }), mat('#ffd66e', { roughness: 0.6 }));
    wedge.position.set(-0.3, 0, -0.18); wedge.castShadow = true; g.add(wedge);
    for (let i = 0; i < 3; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.012, 0.37), mat('#ff5fa2'));
      const u = 0.12 + i * 0.17; s.position.set(-0.3 + u, u * 0.22 / 0.6 + 0.008, 0); s.rotation.z = Math.atan2(0.22, 0.6); g.add(s);
    }
  } else {
    /* a floodlight mast: slim chrome pole, a glowing head */
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.3, 8), c99Chrome()); pole.position.y = 0.65; pole.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.1), c99Glow('#fff4c2', 1.2)); head.position.y = 1.32;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.06, 12), mat('#2a2050')); base.position.y = 0.03;
    g.add(pole, head, base);
  }
  return g;
}
/* bumpers: a chrome drum with a glowing candy ring */
function c99Post(p) {
  const g = new THREE.Group(), top = p.top || 0.22;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, top, 24), c99Chrome()); drum.position.y = top / 2; drum.castShadow = true;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(p.r, 0.03, 10, 28), c99Glow(p.e > 1 ? '#ff5fa2' : '#2ef2ff')); ring.rotation.x = Math.PI / 2; ring.position.y = top * 0.6;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.6, p.r * 0.6, 0.03, 20), c99Glow('#ffd66e', 0.6)); cap.position.y = top + 0.015;
  g.add(drum, ring, cap);
  return g;
}
WORLD_LOOK[99] = {
  /* the white ball reads at 10:1 on the violet felt, 3.5:1 on the cyan ice, 4:1 on the sand */
  felt: '#3d2f8f', wall: '#ff5fa2', ground: '#1d1440', sky: ['#2a1660', '#ff9a6b'], fog: true, flag: '#b6ff2e', icon: C99_ICON,
  sand: '#b86a2a', ice: '#2a8fbf', mud: '#5a3b2a', fast: '#6b3fd0', water: '#2a4dff', push: '#d13b7a', skirt: '#4a2380', tube: '#ffd66e',
  jingle: [659, 831, 988, 1319, 1661],
  prop: c99Prop,
  post: c99Post,
  decor(group, h) {
    /* tidy the scenery: nothing tall near the course, nothing in the camera's line behind the tee */
    const t = h.aim0 !== undefined ? h.aim0 * Math.PI / 180 : Math.atan2(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]), ux = Math.sin(t), uz = Math.cos(t);
    const edges = h.segs.slice();
    for (const f of h.floors) f.forEach((p, i) => { const q = f[(i + 1) % f.length]; edges.push([p[0], p[1], q[0], q[1]]); });
    const gap = (x, z) => Math.min(...edges.map(s => { const c = closestOnSeg(s[0], s[1], s[2], s[3], x, z); return Math.hypot(x - c[0], z - c[1]); }));
    for (const o of group.children.slice()) {
      if (!o.userData.prop) continue;
      const x = o.position.x, z = o.position.z, along = (x - h.tee[0]) * ux + (z - h.tee[1]) * uz, lat = Math.abs((x - h.tee[0]) * uz - (z - h.tee[1]) * ux);
      const tall = o.children.some(c => c.position.y > 0.6);
      if ((tall && gap(x, z) < 1.4) || (along > -4 && along < 0.6 && lat < 1.6)) { group.remove(o); disposeGroup(o); }
    }
    /* the giant chrome loop-the-loop, far beyond the cup, with neon ribs */
    const B = holeBounds(h), loop = new THREE.Group();
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.16, 12, 48), c99Chrome()); hoop.position.y = 2.3; hoop.castShadow = true; loop.add(hoop);
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.4), c99Glow(C99_NEON[i % C99_NEON.length]));
      rib.position.set(Math.sin(a) * 2.2, 2.3 + Math.cos(a) * 2.2, 0); loop.add(rib);
    }
    for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 1.2), mat('#2a2050')); leg.position.set(s * 1.2, 0.15, 0); loop.add(leg); }
    const far = Math.max(B.x1 - B.x0, B.z1 - B.z0) / 2 + 6;
    loop.position.set(B.cx + ux * far, 0, B.cz + uz * far); loop.rotation.y = t + Math.PI / 2;
    loop.userData.c99spin = true; group.add(loop);
  },
  tick(group, dt, t) {
    if (reducedMotion()) return;
    /* the neon ribs chase round the loop */
    for (const o of group.children) if (o.userData.c99spin) o.children.forEach((c, i) => { if (c.material && c.material.emissive && i > 0) c.material.emissiveIntensity = 0.5 + 0.5 * Math.max(0, Math.sin(t * 3 - i * 0.6)); });
  },
};

/* ---- what moves in the arcade (see MOVER_LOOKS in game.js) ---- */
{
  const chrome = () => metalOf('#d8dcec', 0.14, { metalness: 0.85 }), neon = c => litOf(c, 0.95), plastic = (c, r = 0.16) => paintOf(c, r), rubber = c => mat(c, { roughness: 0.75 }), dark = () => paintOf('#1b1638', 0.3), star = (R, r) => Array.from({ length: 10 }, (_, j) => { const a = j * Math.PI / 5, e = j % 2 ? r : R; return [Math.sin(a) * e, Math.cos(a) * e]; });
  Object.assign(MOVER_LOOKS, {
    /* a sign on the move: neon arrows in a chrome tray */
    neonsign(m) {
      const k = moverKit(), L = m.len, c = chrome(), d = dark(), n = Math.max(2, Math.round(L * 2 / 0.14)), w = (L * 2 - 0.05) / n, C = ['#ff2f8a', '#19d8ff', '#b6ff2e'].map(neon);
      k.box(d, 0.074, 0.2, L * 2 - 0.02, 0.006, [0, 0.114, 0]); for (const y of [0.016, 0.218]) k.box(c, 0.1, 0.03, L * 2 - 0.002, 0.01, [0, y, 0]); for (const e of [-1, 1]) k.box(c, 0.1, 0.22, 0.026, 0.01, [0, 0.116, e * (L - 0.013)]);
      for (const x of [-1, 1]) { for (let i = 0; i < n; i++) { const z = -L + 0.025 + (i + 0.5) * w, s = w * 0.3; k.wire(C[i % 3], [[x * 0.042, 0.176, z - s], [x * 0.042, 0.146, z], [x * 0.042, 0.116, z + s], [x * 0.042, 0.086, z], [x * 0.042, 0.056, z - s]], 0.0075, 26, 7); } } const q = Math.round(L * 2 / 0.05); for (let i = 0; i < q; i++) k.ball(i % 2 ? neon('#ffd84a') : neon('#ff2f8a'), 0.011, [0, 0.237, -L + (i + 0.5) * L * 2 / q], [1, 0.8, 1], 10); return k.done();
    },
    /* a pinball flipper, rubber band and all */
    flipper(m) {
      const k = moverKit(), L = m.len, b = plastic('#fff6e8'), r = rubber('#ff2f6a'), c = chrome(), a = plastic('#ffc83a'), out = (R0, R1, g) => { const P = []; for (let i = 0; i <= 14; i++) { const t = Q90 + i / 14 * Math.PI; P.push([Math.sin(t) * (R0 + g), Math.cos(t) * (R0 + g)]); } for (let i = 0; i <= 14; i++) { const t = -Q90 + i / 14 * Math.PI; P.push([Math.sin(t) * (R1 + g), L - R1 - 0.004 + Math.cos(t) * (R1 + g)]); } return P; };
      const flat = (m2, P, y0, y1, e) => k.add(m2, gearPlan(P.map(([x, z]) => [x, -z]), y1 - y0, e, [], 0, true), [0, y0, 0], [-Q90, 0, 0]);
      flat(b, out(0.056, 0.04, 0), 0.004, 0.118, 0.006); flat(r, out(0.056, 0.04, 0.0065), 0.03, 0.082, 0.004); flat(a, out(0.034, 0.02, 0), 0.118, 0.126, 0.002); k.rod(c, 0.03, 0.03, 0.15, [0, 0.076, 0], 'y', 30); k.rod(c, 0.02, 0.014, 0.016, [0, 0.158, 0], 'y', 6); k.add(neon('#ff2f8a'), gearPlan(star(0.034, 0.015), 0.006, 0.001, [], 0, true), [0, 0.126, L * 0.52], [-Q90, 0, 0]); k.add(neon('#19d8ff'), gearPlan(star(0.022, 0.01), 0.006, 0.001, [], 0, true), [0, 0.126, L * 0.76], [-Q90, 0, 0]); return k.done();
    },
    /* a pop bumper that pops: skirt, lamp ring, a starred cap */
    popper(m) {
      const g = new THREE.Group(), all = new THREE.Group(), r = m.r, k = moverKit(), w = plastic('#fff6e8'), p = plastic('#ff2f8a'), c = chrome(), y = neon('#ffd84a'), b = neon('#19d8ff');
      k.spin(p, [[r * 0.7, 0], [r * 0.99, 0], [r * 0.99, r * 0.42], [r * 0.9, r * 0.52], [r * 0.66, r * 0.56]], undefined, undefined, undefined, 48); k.ringed(rubber('#19d8ff'), r * 0.95, r * 0.06, [0, r * 0.27, 0], [Q90, 0, 0]); k.rod(w, r * 0.64, r * 0.64, r * 0.8, [0, r * 0.94, 0], 'y', 40); for (let i = 0; i < 10; i++) { k.turn(i * Math.PI / 5); k.box(i % 2 ? b : y, r * 0.16, r * 0.5, r * 0.04, 0.002, [0, r * 0.94, r * 0.64]); } k.turn(0); k.ringed(c, r * 0.7, r * 0.05, [0, r * 0.6, 0], [Q90, 0, 0]);
      k.spin(p, [[r * 0.62, r * 1.3], [r * 0.93, r * 1.36], [r * 0.96, r * 1.46], [r * 0.7, r * 1.66], [r * 0.3, r * 1.75], [0, r * 1.77]], undefined, undefined, undefined, 48); k.add(w, gearPlan(star(r * 0.52, r * 0.24), r * 0.1, 0.001, [], 0, true), [0, r * 1.7, 0], [-Q90, 0, 0]); k.ball(neon('#ff5a3a'), r * 0.15, [0, r * 1.82, 0], [1, 0.7, 1], 14); for (let i = 0; i < 10; i++) k.ball(y, r * 0.055, [Math.sin(i * 0.628 + 0.31) * r * 0.88, r * 1.5, Math.cos(i * 0.628 + 0.31) * r * 0.88], undefined, 9);
      all.add(k.done()); g.add(all); moverRise(g, all, r * 2.1); const q = moverKit(); q.ringed(c, r * 1.06, r * 0.05, [0, r * 0.03, 0], [Q90, 0, 0]); q.add(dark(), new THREE.CircleGeometry(r * 1.05, 34), [0, 0.003, 0], [-Q90, 0, 0]); g.add(q.done()); return g;
    },
    /* a stunt fan: chrome blades, neon edges, a mirror ball for a hub */
    fan(m) {
      const g = new THREE.Group(), k = moverKit(), L = m.len, n = m.blades || 1, c = chrome(), C = ['#19d8ff', '#ff2f8a', '#b6ff2e', '#ffd84a'].map(neon), d = dark();
      for (let b = 0; b < n; b++) { k.turn(b * Math.PI / n); k.box(d, 0.084, 0.088, L * 2 - 0.02, 0.012, [0, 0.058, 0]); for (const x of [-1, 1]) { k.box(c, 0.02, 0.05, L * 2 - 0.01, 0.006, [x * 0.04, 0.05, 0]); k.rod(C[b % 4], 0.008, 0.008, L * 2 - 0.04, [x * 0.036, 0.103, 0], 'z', 10); } for (const e of [-1, 1]) { k.box(C[(b + 1) % 4], 0.098, 0.096, 0.03, 0.012, [0, 0.056, e * (L - 0.016)]); for (let i = 0; i < 3; i++) k.flank(C[(b + 2) % 4], [[-0.03, 0], [0, 0.03], [0.03, 0], [0, 0.012]].map(([z, y]) => [e * (L * (0.38 + i * 0.17) + y), z]), 0, 0.004, 0.0005); } }
      k.turn(0); k.rod(c, 0.085, 0.075, 0.12, [0, 0.062, 0], 'y', 36); k.ringed(C[1], 0.08, 0.008, [0, 0.112, 0], [Q90, 0, 0]); g.add(k.done()); const b = moverKit(), f = metalOf('#f2f4ff', 0.08, { flatShading: true, metalness: 0.9 }); b.add(f, new THREE.SphereGeometry(0.068, 18, 11), [0, 0, 0]); moverPart(g, b, [0, 0.196, 0]).userData.ch = { ry: [0, -2.4] }; return g;
    },
    /* a dodgem doing its laps: fat bumper, chrome trim, nobody at the wheel */
    dodgem(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, col = ['#ff3f7a', '#19a8ff', '#ffb52a'][Math.floor(Math.abs(m.x * 3 + m.z)) % 3], b = plastic(col), c = chrome(), d = dark(), t = rubber('#2a2540'), se = plastic('#fff0dc', 0.5);
      k.skin(t, 8, 56, (v, a) => { const e = v * Math.PI * 2; return [Math.sin(a) * (0.86 + Math.cos(e) * 0.13) * r * (1 - 0.06 * Math.abs(Math.cos(a)) ** 8), r * (0.3 + Math.sin(-e) * 0.2), Math.cos(a) * (0.86 + Math.cos(e) * 0.13) * r]; }); k.ringed(c, r * 0.9, r * 0.035, [0, r * 0.51, 0], [Q90, 0, 0]); k.spin(b, [[r * 0.84, r * 0.14], [r * 0.88, r * 0.5], [r * 0.8, r * 0.72], [r * 0.62, r * 0.8], [r * 0.56, r * 0.6], [0, r * 0.56]]); k.lump(b, 12, () => r, [0, r * 0.52, r * 0.44], undefined, [0.54, 0.44, 0.48]); k.box(c, r * 0.06, r * 0.04, r * 0.66, r * 0.015, [0, r * 0.94, r * 0.5], [0.2, 0, 0]);
      k.box(se, r * 0.76, r * 0.2, r * 0.42, r * 0.08, [0, r * 0.68, -r * 0.32]); k.box(se, r * 0.8, r * 0.62, r * 0.18, r * 0.08, [0, r * 0.98, -r * 0.58], [-0.18, 0, 0]); k.ringed(d, r * 0.17, r * 0.035, [0, r * 1.06, r * 0.02], [-0.9, 0, 0]); k.limb(c, [0, r * 0.8, r * 0.2], [0, r * 1.05, r * 0.03], r * 0.03); for (const s of [-1, 1]) { k.ball(neon('#ffe9a8'), r * 0.12, [s * r * 0.3, r * 0.66, r * 0.86], [1, 1, 0.6], 14); k.ringed(c, r * 0.125, r * 0.025, [s * r * 0.3, r * 0.66, r * 0.87]); k.flank(neon('#19d8ff'), [[-0.5, 0.6], [0.1, 0.66], [-0.05, 0.56], [0.4, 0.62], [-0.2, 0.5], [-0.08, 0.6]].map(([z, y]) => [z * r, y * r]), s * r * 0.855 - 0.002, s * r * 0.855 + 0.002, 0.0005); }
      k.rod(c, r * 0.035, r * 0.028, r * 1.3, [0, r * 1.45, -r * 0.68], 'y', 10); k.box(c, r * 0.3, r * 0.04, r * 0.08, r * 0.01, [0, r * 2.1, -r * 0.68]); g.add(k.done()); const f = moverKit(); f.add(neon('#ffd84a'), new THREE.OctahedronGeometry(r * 0.12, 0), [0, 0, 0]); f.add(neon('#19d8ff'), new THREE.OctahedronGeometry(r * 0.09, 0), [0, r * 0.05, 0], [0.6, 0.4, 0.5]); moverPart(g, f, [0, r * 2.2, -r * 0.68]).userData.ch = { ry: [0, 9], py: [r * 2.2, 0, r * 0.03, 23, 0] }; return g;
    },
    /* an air-hockey mallet sliding on its cushion, a puck of light under it */
    mallet(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, b = plastic('#ffc83a'), c = chrome(), p = neon('#ff2f8a'), q = neon('#19d8ff');
      k.spin(q, [[r * 0.9, r * 0.02], [r * 0.92, r * 0.05], [r * 0.9, r * 0.08]]); k.spin(b, [[r * 0.86, r * 0.06], [r * 0.97, r * 0.09], [r * 0.99, r * 0.18], [r * 0.99, r * 0.5], [r * 0.94, r * 0.58], [r * 0.82, r * 0.58], [r * 0.72, r * 0.34], [r * 0.36, r * 0.32], [r * 0.32, r * 0.5], [r * 0.3, r * 1.0], [r * 0.38, r * 1.16], [r * 0.38, r * 1.34], [r * 0.26, r * 1.46], [0, r * 1.5]], undefined, undefined, undefined, 52); k.ringed(p, r * 0.985, r * 0.045, [0, r * 0.33, 0], [Q90, 0, 0]); k.ringed(c, r * 0.88, r * 0.035, [0, r * 0.59, 0], [Q90, 0, 0]); k.ringed(p, r * 0.37, r * 0.04, [0, r * 1.25, 0], [Q90, 0, 0]); k.add(c, gearPlan(star(r * 0.2, r * 0.09), r * 0.04, 0.0005, [], 0, true), [0, r * 1.49, 0], [-Q90, 0, 0]); for (let i = 0; i < 8; i++) k.ball(q, r * 0.05, [Math.sin(i * 0.785) * r * 0.54, r * 0.34, Math.cos(i * 0.785) * r * 0.54], undefined, 9);
      moverPart(g, k).userData.ch = { ry: [0, 1.3] }; return g;
    },
  });
}
