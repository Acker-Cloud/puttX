/* world 7, the haunted castle: a purple night, mossy felt, lavender stone, glowing pumpkins and
   lanterns, gargoyle posts, turnstile windmills, iron portcullis gates and friendly ghosts.
   Bats circle overhead and the ghosts bob (both still under reduced motion). */
const C7_ICON = '<svg viewBox="0 0 64 64"><circle cx="46" cy="16" r="10" fill="#ffd66e"/><circle cx="51" cy="12" r="8" fill="#2a2152"/>' +
  '<path d="M8 58 V30 H12 V25 H16 V30 H20 V25 H24 V30 H28 V40 H36 V30 H40 V25 H44 V30 H48 V25 H52 V30 H56 V58 Z" fill="#a39cb5"/>' +
  '<path d="M27 58 V49 a5 5 0 0 1 10 0 V58 Z" fill="#4a3826"/><rect x="15" y="36" width="5" height="7" rx="2" fill="#ffd66e"/><rect x="44" y="36" width="5" height="7" rx="2" fill="#ffd66e"/></svg>';
const C7_STONE = '#a39cb5', C7_DARK = '#2a2152', C7_GLOW = '#ffd66e', C7_PUMPKIN = '#f28c38';
const c7Glow = (color, k = 1) => mat(color, { emissive: color, emissiveIntensity: k, roughness: 0.6 });
function c7Pumpkin(r) {
  const g = new THREE.Group(), s = 0.11 + r() * 0.06;
  const body = new THREE.Mesh(new THREE.SphereGeometry(s, 16, 12), mat(C7_PUMPKIN, { roughness: 0.6, emissive: 0x5a2400 }));
  body.scale.y = 0.75; body.position.y = s * 0.75; body.castShadow = true;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.022, 0.06, 8), mat('#4e9a45')); stem.position.y = s * 1.5 + 0.02;
  g.add(body, stem);
  /* the face is cut flush into the skin: flat triangle eyes and a three-piece grin that follows the curve */
  const glow = c7Glow(C7_GLOW, 1.4), skin = (x, y) => -Math.sqrt(Math.max(0, s * s * (1 - ((y - s * 0.75) / (s * 0.75)) ** 2) - x * x));
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.18, s * 0.18, 0.02, 3), glow);
    eye.rotation.set(-Math.PI / 2, 0, 0); eye.position.set(sx * s * 0.35, s * 0.95, skin(sx * s * 0.35, s * 0.95) + 0.004); g.add(eye);
  }
  for (const gx of [-0.27, 0, 0.27]) {
    const x = gx * s, gy = s * (gx ? 0.5 : 0.45), z = skin(x, gy);
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(s * 0.27, s * 0.13, 0.02), glow); tooth.position.set(x, gy, z + 0.004);
    tooth.rotation.y = -Math.atan2(x, -z); g.add(tooth);
  }
  return g;
}
function c7Lantern(r) {
  const g = new THREE.Group(), hgt = 0.5 + r() * 0.25;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, hgt, 8), mat('#4a3826')); pole.position.y = hgt / 2; pole.castShadow = true;
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.14, 0.12), c7Glow(C7_GLOW, 1.6)); lamp.position.y = hgt + 0.07;
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.08, 4), mat('#4a3826')); cap.position.y = hgt + 0.18; cap.rotation.y = Math.PI / 4;
  g.add(pole, lamp, cap); return g;
}
function c7Grave(r) {
  const g = new THREE.Group(), w = 0.16 + r() * 0.08, hgt = 0.22 + r() * 0.1;
  const slab = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, 0.06), mat(C7_STONE, { roughness: 0.9 })); slab.position.y = hgt / 2; slab.castShadow = true;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, 0.06, 16), mat(C7_STONE, { roughness: 0.9 }));
  top.rotation.x = Math.PI / 2; top.position.y = hgt;
  g.add(slab, top); g.rotation.z = (r() - 0.5) * 0.2; return g;
}
/* a cheeky stone gargoyle crouched on a pedestal */
function c7Gargoyle(p) {
  const g = new THREE.Group(), r = p.r, stone = mat(C7_STONE, { roughness: 0.85 }), dark = mat('#7d7596', { roughness: 0.85 });
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.1, 0.16, 16), dark); ped.position.y = 0.08; ped.castShadow = true;
  const body = new THREE.Mesh(new THREE.SphereGeometry(r * 0.8, 16, 12), stone); body.position.y = 0.16 + r * 0.7; body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(r * 0.55, 16, 12), stone); head.position.set(0, 0.16 + r * 1.55, -r * 0.2); head.castShadow = true;
  g.add(ped, body, head);
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.02, r * 0.9, r * 0.9), dark); wing.position.set(s * r * 0.85, 0.16 + r * 1.05, r * 0.2); wing.rotation.z = s * 0.5;
    const horn = new THREE.Mesh(new THREE.ConeGeometry(r * 0.13, r * 0.4, 8), dark); horn.position.set(s * r * 0.3, 0.16 + r * 2.05, -r * 0.2); horn.rotation.z = -s * 0.3;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.1, 8, 6), c7Glow(C7_GLOW, 1.5)); eye.position.set(s * r * 0.2, 0.16 + r * 1.6, -r * 0.7);
    g.add(wing, horn, eye);
  }
  return g;
}
/* the round table: an oak drum as wide as the post, a pale top with a painted sun, a candle in the middle */
function c7Table(p) {
  const g = new THREE.Group(), r = p.r;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.2, 40), mat('#7a5a3c', { roughness: 0.8 })); drum.position.y = 0.1; drum.castShadow = true;
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.06, 40), mat('#c79b63', { roughness: 0.6 })); top.position.y = 0.23; top.castShadow = true;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.34, r * 0.34, 0.01, 32), mat('#8f7dc6', { roughness: 0.7 })); disc.position.y = 0.265;
  g.add(drum, top, disc);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, ray = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, r * 0.5), mat(i % 2 ? '#7a5a3c' : '#f28c38', { roughness: 0.7 }));
    ray.position.set(Math.sin(a) * r * 0.65, 0.265, Math.cos(a) * r * 0.65); ray.rotation.y = a; g.add(ray);
  }
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.12, 12), mat('#fffdf7', { roughness: 0.6 })); wax.position.y = 0.33;
  const fire = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 8), c7Glow(C7_GLOW, 1.8)); fire.position.y = 0.42;
  g.add(wax, fire); return g;
}
/* a knight's stool: a round leg and a cushion */
function c7Stool(p) {
  const g = new THREE.Group();
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, 0.13, 20), mat('#7a5a3c', { roughness: 0.8 })); leg.position.y = 0.065; leg.castShadow = true;
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.95, p.r, 0.06, 20), mat('#ef7d6d', { roughness: 0.6 })); seat.position.y = 0.16;
  g.add(leg, seat); return g;
}
/* chessmen: a stone pawn (a post) and a dark rook with battlements (a sliding disc) */
function c7Pawn(p) {
  const g = new THREE.Group(), m = mat('#e4deef', { roughness: 0.5 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, 0.08, 24), m); base.position.y = 0.04; base.castShadow = true;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.38, p.r * 0.85, 0.16, 20), m); neck.position.y = 0.16; neck.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(p.r * 0.6, 20, 14), m); head.position.y = 0.29; head.castShadow = true;
  g.add(base, neck, head); return g;
}
/* the clock: brass hour studs, and one great hand with a tail, as long each side as the sim's bar */
function c7Hour(p) {
  const g = new THREE.Group(), stud = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.9, p.r, 0.18, 20), mat('#d8b25a', { roughness: 0.35, metalness: 0.4 })); stud.position.y = 0.09; stud.castShadow = true;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(p.r * 0.9, 16, 10), mat('#fffdf7', { roughness: 0.4 })); cap.position.y = 0.18; cap.scale.y = 0.5;
  g.add(stud, cap); return g;
}
/* a dragon's tooth */
function c7Tooth(p) {
  const g = new THREE.Group(), t = new THREE.Mesh(new THREE.ConeGeometry(p.r * 1.25, p.top, 14), mat('#fff6e0', { roughness: 0.4 })); t.position.y = p.top / 2; t.castShadow = true;
  g.add(t); return g;
}
/* the furniture of the castle, one round foot each: what stands on it goes above the ball */
const C7_POSTS = {
  /* a tombstone on a round plinth: a rounded slab, a carved cross, moss along the top */
  tomb(p) {
    const k = moverKit(), r = p.r, s = texturedOf(GEAR_TEX.stone(), '#b3adbf', 0.92), d = mat('#6f687f', { roughness: 0.95 }), w = r * 0.82, H = 0.24;
    k.rod(d, r, r * 0.94, 0.07, [0, 0.035, 0], 'y', 28); k.rod(s, r * 0.9, r * 0.86, 0.02, [0, 0.078, 0], 'y', 28);
    k.box(s, w * 2, H, 0.055, 0.012, [0, 0.08 + H / 2, 0]); k.add(s, new THREE.CylinderGeometry(w, w, 0.055, 28, 1, false, -Q90, Math.PI), [0, 0.08 + H, 0], [Q90, Math.PI, 0]);
    for (const z of [-1, 1]) { k.box(d, 0.016, 0.13, 0.008, 0.002, [0, 0.08 + H * 0.9, z * 0.028]); k.box(d, 0.075, 0.016, 0.008, 0.002, [0, 0.08 + H * 1.02, z * 0.028]); k.box(d, w * 1.3, 0.008, 0.008, 0.002, [0, 0.14, z * 0.028]); }
    const m = mat('#5d7a48', { roughness: 1 }), n = lumpNoise(6); for (const [x, y] of [[-0.5, 0.86], [0.2, 0.98], [0.65, 0.76]]) k.add(m, lumpGeo(3, (u, v, q) => 1 - 0.4 * n(u * 3, v * 3, q * 3)), [x * w, 0.08 + H + y * w, 0.004], undefined, [w * 0.3, 0.012, 0.034]);
    const g = k.done(); g.rotation.set(0.05, (p.x * 7 % 1) * 0.4, 0.04); g.children.forEach(c => { c.castShadow = true; }); const o = new THREE.Group(); o.add(g); return o;
  },
  /* the old well: a ring of stones, black water, a windlass and its bucket */
  well(p) {
    const k = moverKit(), r = p.r, s = texturedOf(GEAR_TEX.stone(), '#aaa3b8', 0.92), d = mat('#7d7590', { roughness: 0.95 }), w = texturedOf(GEAR_TEX.wood(), '#8b7868', 0.72), n = Math.max(8, Math.round(r * 40));
    k.spin(d, [[r, 0], [r, 0.17], [r * 0.7, 0.17], [r * 0.7, 0.06], [0, 0.06]]); k.rod(mat('#0f2430', { roughness: 0.15 }), r * 0.69, r * 0.69, 0.004, [0, 0.11, 0], 'y', 32);
    for (const [y, o] of [[0.045, 0], [0.125, 0.5]]) for (let i = 0; i < n; i++) { const a = (i + o) * 2 * Math.PI / n; k.box(s, 0.03, 0.07, 2 * Math.PI * r / n - 0.012, 0.008, [Math.sin(a) * (r - 0.013), y, Math.cos(a) * (r - 0.013)], [0, a + Q90, 0]); }
    for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n; k.box(s, r * 0.32, 0.03, 2 * Math.PI * r * 0.85 / n - 0.008, 0.006, [Math.sin(a) * r * 0.84, 0.18, Math.cos(a) * r * 0.84], [0, a + Q90, 0]); }
    for (const e of [-1, 1]) k.box(w, 0.035, 0.34, 0.035, 0.004, [e * r * 0.82, 0.34, 0]); k.rod(w, 0.022, 0.022, r * 1.8, [0, 0.45, 0]); k.rod(mat('#c9b48a', { roughness: 1 }), 0.03, 0.03, r * 0.5, [0, 0.45, 0]);
    k.strut(mat('#c9b48a', { roughness: 1 }), [0, 0.43, 0.026], [0, 0.25, 0.026], 0.005); k.rod(w, 0.034, 0.042, 0.07, [0, 0.22, 0.026], 'y', 16); k.rod(satinOf('#5f6470'), 0.043, 0.043, 0.008, [0, 0.24, 0.026], 'y', 16);
    return k.done();
  },
  /* a standing candelabrum: iron foot, three candles */
  candle(p) {
    const k = moverKit(), r = p.r, i = satinOf('#4b4f5c'), g = metalOf('#d8a53a', 0.28), x = mat('#efe6cf', { roughness: 0.62 }), f = litOf('#ffb03a', 2);
    k.spin(i, [[r, 0], [r, 0.05], [r * 0.7, 0.065], [r * 0.3, 0.085], [0.012, 0.12], [0.012, 0.27], [0, 0.27]]); k.rod(g, r * 0.98, r * 0.98, 0.01, [0, 0.045, 0], 'y', 28); k.ball(g, 0.022, [0, 0.17, 0]);
    for (let q = 0; q < 3; q++) { const a = q * 2 * Math.PI / 3 + p.x, u = Math.sin(a) * 0.07, v = Math.cos(a) * 0.07; k.tube(i, [[0, 0.2, 0], [u * 0.7, 0.2, v * 0.7], [u, 0.26, v]], 0.007, 14); k.rod(g, 0.022, 0.012, 0.012, [u, 0.265, v], 'y', 14); k.rod(x, 0.011, 0.011, 0.06, [u, 0.3, v], 'y', 12); k.add(f, new THREE.ConeGeometry(0.0075, 0.028, 8), [u, 0.345, v]); }
    k.rod(x, 0.013, 0.013, 0.08, [0, 0.31, 0], 'y', 12); k.add(f, new THREE.ConeGeometry(0.009, 0.034, 8), [0, 0.368, 0]);
    return k.done();
  },
  /* a fire bowl on a stone drum */
  brazier(p) {
    const k = moverKit(), r = p.r, s = texturedOf(GEAR_TEX.stone(), '#aaa3b8', 0.92), i = satinOf('#4b4f5c'), n = lumpNoise(5);
    k.rod(s, r, r * 0.94, 0.12, [0, 0.06, 0], 'y', 24); k.rod(s, r * 0.7, r * 0.7, 0.05, [0, 0.14, 0], 'y', 24); k.spin(i, [[r * 0.4, 0.16], [r * 1.02, 0.25], [r * 1.05, 0.27], [r * 0.9, 0.262], [0, 0.23]]);
    k.add(litOf('#ff7a2a', 1.5), lumpGeo(5, (x, y, z) => 1 - 0.35 * n(x * 3, y * 3, z * 3)), [0, 0.265, 0], undefined, [r * 0.78, 0.035, r * 0.78]);
    for (let q = 0; q < 5; q++) { const a = q * 1.26, u = q ? r * 0.42 : 0; k.add(litOf(q % 2 ? '#ffb03a' : '#ff8a2a', 2), new THREE.ConeGeometry(r * 0.24, 0.1 + (q ? 0.02 * (q % 3) : 0.07), 7), [Math.sin(a) * u, 0.33 + (q ? 0 : 0.03), Math.cos(a) * u]); }
    return k.done();
  },
  /* a pillar of the great hall, broken off above head height */
  pillar(p) {
    const k = moverKit(), r = p.r, s = texturedOf(GEAR_TEX.stone(), '#b8b2c4', 0.92), d = mat('#8f88a3', { roughness: 0.92 });
    k.spin(d, [[r, 0], [r, 0.06], [r * 0.92, 0.075], [r * 0.86, 0.1], [0, 0.1]]); k.rod(s, r * 0.8, r * 0.76, 0.3, [0, 0.24, 0], 'y', 28);
    for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5; k.rod(d, r * 0.09, r * 0.09, 0.27, [Math.sin(a) * r * 0.78, 0.24, Math.cos(a) * r * 0.78], 'y', 8); }
    k.spin(d, [[r * 0.8, 0.38], [r * 1.0, 0.42], [r * 1.02, 0.45], [r * 0.7, 0.455], [0, 0.45]]); return k.done();
  },
  /* the throne on its round step: high back, gold finials, red velvet */
  throne(p) {
    const k = moverKit(), r = p.r, s = texturedOf(GEAR_TEX.stone(), '#b8b2c4', 0.92), w = texturedOf(GEAR_TEX.wood(), '#8b7868', 0.72), g = metalOf('#d8a53a', 0.28), v = mat('#8f1f2c', { roughness: 0.9 }), u = r * 0.62;
    k.rod(s, r, r, 0.07, [0, 0.035, 0], 'y', 36); k.rod(v, r * 0.9, r * 0.9, 0.006, [0, 0.072, 0], 'y', 36);
    k.box(w, u * 2, 0.14, u * 1.7, 0.012, [0, 0.145, 0]); k.box(v, u * 1.7, 0.03, u * 1.4, 0.012, [0, 0.225, -u * 0.05]); k.box(w, u * 2, 0.5, 0.04, 0.014, [0, 0.36, u * 0.85]); k.box(v, u * 1.5, 0.3, 0.012, 0.005, [0, 0.42, u * 0.82]);
    for (const e of [-1, 1]) { k.box(w, 0.035, 0.11, u * 1.6, 0.008, [e * u * 0.95, 0.27, 0]); k.ball(g, 0.026, [e * u * 0.95, 0.335, -u * 0.75]); k.ball(g, 0.03, [e * u * 0.95, 0.64, u * 0.85]); k.box(g, 0.012, 0.48, 0.046, 0.003, [e * u * 0.95, 0.36, u * 0.85]); }
    k.add(g, new THREE.ConeGeometry(0.05, 0.1, 5), [0, 0.65, u * 0.85]); k.ball(litOf('#ff4a3a', 0.8), 0.022, [0, 0.61, u * 0.8]);
    const o = k.done(); o.rotation.y = (p.face || 0) * Math.PI / 180; const q = new THREE.Group(); q.add(o); return q;
  },
  /* a wine keg on its end: staves and iron hoops */
  keg(p) {
    const k = moverKit(), r = p.r, w = texturedOf(GEAR_TEX.wood(), '#b98a56', 0.72), i = satinOf('#4b4f5c'), H = r * 2.1;
    k.spin(w, [[r * 0.9, 0], [r, 0.03], [r * 1.04, H * 0.5], [r * 0.88, H], [r * 0.82, H], [r * 0.82, H - 0.012], [0, H - 0.012]], undefined, undefined, undefined, 28);
    for (const y of [0.1, 0.34, 0.68, 0.9]) k.rod(i, r * (1.05 - Math.abs(y - 0.5) * 0.24), r * (1.05 - Math.abs(y - 0.5) * 0.24), 0.016, [0, y * H, 0], 'y', 28);
    k.rod(w, 0.016, 0.02, 0.03, [r * 0.3, H, 0], 'y', 12); return k.done();
  },
};
/* a solid block standing on a walled-off outline [[x, z], ...] from height y0, hgt tall */
function c7Block(pts, y0, hgt, m) {
  const sh = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))), b = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: hgt, bevelEnabled: false }), m);
  b.rotation.x = -Math.PI / 2; b.position.y = y0; b.castShadow = true; return b;
}
function c7Bat() {
  const g = new THREE.Group(), black = mat('#1a1530', { roughness: 0.9 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), black); g.add(body);
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.01, 0.12), black); w.position.x = s * 0.13; w.userData.c7Wing = s;
    const pivot = new THREE.Group(); pivot.add(w); g.add(pivot);
  }
  return g;
}
/* scenery hygiene: props never touch each other, and none stands in the camera's way behind the tee */
function c7Tidy(group, h) {
  const a = (h.aim0 !== undefined ? h.aim0 : Math.atan2(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]) * 180 / Math.PI) * Math.PI / 180;
  const dx = Math.sin(a), dz = Math.cos(a), kept = [];
  for (const o of group.children.filter(c => c.userData.c7R)) {
    const px = o.position.x - h.tee[0], pz = o.position.z - h.tee[1], back = -(px * dx + pz * dz), side = Math.abs(px * dz - pz * dx);
    const clash = kept.some(k => Math.hypot(k.position.x - o.position.x, k.position.z - o.position.z) < k.userData.c7R + o.userData.c7R + 0.15);
    if (clash || (back > -1.5 && back < 5.5 && side < 1.9 + Math.max(0, back) * 0.4)) group.remove(o); else kept.push(o);
  }
}
/* gatehouse: where a gate slides into the castle wall, a stone tower hides what has gone in */
function c7Gatehouses(group, h) {
  const stone = mat(C7_STONE, { roughness: 0.85 }), cap = mat('#8f88a3', { roughness: 0.85 });
  for (const m of h.movers) {
    if (m.kind !== 'gate') continue;
    const a = (m.ang || 0) * Math.PI / 180, ux = Math.sin(a), uz = Math.cos(a);
    const ta = m.ax * ux + m.az * uz, tb = m.bx * ux + m.bz * uz, t0 = Math.min(ta, tb) - m.len, t1 = Math.max(ta, tb) + m.len;
    const ox = m.ax - ta * ux, oz = m.az - ta * uz, runs = [];
    let cur = null;
    for (let t = t0; t <= t1 + 1e-6; t += 0.01) {
      const x = ox + t * ux, z = oz + t * uz;
      const onWall = h.segs.some(s => { const c = closestOnSeg(s[0], s[1], s[2], s[3], x, z); return Math.hypot(x - c[0], z - c[1]) < 0.01; });
      if (onWall) { if (!cur) runs.push(cur = [t, t]); else cur[1] = t; } else cur = null;
    }
    for (const [s0, s1] of runs) {
      if (s1 - s0 < 0.08) continue;
      const len = s1 - s0 + 0.04, mid = (s0 + s1) / 2, x = ox + mid * ux, z = oz + mid * uz, y = groundH(h, x, z);
      const tower = new THREE.Group(); tower.position.set(x, y, z); tower.rotation.y = a;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.42, len), stone); body.position.y = 0.21; body.castShadow = true; tower.add(body);
      const n = Math.max(2, Math.round(len / 0.12));
      for (let i = 0; i < n; i++) {
        const c = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.07, len / n * 0.55), cap);
        c.position.set(0, 0.455, -len / 2 + (i + 0.5) * len / n); tower.add(c);
      }
      group.add(tower);
    }
  }
}
WORLD_LOOK[7] = {
  /* mossy felt and dark moat keep the white ball well above 3:1 */
  felt: '#3f7350', wall: C7_STONE, ground: '#3b3556', sky: ['#1a1747', '#5a3486'], fog: true, skirt: '#5e5670',
  sand: '#8a6a4a', fast: '#6a4f8f', water: '#2d6f8f', flag: C7_PUMPKIN, icon: C7_ICON,
  jingle: [392, 466, 587, 698, 784],
  prop: r => {
    const k = r(), o = k < 0.5 ? c7Pumpkin(r) : k < 0.78 ? c7Lantern(r) : c7Grave(r);
    o.userData.c7R = k < 0.5 ? 0.2 : k < 0.78 ? 0.12 : 0.16; return o;
  },
  post: p => { const f = { gargoyle: c7Gargoyle, table: c7Table, stool: c7Stool, pawn: c7Pawn, hour: c7Hour, tooth: c7Tooth, ...C7_POSTS }[p.look]; return f ? f(p) : defaultPost(p, lookOf(7)); },
  decor(group, h) {
    const B = holeBounds(h), r = rng32(77);
    /* `moat` and `pit` [rect, ...]: what lies in the gaps of an open hole, black water or just black; no prop stands in it */
    for (const [polys, m, y] of [[h.moat || [], () => zoneMaterial({ surf: 'water' }, lookOf(holeWorld(h))), -0.02], [h.pit || [], () => new THREE.MeshBasicMaterial({ color: '#07050f' }), -0.022]]) for (const p of polys) {
      const xs = p.map(q => q[0]), zs = p.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0);
      const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0), uv.getY(i) * (z1 - z0));
      const o = new THREE.Mesh(geo, m()); o.rotation.x = -Math.PI / 2; o.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); o.receiveShadow = true; o.name = 'moat'; group.add(o);
      const inside = (x, z, d) => x > x0 - d && x < x1 + d && z > z0 - d && z < z1 + d;
      for (const c of group.children.filter(c => c.userData.c7R && inside(c.position.x, c.position.z, 0.2))) group.remove(c);
      group.traverse(c => {   /* nor does a stone of the flower beds: the last of the set takes its place */
        if (!c.isInstancedMesh) return;
        const M = new THREE.Matrix4(), C = new THREE.Color();
        for (let i = c.count - 1; i >= 0; i--) { c.getMatrixAt(i, M); if (!inside(M.elements[12], M.elements[14], 0.03)) continue; c.count--; c.getMatrixAt(c.count, M); c.setMatrixAt(i, M); if (c.instanceColor) { c.getColorAt(c.count, C); c.setColorAt(i, C); } }
      });
    }
    c7Tidy(group, h); c7Gatehouses(group, h);
    /* the moon and stars */
    const moon = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff1c4', fog: false }));
    moon.position.set(B.cx + 16, 15, B.cz + 34); group.add(moon);
    const n = 600, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = 0.15 + r() * 0.85, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      pos[i * 3] = B.cx + Math.cos(a) * s * 50; pos[i * 3 + 1] = u * 50; pos[i * 3 + 2] = B.cz + Math.sin(a) * s * 50;
    }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    group.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xfff4e0, size: 0.15, fog: false })));
    /* the castle on the far side of the course */
    const keep = new THREE.Group(), wallM = mat('#4a3f6b', { roughness: 1 }), roofM = mat('#2a2152', { roughness: 1 }), winM = c7Glow(C7_GLOW, 1.2);
    for (const [x, w, hgt] of [[-6, 2, 4], [-3, 1.4, 6.5], [0, 4, 3.5], [0, 1.8, 7.5], [3, 1.4, 6], [6, 2, 4.5]]) {
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(w / 2, w / 2, hgt, 12), wallM); tw.position.set(x, hgt / 2, 0);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(w / 2 + 0.25, w * 0.9, 12), roofM); cone.position.set(x, hgt + w * 0.45, 0);
      keep.add(tw, cone);
      for (let k = 0; k < 2; k++) { const wn = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.45, 0.1), winM); wn.position.set(x + (k - 0.5) * w * 0.35, hgt * (0.45 + k * 0.25), -w / 2); keep.add(wn); }
    }
    keep.position.set(B.cx, -0.03, B.z1 + 9); group.add(keep);
    /* 17-17 winds round a tower inside its moat */
    if (h.key === '17-17') {
      const st = mat(C7_STONE, { roughness: 0.85 }), cp = mat('#8f88a3', { roughness: 0.85 });
      const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.5, 20), st); tw.position.set(0, 0.56, 4.35); tw.castShadow = true;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.5, 20), mat('#8f7dc6', { roughness: 0.6 })); roof.position.set(0, 1.06, 4.35); roof.castShadow = true;
      group.add(c7Block([[-0.52, 3.83], [0.52, 3.83], [0.52, 4.87], [-0.52, 4.87]], 0, 0.32, st), tw, roof);
      for (let i = 0; i < 4; i++) for (const e of [-0.42, -0.14, 0.14, 0.42]) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.08), cp), q = i & 1; m.position.set(q ? (i - 2) * 0.48 : e, 0.36, 4.35 + (q ? e : (i - 1) * 0.48)); m.rotation.y = q ? Math.PI / 2 : 0; m.castShadow = true; group.add(m); }
      for (let i = 0; i < 4; i++) { const wn = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.15, 0.05), winM), t = i * Math.PI / 2; wn.position.set(Math.sin(t) * 0.32, 0.6, 4.35 + Math.cos(t) * 0.32); wn.rotation.y = t; group.add(wn); }
    }
    /* 7-6: the library's cases: a shelf of spines along the top of every inner wall */
    if (h.key === '7-6') {
      const C = ['#8a2f2c', '#2f5a4a', '#33457f', '#a4742c', '#5b3168', '#d9c9a4', '#22303a'].map(c => mat(c, { roughness: 0.6 })), K = C.map(() => []), M = new THREE.Matrix4();
      for (const w of h.def.inner) for (let i = 0; i + 1 < w.length; i++) {
        const [ax, az] = w[i], L = w[i + 1][0] - ax; for (let x = 0.04; x < L - 0.05;) { const t = 0.022 + r() * 0.026, y = 0.07 + r() * 0.05; if (r() < 0.9) K[Math.floor(r() * 7)].push(M.clone().makeScale(t - 0.003, y, 0.07).setPosition(ax + x + t / 2, 0.15 + y / 2, az)); x += t; }
      }
      K.forEach((l, i) => { const b = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), C[i], l.length); l.forEach((m, j) => b.setMatrixAt(j, m)); b.castShadow = true; group.add(b); });
    }
    /* 17-11: the high table's cloth, crimson with a gold hem, laid on the turf */
    if (h.key === '17-11') {
      const lay = (w, l, y, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, 0.003, l), m); o.position.set(0, y, 4.1); o.receiveShadow = true; group.add(o); };
      lay(1.06, 4.16, 0.2015, mat('#c99a3c', { roughness: 0.7 })); lay(0.98, 4.08, 0.203, mat('#7d1d2a', { roughness: 0.95 }));
    }
    /* 17-7: the diamond keep the mirrors stand round */
    if (h.key === '17-7') {
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.4, 4), mat('#8f7dc6', { roughness: 0.6 })); roof.position.set(0, 0.72, 4.17); roof.castShadow = true;
      group.add(c7Block([[0, 3.34], [0.86, 4.2], [0, 4.96], [-0.86, 4.2]], 0, 0.36, mat(C7_STONE, { roughness: 0.85 })), c7Block([[0, 3.8], [0.4, 4.19], [0, 4.56], [-0.4, 4.19]], 0.36, 0.16, mat('#8f88a3', { roughness: 0.85 })), roof);
    }
    /* 27-4: the dragon's head over its throat: two cheeks, a snout on top, eyes and horns, and a red tongue on the ramp */
    if (h.key === '27-4') {
      const skin = mat('#5f9a5a', { roughness: 0.7 }), dark = mat('#457a4a', { roughness: 0.7 });
      for (const s of [-1, 1]) {
        group.add(c7Block([[s * 0.34, 3.44], [s * 0.86, 3.44], [s * 0.86, 4.76], [s * 0.34, 4.76]], 0.24, 0.24, skin));
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), c7Glow(C7_GLOW, 1.2)); eye.position.set(s * 0.36, 0.74, 3.72);
        const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), mat(C7_DARK)); pupil.position.set(s * 0.36, 0.75, 3.63); pupil.scale.set(0.5, 1.2, 0.6);
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.36, 12), mat('#fff6e0', { roughness: 0.5 })); horn.position.set(s * 0.45, 0.84, 4.4); horn.rotation.set(0.5, 0, -s * 0.3); horn.castShadow = true;
        const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), mat(C7_DARK)); nostril.position.set(s * 0.16, 0.62, 3.4);
        group.add(eye, pupil, horn, nostril);
        for (const x of [0.12, 0.24]) { const t = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.1, 8), mat('#fff6e0', { roughness: 0.4 })); t.position.set(s * x, 0.44, 3.45); t.rotation.x = Math.PI; group.add(t); }
      }
      group.add(c7Block([[-0.7, 3.42], [0.7, 3.42], [0.82, 4.74], [-0.82, 4.74]], 0.48, 0.2, skin));
      for (let i = 0; i < 3; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 4), dark); sp.position.set(0, 0.78, 3.95 + i * 0.3); group.add(sp); }
      const tongue = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.004, Math.hypot(0.9, 0.24)), mat('#b04a4a', { roughness: 0.8 }));
      tongue.position.set(0, 0.124, 2.95); tongue.rotation.x = -Math.atan2(0.24, 0.9); tongue.receiveShadow = true; group.add(tongue);
    }
    /* 27-15: three cannon barrels over the breeches, muzzles toward the bailey */
    if (h.key === '27-15') for (const x of [-1, 0, 1]) {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.62, 20), mat('#4a4560', { roughness: 0.4, metalness: 0.5 })); barrel.rotation.x = Math.PI / 2 - 0.2; barrel.position.set(x, 0.72, 2.66); barrel.castShadow = true;
      const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 8, 24), mat('#d8b25a', { roughness: 0.35, metalness: 0.4 })); ringB.position.set(x, 0.78, 2.95); ringB.rotation.x = -0.2;
      group.add(barrel, ringB);
    }
    /* bats circling high over the hole */
    const bats = [];
    for (let i = 0; i < 5; i++) {
      const b = c7Bat(); b.userData.c7 = { a: r() * Math.PI * 2, rad: B.ext + 2.5 + r() * 2, y: 3 + r() * 1.5, sp: 0.25 + r() * 0.2 };
      group.add(b); bats.push(b);
    }
    group.userData.c7 = { bats, cx: B.cx, cz: B.cz };
    this.tick(group, 0, 0, true);
  },
  tick(group, dt, t, force) {
    const d = group.userData.c7; if (!d || (!force && reducedMotion())) return;
    for (const b of d.bats) {
      const u = b.userData.c7, a = u.a + t * u.sp;
      b.position.set(d.cx + Math.cos(a) * u.rad, u.y + Math.sin(t * 0.7 + u.a) * 0.3, d.cz + Math.sin(a) * u.rad);
      b.rotation.y = -a;
      const flap = Math.sin(t * 9 + u.a) * 0.5;
      b.children.forEach(c => { if (c.children[0] && c.children[0].userData.c7Wing) c.rotation.z = c.children[0].userData.c7Wing * flap; });
    }
  },
};

/* ---- what moves in the castle (see MOVER_LOOKS in game.js) ---- */
{
  const stone = (c = '#b8b2c4') => texturedOf(GEAR_TEX.stone(), c, 0.92), iron = () => satinOf('#5f6470'), steel = () => metalOf('#c2c8d2', 0.24), wood = (c = '#d8c6b0') => texturedOf(GEAR_TEX.wood(), c, 0.72), dark = () => wood('#8b7868'), gold = () => metalOf('#d8a53a', 0.28), ink = () => mat('#15121b', { roughness: 0.8 }), glow = (c = '#ffc34a', k = 1.7) => litOf(c, k), bone = () => mat('#efe6cf', { roughness: 0.62 });
  Object.assign(MOVER_LOOKS, {
    /* a ghost: a sheet with nobody under it, its hem adrift, lantern held out in front */
    ghost(m) {
      const g = new THREE.Group(), r = m.r, k = moverKit(), sh = mat('#eef2ff', { roughness: 0.75, emissive: new THREE.Color('#7f9cff'), emissiveIntensity: 0.22 }), i = paintOf('#171326', 0.15);
      k.skin(sh, 22, 48, (v, t) => { const top = v < 0.42, el = v / 0.42 * Q90, d = Math.max(0, (v - 0.42) / 0.58), w = top ? Math.sin(el) * 0.78 : 0.78 + 0.2 * d ** 1.5, fold = d ** 1.6 * 0.12 * Math.sin(t * 7), h = top ? 2.05 - 0.8 * (1 - Math.cos(el)) : 1.25 - d * (1.17 + 0.08 * Math.sin(t * 7 + 1)); return [Math.sin(t) * (w + fold) * r, h * r, Math.cos(t) * (w + fold) * r]; }); k.spin(ink(), [[r * 0.9, r * 0.2], [r * 0.7, r * 0.5], [0, r * 0.6]]);
      for (const s of [-1, 1]) { k.add(i, new THREE.SphereGeometry(1, 16, 12), [s * r * 0.26, r * 1.52, r * 0.7], [-0.28, s * 0.3, 0], [r * 0.12, r * 0.2, r * 0.06]); k.ball(sh, r * 0.035, [s * r * 0.26 + r * 0.04, r * 1.62, r * 0.735], undefined, 7); k.limb(sh, [s * r * 0.6, r * 1.1, r * 0.35], [s * r * 0.72, r * 1.18, r * 0.86], r * 0.17, r * 0.1); k.ball(sh, r * 0.12, [s * r * 0.72, r * 1.18, r * 0.88], undefined, 12); } k.add(i, new THREE.SphereGeometry(1, 14, 10), [0, r * 1.2, r * 0.79], [-0.1, 0, 0], [r * 0.1, r * 0.13, r * 0.05]);
      const b = moverPart(g, k); b.userData.ch = { py: [r * 0.09, 0, r * 0.08, 2.3, 0], rx: [0.05, 0, 0.05, 1.7, 1] };
      const l = moverKit(), ir = iron(); l.strut(ir, [0, 0, 0], [0, -r * 0.2, 0], r * 0.02); l.rod(ir, r * 0.2, r * 0.08, r * 0.1, [0, -r * 0.24, 0], 'y', 8); l.ball(glow(), r * 0.13, [0, -r * 0.42, 0], [1, 1.3, 1], 12); for (let q = 0; q < 4; q++) l.strut(ir, [Math.sin(q * Q90) * r * 0.17, -r * 0.28, Math.cos(q * Q90) * r * 0.17], [Math.sin(q * Q90) * r * 0.17, -r * 0.58, Math.cos(q * Q90) * r * 0.17], r * 0.018); l.rod(ir, r * 0.2, r * 0.2, r * 0.05, [0, -r * 0.6, 0], 'y', 8); moverPart(b, l, [r * 0.74, r * 1.14, r * 0.96]).userData.ch = { rx: [0, 0, 0.24, 2.9, 0.6] };
      g.userData.turn = true; return g;
    },
    /* a portcullis: forged bars, riveted at every crossing, spiked along the foot */
    portcullis(m) {
      const k = moverKit(), L = m.len, i = iron(), d = satinOf('#434753'), n = Math.max(4, Math.round(L * 2 / 0.075) + 1), H = 0.26;
      for (let q = 0; q < n; q++) { const z = -L + 0.012 + q * (L * 2 - 0.024) / (n - 1); k.box(i, 0.03, H - 0.05, 0.022, 0.003, [0, H / 2 + 0.022, z]); k.add(i, new THREE.ConeGeometry(0.018, 0.05, 4), [0, 0.026, z], [Math.PI, Math.PI / 4, 0]); for (const y of [0.085, 0.16, 0.235]) for (const x of [-1, 1]) k.ball(gold(), 0.0085, [x * 0.042, y, z], [0.6, 1, 1], 8); }
      for (const y of [0.085, 0.16, 0.235]) for (const x of [-1, 1]) k.box(d, 0.02, 0.026, L * 2 - 0.002, 0.003, [x * 0.026, y, 0]); return k.done();
    },
    /* the lid of a tomb on the move: a robed figure asleep in the stone */
    crypt(m) {
      const k = moverKit(), L = m.len, s = stone(), b = mat('#8f889e', { roughness: 0.92 }), n = lumpNoise(6);
      k.box(s, 0.1, 0.105, L * 2 - 0.004, 0.006, [0, 0.055, 0]); k.box(b, 0.104, 0.024, L * 2 - 0.002, 0.005, [0, 0.118, 0]); k.box(b, 0.104, 0.02, L * 2 - 0.002, 0.004, [0, 0.011, 0]); const w = Math.max(2, Math.round(L / 0.08)); for (const x of [-1, 1]) for (let q = 0; q < w; q++) { const z = -L + (q + 0.5) * L * 2 / w; k.add(b, new THREE.TorusGeometry(0.022, 0.0045, 6, 14, Math.PI), [x * 0.05, 0.07, z], [0, Q90, 0]); for (const e of [-1, 1]) k.box(b, 0.008, 0.044, 0.009, 0.001, [x * 0.05, 0.05, z + e * 0.022]); }
      k.add(b, lumpGeo(8, (x, y, z) => 1 - 0.08 * Math.abs(Math.sin(x * 9)) * Math.max(0, y)), [0, 0.128, L * 0.2], undefined, [0.034, 0.036, L * 0.62]); k.ball(b, 0.027, [0, 0.152, -L * 0.5], [0.9, 0.9, 1.1]); k.box(s, 0.066, 0.022, L * 0.26, 0.008, [0, 0.138, -L * 0.56]); k.limb(b, [-0.016, 0.158, -L * 0.24], [0.004, 0.17, -L * 0.1], 0.009); k.limb(b, [0.016, 0.158, -L * 0.24], [-0.004, 0.17, -L * 0.1], 0.009); k.box(steel(), 0.009, 0.007, L * 0.8, 0.002, [0, 0.172, L * 0.2]); k.box(gold(), 0.044, 0.008, 0.011, 0.002, [0, 0.173, -L * 0.09]);
      for (const z of [-1, 1]) { k.rod(bone(), 0.011, 0.011, 0.045, [0, 0.15, z * (L - 0.03)], 'y', 12); k.add(glow('#ffb03a', 2), new THREE.ConeGeometry(0.0065, 0.024, 8), [0, 0.186, z * (L - 0.03)]); k.ball(bone(), 0.015, [0, 0.132, z * (L - 0.03)], [1.2, 0.5, 1.2], 10); } k.add(mat('#5d7a48', { roughness: 1 }), lumpGeo(3, (x, y, z) => 1 - 0.4 * n(x * 3, y * 3, z * 3)), [0.02, 0.13, L * 0.86], undefined, [0.03, 0.01, 0.04]); return k.done();
    },
    /* the bookcase that is a door: two shelves of spines, a candle, a skull, one book pulled out */
    bookcase(m) {
      const k = moverKit(), L = m.len, w = dark(), H = 0.27, q = rng32(Math.round(L * 100) + 1), C = ['#8a2f2c', '#2f5a4a', '#33457f', '#a4742c', '#5b3168', '#d9c9a4', '#22303a'].map(c => paintOf(c, 0.55)), g = gold();
      for (const y of [0.012, 0.13, H - 0.012]) k.box(w, 0.098, 0.02, L * 2 - 0.002, 0.003, [0, y, 0]); for (const z of [-1, 1]) k.box(w, 0.098, H, 0.02, 0.003, [0, H / 2, z * (L - 0.011)]); k.box(w, 0.014, H - 0.02, L * 2 - 0.02, 0.001, [0, H / 2, 0]); k.box(w, 0.108, 0.016, L * 2, 0.006, [0, H + 0.002, 0]);
      for (const x of [-1, 1]) for (const [y, h] of [[0.022, 0.092], [0.14, 0.1]]) { let z = -L + 0.028; while (z < L - 0.042) { const t = 0.012 + q() * 0.014, b = h * (0.72 + q() * 0.25), c = C[Math.floor(q() * 7)], out = q() < 0.08 ? 0.008 : 0; k.add(c, new THREE.BoxGeometry(0.034, b, t - 0.0015), [x * (0.026 + out), y + b / 2, z + t / 2]); for (const e of [0.25, 0.76]) k.add(g, new THREE.BoxGeometry(0.0345, 0.004, t), [x * (0.0268 + out), y + b * e, z + t / 2]); z += t; } }
      k.ball(bone(), 0.02, [0, H + 0.028, L * 0.5], [0.9, 0.9, 1.05]); for (const x of [-1, 1]) for (const e of [-1, 1]) k.ball(ink(), 0.0052, [x * 0.0165, H + 0.03, L * 0.5 + e * 0.008], undefined, 7); k.rod(bone(), 0.011, 0.011, 0.036, [0, H + 0.026, -L * 0.4], 'y', 12); k.add(glow('#ffb03a', 2), new THREE.ConeGeometry(0.007, 0.024, 8), [0, H + 0.056, -L * 0.4]); k.box(C[2], 0.06, 0.012, 0.045, 0.002, [0, H + 0.016, -L * 0.02], [0, 0.4, 0]); k.box(C[0], 0.055, 0.012, 0.04, 0.002, [0, H + 0.028, -L * 0.02], [0, -0.2, 0]); return k.done();
    },
    /* a mill's sails laid flat: lattice arms with patched canvas, turning on a stone boss */
    windmill(m) {
      const k = moverKit(), L = m.len, n = m.blades || 1, w = wood(), d = dark(), c = mat('#e6dcc4', { roughness: 0.95 }), p = mat('#a8443a', { roughness: 0.95 });
      for (let q = 0; q < n; q++) { k.turn(q * Math.PI / n); k.box(d, 0.05, 0.06, L * 2 - 0.004, 0.006, [0, 0.076, 0]); for (const e of [-1, 1]) { for (const x of [-1, 1]) k.box(w, 0.012, 0.014, L - 0.12, 0.002, [x * 0.044, 0.112, e * (L + 0.1) / 2]); const N = Math.max(3, Math.round(L / 0.085)); for (let i = 0; i <= N; i++) k.box(w, 0.1, 0.012, 0.012, 0.002, [0, 0.106, e * (0.12 + i * (L - 0.13) / N)]); k.box(c, 0.078, 0.007, L - 0.15, 0.002, [0, 0.122, e * (L + 0.1) / 2], [0, 0, e * 0.05]); k.box(p, 0.05, 0.008, 0.06, 0.001, [0.008, 0.125, e * L * 0.66], [0, 0.2, e * 0.05]); k.box(iron(), 0.1, 0.075, 0.014, 0.003, [0, 0.076, e * (L - 0.009)]); } }
      k.turn(0); k.rod(stone(), 0.082, 0.068, 0.2, [0, 0.1, 0], 'y', 12); k.rod(iron(), 0.074, 0.074, 0.024, [0, 0.2, 0], 'y', 28); k.add(paintOf('#6a3f8f', 0.5), new THREE.ConeGeometry(0.088, 0.13, 12), [0, 0.277, 0]); k.ball(gold(), 0.017, [0, 0.352, 0], undefined, 14); for (let a = 0; a < 4; a++) { k.turn(a * Q90 + 0.4); k.box(glow('#ffc34a', 1.2), 0.022, 0.036, 0.008, 0.002, [0, 0.15, 0.072]); } return k.done();
    },
    /* an empty suit of armour with orders to swing its halberd, and nobody to tell it to stop */
    halberd(m) {
      const k = moverKit(), L = m.len, s = steel(), i = iron(), w = dark(), g = gold(), r = paintOf('#8f1f2c', 0.6), V = ink();
      k.rod(w, 0.034, 0.034, L - 0.05, [0, 0.082, L / 2], 'z', 16); k.box(w, 0.058, 0.05, L - 0.1, 0.012, [0, 0.082, L / 2]); for (let q = 0; q < 4; q++) k.box(g, 0.066, 0.058, 0.012, 0.003, [0, 0.082, L * (0.22 + q * 0.13)]); k.box(s, 0.094, 0.1, 0.05, 0.012, [0, 0.082, L - 0.15]);
      for (const x of [-1, 1]) k.flank(s, [[L - 0.2, 0.012], [L - 0.17, 0.05], [L - 0.17, 0.12], [L - 0.2, 0.165], [L - 0.06, 0.18], [L - 0.03, 0.09], [L - 0.06, 0.002]], x * 0.03 - 0.005, x * 0.03 + 0.005, 0.003); k.box(i, 0.05, 0.08, 0.1, 0.01, [0, 0.09, L - 0.11]); k.cone(s, 0.03, 0.09, [0, 0.09, L - 0.047], [Q90, 0, 0], 4);
      k.rod(i, 0.07, 0.07, 0.02, [0, 0.01, 0], 'y', 28); for (const x of [-1, 1]) { k.limb(s, [x * 0.032, 0.03, 0], [x * 0.032, 0.17, 0], 0.027); k.ball(s, 0.03, [x * 0.032, 0.1, 0.012], undefined, 14); k.ball(s, 0.032, [x * 0.032, 0.018, 0.018], [0.9, 0.6, 1.4], 14); k.ball(s, 0.04, [x * 0.074, 0.31, 0], undefined, 16); k.limb(s, [x * 0.08, 0.3, 0.004], [x * 0.05, 0.17, 0.075], 0.021); k.ball(i, 0.025, [x * 0.034, 0.13, 0.095], undefined, 12); }
      k.spin(s, [[0.05, 0.17], [0.062, 0.2], [0.05, 0.225], [0.072, 0.28], [0.068, 0.325], [0.03, 0.345]], undefined, undefined, [1, 1, 0.8]); k.rod(g, 0.054, 0.054, 0.012, [0, 0.215, 0], 'y', 26); k.spin(s, [[0.038, 0.34], [0.048, 0.36], [0.05, 0.41], [0.034, 0.45], [0, 0.462]]); k.box(V, 0.066, 0.011, 0.03, 0.002, [0, 0.402, 0.038]); for (const x of [-1, 1]) k.ball(glow('#6fd8ff', 1.8), 0.0065, [x * 0.016, 0.402, 0.053], undefined, 8); for (let q = -2; q <= 2; q++) k.box(V, 0.005, 0.03, 0.02, 0.001, [q * 0.012, 0.375, 0.04]); k.tube(r, [[0, 0.46, 0.0], [0, 0.52, -0.02], [0, 0.51, -0.075], [0, 0.43, -0.1]], 0.02, 20); return k.done();
    },
    /* brooms sweeping by themselves, round and round a hat that stays put */
    broom(m) {
      const k = moverKit(), L = m.len, n = m.blades || 1, w = wood('#c2a988'), t = [mat('#d8b05a', { roughness: 0.95 }), mat('#b98f42', { roughness: 0.95 })], r = paintOf('#7a3fa0', 0.6), h = mat('#2b2140', { roughness: 0.85 }), q = rng32(5);
      for (let b = 0; b < n; b++) { k.turn(b * Math.PI / n); k.rod(w, 0.026, 0.026, L * 2 - 0.2, [0, 0.076, -0.06], 'z', 14); k.box(w, 0.052, 0.05, L * 1.1, 0.02, [0, 0.076, -L * 0.3]); for (const e of [1, -1]) { if (e < 0) { k.ball(gold(), 0.034, [0, 0.076, -L + 0.034], undefined, 14); k.ringed(r, 0.034, 0.008, [0, 0.076, -L + 0.09]); k.box(w, 0.084, 0.07, 0.05, 0.02, [0, 0.076, -L + 0.05]); continue; } for (let i = 0; i < 46; i++) { const a = i * 2.4, d = Math.sqrt((i + 0.5) / 46), x = Math.cos(a) * d, y = Math.sin(a) * d; k.strut(t[i % 2], [x * 0.024, 0.08 + y * 0.024, L - 0.25], [x * 0.047, 0.078 + y * 0.066, L - 0.004 - q() * 0.022], 0.009, 0.006, 4); } for (const z of [0.235, 0.2]) k.ringed(r, 0.034, 0.008, [0, 0.08, L - z], undefined, [1, 1.15, 1]); } }
      k.turn(0); k.rod(h, 0.13, 0.13, 0.01, [0, 0.16, 0], 'y', 34); k.spin(h, [[0.13, 0.152], [0.132, 0.162], [0.07, 0.17], [0.05, 0.25], [0.03, 0.32]]); k.limb(h, [0, 0.31, 0], [0.04, 0.4, -0.02], 0.031, 0.006); k.rod(r, 0.071, 0.066, 0.03, [0, 0.186, 0], 'y', 28); k.box(gold(), 0.034, 0.034, 0.008, 0.003, [0, 0.187, 0.07]); k.rod(iron(), 0.05, 0.045, 0.16, [0, 0.08, 0], 'y', 20); return k.done();
    },
    /* the long hand off the tower clock: a pierced spade, a counterweight moon, the arbor between */
    clockhand(m) {
      const k = moverKit(), L = m.len, g = gold(), i = iron(), b = paintOf('#20203c', 0.3);
      k.box(g, 0.084, 0.06, L * 2 - 0.24, 0.01, [0, 0.076, -0.0]); k.box(b, 0.05, 0.066, L * 2 - 0.3, 0.006, [0, 0.076, 0]); const s = [[-0.05, 0], [-0.05, 0.03], [-0.03, 0.06], [0, 0.125], [0.03, 0.06], [0.05, 0.03], [0.05, 0]]; k.add(g, gearPlan(s, 0.06, 0.004, [], 0.012, true), [0, 0.106, L - 0.127], [Q90, 0, 0]); k.ball(b, 0.018, [0, 0.106, L - 0.09], [1, 0.6, 1.3], 12); k.rod(g, 0.05, 0.05, 0.056, [0, 0.076, -L + 0.052], 'y', 30); k.rod(b, 0.034, 0.034, 0.062, [0.012, 0.076, -L + 0.052], 'y', 26); for (const z of [0.34, 0.6]) k.ringed(g, 0.03, 0.007, [0, 0.112, L * z], [Q90, 0, 0]);
      k.rod(i, 0.085, 0.085, 0.02, [0, 0.01, 0], 'y', 32); k.rod(g, 0.066, 0.058, 0.13, [0, 0.085, 0], 'y', 30); k.rod(b, 0.045, 0.045, 0.02, [0, 0.158, 0], 'y', 26); k.ball(g, 0.026, [0, 0.17, 0], [1, 0.7, 1], 16); for (let q = 0; q < 6; q++) k.ball(i, 0.007, [Math.sin(q * 1.047) * 0.075, 0.022, Math.cos(q * 1.047) * 0.075], undefined, 7); return k.done();
    },
    /* a skull bowling along: cranium, sockets with a cold light in them, a full set of teeth */
    skull(m) {
      const g = new THREE.Group(), k = moverKit(), R = m.r, b = bone(), i = ink(), l = glow('#58e0ff', 1.6), n = lumpNoise(7);
      const dent = (x, y, z, p, w) => { const d = (x - p[0]) ** 2 + (y - p[1]) ** 2 + (z - p[2]) ** 2; return Math.exp(-d / (w * w)); };
      k.lump(b, 26, (x, y, z) => R * (1 - 0.3 * dent(x, y, z, [0.38, 0.1, 0.9], 0.24) - 0.3 * dent(x, y, z, [-0.38, 0.1, 0.9], 0.24) - 0.2 * dent(x, y, z, [0, -0.24, 0.97], 0.13) - 0.1 * dent(x, y, z, [0.86, -0.3, 0.4], 0.34) - 0.1 * dent(x, y, z, [-0.86, -0.3, 0.4], 0.34) - 0.015 * n(x * 7, y * 7, z * 7)), [0, 0, 0]);
      for (const s of [-1, 1]) { k.add(i, new THREE.SphereGeometry(1, 16, 12), [s * R * 0.31, R * 0.08, R * 0.63], [0, s * 0.38, 0], [R * 0.235, R * 0.25, R * 0.14]); k.ball(l, R * 0.085, [s * R * 0.31, R * 0.08, R * 0.77], undefined, 10); } k.add(i, new THREE.ConeGeometry(R * 0.11, R * 0.26, 3), [0, -R * 0.19, R * 0.79], [0.2, 0, 0], [1, 1, 0.5]);
      for (let row = 0; row < 2; row++) for (let q = -3; q <= 3; q++) { const a = q * 0.165, e = -0.52 - row * 0.2, c = Math.cos(e); k.box(b, R * 0.13, R * 0.17, R * 0.1, R * 0.03, [Math.sin(a) * c * R * 0.98, Math.sin(e) * R * 0.98, Math.cos(a) * c * R * 0.98], [-e * 0.9, a, 0]); } k.add(i, new THREE.TorusGeometry(R * 0.79, R * 0.02, 6, 24, 1.3), [0, -R * 0.585, 0], [Q90, 0, Q90 - 0.65]); k.wire(i, [[R * 0.3, R * 0.88, R * 0.34], [R * 0.2, R * 0.94, R * 0.2], [R * 0.3, R * 0.93, R * 0.06], [R * 0.18, R * 0.96, -R * 0.12]], R * 0.014, 14, 4);
      moverRoll(g, moverPart(g, k, [0, R, 0]), R); return g;
    },
    /* a carved pumpkin on the roll, its candle somehow still in */
    pumpkin(m) {
      const g = new THREE.Group(), k = moverKit(), R = m.r, o = paintOf('#e8741c', 0.36), l = glow('#ffcf4a', 2), st = mat('#5f7a34', { roughness: 0.9 });
      k.lump(o, 24, (x, y, z) => { const a = Math.atan2(y, z), rib = 0.055 * Math.abs(Math.sin(a * 5)) ** 0.7, end = Math.max(0, Math.abs(x) - 0.62) * 0.26; return R * (0.945 + rib - end); }, [0, 0, 0]); k.limb(st, [R * 0.8, 0, 0], [R * 1.0, R * 0.12, R * 0.06], R * 0.13, R * 0.09); for (let q = 0; q < 5; q++) k.strut(st, [R * 0.84, 0, 0], [R * 0.78, Math.cos(q * 1.257) * R * 0.3, Math.sin(q * 1.257) * R * 0.3], R * 0.05, R * 0.02, 5);
      /* the face, cut through the ribs on the forward side: eyes, nose, and a grin with three teeth left */
      const tri = (x, y, w, h, up) => { const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)) * 0.97; k.add(l, new THREE.ConeGeometry(1, 1, 3), [x * R, y * R, z * R], [-y, x, up ? 0 : Math.PI], [w * R, h * R, R * 0.06]); }; tri(-0.36, 0.3, 0.2, 0.3, 1); tri(0.36, 0.3, 0.2, 0.3, 1); tri(0, 0.02, 0.1, 0.17, 1);
      for (let q = -4; q <= 4; q++) { const x = q * 0.135, y = -0.4 + x * x * 0.42, z = Math.sqrt(1 - x * x - y * y) * 0.985; if (q === -2 || q === 1) continue; k.box(l, R * 0.14, R * (q === 3 || q === 0 ? 0.11 : 0.2), R * 0.07, 0.002, [x * R, (y + (q === 3 ? 0.05 : q === 0 ? -0.05 : 0)) * R, z * R], [-y, x, x * 0.6]); }
      moverRoll(g, moverPart(g, k, [0, R, 0]), R); return g;
    },
    /* a hand out of the turf, reaching */
    zombie(m) {
      const g = new THREE.Group(), all = new THREE.Group(), k = moverKit(), r = m.r, c = mat('#8fb06a', { roughness: 0.7 }), d = mat('#66824a', { roughness: 0.8 }), n = paintOf('#3a3226', 0.4), cl = mat('#4a4468', { roughness: 0.95 }), nz = lumpNoise(3);
      k.lump(cl, 14, (x, y, z) => r * (1 - 0.1 * nz(x * 6, y * 3, z * 6)), [0, r * 0.35, 0], undefined, [0.99, 0.72, 0.99]); for (let q = 0; q < 9; q++) k.add(cl, new THREE.ConeGeometry(r * 0.16, r * 0.4, 4), [Math.sin(q * 0.7) * r * 0.62, r * 1.02, Math.cos(q * 0.7) * r * 0.62], [0.35 * Math.cos(q * 0.7), 0, -0.35 * Math.sin(q * 0.7)], [1, 1, 0.4]); k.limb(c, [0, r * 0.6, 0], [0, r * 1.7, r * 0.06], r * 0.4, r * 0.34); k.lump(c, 10, (x, y, z) => r * (1 - 0.06 * nz(x * 5, y * 5, z * 5)), [0, r * 2.05, r * 0.06], undefined, [0.62, 0.56, 0.3]); k.ringed(paintOf('#f4f0e6', 0.9), r * 0.37, r * 0.06, [0, r * 1.34, r * 0.04], [Q90 + 0.1, 0, 0]); k.box(n, r * 0.03, r * 0.4, r * 0.03, 0.001, [r * 0.2, r * 1.9, r * 0.34], [0, 0, 0.4]); all.add(k.done());
      const f = [[-0.46, 2.42, 0.7, 0.24], [-0.16, 2.54, 0.86, 0.06], [0.16, 2.52, 0.8, -0.08], [0.46, 2.4, 0.6, -0.26]]; f.forEach(([x, y, l, t], q) => { const a = moverKit(); a.limb(c, [0, 0, 0], [0, r * l * 0.62, r * 0.05], r * 0.145); a.ball(d, r * 0.15, [0, r * l * 0.62, r * 0.05], undefined, 12); a.limb(c, [0, r * l * 0.62, r * 0.05], [0, r * l * 1.06, r * 0.4], r * 0.125); a.ball(n, r * 0.09, [0, r * l * 1.12, r * 0.36], [0.9, 1, 0.8], 10); const p = moverPart(all, a, [x * r, (y - 0.12) * r, r * 0.08]); p.rotation.z = t; p.userData.ch = { rx: [0.12, 0, 0.24, 3.4, q * 0.8] }; });
      const th = moverKit(); th.limb(c, [0, 0, 0], [r * 0.36, r * 0.34, r * 0.14], r * 0.15); th.limb(c, [r * 0.36, r * 0.34, r * 0.14], [r * 0.4, r * 0.7, r * 0.3], r * 0.125); th.ball(n, r * 0.085, [r * 0.4, r * 0.8, r * 0.3], undefined, 10); moverPart(all, th, [r * 0.46, r * 1.84, r * 0.1]).userData.ch = { rz: [0, 0, 0.16, 3.4, 4] };
      g.add(all); moverRise(g, all, r * 3.9, 0.7); const e = moverKit(), s = mat('#4a3526', { roughness: 1, flatShading: true }), q = rng32(9); e.add(mat('#2a1c14', { roughness: 1 }), new THREE.CircleGeometry(r * 1.03, 30), [0, 0.003, 0], [-Q90, 0, 0]); for (let i = 0; i < 18; i++) e.rock(s, r * (0.12 + q() * 0.1), i + 3, [Math.sin(i * 0.349) * r * 1.07, r * -0.06, Math.cos(i * 0.349) * r * 1.07], undefined, 1); g.add(e.done()); return g;
    },
    /* a spider the size of a cat: it waits in the shadow, then runs */
    spider(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, f = mat('#2a2433', { roughness: 0.95 }), s2 = mat('#4a3f5c', { roughness: 0.95 }), v = glow('#b4ff4a', 1.1), e = paintOf('#e0263a', 0.08);
      k.lump(f, 14, (x, y, z) => r * (1 - 0.04 * lumpNoise(1)(x * 14, y * 14, z * 14)), [0, r * 0.82, -r * 0.42], undefined, [0.72, 0.66, 0.78]); k.ball(f, r * 0.46, [0, r * 0.66, r * 0.36], [1, 0.76, 1]); for (const [z, w] of [[-0.18, 0.13], [-0.42, 0.19], [-0.68, 0.13]]) k.add(v, new THREE.OctahedronGeometry(1, 0), [0, r * (0.82 + 0.66 * Math.sqrt(Math.max(0, 1 - ((z + 0.42) / 0.78) ** 2))) - r * 0.015, z * r], [(z + 0.42) * 0.9, 0, 0], [w * r, r * 0.03, w * r * 1.1]);
      for (const [x, y, w] of [[0.12, 0.8, 0.11], [0.29, 0.86, 0.075], [0.12, 0.98, 0.06], [0.33, 0.7, 0.05]]) for (const s of [-1, 1]) k.ball(e, r * w, [s * x * r, y * r, r * 0.76 - x * x * r * 0.9], undefined, 10); for (const s of [-1, 1]) { k.limb(s2, [s * r * 0.13, r * 0.56, r * 0.74], [s * r * 0.15, r * 0.3, r * 0.88], r * 0.08); k.cone(paintOf('#f0e6cc', 0.2), r * 0.045, r * 0.17, [s * r * 0.14, r * 0.18, r * 0.88], [Math.PI, 0, 0], 8);
        for (let q = 0; q < 4; q++) { const l = moverKit(), a = 0.55 + q * 0.62, x = Math.sin(a) * s, z = Math.cos(a), hip = [0, 0, 0], knee = [x * r * 0.5, r * 0.62, z * r * 0.5], foot = [x * r * 1.02, -r * 0.6, z * r * 1.02]; l.limb(f, hip, knee, r * 0.075); l.ball(s2, r * 0.095, knee, undefined, 10); l.strut(f, knee, foot, r * 0.065, r * 0.02, 8); l.ringed(s2, r * 0.05, r * 0.02, [(knee[0] + foot[0]) / 2, (knee[1] + foot[1]) / 2, (knee[2] + foot[2]) / 2], [Q90, 0, 0]); const p = moverPart(g, l, [x * r * 0.32, r * 0.62, r * (0.3 + z * 0.3)]); p.userData.ch = { ry: [0, 0, 0.3, 3.6 / r, q * Math.PI + (s > 0 ? 0 : Math.PI)], rz: [0, 0, 0.12, 3.6 / r, q * Math.PI + 1.5] }; p.userData.by = 1; } }
      g.add(k.done()); g.userData.turn = true; return g;
    },
    /* a chess knight in dark marble, off the board and on patrol */
    knight(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, b = paintOf('#34304a', 0.16), a = gold();
      k.spin(b, [[0, 0], [r, 0], [r, r * 0.2], [r * 0.9, r * 0.3], [r * 0.94, r * 0.42], [r * 0.72, r * 0.56], [r * 0.6, r * 0.8], [r * 0.66, r * 0.9], [0, r * 0.94]], undefined, undefined, undefined, 48); k.ringed(a, r * 0.93, r * 0.055, [0, r * 0.25, 0], [Q90, 0, 0]); k.ringed(a, r * 0.63, r * 0.05, [0, r * 0.85, 0], [Q90, 0, 0]);
      k.flank(b, [[-0.52, 0.9], [-0.62, 1.4], [-0.56, 1.95], [-0.34, 2.5], [-0.1, 2.82], [-0.02, 3.14], [0.12, 2.86], [0.4, 2.62], [0.78, 2.2], [0.96, 1.94], [0.92, 1.7], [0.72, 1.62], [0.52, 1.78], [0.24, 1.8], [0.36, 1.5], [0.54, 1.2], [0.56, 0.9]].map(([z, y]) => [z * r, y * r]), -r * 0.27, r * 0.27, r * 0.09, r * 0.06); for (const s of [-1, 1]) { k.ball(a, r * 0.08, [s * r * 0.26, r * 2.36, r * 0.34], [0.6, 1, 1], 12); k.ball(ink(), r * 0.045, [s * r * 0.27, r * 1.92, r * 0.8], [0.6, 1, 1], 8); k.cone(b, r * 0.09, r * 0.34, [s * r * 0.16, r * 2.92, -r * 0.04], [-0.1, 0, -s * 0.14], 8); k.box(a, r * 0.02, r * 0.05, r * 0.5, 0.001, [s * r * 0.275, r * 2.05, r * 0.5], [0.5, 0, 0]); }
      for (let q = 0; q < 8; q++) { const u = q / 7; k.add(a, new THREE.ConeGeometry(r * 0.13, r * 0.32, 5), [0, r * (2.78 - u * 1.65), -r * (0.2 + Math.sin(u * 2.4) * 0.42)], [-1.5 - u * 0.5, 0, 0], [0.6, 1, 1]); } g.add(k.done()); g.userData.turn = true; return g;
    },
    /* the witch's cat on its rounds: tail up, one eye on the ball */
    cat(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, b = mat('#1d1a26', { roughness: 0.72 }), p = mat('#e79aa8', { roughness: 0.6 }), c = paintOf('#7a3fa0', 0.4), e = glow('#b8ff3a', 1.2);
      k.lump(b, 12, (x, y, z) => r * (1 - 0.06 * Math.max(0, z)), [0, r * 0.98, -r * 0.1], undefined, [0.62, 0.6, 1.02]); k.ball(b, r * 0.5, [0, r * 1.62, r * 0.86], [1.06, 0.92, 0.9]); k.ball(b, r * 0.2, [0, r * 1.46, r * 1.24], [1.3, 0.75, 0.8]); k.ball(p, r * 0.06, [0, r * 1.54, r * 1.37], undefined, 9); k.ringed(c, r * 0.4, r * 0.075, [0, r * 1.28, r * 0.64], [Q90 + 0.6, 0, 0]); k.ball(gold(), r * 0.1, [0, r * 1.02, r * 1.02], undefined, 12);
      for (const s of [-1, 1]) { k.add(b, new THREE.ConeGeometry(r * 0.2, r * 0.42, 4), [s * r * 0.28, r * 2.12, r * 0.8], [-0.1, 0.78, -s * 0.2], [1, 1, 0.6]); k.add(p, new THREE.ConeGeometry(r * 0.11, r * 0.26, 4), [s * r * 0.28, r * 2.08, r * 0.87], [-0.1, 0.78, -s * 0.2], [1, 1, 0.4]); k.ball(e, r * 0.13, [s * r * 0.21, r * 1.7, r * 1.2], [1, 1.05, 0.6], 14); k.ball(ink(), r * 0.07, [s * r * 0.21, r * 1.7, r * 1.27], [0.4, 1.4, 0.5], 9); for (let q = -1; q <= 1; q++) k.strut(bone(), [s * r * 0.16, r * (1.46 + q * 0.04), r * 1.28], [s * r * 0.62, r * (1.48 + q * 0.13), r * 1.3], r * 0.012, r * 0.005, 4);
        for (const [z, q] of [[0.5, 0], [-0.68, Math.PI]]) { const l = moverKit(); l.limb(b, [0, 0, 0], [0, -r * 0.62, 0], r * 0.17, r * 0.13); l.ball(b, r * 0.16, [0, -r * 0.66, r * 0.07], [1, 0.62, 1.3], 12); const o = moverPart(g, l, [s * r * 0.36, r * 0.76, z * r]); o.userData.ch = { rx: [0, 0, 0.52, 2.8 / r, q + (s > 0 ? 0 : Math.PI)] }; o.userData.by = 1; } }
      const t = moverKit(); t.tube(b, [[0, 0, 0], [0, r * 0.3, -r * 0.42], [0, r * 0.95, -r * 0.5], [0, r * 1.5, -r * 0.3], [0, r * 1.72, -r * 0.42]], r * 0.105, 30); t.ball(b, r * 0.12, [0, r * 1.72, -r * 0.42], undefined, 12); moverPart(g, t, [0, r * 1.1, -r * 1.0]).userData.ch = { rz: [0, 0, 0.26, 1.9, 0] }; k.spin(b, [[r * 0.9, r * 0.02], [r * 0.86, r * 0.06], [0, r * 0.06]]); g.add(k.done()); return g;
    },
    /* a church bell off its beam: bronze, a band of studs, the headstock still on it, rocking as it goes and ringing itself */
    bell(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, b = metalOf('#c98a3c', 0.3), d = metalOf('#8a5a28', 0.4), w = dark(), i = iron();
      k.spin(b, [[r * 0.8, r * 0.02], [r * 0.98, r * 0.02], [r, r * 0.1], [r * 0.93, r * 0.24], [r * 0.76, r * 0.55], [r * 0.66, r * 0.95], [r * 0.62, r * 1.35], [r * 0.5, r * 1.62], [r * 0.2, r * 1.74], [0, r * 1.76]], undefined, undefined, undefined, 48); k.spin(ink(), [[r * 0.82, r * 0.03], [r * 0.6, r * 0.5], [0, r * 0.9]]);
      for (const [y, q] of [[0.27, 0.93], [0.36, 0.89], [1.2, 0.655], [1.28, 0.645]]) k.ringed(d, r * q, r * 0.022, [0, r * y, 0], [Q90, 0, 0]); for (let q = 0; q < 14; q++) { const a = q * Math.PI / 7; k.ball(gold(), r * 0.05, [Math.sin(a) * r * 0.68, r * 1.05, Math.cos(a) * r * 0.68], undefined, 8); }
      for (const e of [-1, 1]) k.ringed(d, r * 0.14, r * 0.04, [e * r * 0.14, r * 1.84, 0], [0, Q90, 0]); k.box(w, r * 1.5, r * 0.34, r * 0.34, r * 0.05, [0, r * 2.12, 0]); for (const e of [-1, 1]) { k.box(i, r * 0.1, r * 0.4, r * 0.4, 0.003, [e * r * 0.42, r * 2.1, 0]); k.rod(i, r * 0.07, r * 0.07, r * 0.24, [e * r * 0.86, r * 2.12, 0]); }
      moverPart(g, k).userData.ch = { rx: [0, 0, 0.1, 5.2, 0] }; const c = moverKit(); c.strut(i, [0, 0, 0], [0, -r * 0.62, 0], r * 0.05); c.ball(i, r * 0.17, [0, -r * 0.7, 0], undefined, 14); moverPart(g, c, [0, r * 1.0, 0]).userData.ch = { rx: [0, 0, 0.45, 5.2, 1.2] };
      g.userData.turn = true; return g;
    },
    /* a cauldron that has got up and gone: three stout legs, a green brew slopping, a bone and a ladle */
    cauldron(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, i = metalOf('#3a3c44', 0.5), br = glow('#7dff4a', 1.2), b = bone();
      k.spin(i, [[0, r * 0.16], [r * 0.5, r * 0.18], [r * 0.86, r * 0.42], [r * 0.99, r * 0.82], [r * 0.93, r * 1.2], [r * 0.78, r * 1.42], [r * 0.82, r * 1.5], [r * 0.96, r * 1.56], [r * 0.96, r * 1.66], [r * 0.74, r * 1.64], [r * 0.7, r * 1.4]], undefined, undefined, undefined, 46); k.spin(br, [[r * 0.74, r * 1.5], [r * 0.4, r * 1.53], [0, r * 1.55]]); for (let q = 0; q < 3; q++) { k.turn(q * 2.094 + 0.5); k.limb(i, [0, r * 0.34, r * 0.56], [0, r * 0.1, r * 0.74], r * 0.12, r * 0.09); k.ball(i, r * 0.11, [0, r * 0.09, r * 0.75], [1, 0.8, 1.2], 10); } k.turn(0);
      for (const s of [-1, 1]) k.ringed(i, r * 0.2, r * 0.045, [s * r * 0.99, r * 1.18, 0], [0, 0, 0]); k.wire(br, [[r * 0.3, r * 1.62, r * 0.78], [r * 0.34, r * 1.6, r * 0.95], [r * 0.33, r * 1.3, r * 0.97], [r * 0.32, r * 1.05, r * 1.0]], r * 0.07, 14, 8); k.ball(br, r * 0.1, [r * 0.32, r * 1.03, r * 1.0], [1, 1.4, 1], 10); k.limb(b, [-r * 0.2, r * 1.4, -r * 0.1], [-r * 0.56, r * 2.1, -r * 0.24], r * 0.07); for (const e of [-1, 1]) k.ball(b, r * 0.1, [-r * 0.58 + e * r * 0.06, r * (2.15 + e * 0.04), -r * 0.24], undefined, 10); k.limb(iron(), [r * 0.22, r * 1.4, -r * 0.2], [r * 0.5, r * 2.3, -r * 0.4], r * 0.045); k.ball(gold(), r * 0.08, [r * 0.5, r * 2.33, -r * 0.4], undefined, 10); for (let q = 0; q < 6; q++) k.ball(i, r * 0.05, [Math.sin(q * 1.047) * r * 0.99, r * 0.86, Math.cos(q * 1.047) * r * 0.99], undefined, 8);
      const c = moverPart(g, k); c.userData.ch = { rz: [0, 0, 0.06, 5.1, 0], rx: [0, 0, 0.05, 4.2, 1] };
      [[0.2, 0.1, 0.17, 0], [-0.3, 0.3, 0.12, 2], [0.05, -0.4, 0.14, 4], [0.4, 0.34, 0.09, 1], [-0.42, -0.14, 0.1, 5]].forEach(([x, z, w, p]) => { const u = moverKit(); u.ball(br, r * w, [0, 0, 0], undefined, 12); const o = moverPart(c, u, [x * r, r * 1.54, z * r]); o.userData.ch = { py: [r * 1.54, 0, r * 0.09, 3.1 + w * 6, p] }; }); return g;
    },
    /* a rook on patrol: turned dark marble, arrow slits lit from inside */
    rook(m) {
      const k = moverKit(), r = m.r, b = paintOf('#e6dfcf', 0.18), a = gold(), H = r * 2.6; k.spin(b, [[0, 0], [r, 0], [r, r * 0.22], [r * 0.9, r * 0.32], [r * 0.94, r * 0.46], [r * 0.72, r * 0.62], [r * 0.6, r * 1.1], [r * 0.6, r * 1.7], [r * 0.82, r * 1.94], [r * 0.86, r * 2.12], [r * 0.86, r * 2.24], [r * 0.56, r * 2.24], [r * 0.56, r * 2.1], [0, r * 2.1]], undefined, undefined, undefined, 48); for (let q = 0; q < 8; q++) { k.turn(q * Math.PI / 4); k.box(b, r * 0.36, r * 0.4, r * 0.24, r * 0.05, [0, H - r * 0.24, r * 0.72]); if (q % 2) k.box(glow('#ffc34a', 1.4), r * 0.09, r * 0.42, r * 0.05, 0.001, [0, r * 1.42, r * 0.6]); } k.turn(0); k.ringed(a, r * 0.93, r * 0.055, [0, r * 0.27, 0], [Q90, 0, 0]); k.ringed(a, r * 0.64, r * 0.05, [0, r * 0.88, 0], [Q90, 0, 0]); return k.done();
    },
  });
}
