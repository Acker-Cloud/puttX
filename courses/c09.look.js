/* world 9, candy factory: berry felt, mint walls, blue hard candy, caramel taffy, a chocolate
   river, belts, gumdrop bumpers, lollipop spinners, chocolate-bar presses, candy-cane pipes.
   Wrapped in a block so its helpers stay out of the other courses' way. */
{
  const LOLLY_SVG = '<svg viewBox="0 0 64 64"><rect x="29" y="30" width="6" height="30" rx="3" fill="#fff8ec"/><circle cx="32" cy="24" r="20" fill="#f29ac0"/>' +
    '<path d="M32 24 m0 -4 a4 4 0 1 1 -4 4 a8 8 0 1 1 8 8 a12 12 0 1 1 -12 -12" fill="none" stroke="#fff8ec" stroke-width="4" stroke-linecap="round"/></svg>';
  const CANDY = ['#f29ac0', '#6fc0df', '#ffd66e', '#74c465', '#b7a7e0', '#ef7d6d'];
  const pick = (x, z) => CANDY[Math.abs(Math.round(x * 7 + z * 13)) % CANDY.length];
  /* a swirl lollipop face */
  const swirlTex = (a, b) => canvasTex(128, 128, x => {
    x.fillStyle = a; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = b; x.lineWidth = 9; x.lineCap = 'round'; x.beginPath();
    for (let t = 0; t < 22; t += 0.1) { const r = t * 2.8; x.lineTo(64 + Math.cos(t) * r, 64 + Math.sin(t) * r); }
    x.stroke();
  });
  /* red and white stripes around a stick or cane */
  const stripeTex = (a, b, n) => {
    const t = canvasTex(64, 64, x => {
      x.fillStyle = a; x.fillRect(0, 0, 64, 64); x.fillStyle = b;
      for (let i = -1; i < 3; i++) { x.beginPath(); x.moveTo(i * 32, 64); x.lineTo(i * 32 + 16, 64); x.lineTo(i * 32 + 48, 0); x.lineTo(i * 32 + 32, 0); x.fill(); }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, n); return t;
  };
  const lollipop = (s, col) => {
    const g = new THREE.Group();
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.03 * s, 1.1 * s, 8), mat('#fff8ec', { roughness: 0.5 }));
    stick.position.y = 0.55 * s;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * s, 0.32 * s, 0.1 * s, 28), [
      mat(col, { roughness: 0.35 }), mat('#ffffff', { map: swirlTex(col, '#fff8ec'), roughness: 0.35 }), mat('#ffffff', { map: swirlTex(col, '#fff8ec'), roughness: 0.35 })]);
    disc.rotation.x = Math.PI / 2; disc.position.y = 1.35 * s; disc.name = 'lollyDisc';
    stick.castShadow = disc.castShadow = true; g.add(stick, disc); return g;
  };
  const gumdrop = (r, col, top = 0.22) => {
    const g = new THREE.Group(), m = mat(col, { roughness: 0.75 }), h = Math.max(0.04, top - r * 0.8);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r, h, 20), m); base.position.y = h / 2;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.8, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), m); cap.position.y = h;
    base.castShadow = cap.castShadow = true; g.add(base, cap);
    /* sugar sparkles */
    const sug = mat('#fffdf7', { roughness: 0.4 });
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + 0.3, s = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.018, 0.018), sug);
      s.position.set(Math.cos(a) * r * 0.55, h + r * 0.5, Math.sin(a) * r * 0.55); g.add(s);
    }
    return g;
  };
  const candyCane = s => {
    const g = new THREE.Group(), m = mat('#ffffff', { map: stripeTex('#fff8ec', '#ef7d6d', 6), roughness: 0.45 });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * s, 0.05 * s, 1.2 * s, 12), m); shaft.position.y = 0.6 * s;
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.16 * s, 0.05 * s, 10, 20, Math.PI), mat('#ffffff', { map: stripeTex('#fff8ec', '#ef7d6d', 2), roughness: 0.45 }));
    hook.position.set(0.16 * s, 1.2 * s, 0); shaft.castShadow = hook.castShadow = true; g.add(shaft, hook); return g;
  };
  /* three prop kinds at one shared scale each, so the scenery reads as one set */
  const prop = r => {
    const k = r(), col = CANDY[Math.floor(r() * CANDY.length)], g = k < 0.35 ? lollipop(0.8, col)
      : k < 0.75 ? gumdrop(0.22, col, 0.4) : candyCane(0.75);
    g.userData.c9rad = k < 0.35 ? 0.3 : k < 0.75 ? 0.24 : 0.3;
    g.name = 'c9prop'; return g;
  };
  /* castle turret: a caramel wafer tower of the post's own radius under a cone roof */
  const turret = p => {
    const g = new THREE.Group(), top = p.top || 0.5;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, top, 16), mat('#c98a4a', { roughness: 0.7 })); body.position.y = top / 2;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(p.r * 1.12, p.r * 1.12, 0.05, 16), mat('#fff8ec', { roughness: 0.5 })); band.position.y = top;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(p.r * 1.25, 0.26, 16), mat('#ef7d6d', { roughness: 0.5 })); roof.position.y = top + 0.155;
    body.castShadow = roof.castShadow = true; g.add(body, band, roof); return g;
  };
  /* gumdrop bumper */
  const post = p => p.look === 'gumdrop' ? gumdrop(p.r, pick(p.x, p.z), p.top || 0.22) : p.look === 'turret' ? turret(p) : defaultPost(p, lookOf(9));
  WORLD_LOOK[9] = {
    /* white ball against this felt and the candy surfaces stays above 3:1 */
    felt: '#a8487a', wall: '#8fe0c8', ground: '#ffd9e8', sky: ['#ffb8d6', '#fff4e0'], flag: '#6fc0df', icon: LOLLY_SVG,
    fast: '#3d6fc4', mud: '#9a5e2c', water: '#5a3420', push: '#7a5aa8', skirt: '#d87aa8', sand: '#c98a4a',
    jingle: [784, 988, 1175, 1568, 1319, 1568],
    prop,
    post,
    decor(group, h) {
      /* open holes stand in a chocolate pool: a ball that falls off a deck sinks into it */
      if (h.open) {
        const B = holeBounds(h), pad = 0.35;
        const pool = new THREE.Mesh(new THREE.PlaneGeometry(B.x1 - B.x0 + pad * 2, B.z1 - B.z0 + pad * 2), mat('#5a3420', { roughness: 0.2, metalness: 0.1 }));
        pool.rotation.x = -Math.PI / 2; pool.position.set(B.cx, -0.02, B.cz); pool.receiveShadow = true; group.add(pool);
        /* no scenery standing in the chocolate */
        for (const o of group.children.filter(c => c.name === 'c9prop')) {
          if (o.position.x > B.x0 - pad - 0.4 && o.position.x < B.x1 + pad + 0.4 && o.position.z > B.z0 - pad - 0.4 && o.position.z < B.z1 + pad + 0.4) { group.remove(o); disposeGroup(o); }
        }
      }
      /* tidy the scenery: no prop touching another, none hugging the course, none behind the tee in the camera's way */
      {
        const a0 = (h.aim0 || 0) * Math.PI / 180, fx = Math.sin(a0), fz = Math.cos(a0), kept = [];
        const nearCourse = (x, z, d) => h.segs.some(s => { const q = closestOnSeg(s[0], s[1], s[2], s[3], x, z); return Math.hypot(x - q[0], z - q[1]) < d; })
          || h.floors.some(f => inPoly(f, x, z) || f.some((p, i) => { const q2 = f[(i + 1) % f.length], c = closestOnSeg(p[0], p[1], q2[0], q2[1], x, z); return Math.hypot(x - c[0], z - c[1]) < d; }));
        for (const o of group.children.filter(c => c.name === 'c9prop')) {
          const x = o.position.x, z = o.position.z, rad = o.userData.c9rad || 0.3, dx = x - h.tee[0], dz = z - h.tee[1];
          const along = dx * fx + dz * fz, side = Math.abs(dx * fz - dz * fx);
          const clash = kept.some(k => Math.hypot(k.position.x - x, k.position.z - z) < rad + (k.userData.c9rad || 0.3) + 0.2);
          if (clash || nearCourse(x, z, rad + 0.45) || (along < 0.5 && along > -4.5 && side < 2.2)) { group.remove(o); disposeGroup(o); } else kept.push(o);
        }
      }
      /* a press that slides through a side wall parks inside a chocolate housing */
      for (const m of h.movers) {
        if (m.kind !== 'gate') continue;
        const a = (m.ang || 0) * Math.PI / 180, dx = Math.sin(a) * m.len, dz = Math.cos(a) * m.len;
        for (const [px, pz] of [[m.ax, m.az], [m.bx, m.bz]]) for (const s of [-1, 1]) {
          const ex = px + s * dx, ez = pz + s * dz;
          if (onFloor(h, ex, ez)) continue;
          const box = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.34), mat('#5a3420', { roughness: 0.5 }));
          box.position.set(ex, groundH(h, ex - s * dx * 0.3, ez - s * dz * 0.3) + 0.13, ez); box.rotation.y = a; box.castShadow = true;
          const cap = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.36), mat('#f29ac0', { roughness: 0.5 }));
          cap.position.y = 0.14; box.add(cap); group.add(box);
        }
      }
      /* the lollipop discs in the props turn slowly */
      group.traverse(o => { if (o.name === 'lollyDisc') group.userData.lolly = (group.userData.lolly || []).concat(o); });
    },
    tick(group, dt) {
      if (reducedMotion() || !group.userData.lolly) return;
      for (const d of group.userData.lolly) d.rotation.y += dt * 0.6;
    },
  };
}

/* ---- what moves in candy land (see MOVER_LOOKS in game.js) ---- */
{
  const SWEET = ['#f0506e', '#ffc83a', '#5cc46a', '#4fb4e8', '#a77be0', '#ff8a3a'], sugar = (c, r = 0.22) => paintOf(c, r), choc = (c = '#5e3420') => paintOf(c, 0.34), cream = () => mat('#fff6e6', { roughness: 0.55 }), biscuit = () => mat('#d99a52', { roughness: 0.9 }), jelly = (c, o = 0.82) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.08, clearcoat: 1, transparent: true, opacity: o, emissive: new THREE.Color(c), emissiveIntensity: 0.18 });
  const stripes = (u, v) => texturedOf(gearRepeatOf(GEAR_TEX.candy(), u, v), '#ffffff', 0.14, { clearcoat: 1 });
  /* biscuit wheels under a wagon or an engine, iced round the rim */
  const wheels = (g, r, z) => { const k = moverKit(), b = biscuit(), p = sugar('#ff9ac0', 0.4); for (const s of [-1, 1]) { k.rod(b, r * 0.3, r * 0.3, r * 0.14, [s * r * 0.74, 0, 0], 'x', 22); k.ringed(p, r * 0.24, r * 0.045, [s * r * 0.81, 0, 0], [0, Q90, 0]); k.ball(sugar('#f0506e'), r * 0.09, [s * r * 0.82, 0, 0], [0.7, 1, 1], 10); for (let i = 0; i < 5; i++) k.ball(cream(), r * 0.03, [s * r * 0.815, Math.cos(i * 1.257) * r * 0.16, Math.sin(i * 1.257) * r * 0.16], undefined, 6); } moverRoll(g, moverPart(g, k, [0, r * 0.3, z * r]), r * 0.3); };
  Object.assign(MOVER_LOOKS, {
    /* the sweet train: a wafer tub heaped with whatever was in the shop window */
    wagon(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, q = rng32(Math.round(m.az * 40 + m.phase * 50) + 5), c = SWEET[Math.floor(q() * 6)], b = biscuit(), p = sugar(c, 0.3);
      for (const z of [-0.46, 0.46]) wheels(g, r, z); k.rod(p, r * 0.9, r * 0.99, r * 0.62, [0, r * 0.62, 0], 'y', 40); k.ringed(cream(), r * 0.97, r * 0.055, [0, r * 0.95, 0], [Q90, 0, 0]); k.ringed(cream(), r * 0.9, r * 0.05, [0, r * 0.33, 0], [Q90, 0, 0]); for (let i = 0; i < 14; i++) { k.turn(i * Math.PI / 7); k.add(b, new THREE.BoxGeometry(r * 0.16, r * 0.5, r * 0.04), [0, r * 0.63, r * 0.945], [0.13, 0, 0]); } k.turn(0); k.rod(choc(), r * 0.9, r * 0.9, r * 0.04, [0, r * 0.92, 0], 'y', 30);
      SWEET.forEach((s, i) => { const a = i * Math.PI / 3 + 0.3, x = Math.sin(a) * r * 0.56, z = Math.cos(a) * r * 0.56; if (i % 3 === 0) k.ball(sugar(s), r * 0.28, [x, r * 1.12, z], undefined, 16); else if (i % 3 === 1) { k.add(sugar(s, 0.5), new THREE.SphereGeometry(r * 0.27, 16, 12), [x, r * 1.08, z], undefined, [1, 1.25, 1]); k.ringed(sugar(s, 0.5), r * 0.24, r * 0.06, [x, r * 0.98, z], [Q90, 0, 0]); } else { k.rod(sugar(s), r * 0.24, r * 0.24, r * 0.16, [x, r * 1.14, z], 'z', 20); k.ringed(cream(), r * 0.14, r * 0.035, [x, r * 1.14, z + r * 0.08]); k.ringed(cream(), r * 0.14, r * 0.035, [x, r * 1.14, z - r * 0.08]); } }); k.ball(sugar('#e0202e'), r * 0.31, [0, r * 1.34, 0], undefined, 18); k.wire(mat('#5f8a3a'), [[0, r * 1.62, 0], [r * 0.06, r * 1.8, 0], [r * 0.2, r * 1.92, r * 0.04]], r * 0.022, 8, 5); g.add(k.done()); return g;
    },
    /* the engine that pulls it: a swiss-roll boiler, a chocolate funnel, a gingerbread cab */
    engine(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, b = biscuit(), c = choc(), w = cream(), p = sugar('#f0506e', 0.26); for (const z of [-0.46, 0.46]) wheels(g, r, z);
      k.rod(c, r * 0.98, r * 0.98, r * 0.16, [0, r * 0.42, 0], 'y', 40); k.ringed(w, r * 0.96, r * 0.05, [0, r * 0.5, 0], [Q90, 0, 0]); k.rod(p, r * 0.46, r * 0.46, r * 1.05, [0, r * 0.95, r * 0.3], 'z', 34); for (const z of [0.02, 0.42]) k.ringed(w, r * 0.465, r * 0.045, [0, r * 0.95, z * r]); k.rod(w, r * 0.42, r * 0.42, r * 0.04, [0, r * 0.95, r * 0.83], 'z', 30); k.wire(c, Array.from({ length: 26 }, (_, i) => { const a = i * 0.6, s = r * (0.04 + i * 0.0142); return [Math.cos(a) * s, r * 0.95 + Math.sin(a) * s, r * 0.852]; }), r * 0.024, 90, 5);
      k.box(b, r * 1.12, r * 0.95, r * 0.62, r * 0.06, [0, r * 0.98, -r * 0.5]); k.box(c, r * 1.3, r * 0.12, r * 0.84, r * 0.05, [0, r * 1.5, -r * 0.5]); for (let i = 0; i < 7; i++) k.ball(w, r * 0.09, [(i - 3) * r * 0.19, r * 1.45, -r * 0.08], [1, 1.2, 0.8], 10); for (const s of [-1, 1]) k.box(litOf('#ffd98a', 0.7), r * 0.03, r * 0.36, r * 0.34, r * 0.03, [s * r * 0.56, r * 1.14, -r * 0.5]); k.spin(c, [[r * 0.12, r * 1.36], [r * 0.12, r * 1.62], [r * 0.24, r * 1.84], [r * 0.24, r * 1.9], [r * 0.16, r * 1.9], [r * 0.1, r * 1.7]], [0, 0, r * 0.5]); k.ball(sugar('#ffc83a'), r * 0.12, [0, r * 1.45, r * 0.12], undefined, 14); k.add(sugar('#ffc83a'), new THREE.ConeGeometry(r * 0.5, r * 0.2, 5), [0, r * 0.22, r * 0.78], [0, Math.PI, 0], [1, 1, 0.4]);
      g.add(k.done()); [[0, 0], [0.12, 2], [-0.1, 4]].forEach(([x, q], i) => { const s = moverKit(); s.lump(cream(), 6, (a, b2, d) => r * (0.17 + i * 0.05 + 0.03 * Math.sin(a * 5 + d * 4)), [0, 0, 0]); moverPart(g, s, [x * r, r * (2.12 + i * 0.32), r * (0.44 - i * 0.2)]).userData.ch = { py: [r * (2.12 + i * 0.32), 0, r * 0.06, 2.2, q], ry: [0, 0.7] }; }); return g;
    },
    /* two sticks of rock for blades, and a lollipop standing on the hub */
    lollipop(m) {
      const g = new THREE.Group(), k = moverKit(), L = m.len, n = m.blades || 1, s = stripes(2, Math.max(3, Math.round(L * 9))), w = cream(), c = SWEET[Math.floor(Math.abs(m.x * 7 + m.z * 3)) % 6];
      for (let b = 0; b < n; b++) { k.turn(b * Math.PI / n); k.rod(s, 0.05, 0.05, L * 2 - 0.06, [0, 0.054, 0], 'z', 24); for (const e of [-1, 1]) { k.ball(sugar(SWEET[(b * 2 + (e > 0 ? 1 : 0)) % 6], 0.16), 0.05, [0, 0.054, e * (L - 0.05)], undefined, 20); k.ringed(w, 0.05, 0.008, [0, 0.054, e * (L - 0.09)]); } } k.turn(0);
      k.spin(sugar('#ff9ac0', 0.34), [[0.1, 0], [0.104, 0.06], [0.084, 0.13], [0.05, 0.16], [0, 0.166]]); for (let i = 0; i < 30; i++) { const a = i * 2.4, y = 0.03 + (i % 6) * 0.019, q = y < 0.07 ? 0.104 : 0.104 - (y - 0.06) * 0.32; k.ball(w, 0.004, [Math.sin(a) * q, y, Math.cos(a) * q], undefined, 6); } g.add(k.done());
      const t = moverKit(), d = sugar(c, 0.14); t.rod(w, 0.011, 0.011, 0.16, [0, 0, 0], 'y', 12); t.rod(d, 0.105, 0.105, 0.034, [0, 0.155, 0], 'z', 40); for (const z of [-1, 1]) t.wire(w, Array.from({ length: 34 }, (_, i) => { const a = i * 0.5, q = 0.006 + i * 0.0027; return [Math.cos(a) * q, 0.155 + Math.sin(a) * q, z * 0.018]; }), 0.0068, 110, 6); t.add(sugar('#4fb4e8', 0.4), new THREE.ConeGeometry(0.022, 0.04, 8), [-0.022, 0.035, 0], [0, 0, -Q90]); t.add(sugar('#4fb4e8', 0.4), new THREE.ConeGeometry(0.022, 0.04, 8), [0.022, 0.035, 0], [0, 0, Q90]); moverPart(g, t, [0, 0.23, 0]).userData.ch = { ry: [0, 1.2] }; return g;
    },
    /* a stack of ring doughnuts, waltzing */
    donut(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, d = mat('#dca058', { roughness: 0.75 }), q = rng32(4), S = SWEET.concat('#ffffff').map(c => sugar(c, 0.3));
      [[0.6, 0.39, 0.39, 0, 0, '#5e3420'], [0.47, 0.31, 1.06, 0.05, -0.04, '#ff8fb8']].forEach(([R, a, y, x, z, c], j) => { k.add(d, new THREE.TorusGeometry(R * r, a * r, 18, 48), [x * r, y * r, z * r], [Q90, 0, 0]); const ic = sugar(c, 0.2); k.skin(ic, 10, 72, (v, t) => { const e = -0.35 + v * (Math.PI + 0.7 + 0.16 * Math.sin(t * 7 + j) + 0.12 * Math.sin(t * 11)), w = R + Math.cos(Math.PI - e) * a * 1.05; return [(x + Math.sin(t) * w) * r, (y + Math.sin(e) * a * 1.05) * r, (z + Math.cos(t) * w) * r]; }); for (let i = 0; i < 44; i++) { const t = q() * 6.283, e = 0.45 + q() * 2.2, w = R + Math.cos(e) * a * 1.07; k.add(S[i % 7], new THREE.CapsuleGeometry(r * 0.022, r * 0.08, 2, 5), [(x + Math.sin(t) * w) * r, (y + Math.sin(e) * a * 1.07) * r, (z + Math.cos(t) * w) * r], [q() * 6, q() * 6, Q90]); } });
      const b = moverPart(g, k); b.userData.ch = { ry: [0, 1.5], rz: [0, 0, 0.03, 3.1, 0] }; const c = moverKit(); c.ball(sugar('#e0202e'), r * 0.2, [0, r * 1.44, 0], undefined, 16); b.add(c.done()); return g;
    },
    /* a candy cane, hinged on a gumdrop and swinging like a barrier */
    cane(m) {
      const k = moverKit(), L = m.len, w = stripes(Math.max(4, L * 12), 2), pts = [[0, 0.054, 0], [0, 0.054, (L - 0.14) * 0.5], [0, 0.054, L - 0.14]]; for (let i = 1; i <= 8; i++) { const a = i * 0.36; pts.push([0, 0.145 - Math.cos(a) * 0.091, L - 0.14 + Math.sin(a) * 0.091]); }
      k.tube(w, pts, 0.048, 60); const e = pts[pts.length - 1]; k.ball(sugar('#ffffff', 0.14), 0.048, e, undefined, 18); k.box(sugar('#5cc46a', 0.4), 0.1, 0.1, 0.03, 0.012, [0, 0.056, L * 0.4]); for (const s of [-1, 1]) { k.add(sugar('#5cc46a', 0.4), new THREE.TorusGeometry(0.03, 0.012, 8, 20), [s * 0.028, 0.124, L * 0.4], [0, 0.3 * s, s * 0.7], [1, 0.7, 1]); } k.ball(sugar('#e0202e', 0.2), 0.018, [0, 0.116, L * 0.4], undefined, 12);
      const p = sugar('#a77be0', 0.5); k.spin(p, [[0.086, 0], [0.09, 0.05], [0.074, 0.13], [0.046, 0.175], [0, 0.188]]); const q = rng32(3), c = cream(); for (let i = 0; i < 54; i++) { const y = 0.012 + q() * 0.15, a = q() * 6.28, z = y < 0.05 ? 0.09 : y < 0.13 ? 0.09 - (y - 0.05) * 0.2 : 0.074 - (y - 0.13) * 0.62; k.ball(c, 0.0035, [Math.sin(a) * z, y, Math.cos(a) * z], undefined, 5); } return k.done();
    },
    /* a bar of chocolate stood on edge, half out of its wrapper */
    press(m) {
      const k = moverKit(), L = m.len, c = choc(), d = choc('#6f3f26'), f = metalOf('#e9c46a', 0.28, { flatShading: true }), p = paintOf('#c2255c', 0.45), n = Math.max(2, Math.round(L * 2 / 0.088)), w = L * 2 / n;
      k.box(c, 0.066, 0.21, L * 2 - 0.004, 0.006, [0, 0.107, 0]); for (let i = 0; i < n; i++) for (const y of [0.056, 0.158]) for (const x of [-1, 1]) k.add(d, new THREE.CylinderGeometry(0.5, 0.64, 0.015, 4), [x * 0.0415, y, -L + (i + 0.5) * w], [Math.PI / 4, 0, -x * Q90], [0.12, 1, w * 1.2]);
      const z = L * 0.44; k.box(p, 0.099, 0.2, L * 0.86, 0.01, [0, 0.106, -L + L * 0.44]); k.box(cream(), 0.1, 0.05, L * 0.86, 0.004, [0, 0.106, -L + z]); k.box(sugar('#ffc83a'), 0.1005, 0.012, L * 0.86, 0.002, [0, 0.145, -L + z]); k.box(sugar('#ffc83a'), 0.1005, 0.012, L * 0.86, 0.002, [0, 0.067, -L + z]);
      const q = rng32(6); k.skin(f, 5, 32, (v, a) => { const s = 0.052 - v * 0.004 + (q() - 0.5) * 0.007 * v, x = Math.sin(a), y = Math.cos(a), e = Math.max(Math.abs(x), Math.abs(y)); return [x / e * s * 0.95, 0.107 + y / e * 0.104, -L + L * 0.86 + v * 0.07 + (v > 0.9 ? (q() - 0.5) * 0.03 : 0)]; }); return k.done();
    },
    /* a peppermint the size of a football, rolling */
    gumball(m) {
      const g = new THREE.Group(), k = moverKit(), R = m.r, C = ['#fff8ee', '#e8304a', '#fff8ee', '#39b98a'].map(c => sugar(c, 0.1)); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; k.skin(C[i % 4], 26, 6, (v, t) => { const e = v * Math.PI, q = t + Math.sin((v - 0.5) * 2.6) * 1.1; return [Math.cos(e) * R, Math.sin(e) * Math.cos(q) * R, Math.sin(e) * Math.sin(q) * R]; }, a, a + Math.PI / 8); }
      moverRoll(g, moverPart(g, k, [0, R, 0]), R); return g;
    },
    /* a raspberry jelly turned out of its mould, up and wobbling */
    jelly(m) {
      const g = new THREE.Group(), all = new THREE.Group(), r = m.r, k = moverKit(), j = jelly('#e8264f'), c = cream();
      const P = [[0, 2.02], [0.34, 2.0], [0.5, 1.86], [0.52, 1.5], [0.72, 1.36], [0.76, 0.86], [0.94, 0.7], [0.98, 0]]; k.skin(j, 28, 72, (v, a) => { const t = v * 7, i = Math.min(6, Math.floor(t)), u = t - i, R = P[i][0] + (P[i + 1][0] - P[i][0]) * u, y = P[i][1] + (P[i + 1][1] - P[i][1]) * u; return [Math.sin(a) * R * r * (0.95 + 0.05 * Math.cos(a * 12)), y * r, Math.cos(a) * R * r * (0.95 + 0.05 * Math.cos(a * 12))]; });
      for (let i = 0; i < 6; i++) k.ball(sugar('#a3123a'), r * 0.1, [Math.sin(i * 1.047) * r * 0.42, r * (0.6 + (i % 2) * 0.4), Math.cos(i * 1.047) * r * 0.42], undefined, 10); k.skin(c, 10, 40, (v, a) => { const w = (0.03 + v * 0.38) * (1 + 0.12 * Math.sin(a * 6 + v * 5)); return [Math.sin(a) * w * r, (2.36 - v * v * 0.36) * r, Math.cos(a) * w * r]; }); k.ball(sugar('#e0202e'), r * 0.15, [0, r * 2.44, 0], undefined, 14); const b = moverPart(all, k); b.userData.ch = { rx: [0, 0, 0.07, 7.1, 0], rz: [0, 0, 0.07, 6.3, 1] }; g.add(all); moverRise(g, all, r * 2.8);
      const q = moverKit(); q.spin(paintOf('#fdf7ff', 0.12), [[0, r * 0.03], [r * 0.98, r * 0.03], [r * 1.16, r * 0.1], [r * 1.18, r * 0.07], [r * 0.98, 0]]); q.ringed(sugar('#4fb4e8'), r * 1.1, r * 0.018, [0, r * 0.085, 0], [Q90, 0, 0]); g.add(q.done()); return g;
    },
    /* a gummy bear out for a walk: see-through, unhurried */
    gummy(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, j = jelly('#3fbf4a', 0.86), d = jelly('#2a9a38', 0.95), at = (q, R, p, s, w = 20) => q.ball(j, R * r, p.map(v => v * r), s, w);
      at(k, 0.66, [0, 0.92, 0], [1, 1.08, 0.92], 28); at(k, 0.46, [0, 1.72, 0.12], [1.08, 1, 1], 26); at(k, 0.2, [0, 1.62, 0.54], [1.2, 0.85, 0.9]); k.ball(d, r * 0.07, [0, r * 1.7, r * 0.72], [1.3, 0.9, 0.8], 10); for (const s of [-1, 1]) { at(k, 0.17, [s * 0.34, 2.1, 0.06], [1, 1, 0.7]); k.ball(d, r * 0.09, [s * r * 0.34, r * 2.1, r * 0.13], [1, 1, 0.7], 10); k.ball(paintOf('#0f3d18', 0.1), r * 0.055, [s * r * 0.18, r * 1.82, r * 0.52], undefined, 10); } k.ringed(d, r * 0.36, r * 0.03, [0, r * 0.92, r * 0.5], undefined, [1, 1.1, 0.4]);
      for (const s of [-1, 1]) { const a = moverKit(); at(a, 0.24, [0, -0.12, 0.14], [0.95, 0.95, 1.5]); const o = moverPart(g, a, [s * r * 0.56, r * 1.22, r * 0.2]); o.userData.ch = { rx: [0, 0, 0.4, 2.4 / r, s > 0 ? 0 : Math.PI] }; o.userData.by = 1; const l = moverKit(); at(l, 0.4, [0, -0.13, 0.08], [1, 0.98, 1.3]); const f = moverPart(g, l, [s * r * 0.5, r * 0.52, r * 0.08]); f.userData.ch = { rx: [0, 0, 0.45, 2.4 / r, s > 0 ? Math.PI : 0] }; f.userData.by = 1; } g.add(k.done()); g.userData.turn = true; return g;
    },
  });
}
