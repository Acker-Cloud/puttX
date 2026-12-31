/* world 8, space station: a starfield void, a ringed planet, floating rock chunks and beacons
   round the decks, green aliens (bumpers), tumbling asteroids, airlock doors with housings,
   a solar-panel satellite. Wrapped in a block so its helpers stay out of the other courses' way. */
{
  const PLANET_SVG = '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="16" fill="#b7a7e0"/><ellipse cx="32" cy="34" rx="28" ry="8" fill="none" stroke="#ffd66e" stroke-width="5" transform="rotate(-18 32 34)"/><circle cx="26" cy="27" r="3" fill="#8f7dc6"/></svg>';
  const ALIEN_COLORS = ['#74c465', '#6fc0df', '#f29ac0'];
  const alien = p => {
    const g = new THREE.Group(), col = ALIEN_COLORS[Math.abs(Math.round(p.x * 7 + p.z * 3)) % ALIEN_COLORS.length];
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(p.r, p.r * 0.5, 6, 16), mat(col, { roughness: 0.45 }));
    body.position.y = p.r * 1.25; body.castShadow = true;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(p.r * 0.42, 16, 12), mat('#fffdf7', { roughness: 0.3 }));
    eye.position.set(0, p.r * 1.7, -p.r * 0.72);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(p.r * 0.2, 10, 8), mat('#2a1f4a'));
    pupil.position.set(0, p.r * 1.7, -p.r * 1.08);
    const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, p.r * 0.9, 6), mat('#4a3826'));
    ant.position.y = p.r * 2.85;
    const bob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), mat('#ffd66e', { emissive: 0x806020 }));
    bob.position.y = p.r * 3.3; bob.name = 'bob';
    g.add(body, eye, pupil, ant, bob); g.name = 'alien'; return g;
  };
  /* a banded planet with a ring, standing in its own gravity well; the ring rides above the ball */
  const planetPost = p => {
    const g = new THREE.Group(), base = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r, 0.2, 40), mat('#6a5f9e', { roughness: 0.8 })); base.position.y = 0.1; base.castShadow = true;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(p.r, 32, 20), mat('#f2a65a', { roughness: 0.7 })); ball.position.y = 0.2 + p.r * 0.55; ball.castShadow = true;
    const belt = new THREE.Mesh(new THREE.TorusGeometry(p.r * 0.985, p.r * 0.1, 8, 40), mat('#d9785f', { roughness: 0.7 })); belt.rotation.x = Math.PI / 2; belt.position.y = ball.position.y;
    const band = new THREE.Mesh(new THREE.TorusGeometry(p.r * 1.45, p.r * 0.09, 6, 48), mat('#ffd66e', { roughness: 0.5 })); band.rotation.set(Math.PI / 2 - 0.35, 0.15, 0); band.position.y = ball.position.y + 0.05; band.scale.z = 0.4;
    g.add(base, ball, belt, band); return g;
  };
  /* scenery round the decks: rock chunks and beacons floating below deck height */
  const prop = r => {
    const g = new THREE.Group(), y = -0.35 - r() * 0.9; let size = 0.09;
    if (r() < 0.75) {
      const s = 0.08 + r() * 0.2, m = rockMesh(s, Math.floor(r() * 1e6), mat(r() < 0.5 ? '#8f86a8' : '#6a5f9e', { roughness: 1, flatShading: true }), 0.85);
      m.position.y = y; m.rotation.set(r() * 3, r() * 3, 0); g.add(m); size = s;
    } else {
      const buoy = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), mat('#d9dde3', { roughness: 0.5 }));
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd66e }));
      buoy.position.y = y; light.position.y = y + 0.11; light.name = 'beacon'; g.add(buoy, light);
    }
    g.userData.bob = r() * 6.28; g.userData.size = size; g.name = 'drift'; return g;
  };
  WORLD_LOOK[8] = {
    /* white ball against this felt and the push zones stays above 3:1 */
    felt: '#5e5394', wall: '#ef7d6d', ground: null, fog: false, sky: ['#0b0820', '#2a1f4a'], flag: '#ffd66e', icon: PLANET_SVG,
    skirt: '#3b3366', fast: '#26305f', sand: '#8f88ad', push: '#4f8fb8', tube: '#6fc0df',
    jingle: [392, 587, 784, 587, 1175],
    prop,
    post: p => p.look === 'alien' ? alien(p) : p.look === 'planet' ? planetPost(p) : defaultPost(p, lookOf(8)),
    decor(group, h) {
      const n = 900, pos = new Float32Array(n * 3), r = rng32(8), B = holeBounds(h);
      for (let i = 0; i < n; i++) {
        const u = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
        pos[i * 3] = B.cx + Math.cos(a) * s * 45; pos[i * 3 + 1] = u * 45; pos[i * 3 + 2] = B.cz + Math.sin(a) * s * 45;
      }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const stars = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xfff4e0, size: 0.16, sizeAttenuation: true }));
      stars.name = 'stars'; group.add(stars);
      /* a ringed planet low over the far end of the hole */
      const planet = new THREE.Group();
      const ball = new THREE.Mesh(new THREE.SphereGeometry(3.2, 32, 20), mat('#b7a7e0', { roughness: 0.9 }));
      const band = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.35, 6, 64), mat('#ffd66e', { roughness: 0.6 }));
      band.rotation.x = Math.PI / 2.3; planet.add(ball, band);
      planet.position.set(B.cx - 10, -2, B.z1 + 22); planet.name = 'planet'; group.add(planet);
      /* launch lights float off both ends of every ramp lip, so the jumps read from the tee */
      for (const rp of h.ramps) {
        const h0 = rp.h0 || 0, h1 = rp.h1 !== undefined ? rp.h1 : rp.h, up = h1 >= h0, top = Math.max(h0, h1);
        const ends = rp.axis === 'x' ? [[up ? rp.x1 : rp.x0, rp.z0 - 0.28], [up ? rp.x1 : rp.x0, rp.z1 + 0.28]] : [[rp.x0 - 0.28, up ? rp.z1 : rp.z0], [rp.x1 + 0.28, up ? rp.z1 : rp.z0]];
        for (const [x, z] of ends) {
          if (onFloor(h, x, z)) continue;
          const light = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), new THREE.MeshBasicMaterial({ color: 0xffd66e }));
          light.position.set(x, top + 0.12, z); light.name = 'lamp'; group.add(light);
        }
      }
      /* airlock housings: wherever a door slides into a wall or off the deck, a hull block swallows it,
         so no door ever pokes through a wall or hangs over space */
      for (const m of h.movers) {
        if (m.kind !== 'gate') continue;
        const a = (m.ang || 0) * Math.PI / 180, ux = Math.sin(a), uz = Math.cos(a);
        const ta = m.ax * ux + m.az * uz, tb = m.bx * ux + m.bz * uz, t0 = Math.min(ta, tb) - m.len, t1 = Math.max(ta, tb) + m.len;
        const ox = m.ax - ta * ux, oz = m.az - ta * uz, runs = [];
        let cur = null;
        for (let t = t0; t <= t1 + 1e-6; t += 0.01) {
          const x = ox + t * ux, z = oz + t * uz;
          const hidden = !onFloor(h, x, z) || h.segs.some(sg => { const c = closestOnSeg(sg[0], sg[1], sg[2], sg[3], x, z); return Math.hypot(x - c[0], z - c[1]) < WALL_HALF; });
          if (hidden) { if (!cur) runs.push(cur = [t, t]); else cur[1] = t; } else cur = null;
        }
        for (const [s0, s1] of runs) {
          if (s1 - s0 < 0.12) continue;
          const len = s1 - s0 + 0.02, mid = (s0 + s1) / 2, x = ox + mid * ux, z = oz + mid * uz;
          const y = Math.max(groundH(h, ox + s0 * ux, oz + s0 * uz), groundH(h, ox + s1 * ux, oz + s1 * uz));
          const hs = new THREE.Group(); hs.position.set(x, y, z); hs.rotation.y = a;
          const body = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.24, len), mat('#ef7d6d', { roughness: 0.55 })); body.position.y = 0.09; body.castShadow = true;
          const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.135, 0.04, len + 0.004), mat('#ffd66e', { roughness: 0.5 })); stripe.position.y = 0.196;
          hs.add(body, stripe); group.add(hs);
        }
      }
      /* scenery hygiene: rocks and beacons never touch, and none floats in the camera's way behind the tee */
      const aim = (h.aim0 !== undefined ? h.aim0 : Math.atan2(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]) * 180 / Math.PI) * Math.PI / 180;
      const dx = Math.sin(aim), dz = Math.cos(aim), kept = [];
      for (const o of group.children.filter(c => c.name === 'drift')) {
        const px = o.position.x - h.tee[0], pz = o.position.z - h.tee[1], back = -(px * dx + pz * dz), side = Math.abs(px * dz - pz * dx);
        const clash = kept.some(k => Math.hypot(k.position.x - o.position.x, k.position.z - o.position.z) < k.userData.size + o.userData.size + 0.15);
        if (clash || (back > -1.5 && back < 5.5 && side < 1.9 + Math.max(0, back) * 0.4)) group.remove(o); else kept.push(o);
      }
    },
    tick(group, dt, t) {
      if (reducedMotion()) return;
      for (const o of group.children) {
        if (o.name === 'stars') o.rotation.y = t * 0.004;
        else if (o.name === 'planet') o.rotation.y = t * 0.05;
        else if (o.name === 'lamp') o.rotation.y = t * 2;
        else if (o.name === 'drift') {
          o.position.y = Math.sin(t * 0.8 + o.userData.bob) * 0.06;
          const b = o.getObjectByName('beacon'); if (b) b.visible = Math.sin(t * 3 + o.userData.bob) > -0.4;
        }
      }
    },
  };
}

/* ---- what moves out in space (see MOVER_LOOKS in game.js) ---- */
{
  const hull = (c = '#e6eaf0') => paintOf(c, 0.36), grey = () => satinOf('#8a93a2'), dark = () => paintOf('#1c202a', 0.4), foil = () => metalOf('#f0b848', 0.36, { flatShading: true, metalness: 0.55 }), cell = () => paintOf('#1d3f94', 0.12), amber = () => paintOf('#ffc21f', 0.4), glow = (c = '#4fd8ff', k = 1.3) => litOf(c, k), visor = () => new THREE.MeshPhysicalMaterial({ color: '#bfe6ff', roughness: 0.04, transparent: true, opacity: 0.32, clearcoat: 1 });
  Object.assign(MOVER_LOOKS, {
    /* a blast door: armoured panels, hazard stripes along the foot, portholes with the lights on */
    airlock(m) {
      const k = moverKit(), L = m.len, h = hull('#cfd6e0'), d = dark(), a = amber(), i = grey(), b = glow(), n = Math.max(2, Math.round(L * 2 / 0.2)), w = L * 2 / n;
      k.box(h, 0.082, 0.24, L * 2 - 0.004, 0.012, [0, 0.122, 0]); k.box(i, 0.1, 0.022, L * 2 - 0.002, 0.005, [0, 0.245, 0]); k.box(d, 0.096, 0.076, L * 2 - 0.002, 0.004, [0, 0.042, 0]);
      const q = Math.round(L * 2 / 0.066), s = (L * 2 - 0.03) / q; for (const x of [-1, 1]) for (let e = 0; e < q; e++) { const z = -L + 0.004 + e * s; k.flank(a, [[z, 0.008], [z + s * 0.5, 0.008], [z + s * 0.5 + 0.022, 0.076], [z + 0.022, 0.076]], x * 0.0485 - 0.0015, x * 0.0485 + 0.0015, 0.0005); }
      for (let e = 0; e < n; e++) { const z = -L + (e + 0.5) * w; for (const x of [-1, 1]) { k.rod(i, 0.042, 0.042, 0.012, [x * 0.042, 0.165, z], 'x', 26); k.rod(b, 0.028, 0.028, 0.014, [x * 0.043, 0.165, z], 'x', 22); for (let t = 0; t < 6; t++) k.ball(d, 0.0036, [x * 0.049, 0.165 + Math.cos(t * 1.047) * 0.035, z + Math.sin(t * 1.047) * 0.035], undefined, 6); if (e) k.box(d, 0.004, 0.15, 0.006, 0.001, [x * 0.041, 0.16, z - w / 2]); } k.ball(glow('#ff4a3a', 1.5), 0.011, [0, 0.262, z], [1, 0.9, 1], 10); } return k.done();
    },
    /* a security fence that moves: emitter posts with live beams between */
    laser(m) {
      const k = moverKit(), L = m.len, h = hull('#3a4152'), i = grey(), r = litOf('#ff2a3f', 1.5), n = Math.max(1, Math.round(L * 2 / 0.32)), w = (L * 2 - 0.05) / n;
      k.box(h, 0.096, 0.024, L * 2 - 0.002, 0.006, [0, 0.013, 0]); for (let e = 0; e <= n; e++) { const z = -L + 0.025 + e * w; k.box(h, 0.084, 0.2, 0.044, 0.01, [0, 0.11, z]); k.box(i, 0.098, 0.02, 0.048, 0.004, [0, 0.2, z]); for (const y of [0.05, 0.095, 0.14]) { k.rod(i, 0.016, 0.016, 0.05, [0, y, z], 'z', 14); for (const x of [-1, 1]) k.box(r, 0.004, 0.012, 0.02, 0.001, [x * 0.042, y, z]); } k.ball(glow('#ff2a3f', 1.8), 0.013, [0, 0.216, z], undefined, 10); }
      for (const y of [0.05, 0.095, 0.14]) for (const x of [-0.028, 0.028]) k.rod(r, 0.0055, 0.0055, L * 2 - 0.05, [x, y, 0], 'z', 7); k.box(new THREE.MeshPhysicalMaterial({ color: '#ff2a3f', transparent: true, opacity: 0.2, roughness: 0.4, emissive: new THREE.Color('#ff2a3f'), emissiveIntensity: 0.6 }), 0.05, 0.12, L * 2 - 0.06, 0.004, [0, 0.092, 0]); return k.done();
    },
    /* a satellite in a flat spin: foil-wrapped bus, solar wings folded like tents, a dish on top */
    satellite(m) {
      const k = moverKit(), L = m.len, n = m.blades || 1, c = cell(), g = foil(), i = grey(), w = hull(), tilt = 0.36, line = metalOf('#c9d2e0', 0.3);
      for (let b = 0; b < n; b++) { k.turn(b * Math.PI / n); k.box(i, 0.022, 0.022, L * 2 - 0.01, 0.004, [0, 0.148, 0]); for (const e of [-1, 1]) { const l = L - 0.12, z = e * (L + 0.1) / 2, q = Math.max(3, Math.round(l / 0.07)); for (const x of [-1, 1]) { k.add(c, new THREE.BoxGeometry(0.008, 0.142, l), [x * 0.026, 0.078, z], [0, 0, x * tilt * 0.98]); for (let t = 0; t <= q; t++) k.add(line, new THREE.BoxGeometry(0.0095, 0.142, 0.004), [x * 0.0264, 0.078, z - l / 2 + t * l / q], [0, 0, x * tilt * 0.98]); for (const y of [0.012, 0.055, 0.1, 0.143]) k.add(line, new THREE.BoxGeometry(0.0095, 0.004, l), [x * (0.0505 - (y - 0.012) * 0.372), y, z], [0, 0, x * tilt]); } k.add(g, new THREE.CylinderGeometry(0.0, 0.066, 0.142, 4), [0, 0.078, e * (L - 0.007)], [0, Math.PI / 4, 0], [1.05, 1, 0.12]); } }
      k.turn(0); k.rod(g, 0.088, 0.088, 0.21, [0, 0.112, 0], 'y', 8); k.rod(w, 0.094, 0.094, 0.02, [0, 0.215, 0], 'y', 8); k.rod(i, 0.092, 0.092, 0.014, [0, 0.012, 0], 'y', 8); for (let t = 0; t < 4; t++) { k.turn(t * Q90 + Math.PI / 4); k.box(dark(), 0.036, 0.05, 0.01, 0.004, [0, 0.12, 0.08]); k.ball(glow('#4fd8ff', 1.2), 0.009, [0, 0.12, 0.087], undefined, 10); } k.turn(0.5);
      k.spin(w, [[0.004, 0.25], [0.05, 0.262], [0.088, 0.292], [0.11, 0.335], [0.106, 0.337], [0.084, 0.298], [0.048, 0.27], [0, 0.26]], [0, -0.006, 0], [0.18, 0, 0]); k.rod(i, 0.012, 0.009, 0.05, [0, 0.235, 0], 'y', 12); for (let t = 0; t < 3; t++) k.strut(i, [Math.sin(t * 2.094) * 0.082, 0.3 - Math.cos(t * 2.094) * 0.014, Math.cos(t * 2.094) * 0.082], [0, 0.362, 0.062], 0.0028, 0.0028, 5); k.ball(glow('#ff5a4a', 1.6), 0.013, [0, 0.366, 0.063], undefined, 10); return k.done();
    },
    /* a loading arm on a turntable: hydraulics, a wrist, a claw */
    robotarm(m) {
      const k = moverKit(), L = m.len, a = amber(), d = dark(), i = metalOf('#c4ccd8', 0.24), h = hull(), e = L * 0.5;
      k.rod(d, 0.076, 0.07, 0.03, [0, 0.015, 0], 'y', 32); k.rod(a, 0.058, 0.05, 0.2, [0, 0.125, 0], 'y', 30); k.rod(d, 0.053, 0.053, 0.014, [0, 0.2, 0], 'y', 28); k.ball(h, 0.05, [0, 0.245, 0], [1, 0.8, 1], 22); k.rod(d, 0.02, 0.02, 0.03, [0, 0.25, 0.042], 'z', 18); k.rod(glow('#ff5a3a', 1.6), 0.014, 0.014, 0.034, [0, 0.25, 0.043], 'z', 16);
      k.flank(a, [[0.0, 0.025], [0.0, 0.125], [e, 0.105], [e, 0.03]], -0.045, 0.045, 0.008); for (const x of [-1, 1]) k.flank(d, [[0.08, 0.05], [0.08, 0.098], [e - 0.05, 0.088], [e - 0.05, 0.052]], x * 0.0465 - 0.001, x * 0.0465 + 0.001, 0.0005, 0.008); k.rod(d, 0.05, 0.05, 0.096, [0, 0.066, e], 'x', 28); k.rod(i, 0.03, 0.03, 0.1, [0, 0.066, e], 'x', 22); k.box(a, 0.076, 0.068, L - e - 0.13, 0.012, [0, 0.064, (L + e - 0.09) / 2 - 0.01]); k.rod(d, 0.045, 0.045, 0.034, [0, 0.064, L - 0.115], 'z', 26);
      for (const x of [-1, 1]) k.flank(i, [[L - 0.1, 0.03], [L - 0.1, 0.1], [L - 0.06, 0.112], [L - 0.004, 0.076], [L - 0.004, 0.026], [L - 0.05, 0.02]], x * 0.034 - 0.0125, x * 0.034 + 0.0125, 0.004); k.box(d, 0.018, 0.04, 0.05, 0.004, [0, 0.062, L - 0.032]);
      k.limb(i, [0, 0.15, 0.05], [0, 0.128, e * 0.55], 0.011); k.limb(d, [0, 0.128, e * 0.5], [0, 0.112, e - 0.02], 0.017); k.wire(d, [[0.03, 0.19, 0.03], [0.036, 0.2, e * 0.4], [0.034, 0.13, e * 0.9], [0.03, 0.125, e * 1.3], [0.02, 0.1, L - 0.13]], 0.0055, 26, 6); return k.done();
    },
    /* a flying saucer skimming the deck: chrome, running lights, the pilot under glass */
    ufo(m) {
      const g = new THREE.Group(), r = m.r, k = moverKit(), c = metalOf('#cdd6e4', 0.2), d = paintOf('#5b3fa6', 0.3), gr = paintOf('#6fd05a', 0.4);
      k.spin(c, [[0, r * 0.2], [r * 0.5, r * 0.2], [r * 0.86, r * 0.32], [r * 0.99, r * 0.44], [r, r * 0.5], [r * 0.97, r * 0.56], [r * 0.7, r * 0.74], [r * 0.52, r * 0.82], [r * 0.5, r * 0.78]], undefined, undefined, undefined, 56); k.ringed(d, r * 0.55, r * 0.05, [0, r * 0.82, 0], [Q90, 0, 0]); k.spin(glow('#7affea', 1.5), [[r * 0.44, r * 0.19], [r * 0.4, r * 0.1], [0, r * 0.08]]); k.rod(d, r * 0.5, r * 0.5, r * 0.02, [0, r * 0.8, 0], 'y', 30);
      k.ball(gr, r * 0.24, [0, r * 1.1, 0], [1, 1.12, 0.95]); k.limb(gr, [0, r * 0.8, 0], [0, r * 0.95, 0], r * 0.11); for (const s of [-1, 1]) { k.add(paintOf('#0f0d16', 0.05), new THREE.SphereGeometry(1, 14, 10), [s * r * 0.105, r * 1.13, r * 0.185], [0, s * 0.4, s * 0.35], [r * 0.085, r * 0.12, r * 0.05]); k.strut(gr, [s * r * 0.08, r * 1.33, 0], [s * r * 0.15, r * 1.46, 0], r * 0.02); k.ball(glow('#ffd24a', 1.4), r * 0.04, [s * r * 0.15, r * 1.47, 0], undefined, 8); }
      const ring = moverKit(); ['#ff5a6a', '#ffd24a', '#5af0a0'].forEach((q, j) => { for (let t = j; t < 12; t += 3) ring.ball(glow(q, 1.6), r * 0.066, [Math.sin(t * 0.5236) * r * 0.84, r * 0.665, Math.cos(t * 0.5236) * r * 0.84], [1, 0.7, 1], 12); });
      const b = moverPart(g, k); b.userData.ch = { py: [r * 0.05, 0, r * 0.05, 2.6, 0], rx: [0.07, 0, 0.05, 1.9, 0], rz: [0, 0, 0.06, 2.3, 1] }; moverPart(b, ring).userData.ch = { ry: [0, 1.7] }; const gl = moverKit(); gl.add(visor(), new THREE.SphereGeometry(r * 0.52, 30, 14, 0, Math.PI * 2, 0, Q90), [0, r * 0.82, 0], undefined, [1, 1.35, 1]); b.add(gl.done()); return g;
    },
    /* an asteroid tumbling along the deck: cratered, with crystal in the craters */
    asteroid(m) {
      const g = new THREE.Group(), R = m.r, k = moverKit(), q = rng32(12), f = rockRadius(31, { cuts: 7, deep: 0.9, grain: 0.05 }), C = []; for (let i = 0; i < 13; i++) { const y = 1 - 2 * (i + 0.5) / 13, a = i * 2.39996, s = Math.sqrt(1 - y * y); C.push([Math.cos(a) * s, y, Math.sin(a) * s, 0.2 + q() * 0.26]); }
      const at = (x, y, z) => { let v = 1; for (const [a, b, c, w] of C) { const d = Math.sqrt((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2) / w; if (d < 1) v -= 0.17 * w * 3 * (1 - d * d); else if (d < 1.3) v += 0.035 * (1 - Math.abs(d - 1.12) / 0.18 > 0 ? 1 - Math.abs(d - 1.12) / 0.18 : 0); } return v; };
      k.lump(mat('#978da6', { roughness: 1 }), 30, (x, y, z) => R * Math.min(1.02, f(x, y, z) * at(x, y, z)), [0, 0, 0]); const v = glow('#a97aff', 1.1); C.forEach(([x, y, z, w], i) => { if (i % 3) return; const e = R * f(x, y, z) * at(x, y, z), u = new THREE.Vector3(x, y, z), o = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), u)); for (let j = 0; j < 4; j++) k.add(v, new THREE.OctahedronGeometry(R * w * 0.2, 0), [x * e + (q() - 0.5) * R * w * 0.6, y * e + (q() - 0.5) * R * w * 0.6, z * e + (q() - 0.5) * R * w * 0.6], [o.x, o.y, o.z], [0.6, 1.5, 0.6]); });
      moverRoll(g, moverPart(g, k, [0, R, 0]), R); return g;
    },
    /* something green in the hatch: up for a look, down again */
    martian(m) {
      const g = new THREE.Group(), all = new THREE.Group(), r = m.r, k = moverKit(), gr = paintOf('#6fd05a', 0.42), d = paintOf('#4aa83e', 0.45), s = hull(), i = grey();
      k.spin(s, [[0, 0], [r * 0.98, 0], [r * 0.99, r * 0.5], [r * 0.9, r * 0.72], [r * 0.62, r * 0.86], [0, r * 0.86]]); k.ringed(paintOf('#ff7a3a', 0.4), r * 0.93, r * 0.07, [0, r * 0.62, 0], [Q90, 0, 0]); k.ringed(i, r * 0.6, r * 0.09, [0, r * 0.88, 0], [Q90, 0, 0]); k.box(dark(), r * 0.5, r * 0.3, r * 0.06, 0.003, [0, r * 0.3, r * 0.97]); for (let q = 0; q < 3; q++) k.ball(glow(['#ff5a4a', '#ffd24a', '#5af0a0'][q], 1.4), r * 0.055, [(q - 1) * r * 0.15, r * 0.3, r * 1.0], undefined, 8);
      const h = moverKit(); h.lump(gr, 16, (x, y, z) => r * (0.74 + 0.12 * Math.max(0, y)), [0, r * 0.5, 0], undefined, [1.08, 0.92, 0.94]); for (const t of [-1, 1]) { h.add(paintOf('#0f0d16', 0.04), new THREE.SphereGeometry(1, 20, 14), [t * r * 0.33, r * 0.54, r * 0.6], [0, t * 0.42, t * 0.42], [r * 0.23, r * 0.34, r * 0.14]); h.ball(mat('#ffffff', { roughness: 0.2 }), r * 0.05, [t * r * 0.33 + r * 0.05, r * 0.68, r * 0.72], undefined, 8); h.wire(d, [[t * r * 0.3, r * 1.14, 0], [t * r * 0.42, r * 1.5, 0], [t * r * 0.62, r * 1.7, r * 0.08]], r * 0.045, 12, 7); h.ball(glow('#ffd24a', 1.4), r * 0.11, [t * r * 0.63, r * 1.73, r * 0.08], undefined, 12); h.ball(d, r * 0.13, [t * r * 0.82, r * 0.42, 0], [0.5, 1, 1], 10); } h.add(dark(), new THREE.TorusGeometry(r * 0.13, r * 0.022, 6, 14, Math.PI), [0, r * 0.25, r * 0.69], [0.2, 0, Math.PI]);
      all.add(k.done()); const hd = moverPart(all, h, [0, r * 0.86, 0]); hd.userData.ch = { ry: [0, 0, 0.55, 2.1, 0], rz: [0, 0, 0.06, 3.7, 1] }; g.add(all); moverRise(g, all, r * 2.9);
      const b = moverKit(); b.ringed(i, r * 1.06, r * 0.07, [0, r * 0.02, 0], [Q90, 0, 0]); b.add(dark(), new THREE.CircleGeometry(r * 1.05, 32), [0, 0.003, 0], [-Q90, 0, 0]); for (let q = 0; q < 8; q++) b.ball(q % 2 ? amber() : dark(), r * 0.06, [Math.sin(q * 0.785) * r * 1.07, r * 0.07, Math.cos(q * 0.785) * r * 1.07], undefined, 8); g.add(b.done()); return g;
    },
    /* a six-wheeled rover: stops to look at something, then trundles on */
    rover(m) {
      const g = new THREE.Group(), k = moverKit(), r = m.r, h = hull(), i = grey(), f = foil(), c = cell(), d = dark(), tyre = mat('#3a3f4a', { roughness: 0.8 }), rim = metalOf('#c9d2de', 0.3);
      for (const z of [-0.62, 0, 0.62]) moverAxle(g, r * 0.27, r * (z ? 0.62 : 0.76), z * r, r * 0.24, tyre, rim); k.box(f, r * 1.0, r * 0.36, r * 1.44, r * 0.06, [0, r * 0.58, 0]); k.box(h, r * 1.2, r * 0.07, r * 1.6, r * 0.03, [0, r * 0.79, -r * 0.05]); k.box(c, r * 1.04, r * 0.02, r * 1.0, r * 0.01, [0, r * 0.835, -r * 0.27]); for (let q = -2; q <= 2; q++) k.box(rim, r * 0.02, r * 0.025, r * 1.0, 0.0005, [q * r * 0.2, r * 0.836, -r * 0.27]); for (let q = 0; q < 5; q++) k.box(rim, r * 1.04, r * 0.025, r * 0.02, 0.0005, [0, r * 0.836, r * (-0.73 + q * 0.23)]);
      for (const s of [-1, 1]) { k.limb(i, [s * r * 0.54, r * 0.56, r * 0.1], [s * r * 0.58, r * 0.3, r * 0.6], r * 0.05); k.limb(i, [s * r * 0.54, r * 0.56, r * 0.1], [s * r * 0.58, r * 0.3, -r * 0.6], r * 0.05); } k.limb(i, [r * 0.34, r * 0.6, r * 0.7], [r * 0.32, r * 0.42, r * 0.92], r * 0.05); k.box(d, r * 0.14, r * 0.14, r * 0.1, r * 0.02, [r * 0.32, r * 0.38, r * 0.94]); k.strut(i, [-r * 0.44, r * 0.8, -r * 0.7], [-r * 0.5, r * 1.8, -r * 0.8], r * 0.018); k.ball(glow('#ff5a4a', 1.6), r * 0.05, [-r * 0.5, r * 1.82, -r * 0.8], undefined, 8);
      const e = moverKit(); e.rod(i, r * 0.055, r * 0.045, r * 0.62, [0, r * 0.3, 0], 'y', 12); e.box(h, r * 0.66, r * 0.28, r * 0.24, r * 0.05, [0, r * 0.72, 0]); for (const s of [-1, 1]) { e.rod(d, r * 0.11, r * 0.11, r * 0.09, [s * r * 0.18, r * 0.72, r * 0.13], 'z', 18); e.rod(glow('#4fd8ff', 1.2), r * 0.07, r * 0.07, r * 0.1, [s * r * 0.18, r * 0.72, r * 0.135], 'z', 16); } moverPart(g, e, [-r * 0.05, r * 0.82, r * 0.5]).userData.ch = { ry: [0, 0, 0.6, 1.3, 0] }; g.add(k.done()); g.userData.turn = true; return g;
    },
  });
}
