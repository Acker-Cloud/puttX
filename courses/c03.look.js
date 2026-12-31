/* world 3, jungle temple: mossy stone walls, deep green felt, blue rivers, palms and ferns,
   stone idols, a rolling boulder and a stepped temple on the skyline. */
const J3_LEAF_SVG = '<svg viewBox="0 0 64 64"><path d="M10 54 C10 26 26 10 56 8 C54 38 38 54 10 54 Z" fill="#74c465"/><path d="M10 54 C10 26 26 10 56 8 C54 38 38 54 10 54 Z" fill="none" stroke="#4e9a45" stroke-width="4" stroke-linejoin="round"/><path d="M12 52 L46 18 M24 40 L24 28 M32 32 L42 32 M24 40 L36 40" stroke="#4e9a45" stroke-width="4" stroke-linecap="round"/></svg>';
function j3Palm(r) {
  const g = new THREE.Group(), s = 0.9 + r() * 0.3, bark = mat('#8a6538', { roughness: 0.9 }), leaf = mat('#4e9a45', { roughness: 0.85, side: THREE.DoubleSide });
  let x = 0, y = 0;
  const lean = (r() - 0.5) * 0.3;
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.06 * s, 0.24 * s, 8), bark);
    seg.position.set(x, y + 0.12 * s, 0); seg.rotation.z = -lean * 0.4; seg.castShadow = true; g.add(seg);
    y += 0.22 * s; x += lean * 0.06 * s;
  }
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2 + r() * 0.4, f = new THREE.Mesh(new THREE.ConeGeometry(0.08 * s, 0.5 * s, 4), leaf);
    f.scale.set(1, 1, 0.25); f.position.set(x + Math.sin(a) * 0.21 * s, y - 0.02 * s, Math.cos(a) * 0.21 * s);
    f.rotation.set(Math.cos(a) * 1.9, 0, -Math.sin(a) * 1.9); f.castShadow = true; g.add(f);
  }
  const nut = new THREE.Mesh(new THREE.SphereGeometry(0.05 * s, 10, 8), mat('#6e5233')); nut.position.set(x, y - 0.05 * s, 0); g.add(nut);
  return g;
}
function j3Fern(r) {
  const g = new THREE.Group(), s = 0.75 + r() * 0.35, leaf = mat(r() < 0.5 ? '#74c465' : '#438a3b', { roughness: 0.9 });
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2, f = new THREE.Mesh(new THREE.ConeGeometry(0.06 * s, 0.42 * s, 4), leaf);
    f.scale.set(1, 1, 0.3); f.position.set(Math.sin(a) * 0.12 * s, 0.12 * s, Math.cos(a) * 0.12 * s);
    f.rotation.set(Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9); f.castShadow = true; g.add(f);
  }
  return g;
}
function j3Ruin(r) {
  const g = new THREE.Group(), stone = mat('#9aa089', { roughness: 0.95, flatShading: true }), moss = mat('#74c465', { roughness: 1 });
  const n = 1 + Math.floor(r() * 3);
  for (let i = 0; i < n; i++) {
    const w = 0.22 + r() * 0.18, b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, w * 0.8), stone);
    b.position.set((r() - 0.5) * 0.08, 0.08 + i * 0.16, (r() - 0.5) * 0.08); b.rotation.y = r() * 0.5; b.castShadow = true; g.add(b);
    if (i === n - 1) { const m = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.03, w * 0.7), moss); m.position.set(b.position.x, b.position.y + 0.09, b.position.z); m.rotation.y = b.rotation.y; g.add(m); }
  }
  return g;
}
function j3Idol(p) {
  const g = new THREE.Group(), stone = mat('#a9ad94', { roughness: 0.85 }), dark = mat('#5a4634', { roughness: 0.9 });
  const top = p.top || 0.3;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.92, p.r, top * 0.55 + 0.08, 8), stone); base.position.y = top * 0.275 - 0.04;
  const head = new THREE.Mesh(new THREE.BoxGeometry(p.r * 1.7, top * 0.45, p.r * 1.7), stone); head.position.y = top * 0.775;
  const brow = new THREE.Mesh(new THREE.BoxGeometry(p.r * 1.5, 0.025, p.r * 1.5), mat('#74c465', { roughness: 1 })); brow.position.y = top + 0.0125;
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(p.r * 0.9, 0.025, 0.02), dark); mouth.position.set(0, top * 0.66, -p.r * 0.86);
  base.castShadow = head.castShadow = true; g.add(base, head, brow, mouth);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(p.r * 0.38, 0.04, 0.02), mat('#ffd66e', { roughness: 0.4, emissive: 0x6a5010 }));
    eye.position.set(s * p.r * 0.42, top * 0.84, -p.r * 0.86); g.add(eye);
  }
  return g;
}
/* a crocodile's tooth: ivory, a little hooked, its root in the turf */
function j3Tooth(p) {
  const pts = [[1, 0], [0.98, 0.06], [0.84, 0.13], [0.62, 0.2], [0.36, 0.265], [0.1, 0.31], [0, 0.315]].map(([r, y]) => new THREE.Vector2(r * p.r, y)), geo = new THREE.LatheGeometry(pts, 20), at = geo.attributes.position, s = p.x < 0 ? 1 : -1;
  for (let i = 0; i < at.count; i++) at.setX(i, at.getX(i) + s * at.getY(i) * at.getY(i) * 0.7);
  geo.computeVertexNormals();
  const tooth = new THREE.Mesh(geo, mat('#f6ecd2', { roughness: 0.28 })); tooth.castShadow = true;
  return tooth;
}
/* a snake's eye: amber, a slit for a pupil, a heavy green lid */
function j3Eye(p) {
  const g = new THREE.Group(), r = p.r, amber = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), mat('#ffb52e', { roughness: 0.15, emissive: 0x7a4a08 })), slit = new THREE.Mesh(new THREE.SphereGeometry(r * 0.52, 16, 12), mat('#15110c', { roughness: 0.2 }));
  const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.05, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), mat('#3f7a34', { roughness: 0.7, side: THREE.DoubleSide }));
  amber.position.y = 0.05; amber.castShadow = true; slit.position.set(0, 0.075, -r * 0.62); slit.scale.set(0.24, 0.9, 0.8); lid.position.y = 0.052; lid.rotation.x = 0.55; g.add(amber, slit, lid);
  return g;
}
/* a stepped temple far beyond the far end of the hole, and a few drifting fireflies */
function j3Temple() {
  const g = new THREE.Group(), stone = mat('#9aa089', { roughness: 0.95 }), moss = mat('#5f9a4e', { roughness: 1 });
  for (let i = 0; i < 5; i++) {
    const w = 4.2 - i * 0.75, b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.55, w), i % 2 ? moss : stone);
    b.position.y = 0.275 + i * 0.55; g.add(b);
  }
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.05), mat('#3a2c1e')); door.position.set(0, 3.05, -0.33); g.add(door);
  const stair = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 3.2), stone); stair.position.set(0, 1.25, -1.6); stair.rotation.x = 0.75; g.add(stair);
  return g;
}
/* scatterProps only keeps props 0.5 m off the walls and never checks them against each other, so
   tidy them: drop any prop whose footprint reaches within reach of a wall or floor edge (tall ones
   need more room so their crowns never hang over the course), any that overlaps a kept prop, and
   any standing in the aim camera's line behind the tee. */
function j3Tidy(group, h, make) {
  const t = h.aim0 !== undefined ? h.aim0 * Math.PI / 180 : Math.atan2(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]), ux = Math.sin(t), uz = Math.cos(t);
  const edges = h.segs.slice();
  for (const f of h.floors) f.forEach((p, i) => { const q = f[(i + 1) % f.length]; edges.push([p[0], p[1], q[0], q[1]]); });
  const kept = [], box = new THREE.Box3();
  const fits = o => {
    o.updateMatrixWorld(true); box.setFromObject(o);
    const x = o.position.x, z = o.position.z, rad = Math.max(box.max.x - x, x - box.min.x, box.max.z - z, z - box.min.z), tall = box.max.y > 0.5;
    const d = onFloor(h, x, z) ? 0 : Math.min(...edges.map(s => { const c = closestOnSeg(s[0], s[1], s[2], s[3], x, z); return Math.hypot(x - c[0], z - c[1]); }));
    const along = (x - h.tee[0]) * ux + (z - h.tee[1]) * uz, lat = Math.abs((x - h.tee[0]) * uz - (z - h.tee[1]) * ux);
    if (d < rad + (tall ? 0.45 : 0.12) || kept.some(k => Math.hypot(k.x - x, k.z - z) < k.rad + rad + 0.06)
      || (box.max.y > 0.12 && along > -3.6 && along < 0.4 && lat < 1.2 + rad)) return false;
    kept.push({ x, z, rad }); return true;
  };
  for (const o of group.children.slice()) if (o.userData.prop && !fits(o)) { group.remove(o); disposeGroup(o); }
  /* top the scenery back up to an even density with the same rules */
  const B = holeBounds(h), r = rng32(33 + h.key.length * 7 + Math.round(B.x1 * 13 + B.z1 * 29));
  for (let tries = 0; kept.length < 20 && tries < 300; tries++) {
    const o = make(r); o.position.set(B.x0 - 3 + r() * (B.x1 - B.x0 + 6), 0, B.z0 - 3 + r() * (B.z1 - B.z0 + 6)); o.rotation.y = r() * Math.PI * 2;
    if (fits(o)) group.add(o); else disposeGroup(o);
  }
}
/* the grid-built zone meshes step along a slanted edge, so every pool that is not a plain rectangle gets a stone
   kerb: a thin flat strip along each edge, with a round cobble at each corner */
function j3Kerbs(group, h) {
  const stone = mat('#9aa089', { roughness: 0.95, side: THREE.DoubleSide }), W = 0.035, pos = [], idx = [];
  const y = (x, z) => groundH(h, x, z) + 0.008, tri = (...p) => { const b = pos.length / 3; for (const [x, z] of p) pos.push(x, y(x, z), z); for (let i = 1; i + 1 < p.length; i++) idx.push(b, b + i, b + i + 1); };
  for (const zn of h.zones) {
    if (zn.surf !== 'water' || zn.poly.length <= 4) continue;
    zn.poly.forEach((p, i) => {
      const q = zn.poly[(i + 1) % zn.poly.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L * W, nz = (q[0] - p[0]) / L * W;
      tri([p[0] + nx, p[1] + nz], [q[0] + nx, q[1] + nz], [q[0] - nx, q[1] - nz], [p[0] - nx, p[1] - nz]);
      tri(...Array.from({ length: 10 }, (_, k) => [p[0] + Math.sin(k * Math.PI / 5) * W, p[1] + Math.cos(k * Math.PI / 5) * W]));
    });
  }
  if (!pos.length) return;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  for (let i = 0, n = g.attributes.normal; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  const m = new THREE.Mesh(g, stone); m.receiveShadow = true; group.add(m);
}
/* the heart of an orchid: a rosy dome with a golden throat */
function j3Heart(p) {
  const g = new THREE.Group(), base = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.94, p.r, 0.1, 28), mat('#a8345e', { roughness: 0.5 })), dome = new THREE.Mesh(new THREE.SphereGeometry(p.r * 0.92, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), mat('#d9527f', { roughness: 0.45 })), throat = new THREE.Mesh(new THREE.SphereGeometry(p.r * 0.36, 18, 10), mat('#ffcf5a', { roughness: 0.4, emissive: 0x5a3a00 }));
  base.position.y = 0.05; dome.position.y = 0.1; dome.scale.y = 0.62; throat.position.y = 0.1 + p.r * 0.5; dome.castShadow = base.castShadow = true; g.add(base, dome, throat);
  return g;
}
/* a stamen: a stubby pale stalk with a head of gold pollen */
function j3Stamen(p) {
  const g = new THREE.Group(), stalk = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.72, p.r, 0.16, 20), mat('#f3dfe0', { roughness: 0.6 })), head = new THREE.Mesh(new THREE.SphereGeometry(p.r * 0.98, 20, 14), mat('#ffc23d', { roughness: 0.8, emissive: 0x4a2c00 }));
  stalk.position.y = 0.08; head.position.y = 0.19; head.scale.y = 0.8; stalk.castShadow = head.castShadow = true; g.add(stalk, head);
  return g;
}
/* paint on the turf: a ribbon w wide along a line of points, following the ground, left open round the cup, the tubes and wherever there is no floor */
function j3Paint(group, h, lines, w, col) {
  const pos = [], ok = (x, z) => onFloor(h, x, z) && Math.hypot(x - h.cup[0], z - h.cup[1]) > 0.17 && h.tubes.every(t => [t.a, t.b, ...(t.outs || []).map(o => o.b)].every(q => Math.hypot(x - q[0], z - q[1]) > 0.16)) && !(zoneAt(h, x, z) || {}).surf;
  for (const L of lines) for (let i = 0; i + 1 < L.length; i++) {
    const [ax, az] = L[i], [bx, bz] = L[i + 1], d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(d / 0.06)), nx = (bz - az) / d * w / 2, nz = -(bx - ax) / d * w / 2;
    for (let k = 0; k < n; k++) {
      const p = t => [ax + (bx - ax) * t / n, az + (bz - az) * t / n], a = p(k), b = p(k + 1), v = [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]];
      if (!v.every(q => ok(q[0], q[1]))) continue;
      const u = v.map(q => [q[0], groundH(h, q[0], q[1]) + 0.006, q[1]]);
      for (const j of [0, 2, 1, 0, 3, 2]) pos.push(...u[j]);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  for (let i = 0, n = g.attributes.normal; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  const m = new THREE.Mesh(g, mat(col, { roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; group.add(m);
}
/* an arc of points round (cx, cz), headings in degrees; rz makes an oval of it */
const j3Arc = (cx, cz, r, a0, a1, n = 40, rz = r) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.sin(a) * r, cz + Math.cos(a) * rz]; });
/* what is painted on the greens that are shaped like something */
const J3_PAINT = {
  /* the python's diamonds */
  '3-3': (g, h) => { const c = s => Array.from({ length: 28 }, (_, i) => { const t = 5 + i * 0.94, k = Math.PI / 10, dx = -0.8 * k * Math.sin(t * k), L = Math.hypot(dx, 0.2), o = (i % 2 ? 1 : -1) * s * 0.15; return [0.8 * Math.cos(t * k) + 0.2 / L * o, t * 0.2 - dx / L * o]; }); j3Paint(g, h, [c(1), c(-1)], 0.03, '#e2b84c'); },
  /* the crocodile's eyes, and the scutes down its back */
  '3-8': (g, h) => { j3Paint(g, h, [-1, 1].map(s => j3Arc(s * 0.62, 2.05, 0.15, 0, 360)), 0.05, '#ffcf4a'); j3Paint(g, h, [-1, 1].map(s => j3Arc(s * 0.62, 2.05, 0.03, 0, 360, 12)), 0.06, '#1c2416'); j3Paint(g, h, [...[3.0, 3.4, 3.8, 4.2, 4.7, 5.9, 6.3].map(z => [[-0.13, z - 0.09], [0, z + 0.05], [0.13, z - 0.09]]), ...[-60, -35, -10, 15, 40, 65, 90].map(a => [[0.72, a - 5], [0.85, a + 4], [0.98, a - 5]].map(([r, b]) => [1 + Math.sin(b * Math.PI / 180) * r, 7.2 + Math.cos(b * Math.PI / 180) * r]))], 0.035, '#8fb35a'); },
  /* the serpent's tongue */
  '13-1': (g, h) => j3Paint(g, h, [[[0, 0.9], [0, 2.9], [1.5, 5.4], [1.55, 7.3]], [[0, 2.9], [-1.5, 5.4], [-1.55, 7.3]]], 0.14, '#b8433f'),
  /* the orchid's veins */
  '13-2': (g, h) => { const v = [], e = []; for (let k = 0; k < 5; k++) for (const o of [-9, 0, 9]) { const a = Math.PI * (1 + k * 0.4), b = o * Math.PI / 180, q = o ? 1.95 : 2.2; (o ? v : e).push([[Math.sin(a + b * 0.6) * 0.75, 2.7 + Math.cos(a + b * 0.6) * 0.75], [Math.sin(a + b) * 1.35, 2.7 + Math.cos(a + b) * 1.35], [Math.sin(a + b * 0.7) * q, 2.7 + Math.cos(a + b * 0.7) * q]]); } j3Paint(g, h, v, 0.03, '#e79ab8'); j3Paint(g, h, e, 0.045, '#c94f80'); },
  /* the sun's ring and its rays */
  '13-18': (g, h) => { j3Paint(g, h, [j3Arc(0, 7.7, 2.18, 0, 360, 72)], 0.05, '#f2c14e'); j3Paint(g, h, [45, 90, 135, 225, 270, 315, 0].map(a => [[Math.sin(a * Math.PI / 180) * 2.24, 7.7 + Math.cos(a * Math.PI / 180) * 2.24], [Math.sin(a * Math.PI / 180) * 2.85, 7.7 + Math.cos(a * Math.PI / 180) * 2.85]]), 0.07, '#f2c14e'); },
  /* the jaguar's pads */
  '23-1': (g, h) => { j3Paint(g, h, [...[72, 24, -24, -72].map(a => j3Arc(Math.sin(a * Math.PI / 180) * 1.72, 3.2 + Math.cos(a * Math.PI / 180) * 1.72, 0.3, 0, 360, 32)), j3Arc(0, 3.1, 0.92, 0, 360, 56, 0.76)], 0.07, '#5a3b2a'); },
  /* the two whispering stones, and the oval that joins them */
  '23-5': (g, h) => { j3Paint(g, h, [j3Arc(0, 2.7, 1.72, 0, 360, 80, 2.35)], 0.04, '#e8c865'); j3Paint(g, h, [1.0, 4.4].map(z => j3Arc(0, z, 0.34, 0, 360, 40)), 0.05, '#e8c865'); },
  /* the monkey's muzzle, its smile and its brows */
  '23-13': (g, h) => { j3Paint(g, h, [j3Arc(0, 3.3, 0.95, 0, 360, 56, 0.72)], 0.05, '#c99a63'); j3Paint(g, h, [j3Arc(0, 3.35, 0.62, 118, 242, 26, 0.5)], 0.05, '#4a2c1e'); j3Paint(g, h, [-1, 1].map(s => j3Arc(s * 0.62, 4.6, 0.46, -50, 50, 18)), 0.06, '#4a2c1e'); j3Paint(g, h, [-1, 1].map(s => j3Arc(s * 1.97, 4.35, 0.5, 0, 360, 40)), 0.05, '#c99a63'); },
  /* the bark of the world tree, and its leaves */
  '23-15': (g, h) => { j3Paint(g, h, [-0.24, 0, 0.24].map((x, i) => Array.from({ length: 26 }, (_, k) => [x + Math.sin(k * 0.7 + i * 2) * 0.05, 0.9 + k * 0.17])), 0.03, '#7a5534'); j3Paint(g, h, [j3Arc(0, 6.6, 1.05, 0, 360, 60), j3Arc(2.0, 3.7, 0.45, 0, 360, 32), j3Arc(-2.0, 3.6, 0.45, 0, 360, 32)], 0.05, '#9ccf5a'); },
};
/* a course of pale stone along the brim of a temple's terraces, broken where a stair comes up through it */
function j3Brims(group, h) {
  const pos = [], W = 0.07, stone = mat('#c3c6a8', { roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide });
  for (const t of h.tiers) {
    const P = t.poly, area = P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), s = area > 0 ? 1 : -1;
    P.forEach((p, i) => {
      const q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, nx = -uz * s, nz = ux * s, n = Math.max(1, Math.round(L / 0.16));
      for (let k = 0; k < n; k++) {
        const a = (k + 0.06) / n * L, b = (k + 0.94) / n * L, at = (d, o) => [p[0] + ux * d + nx * o, p[1] + uz * d + nz * o], m = at((a + b) / 2, -0.03), c = at((a + b) / 2, W / 2);
        if (Math.abs(groundH(h, c[0], c[1]) - t.h) > 0.02 || t.h - groundH(h, m[0], m[1]) < 0.05) continue;
        const v = [at(a, 0), at(b, 0), at(b, W), at(a, W)].map(([x, z]) => [x, t.h + 0.007, z]);
        for (const j of s > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]) pos.push(...v[j]);
      }
    });
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  for (let i = 0, n = g.attributes.normal; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  const m = new THREE.Mesh(g, stone); m.receiveShadow = true; group.add(m);
}
WORLD_LOOK[3] = {
  felt: '#2f6e3a', wall: '#9aa089', ground: '#4a5e2e', sky: ['#8fcfc2', '#f4f0cc'], fog: true, flag: '#ffd66e', icon: J3_LEAF_SVG,
  mud: '#5b4630', water: '#2f86c8', push: '#2f8f88', skirt: '#6f6f5c', tube: '#ffd66e', sand: '#8a6236',
  jingle: [392, 523, 659, 587, 784],
  prop: r => { const k = r(), o = k < 0.4 ? j3Palm(r) : k < 0.8 ? j3Fern(r) : j3Ruin(r); o.userData.prop = true; return o; },
  post: p => p.look === 'idol' ? j3Idol(p) : p.look === 'tooth' ? j3Tooth(p) : p.look === 'eye' ? j3Eye(p) : p.look === 'heart' ? j3Heart(p) : p.look === 'stamen' ? j3Stamen(p) : defaultPost(p, lookOf(3)),
  decor(group, h) {
    j3Tidy(group, h, lookOf(3).prop); j3Kerbs(group, h);
    if (['3-18', '13-18', '23-18'].includes(h.key)) j3Brims(group, h);
    if (J3_PAINT[h.key]) J3_PAINT[h.key](group, h);
    const B = holeBounds(h), t = j3Temple();
    t.position.set(B.cx, -0.05, B.z1 + 7); t.rotation.y = Math.PI; group.add(t);
    const n = 40, pos = new Float32Array(n * 3), r = rng32(33);
    for (let i = 0, k = 0; i < n && k < 2000; k++) {
      const x = B.x0 - 3 + r() * (B.x1 - B.x0 + 6), z = B.z0 - 1 + r() * (B.z1 - B.z0 + 4);
      if (x > B.x0 - 0.6 && x < B.x1 + 0.6 && z > B.z0 - 0.6 && z < B.z1 + 0.6) continue;   /* never over the course */
      pos[i * 3] = x; pos[i * 3 + 1] = 0.6 + r() * 1.6; pos[i * 3 + 2] = z; i++;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const flies = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffe9a0, size: 0.05, transparent: true, opacity: 0.8, depthWrite: false }));
    group.add(flies); group.userData.j3flies = flies;
  },
  tick(group, dt, t) {
    const f = group.userData.j3flies; if (!f || reducedMotion()) return;
    const a = f.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { a.setY(i, a.getY(i) + Math.sin(t * 1.3 + i) * dt * 0.12); a.setX(i, a.getX(i) + Math.cos(t * 0.9 + i * 1.7) * dt * 0.08); }
    a.needsUpdate = true;
  },
};

/* ---- what moves in the jungle (see MOVER_LOOKS in game.js) ---- */
{
  const stone = (c = '#b9b39c') => texturedOf(GEAR_TEX.stone(), c, 0.95), bare = (c = '#9d9880') => mat(c, { roughness: 0.95 }), moss = () => mat('#5d8a3a', { roughness: 1 }), gold = () => metalOf('#e3aa3c', 0.3), ink = () => mat('#1b1712', { roughness: 0.8 }), vine = () => mat('#4a7a34', { roughness: 0.85 }), glow = c => litOf(c, 1.3);
  /* a stone face, cut on the front (+z) of a block w wide and h tall whose front stands at z */
  const face = (k, w, h, y, z, eye, st) => {
    for (const s of [-1, 1]) { k.box(ink(), w * 0.27, h * 0.16, 0.012, 0.003, [s * w * 0.24, y + h * 0.16, z]); k.ball(eye, w * 0.075, [s * w * 0.23, y + h * 0.16, z + 0.004], [1, 1, 0.5], 12); k.box(st, w * 0.4, h * 0.09, w * 0.14, 0.004, [s * w * 0.23, y + h * 0.3, z + w * 0.02], [0, 0, s * 0.16]); k.box(st, w * 0.13, h * 0.5, w * 0.18, 0.006, [s * w * 0.52, y + h * 0.02, z - w * 0.2]); }
    k.box(st, w * 0.17, h * 0.34, w * 0.18, 0.006, [0, y + h * 0.08, z + w * 0.03]); k.box(st, w * 0.3, h * 0.1, w * 0.18, 0.006, [0, y - h * 0.08, z + w * 0.03]); k.box(ink(), w * 0.62, h * 0.2, 0.012, 0.003, [0, y - h * 0.28, z]); for (let i = -2; i <= 2; i++) k.box(st, w * 0.085, h * (Math.abs(i) === 2 ? 0.15 : 0.1), 0.012, 0.002, [i * w * 0.118, y - h * 0.24, z + 0.003]);
  };
  Object.assign(MOVER_LOOKS, {
    /* the river turtle: a domed shell of raised plates, legs that row as it goes */
    turtle(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, sh = paintOf('#6b5a2c', 0.42), pl = paintOf('#a98a3e', 0.4), skin = texturedOf(GEAR_TEX.scales(), '#8fae5c', 0.62), belly = paintOf('#e3cf8f', 0.5);
      k.spin(sh, [[0, r * 1.12], [r * 0.3, r * 1.08], [r * 0.62, r * 0.9], [r * 0.86, r * 0.62], [r * 0.98, r * 0.4], [r, r * 0.33], [r * 0.95, r * 0.26], [r * 0.7, r * 0.2], [0, r * 0.18]], undefined, undefined, undefined, 44); k.ringed(belly, r * 0.955, r * 0.05, [0, r * 0.3, 0], [Q90, 0, 0]);
      const plate = (a, el, w) => { const d = Math.cos(el) * r * 0.96, y = r * 0.24 + Math.sin(el) * r * 0.88, tilt = Q90 - el; k.add(pl, new THREE.CylinderGeometry(w * 0.72, w, r * 0.09, 6), [Math.sin(a) * d, y, Math.cos(a) * d], [tilt * Math.cos(a), 0, -tilt * Math.sin(a)]); k.add(sh, new THREE.CylinderGeometry(w * 0.3, w * 0.4, r * 0.06, 6), [Math.sin(a) * d * 1.03, y + r * 0.045, Math.cos(a) * d * 1.03], [tilt * Math.cos(a), 0, -tilt * Math.sin(a)]); };
      plate(0, Q90 - 0.02, r * 0.3); for (let i = 0; i < 6; i++) plate(i * Math.PI / 3, 0.92, r * 0.27); for (let i = 0; i < 12; i++) plate((i + 0.5) * Math.PI / 6, 0.4, r * 0.2);
      k.limb(skin, [0, r * 0.42, r * 0.8], [0, r * 0.72, r * 1.14], r * 0.17); k.ball(skin, r * 0.3, [0, r * 0.84, r * 1.24], [0.92, 0.84, 1.16]); k.ball(belly, r * 0.24, [0, r * 0.74, r * 1.28], [0.9, 0.5, 1.1]); moverEyes(k, r * 0.085, r * 0.96, r * 1.4, r * 0.17); k.cone(skin, r * 0.1, r * 0.4, [0, r * 0.26, -r * 1.08], [-Q90 - 0.2, 0, 0], 10);
      for (const [x, z, p] of [[1, 0.62, 0], [-1, 0.62, Math.PI], [1, -0.6, Math.PI], [-1, -0.6, 0]]) { const l = moverKit(); l.ball(skin, r * 0.22, [x * r * 0.18, -r * 0.1, z * r * 0.12], [1.5, 0.62, 1], 14); for (let c = -1; c <= 1; c++) l.ball(belly, r * 0.035, [x * r * 0.48, -r * 0.15, z * r * 0.12 + c * r * 0.09], [1.5, 0.8, 1], 7); const o = moverPart(g, l, [x * r * 0.7, r * 0.24, z * r]); o.userData.ch = { ry: [0, 0, 0.5, 3.2 / r, p], rx: [0, 0, 0.22, 3.2 / r, p + 1.5] }; o.userData.by = 1; }
      g.add(k.done()); g.userData.turn = true; return g;
    },
    /* a ball of temple stone, rings and spirals cut round it, gold still in one of them */
    stonehead(m) {
      const g = new THREE.Group(), k = moverKit(), R = m.r, n = lumpNoise(5), f = rockRadius(17, { cuts: 9, deep: 0.92, grain: 0.03 });
      const cut = (x, y, z) => { const a = Math.atan2(y, z), d = Math.abs(x); let c = Math.abs(d - 0.34) < 0.035 || Math.abs(d - 0.76) < 0.035 ? 1 : 0; if (d < 0.3) { const u = ((a / Math.PI * 5) % 1 + 1) % 1, v = x / 0.3; if (Math.abs(v) < 0.8 && (Math.abs(u - 0.5) < 0.09 && v > -0.4 || Math.abs(v + 0.45) < 0.13 && u > 0.2 && u < 0.8 || Math.abs(v - 0.62) < 0.13 && u > 0.05 && u < 0.52)) c = 1; } if (d > 0.4 && d < 0.7) { const u = ((a / Math.PI * 9) % 1 + 1) % 1; if (u < 0.13) c = 1; } return c; };
      k.lump(bare('#b0aa92'), 34, (x, y, z) => R * f(x, y, z) * (cut(x, y, z) ? 0.9 : 1) * (1 - 0.02 * n(x * 9, y * 9, z * 9)), [0, 0, 0]); k.ball(bare('#5a553f'), R * 0.925, [0, 0, 0], undefined, 40); for (const s of [-1, 1]) k.ringed(gold(), Math.sqrt(1 - 0.34 * 0.34) * R * 0.962, R * 0.03, [s * R * 0.34, 0, 0], [0, Q90, 0]);
      const q = rng32(4); for (let i = 0; i < 15; i++) { const y = q() * 2 - 1, a = q() * 6.3, s = Math.sqrt(1 - y * y), w = R * (0.1 + q() * 0.14); const p = new THREE.Vector3(Math.cos(a) * s, y, Math.sin(a) * s), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), p)); k.add(moss(), lumpGeo(4, (u, v, t) => 1 - 0.35 * n(u * 3 + i, v * 3, t * 3)), p.multiplyScalar(R * 0.93).toArray(), [e.x, e.y, e.z], [w, R * 0.055, w]); }
      moverRoll(g, moverPart(g, k, [0, R, 0]), R); return g;
    },
    /* a dart frog as big as a boot: it waits, then goes across in leaps */
    frog(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, c = paintOf('#1f8fd6', 0.16), d = paintOf('#10202e', 0.2), y = paintOf('#ffd23a', 0.2), hop = 9 / Math.max(0.5, Math.hypot(m.bx - m.ax, m.bz - m.az));
      k.lump(c, 12, (x, yy, z) => r * (0.8 + 0.12 * Math.max(0, -z) - 0.08 * Math.max(0, z)), [0, r * 0.62, -r * 0.02], [-0.22, 0, 0], [1, 0.78, 1.08]); k.ball(y, r * 0.66, [0, r * 0.4, r * 0.1], [1.08, 0.5, 1.1]);
      const q = rng32(6); for (let i = 0; i < 15; i++) { const a = q() * 6.3, e = 0.35 + q() * 1.1, w = r * (0.07 + q() * 0.09); k.ball(d, w, [Math.sin(a) * Math.cos(e) * r * 0.8, r * 0.62 + Math.sin(e) * r * 0.6, -r * 0.05 + Math.cos(a) * Math.cos(e) * r * 0.86], [1, 0.6, 1], 10); }
      k.ball(c, r * 0.52, [0, r * 0.88, r * 0.62], [1.1, 0.7, 0.82]); for (const s of [-1, 1]) { k.ball(c, r * 0.24, [s * r * 0.36, r * 1.18, r * 0.66]); k.ball(y, r * 0.19, [s * r * 0.4, r * 1.21, r * 0.76]); k.ball(d, r * 0.125, [s * r * 0.44, r * 1.22, r * 0.87], [0.8, 1.1, 0.7]); k.ball(d, r * 0.03, [s * r * 0.1, r * 1.0, r * 1.05], undefined, 7);
        k.limb(c, [s * r * 0.5, r * 0.5, r * 0.5], [s * r * 0.8, r * 0.22, r * 0.62], r * 0.12); k.limb(d, [s * r * 0.8, r * 0.22, r * 0.62], [s * r * 0.74, r * 0.06, r * 0.88], r * 0.085); for (let i = -1; i <= 1; i++) { k.limb(d, [s * r * 0.74, r * 0.05, r * 0.86], [s * r * (0.74 + i * 0.14), r * 0.04, r * 1.05], r * 0.035); k.ball(y, r * 0.06, [s * r * (0.74 + i * 0.14), r * 0.045, r * 1.06], undefined, 8); }
        k.ball(c, r * 0.34, [s * r * 0.68, r * 0.42, -r * 0.42], [0.72, 1, 1.35]); k.limb(d, [s * r * 0.82, r * 0.22, -r * 0.1], [s * r * 0.9, r * 0.07, -r * 0.62], r * 0.09); for (let i = -1; i <= 1; i++) { k.limb(d, [s * r * 0.88, r * 0.05, -r * 0.2], [s * r * (0.9 + i * 0.13), r * 0.04, r * 0.12], r * 0.035); k.ball(y, r * 0.06, [s * r * (0.9 + i * 0.13), r * 0.045, r * 0.13], undefined, 8); } }
      k.wire(d, [[-r * 0.46, r * 0.82, r * 0.78], [-r * 0.24, r * 0.74, r * 1.0], [0, r * 0.72, r * 1.05], [r * 0.24, r * 0.74, r * 1.0], [r * 0.46, r * 0.82, r * 0.78]], r * 0.022, 16, 5);
      const o = moverPart(g, k); o.userData.ch = { py: [r * 0.5, 0, r * 0.5, hop * 2, -Q90], rx: [0, 0, -0.24, hop * 2, 0] }; o.userData.by = 1; g.userData.turn = true; return g;
    },
    /* an idol that rises out of its plinth, eyes alight */
    idol(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, st = stone(), b = bare(), H = r * 2.5;
      k.rod(st, r * 0.99, r * 0.96, H * 0.34, [0, H * 0.17, 0], 'y', 8); k.rod(gold(), r * 0.995, r * 0.995, r * 0.09, [0, H * 0.36, 0], 'y', 8); k.rod(st, r * 0.93, r * 0.9, H * 0.56, [0, H * 0.66, 0], 'y', 8); k.rod(b, r * 1.0, r * 0.84, r * 0.18, [0, H * 0.97, 0], 'y', 8); k.rod(moss(), r * 0.8, r * 0.7, r * 0.05, [0, H * 0.97 + r * 0.11, 0], 'y', 14);
      const w = r * 1.02; for (const a of [0, Math.PI]) { k.turn(a); face(k, w, H * 0.6, H * 0.64, r * 0.86, glow('#ffb52e'), b); } k.turn(0);
      moverRise(g, moverPart(g, k), H * 1.12, 1); const p = moverKit(); p.add(stone('#8d8872'), new THREE.RingGeometry(r * 1.0, r * 1.28, 8), [0, 0.0035, 0], [-Q90, 0, Math.PI / 8]); p.add(ink(), new THREE.CircleGeometry(r * 1.02, 8), [0, 0.0025, 0], [-Q90, 0, Math.PI / 8]); g.add(p.done()); return g;
    },
    /* a carved drum of stone swinging on two ropes of vine */
    totem(m) {
      const k = moverKit(), r = m.r, st = stone(), b = bare(), v = vine(), H = r * 1.9;
      k.rod(st, r * 0.94, r * 0.99, H, [0, H / 2 + 0.004, 0], 'y', 30); for (const y of [0.12, 0.88]) k.rod(gold(), r, r, r * 0.11, [0, H * y, 0], 'y', 34); k.rod(b, r * 0.99, r * 0.6, r * 0.34, [0, H + r * 0.17, 0], 'y', 30); for (let a = 0; a < 4; a++) { k.turn(a * Q90); face(k, r * 1.0, H * 0.72, H * 0.5, r * 0.9, glow('#37e0b0'), b); } k.turn(0);
      k.ringed(gold(), r * 0.2, r * 0.05, [0, H + r * 0.44, 0]); for (const s of [-1, 1]) { const pts = []; for (let i = 0; i <= 12; i++) { const a = i * 1.5 + (s > 0 ? Math.PI : 0); pts.push([Math.cos(a) * 0.012, H + r * 0.5 + i * 0.055, Math.sin(a) * 0.012]); } k.wire(v, pts, 0.0095, 60, 6); } const q = rng32(3); for (let i = 0; i < 8; i++) { const a = q() * 6.3; k.add(moss(), new THREE.ConeGeometry(0.018, 0.06, 5), [Math.cos(a) * 0.026, H + r * 0.7 + i * 0.07, Math.sin(a) * 0.026], [Math.sin(a) * 1.9, 0, -Math.cos(a) * 1.9], [1, 1, 0.3]); }
      return k.done();
    },
    /* a temple door: a slab with a sun disc cut in it, moss along the lintel */
    door(m) {
      const k = moverKit(), L = m.len, st = stone(), b = bare('#8d8871'), au = gold(), n = lumpNoise(8);
      k.box(st, 0.082, 0.2, L * 2 - 0.006, 0.008, [0, 0.102, 0]); for (const z of [-1, 1]) k.box(b, 0.098, 0.21, 0.036, 0.006, [0, 0.105, z * (L - 0.019)]); k.box(b, 0.098, 0.03, L * 2 - 0.01, 0.006, [0, 0.196, 0]); k.box(b, 0.096, 0.022, L * 2 - 0.01, 0.005, [0, 0.013, 0]);
      for (const s of [-1, 1]) { k.rod(au, 0.05, 0.05, 0.01, [s * 0.042, 0.105, 0], 'x', 30); k.rod(b, 0.027, 0.027, 0.016, [s * 0.042, 0.105, 0], 'x', 24); k.ball(glow('#ffb52e'), 0.013, [s * 0.05, 0.105, 0], [0.5, 1, 1], 12); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.box(au, 0.008, 0.017, 0.007, 0.001, [s * 0.043, 0.105 + Math.cos(a) * 0.066, Math.sin(a) * 0.066], [a, 0, 0]); } for (const e of [-1, 1]) for (let i = 0; i < 2; i++) { const z = e * L * (0.52 + i * 0.2); if (Math.abs(z) > 0.09) { k.box(b, 0.008, 0.1, 0.014, 0.002, [s * 0.044, 0.105, z]); k.box(b, 0.008, 0.014, L * 0.11, 0.002, [s * 0.044, i ? 0.065 : 0.148, z]); } } }
      const q = rng32(12); for (let i = 0; i < 12; i++) { const z = (q() * 2 - 1) * (L - 0.04), w = 0.022 + q() * 0.03; k.add(moss(), lumpGeo(3, (x, y, t) => 1 - 0.4 * n(x * 3 + i, y * 3, t * 3)), [(q() - 0.5) * 0.05, 0.212, z], undefined, [w, 0.012, w * 1.3]); if (i % 4 === 0) k.wire(vine(), [[0.045, 0.212, z], [0.056, 0.18, z + 0.008], [0.055, 0.13 - q() * 0.04, z - 0.006]], 0.005, 8, 5); }
      return k.done();
    },
    /* a raft of bamboo lashed with vine, drawn across */
    bamboo(m) {
      const k = moverKit(), L = m.len, C = ['#c9b458', '#a9a24a', '#8fa044'].map(c => paintOf(c, 0.4)), dark = mat('#6d6a2c', { roughness: 0.8 }), v = vine(), q = rng32(Math.round(L * 100));
      [[0, 0.046], [0, 0.128], [0, 0.198]].forEach(([x, y], i) => { const r = i === 2 ? 0.03 : 0.042, n = 3 + i; k.rod(C[i], r, r, L * 2 - 0.004 - i * 0.012, [x, y, 0], 'z', 18); for (let e = 0; e < n; e++) k.ringed(dark, r + 0.001, 0.0036, [x, y, -L + (e + 0.4 + q() * 0.3) * L * 2 / n]); for (const s of [-1, 1]) k.rod(dark, r * 0.72, r * 0.72, 0.004, [x, y, s * (L - 0.002 - i * 0.006)], 'z', 16); });
      for (const z of [-0.72, 0, 0.72]) { for (let e = -2; e <= 2; e++) k.box(v, 0.096, 0.2, 0.0075, 0.003, [0, 0.112, z * L + e * 0.0085]); k.wire(v, [[0.03, 0.21, z * L], [0.05, 0.236, z * L + 0.03], [0.055, 0.2, z * L + 0.05]], 0.0045, 10, 5); }
      for (let i = 0; i < 6; i++) { const z = (i / 5 * 2 - 1) * L * 0.86, a = q() * 6.3; k.strut(dark, [0, 0.22, z], [Math.sin(a) * 0.02, 0.27, z + Math.cos(a) * 0.02], 0.0035, 0.002, 5); for (let e = 0; e < 3; e++) k.add(moss(), new THREE.ConeGeometry(0.011, 0.066, 4), [Math.sin(a + e * 2) * 0.03, 0.268, z + Math.cos(a + e * 2) * 0.03], [Math.cos(a + e * 2) * 1.7, 0, -Math.sin(a + e * 2) * 1.7], [1, 1, 0.25]); }
      return k.done();
    },
    /* an emerald tree boa, sliding round and round in its own curves */
    python(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, c = texturedOf(GEAR_TEX.scales(), '#4fbf5a', 0.42), y = paintOf('#f4ec9a', 0.4), w = paintOf('#f2f6e4', 0.35), pts = [];
      for (let i = 0; i <= 26; i++) { const u = i / 26, s = Math.sin(u * Math.PI * 3.4); pts.push([s * r * 0.7 * (1 - u * 0.25), r * 0.27, (-0.86 + u * 1.5) * r]); } pts.push([r * 0.02, r * 0.5, r * 0.86], [0, r * 0.9, r * 0.74], [0, r * 1.2, r * 0.8]);
      const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), geo = new THREE.TubeGeometry(cv, 120, r * 0.25, 14), P = geo.attributes.position, o = new THREE.Vector3(); for (let i = 0; i <= 120; i++) { cv.getPointAt(i / 120, o); const f = Math.min(1, 0.12 + i / 120 * 4) * (i > 100 ? 1 - (i - 100) / 20 * 0.22 : 1); for (let q = 0; q <= 14; q++) { const j = i * 15 + q; P.setXYZ(j, o.x + (P.getX(j) - o.x) * f, r * 0.02 + (o.y + (P.getY(j) - o.y) * f) - (i < 90 ? r * 0.25 * (1 - f) : 0), o.z + (P.getZ(j) - o.z) * f); } } geo.computeVertexNormals(); k.add(c, geo);
      for (let i = 10; i < 104; i += 7) { cv.getPointAt(i / 120, o); const f = Math.min(1, 0.12 + i / 120 * 4), t = cv.getTangentAt(i / 120), a = Math.atan2(t.x, t.z); k.add(w, new THREE.SphereGeometry(1, 10, 6), [o.x, o.y + r * 0.22 * f, o.z], [0, a, 0], [r * 0.2 * f, r * 0.05, r * 0.06]); }
      k.ball(c, r * 0.31, [0, r * 1.3, r * 0.98], [0.95, 0.66, 1.35]); k.ball(y, r * 0.27, [0, r * 1.2, r * 1.0], [0.92, 0.4, 1.28]); moverEyes(k, r * 0.09, r * 1.42, r * 1.14, r * 0.19, { white: '#ffcf3a' }); k.wire(litOf('#ff3a4a', 0.3), [[0, r * 1.2, r * 1.3], [0, r * 1.16, r * 1.5], [r * 0.05, r * 1.2, r * 1.62]], r * 0.018, 8, 5);
      const b = moverPart(g, k); b.userData.ch = { ry: [0, 0, 0.16, 4.2, 0] }; return g;
    },
    /* a crocodile lying in its wallow, swinging its jaws from bank to bank */
    croc(m) {
      const g = new THREE.Group(), k = moverKit(), L = m.len, c = texturedOf(GEAR_TEX.scales(), '#7d9a4e', 0.55), d = paintOf('#4f6a2c', 0.5), b = paintOf('#d9cf9a', 0.5), w = paintOf('#fbf6e6', 0.2), hd = L * 0.44, z0 = L - hd;
      k.lump(c, 12, (x, y, z) => 1 - 0.06 * Math.max(0, y) * Math.abs(Math.sin(z * 16)), [0, 0.066, z0 * 0.42], undefined, [0.072, 0.062, z0 * 0.72]); k.ball(b, 1, [0, 0.036, z0 * 0.42], [0.064, 0.034, z0 * 0.66]);
      for (let i = 0; i < 8; i++) for (const s of [-1, 1]) k.cone(d, 0.012, 0.03, [s * 0.024, 0.126 - Math.abs(i - 3.4) * 0.006, -0.04 + i * z0 * 0.13], [-0.35, 0, s * -0.2], 5);
      k.box(c, 0.096, 0.036, hd, 0.014, [0, 0.03, z0 + hd / 2 - 0.004]); k.box(b, 0.08, 0.01, hd * 0.92, 0.004, [0, 0.05, z0 + hd / 2]); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) k.cone(w, 0.0062, 0.022, [s * 0.04, 0.062, z0 + hd * (0.24 + i * 0.1)], undefined, 6);
      const j = moverKit(); j.box(c, 0.096, 0.04, hd, 0.014, [0, 0.014, hd / 2 - 0.006]); j.box(b, 0.08, 0.008, hd * 0.9, 0.003, [0, -0.008, hd / 2]); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) j.cone(w, 0.0062, 0.022, [s * 0.04, -0.018, hd * (0.28 + i * 0.1)], [Math.PI, 0, 0], 6); for (const s of [-1, 1]) { j.ball(d, 0.024, [s * 0.03, 0.04, hd * 0.13], undefined, 14); j.ball(litOf('#ffd23a', 0.6), 0.0165, [s * 0.041, 0.047, hd * 0.17], undefined, 12); j.ball(ink(), 0.008, [s * 0.052, 0.049, hd * 0.19], [0.6, 1.4, 1], 8); j.ball(d, 0.0125, [s * 0.02, 0.037, hd * 0.92], undefined, 10); }
      const jaw = moverPart(g, j, [0, 0.074, z0]); jaw.userData.ch = { rx: [-0.3, 0, 0.17, 3.1, 0] };
      const p = moverKit(); p.ringed(mat('#5b4630', { roughness: 1 }), 0.1, 0.022, [0, 0.004, 0], [Q90, 0, 0], [1, 1, 0.5]); for (const [a, h] of [[2.2, 0.3], [2.8, 0.24], [3.6, 0.34], [4.3, 0.22]]) { p.strut(vine(), [Math.sin(a) * 0.07, 0, Math.cos(a) * 0.07], [Math.sin(a) * 0.085, h, Math.cos(a) * 0.085], 0.0045, 0.003, 5); p.pill(mat('#6b4423', { roughness: 1 }), 0.011, 0.04, [Math.sin(a) * 0.085, h, Math.cos(a) * 0.085], [0, 0, 0]); }
      g.add(k.done(), p.done()); return g;
    },
  });
}
