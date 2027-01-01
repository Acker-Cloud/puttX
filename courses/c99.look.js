/* COSMIC, the bonus nine: an arcade in the dark. The holes are its machines; round them stand rows of cabinets with
   their screens on, giant joysticks, stacks of tokens and pixel hearts. The game plays it in black light
   (`isNeon`), so the colours here are what the night starts from. Course 99 sits outside the worlds, so this look
   sets every hook itself and inherits nothing it does not want. */
const C99_ICON = '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="#3d2f8f"/><circle cx="32" cy="32" r="17" fill="none" stroke="#ff5fa2" stroke-width="6"/><circle cx="32" cy="32" r="17" fill="none" stroke="#2ef2ff" stroke-width="2" stroke-dasharray="6 6"/><path d="M14 46 L50 46 L50 38 Z" fill="#ffd66e"/><circle cx="32" cy="15" r="4" fill="#fffdf7"/></svg>';
const C99_NEON = ['#ff5fa2', '#2ef2ff', '#b6ff2e', '#ffd66e', '#a98bff'];
const c99Glow = (color, k = 0.9) => mat(color, { emissive: color, emissiveIntensity: k, roughness: 0.4 });
const c99Chrome = () => mat('#e4ebf5', { metalness: 0.35, roughness: 0.22 });
/* pixel pictures: one letter a colour, a dot for nothing */
const C99_INK = { p: '#ff2fa8', c: '#19d8ff', g: '#b6ff2e', y: '#ffd84a', w: '#fff6e8', v: '#8b5cff', o: '#ff7a3c' };
const C99_ART = {
  raider: ['..X...X..', '...XXX...', '..XXXXX..', '.XX.X.XX.', '.XXXXXXX.', '..X.X.X..', '.X.....X.'],
  heart: ['.XX...XX.', 'XXXX.XXXX', 'XXXXXXXXX', '.XXXXXXX.', '..XXXXX..', '...XXX...', '....X....'],
  star: ['....X....', '....X....', '..XXXXX..', 'XXXXXXXXX', '..XXXXX..', '..XX.XX..', '.X.....X.'],
};
/* a pixel picture as runs of blocks: s the size of a pixel, d how thick, standing on y0 */
function c99Pixels(k, m, art, s, d, y0, z = 0) {
  art.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === 'X') { let n = 1; while (row[i + n] === 'X') n++; k.add(m, new THREE.BoxGeometry(s * n, s, d), [(i + n / 2 - row.length / 2) * s, y0 + (art.length - j - 0.5) * s, z]); i += n; } });
}
/* four games to have on the screens: raiders, a maze, a racing road, bricks */
const c99Screen = n => canvasTex(96, 72, x => {
  const I = C99_INK, dot = (c, a, b, w = 4, h = 4) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
  x.fillStyle = ['#0b0630', '#050a2e', '#1a0638', '#04142c'][n]; x.fillRect(0, 0, 96, 72);
  if (n === 0) { [I.g, I.c, I.p].forEach((c, j) => { for (let i = 0; i < 5; i++) C99_ART.raider.forEach((row, v) => { for (let u = 0; u < 9; u++) if (row[u] === 'X') dot(c, 10 + i * 16 + u * 1.4, 8 + j * 14 + v * 1.4, 1.5, 1.5); }); }); dot(I.y, 44, 62, 10, 4); dot(I.w, 48, 50, 2, 7); }
  if (n === 1) { x.strokeStyle = I.c; x.lineWidth = 2; for (const [a, b, w, h] of [[5, 5, 86, 62], [16, 15, 24, 12], [56, 15, 24, 12], [36, 34, 24, 12], [14, 36, 12, 22], [70, 36, 12, 22]]) x.strokeRect(a, b, w, h); for (let i = 0; i < 9; i++) dot(I.w, 10 + i * 9, 30, 2, 2); dot(I.y, 46, 53, 7, 7); dot(I.p, 28, 53, 7, 7); dot(I.o, 64, 53, 7, 7); }
  if (n === 2) { x.fillStyle = I.p; x.fillRect(0, 26, 96, 2); x.fillStyle = '#3a2170'; x.beginPath(); x.moveTo(44, 28); x.lineTo(52, 28); x.lineTo(92, 72); x.lineTo(4, 72); x.fill(); for (let i = 0; i < 5; i++) dot(I.y, 47 - i * 0.4, 31 + i * i * 2.2, 2 + i, 3 + i); dot(I.g, 52, 52, 16, 8); dot(I.y, 62, 10, 12, 12); }
  if (n === 3) { [I.p, I.o, I.y, I.g].forEach((c, j) => { for (let i = 0; i < 8; i++) if ((i * 5 + j * 3) % 7) dot(c, 4 + i * 11.2, 6 + j * 6, 10, 5); }); dot(I.c, 38, 64, 20, 4); dot(I.w, 56, 46, 4, 4); }
});
const c99Lit = c => litOf(c, 0.9);
/* an arcade cabinet, 0.92 tall: its sides seen from the flank, a screen, a stick and buttons, a lit marquee, a neon edge */
let c99Screens = null;
function c99Cabinet(i) {
  const k = moverKit(), col = c99Lit(C99_NEON[i % 5]), top = c99Lit(C99_NEON[(i * 3 + 1) % 5]), body = paintOf(['#2b1a6e', '#4a1466', '#123a72'][i % 3], 0.35);
  const side = [[-0.19, 0], [0.17, 0], [0.19, 0.38], [0.24, 0.44], [0.23, 0.5], [0.08, 0.54], [0.04, 0.78], [0.14, 0.82], [0.14, 0.92], [-0.19, 0.92]];
  k.flank(body, side, -0.17, 0.17, 0.004);
  for (const s of [-1, 1]) for (let j = 1; j + 1 < side.length; j++) k.strut(col, [s * 0.178, side[j][1], side[j][0]], [s * 0.178, side[j + 1][1], side[j + 1][0]], 0.008, 0.008, 6);
  const face = (c99Screens = c99Screens || [0, 1, 2, 3].map(c99Screen))[i % 4];
  k.add(new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: face, emissiveIntensity: 1, roughness: 0.3 }), new THREE.PlaneGeometry(0.29, 0.215), [0, 0.665, 0.068], [-0.17, 0, 0]);
  k.box(top, 0.3, 0.07, 0.012, 0.004, [0, 0.87, 0.142]); k.rod(body, 0.007, 0.007, 0.05, [-0.09, 0.53, 0.16], 'y', 8); k.ball(top, 0.018, [-0.09, 0.56, 0.16], undefined, 12); for (let j = 0; j < 3; j++) k.rod(col, 0.014, 0.014, 0.014, [0.02 + j * 0.045, 0.517, 0.17], 'y', 12);
  return k.done();
}
/* loose scenery, all low: giant joysticks, stacks of tokens, pixel hearts and stars */
function c99Prop(r) {
  const k = moverKit(), pick = r(), col = C99_NEON[Math.floor(r() * C99_NEON.length)], other = C99_NEON[Math.floor(r() * C99_NEON.length)], body = paintOf('#2b1a6e', 0.35), glow = c99Lit, out = () => { const g = k.done(); g.userData.lit = true; return g; };
  if (pick < 0.36) {
    k.box(body, 0.42, 0.12, 0.42, 0.03, [0, 0.06, 0]); k.ringed(glow(col), 0.1, 0.012, [-0.05, 0.122, 0], [Q90, 0, 0]); k.limb(metalOf('#d8dcec', 0.14, { metalness: 0.85 }), [-0.05, 0.11, 0], [-0.01, 0.36, 0.05], 0.022); k.ball(glow(other), 0.075, [0, 0.41, 0.06], undefined, 20); for (const z of [-0.09, 0.05]) k.rod(glow(col), 0.035, 0.035, 0.03, [0.13, 0.13, z], 'y', 18);
    return out();
  }
  if (pick < 0.68) {
    const n = 3 + Math.floor(r() * 5), gold = metalOf('#ffc83a', 0.22, { metalness: 0.7 }), rim = glow('#ffd84a');
    for (let i = 0; i < n; i++) { const x = (r() - 0.5) * 0.03, z = (r() - 0.5) * 0.03; k.rod(gold, 0.13, 0.13, 0.034, [x, 0.02 + i * 0.038, z], 'y', 28); k.ringed(rim, 0.131, 0.005, [x, 0.02 + i * 0.038, z], [Q90, 0, 0]); }
    k.add(rim, new THREE.CylinderGeometry(0.06, 0.06, 0.006, 4), [0, 0.02 + n * 0.038 - 0.019, 0]); return out();
  }
  const heart = pick < 0.86; k.box(body, 0.2, 0.04, 0.12, 0.01, [0, 0.02, 0]); k.rod(body, 0.012, 0.012, 0.22, [0, 0.14, 0], 'y', 8); c99Pixels(k, glow(heart ? '#ff2fa8' : '#ffd84a'), heart ? C99_ART.heart : C99_ART.star, 0.042, 0.05, 0.24);
  const g = out(); g.userData.face = true; return g;
}
/* posts: a pop bumper with a glowing candy ring, a plinko pin with a lit head, and the last boss's core */
function c99Post(p) {
  const k = moverKit(), top = p.top || 0.22, r = p.r;
  if (p.look === 'pin') { k.rod(metalOf('#d8dcec', 0.14, { metalness: 0.85 }), r, r, top - 0.03, [0, (top - 0.03) / 2, 0], 'y', 16); k.ball(litOf(['#19d8ff', '#ff2fa8', '#b6ff2e'][Math.round(p.z / 0.6) % 3], 0.95), r * 1.15, [0, top - 0.02, 0], undefined, 14); return k.done(); }
  if (p.look === 'core') {
    /* a plasma ball in a crown of chrome claws, one eye open whichever way you come at it */
    const chrome = metalOf('#d8dcec', 0.14, { metalness: 0.85 }), hot = litOf('#ff2fa8', 1), dark = paintOf('#150d33', 0.3);
    k.spin(dark, [[r, 0], [r, 0.1], [r * 0.86, 0.14], [r * 0.5, 0.16]], undefined, undefined, undefined, 40); k.ringed(litOf('#19d8ff', 1), r * 0.99, 0.012, [0, 0.07, 0], [Q90, 0, 0]); k.ball(hot, r * 0.72, [0, 0.27, 0], undefined, 28);
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, s = Math.sin(a), c = Math.cos(a), q = (d, y) => [s * d, y, c * d]; k.wire(chrome, [q(r * 0.92, 0.12), q(r * 0.96, 0.24), q(r * 0.78, 0.37), q(r * 0.42, 0.43)], 0.016, 14, 8); k.ball(litOf('#fff6e8', 1), r * 0.2, [Math.sin(a + 0.52) * r * 0.62, 0.3, Math.cos(a + 0.52) * r * 0.62], undefined, 14); k.ball(dark, r * 0.1, [Math.sin(a + 0.52) * r * 0.77, 0.3, Math.cos(a + 0.52) * r * 0.77], undefined, 12); }
    return k.done();
  }
  k.rod(c99Chrome(), r, r, top, [0, top / 2, 0], 'y', 28); k.ringed(c99Glow(p.e > 1 ? '#ff5fa2' : '#2ef2ff'), r, 0.03, [0, top * 0.6, 0], [Q90, 0, 0]); k.rod(c99Glow('#ffd66e', 0.6), r * 0.6, r * 0.6, 0.03, [0, top + 0.015, 0], 'y', 22);
  return k.done();
}
WORLD_LOOK[99] = {
  /* the white ball reads at 10:1 on the violet felt, 3.5:1 on the cyan ice, 4:1 on the sand */
  felt: '#3d2f8f', wall: '#ff5fa2', ground: '#1d1440', sky: ['#2a1660', '#ff9a6b'], fog: true, flag: '#b6ff2e', icon: C99_ICON,
  sand: '#b86a2a', ice: '#2a8fbf', mud: '#5a3b2a', fast: '#6b3fd0', water: '#2a4dff', push: '#d13b7a', skirt: '#4a2380', tube: '#ffd66e',
  jingle: [659, 831, 988, 1319, 1661],
  prop: c99Prop,
  post: c99Post,
  decor(group, h) {
    /* tidy the scenery: nothing in the camera's line behind the tee */
    const t = h.aim0 !== undefined ? h.aim0 * Math.PI / 180 : Math.atan2(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]), ux = Math.sin(t), uz = Math.cos(t);
    const edges = h.segs.slice();
    for (const f of h.floors) f.forEach((p, i) => { const q = f[(i + 1) % f.length]; edges.push([p[0], p[1], q[0], q[1]]); });
    const gap = (x, z) => Math.min(...edges.map(s => { const c = closestOnSeg(s[0], s[1], s[2], s[3], x, z); return Math.hypot(x - c[0], z - c[1]); }));
    for (const o of group.children.slice()) {
      if (!o.userData.prop) continue;
      const x = o.position.x, z = o.position.z, along = (x - h.tee[0]) * ux + (z - h.tee[1]) * uz, lat = Math.abs((x - h.tee[0]) * uz - (z - h.tee[1]) * ux);
      if (along > -4 && along < 0.6 && lat < 1.6) { group.remove(o); disposeGroup(o); continue; }
      if (o.userData.face) o.rotation.y = Math.atan2(h.cup[0] - x, h.cup[1] - z);   /* a heart or a star turns to the green */
    }
    /* the arcade: cabinets in rows of three down either side and a row across the far end, screens to the course, well clear of the camera */
    const B = holeBounds(h); let n = 0;
    const stand = (x, z, yaw) => { if (gap(x, z) < 2) return; const c = c99Cabinet(n++); c.position.set(x, 0, z); c.rotation.y = yaw; group.add(c); for (const o of group.children.slice()) if (o.userData.prop && Math.hypot(o.position.x - x, o.position.z - z) < 0.5) { group.remove(o); disposeGroup(o); } };
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) if (i % 4 < 3) stand(s > 0 ? B.x1 + 2.2 : B.x0 - 2.2, B.z0 + 1.6 + i * 0.5, -s * Q90);
    for (let i = -3; i <= 3; i++) if (i % 2 || !i) stand(B.cx + i * 0.5, B.z1 + 2.2, Math.PI);
    /* the giant chrome loop-the-loop, far beyond the cup, with neon ribs */
    const loop = new THREE.Group();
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
    /* a raider: a pixel monster riding a hover plate, one colour a rank */
    raider(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, col = ['#b6ff2e', '#19d8ff', '#ff2fa8'][Math.max(0, Math.round(m.az - 2.5)) % 3];
      k.spin(dark(), [[r * 0.8, 0.004], [r, 0.02], [r, 0.05], [r * 0.7, 0.066], [0, 0.066]], undefined, undefined, undefined, 40); k.ringed(neon(col), r * 0.985, 0.008, [0, 0.036, 0], [Q90, 0, 0]); k.ringed(chrome(), r * 0.62, 0.006, [0, 0.067, 0], [Q90, 0, 0]); g.add(k.done());
      const b = moverKit(); b.turn(Q90); c99Pixels(b, neon(col), C99_ART.raider, r * 0.23, r * 0.42, 0); b.box(dark(), r * 1.1, r * 0.66, r * 0.2, 0.002, [0, r * 0.86, 0]); moverPart(g, b, [0, 0.082, 0]).userData.ch = { py: [0.082, 0, 0.008, 5.3, m.ax * 2] }; return g;
    },
    /* the mother ship: a saucer with a ring of lamps and somebody small under the glass */
    mothership(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, lamp = ['#ffd84a', '#ff2fa8', '#19d8ff'].map(neon);
      k.spin(chrome(), [[r * 0.5, 0.012], [r * 0.98, 0.05], [r, 0.07], [r * 0.96, 0.09], [r * 0.56, 0.15], [r * 0.5, 0.155], [0, 0.155]], undefined, undefined, undefined, 52); k.ringed(neon('#ff2fa8'), r * 0.99, 0.009, [0, 0.07, 0], [Q90, 0, 0]); for (let i = 0; i < 15; i++) { const a = i * Math.PI / 7.5; k.ball(lamp[i % 3], r * 0.075, [Math.sin(a) * r * 0.76, 0.123, Math.cos(a) * r * 0.76], undefined, 10); }
      moverPart(g, k).userData.ch = { ry: [0, 1.7] }; const q = moverKit(); q.turn(Q90); c99Pixels(q, neon('#b6ff2e'), C99_ART.raider, r * 0.075, r * 0.12, 0.155); q.ringed(chrome(), r * 0.46, 0.008, [0, 0.158, 0], [Q90, 0, 0]); q.add(new THREE.MeshStandardMaterial({ color: '#9fe8ff', transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false }), new THREE.SphereGeometry(r * 0.46, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), [0, 0.155, 0]); g.add(q.done()); return g;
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
