/* render-check (browser): a hole renders as a lit 3D scene (floor with interior vertices, one
   wall box per segment, a cup, tube mouths, floor skirts), the frame is not blank, the ball mesh
   sits on the physics ball (and hides in a tube), walls stand as tall as the physics says, the
   aim camera keeps the ball in frame from every tee and never sits inside a hill, the overview
   frames the whole hole, movers follow hole time, and rebuilding holes leaks no GPU memory.
   Every course's look renders its first hole without errors, with the ball readable on its felt. */
'use strict';
const { check, done, open } = require('./lib.cjs');

(async () => {
  const { browser, page, errors } = await open();
  await page.evaluate(() => {
    registerWorld(97, { holes: [
      { par: 3, tee: [0, 0.5], cup: [1.6, 5.5], shape: rect(-0.8, 0, 2.4, 6), inner: [[[0.8, 0], [0.8, 4]]], tubes: [{ a: [0, 3.4], b: [1.6, 3.4], dir: 0 }],
        tiers: [{ poly: rect(0.8, 4.5, 2.4, 6), h: 0.2 }], ramps: [{ x0: 0.8, z0: 4, x1: 2.4, z1: 4.5, axis: 'z', h0: 0, h1: 0.2 }],
        movers: [{ kind: 'spin', x: -0.0, z: 1.8, len: 0.5, w: 1.2, phase: 0, blades: 2 }, { kind: 'gate', ax: 1.6, az: 2.2, bx: 1.6, bz: 2.2, len: 0.3, ang: 90, period: 3 }] },
    ] });
    loopPaused = true; startHole('97-1'); renderFrame(0);
  });

  const g = await page.evaluate(() => {
    const floor = holeGroup.getObjectByName('floor'), walls = holeGroup.getObjectByName('walls'), tubes = holeGroup.getObjectByName('tubes');
    return { tris: floor.geometry.index.count / 3, walls: walls.children.filter(c => c.geometry.type === 'BoxGeometry').length,
      segs: play.hole.segs.length, cup: !!holeGroup.getObjectByName('cup'), tubes: tubes.children.length, skirt: !!holeGroup.getObjectByName('skirt'),
      shadows: renderer.shadowMap.enabled, lights: scene.children.filter(c => c.isDirectionalLight && c.castShadow).length, pr: renderer.getPixelRatio() };
  });
  check('floor mesh is a real grid (> 1000 triangles)', g.tris > 1000, JSON.stringify(g));
  check('one wall box per wall segment, a cup, both tube ends, floor skirts', g.walls === g.segs && g.cup && g.tubes === 2 && g.skirt, JSON.stringify(g));
  check('soft shadows from exactly one sun; pixel ratio <= 2', g.shadows && g.lights === 1 && g.pr <= 2, JSON.stringify(g));

  const walls = await page.evaluate(() => {
    const ws = holeGroup.getObjectByName('walls').children.filter(c => c.geometry.type === 'BoxGeometry');
    return ws.map((w, i) => { w.geometry.computeBoundingBox(); return Math.abs(w.position.y + w.geometry.boundingBox.max.y - play.hole.segTop[i][0]); });
  });
  check('every wall stands exactly as tall as the physics says', walls.every(d => d < 1e-6), JSON.stringify(walls.slice(0, 4)));

  const px = await page.evaluate(() => {
    const rt = new THREE.WebGLRenderTarget(120, 70), buf = new Uint8Array(120 * 70 * 4);
    renderer.setRenderTarget(rt); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, 120, 70, buf); renderer.setRenderTarget(null);
    const set = new Set(); for (let i = 0; i < buf.length; i += 16) set.add((buf[i] >> 3) + ',' + (buf[i + 1] >> 3) + ',' + (buf[i + 2] >> 3));
    rt.dispose(); return set.size;
  });
  check('the frame is not blank (> 30 distinct colours)', px > 30, 'colours: ' + px);

  const b = await page.evaluate(() => ({ m: ballMesh.position.toArray(), x: play.ball.x, y: play.ball.y + BALL_R, z: play.ball.z, r: ballMesh.geometry.parameters.radius }));
  check('ball mesh sits on the physics ball, at the new size', Math.abs(b.m[0] - b.x) < 1e-6 && Math.abs(b.m[1] - b.y) < 1e-6 && Math.abs(b.m[2] - b.z) < 1e-6 && b.r === 0.0255, JSON.stringify(b));
  const hid = await page.evaluate(() => { play.ball = newBall(play.hole, 0, 3); play.ball.tube = { def: play.hole.tubes[0], t: 0.3, v: 1 }; renderFrame(0.016); const v = ballMesh.visible; play.ball = newBall(play.hole, ...play.hole.tee); renderFrame(0.016); return [v, ballMesh.visible]; });
  check('the ball hides inside a tube', hid[0] === false && hid[1] === true, JSON.stringify(hid));

  /* the model is merged by material, so its blades are looked for where they are drawn: at every bar end the physics has */
  const rot = await page.evaluate(() => {
    updateMovers(0); const g = moverMeshes[0], a = g.rotation.y; updateMovers(1); g.updateMatrixWorld(true);
    const { bars } = moverState(g.userData.mover, 1), v = new THREE.Vector3(), miss = bars.flatMap(([ax, az, bx, bz]) => [[ax, az], [bx, bz]]).map(([x, z]) => {
      let near = Infinity; g.traverse(o => { const P = o.isMesh && o.geometry.attributes.position; for (let i = 0; P && i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); near = Math.min(near, Math.hypot(v.x - x, v.z - z)); } });
      return +near.toFixed(3);
    });
    return { turned: g.rotation.y - a, blades: bars.length, miss };
  });
  check('a windmill turns with hole time and has two blades, drawn out to where the ball meets them', Math.abs(rot.turned) > 0.5 && rot.blades === 2 && rot.miss.every(d => d < 0.06), JSON.stringify(rot));

  /* a gate in a deck's doorway stands on the floor below the deck: its mesh has to reach over the deck, or nobody on the deck sees it */
  const doors = await page.evaluate(() => {
    const out = [], box = new THREE.Box3();
    for (const w of allCourses()) for (const h of WORLDS[w].holes) {
      const i = h.movers.findIndex(m => m.rise > 0);
      if (i < 0 || out.length >= 12) continue;
      startHole(h.key); updateMovers(0); moverMeshes[i].updateMatrixWorld(true); box.setFromObject(moverMeshes[i]);
      const m = h.movers[i], floor = moverFoot(h, m, moverState(m, 0));
      out.push({ key: h.key, over: +(box.max.y - (floor + m.rise)).toFixed(3), foot: +(box.min.y - floor).toFixed(3) });
    }
    return out;
  });
  check('a gate in a deck doorway stands up over the deck, on a footing down to its own floor', doors.length > 0 && doors.every(d => d.over >= 0.12 && d.foot < 0.02), JSON.stringify(doors.filter(d => !(d.over >= 0.12 && d.foot < 0.02)).slice(0, 4)) + ' of ' + doors.length);
  /* no torn meshes: a rock dented corner by corner comes apart at every edge, because each face of a polyhedron
     carries its own copy of its corners. Corners that start at one spot have to end at one spot: checked against the
     shape the geometry was made as, and, where parts are merged and that is gone, by looking for faces that join
     nothing although every corner has others a hair away. The first line proves the test on a torn rock and a whole one */
  const torn = await page.evaluate(() => {
    const at = (P, i) => [P.getX(i), P.getY(i), P.getZ(i)], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), key = p => p.map(v => Math.round(v * 1e5)).join();
    const made = g => {
      if (!/^(Icosa|Dodeca|Octa|Tetra)hedronGeometry$/.test(g.type)) return 0;
      const b = new THREE[g.type](g.parameters.radius, g.parameters.detail), P = g.attributes.position, Q = b.attributes.position, seen = new Map(); let n = 0;
      if (P.count === Q.count) for (let i = 0; i < P.count; i++) { const k = key(at(Q, i)), p = at(P, i); if (!seen.has(k)) seen.set(k, p); else if (far(seen.get(k), p) > 1e-4) n++; }
      b.dispose(); return n;
    };
    const loose = g => {
      const P = g.attributes.position, I = g.index, n = I ? I.count : P.count, C = Array.from({ length: n }, (_, i) => at(P, I ? I.getX(i) : i)), count = new Map(), cell = new Map(); let bad = 0;
      for (const p of C) { const k = key(p); count.set(k, (count.get(k) || 0) + 1); }
      const free = []; for (let t = 0; t + 2 < n; t += 3) if ([0, 1, 2].every(j => count.get(key(C[t + j])) === 1)) free.push(t);
      if (free.length < 8) return 0;
      const S = 0.03, ck = (x, y, z) => x + ',' + y + ',' + z;
      for (const t of free) for (let j = 0; j < 3; j++) { const p = C[t + j], k = ck(...p.map(v => Math.floor(v / S))); if (!cell.has(k)) cell.set(k, []); cell.get(k).push([t, p]); }
      for (const t of free) {
        const T = [C[t], C[t + 1], C[t + 2]], e = Math.min(far(T[0], T[1]), far(T[1], T[2]), far(T[2], T[0]), S / 0.35) * 0.35;
        if (T.every(p => { const c = p.map(v => Math.floor(v / S)); let q = 0; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const [u, o] of cell.get(ck(c[0] + x, c[1] + y, c[2] + z)) || []) if (u !== t && far(p, o) < e) q++; return q >= 2; })) bad++;
      }
      return bad >= 8 ? bad : 0;
    };
    const rock = whole => { const g = new THREE.IcosahedronGeometry(0.18, 1), P = g.attributes.position, seen = new Map(); let s = 7; for (let i = 0; i < P.count; i++) { const k = key(at(P, i)); s = s * 16807 % 2147483647; if (!whole || !seen.has(k)) seen.set(k, 0.88 + 0.2 * s / 2147483647); const f = seen.get(k); P.setXYZ(i, P.getX(i) * f, P.getY(i) * f, P.getZ(i) * f); } const r = [made(g), loose(g)]; g.dispose(); return r; };
    const out = { proof: [rock(false), rock(true)], bad: {}, meshes: 0 };
    for (const w of allCourses().concat([97])) for (const h of WORLDS[w].holes) {
      startHole(h.key);
      holeGroup.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position) return; out.meshes++; const n = made(o.geometry) || (o.name === 'floor' ? 0 : loose(o.geometry)); if (n) { let m = o; while (m && !m.userData.mover) m = m.parent; const k = m ? 'mover ' + m.userData.mover.look : 'scenery'; (out.bad[k] = out.bad[k] || []).push(h.key); } });
    }
    return out;
  });
  check('the torn mesh test tells a torn rock from a whole one', torn.proof[0].every(n => n > 20) && torn.proof[1].every(n => n === 0), JSON.stringify(torn.proof));
  check('no mesh on any hole is torn: corners that start together stay together', Object.keys(torn.bad).length === 0 && torn.meshes > 5000, JSON.stringify(Object.entries(torn.bad).map(([k, v]) => k + ' x' + v.length + ' ' + [...new Set(v)].slice(0, 4).join())));

  /* every tee of every course: the ball in frame, in front of the camera, camera clear of the ground; overview frames the hole */
  const framing = await page.evaluate(() => {
    const bad = [];
    for (const w of allCourses().concat([97])) for (const h of WORLDS[w].holes) {
      startHole(h.key); snapCamera(); camera.updateMatrixWorld();
      const ball = new THREE.Vector3(h.tee[0], groundH(h, ...h.tee) + BALL_R, h.tee[1]).project(camera);
      const camGround = groundH(h, camera.position.x, camera.position.z);
      if (!(Math.abs(ball.x) < 0.9 && Math.abs(ball.y) < 0.9 && ball.z < 1) || camera.position.y < camGround + 0.3) bad.push(h.key + ' ball ' + [ball.x, ball.y].map(v => v.toFixed(2)));
      setOverview(true); snapCamera(); camera.updateMatrixWorld();
      for (const p of [h.tee, h.cup]) { const v = new THREE.Vector3(p[0], groundH(h, ...p), p[1]).project(camera); if (!(Math.abs(v.x) < 1 && Math.abs(v.y) < 1)) bad.push(h.key + ' overview'); }
      setOverview(false);
    }
    return bad;
  });
  check('every tee: ball in frame, camera above ground; overview frames tee and cup', framing.length === 0, framing.slice(0, 6).join(' | '));

  /* wherever a putt stops and whichever way it is aimed, the ball can be seen: a ray from the camera to it meets no turf, wall
     or post. (Sampled: stairs, sunk greens, low and tall walls, tight corners.) */
  const hidden = await page.evaluate(() => {
    const ray = new THREE.Raycaster(), rnd = rng32(7), bad = []; let n = 0, out = 0;
    const solid = o => { if (o.material.transparent || o.material.depthWrite === false) return false; for (; o; o = o.parent) if (o === flagGroup || !o.visible || o.userData.mover) return false; return true; };
    for (const k of ['7-5', '1-4', '1-8', '1-10', '1-15', '3-2', '4-9', '7-9', '16-18', '20-7', '27-6', '29-11']) {
      startHole(k); play.intro = null; holeGroup.updateMatrixWorld(true); const h = play.hole, spots = [h.tee];
      for (let i = 0; i < 40 && spots.length < 8; i++) { const r = simulatePutt(h, spots[Math.floor(rnd() * spots.length)], rnd() * 360, 0.15 + rnd() * 0.6); if (r.end === 'stop') spots.push([r.x, r.z]); }
      for (const [x, z] of spots) for (let a = 0; a < 360; a += 45) {
        play.ball = newBall(h, x, z); play.phase = 'aim'; play.aim = a + rnd() * 45; snapCamera(); camera.updateMatrixWorld();
        const p = new THREE.Vector3(x, groundH(h, x, z) + BALL_R * 1.6, z), v = p.clone().project(camera), d = p.sub(camera.position); n++;
        if (!(Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.92)) out++;
        ray.far = d.length() - 0.03; ray.set(camera.position, d.normalize());
        if (ray.intersectObject(holeGroup, true).some(i => solid(i.object))) bad.push(k + ' ' + x.toFixed(2) + ',' + z.toFixed(2) + ' @' + Math.round(play.aim));
      }
    }
    return { n, out, bad };
  });
  check('the ball is never hidden while you aim (at most 1 view in 200 may graze an edge), and stays in frame', hidden.n > 700 && hidden.out === 0 && hidden.bad.length <= hidden.n / 200, hidden.bad.length + ' of ' + hidden.n + ', out of frame ' + hidden.out + ': ' + hidden.bad.slice(0, 8).join(' | '));

  /* water, sand and belts end where the physics says they do, not on the grid's stairs: every spot 1 cm
     clear of a zone's edge is covered by its mesh on the inside and bare on the outside */
  const edges = await page.evaluate(() => {
    const out = [];
    for (const w of allCourses()) {
      const h = WORLDS[w].holes.find(q => q.zones.some(z => z.poly.length > 6)) || WORLDS[w].holes.find(q => q.zones.length);
      if (!h || out.length >= 12) continue;
      startHole(h.key);
      holeGroup.children.filter(c => c.isMesh && 'zoneColor' in c.userData).forEach((c, k) => {
        const zn = h.zones[k], P = c.geometry.attributes.position, I = c.geometry.index.array, r = { key: h.key, k, spots: 0, bare: 0, over: 0 };
        const inside = (x, z) => zoneAt(h, x, z) === zn && onFloor(h, x, z) && Math.hypot(x - h.cup[0], z - h.cup[1]) >= COLLAR_R && h.tubes.every(t => Math.hypot(x - t.a[0], z - t.a[1]) >= TUBE_R * 0.9);
        const T = Array.from({ length: I.length / 3 }, (_, t) => [0, 1, 2].map(j => [P.getX(I[t * 3 + j]), P.getZ(I[t * 3 + j])]))
          .filter(([a, b, c]) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) > 1e-12);   /* one with no area covers nothing */
        const covered = (x, z) => { for (const t of T) { if (Math.abs(t[0][0] - x) > 0.08 || Math.abs(t[0][1] - z) > 0.08) continue; const s = [0, 1, 2].map(j => { const a = t[j], b = t[(j + 1) % 3]; return (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]); }); if (s.every(v => v >= -1e-9) || s.every(v => v <= 1e-9)) return true; } return false; };
        zn.poly.forEach((p, i) => { const q = zn.poly[(i + 1) % zn.poly.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = (q[1] - p[1]) / L, nz = (p[0] - q[0]) / L;
          for (let s = 0.02; s < L; s += 0.09) for (const o of [-0.013, 0.013]) {
            const x = p[0] + (q[0] - p[0]) * s / L + nx * o, z = p[1] + (q[1] - p[1]) * s / L + nz * o;
            let n = 0; for (let a = 0; a < 16; a++) if (inside(x + Math.cos(a * Math.PI / 8) * 0.012, z + Math.sin(a * Math.PI / 8) * 0.012)) n++;
            if (n !== 0 && n !== 16) continue;
            r.spots++; if (n === 16 && !covered(x, z)) r.bare++; if (n === 0 && covered(x, z)) r.over++;
          } });
        out.push(r);
      });
    }
    return out;
  });
  check('zone edges follow the zone, with no stair steps', edges.length > 5 && edges.every(e => e.bare === 0 && e.over === 0), JSON.stringify(edges.filter(e => e.bare || e.over).slice(0, 4)) + ' of ' + edges.length);

  const mem = await page.evaluate(() => {
    const snap = () => { renderFrame(0); return renderer.info.memory.geometries + '/' + renderer.info.memory.textures; };
    const k = playable()[0];
    startHole(k + '-1'); const a = snap(); startHole('97-1'); snap(); startHole(k + '-2'); snap(); startHole(k + '-1'); return [a, snap()];
  });
  check('rebuilding holes leaks no geometry or textures', mem[0] === mem[1], JSON.stringify(mem));

  /* every course look renders and the white ball reads against its felt at 3:1 */
  const looks = await page.evaluate(() => {
    const lum = p => { const c = [0, 1, 2].map(i => { const s = p[i] / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    return allCourses().map(w => {
      startHole(w + '-1'); loopPaused = true; snapCamera(); renderFrame(0.016); putter.visible = false; aimGroup.visible = false; renderer.render(scene, camera);
      const gl = renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
      const at = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(camera), px = new Uint8Array(4); gl.readPixels(Math.round((v.x + 1) / 2 * W), Math.round((v.y + 1) / 2 * H), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [...px]; };
      const b = play.ball, ball = at(b.x, b.y + BALL_R * 1.7, b.z);
      /* felt beside the ball, wherever there is felt with nothing on it */
      let felt = null;
      for (const [dx, dz] of [[0.25, 0.2], [-0.25, 0.2], [0.2, -0.15], [-0.2, -0.15], [0, 0.35]]) {
        const x = b.x + dx, z = b.z + dz;
        if (onFloor(play.hole, x, z) && !zoneAt(play.hole, x, z) && play.hole.segs.every(s => { const p = closestOnSeg(...s, x, z); return Math.hypot(x - p[0], z - p[1]) > 0.1; })) { felt = at(x, groundH(play.hole, x, z), z); break; }
      }
      if (!felt) return { w, ratio: 99 };
      const L1 = lum(ball), L2 = lum(felt);
      return { w, ratio: +((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)).toFixed(2), ball, felt };
    });
  });
  check('every course look renders; the ball reads on its felt (>= 3:1)', looks.every(l => l.ratio >= 3), JSON.stringify(looks.filter(l => l.ratio < 3)));

  check('no console errors', errors.length === 0, errors.join(' | '));
  await browser.close();
  done();
})().catch(e => { console.error(e); process.exit(1); });
