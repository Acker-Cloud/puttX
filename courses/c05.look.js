/* world 5, pirate cove: plank walls, a turquoise lagoon all round, sand islands with palms,
   floating barrels, a friendly skull flag, barrel, anchor and mooring posts, a skull rock, a watchtower
   and a lighthouse, cannonball, capstan, drawbridge and
   ship's-wheel movers, and the pirate ship anchored off the course. */
WORLD_LOOK[5] = (() => {
  const SKULL = '<svg viewBox="0 0 64 64"><path d="M14 28 C14 14 22 7 32 7 C42 7 50 14 50 28 C50 35 46 39 44 41 V49 H20 V41 C18 39 14 35 14 28 Z" fill="#fff8ec"/>' +
    '<path d="M14 24 C16 11 24 6 32 6 C40 6 48 11 50 24 Z" fill="#ef7d6d"/><circle cx="45" cy="15" r="4" fill="#fff8ec"/>' +
    '<circle cx="24.5" cy="31" r="6" fill="#4a3826"/><circle cx="39.5" cy="31" r="6" fill="#4a3826"/><circle cx="26" cy="29.5" r="2" fill="#fff8ec"/><circle cx="41" cy="29.5" r="2" fill="#fff8ec"/>' +
    '<path d="M30 38 L32 34 L34 38 Z" fill="#4a3826"/><path d="M25 44 V49 M30 44 V49 M34 44 V49 M39 44 V49" stroke="#cfc0a6" stroke-width="2.5" stroke-linecap="round"/>' +
    '<path d="M8 54 L56 60 M8 60 L56 54" stroke="#c9a476" stroke-width="5" stroke-linecap="round"/></svg>';
  const WOOD = '#b98a52', WOOD_DARK = '#8a6538', IRON = '#4a4a55';
  const shade = o => { o.castShadow = true; return o; };
  function barrel(r, hgt, bands = IRON) {
    const g = new THREE.Group();
    const body = shade(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.92, hgt, 16), mat(WOOD, { roughness: 0.7 })));
    const belly = new THREE.Mesh(new THREE.CylinderGeometry(r, r, hgt * 0.5, 16), mat(WOOD, { roughness: 0.7 }));
    body.position.y = belly.position.y = hgt / 2; g.add(body, belly);
    for (const k of [0.16, 0.84]) {
      const band = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.97, r * 0.97, hgt * 0.08, 16), mat(bands, { roughness: 0.5 }));
      band.position.y = hgt * k; g.add(band);
    }
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.01, 16), mat(WOOD_DARK)); lid.position.y = hgt + 0.002; g.add(lid);
    return g;
  }
  function anchor(p) {
    const g = new THREE.Group(), iron = mat(IRON, { roughness: 0.45, metalness: 0.3 }), top = p.top || 0.3;
    const base = shade(new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r * 1.1, 0.07, 18), mat(WOOD_DARK)));
    base.position.y = 0.035;
    const shaft = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, top - 0.06, 8), iron)); shaft.position.y = 0.06 + (top - 0.06) / 2;
    const bar = shade(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.024, 0.024), iron)); bar.position.y = top - 0.05;
    const ring = shade(new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 6, 14), iron)); ring.position.y = top + 0.02;
    const arms = shade(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 6, 16, Math.PI), iron)); arms.rotation.z = Math.PI; arms.position.y = 0.155;
    g.add(base, shaft, bar, ring, arms);
    for (const s of [-1, 1]) { const tip = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.05, 4), iron); tip.position.set(s * 0.075, 0.165, 0); g.add(tip); }
    return g;
  }
  /* a mooring post: a plain timber pile (the ball meets its true radius), a rope turn and a rounded cap up top */
  function bollard(p) {
    const g = new THREE.Group(), top = p.top || 0.2;
    const pile = shade(new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, top, 14), mat(WOOD_DARK, { roughness: 0.8 }))); pile.position.y = top / 2;
    const rope = new THREE.Mesh(new THREE.TorusGeometry(p.r * 1.02, 0.012, 6, 16), mat('#e8d6a8', { roughness: 0.9 })); rope.rotation.x = Math.PI / 2; rope.position.y = top - 0.045;
    const cap = shade(new THREE.Mesh(new THREE.SphereGeometry(p.r * 1.08, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(WOOD, { roughness: 0.7 }))); cap.scale.y = 0.5; cap.position.y = top;
    g.add(pile, rope, cap); return g;
  }
  /* skull rock: a round rock jaw (the ball meets its true radius) under a skull's dome; it looks back at the tee */
  function skullRock(p) {
    const g = new THREE.Group(), bone = mat('#efe6cf', { roughness: 0.9 }), dark = mat('#3a2c1e', { roughness: 1 }), jaw = 0.26, r = p.r;
    const base = shade(new THREE.Mesh(new THREE.CylinderGeometry(r, r, jaw, 22), bone)); base.position.y = jaw / 2;
    const dome = shade(new THREE.Mesh(new THREE.SphereGeometry(r * 1.12, 22, 14), bone)); dome.position.y = jaw + r * 0.7; dome.scale.set(1, 0.9, 1.05);
    g.add(base, dome);
    for (const s of [-1, 1]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.3, 12, 10), dark); eye.position.set(s * r * 0.42, jaw + r * 0.78, -r * 0.98); eye.scale.z = 0.5; g.add(eye); }
    const nose = new THREE.Mesh(new THREE.ConeGeometry(r * 0.14, r * 0.3, 3), dark); nose.position.set(0, jaw + r * 0.36, -r * 1.1); g.add(nose);
    for (let i = -2; i <= 2; i++) { const gap = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.1, 0.014), dark); gap.position.set(Math.sin(i * 0.28) * r, jaw - 0.07, -Math.cos(i * 0.28) * r); g.add(gap); }
    return g;
  }
  /* a fort watchtower: a timber drum (true radius at ball height), a lookout deck and a red cone roof */
  function tower(p) {
    const g = new THREE.Group(), top = p.top || 0.5;
    const drum = shade(new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, top, 16), mat(WOOD, { roughness: 0.8 }))); drum.position.y = top / 2;
    const deck = shade(new THREE.Mesh(new THREE.CylinderGeometry(p.r * 1.2, p.r * 1.2, 0.05, 16), mat(WOOD_DARK, { roughness: 0.7 }))); deck.position.y = top + 0.025;
    const roof = shade(new THREE.Mesh(new THREE.ConeGeometry(p.r * 1.25, 0.24, 16), mat('#ef7d6d', { roughness: 0.7 }))); roof.position.y = top + 0.17;
    g.add(drum, deck, roof);
    for (const k of [0.3, 0.7]) { const band = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 1.01, p.r * 1.01, 0.03, 16), mat(IRON, { roughness: 0.5 })); band.position.y = top * k + 0.26 * (1 - k); g.add(band); }
    return g;
  }
  /* the lighthouse: a stone foot of true radius at ball height, a tapering white tower with red bands, a lit lamp room and a red cap */
  function lighthouse(p) {
    const g = new THREE.Group(), top = p.top || 1.1, r = p.r, white = mat('#f4efe2', { roughness: 0.8 }), red = mat('#d9483b', { roughness: 0.7 });
    const foot = shade(new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.26, 24), mat('#8d8f96', { roughness: 0.95 }))); foot.position.y = 0.13;
    const shaft = shade(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.62, r * 0.94, top - 0.26, 24), white)); shaft.position.y = 0.26 + (top - 0.26) / 2;
    g.add(foot, shaft);
    for (const k of [0.3, 0.68]) { const rr = r * (0.94 - 0.32 * k) + 0.004, band = new THREE.Mesh(new THREE.CylinderGeometry(rr - 0.02, rr, (top - 0.26) * 0.16, 24), red); band.position.y = 0.26 + (top - 0.26) * k; g.add(band); }
    const deck = shade(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.04, 24), mat(IRON, { roughness: 0.5 }))); deck.position.y = top + 0.02;
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.46, r * 0.46, 0.2, 16), new THREE.MeshStandardMaterial({ color: '#ffe9a6', emissive: '#ffc94d', emissiveIntensity: 1.4, roughness: 0.3 })); lamp.position.y = top + 0.14;
    const cap = shade(new THREE.Mesh(new THREE.ConeGeometry(r * 0.66, 0.2, 16), red)); cap.position.y = top + 0.34;
    g.add(deck, lamp, cap); return g;
  }
  /* a ship's mast: a pole of true radius with an iron foot, a crow's nest and a pennant, all well above the ball */
  function mast(p) {
    const g = new THREE.Group(), top = p.top || 1.3;
    const pole = shade(new THREE.Mesh(new THREE.CylinderGeometry(p.r * 0.6, p.r, top, 14), mat(WOOD_DARK, { roughness: 0.8 }))); pole.position.y = top / 2;
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 1.02, p.r * 1.02, 0.05, 14), mat(IRON, { roughness: 0.5 })); foot.position.y = 0.025;
    const nest = shade(new THREE.Mesh(new THREE.CylinderGeometry(p.r * 1.9, p.r * 1.4, 0.13, 14), mat(WOOD, { roughness: 0.7 }))); nest.position.y = top * 0.78;
    const pennant = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 3), mat('#ef7d6d', { roughness: 0.8 })); pennant.rotation.z = -Math.PI / 2; pennant.scale.z = 0.12; pennant.position.set(0.17, top - 0.08, 0);
    g.add(pole, foot, nest, pennant); return g;
  }
  /* the kraken's arms, rearing out of the sea round its arena: each one a tapering, curling string of round segments */
  function krakenArm(lean) {
    const g = new THREE.Group(), skin = mat('#8d4a6b', { roughness: 0.6 }), pale = mat('#e6b8a8', { roughness: 0.7 });
    let x = 0, y = -0.12, a = 0.15;
    for (let i = 0; i < 13; i++) {
      const r = 0.15 * (1 - i / 15), s = shade(new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), skin)); s.position.set(x, y, 0); g.add(s);
      if (i > 1 && i % 2) { const cup = new THREE.Mesh(new THREE.SphereGeometry(r * 0.42, 8, 6), pale); cup.position.set(x - Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, 0); g.add(cup); }
      x += Math.sin(a) * r * 1.15 * lean; y += Math.cos(a) * r * 1.15; a += i < 5 ? 0.02 : 0.42;
    }
    return g;
  }
  function palm(r) {
    const g = new THREE.Group(), s = 0.55 + r() * 0.3, lean = (r() - 0.5) * 0.4;
    const trunk = mat('#a8804e', { roughness: 0.9 });
    let y = 0, x = 0;
    for (let i = 0; i < 5; i++) {
      const seg = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.06 * s, 0.24 * s, 8), trunk));
      x += lean * 0.06 * i * s; seg.position.set(x, y + 0.12 * s, 0); seg.rotation.z = -lean * 0.3; g.add(seg); y += 0.22 * s;
    }
    const leaf = mat('#4e9a45', { roughness: 0.8, side: THREE.DoubleSide });
    for (let i = 0; i < 6; i++) {
      const fr = shade(new THREE.Mesh(new THREE.BoxGeometry(0.4 * s, 0.02, 0.13 * s), leaf));
      const a = i * Math.PI / 3;
      fr.position.set(x + Math.cos(a) * 0.17 * s, y - 0.02, Math.sin(a) * 0.17 * s); fr.rotation.y = -a; fr.rotation.z = -0.35; g.add(fr);
    }
    for (let i = 0; i < 3; i++) { const nut = new THREE.Mesh(new THREE.SphereGeometry(0.04 * s, 8, 6), mat('#6e5233')); nut.position.set(x + Math.cos(i * 2.1) * 0.05, y - 0.06, Math.sin(i * 2.1) * 0.05); g.add(nut); }
    return g;
  }
  function chest() {
    const g = new THREE.Group();
    const box = shade(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.2), mat('#a8804e'))); box.position.y = 0.08;
    const lid = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 12, 1, false, 0, Math.PI), mat('#8a6538'))); lid.rotation.z = Math.PI / 2; lid.position.y = 0.16;
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.02), mat('#ffd66e', { metalness: 0.4, roughness: 0.4 })); lock.position.set(0, 0.15, 0.105);
    const gold = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 6), mat('#ffd66e', { metalness: 0.4, roughness: 0.4, emissive: 0x403010 })); gold.position.set(0.17, 0.02, 0.14); gold.scale.y = 0.4;
    g.add(box, lid, lock, gold); return g;
  }
  function island(r) {
    const g = new THREE.Group(), rad = 0.24 + r() * 0.16;
    const sandy = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad * 1.15, 0.1, 20), mat('#f1d79c', { roughness: 1 })); sandy.position.y = 0.02; sandy.receiveShadow = true; g.add(sandy);
    const k = r();
    const top = k < 0.6 ? palm(r) : k < 0.8 ? chest() : barrel(0.12, 0.24);
    top.position.y = 0.07; g.add(top);
    g.userData.prop = Math.max(rad * 1.15, k < 0.6 ? 0.34 : 0);
    return g;
  }
  function floater(r) {
    const g = new THREE.Group(), b = barrel(0.11, 0.24); b.rotation.z = Math.PI / 2; b.position.set(0.12, 0.06, 0); g.add(b);
    g.userData.bob = r() * 6; g.userData.prop = 0.22; return g;
  }
  function ship() {
    const g = new THREE.Group(), hull = mat('#8a6538', { roughness: 0.7 });
    const body = shade(new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 3.2), hull)); body.position.y = 0.2;
    const bow = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.55, 0.9, 4, 1), hull)); bow.rotation.x = Math.PI / 2; bow.rotation.y = Math.PI / 4; bow.scale.set(1, 1, 0.45); bow.position.set(0, 0.2, 2.05);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 3.22), mat('#ffd66e')); stripe.position.y = 0.36;
    const cabin = shade(new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.4, 0.8), mat('#a8804e'))); cabin.position.set(0, 0.65, -1.1);
    const mast = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.6, 8), mat('#6e5233'))); mast.position.y = 1.7;
    const sail = shade(new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.04), mat('#fff8ec', { roughness: 0.9 }))); sail.position.set(0, 1.9, 0.08);
    const skull = new THREE.Mesh(new THREE.CircleGeometry(0.22, 18), mat('#4a3826')); skull.position.set(0, 1.95, 0.105);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.28), mat('#4a3826', { side: THREE.DoubleSide })); flag.position.set(0, 3.0, 0.25);
    g.add(body, bow, stripe, cabin, mast, sail, skull, flag);
    for (const s of [-1, 1]) for (const z of [-0.2, 0.6]) {
      const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.3, 10), mat(IRON)); gun.rotation.z = Math.PI / 2; gun.position.set(s * 0.6, 0.25, z); g.add(gun);
    }
    return g;
  }
  return {
    /* felt and sand are dark enough that the white ball reads at 3:1 against them */
    felt: '#2e7a5c', wall: '#c9a476', ground: '#55c3c6', sky: ['#7fd0e6', '#fff1d6'], flag: '#4a3826', icon: SKULL,
    sand: '#a37440', water: '#2aa7b8', skirt: '#8a6538', mud: '#5b4630', ice: '#2f7ea6', fast: '#3f5f86', push: '#e9a23b',
    jingle: [392, 523, 659, 523, 784],
    prop: r => r() < 0.75 ? island(r) : floater(r),
    post: (p, look) => p.look === 'barrel' ? barrel(p.r, p.top || 0.26, (p.e || 0) > 1 ? '#ef7d6d' : IRON) : p.look === 'anchor' ? anchor(p) : p.look === 'peg' ? bollard(p) : p.look === 'skull' ? skullRock(p) : p.look === 'mast' ? mast(p) : p.look === 'tower' ? tower(p) : p.look === 'lighthouse' ? lighthouse(p) : defaultPost(p, look),
    decor(group, h) {
      const B = holeBounds(h), s = ship();
      s.position.set(B.x1 + 3.2, -0.05, B.z1 + 2.2); s.rotation.y = 0.5; group.add(s); group.userData.ship = s;
      if (h.kraken) for (const deg of [58, 112, 180 + 68, 180 + 122]) {
        const a = deg * Math.PI / 180, arm = krakenArm(1); arm.position.set(h.cup[0] + Math.sin(a) * 2.75, 0, h.cup[1] + Math.cos(a) * 2.75); arm.rotation.y = a - Math.PI / 2; arm.scale.setScalar(1.35); group.add(arm);
      }
      /* scenery stays tidy: no prop touching another, the ship, or the camera's view from the tee */
      const floats = [], kept = [], a0 = (h.aim0 !== undefined ? h.aim0 : Math.atan2(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]) * 180 / Math.PI) * Math.PI / 180;
      const camX = h.tee[0] - Math.sin(a0) * 1.8, camZ = h.tee[1] - Math.cos(a0) * 1.8;
      for (const o of group.children) {
        const rad = o.userData.prop;
        if (rad === undefined) continue;
        const x = o.position.x, z = o.position.z;
        const clash = Math.hypot(x - h.tee[0], z - h.tee[1]) < 3 || Math.hypot(x - camX, z - camZ) < 2.6 || Math.hypot(x - s.position.x, z - s.position.z) < 2.3 + rad
          || h.segs.some(q => { const c = closestOnSeg(q[0], q[1], q[2], q[3], x, z); return Math.hypot(x - c[0], z - c[1]) < rad + 0.2; })
          || kept.some(k => Math.hypot(x - k.x, z - k.z) < rad + k.rad + 0.12);
        if (clash) { o.visible = false; continue; }
        kept.push({ x, z, rad });
        if (o.userData.bob !== undefined) floats.push(o);
      }
      group.userData.floats = floats;
    },
    tick(group, dt, t) {
      if (reducedMotion()) return;
      const s = group.userData.ship;
      if (s) { s.rotation.z = Math.sin(t * 0.9) * 0.03; s.position.y = -0.05 + Math.sin(t * 1.3) * 0.03; }
      for (const f of group.userData.floats || []) f.position.y = Math.sin(t * 1.6 + f.userData.bob) * 0.025;
    },
  };
})();

/* ---- what moves in the pirate cove (see MOVER_LOOKS in game.js) ---- */
{
  const wood = (c = '#e6d6c2', r = 0.7) => texturedOf(GEAR_TEX.wood(), c, r), dark = () => wood('#a48a74', 0.8), iron = () => metalOf('#575c64', 0.45), brass = () => metalOf('#d9a441', 0.26), rope = () => mat('#d8c08e', { roughness: 0.95 }), ink = () => mat('#1a1613', { roughness: 0.75 }), sail = () => mat('#efe6d0', { roughness: 0.95 });
  Object.assign(MOVER_LOOKS, {
    /* a cannonball, still lit: cast iron with its seam, a brass-bushed fuse hole and the fuse burning */
    cannon(m) {
      const g = new THREE.Group(), k = moverKit(), R = m.r, n = lumpNoise(4), i = metalOf('#3c4048', 0.42);
      k.lump(i, 16, (x, y, z) => R * (0.992 - 0.03 * n(x * 6, y * 6, z * 6) - (Math.abs(y) < 0.03 ? 0.018 : 0)), [0, 0, 0]);
      const at = (el, az, d) => [Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d], p = at(0.9, 0.4, R * 0.98), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...p).normalize()));
      k.add(brass(), new THREE.CylinderGeometry(R * 0.17, R * 0.2, R * 0.12, 20), p, [e.x, e.y, e.z]); k.wire(rope(), [p, at(0.95, 0.42, R * 1.12), at(1.1, 0.2, R * 1.2), at(1.2, -0.3, R * 1.16)], R * 0.035, 14, 6); k.ball(litOf('#ffb52e', 2.2), R * 0.085, at(1.2, -0.3, R * 1.17), undefined, 10);
      /* the gunner's mark: a white ring and dot, and a ring of casting pits on the other side */
      const w = paintOf('#e9e2d2', 0.5); k.add(w, new THREE.SphereGeometry(R * 1.004, 20, 6, 0, Math.PI * 2, 0, 0.16), [0, 0, 0], [Q90 + 0.1, 0, 0]); k.add(w, new THREE.SphereGeometry(R * 1.004, 24, 4, 0, Math.PI * 2, 0.24, 0.09), [0, 0, 0], [Q90 + 0.1, 0, 0]);
      for (let q = 0; q < 6; q++) k.ball(ink(), R * 0.06, at(Math.sin(q * 1.05) * 0.4, Math.PI + Math.cos(q * 1.05) * 0.4, R * 0.965), undefined, 8);
      moverRoll(g, moverPart(g, k, [0, R, 0]), R); return g;
    },
    /* a rum keg rolling on its belly: staves, four hoops, a bung */
    barrel(m) {
      const g = new THREE.Group(), k = moverKit(), R = m.r, w = wood(), d = dark(), i = iron(), H = R * 0.94, at = y => R * (1 - 0.2 * (y / H) * (y / H));
      for (let q = 0; q < 16; q++) { const a = q * Math.PI / 8, prof = []; for (let u = -6; u <= 6; u++) prof.push(new THREE.Vector2(at(u / 6 * H) * 0.985, u / 6 * H)); k.add(q % 3 ? w : d, new THREE.LatheGeometry(prof, 3, a + 0.012, Math.PI / 8 - 0.024), [0, 0, 0], [0, 0, Q90]); }
      k.rod(ink(), R * 0.78, R * 0.78, H * 1.7, [0, 0, 0], 'x', 20); k.rod(ink(), R * 0.94, R * 0.94, H * 0.7, [0, 0, 0], 'x', 24);
      for (const s of [-1, 1]) { const lid = at(H) * 0.95; k.rod(w, lid, lid, 0.014, [s * H * 0.9, 0, 0], 'x', 40); k.ringed(d, lid * 0.975, R * 0.03, [s * (H * 0.9 + 0.007), 0, 0], [0, Q90, 0]); for (let q = -3; q <= 2; q++) { const y = (q + 0.5) * R * 0.24, l = Math.sqrt(Math.max(0, (lid * 0.96) ** 2 - y * y)) * 2; k.box(d, 0.003, R * 0.022, l, 0.0005, [s * (H * 0.9 + 0.007), y, 0]); } for (const [u, t] of [[0.42, R * 0.13], [0.9, R * 0.15]]) k.add(i, new THREE.CylinderGeometry(at(u * H) * (s > 0 ? 1.004 : 1.018), at(u * H) * (s > 0 ? 1.018 : 1.004), t, 40, 1, true), [s * u * H * 0.98, 0, 0], [0, 0, Q90]); for (let q = 0; q < 3; q++) k.ball(i, R * 0.03, [s * H * 0.42, Math.cos(q * 0.1) * at(H * 0.42) * 1.02, Math.sin(q * 0.1) * R], undefined, 7); }
      k.rod(brass(), R * 0.11, R * 0.11, R * 0.08, [0, R * 0.99, 0], 'y', 18); k.rod(ink(), R * 0.06, R * 0.06, R * 0.09, [0, R * 0.995, 0], 'y', 14);
      moverRoll(g, moverPart(g, k, [0, R, 0]), R); return g;
    },
    /* a stretch of drawbridge: planks on two beams, iron straps, a ring and its chain at each end */
    bridge(m) {
      const k = moverKit(), L = m.len, w = wood(), d = dark(), i = iron(), n = Math.max(3, Math.round(L * 2 / 0.075));
      for (let q = 0; q < n; q++) k.box(q % 2 ? w : wood('#d2bda6', 0.75), 0.07, 0.192 + (q % 3) * 0.004, L * 2 / n - 0.004, 0.005, [0, 0.1, -L + (q + 0.5) * L * 2 / n]);
      for (const x of [-1, 1]) { for (const y of [0.045, 0.15]) { k.box(i, 0.008, 0.026, L * 2 - 0.012, 0.002, [x * 0.039, y, 0]); for (let q = 0; q < n; q++) k.ball(i, 0.0075, [x * 0.044, y, -L + (q + 0.5) * L * 2 / n], [0.7, 1, 1], 8); } k.box(d, 0.012, 0.03, L * 1.86, 0.003, [x * 0.039, 0.0975, 0], [x * Math.atan2(0.08, L * 1.9), 0, 0]); }
      for (const z of [-1, 1]) { k.box(i, 0.094, 0.205, 0.02, 0.004, [0, 0.103, z * (L - 0.012)]); k.ringed(i, 0.022, 0.006, [0, 0.224, z * (L - 0.03)], [0, Q90, 0]); for (let q = 0; q < 4; q++) k.ringed(i, 0.013, 0.004, [0, 0.262 + q * 0.026, z * (L - 0.03 + q * 0.002)], [0, q % 2 ? 0 : Q90, 0], [0.8, 1.3, 1]); }
      return k.done();
    },
    /* cargo on the slip: crates in a rope sling, stencilled and corner-bound */
    crate(m) {
      const k = moverKit(), L = m.len, n = Math.max(2, Math.round(L * 2 / 0.19)), d = L * 2 / n, w = wood(), k2 = wood('#c4ab92', 0.78), dk = dark(), i = iron();
      for (let q = 0; q < n; q++) { const z = -L + (q + 0.5) * d, h = q % 2 ? 0.17 : 0.2, l = d - 0.008; k.box(q % 2 ? w : k2, 0.084, h - 0.01, l - 0.01, 0.003, [0, h / 2, z]); for (const x of [-1, 1]) { for (const y of [0.02, h - 0.018]) k.box(dk, 0.012, 0.03, l, 0.002, [x * 0.043, y, z]); for (const e of [-1, 1]) { k.box(dk, 0.012, h, 0.024, 0.002, [x * 0.0435, h / 2, z + e * (l / 2 - 0.013)]); for (const y of [0.02, h - 0.018]) k.ball(i, 0.005, [x * 0.05, y, z + e * (l / 2 - 0.013)], [0.6, 1, 1], 6); } k.box(dk, 0.01, 0.022, Math.hypot(l, h) * 0.74, 0.002, [x * 0.0425, h / 2, z], [x * (q % 2 ? 1 : -1) * Math.atan2(h, l), 0, 0]); } k.box(dk, 0.09, 0.008, l * 0.9, 0.002, [0, h, z]); }
      const z0 = -L + d / 2, h = 0.2; for (const e of [-0.045, 0.045]) k.wire(rope(), [[-0.054, 0.02, z0 + e], [-0.054, h - 0.02, z0 + e], [-0.03, h + 0.008, z0 + e], [0.03, h + 0.008, z0 + e], [0.054, h - 0.02, z0 + e], [0.054, 0.02, z0 + e]], 0.005, 30, 6); k.ringed(rope(), 0.02, 0.006, [0, h + 0.024, z0], [0.3, 0.4, 0]); k.pill(brass(), 0.013, 0.03, [0, 0.17 + 0.016, z0 + d], [0.2, 0, Q90]);
      return k.done();
    },
    /* a crab going the only way it knows: sideways, claws up toward the tee; it waits, then dashes */
    crab(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, c = paintOf('#e04a2b', 0.24), d = paintOf('#a42c1c', 0.32), w = paintOf('#f7dfc2', 0.4), f = Math.sign((m.bx - m.ax) || 1) || 1;
      /* built looking down its own +z, then turned a quarter so that the path runs along its side */
      const body = new THREE.Group(); body.rotation.y = f * Q90;
      k.lump(c, 12, (x, y, z) => r * (1 - 0.05 * Math.abs(Math.sin(x * 9)) * Math.max(0, z)), [0, r * 0.56, -r * 0.06], undefined, [1.0, 0.5, 0.78]); k.ball(w, r * 0.86, [0, r * 0.42, -r * 0.02], [1, 0.4, 0.8]); for (let q = -2; q <= 2; q++) k.cone(d, r * 0.07, r * 0.2, [q * r * 0.24, r * 0.68, r * (0.66 - Math.abs(q) * 0.07)], [Q90 - 0.3, 0, 0], 7); for (const [x, z] of [[0.3, -0.2], [-0.34, -0.1], [0.05, -0.42], [0.5, 0.1], [-0.55, -0.32]]) k.ball(d, r * 0.09, [x * r, r * 1.0 - (x * x + z * z) * r * 0.3, z * r], [1, 0.4, 1], 9);
      for (const s of [-1, 1]) { k.strut(d, [s * r * 0.2, r * 0.8, r * 0.44], [s * r * 0.26, r * 1.24, r * 0.56], r * 0.055, r * 0.045, 8); k.ball(paintOf('#fdfbf5', 0.12), r * 0.15, [s * r * 0.27, r * 1.32, r * 0.58]); k.ball(paintOf('#110d0b', 0.06), r * 0.09, [s * r * 0.27, r * 1.33, r * 0.68], [1, 1.1, 0.6], 12);
        const a = moverKit(); a.limb(c, [0, 0, 0], [s * r * 0.36, r * 0.16, r * 0.34], r * 0.13); a.ball(c, r * 0.33, [s * r * 0.4, r * 0.46, r * 0.5], [0.72, 1.1, 0.9]); for (const e of [-1, 1]) a.add(c, new THREE.ConeGeometry(r * 0.13, r * 0.48, 12), [s * r * 0.4 + e * r * 0.14, r * 0.9, r * 0.5], [0, 0, -e * 0.05], [1, 1, 1.2]); for (let q = 0; q < 3; q++) a.ball(w, r * 0.04, [s * r * 0.4 + r * 0.05, r * (0.74 + q * 0.1), r * 0.55], undefined, 6);
        const cl = moverPart(body, a, [s * r * 0.66, r * 0.52, r * 0.34]); cl.userData.ch = { rz: [0, 0, 0.13, 5, s > 0 ? 0 : 2], rx: [0, 0, 0.12, 3.3, s] };
        for (let q = 0; q < 3; q++) { const l = moverKit(), z = (0.2 - q * 0.3) * r; l.strut(c, [0, 0, 0], [s * r * 0.4, r * 0.24, -q * r * 0.05], r * 0.075, r * 0.06, 8); l.strut(d, [s * r * 0.4, r * 0.24, -q * r * 0.05], [s * r * 0.56, -r * 0.42, -q * r * 0.09], r * 0.06, r * 0.02, 8); const o = moverPart(body, l, [s * r * 0.62, r * 0.44, z]); o.userData.ch = { rz: [0, 0, 0.26, 3.4 / r, q * 2.1 + (s > 0 ? 0 : Math.PI)] }; o.userData.by = 1; } }
      body.add(k.done()); g.add(body); return g;
    },
    /* the shark that has the run of the place: back and fin out of the green, a bow wave round it */
    shark(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, c = paintOf('#5b7486', 0.2), w = paintOf('#edf1f0', 0.28), i = paintOf('#0f1216', 0.08), t = paintOf('#fdfbf4', 0.2), foam = mat('#e9f6f8', { roughness: 0.9, transparent: true, opacity: 0.8 });
      k.lump(c, 14, (x, y, z) => r * (1 - 0.3 * Math.max(0, -z) ** 2), [0, r * 0.5, 0], undefined, [0.82, 0.68, 1.24]); k.lump(w, 10, (x, y, z) => r * (1 - 0.3 * Math.max(0, -z) ** 2), [0, r * 0.38, r * 0.05], undefined, [0.8, 0.52, 1.2]); k.add(c, new THREE.ConeGeometry(r * 0.5, r * 0.7, 20), [0, r * 0.68, r * 1.28], [Q90 - 0.12, 0, 0], [1, 1, 0.62]);
      const fin = (h, l) => { const s = new THREE.Shape(); s.moveTo(-l * 0.5, 0); s.quadraticCurveTo(-l * 0.5, h * 0.7, -l * 0.95, h); s.quadraticCurveTo(l * 0.1, h * 0.8, l * 0.6, 0); return new THREE.ExtrudeGeometry(s, { depth: r * 0.05, bevelEnabled: true, bevelThickness: r * 0.05, bevelSize: r * 0.03, bevelSegments: 2 }); };
      k.add(c, fin(r * 1.05, r * 0.8), [r * 0.025, r * 1.05, -r * 0.05], [0, -Q90, 0]); for (const s of [-1, 1]) { k.add(c, fin(r * 0.6, r * 0.5), [s * r * 0.62, r * 0.34, r * 0.2], [0, -Q90, -s * 1.9]); k.ball(i, r * 0.07, [s * r * 0.5, r * 0.78, r * 1.0], undefined, 10); for (let q = 0; q < 3; q++) k.box(i, r * 0.02, r * 0.26, r * 0.03, 0.001, [s * r * 0.78, r * 0.56, r * (0.42 - q * 0.1)], [0, 0, s * 0.3]); }
      k.wire(i, [[-r * 0.52, r * 0.36, r * 0.94], [-r * 0.26, r * 0.42, r * 1.3], [0, r * 0.44, r * 1.4], [r * 0.26, r * 0.42, r * 1.3], [r * 0.52, r * 0.36, r * 0.94]], r * 0.035, 24, 6); for (let q = -3; q <= 3; q++) k.cone(t, r * 0.05, r * 0.13, [q * r * 0.13, r * 0.38, r * (1.38 - q * q * 0.036)], [Math.PI, 0, 0], 5);
      const tl = moverKit(); tl.limb(c, [0, 0, r * 0.2], [0, 0, -r * 0.3], r * 0.2, r * 0.1); tl.add(c, fin(r * 0.8, r * 0.36), [r * 0.025, 0, -r * 0.24], [0, -Q90, 0]); tl.add(c, fin(r * 0.42, r * 0.3), [-r * 0.025, 0, -r * 0.24], [Math.PI, -Q90, 0]); moverPart(g, tl, [0, r * 0.56, -r * 0.98]).userData.ch = { ry: [0, 0, 0.42, 6.4, 0] };
      const f = moverKit(); for (let q = 0; q < 3; q++) f.add(foam, new THREE.TorusGeometry(r * (0.98 + q * 0.1), r * (0.055 - q * 0.014), 7, 36, Math.PI * (1.05 - q * 0.2)), [0, r * 0.045, -r * q * 0.1], [Q90, 0, -Math.PI * (q * -0.1 + 0.02)], [0.95, 1.15, 0.7]); g.add(f.done(), k.done()); return g;
    },
    /* the kraken trying the lawn: three arms out of a hole, suckers inward */
    kraken(m) {
      const g = new THREE.Group(), r = m.r, c = paintOf('#8a3f7a', 0.2), s2 = paintOf('#f0b8c8', 0.35), all = new THREE.Group();
      const arm = (a, d, H, r0, curl, ph) => { const k = moverKit(), pts = []; for (let i = 0; i <= 12; i++) { const u = i / 12; pts.push(new THREE.Vector3(Math.sin(u * 5) * r * 0.1, u * H, -Math.cos(u * Math.PI * 1.1) * r * 0.12 + Math.max(0, u - 0.62) ** 1.4 * curl * r)); } for (let i = 0; i < 8; i++) { const e = pts[12], b = i * 0.7; pts.push(new THREE.Vector3(e.x, e.y - Math.sin(b) * r * (0.2 - i * 0.015) + r * 0.03, e.z + (1 - Math.cos(b)) * r * (0.22 - i * 0.018))); }
        const cv = new THREE.CatmullRomCurve3(pts), geo = new THREE.TubeGeometry(cv, 60, r0, 12), P = geo.attributes.position, o = new THREE.Vector3(); for (let i = 0; i <= 60; i++) { cv.getPointAt(i / 60, o); const f = 1 - 0.82 * (i / 60) ** 0.9; for (let q = 0; q <= 12; q++) { const j = i * 13 + q; P.setXYZ(j, o.x + (P.getX(j) - o.x) * f, o.y + (P.getY(j) - o.y) * f, o.z + (P.getZ(j) - o.z) * f); } } geo.computeVertexNormals(); k.add(c, geo);
        for (let i = 6; i < 50; i += 4) { cv.getPointAt(i / 60, o); const f = (1 - 0.82 * (i / 60) ** 0.9) * r0; for (const e of [-1, 1]) k.ball(s2, f * 0.3, [o.x + e * f * 0.42, o.y, o.z + f * 0.88], [1, 1, 0.5], 9); }
        const t = moverPart(all, k, [Math.sin(a) * d, 0, Math.cos(a) * d]); t.rotation.y = a; t.userData.ch = { rz: [0, 0, 0.09, 1.9, ph], rx: [0.05, 0, 0.07, 2.4, ph + 1] }; };
      arm(0.2, r * 0.36, r * 2.9, r * 0.52, 1.6, 0); arm(2.4, r * 0.42, r * 2.2, r * 0.46, 1.5, 2); arm(4.3, r * 0.42, r * 2.4, r * 0.46, 1.4, 4); const b = moverKit(); b.spin(c, [[r * 0.98, 0], [r * 0.94, r * 0.3], [r * 0.72, r * 0.5], [0, r * 0.56]]); all.add(b.done()); g.add(all); moverRise(g, all, r * 3.3, 0.7);
      const h = moverKit(); h.add(mat('#12303a', { roughness: 0.15 }), new THREE.CircleGeometry(r * 1.04, 32), [0, 0.003, 0], [-Q90, 0, 0]); const q = rng32(6); for (let i = 0; i < 13; i++) h.rock(mat('#8d8674', { roughness: 1, flatShading: true }), r * (0.13 + q() * 0.08), i + 2, [Math.sin(i * 0.483) * r * 1.07, r * -0.07, Math.cos(i * 0.483) * r * 1.07], undefined, 2); g.add(h.done()); return g;
    },
    /* one arm of the kraken laid along the green: it lifts at the shoulder, tapers, and curls up at the tip, suckers down both flanks */
    tentacle(m) {
      const k = moverKit(), L = m.len, c = paintOf('#8a3f7a', 0.2), d = paintOf('#6d2f63', 0.3), s = paintOf('#f0b8c8', 0.35), n = 14, at = u => [0, 0.05 + 0.05 * (1 - u) ** 4, 0.02 + u * (L - 0.075)], w = u => 0.052 + 0.024 * (1 - u) ** 3;
      for (let i = 0; i < n; i++) k.limb(i % 3 === 2 ? d : c, at(i / n), at((i + 1) / n), w(i / n), w((i + 1) / n));
      for (let i = 0; i < 11; i++) { const u = (i + 0.7) / 11.4, p = at(u), r = w(u); for (const e of [-1, 1]) k.ball(s, r * 0.36, [e * r * 0.86, p[1] - r * 0.12, p[2]], [0.45, 1, 1], 10); k.ball(d, r * 0.24, [0, p[1] + r * 0.94, p[2]], [1.2, 0.4, 1.2], 8); }
      const e = at(1), t = []; for (let i = 0; i <= 9; i++) { const a = i * 0.52, r = 0.05 - i * 0.0035; t.push([0, e[1] + 0.05 - Math.cos(a) * r, e[2] + Math.sin(a) * r - 0.012]); } k.wire(c, t, 0.026, 30, 10);
      k.ball(c, 0.082, [0, 0.05, 0], [1, 1.15, 1], 18); k.ringed(mat('#e9f6f8', { roughness: 0.9 }), 0.088, 0.012, [0, 0.008, 0], [Q90, 0, 0]);
      return k.done();
    },
    /* a treasure chest that is nobody's: it waits with its lid shut, or nearly, and snaps across */
    mimic(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, w = wood(), d = dark(), b = brass(), i = ink(), t = paintOf('#fbf5e2', 0.25), f = Math.sign((m.bx - m.ax) || 1) || 1, body = new THREE.Group(); body.rotation.y = f * Q90;
      k.box(w, r * 1.84, r * 0.9, r * 1.34, 0.008, [0, r * 0.5, 0]); for (const y of [0.24, 0.5, 0.76]) k.box(d, r * 1.86, r * 0.03, r * 1.36, 0.001, [0, y * r, 0]); for (const x of [-0.84, 0.84]) k.box(b, r * 0.18, r * 0.94, r * 1.4, 0.004, [x * r, r * 0.5, 0]); k.box(b, r * 1.88, r * 0.1, r * 1.4, 0.004, [0, r * 0.08, 0]); k.box(i, r * 1.6, r * 0.06, r * 1.1, 0.002, [0, r * 0.96, 0]);
      for (let q = 0; q < 8; q++) k.cone(t, r * 0.075, r * 0.24, [(q - 3.5) * r * 0.21, r * 1.03, r * 0.6], undefined, 6); const q = rng32(9); for (let n = 0; n < 16; n++) k.add(b, new THREE.CylinderGeometry(r * 0.13, r * 0.13, r * 0.03, 14), [(q() - 0.5) * r * 1.4, r * (0.99 + q() * 0.08), (q() - 0.6) * r * 0.8], [q(), q(), q()]);
      k.wire(paintOf('#e0506a', 0.25), [[r * 0.1, r * 1.0, r * 0.2], [r * 0.12, r * 1.06, r * 0.62], [r * 0.16, r * 0.86, r * 0.8], [r * 0.2, r * 0.62, r * 0.82]], r * 0.11, 18, 8); for (const x of [-1, 1]) k.ringed(iron(), r * 0.16, r * 0.035, [x * r * 0.98, r * 0.56, 0], [0, Q90, 0]);
      const l = moverKit(), lid = []; for (let a = 0; a <= 14; a++) { const u = a / 14 * Math.PI; lid.push([r * 0.67 - Math.cos(u) * r * 0.67, Math.sin(u) * r * 0.56]); } l.flank(w, lid, -r * 0.92, r * 0.92, 0.004); for (const x of [-0.84, 0, 0.84]) l.flank(b, lid.map(([z, y]) => [r * 0.67 + (z - r * 0.67) * 1.05, y * 1.06]), x * r - r * 0.09, x * r + r * 0.09, 0.003); for (let n = 0; n < 8; n++) l.cone(t, r * 0.075, r * 0.22, [(n - 3.5) * r * 0.21 + r * 0.1, -r * 0.09, r * 1.26], [Math.PI, 0, 0], 6);
      for (const x of [-1, 1]) { l.ball(litOf('#ffd23a', 1.1), r * 0.15, [x * r * 0.36, r * 0.5, r * 1.12], [1, 1, 0.7], 14); l.ball(i, r * 0.08, [x * r * 0.36, r * 0.5, r * 1.22], [0.5, 1.2, 0.6], 10); } l.box(b, r * 0.26, r * 0.3, r * 0.08, 0.004, [0, r * 0.06, r * 1.36]); l.ball(i, r * 0.05, [0, r * 0.06, r * 1.41], [0.8, 1.2, 0.5], 8);
      const top = moverPart(body, l, [0, r * 1.02, -r * 0.67]); top.userData.ch = { rx: [-0.34, 0, 0.2, 4.4, 0] }; body.add(k.done()); g.add(body); return g;
    },
    /* a ship's boom swinging loose: the furled sail lashed along the spar, blocks and a trailing sheet */
    sailboom(m) {
      const k = moverKit(), L = m.len, w = wood(), d = dark(), s = sail(), r = rope(), i = iron(), n = lumpNoise(6);
      k.rod(d, 0.062, 0.052, 0.62, [0, 0.31, 0], 'y', 24); for (const y of [0.05, 0.2, 0.42]) k.rod(i, 0.066, 0.066, 0.022, [0, y, 0], 'y', 26); k.ball(brass(), 0.04, [0, 0.64, 0], undefined, 18); k.box(i, 0.06, 0.05, 0.08, 0.008, [0, 0.05, 0.075]);
      k.rod(w, 0.044, 0.034, L - 0.05, [0, 0.05, L / 2 + 0.02], 'z', 22); k.rod(i, 0.041, 0.041, 0.02, [0, 0.05, L - 0.014], 'z', 22); const N = Math.max(5, Math.round(L / 0.085)); for (let q = 0; q < N; q++) { const z = 0.07 + (q + 0.5) * (L - 0.12) / N; k.add(s, lumpGeo(6, (x, y, t) => 1 - 0.22 * n(x * 2.6 + q * 5, y * 4, t * 2)), [0, 0.128, z], [0, 0, q], [0.047, 0.05, (L - 0.12) / N * 0.66]); if (q) k.ringed(r, 0.0465, 0.006, [0, 0.098, z - (L - 0.12) / N / 2], undefined, [1.02, 1.62, 1]); }
      k.strut(r, [0, 0.58, 0.02], [0, 0.17, L - 0.05], 0.0045, 0.0045, 6); k.box(d, 0.03, 0.045, 0.022, 0.007, [0, 0.19, L - 0.05]); k.ball(brass(), 0.01, [0.016, 0.19, L - 0.05], undefined, 9); k.wire(r, [[0, 0.17, L - 0.05], [0.05, 0.12, L - 0.08], [0.052, 0.05, L - 0.13], [0.056, 0.012, L - 0.1]], 0.0045, 18, 6);
      return k.done();
    },
    /* a ship's wheel laid flat: turned spokes with their handles out past the rim */
    wheel(m) {
      const k = moverKit(), L = m.len, n = m.blades || 1, w = wood(), d = dark(), b = brass(), R = L * 0.62;
      for (let q = 0; q < n; q++) { k.turn(q * Math.PI / n); k.box(w, 0.082, 0.07, R * 2, 0.016, [0, 0.082, 0]); for (const e of [-1, 1]) { k.add(d, new THREE.LatheGeometry([[0, 0], [0.03, 0], [0.034, 0.02], [0.026, 0.05], [0.044, (L - R) * 0.5], [0.049, (L - R) * 0.72], [0.034, L - R - 0.012], [0, L - R]].map(p => new THREE.Vector2(...p)), 18), [0, 0.082, e * R], [e * Q90, 0, 0]); k.rod(b, 0.045, 0.045, 0.016, [0, 0.082, e * (R + 0.008)], 'z', 22); k.ball(b, 0.012, [0, 0.12, e * R * 0.6], undefined, 10); } }
      k.turn(0); k.add(w, new THREE.TorusGeometry(R * 0.86, 0.032, 10, 60), [0, 0.2, 0], [Q90, 0, 0], [1, 1, 0.7]); k.add(b, new THREE.TorusGeometry(R * 0.86, 0.01, 8, 60), [0, 0.222, 0], [Q90, 0, 0]); for (let q = 0; q < n * 2; q++) { const a = q * Math.PI / n; k.strut(d, [Math.sin(a) * R * 0.86, 0.1, Math.cos(a) * R * 0.86], [Math.sin(a) * R * 0.86, 0.19, Math.cos(a) * R * 0.86], 0.014, 0.014, 10); } for (let q = 0; q < 8; q++) { const a = (q + 0.5) * Math.PI / 4; k.strut(w, [Math.sin(a) * 0.05, 0.2, Math.cos(a) * 0.05], [Math.sin(a) * R * 0.84, 0.2, Math.cos(a) * R * 0.84], 0.012, 0.009, 8); }
      k.rod(d, 0.078, 0.064, 0.24, [0, 0.12, 0], 'y', 28); k.rod(b, 0.056, 0.05, 0.03, [0, 0.25, 0], 'y', 26); k.ball(b, 0.024, [0, 0.272, 0], undefined, 16); return k.done();
    },
    /* the anchor capstan: a whelped drum wound with cable, a long bar through its head for every blade */
    capstan(m) {
      const k = moverKit(), L = m.len, w = wood(), d = dark(), i = iron(), b = brass(), r = rope();
      for (let j = 0; j < (m.blades || 1); j++) { k.turn(j * Math.PI / (m.blades || 1)); k.box(w, 0.09, 0.085, L * 2 - 0.012, 0.02, [0, 0.082, 0]); for (const e of [-1, 1]) { k.box(i, 0.1, 0.1, 0.035, 0.006, [0, 0.082, e * (L - 0.02)]); for (let q = 0; q < 4; q++) k.ringed(r, 0.052, 0.008, [0, 0.082, e * (L * 0.62 + q * 0.014)], undefined, [1, 0.96, 1]); } } k.turn(0);
      k.spin(d, [[0.085, 0], [0.09, 0.03], [0.07, 0.06], [0.064, 0.14], [0.085, 0.2], [0.14, 0.22], [0.15, 0.25], [0.15, 0.31], [0.13, 0.33], [0, 0.34]], [0, 0, 0]); for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4; k.turn(a); k.box(ink(), 0.034, 0.034, 0.02, 0.003, [0, 0.28, 0.145]); } k.turn(0); for (let q = 0; q < 4; q++) k.ringed(r, 0.086 - q * 0.002, 0.011, [0, 0.15 + q * 0.019, 0], [Q90, 0, 0]);
      k.rod(b, 0.05, 0.05, 0.012, [0, 0.344, 0], 'y', 28); k.add(b, new THREE.CylinderGeometry(0.018, 0.022, 0.05, 6), [0, 0.37, 0]); return k.done();
    },
  });
}
