/* world 4, snow peak: pine-green lanes on deep snow, blue glare ice, snowmen with scarves,
   lumpy rolling snowballs, a red ski-lift bar, far white peaks and gentle snowfall. */
const C4_FLAKE_SVG = '<svg viewBox="0 0 64 64"><path d="M6 52 L24 22 L32 32 L40 16 L58 52 Z" fill="#6fc0df"/><path d="M19 30 L24 22 L28 27 L24 30 Z M36 23 L40 16 L45 25 L40 23 Z" fill="#fffdf7"/><g stroke="#fffdf7" stroke-width="3" stroke-linecap="round"><path d="M32 40 V52 M27 43 L37 49 M27 49 L37 43"/></g></svg>';
const C4_SNOW = '#fffdf7';
function c4Snowman(p) {
  const g = new THREE.Group(), white = mat(C4_SNOW, { roughness: 0.9 }), coal = mat('#3a2c1e');
  const r = p.r, base = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), white); base.position.y = r * 0.92;
  const mid = new THREE.Mesh(new THREE.SphereGeometry(r * 0.74, 20, 14), white); mid.position.y = r * 2.15;
  const head = new THREE.Mesh(new THREE.SphereGeometry(r * 0.54, 20, 14), white); head.position.y = r * 3.1;
  const nose = new THREE.Mesh(new THREE.ConeGeometry(r * 0.13, r * 0.6, 10), mat('#ef7d6d')); nose.position.set(0, r * 3.1, -r * 0.75); nose.rotation.x = -Math.PI / 2;
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(r * 0.56, r * 0.13, 8, 20), mat('#ef7d6d', { roughness: 0.7 })); scarf.rotation.x = Math.PI / 2; scarf.position.y = r * 2.68;
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.6, r * 0.6, r * 0.08, 18), coal); brim.position.y = r * 3.55;
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.38, r * 0.4, r * 0.55, 18), coal); hat.position.y = r * 3.85;
  g.add(base, mid, head, nose, scarf, brim, hat);
  for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(r * 0.08, 8, 6), coal); e.position.set(sx * r * 0.2, r * 3.22, -r * 0.47); g.add(e); }
  for (const y of [1.95, 2.3]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.08, 8, 6), coal); b.position.set(0, r * y, -r * 0.72); g.add(b); }
  base.castShadow = mid.castShadow = head.castShadow = hat.castShadow = true;
  return g;
}
function c4Pine(r) {
  const g = new THREE.Group(), s = 0.85 + r() * 0.4, green = mat('#4e9a45', { roughness: 0.9, flatShading: true }), snow = mat(C4_SNOW, { roughness: 0.9, flatShading: true });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.07 * s, 0.25 * s, 8), mat('#6e5233')); trunk.position.y = 0.12 * s; g.add(trunk);
  [[0.36, 0.5, 0.45], [0.28, 0.42, 0.75], [0.18, 0.34, 1.02]].forEach(([rad, ht, y]) => {
    const t = new THREE.Mesh(new THREE.ConeGeometry(rad * s, ht * s, 8), green); t.position.y = y * s; t.castShadow = true; g.add(t);
    const c = new THREE.Mesh(new THREE.ConeGeometry(rad * s * 0.55, ht * s * 0.4, 8), snow); c.position.y = (y + ht * 0.32) * s; g.add(c);
  });
  return g;
}
function c4Drift(r) {
  const g = new THREE.Group(), white = mat(C4_SNOW, { roughness: 1, flatShading: true });
  for (let i = 0, n = 2 + Math.floor(r() * 3); i < n; i++) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18 + r() * 0.14, 1), white);
    m.scale.y = 0.45; m.position.set((r() - 0.5) * 0.4, 0, (r() - 0.5) * 0.4); g.add(m);
  }
  return g;
}
/* scatterProps only keeps props 0.5 m off the walls and never checks them against each other, so
   tidy them: drop any prop whose footprint reaches within reach of a wall or floor edge (tall ones
   need more room so their crowns never hang over the course), any that overlaps a kept prop, and
   any standing in the aim camera's line behind the tee. */
function c4Tidy(group, h, make) {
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
  const B = holeBounds(h), r = rng32(44 + h.key.length * 7 + Math.round(B.x1 * 13 + B.z1 * 29));
  for (let tries = 0; kept.length < 20 && tries < 300; tries++) {
    const o = make(r); o.position.set(B.x0 - 3 + r() * (B.x1 - B.x0 + 6), 0, B.z0 - 3 + r() * (B.z1 - B.z0 + 6)); o.rotation.y = r() * Math.PI * 2;
    if (fits(o)) group.add(o); else disposeGroup(o);
  }
}
/* the grid-built zone meshes step along a round pool's edge, so trim every round zone (open water,
   ice pans) with a smooth snow rim that follows the ground just above it */
function c4Rims(group, h) {
  const white = mat(C4_SNOW, { roughness: 0.9 }), W = 0.04;
  for (const zn of h.zones) {
    const poly = zn.poly; if (poly.length <= 4) continue;
    const pts = [];
    poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.04)); for (let k = 0; k < n; k++) pts.push([p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n]); });
    const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length, cz = poly.reduce((a, p) => a + p[1], 0) / poly.length, pos = [], idx = [];
    pts.forEach(([x, z], i) => {
      const d = Math.hypot(x - cx, z - cz) || 1, ox = (x - cx) / d * W, oz = (z - cz) / d * W;
      for (const [px, pz] of [[x - ox, z - oz], [x + ox, z + oz]]) pos.push(px, onFloor(h, px, pz) ? groundH(h, px, pz) + 0.008 : groundH(h, x, z) + 0.008, pz);
      if (!onFloor(h, x, z)) return;   /* a pool that runs under the wall has no rim outside it */
      const a = i * 2, b = ((i + 1) % pts.length) * 2; idx.push(a, b, a + 1, a + 1, b, b + 1);
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, white); m.receiveShadow = true; m.material.side = THREE.DoubleSide; group.add(m);
  }
}
/* paint on the turf: thin flat rings round (cx, cz) that follow the ground, [radius, half-width, colour] each */
function c4Rings(group, h, cx, cz, rings) {
  for (const [r, w, col] of rings) {
    const pos = [], idx = [], N = 72;
    for (let i = 0; i <= N; i++) {
      const a = i / N * Math.PI * 2;
      for (const k of [r - w, r + w]) { const x = cx + Math.sin(a) * k, z = cz + Math.cos(a) * k; pos.push(x, groundH(h, x, z) + 0.006, z); }
      if (i < N) { const b = i * 2; idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat(col, { roughness: 0.8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; group.add(m);
  }
}
/* contour lines straight across a bank from x0 to x1 that follow the ground, [z, half-width, colour] each */
function c4Lines(group, h, x0, x1, lines) {
  for (const [z, w, col] of lines) {
    const pos = [], y = k => groundH(h, (x0 + x1) / 2, z + k) + 0.006;
    for (const [x, k] of [[x0, -w], [x0, w], [x1, w], [x0, -w], [x1, w], [x1, -w]]) pos.push(x, y(k), z + k);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat(col, { roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; group.add(m);
  }
}
/* snow blocks along the top of a run of walls (never over the turf): the igloo's courses of ice */
function c4Blocks(group, h, on) {
  const ice = mat('#dff3fb', { roughness: 0.6, flatShading: true }), snow = mat(C4_SNOW, { roughness: 0.9, flatShading: true });
  h.segs.forEach(([ax, az, bx, bz], i) => {
    if (!on((ax + bx) / 2, (az + bz) / 2)) return;
    const L = Math.hypot(bx - ax, bz - az), y = h.segTop[i][0];
    for (let k = 0; k < 2; k++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(WALL_HALF * 2 - k * 0.015, 0.09, L * (k ? 0.86 : 0.96)), k ? snow : ice);
      b.position.set((ax + bx) / 2, y + 0.045 + k * 0.09, (az + bz) / 2); b.rotation.y = Math.atan2(bx - ax, bz - az); b.castShadow = true; group.add(b);
    }
  });
}
/* a lump of coal: a snowman's button */
function c4Coal(p) {
  const m = new THREE.Mesh(new THREE.DodecahedronGeometry(p.r * 1.02, 0), mat('#2a2622', { roughness: 0.55, flatShading: true }));
  m.position.y = p.r * 0.62; m.rotation.set(p.x * 3, p.z * 5, 0.4); m.castShadow = true;
  return m;
}
/* a glass ball off the Christmas tree, or a big red nose: shiny, with a gold cap when it is a bauble */
function c4Ball(p, col, cap) {
  const g = new THREE.Group(), b = new THREE.Mesh(new THREE.SphereGeometry(p.r, 28, 20), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.12, metalness: 0.25, clearcoat: 1 }));
  b.position.y = p.r * 0.94; b.castShadow = true; g.add(b);
  if (cap) {
    const gold = mat('#f2c14e', { roughness: 0.3, metalness: 0.6 }), c = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.24, p.r * 0.28, p.r * 0.26, 16), gold), o = new THREE.Mesh(new THREE.TorusGeometry(p.r * 0.13, p.r * 0.035, 8, 18), gold);
    c.position.y = p.r * 1.98; o.position.y = p.r * 2.2; g.add(c, o);
  }
  return g;
}
/* a marshmallow: soft, white and a little squashed */
function c4Mallow(p) {
  const pts = [[0, 0], [0.86, 0], [0.99, 0.05], [1, 0.12], [0.99, 0.19], [0.86, 0.235], [0, 0.245]].map(([r, y]) => new THREE.Vector2(r * p.r, y)), m = new THREE.Mesh(new THREE.LatheGeometry(pts, 26), mat(p.x > 0 ? '#ffd9df' : '#fff6ee', { roughness: 0.95, side: THREE.DoubleSide }));
  m.castShadow = true;
  return m;
}
/* a gumdrop: a dome of coloured sugar */
function c4Gumdrop(p) {
  const col = ['#e4572e', '#76b041', '#ffc23d', '#c04c9b'][Math.abs(Math.round(p.x * 7 + p.z * 3)) % 4], pts = [[1, 0], [0.98, 0.06], [0.86, 0.15], [0.66, 0.22], [0.36, 0.265], [0, 0.28]].map(([r, y]) => new THREE.Vector2(r * p.r, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), mat(col, { roughness: 0.45, side: THREE.DoubleSide })); m.castShadow = true;
  return m;
}
/* a jewel in a gold setting */
function c4Gem(p) {
  const g = new THREE.Group(), col = ['#d3302c', '#2f7fd0', '#2fa36b'][Math.abs(Math.round(p.x * 5 + p.z * 3)) % 3];
  const set = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.94, p.r, 0.09, 8), mat('#f2c14e', { roughness: 0.3, metalness: 0.6 })), gem = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.46, p.r * 0.86, p.r * 0.8, 8), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.06, clearcoat: 1, flatShading: true, emissive: new THREE.Color(col), emissiveIntensity: 0.25 }));
  set.position.y = 0.045; gem.position.y = 0.09 + p.r * 0.4; set.castShadow = gem.castShadow = true; g.add(set, gem);
  return g;
}
const C4_POSTS = {
  snowman: c4Snowman, coal: c4Coal, mallow: c4Mallow, gumdrop: c4Gumdrop, gem: c4Gem, nose: p => c4Ball(p, '#e0322b', false),
  bauble: p => c4Ball(p, ['#d3302c', '#f2c14e', '#3a7bd0', '#c04c9b'][Math.abs(Math.round(p.x * 7 + p.z * 5)) % 4], true),
};
/* paint on the turf and the ice: a ribbon w wide along a line of points, following the ground, left open round the cup, the caves, the bells and the water */
function c4Paint(group, h, lines, w, col) {
  const pos = [], ok = (x, z) => onFloor(h, x, z) && Math.hypot(x - h.cup[0], z - h.cup[1]) > 0.17 && h.tubes.every(t => [t.a, t.b, ...(t.outs || []).map(o => o.b)].every(q => Math.hypot(x - q[0], z - q[1]) > 0.16)) && (h.keys || []).every(k => Math.hypot(x - k.x, z - k.z) > k.r + 0.04) && (zoneAt(h, x, z) || {}).surf !== 'water';
  for (const L of lines) for (let i = 0; i + 1 < L.length; i++) {
    const [ax, az] = L[i], [bx, bz] = L[i + 1], d = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(d / 0.06)), nx = (bz - az) / d * w / 2, nz = -(bx - ax) / d * w / 2;
    for (let k = 0; k < n; k++) {
      const q = t => [ax + (bx - ax) * t / n, az + (bz - az) * t / n], a = q(k), b = q(k + 1), v = [[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]];
      if (!v.every(o => ok(o[0], o[1]))) continue;
      const u = v.map(o => [o[0], groundH(h, o[0], o[1]) + 0.007, o[1]]);
      for (const j of [0, 2, 1, 0, 3, 2]) pos.push(...u[j]);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  for (let i = 0, n = g.attributes.normal; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  const m = new THREE.Mesh(g, mat(col, { roughness: 0.85, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; group.add(m);
}
/* an arc of points round (cx, cz), headings in degrees, and a zigzag from x0 to x1 round z */
const c4Bend = (cx, cz, r, a0, a1, n = 30, rz = r) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.sin(a) * r, cz + Math.cos(a) * rz]; });
const c4Zig = (x0, x1, z, d, n) => Array.from({ length: n + 1 }, (_, i) => [x0 + (x1 - x0) * i / n, z + (i % 2 ? d : -d)]);
const C4_RED = '#d3302c', C4_GOLD = '#f2c14e', C4_ICE = '#d6eef8';
/* what is painted on the greens that are shaped like something */
const C4_PAINT = {
  /* the snowman's scarf, his smile and the carrot round the end of his nose */
  '4-1': (g, h) => { c4Paint(g, h, [[[-0.48, 3.98], [0.48, 3.98]], [[0.3, 3.95], [0.52, 3.35]]], 0.15, C4_RED); c4Paint(g, h, [c4Bend(0, 4.95, 0.42, 125, 235, 16)], 0.05, '#2a2622'); c4Paint(g, h, [c4Bend(0, 4.95, 0.21, 0, 360, 30)], 0.06, '#f08a3c'); },
  /* the penguin's bow tie, eye and beak */
  '4-16': (g, h) => { c4Paint(g, h, [[[-0.42, 4.98], [-0.42, 5.36], [0.42, 4.98], [0.42, 5.36], [-0.42, 4.98]]], 0.08, C4_RED); c4Paint(g, h, [c4Bend(0.3, 6.5, 0.17, 0, 360, 30)], 0.05, C4_SNOW); c4Paint(g, h, [[[1.02, 5.86], [1.94, 6.02], [1.94, 6.08], [1.02, 6.38]]], 0.06, '#f08a3c'); },
  /* the carpet up the hall to the throne */
  '4-18': (g, h) => { c4Paint(g, h, [[[0, 4.4], [0, 8.4]]], 0.46, '#b3313f'); c4Paint(g, h, [[[-0.26, 4.4], [-0.26, 8.4]], [[0.26, 4.4], [0.26, 8.4]]], 0.035, C4_GOLD); },
  /* the crystal: six ribs with their needles */
  '14-1': (g, h) => { const at = (a, r, o) => [Math.sin(a) * r + Math.cos(a) * o, 3 + Math.cos(a) * r - Math.sin(a) * o], L = []; for (let k = 0; k < 6; k++) { const a = Math.PI * (1 + k / 3); L.push([at(a, 0.28, 0), at(a, 2.3, 0)]); for (const [r, n] of [[0.75, 0.2], [1.25, 0.4], [1.7, 0.3]]) for (const s of [-1, 1]) L.push([at(a, r, 0), at(a, r + n, s * n)]); } c4Paint(g, h, L, 0.05, C4_ICE); },
  /* tinsel on every tier, and the star at the top */
  '14-13': (g, h) => {
    for (const [z, w, col] of [[1.75, 1.45, C4_GOLD], [2.55, 0.9, C4_RED], [3.75, 1.15, C4_GOLD], [4.45, 0.7, C4_RED], [5.4, 0.85, C4_GOLD]]) c4Paint(g, h, [Array.from({ length: 25 }, (_, i) => { const t = i / 12 - 1; return [t * w, z + 0.1 - 0.16 * (1 - (((t * 1.5 + 1.5) % 1) * 2 - 1) ** 2)]; })], 0.05, col);
    c4Paint(g, h, [Array.from({ length: 11 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 0.2 : 0.42; return [Math.sin(a) * r * 0.8, 6.5 + Math.cos(a) * r * 0.8]; })], 0.05, '#ffe27a');
  },
  /* the snow line under the summit, and the strata of the ledges */
  '14-18': (g, h) => { c4Paint(g, h, [c4Zig(-0.95, 0.95, 7.62, 0.12, 8)], 0.07, C4_SNOW); c4Paint(g, h, [c4Zig(-1.5, 1.5, 5.75, 0.07, 12), c4Zig(-2.0, 2.0, 3.75, 0.07, 14), c4Zig(-2.5, 2.5, 1.45, 0.07, 18)], 0.035, '#9dc3a0'); },
  /* the knitting: a striped cuff and a zigzag round the palm */
  '24-1': (g, h) => { c4Paint(g, h, [[[-0.75, 0.95], [0.75, 0.95]], [[-0.78, 1.25], [0.78, 1.25]]], 0.12, C4_RED); c4Paint(g, h, [c4Zig(-1.0, 1.0, 3.2, 0.1, 12), c4Zig(-0.95, 0.95, 5.35, 0.08, 12)], 0.05, C4_SNOW); },
  /* the stripes of the cane */
  '24-2': (g, h) => {
    const mid = t => t < 3.6 ? [1.0, 0.35 + t, 0] : t < 3.6 + Math.PI ? [Math.cos(t - 3.6), 3.95 + 0.25 + Math.sin(t - 3.6), t - 3.6] : [-1.0, 4.2 - (t - 3.6 - Math.PI), Math.PI], L = [];
    for (let t = 0.75; t < 8; t += 0.46) { const [x, z, a] = mid(t), c = Math.cos(a), s = Math.sin(a), p = (o, d) => [x + o * c - d * s, z + o * s + d * c]; L.push([p(-0.42, -0.14), p(0.42, 0.14)]); }
    c4Paint(g, h, L, 0.17, C4_RED);
  },
  /* a heart on the mug */
  '24-5': (g, h) => c4Paint(g, h, [Array.from({ length: 41 }, (_, i) => { const a = i * Math.PI / 20; return [-0.15 + 0.42 * Math.sin(a) ** 3, 2.15 + 0.027 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))]; })], 0.08, C4_RED),
  /* the reindeer's muzzle, his brows and the grain of his antlers */
  '24-10': (g, h) => { c4Paint(g, h, [c4Bend(0, 1.1, 0.6, 0, 360, 44, 0.62)], 0.05, '#c99a63'); c4Paint(g, h, [-1, 1].map(s => c4Bend(s * 0.38, 2.32, 0.2, -50, 50, 10)), 0.05, '#6d4c30'); c4Paint(g, h, [-1, 1].flatMap(s => [[[s * 0.8, 3.15], [s * 1.65, 3.7], [s * 1.95, 4.9], [s * 1.9, 5.6]], [[s * 1.65, 3.6], [s * 2.8, 3.52]]]), 0.05, '#a9835a'); },
  /* icing along the eaves and the walls */
  '24-15': (g, h) => { c4Paint(g, h, [[[2.1, 4.78], [0, 7.2], [-0.85, 6.2]], c4Zig(-1.95, 0.6, 4.4, 0.05, 16), c4Zig(0.8, 2.0, 4.4, 0.05, 8), c4Zig(-2.0, -0.5, 1.36, 0.05, 10), c4Zig(0.8, 2.0, 1.36, 0.05, 8)], 0.05, C4_SNOW); },
  /* the gold of the crown */
  '24-18': (g, h) => { c4Paint(g, h, [[[-2.4, 1.2], [2.4, 1.2]], [[-2.45, 2.3], [-0.5, 2.3]], [[0.5, 2.3], [2.45, 2.3]], c4Bend(2.7, 5.65, 0.42, 0, 360, 40), c4Bend(-2.7, 5.65, 0.42, 0, 360, 40), c4Bend(0, 6.95, 0.55, 0, 360, 44)], 0.05, C4_GOLD); c4Paint(g, h, [c4Zig(-2.35, 2.35, 1.75, 0.2, 20)], 0.03, C4_GOLD); },
};
WORLD_LOOK[4] = {
  felt: '#3c7f35', wall: '#6fc0df', ground: C4_SNOW, sky: ['#9fcde6', '#f4f8fa'], fog: true, flag: '#ef7d6d', icon: C4_FLAKE_SVG,
  ice: '#4a94b5', water: '#24507e', fast: '#5a9470', skirt: '#d5e6ef', jingle: [659, 784, 988, 1175, 1319],
  prop: r => { const k = r(), o = k < 0.6 ? c4Pine(r) : k < 0.8 ? c4Drift(r) : c4Snowman({ r: 0.14 + r() * 0.03 }); o.userData.prop = true; return o; },
  post: (p, look) => C4_POSTS[p.look] ? C4_POSTS[p.look](p) : defaultPost(p, look),
  decor(group, h) {
    c4Tidy(group, h, lookOf(4).prop); c4Rims(group, h);
    /* an island in the ice is a zone of plain felt: nothing is laid over the turf there */
    for (const o of group.children.slice()) if (o.userData.zoneColor === lookOf(holeWorld(h)).felt) { group.remove(o); disposeGroup(o); }
    if (h.key === '4-5') c4Lines(group, h, -1.33, 1.33, [[6.35, 0.03, C4_SNOW], [6.8, 0.018, '#b9d3e2'], [7.2, 0.018, '#b9d3e2'], [7.6, 0.018, '#b9d3e2'], [8.0, 0.018, '#b9d3e2']]);
    if (h.key === '4-13') c4Blocks(group, h, (x, z) => Math.hypot(x - 0, z - 4.6) < 0.7);
    if (h.key === '14-6') c4Blocks(group, h, (x, z) => Math.hypot(x, z - 3.2) > 1.32 && z > 2.6);
    if (h.key === '4-18') c4Blocks(group, h, (x, z) => Math.hypot(Math.abs(x) - 2.3, z - 3.0) < 0.9 && Math.abs(x) > 1.52);
    if (C4_PAINT[h.key]) C4_PAINT[h.key](group, h);
    if (h.key === '4-15') c4Rings(group, h, 0, 6.2, [[0.36, 0.05, C4_SNOW], [0.6, 0.018, '#b9d3e2'], [0.84, 0.018, '#b9d3e2']]);
    if (h.key === '14-3') c4Rings(group, h, h.cup[0], h.cup[1], [[0.8, 0.03, '#6fc0df'], [0.5, 0.03, C4_SNOW], [0.24, 0.025, '#ef7d6d']]);
    /* far peaks in a ring, well beyond the props and the camera */
    const pts = h.floors.flat(), cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const rock = mat('#b9d3e2', { roughness: 1, flatShading: true }), cap = mat(C4_SNOW, { roughness: 1, flatShading: true }), r = rng32(44);
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * Math.PI * 2 + r() * 0.3, d = 30 + r() * 8, ht = 7 + r() * 7, rad = 5 + r() * 4;
      const peak = new THREE.Mesh(new THREE.ConeGeometry(rad, ht, 7), rock); peak.position.set(cx + Math.sin(a) * d, ht / 2 - 0.05, cz + Math.cos(a) * d);
      const top = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.42, ht * 0.42, 7), cap); top.position.set(0, ht * 0.3, 0); peak.add(top);
      group.add(peak);
    }
    const n = 450, pos = new Float32Array(n * 3), rs = rng32(5);
    for (let i = 0; i < n; i++) { pos[i * 3] = cx + (rs() - 0.5) * 18; pos[i * 3 + 1] = 0.6 + rs() * 6; pos[i * 3 + 2] = cz + (rs() - 0.5) * 18; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const flakes = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.035, transparent: true, opacity: 0.8, depthWrite: false }));
    group.add(flakes); group.userData.snow = flakes;
  },
  tick(group, dt) {
    const pts = group.userData.snow; if (!pts || reducedMotion()) return;
    const a = pts.geometry.attributes.position;
    for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * 0.45; if (y < 0.6) y += 6; a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(y * 2 + i) * dt * 0.05); }
    a.needsUpdate = true;
  },
};

/* ---- what moves on the mountain (see MOVER_LOOKS in game.js) ---- */
{
  const snow = () => mat('#f4f8fb', { roughness: 0.92 }), steel = () => metalOf('#c5ccd4', 0.26), dark = () => satinOf('#5c646e'), ink = () => mat('#1f2530', { roughness: 0.7 }), glass = () => paintOf('#1f3b4d', 0.05), red = () => paintOf('#d3302c', 0.3), wood = (c = '#e8d2b4') => texturedOf(GEAR_TEX.wood(), c, 0.6), orange = () => paintOf('#ff9a1f', 0.35), lamp = (c = '#fff2c4') => litOf(c, 1.4),
    ice = (c = '#7fcbe8', o) => new THREE.MeshPhysicalMaterial(Object.assign({ color: c, roughness: 0.08, transparent: true, opacity: 0.76, clearcoat: 1, emissive: new THREE.Color('#12658f'), emissiveIntensity: 0.4 }, o));
  /* a drift or a hem of snow lying along z */
  const drift = (k, x, y, z0, z1, w, t, s = 1) => { const n = lumpNoise(s), c = Math.max(3, Math.round((z1 - z0) / 0.05)), m = snow(); for (let i = 0; i < c; i++) k.add(m, lumpGeo(3, (a, b, d) => 1 - 0.3 * n(a * 2 + i * 3, b * 2, d * 2)), [x, y, z0 + (i + 0.5) * (z1 - z0) / c], undefined, [w * (0.85 + 0.2 * n(i, 1, 2)), t * (0.8 + 0.5 * n(i * 2, 0, 1)), (z1 - z0) / c * 0.8]); };
  Object.assign(MOVER_LOOKS, {
    /* a snowball that has rolled a long way: lumps, a twig, two pebbles and somebody's mitten in it */
    snowball(m) {
      const g = new THREE.Group(), k = moverKit(), R = m.r, n = lumpNoise(12);
      k.lump(snow(), 18, (x, y, z) => R * (1 - 0.13 * n(x * 2.4, y * 2.4, z * 2.4) - 0.04 * n(x * 8, y * 8, z * 8)) * 1.03, [0, 0, 0]);
      const t = mat('#6d4c30', { roughness: 0.95 }); k.wire(t, [[-R * 0.5, R * 0.62, R * 0.3], [-R * 0.62, R * 0.72, R * 0.2], [-R * 0.5, R * 0.86, R * 0.05]], R * 0.04, 10, 6); k.strut(t, [-R * 0.6, R * 0.7, R * 0.2], [-R * 0.72, R * 0.66, 0], R * 0.03, R * 0.015, 5);
      for (const [x, y, z, w] of [[0.55, -0.5, 0.58, 0.13], [-0.3, -0.6, -0.7, 0.16], [0.7, 0.4, -0.5, 0.1]]) k.rock(mat('#59616b', { roughness: 0.9, flatShading: true }), R * w, 7 + w * 100, [x * R, y * R, z * R], undefined, 2);
      const w = paintOf('#d3302c', 0.6); k.ball(w, R * 0.2, [R * 0.2, R * 0.86, R * 0.2], [0.8, 0.45, 1.1], 14); k.ball(w, R * 0.09, [R * 0.4, R * 0.8, R * 0.22], [1.2, 0.8, 0.9], 10); k.ringed(snow(), R * 0.12, R * 0.05, [R * 0.2, R * 0.84, 0], undefined, [1, 0.7, 1]);
      moverRoll(g, moverPart(g, k, [0, R, 0]), R); return g;
    },
    /* a gondola coming through the station: the long cabin, skis in the rack, its hanger up to the cable */
    gondola(m) {
      const k = moverKit(), L = m.len, r = red(), w = paintOf('#f6f3ec', 0.3), gl = glass(), s = steel(), H = 0.3;
      k.box(r, 0.1, H * 0.36, L * 2 - 0.004, 0.03, [0, H * 0.2, 0]); k.box(w, 0.1, 0.018, L * 2 - 0.02, 0.008, [0, H * 0.39, 0]); k.box(gl, 0.088, H * 0.4, L * 2 - 0.05, 0.02, [0, H * 0.6, 0]); k.box(r, 0.112, 0.034, L * 2 - 0.01, 0.016, [0, H * 0.84, 0]);
      const n = Math.max(2, Math.round(L / 0.11)); for (let i = 0; i <= n; i++) k.box(r, 0.096, H * 0.44, 0.016, 0.005, [0, H * 0.6, -L + 0.03 + i * (L * 2 - 0.06) / n]); for (const x of [-1, 1]) { k.box(ink(), 0.004, H * 0.2, 0.005, 0.001, [x * 0.051, H * 0.2, 0]); for (let i = 0; i < 3; i++) { const z = L * 0.5 + i * 0.026; k.box([orange(), w, paintOf('#2f78c8', 0.3)][i], 0.007, 0.25, 0.013, 0.003, [x * 0.056, 0.155, z]); k.strut([orange(), w, paintOf('#2f78c8', 0.3)][i], [x * 0.056, 0.28, z], [x * 0.068, 0.3, z], 0.005, 0.004, 6); } k.box(s, 0.012, 0.012, 0.09, 0.003, [x * 0.062, 0.1, L * 0.5 + 0.026]); }
      drift(k, 0, H * 0.905, -L + 0.03, L - 0.03, 0.05, 0.013, 3); k.strut(s, [0, H * 0.88, 0], [0, H * 1.5, 0], 0.009, 0.009, 10); k.strut(s, [0, H * 1.02, 0], [0, H * 0.88, L * 0.4], 0.006, 0.006, 8); k.strut(s, [0, H * 1.02, 0], [0, H * 0.88, -L * 0.4], 0.006, 0.006, 8); k.box(ink(), 0.028, 0.036, 0.09, 0.008, [0, H * 1.54, 0]); for (const z of [-1, 1]) k.rod(s, 0.014, 0.014, 0.024, [0, H * 1.6, z * 0.026], 'x', 16);
      return k.done();
    },
    /* blocks sawn from the lake, one with a fish still in it */
    iceblock(m) {
      const k = moverKit(), L = m.len, n = Math.max(2, Math.round(L * 2 / 0.2)), d = L * 2 / n, q = rng32(9), fish = paintOf('#ff8a2a', 0.3), sc = paintOf('#ffd9a0', 0.3);
      for (let i = 0; i < n; i++) { const z = -L + (i + 0.5) * d; k.box(ice(), 0.098, 0.185 + q() * 0.02, d - 0.008, 0.014, [0, 0.096, z], [0, (q() - 0.5) * 0.03, 0]); k.box(ice('#ffffff', { opacity: 0.5 }), 0.012, 0.12, 0.004, 0.001, [0.02, 0.1, z + d * 0.2], [0.5, 0, 0.3]); k.box(ice('#ffffff', { opacity: 0.5 }), 0.03, 0.07, 0.003, 0.001, [-0.01, 0.08, z - d * 0.25], [-0.4, 0.4, 0]); }
      const z = -L + d * (0.5 + Math.floor(n / 2)); k.ball(fish, 0.033, [0, 0.1, z], [0.45, 0.72, 1.5]); k.add(fish, new THREE.ConeGeometry(0.026, 0.04, 4), [0, 0.1, z - 0.062], [Q90, 0, 0], [0.3, 1, 1]); for (const s of [-1, 1]) { k.ball(paintOf('#fff', 0.1), 0.008, [s * 0.012, 0.108, z + 0.034], undefined, 8); k.ball(ink(), 0.005, [s * 0.017, 0.108, z + 0.036], undefined, 7); } k.ball(sc, 0.026, [0, 0.092, z + 0.004], [0.46, 0.5, 1.4]);
      drift(k, 0, 0.2, -L + 0.02, L - 0.02, 0.046, 0.016, 5); return k.done();
    },
    /* a piste basher: rubber tracks, a glazed cab, the blade down in front and the tiller behind */
    groomer(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r * 0.84, rd = red(), i = ink(), s = steel(), hub = dark();
      for (const x of [-1, 1]) { const w = r * 0.4, tr = []; for (let a = 0; a <= 28; a++) { const u = a / 28 * Math.PI * 2, c = Math.cos(u), n = Math.sin(u); tr.push([(c > 0 ? 0.6 : -0.6) * r + c * r * 0.27, r * 0.28 + n * r * 0.27]); } k.flank(i, tr, x * r * 0.76 - w / 2, x * r * 0.76 + w / 2, 0.004); for (let a = 0; a < 22; a++) { const u = a / 22, per = 1.2 * 2 + Math.PI * 0.54; let d = u * per, z, y, t; if (d < 1.2) { z = -0.6 + d; y = 0.56; t = 0; } else if (d < 1.2 + Math.PI * 0.27) { const e = (d - 1.2) / 0.27; z = 0.6 + Math.sin(e) * 0.28; y = 0.28 + Math.cos(e) * 0.28; t = e; } else if (d < 2.4 + Math.PI * 0.27) { z = 0.6 - (d - 1.2 - Math.PI * 0.27); y = 0.005; t = 0; } else { const e = (d - 2.4 - Math.PI * 0.27) / 0.27; z = -0.6 - Math.sin(e) * 0.28; y = 0.28 - Math.cos(e) * 0.28; t = e; } k.box(s, w * 1.04, r * 0.035, r * 0.07, 0.002, [x * r * 0.76, y * r + 0.002, z * r], [t, 0, 0]); } for (const z of [-0.6, -0.2, 0.2, 0.6]) k.rod(hub, r * 0.17, r * 0.17, w * 1.06, [x * r * 0.76, r * 0.26, z * r], 'x', 18); }
      k.box(rd, r * 1.16, r * 0.42, r * 1.36, 0.016, [0, r * 0.62, -r * 0.06]); k.box(rd, r * 1.08, r * 0.24, r * 0.5, 0.014, [0, r * 0.9, -r * 0.5]); k.box(glass(), r * 0.96, r * 0.52, r * 0.62, 0.02, [0, r * 1.12, r * 0.18]); k.box(rd, r * 1.04, r * 0.1, r * 0.74, 0.012, [0, r * 1.42, r * 0.16]); for (const x of [-1, 1]) { for (const z of [-0.13, 0.48]) k.box(rd, r * 0.07, r * 0.54, r * 0.07, 0.003, [x * r * 0.47, r * 1.12, z * r]); k.ball(lamp(), r * 0.075, [x * r * 0.34, r * 1.5, r * 0.46], undefined, 12); k.limb(hub, [x * r * 0.32, r * 0.5, r * 0.6], [x * r * 0.4, r * 0.32, r * 1.0], r * 0.05); }
      k.flank(orange(), [[r * 0.98, 0.004], [r * 1.04, r * 0.24], [r * 0.98, r * 0.5], [r * 1.05, r * 0.5], [r * 1.12, r * 0.24], [r * 1.06, 0.004]], -r * 0.98, r * 0.98, 0.002); k.box(i, r * 1.7, r * 0.14, r * 0.16, 0.005, [0, r * 0.1, -r * 1.02]); k.ball(litOf('#ff9a1f', 1.5), r * 0.07, [0, r * 1.52, -r * 0.05], undefined, 12); drift(k, 0, r * 0.06, r * 1.02, r * 1.2, r * 0.8, r * 0.13, 6);
      g.add(k.done()); g.userData.turn = true; return g;
    },
    /* a penguin with somewhere to be: it stands, then waddles across */
    penguin(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, b = paintOf('#1d2432', 0.42), w = paintOf('#fbfaf5', 0.5), o = orange(), sc = paintOf('#d3302c', 0.7);
      k.lump(b, 12, (x, yy, z) => r * (1 - 0.18 * Math.max(0, yy)), [0, r * 1.06, 0], undefined, [0.94, 1.12, 0.92]); k.lump(w, 12, (x, yy, z) => r * (1 - 0.18 * Math.max(0, yy)), [0, r * 1.0, r * 0.13], undefined, [0.79, 1.0, 0.86]); k.ball(b, r * 0.6, [0, r * 2.22, r * 0.02], [1, 0.96, 0.98]); for (const s of [-1, 1]) k.ball(w, r * 0.3, [s * r * 0.2, r * 2.22, r * 0.34], [0.92, 1.1, 0.8]); moverEyes(k, r * 0.085, r * 2.32, r * 0.58, r * 0.2);
      k.add(o, new THREE.ConeGeometry(r * 0.17, r * 0.42, 14), [0, r * 2.1, r * 0.74], [Q90, 0, 0], [1.2, 1, 0.7]); k.ringed(sc, r * 0.54, r * 0.13, [0, r * 1.78, r * 0.02], [Q90, 0, 0], [1, 1, 0.9]); k.box(sc, r * 0.24, r * 0.6, r * 0.09, 0.006, [r * 0.34, r * 1.44, r * 0.72], [-0.2, 0, 0.14]); for (let i = 0; i < 4; i++) k.box(w, r * 0.03, r * 0.1, r * 0.07, 0.002, [r * (0.23 + i * 0.06) + r * 0.05, r * 1.1, r * 0.8], [0, 0, 0.14]); k.add(b, new THREE.ConeGeometry(r * 0.2, r * 0.34, 8), [0, r * 0.3, -r * 0.9], [-2.0, 0, 0], [1, 1, 0.4]);
      const body = moverPart(g, k); body.userData.ch = { rz: [0, 0, 0.13, 2.1 / r, 0] }; body.userData.by = 1;
      for (const s of [-1, 1]) { const f = moverKit(); for (let i = -1; i <= 1; i++) f.ball(o, r * 0.13, [i * r * 0.15, 0, r * 0.12 - Math.abs(i) * r * 0.05], [0.8, 0.45, 1.7], 10); const q = moverPart(g, f, [s * r * 0.4, r * 0.075, r * 0.3]); q.userData.ch = { pz: [r * 0.3, 0, r * 0.24, 2.1 / r, s > 0 ? 0 : Math.PI] }; q.userData.by = 1; const a = moverKit(); a.ball(b, r * 0.5, [s * r * 0.06, -r * 0.42, 0], [0.24, 1, 0.56]); const fl = moverPart(body, a, [s * r * 0.86, r * 1.5, 0]); fl.userData.ch = { rz: [s * 0.32, 0, 0.16, 2.1 / r, 0] }; fl.userData.by = 1; }
      g.userData.turn = true; return g;
    },
    /* a sledge on two curled runners, loaded with parcels */
    sled(m) {
      const k = moverKit(), r = m.r, w = wood(), s = steel(), box = (c, rb, x, y, z, a, b, d, t) => { k.box(c, a * r, b * r, d * r, 0.006, [x * r, y * r, z * r], [0, t, 0]); k.turn(0); k.box(rb, a * r * 1.012, b * r * 1.012, r * 0.1, 0.002, [x * r, y * r, z * r], [0, t, 0]); k.box(rb, r * 0.1, b * r * 1.014, d * r * 1.012, 0.002, [x * r, y * r, z * r], [0, t, 0]); for (const e of [-1, 1]) k.add(rb, new THREE.TorusGeometry(r * 0.1, r * 0.035, 7, 16), [x * r + e * r * 0.09, (y + b / 2 + 0.06) * r, z * r], [0.4, t, e * 0.9], [1.3, 0.8, 1]); };
      for (const x of [-1, 1]) { k.wire(s, [[x * r * 0.62, r * 0.05, -r * 1.0], [x * r * 0.62, r * 0.045, 0], [x * r * 0.62, r * 0.05, r * 0.7], [x * r * 0.62, r * 0.24, r * 1.02], [x * r * 0.62, r * 0.52, r * 0.98], [x * r * 0.62, r * 0.56, r * 0.78]], r * 0.05, 40, 8); for (const z of [-0.72, 0, 0.62]) k.strut(w, [x * r * 0.62, r * 0.06, z * r], [x * r * 0.56, r * 0.4, z * r], r * 0.05, r * 0.05, 8); }
      for (let i = -2; i <= 2; i++) k.box(w, r * 0.27, r * 0.08, r * 1.86, 0.004, [i * r * 0.3, r * 0.42, -r * 0.04]); for (const z of [-0.72, 0, 0.62]) k.box(w, r * 1.46, r * 0.07, r * 0.13, 0.003, [0, r * 0.35, z * r]); k.wire(red(), [[-r * 0.62, r * 0.54, r * 0.86], [-r * 0.3, r * 0.6, r * 1.1], [r * 0.3, r * 0.6, r * 1.1], [r * 0.62, r * 0.54, r * 0.86]], r * 0.03, 20, 6);
      const c = (h, q = 0.45) => paintOf(h, q); box(c('#c92f3a'), c('#ffd66e', 0.25), -0.22, 0.82, -0.36, 0.92, 0.72, 0.82, 0.06); box(c('#2f7fc4'), c('#f6f3ec', 0.25), 0.36, 0.7, 0.42, 0.62, 0.48, 0.56, -0.2); box(c('#3f9a55'), c('#e8424a', 0.25), -0.34, 0.68, 0.46, 0.5, 0.44, 0.5, 0.3); box(c('#f0b23a'), c('#7a3fb0', 0.25), -0.12, 1.4, -0.36, 0.56, 0.44, 0.54, 0.5);
      const t = k.done(); t.children.forEach(o => { o.castShadow = true; }); return t;
    },
    /* a ring seal, up through its breathing hole with a fish */
    seal(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, c = paintOf('#6f7f8e', 0.2), l = paintOf('#c9d3da', 0.3), i = paintOf('#12151a', 0.1), f = paintOf('#5fb4d8', 0.2);
      k.lump(c, 12, (x, y, z) => r * (1 - 0.2 * Math.max(0, y)), [0, r * 0.72, 0], undefined, [0.99, 1.5, 0.99]); k.ball(l, r * 0.78, [0, r * 0.8, r * 0.2], [0.86, 1.4, 0.92]); k.ball(c, r * 0.72, [0, r * 2.12, r * 0.12], [1, 0.92, 1.02]); for (const s of [-1, 1]) { k.ball(l, r * 0.3, [s * r * 0.17, r * 1.92, r * 0.72], [1, 0.82, 0.8]); k.ball(i, r * 0.15, [s * r * 0.33, r * 2.28, r * 0.68], [1, 1.15, 0.7]); k.ball(l, r * 0.035, [s * r * 0.36, r * 2.34, r * 0.79], undefined, 7); for (let q = -1; q <= 1; q++) k.strut(l, [s * r * 0.3, r * (1.92 + q * 0.05), r * 0.9], [s * r * 0.74, r * (1.95 + q * 0.14), r * 0.98], r * 0.012, r * 0.005, 4); k.ball(c, r * 0.42, [s * r * 0.82, r * 0.72, r * 0.36], [0.34, 0.95, 0.6]); }
      k.ball(i, r * 0.12, [0, r * 2.06, r * 0.98], [1.25, 0.8, 0.7]); k.ball(f, r * 0.2, [0, r * 1.7, r * 0.92], [1.9, 0.8, 0.5]); k.add(f, new THREE.ConeGeometry(r * 0.16, r * 0.26, 4), [r * 0.48, r * 1.7, r * 0.92], [0, 0, Q90], [1, 1, 0.3]); k.ball(i, r * 0.03, [-r * 0.24, r * 1.74, r * 1.0], undefined, 7); for (const [a, y] of [[0.8, 1.2], [2.4, 1.5], [3.5, 1.1], [4.6, 1.6], [5.4, 0.9]]) k.ball(paintOf('#4e5c69', 0.25), r * 0.12, [Math.sin(a) * r * 0.86, y * r, Math.cos(a) * r * 0.86], undefined, 8);
      moverRise(g, moverPart(g, k), r * 3.1, 0.8); const h = moverKit(); h.add(mat('#123a56', { roughness: 0.1 }), new THREE.CircleGeometry(r * 1.03, 34), [0, 0.003, 0], [-Q90, 0, 0]); for (let q = 0; q < 14; q++) { const a = q * Math.PI / 7; h.box(ice('#e8f6fc', { opacity: 0.9 }), r * 0.3, r * 0.1, r * 0.46, 0.003, [Math.sin(a) * r * 1.13, r * 0.03, Math.cos(a) * r * 1.13], [0.12 * Math.cos(a * 3), a + Q90, 0.1 * Math.sin(a * 5)]); } g.add(h.done()); return g;
    },
    /* a slalom gate let loose: two poles and the race banner between them, swung round its hinge */
    slalom(m) {
      const k = moverKit(), L = m.len, r = red(), b = paintOf('#1f63b8', 0.45), w = paintOf('#f6f3ec', 0.45), i = ink();
      k.rod(dark(), 0.075, 0.06, 0.03, [0, 0.015, 0], 'y', 26); for (const [z, h] of [[0, 0.5], [L - 0.022, 0.42]]) { for (let q = 0; q < 6; q++) k.rod(q % 2 ? w : r, 0.021, 0.021, h / 6, [0, h * (q + 0.5) / 6, z], 'y', 18); k.ball(r, 0.023, [0, h, z], undefined, 14); }
      k.box(r, 0.036, 0.2, L - 0.05, 0.01, [0, 0.13, L / 2 - 0.01]); k.box(w, 0.04, 0.05, L - 0.06, 0.004, [0, 0.13, L / 2 - 0.01]); const n = Math.max(3, Math.round(L / 0.1)); for (let q = 0; q < n; q++) k.box(b, 0.043, 0.036, 0.026, 0.002, [0, 0.13, 0.05 + (q + 0.5) * (L - 0.1) / n], [0.6, 0, 0]);
      for (const y of [0.018, 0.23]) k.rod(i, 0.0115, 0.0115, L, [0, y, L / 2], 'z', 10); for (const z of [0.03, L - 0.05]) for (const y of [0.03, 0.22]) k.ringed(i, 0.025, 0.006, [0, y, z < L / 2 ? 0 : L - 0.022], [Q90, 0, 0]); k.box(i, 0.09, 0.03, 0.1, 0.01, [0, 0.03, L - 0.05]); drift(k, 0, 0.012, -0.05, 0.05, 0.09, 0.02, 2);
      return k.done();
    },
    /* the yeti: out of the drift, arms up */
    yeti(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, f = mat('#eef4f8', { roughness: 1 }), sh = mat('#c5d6e2', { roughness: 1 }), b = paintOf('#6aa7c9', 0.5), i = paintOf('#141820', 0.1), h = paintOf('#e9dcc0', 0.35), n = lumpNoise(2);
      k.lump(f, 22, (x, y, z) => r * (1 - 0.13 * n(x * 5, y * 3.2, z * 5) - 0.12 * Math.max(0, y)), [0, r * 0.95, 0], undefined, [1.04, 1.42, 1.0]);
      const q = rng32(5); for (let t = 0; t < 70; t++) { const a = q() * 6.3, y = q() * 2.1, w = Math.sqrt(Math.max(0.05, 1 - ((y - 0.9) / 1.45) ** 2)) * r * 0.92; k.add(t % 3 ? f : sh, new THREE.ConeGeometry(r * 0.1, r * 0.36, 5), [Math.sin(a) * w, y * r + r * 0.1, Math.cos(a) * w], [2.5 * Math.cos(a), 0, -2.5 * Math.sin(a)], [1, 1, 0.6]); }
      k.ball(b, r * 0.56, [0, r * 1.72, r * 0.5], [1.1, 0.86, 0.7]); moverEyes(k, r * 0.13, r * 1.86, r * 0.84, r * 0.2); k.box(sh, r * 0.68, r * 0.13, r * 0.18, 0.006, [0, r * 2.05, r * 0.82], [0.2, 0, 0]); k.ball(b, r * 0.09, [0, r * 1.72, r * 0.92], [1.3, 0.8, 0.8], 10); k.box(i, r * 0.5, r * 0.2, r * 0.05, 0.006, [0, r * 1.5, r * 0.84], [0.15, 0, 0]); for (const s of [-1, 1]) { k.cone(h, r * 0.055, r * 0.16, [s * r * 0.17, r * 1.5, r * 0.9], undefined, 8); k.cone(h, r * 0.12, r * 0.4, [s * r * 0.5, r * 2.42, r * 0.06], [0, 0, -s * 0.5], 12); }
      for (const s of [-1, 1]) { k.limb(f, [s * r * 0.72, r * 1.3, 0], [s * r * 1.0, r * 2.1, r * 0.2], r * 0.28); k.ball(b, r * 0.27, [s * r * 1.04, r * 2.36, r * 0.28], [1, 1.1, 0.7]); for (let c = -1; c <= 1; c++) { k.limb(b, [s * r * 1.04 + c * r * 0.13, r * 2.5, r * 0.3], [s * r * 1.04 + c * r * 0.2, r * 2.76, r * 0.36], r * 0.075); k.cone(h, r * 0.04, r * 0.12, [s * r * 1.04 + c * r * 0.215, r * 2.88, r * 0.38], undefined, 6); } }
      moverRise(g, moverPart(g, k), r * 3.2, 0.75); const d = moverKit(); for (let a = 0; a < 16; a++) d.add(snow(), lumpGeo(2, (x, y, z) => 1 - 0.3 * n(x * 2 + a, y * 2, z * 2)), [Math.sin(a * Math.PI / 8) * r * 1.1, 0.004, Math.cos(a * Math.PI / 8) * r * 1.1], undefined, [r * 0.26, r * 0.12, r * 0.26]); d.add(mat('#9fb6c8', { roughness: 1 }), new THREE.CircleGeometry(r * 1.03, 30), [0, 0.003, 0], [-Q90, 0, 0]); g.add(d.done()); return g;
    },
    /* a snow crystal turned loose: frosted arms with their side branches, a steel spindle through the middle */
    flake(m) {
      const k = moverKit(), L = m.len, n = m.blades || 1, c = ice('#bfe8f7', { opacity: 0.86 }), w = paintOf('#f3fbff', 0.15), s = steel();
      for (let q = 0; q < n; q++) { k.turn(q * Math.PI / n); k.box(c, 0.072, 0.09, L * 2 - 0.01, 0.018, [0, 0.082, 0]); k.box(w, 0.03, 0.105, L * 2 - 0.03, 0.01, [0, 0.082, 0]); for (const e of [-1, 1]) { k.box(c, 0.1, 0.11, 0.05, 0.02, [0, 0.082, e * (L - 0.028)]); k.add(w, new THREE.OctahedronGeometry(0.03, 0), [0, 0.156, e * (L - 0.028)]); for (const [u, l] of [[0.42, 0.1], [0.66, 0.075]]) for (const x of [-1, 1]) k.strut(c, [0, 0.15, e * u * L], [x * l, 0.2, e * (u * L + l * 0.7)], 0.016, 0.007, 6); } }
      k.turn(0); for (let q = 0; q < 6; q++) { const a = q * Math.PI / 3; k.add(w, new THREE.OctahedronGeometry(0.034, 0), [Math.sin(a) * 0.08, 0.26, Math.cos(a) * 0.08], [0, a, 0], [0.7, 0.7, 1.8]); } k.rod(s, 0.062, 0.05, 0.19, [0, 0.095, 0], 'y', 26); k.rod(s, 0.02, 0.02, 0.12, [0, 0.24, 0], 'y', 14); k.add(c, new THREE.OctahedronGeometry(0.05, 0), [0, 0.32, 0], undefined, [1, 1.5, 1]);
      return k.done();
    },
  });
}
