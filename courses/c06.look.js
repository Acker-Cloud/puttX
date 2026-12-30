/* world 6, volcano: dark basalt walls, ash-green felt, orange lava, a smoky red-orange sky,
   hexagonal basalt columns, rolling boulders, a smoking volcano on the skyline and slow embers. */
const VOLCANO_SVG = '<svg viewBox="0 0 64 64"><circle cx="24" cy="12" r="6" fill="#cfc0a6"/><circle cx="34" cy="8" r="5" fill="#cfc0a6"/>' +
  '<path d="M6 56 L24 22 H40 L58 56 Z" fill="#6e5233"/><path d="M24 22 H40 L37 30 L33 26 L30 34 L27 27 Z" fill="#f0642c"/>' +
  '<rect x="4" y="54" width="56" height="6" rx="3" fill="#4a3826"/></svg>';
function v6Basalt(p) {
  const g = new THREE.Group(), top = p.top || 0.3;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r * 1.06, top, 6), mat('#4b4650', { roughness: 0.85, flatShading: true }));
  col.position.y = top / 2; col.castShadow = true;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.96, p.r, 0.03, 6), mat('#6c6672', { roughness: 0.8, flatShading: true }));
  cap.position.y = top + 0.015;
  g.add(col, cap); return g;
}
/* a steam vent: a bumper with a basalt drum of true radius, a glowing throat and a hot rim up top */
function v6Vent(p) {
  const g = new THREE.Group(), top = p.top || 0.3;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, top, 20), mat('#4b4650', { roughness: 0.85 })); drum.position.y = top / 2; drum.castShadow = true;
  const band = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 1.02, p.r * 1.02, 0.05, 20), mat('#ffd66e', { roughness: 0.6 })); band.position.y = top * 0.72;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(p.r * 0.8, p.r * 0.2, 8, 20), mat('#6c6672', { roughness: 0.8 })); rim.rotation.x = Math.PI / 2; rim.position.y = top;
  const throat = new THREE.Mesh(new THREE.CircleGeometry(p.r * 0.72, 18), new THREE.MeshBasicMaterial({ color: 0xff7a2e, toneMapped: false })); throat.rotation.x = -Math.PI / 2; throat.position.y = top + 0.004;
  g.add(drum, band, rim, throat); return g;
}
const v6Rock = (r, s, color) => rockMesh(s, Math.floor(r() * 1e6), mat(color, { roughness: 1, flatShading: true }), 0.8);
function v6Prop(r) {
  const g = new THREE.Group(), k = r();
  if (k < 0.55) {
    const s = 0.16 + r() * 0.16, m = v6Rock(r, s, r() < 0.5 ? '#3e3a40' : '#57504f'); m.position.y = s * 0.4; g.add(m); g.userData.prop = s * 1.2;
  } else if (k < 0.8) {
    for (let i = 0; i < 3; i++) { const s = 0.06 + r() * 0.08, m = v6Rock(r, s, '#4b4650'); m.position.set((r() - 0.5) * 0.4, s * 0.4, (r() - 0.5) * 0.4); g.add(m); }
    const glow = new THREE.Mesh(new THREE.CircleGeometry(0.12, 12), new THREE.MeshBasicMaterial({ color: 0xff7a2e, toneMapped: false }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = 0.01; g.add(glow); g.userData.prop = 0.36;
  } else {
    const n = 2 + Math.floor(r() * 3);
    for (let i = 0; i < n; i++) {
      const hgt = 0.25 + r() * 0.5, c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, hgt, 6), mat('#4b4650', { roughness: 0.85, flatShading: true }));
      c.position.set((i % 2) * 0.19 - 0.1, hgt / 2, Math.floor(i / 2) * 0.17 - 0.08); c.castShadow = true; g.add(c);
    }
    g.userData.prop = 0.34;
  }
  return g;
}
WORLD_LOOK[6] = {
  /* felt and mud are dark enough that the white ball reads at well over 3:1; lava is the water hazard */
  felt: '#4f7254', wall: '#625c68', ground: '#2f2729', skirt: '#2c282d', sky: ['#5c2a2a', '#f0a066'], fog: true,
  sand: '#7a6a5c', mud: '#4e3426', water: '#f0642c', ice: '#6fa8c0', fast: '#5d5560', push: '#f08a3c', tube: '#f0642c',
  flag: '#ffd66e', icon: VOLCANO_SVG,
  jingle: [392, 494, 587, 740, 988],
  prop: v6Prop,
  post: p => p.look === 'basalt' ? v6Basalt(p) : p.look === 'vent' ? v6Vent(p) : defaultPost(p, lookOf(6)),
  decor(group, h) {
    const B = holeBounds(h), far = B.z1 + 22;
    /* the volcano on the skyline, well past the back of the hole */
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 13, 9, 9, 1, true), mat('#4a3c3a', { roughness: 1, flatShading: true }));
    cone.position.set(B.cx, 4.3, far);
    const lava = new THREE.Mesh(new THREE.CircleGeometry(3.1, 9), new THREE.MeshBasicMaterial({ color: 0xff6a24, toneMapped: false }));
    lava.rotation.x = -Math.PI / 2; lava.position.set(B.cx, 8.6, far);
    const smoke = new THREE.Group(), puff = mat('#8a7a76', { roughness: 1, flatShading: true, transparent: true, opacity: 0.75 });
    for (let i = 0; i < 6; i++) { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4 + i * 0.35, 0), puff); s.position.set(B.cx + i * 0.9 - 1.5, 10 + i * 1.6, far + i * 0.4); smoke.add(s); }
    group.add(cone, lava, smoke);
    /* scenery stays tidy: no prop touching another, a wall, or the camera's view from the tee */
    const a0 = (h.aim0 !== undefined ? h.aim0 : Math.atan2(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]) * 180 / Math.PI) * Math.PI / 180;
    const camX = h.tee[0] - Math.sin(a0) * 1.8, camZ = h.tee[1] - Math.cos(a0) * 1.8, kept = [];
    for (const o of group.children) {
      const rad = o.userData.prop;
      if (rad === undefined) continue;
      const x = o.position.x, z = o.position.z;
      if (Math.hypot(x - h.tee[0], z - h.tee[1]) < 3 || Math.hypot(x - camX, z - camZ) < 2.6
        || h.segs.some(q => { const c = closestOnSeg(q[0], q[1], q[2], q[3], x, z); return Math.hypot(x - c[0], z - c[1]) < rad + 0.2; })
        || h.floors.some(f => f.some((p, i) => { const q = f[(i + 1) % f.length], c = closestOnSeg(p[0], p[1], q[0], q[1], x, z); return Math.hypot(x - c[0], z - c[1]) < rad + 0.2; }))
        || kept.some(k => Math.hypot(x - k.x, z - k.z) < rad + k.rad + 0.12)) { o.visible = false; continue; }
      kept.push({ x, z, rad });
    }
    /* embers drifting up around the course */
    const n = 160, pos = new Float32Array(n * 3), r = rng32(66);
    for (let i = 0; i < n; i++) {
      /* only in a ring around the hole, never over the playing surface or in front of the camera */
      const a = r() * Math.PI * 2, d = B.ext + 1.5 + r() * 6;
      pos[i * 3] = B.cx + Math.sin(a) * d; pos[i * 3 + 1] = 0.3 + r() * 4.7; pos[i * 3 + 2] = B.cz + Math.abs(Math.cos(a)) * d;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffa040, size: 0.035, transparent: true, opacity: 0.8, depthWrite: false }));
    group.add(pts); group.userData.embers = pts; group.userData.crater = lava; group.userData.smoke = smoke;
    /* lava pools glow a little */
    const glow = [];
    group.traverse(o => { if (o.isMesh && o.material && o.material.color && o.material.color.getHexString() === 'f0642c') { o.material.emissive.set('#b8360a'); o.material.emissiveIntensity = 0.55; glow.push(o.material); } });
    group.userData.glow = glow;
  },
  tick(group, dt, t) {
    if (reducedMotion()) return;
    const pts = group.userData.embers, lava = group.userData.crater, smoke = group.userData.smoke;
    if (lava) lava.material.color.setRGB(1, 0.38 + 0.08 * Math.sin(t * 1.3), 0.12);
    if (smoke) smoke.rotation.y = Math.sin(t * 0.1) * 0.05;
    for (const m of group.userData.glow || []) m.emissiveIntensity = 0.5 + 0.12 * Math.sin(t * 1.7);
    if (!pts) return;
    const a = pts.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { let y = a.getY(i) + dt * 0.25; if (y > 5) y -= 4.7; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(y * 1.7 + i) * dt * 0.03); }
    a.needsUpdate = true;
  },
};

/* ---- what moves on the volcano (see MOVER_LOOKS in game.js) ---- */
{
  const crust = (c = '#3a3230') => mat(c, { roughness: 0.96, flatShading: true }), hot = (c = '#ff6a1c', k = 1.9) => litOf(c, k), white = () => litOf('#ffd24a', 2.1), glassy = () => paintOf('#17131b', 0.05);
  /* a crust broken into plates: how far (0 to 1) a direction is from the nearest crack */
  const plates = (n, seed, wide) => { const r = rng32(seed), P = []; for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996 + r() * 0.8, s = Math.sqrt(1 - y * y); P.push([Math.cos(a) * s, y + (r() - 0.5) * 0.3, Math.sin(a) * s]); } const w = lumpNoise(seed); return (x, y, z) => { const j = 0.14 * (w(x * 4, y * 4, z * 4) - 0.5); let a = 9, b = 9; for (const [p, q, t] of P) { const d = Math.sqrt((x + j - p) ** 2 + (y - j - q) ** 2 + (z + j - t) ** 2); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return Math.min(1, (b - a) / wide); }; };
  Object.assign(MOVER_LOOKS, {
    /* a bomb out of the crater: a cooled crust in plates, split along its seams, still molten inside */
    lavaball(m) {
      const g = new THREE.Group(), k = moverKit(), R = m.r, f = rockRadius(23, { cuts: 13, deep: 0.88, grain: 0.05 }), c = plates(17, 6, 0.13);
      k.lump(crust(), 30, (x, y, z) => { const d = c(x, y, z); return R * f(x, y, z) * (d < 1 ? 0.86 + 0.14 * d * d * (3 - 2 * d) : 1); }, [0, 0, 0]); k.lump(hot(), 14, (x, y, z) => R * f(x, y, z) * 0.905, [0, 0, 0]);
      const q = rng32(3), e = crust('#5a4a44'); for (let i = 0; i < 16; i++) { const y = q() * 2 - 1, a = q() * 6.3, s = Math.sqrt(1 - y * y), x = Math.cos(a) * s, z = Math.sin(a) * s; if (c(x, y, z) < 1) continue; const w = R * f(x, y, z) * 0.98; k.rock(e, R * (0.06 + q() * 0.06), i + 2, [x * w, y * w, z * w], undefined, 1); }
      moverRoll(g, moverPart(g, k, [0, R, 0]), R); return g;
    },
    /* a gate of basalt columns, the heat showing between them */
    basalt(m) {
      const k = moverKit(), L = m.len, n = Math.max(4, Math.round(L * 2 / 0.084)), d = L * 2 / n, q = rng32(Math.round(L * 100) + 3), C = ['#4a4550', '#5a5460', '#3f3a45'].map(c => crust(c)), top = crust('#7a727e');
      k.box(hot('#ff5a14', 1.6), 0.05, 0.13, L * 2 - 0.02, 0.002, [0, 0.08, 0]); for (let i = 0; i < n; i++) { const h = 0.16 + q() * 0.07, z = -L + (i + 0.5) * d; k.add(C[i % 3], new THREE.CylinderGeometry(d * 0.545, d * 0.555, h, 6), [0, h / 2, z], [0, Math.PI / 6, 0], [0.05 / (d * 0.48), 1, 0.96]); k.add(top, new THREE.CylinderGeometry(d * 0.47, d * 0.53, 0.01, 6), [0, h + 0.004, z], [0, Math.PI / 6, 0], [0.05 / (d * 0.48), 1, 0.96]); if (i % 2) for (const x of [-1, 1]) k.box(hot('#ff5a14', 1.6), 0.004, h * 0.5, 0.004, 0.001, [x * 0.047, h * 0.45, z + d * 0.3], [0.3, 0, 0]); }
      return k.done();
    },
    /* an obsidian blade spinning on a stump of rock: knapped black glass with fire in the flaws */
    obsidian(m) {
      const k = moverKit(), L = m.len, g = glassy(), h = hot('#ff5a14', 1.7), c = crust(), q = rng32(7);
      for (let b = 0; b < (m.blades || 1); b++) { k.turn(b * Math.PI / (m.blades || 1)); for (const e of [-1, 1]) { const n = 5; for (let i = 0; i < n; i++) { const z0 = 0.04 + i * (L - 0.05) / n, l = (L - 0.05) / n, y = 0.17 - i * 0.012 + (i % 2) * 0.014; k.add(g, new THREE.CylinderGeometry(0.5, 0.62, 1, 4), [0, y / 2 + 0.004, e * (z0 + l * 0.5)], [0, Math.PI / 4 + (q() - 0.5) * 0.1, 0], [0.1 * 0.72 * 1.14, y, l * 1.25]); if (i < n - 1) k.box(h, 0.088, y * 0.8, 0.006, 0.001, [0, y * 0.45, e * (z0 + l * 1.02)], [e * 0.24, 0, 0]); } k.add(g, new THREE.ConeGeometry(0.052, 0.12, 4), [0, 0.09, e * (L - 0.055)], [e * Q90, 0, Math.PI / 4], [1, 1, 1]); } }
      k.turn(0); for (let i = 0; i < 6; i++) k.rock(c, 0.04 + q() * 0.014, i + 60, [Math.sin(i * 1.05) * 0.05, 0.06 + (i % 2) * 0.09, Math.cos(i * 1.05) * 0.05], undefined, 2); k.add(g, new THREE.OctahedronGeometry(0.055, 0), [0, 0.3, 0], [0, 0.5, 0], [0.8, 1.7, 0.8]); k.ball(h, 0.036, [0, 0.215, 0], undefined, 14);
      return k.done();
    },
    /* a lava geyser: a mound swells up, throws a fountain and drains away */
    geyser(m) {
      const g = new THREE.Group(), r = m.r, k = moverKit(), c = crust(), h = hot(), w = white(), p = plates(15, 4, 0.16), all = new THREE.Group();
      k.lump(c, 22, (x, y, z) => r * (p(x, y, z) < 1 ? 0.9 + 0.1 * p(x, y, z) : 1), [0, r * 0.1, 0], undefined, [1, 1.35, 1]); k.lump(h, 12, () => r * 0.935, [0, r * 0.1, 0], undefined, [1, 1.35, 1]); k.ringed(c, r * 0.48, r * 0.14, [0, r * 1.26, 0], [Q90, 0, 0]); k.spin(w, [[0, r * 1.5], [r * 0.24, r * 1.42], [r * 0.42, r * 1.26], [r * 0.44, r * 1.1]]); all.add(k.done());
      const f = moverKit(), q = rng32(8); for (let i = 0; i < 13; i++) { const a = i * 2.4, s = 0.15 + q() * 0.55, n = 0.4 + q() * 0.7, pts = []; for (let u = 0; u <= 6; u++) { const v = u / 6; pts.push([Math.sin(a) * s * v * r, r * (1.2 + n * 3.6 * v * (1 - v * 0.62)), Math.cos(a) * s * v * r]); } f.wire(i % 3 ? h : w, pts, r * (0.05 + q() * 0.03), 10, 6); const e = pts[6]; f.ball(i % 3 ? h : w, r * (0.1 + q() * 0.08), e, [1, 1.25, 1], 9); f.ball(h, r * 0.05, [e[0] * 1.5, e[1] - r * 0.3, e[2] * 1.5], undefined, 7); }
      const jet = moverPart(all, f); jet.userData.ch = { ry: [0, 1.1], py: [0, 0, r * 0.13, 7.3, 0, r * 0.07, 11.9, 1] }; g.add(all); moverRise(g, all, r * 3.3, 0.55);
      const b = moverKit(); b.add(hot('#ff5a14', 1.3), new THREE.CircleGeometry(r * 1.02, 30), [0, 0.003, 0], [-Q90, 0, 0]); for (let i = 0; i < 13; i++) b.rock(c, r * (0.15 + q() * 0.08), i + 5, [Math.sin(i * 0.483) * r * 1.07, r * -0.08, Math.cos(i * 0.483) * r * 1.07], undefined, 2); g.add(b.done()); return g;
    },
    /* a fire salamander: glossy black and flame orange, running its rounds */
    salamander(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, b = paintOf('#17130f', 0.14), o = litOf('#ff8a1c', 0.6), n = lumpNoise(3);
      k.lump(b, 12, (x, y, z) => r * (1 - 0.1 * Math.abs(z)), [0, r * 0.46, -r * 0.08], undefined, [0.84, 0.52, 1.08]); k.ball(b, r * 0.55, [0, r * 0.52, r * 0.86], [1.05, 0.58, 0.9]); moverEyes(k, r * 0.12, r * 0.78, r * 0.98, r * 0.36, { white: '#ffcf3a' });
      const q = rng32(11); for (let i = 0; i < 22; i++) { const a = q() * 6.3, d = 0.18 + q() * 0.66, x = Math.sin(a) * d, z = Math.cos(a) * d, s = 0.1 + n(i, 1, 1) * 0.14, y = Math.sqrt(Math.max(0, 1 - x * x - z * z)); k.add(o, new THREE.SphereGeometry(1, 12, 8), [x * 0.84 * r, r * (0.45 + y * 0.52), r * (-0.08 + z * 1.08)], [z * 0.7, 0, -x * 0.7], [s * r, r * 0.035, s * r * 1.3]); }
      for (const s of [-1, 1]) { k.ball(o, r * 0.16, [s * r * 0.24, r * 0.78, r * 0.72], [1, 0.4, 1.2], 10); for (const [z, p] of [[0.42, 0], [-0.55, Math.PI]]) { const l = moverKit(); l.limb(b, [0, 0, 0], [s * r * 0.36, r * 0.02, r * 0.1], r * 0.13); l.limb(b, [s * r * 0.36, r * 0.02, r * 0.1], [s * r * 0.42, -r * 0.24, r * 0.24], r * 0.1); for (let c = -1; c <= 1; c++) l.limb(o, [s * r * 0.42, -r * 0.28, r * 0.24], [s * r * 0.42 + c * r * 0.13, -r * 0.31, r * 0.42], r * 0.045); const f = moverPart(g, l, [s * r * 0.6, r * 0.36, z * r]); f.userData.ch = { ry: [0, 0, 0.55, 3 / r, p + (s > 0 ? 0 : Math.PI)] }; f.userData.by = 1; } }
      let at = g, z = -r * 0.82, y = r * 0.6; for (let i = 0; i < 4; i++) { const t = moverKit(), l = r * 0.36, a = r * (0.3 - i * 0.06), up = r * (0.08 + i * 0.07); t.limb(b, [0, 0, 0], [0, up, -l], a, a * 0.8); t.ball(b, a * 0.99, [0, 0, 0], undefined, 14); t.ringed(o, a * 0.88, r * 0.045, [0, up / 2, -l * 0.5], [-Math.atan2(up, l), 0, 0]); const p2 = moverPart(at, t, [0, y, z]); p2.userData.ch = { ry: [0, 0, 0.3, 5.5, -i * 0.9] }; at = p2; z = -l; y = up; }
      g.add(k.done()); return g;
    },
    /* the dragon asleep under the hill, and its tail, which is not */
    dragontail(m) {
      const k = moverKit(), L = m.len, s = texturedOf(GEAR_TEX.scales(), '#a8322a', 0.42), b = paintOf('#e2a24a', 0.42), d = paintOf('#4a1612', 0.35), n = 18;
      for (let i = 0; i < n; i++) { const u = i / n, z = u * (L - 0.1), a = 0.051 + 0.03 * (1 - u) ** 5; k.add(s, new THREE.CylinderGeometry(a * 0.94, a * 1.02, (L - 0.1) / n * 1.25, 18), [0, a * 0.98, z + (L - 0.1) / n / 2], [Q90, 0, 0]); k.box(b, a * 1.2, 0.012, (L - 0.1) / n * 0.8, 0.003, [0, 0.007, z + (L - 0.1) / n / 2]); if (i > 0) k.add(d, new THREE.ConeGeometry(0.018 * (1.2 - u * 0.5), 0.07 * (1.25 - u * 0.6), 4), [0, a * 1.96 + 0.022 * (1.2 - u * 0.5), z], [-0.45, 0, 0], [0.45, 1, 1.2]); }
      k.flank(d, [[L - 0.12, 0.05], [L - 0.1, 0.13], [L - 0.002, 0.05], [L - 0.1, 0.004]], -0.012, 0.012, 0.004); k.add(d, new THREE.ConeGeometry(0.05, 0.12, 3), [0, 0.05, L - 0.06], [Q90, 0, 0], [1, 1, 0.45]);
      const q = rng32(5), c = crust(); for (let i = 0; i < 11; i++) { const a = Math.PI * (0.3 + i / 10 * 1.4); k.rock(c, 0.034 + q() * 0.018, i + 30, [Math.sin(a) * 0.062, 0.03 + q() * 0.06, Math.cos(a) * 0.062], undefined, 2); } k.rock(c, 0.072, 77, [0, 0.13, -0.02], undefined, 3); k.ball(hot('#ff5a14', 1.4), 0.06, [0, 0.055, -0.004]);
      return k.done();
    },
    /* a golem of clinker: it stands with its fires banked, then stamps across */
    golem(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, c = crust('#4a403e'), d = crust('#332c2c'), h = hot('#ff6a1c', 2), at = (kk, a, seed, p, q = c) => kk.rock(q, a * r, seed, p.map(v => v * r), { cuts: 11, deep: 0.74, grain: 0.05 }, 4);
      k.ball(h, r * 0.72, [0, r * 1.12, 0], [1, 1.05, 0.86]); for (const [x, y, z, a, s] of [[0, 1.6, 0.05, 0.66, 1], [-0.4, 1.0, 0.36, 0.46, 2], [0.42, 1.02, 0.34, 0.48, 3], [0, 0.78, 0.42, 0.4, 4], [-0.5, 1.1, -0.32, 0.5, 5], [0.48, 1.08, -0.36, 0.52, 6], [0, 0.72, -0.4, 0.46, 7]]) at(k, a, s, [x, y, z]); at(k, 0.46, 8, [0, 2.3, 0.18], d); for (const s of [-1, 1]) { k.ball(white(), r * 0.09, [s * r * 0.17, r * 2.36, r * 0.58], [1.25, 0.7, 0.6], 10); at(k, 0.2, 9 + s, [s * 0.2, 2.62, 0.3], c); } k.box(h, r * 0.3, r * 0.05, r * 0.04, 0.002, [0, r * 2.1, r * 0.6]); for (const [x, y] of [[-0.18, 1.32], [0.2, 1.42], [0.02, 1.1]]) k.box(h, r * 0.05, r * 0.36, r * 0.05, 0.002, [x * r, y * r, r * 0.66], [0, 0, x * 3]);
      for (const s of [-1, 1]) { const a = moverKit(); at(a, 0.36, 12, [0, 0, 0]); at(a, 0.26, 13, [s * 0.1, -0.42, 0.1], d); a.ball(h, r * 0.2, [s * r * 0.05, -r * 0.24, r * 0.04]); at(a, 0.36, 14, [s * 0.1, -0.86, 0.2]); const arm = moverPart(g, a, [s * r * 0.84, r * 1.64, 0]); arm.userData.ch = { rx: [0, 0, 0.5, 2.6 / r, s > 0 ? 0 : Math.PI] }; arm.userData.by = 1; const l = moverKit(); at(l, 0.36, 15, [0, -0.2, 0], d); at(l, 0.38, 16, [0, -0.42, 0.14]); const leg = moverPart(g, l, [s * r * 0.42, r * 0.72, 0]); leg.userData.ch = { rx: [0, 0, 0.42, 2.6 / r, s > 0 ? Math.PI : 0] }; leg.userData.by = 1; }
      g.add(k.done()); g.userData.turn = true; return g;
    },
  });
}
