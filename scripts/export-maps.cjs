#!/usr/bin/env node
/* export-maps: small pictures of the real courses for the iOS menus, taken by the web's own renderer
   (src/game.js buildHoleScene, headless Chromium), in daylight but for the two that are
   always after dark (PAR 2 and COSMIC):

     ios/PuttX/Resources/Maps/h<course>-<hole>.webp   every hole from above, tee at the foot, for the cells of a course's map
     ios/PuttX/Resources/Maps/i<course>.webp          a slice of each course's own ground with its busiest hole on it, on a clear
                                                      background: the steps of the climb and of a world
     ios/PuttX/Resources/Maps/cloud<1-3>.webp         clouds, for the sky between the worlds
     ios/PuttX/Resources/Maps/maps.json               where the flag, the ground and the standing room are on a slice, and what
                                                      each picture was taken of

   Only what has changed is taken again: maps.json keeps a print of the hole, its course's look and this file for each
   picture. Run it after any change to a hole or a look, and with --all after one to how holes are drawn (src/game.js).
   Usage: node scripts/export-maps.cjs [--all] [--only h12-8,i2] [--out dir]   (CHROMIUM=/path/to/chrome when needed) */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { build, ROOT } = require('./build.cjs');

const arg = f => { const i = process.argv.indexOf(f); return i > 0 ? process.argv[i + 1] : null; };
/* TUNE='{"down":50}' tries another setting of either picture */
const tune = JSON.parse(process.env.TUNE || '{}');
const only = arg('--only') && arg('--only').split(','), all = process.argv.includes('--all');
const OUT = arg('--out') ? path.resolve(arg('--out')) : path.join(ROOT, 'ios/PuttX/Resources/Maps');
const HOLE = { w: 360, h: 436, n: 14, q: 0.8 }, ISLE = { w: 1200, h: 1080, n: 32, q: 0.86 };

/* runs in the page, once */
function kit() {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  /* a clear-backed darkroom: `look3(i)` sets the scene for a look, `cam` its lens; the looks add up and are developed as
     three.js would have shown them */
  function shoot(W, H, n, cam, look3, exposure) {
    const F = THREE.HalfFloatType, one = new THREE.WebGLRenderTarget(W, H, { type: F, samples: 4 }), sum = new THREE.WebGLRenderTarget(W, H, { type: F, depthBuffer: false }), out = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false });
    const VS = 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }', flatM = { vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false };
    const add = new THREE.ShaderMaterial(Object.assign({ uniforms: { t: { value: one.texture }, k: { value: 1 / n } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, fragmentShader: 'uniform sampler2D t; uniform float k; varying vec2 vU; void main() { vec4 c = texture2D( t, vU ); gl_FragColor = vec4( min( c.rgb, vec3( 24.0 ) ), min( c.a, 1.0 ) ) * k; }' }, flatM));
    const dev = new THREE.ShaderMaterial(Object.assign({ uniforms: { t: { value: sum.texture }, ex: { value: exposure } }, blending: THREE.NoBlending, fragmentShader: `uniform sampler2D t; uniform float ex; varying vec2 vU;
      vec3 fit( vec3 v ) { return ( v * ( v + 0.0245786 ) - 0.000090537 ) / ( v * ( 0.983729 * v + 0.4329510 ) + 0.238081 ); }
      void main() {
        vec4 c = texture2D( t, vU ); vec3 v = c.a > 0.0 ? c.rgb / c.a * ex / 0.6 : vec3( 0.0 );
        v = mat3( 0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777 ) * v;
        v = clamp( mat3( 1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602 ) * fit( v ), 0.0, 1.0 );
        gl_FragColor = vec4( mix( pow( v, vec3( 0.41666 ) ) * 1.055 - 0.055, v * 12.92, vec3( lessThanEqual( v, vec3( 0.0031308 ) ) ) ), c.a );
      }` }, flatM));
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), add), flat = new THREE.Scene(), eye = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; flat.add(quad);
    renderer.setPixelRatio(1); renderer.setScissorTest(false); renderer.setClearColor(0, 0);
    for (let i = 0; i < n; i++) {
      look3(i, (i * 0.7548 + 0.5) % 1 - 0.5, (i * 0.5698 + 0.5) % 1 - 0.5);
      renderer.setRenderTarget(one); renderer.autoClear = true; renderer.render(scene, cam);
      renderer.setRenderTarget(sum); if (!i) renderer.clear(); renderer.autoClear = false; renderer.render(flat, eye); renderer.autoClear = true;
    }
    quad.material = dev; renderer.setRenderTarget(out); renderer.render(flat, eye);
    const px = new Uint8Array(W * H * 4), canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d'), pic = ctx.createImageData(W, H); renderer.readRenderTargetPixels(out, 0, 0, W, H, px);
    for (let y = 0; y < H; y++) pic.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
    ctx.putImageData(pic, 0, 0); renderer.setRenderTarget(null);
    for (const o of [one, sum, out, add, dev, quad.geometry]) o.dispose();
    return canvas;
  }
  /* only the hole, the ball on its tee and the light */
  function open(h, look) {
    play.hole = h; play.time = 0.8; buildHoleScene(h); updateMovers(0.8);
    scene.fog = null;
    for (const o of scene.children) if (!o.isLight && o !== holeGroup && o !== sun.target) o.visible = false;
    /* COSMIC's drifting neon hangs between this camera and the hole */
    const drift = holeGroup.getObjectByName('neonDrift'); if (drift) drift.visible = false;
    ballMesh.visible = ballShadow.visible = true;
    const y = groundH(h, ...h.tee); ballMesh.position.set(h.tee[0], y + BALL_R, h.tee[1]); ballShadow.position.set(h.tee[0], y + 0.002, h.tee[1]); ballShadow.scale.setScalar(1); ballShadow.material.opacity = 1;
    holeGroup.updateMatrixWorld(true);
    /* a course after dark (PAR 2, COSMIC) keeps the light it is played in, a little more of it */
    if (look.dark || look.night) { sun.intensity *= 1.5; hemi.intensity *= 1.6; } else { sun.intensity = 4.4; sun.color.set(0xffdcb0); scene.environmentIntensity = 0.85; hemi.intensity = 0.4; }
  }
  /* the sun over the lens's left shoulder, its shadow box round these points; each look moves it by a little of its width */
  function light(pts, yaw, el, size) {
    if (sun.shadow.mapSize.x !== size) { sun.shadow.mapSize.set(size, size); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
    const c = pts.reduce((a, p) => a.add(p), V(0, 0, 0)).multiplyScalar(1 / pts.length), R = Math.max(...pts.map(p => p.distanceTo(c))) + 0.5;
    Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 0.5, far: 60 }); sun.shadow.camera.updateProjectionMatrix();
    return i => {
      const q = Math.sqrt(i + 0.5) * 0.008, a = yaw + 2.5 + Math.cos(i * 2.39996) * q, e = el + Math.sin(i * 2.39996) * q;
      sun.target.position.copy(c); sun.position.copy(c).addScaledVector(V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), 25); sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
    };
  }
  async function webp(canvas, q) {
    const blob = await new Promise(ok => canvas.toBlob(ok, 'image/webp', q)), b = new Uint8Array(await blob.arrayBuffer()); let s = '';
    if (blob.type !== 'image/webp') throw new Error('this browser writes no WebP');
    for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768));
    return btoa(s);
  }
  /* a lens `far` off its mark, turned to `yaw` and looking down by `down`, that puts these points in the middle of the frame
     and fills it to `fill` of either side */
  function frame(pts, yaw, down, W, H, fov, fill) {
    const dir = V(Math.sin(yaw) * Math.cos(down), -Math.sin(down), Math.cos(yaw) * Math.cos(down)), cam = new THREE.PerspectiveCamera(fov, W / H, 0.5, 200), t = Math.tan(fov * Math.PI / 360);
    const at = pts.reduce((a, p) => a.add(p), V(0, 0, 0)).multiplyScalar(1 / pts.length); let far = 20;
    for (let k = 0; k < 24; k++) {
      cam.position.copy(at).addScaledVector(dir, -far); cam.lookAt(at); cam.updateMatrixWorld(true);
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (const p of pts) { const q = p.clone().project(cam); x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }
      const right = V(1, 0, 0).applyQuaternion(cam.quaternion), up = V(0, 1, 0).applyQuaternion(cam.quaternion);
      at.addScaledVector(right, (x0 + x1) / 2 * far * t * W / H).addScaledVector(up, (y0 + y1) / 2 * far * t);
      far *= Math.max((x1 - x0) / 2 / fill[0], (y1 - y0) / 2 / fill[1]);
    }
    cam.position.copy(at).addScaledVector(dir, -far); cam.lookAt(at); cam.updateMatrixWorld(true);
    return { cam, far };
  }
  /* a course with nothing under it stands in its own sky */
  function onSky(canvas, look) {
    const o = document.createElement('canvas'), x = o.getContext('2d'); o.width = canvas.width; o.height = canvas.height;
    const g = x.createLinearGradient(0, 0, 0, o.height); g.addColorStop(0, look.sky[0]); g.addColorStop(1, look.sky[1]); x.fillStyle = g; x.fillRect(0, 0, o.width, o.height); x.drawImage(canvas, 0, 0); return o;
  }
  const jitter = (cam, W, H) => (i, jx, jy) => { cam.clearViewOffset(); cam.setViewOffset(W, H, jx, jy, W, H); };

  /* a hole from above */
  window.holePicture = async (key, S) => {
    const h = holeAt(key), look = lookOf(holeWorld(h)), tall = S.tall || 1.8; open(h, look);
    /* relief is read from above only when it is drawn steeper than it is */
    holeGroup.scale.y = tall; flagGroup.scale.set(S.flag || 2.1, (S.flag || 2.1) / tall, S.flag || 2.1); holeGroup.updateMatrixWorld(true);
    const pts = h.floors.flat().map(([x, z]) => V(x, groundH(h, x, z) * tall, z)); pts.push(V(h.cup[0], groundH(h, ...h.cup) * tall + 1, h.cup[1]));
    /* turned so that it fills the frame best, the tee nearer than the cup */
    const line = Math.atan2(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]), down = (S.down || 43) * Math.PI / 180; let best = null;
    for (let d = -70; d <= 70; d += 7) {
      const f = frame(pts, line + d * Math.PI / 180, down, S.w, S.h, 15, S.fill || [0.9, 0.86]), cost = f.far * (1 + Math.abs(d) / 700);
      if (!best || cost < best.cost) best = Object.assign(f, { cost, d });
    }
    const yaw = line + best.d * Math.PI / 180, sunAt = light(pts, yaw, S.sun || 0.56, 2048), jog = jitter(best.cam, S.w, S.h);
    const pic = shoot(S.w, S.h, S.n, best.cam, (i, x, y) => { sunAt(i); jog(i, x, y); }, (S.ex || 1.25) * ({ 2: 0.9, 4: 0.92, 6: 1.6, 7: 1.4, 8: 1.3 }[worldOf(holeWorld(h))] || 1));
    return webp(look.ground ? pic : onSky(pic, look), S.q);
  };

  /* what each world is made of, seen where the ground is cut: the layers from the grass down (colour, thickness in metres),
     how rough the cut is, and for a course with nothing under it the ground it gets here */
  const STRATA = {
    1: { rows: [['#b98f5c', 0.35], ['#8e6238', 0.7], ['#b79a6c', 0.3], ['#74502f', 0.9], ['#8d8478', 0.6], ['#5d4026', 3]], rough: 0.2 },
    2: { top: '#c9743f', rows: [['#b85f33', 0.5], ['#d08d58', 0.35], ['#9c4425', 0.7], ['#c07848', 0.3], ['#853a20', 0.8], ['#a5552f', 3]], rough: 0.42 },
    3: { rows: [['#5d6b34', 0.25], ['#6a4f33', 0.55], ['#7c7a68', 0.7], ['#5f6a4a', 0.35], ['#6d6a5c', 0.9], ['#4a4334', 3]], rough: 0.32, drip: 0.5 },
    4: { rows: [['#f4fafd', 0.35], ['#cfeaf7', 0.5], ['#93cce8', 0.8], ['#bfe3f4', 0.35], ['#6fb2d8', 1], ['#8fc6e2', 3]], rough: 0.3, drip: 0.7 },
    5: { rows: [['#3fb3bb', 0.75], ['#2f97a6', 0.35], ['#ead3a0', 0.4], ['#cfae76', 0.7], ['#9b7850', 0.8], ['#7d5f42', 3]], rough: 0.16 },
    6: { rows: [['#54423f', 0.4], ['#6e5350', 0.55], ['#ff7a26', 0.18], ['#4a393a', 0.8], ['#ff5a1c', 0.14], ['#3a2e31', 3]], rough: 0.34, glow: [2, 4] },
    7: { rows: [['#6a609a', 0.4], ['#8678b8', 0.5], ['#5a5188', 0.7], ['#9a8bc9', 0.3], ['#544c80', 0.9], ['#5f5690', 3]], rough: 0.24 },
    8: { top: '#8f8aa8', rows: [['#a29dbd', 0.4], ['#8781a8', 0.6], ['#b9b5cd', 0.3], ['#7a7499', 0.9], ['#a09abd', 0.5], ['#6f6993', 3]], rough: 0.5, float: 0.9 },
    9: { rows: [['#ffc4da', 0.3], ['#f0b57c', 0.7], ['#fff1df', 0.28], ['#e8679a', 0.2], ['#eaa96c', 0.8], ['#fff1df', 0.28], ['#d98f55', 3]], rough: 0.06, drip: 0.95 },
    10: { top: '#cfdcf5', rows: [['#f2d58a', 0.12], ['#ffffff', 0.4], ['#e6ebf8', 0.5], ['#e9b94c', 0.14], ['#f4f6fd', 0.8], ['#d5ddf0', 0.6], ['#e9b94c', 0.12], ['#c6d1ea', 3]], rough: 0.1, float: 0.8, puffs: true },
  };
  /* the first and the last row with something on it */
  function rows(canvas) {
    const d = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data, W = canvas.width * 4; let a = canvas.height, b = 0;
    for (let y = 0; y < canvas.height; y++) for (let x = 3; x < W; x += 4) if (d[y * W + x] > 60 && d[y * W + x + 12] > 60) { a = Math.min(a, y); b = y + 1; break; }
    return [a, b];
  }
  /* a slice of the ground: its outline, what cuts everything at it, and its sides */
  function slice(w, mid, right, away, half, deep) {
    const S = STRATA[w], rnd = rng32(w * 977 + 5), N = 22, ring = [], grain = fbm(300 + w, 5, 3), at = (u, v) => V(mid.x + right.x * u + away.x * v, 0, mid.z + right.z * u + away.z * v);
    for (let i = 0; i < N; i++) {
      const a = (i + (rnd() - 0.5) * 0.5) / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.abs(c) ** 3.4 + Math.abs(s) ** 3.4, -1 / 3.4) * (1 - rnd() * 0.05);
      ring.push([c * k * half[0], s * k * half[1]]);
    }
    /* only a hull can be cut by planes */
    const hull = [], pts = ring.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    for (const list of [pts, pts.slice().reverse()]) { const h = []; for (const p of list) { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); hull.push(...h); }
    const planes = hull.map((a, i) => { const b = hull[(i + 1) % hull.length], A = at(...a), B = at(...b), n = V(B.z - A.z, 0, -(B.x - A.x)).normalize(), c = at(0, 0); if (n.dot(c.clone().sub(A)) < 0) n.negate(); return new THREE.Plane(n, -n.dot(A) + 0.004); });
    /* the sides: small facets, each layer standing a little proud of the next or behind it */
    const around = [], step = 0.16; let run = 0;
    for (let i = 0; i < hull.length; i++) { const a = hull[i], b = hull[(i + 1) % hull.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / step)); for (let j = 0; j < n; j++) { around.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n, run + L * j / n]); } run += L; }
    const downs = []; { let y = 0; S.rows.forEach(([, t], r) => { const end = Math.min(deep, y + t), n = Math.max(1, Math.round((end - y) / 0.17)); for (let j = 0; j < n; j++) downs.push({ y: y + (end - y) * j / n, r }); y = end; }); downs.push({ y: deep, r: S.rows.length - 1 }); downs.forEach((d, k) => { d.k = k; }); }
    const P = (i, d) => { const [u, v, l] = around[i % around.length], q = grain((l / run * 6) % 1, d.y / 3 % 1), q2 = grain((l / run * 23) % 1, d.y % 1), wave = (grain((l / run * 3) % 1, 0.3) - 0.5) * 0.24, inn = d.y < 0.001 ? 0 : (0.03 + d.y * 0.045 + S.rough * (q * 1.3 + q2 * 0.55) + (d.r % 2) * S.rough * 0.3), L = Math.hypot(u, v), k = Math.max(0.05, (1 - inn / L) * (S.float ? 1 - S.float * 0.8 * Math.pow(d.y / deep, 1.35) : 1));
      /* icing, snow and creepers run down over the edge in tongues */
      const run2 = S.drip && d.r === 1 && downs[d.k - 1].r === 0 ? S.drip * Math.pow(Math.abs(Math.sin(l * 2.3 + Math.sin(l * 0.9) * 1.6)), 2.2) : 0;
      return at(u * k, v * k).setY(-0.03 - d.y - run2 - (d.y > 0.001 && d.y < deep ? wave : 0)); };
    const pos = [], col = [], glow = [], c = new THREE.Color();
    for (let i = 0; i < around.length; i++) for (let k = 0; k + 1 < downs.length; k++) {
      const a = P(i, downs[k]), b = P(i + 1, downs[k]), d = P(i, downs[k + 1]), e = P(i + 1, downs[k + 1]);
      for (const t of [[a, b, d], [b, e, d]]) { c.set(S.rows[downs[k].r][0]); const j = 0.86 + rnd() * 0.24, hot = (S.glow || []).includes(downs[k].r); for (const p of t) { pos.push(p.x, p.y, p.z); col.push(c.r * j, c.g * j, c.b * j); glow.push(hot ? 1 : 0); } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: w === 4 ? 0.35 : 0.9, side: THREE.DoubleSide, envMapIntensity: 0.8 });
    if (S.glow) { g.setAttribute('hot', new THREE.Float32BufferAttribute(glow, 1)); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('void main() {', 'attribute float hot; varying float vHot; void main() { vHot = hot;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'varying float vHot; void main() {').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vHot * 2.2;'); }; }
    const sides = new THREE.Group(), wall = new THREE.Mesh(g, m); wall.receiveShadow = wall.castShadow = true; wall.renderOrder = -3; sides.add(wall);   /* before the ground, which hides the far sides' insides */
    if (S.puffs) {
      const ball = new THREE.IcosahedronGeometry(1, 4), white = mat('#e3ebfa', { roughness: 1 });
      for (let i = 0; i < 150; i++) {
        const [u, v] = around[Math.floor(rnd() * around.length)], y = 0.7 + rnd() * rnd() * (deep - 1), k = (1 - 0.72 * Math.pow(y / deep, 1.35)) * (0.96 + rnd() * 0.08), o = new THREE.Mesh(ball, white), r = 0.5 + rnd() * 0.75;
        o.position.copy(at(u * k, v * k)).setY(-0.1 - y); o.scale.set(r * 1.2, r * 0.85, r * 1.2); o.receiveShadow = o.castShadow = true; sides.add(o);
      }
    }
    /* the sky's castle, at the back of its cloud */
    if (w === 10) {
      const wall = mat('#ffe9bf', { roughness: 0.7 }), roof = mat('#ef7d6d', { roughness: 0.6 }), gold = mat('#e9b94c', { roughness: 0.3, metalness: 0.6 });
      const put = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m), p = at(half[0] * 0.02 + x, half[1] * 0.78 + z); o.position.set(p.x, y, p.z); o.castShadow = o.receiveShadow = true; sides.add(o); };
      for (const [x, z, r, t] of [[-1.7, 0, 0.42, 1.7], [1.7, 0, 0.42, 1.7], [0, 0.35, 0.62, 2.7], [-0.85, 0.2, 0.3, 2.1], [0.85, 0.2, 0.3, 2.1]]) { put(new THREE.CylinderGeometry(r, r * 1.08, t, 20), wall, x, t / 2 - 0.05, z); put(new THREE.ConeGeometry(r * 1.3, r * 2.5, 20), roof, x, t + r * 1.2, z); put(new THREE.SphereGeometry(r * 0.17, 12, 8), gold, x, t + r * 2.5, z); }
      const front = new THREE.BoxGeometry(3.4, 1.15, 0.35); front.rotateY(Math.atan2(right.x, right.z) - Math.PI / 2); put(front, wall, 0, 0.52, 0);
    }
    if (!S.top) return { planes, sides, hull, at };
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(60, 60, 60, 60), mat(S.top, { roughness: w === 8 ? 0.95 : 0.8, vertexColors: true })), cp = cap.geometry.attributes.position, cc = [];
    for (let i = 0; i < cp.count; i++) { const k = 0.86 + 0.26 * grain(cp.getX(i) / 9 % 1 + 1, cp.getY(i) / 9 % 1 + 1); cc.push(k, k, k); }
    cap.geometry.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); cap.rotation.x = -Math.PI / 2; cap.position.set(mid.x, -0.04, mid.z); cap.receiveShadow = true; cap.renderOrder = -2;
    return { planes, sides, hull, at, cap };
  }
  /* a cloud on its own, white, for the sky between the worlds */
  window.cloudPicture = async n => {
    const h = holeAt('10-1'); open(h, lookOf(10)); holeGroup.visible = ballMesh.visible = ballShadow.visible = false;
    const g = new THREE.Group(), rnd = rng32(n * 131 + 7), m = mat('#eef3fc', { roughness: 1 }), geo = new THREE.IcosahedronGeometry(1, 4), pts = [];
    for (let i = 0; i < 26; i++) { const x = (rnd() * 2 - 1) * 3.1, r = (0.55 + rnd() * 0.75) * (1.15 - Math.abs(x) / 4), o = new THREE.Mesh(geo, m); o.position.set(x, r * 0.62 + rnd() * 0.35 * (1.6 - Math.abs(x) / 3), (rnd() - 0.5) * 1.6); o.scale.set(r * 1.2, r * 0.86, r); o.castShadow = o.receiveShadow = true; g.add(o); pts.push(V(x - r * 1.2, 0, 0), V(x + r * 1.2, 0, 0), V(x, o.position.y + r * 0.9, 0)); }
    scene.add(g); hemi.intensity = 0.9; const W = 640, H = 340, { cam } = frame(pts, Math.PI, 0.1, W, H, 14, [0.94, 0.88]), sunAt = light(pts, Math.PI, 0.75, 2048), jog = jitter(cam, W, H);
    const pic = shoot(W, H, 16, cam, (i, x, y) => { sunAt(i); jog(i, x, y); }, 0.9); scene.remove(g); g.traverse(o => o.geometry && o.geometry.dispose());
    /* flat at its foot, and thinning there */
    const x = pic.getContext('2d'), f = x.createLinearGradient(0, H * 0.55, 0, H * 0.97); f.addColorStop(0, 'rgba(0,0,0,1)'); f.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = f; x.fillRect(0, 0, W, H);
    return webp(pic, 0.84);
  };
  /* the hole of a course with the most to look at, that is not too long for the picture */
  function best(course) {
    const score = h => {
      const P = h.floors.flat(), long = Math.max(...P.map(p => Math.hypot(p[0] - h.tee[0], p[1] - h.tee[1]))), n = (a, most, k) => Math.min(a, most) * k;
      return n(new Set(h.movers.map(m => m.kind)).size, 3, 3) + n(h.movers.length, 4, 1) + n(h.tubes.length, 3, 1.5) + n(h.posts.length, 6, 0.4) + n(new Set(h.zones.map(z => z.surf || 'push')).size, 4, 1.4) + n(h.floors.length, 5, 0.8) + n(h.floors[0].length - 4, 10, 0.35) + n(h.ramps.length + h.bumps.length, 3, 1) - Math.max(0, long - 10) * 1.2;
    };
    return WORLDS[course].holes.slice().sort((a, b) => score(b) - score(a))[0].key;
  }
  /* a course as a slice of its own ground, its hero hole lying across the picture */
  window.islePicture = async (course, S) => {
    const w = course === CLASSIC ? 3 : course === BONUS ? 7 : worldOf(course), key = (S.holes || {})[course] || best(course), h = holeAt(key), look = lookOf(course); open(h, look);
    holeGroup.traverse(o => { if (o.userData.c98sign) o.visible = false; });
    flagGroup.scale.setScalar(S.flag || 2.4);
    /* the undersides of what floats are not black */
    if (!look.dark && !look.night) hemi.intensity = { 6: 0.9, 7: 0.9, 8: 2.4 }[w] || 0.5; const under = hemi.groundColor.getHex(); if (w === 8) hemi.groundColor.set('#8f86c8');
    /* across: the line of play runs to the right and a little away */
    const line = Math.atan2(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]), yaw = line + (S.turn === undefined ? 58 : S.turn) * Math.PI / 180, away = V(Math.sin(yaw), 0, Math.cos(yaw)), right = V(-away.z, 0, away.x);
    const P = h.floors.flat().map(([x, z]) => [x * right.x + z * right.z, x * away.x + z * away.z]), us = P.map(p => p[0]), vs = P.map(p => p[1]), u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    const half = [(u1 - u0) / 2 + (S.side || 1.9), (v1 - v0) / 2 + (S.front || 1.5)], um = (u0 + u1) / 2, vm = (v0 + v1) / 2, mid = V(right.x * um + away.x * vm, 0, right.z * um + away.z * vm), deep = S.deep || 4.2;
    const cut = slice(w, mid, right, away, half, deep); if (cut.cap) { const b = new THREE.Box3(); for (const o of holeGroup.children) if (b.setFromObject(o).max.y < -0.1) o.visible = false; holeGroup.add(cut.cap); }
    holeGroup.add(cut.sides);
    /* everything but the sides ends at the cut */
    renderer.localClippingEnabled = true;
    for (const o of [...holeGroup.children, ballMesh, ballShadow]) if (o !== cut.sides) o.traverse(q => { for (const m of [].concat(q.material || [])) { m.clippingPlanes = cut.planes; m.clipShadows = true; } });
    const pts = cut.hull.map(p => cut.at(...p)); pts.push(V(h.cup[0], groundH(h, ...h.cup) + 1.9, h.cup[1]));
    const frontV = -half[1], foot = cut.at(0, frontV).setY(-deep); pts.push(foot);
    const { cam } = frame(pts, yaw, (S.down || 20) * Math.PI / 180, S.w, S.h, 16, w === 10 ? [0.88, 0.98] : [0.985, 0.985]), sunAt = light(pts.slice(0, -1), yaw, S.sun || 0.62, 4096), jog = jitter(cam, S.w, S.h);
    const pic = shoot(S.w, S.h, S.n, cam, (i, x, y) => { sunAt(i); jog(i, x, y); }, (S.ex || 1.2) * ({ 2: 0.86, 4: 0.86, 6: 1.35, 7: 1.3, 8: 1.15, 9: 0.92, 10: 0.8 }[w] || 1)); for (const o of [ballMesh, ballShadow]) o.material.clippingPlanes = null; hemi.groundColor.setHex(under);
    /* its foot goes out into the air */
    const x = pic.getContext('2d'), g = x.createLinearGradient(0, S.h * 0.72, 0, S.h); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, S.w, S.h);
    /* where a number and a character have room to stand: left behind the hole, and right before it */
    const flat = p => [p.x * right.x + p.z * right.z - um, p.x * away.x + p.z * away.z - vm], away2 = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t); };
    const edges = h.floors.flatMap(f => f.map((p, i) => [p, f[(i + 1) % f.length]].map(([x, z]) => flat(V(x, 0, z))))), rim = cut.hull.map((p, i) => [p, cut.hull[(i + 1) % cut.hull.length]]);
    const flagU = flat(V(h.cup[0], 0, h.cup[1]))[0], open2 = a => -Math.max(0, 0.3 - Math.abs(a - flagU / half[0])) * 4;   /* nobody stands in front of the flag */
    const room = (us, vs, lean) => { let top = null; for (const a of us) for (const b of vs) { const p = [a * half[0], b * half[1]], q = cut.at(...p), k = (onFloor(h, q.x, q.z) ? -1 : 1) * Math.min(1.3, ...edges.map(e => away2(p, ...e))), d = Math.min(k, 1.4 * Math.min(...rim.map(e => away2(p, ...e)))) + lean(a, b); if (!top || d > top.d) top = { d, p }; } return cut.at(...top.p).setY(-0.03); };
    const span = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * i / (n - 1));
    const number = room(span(-0.82, -0.2, 14), span(-0.7, 0.75, 14), (a, b) => b * 0.35 - a * 0.1 + open2(a)), buddy = room(span(0.05, 0.84, 18), span(-0.8, 0.5, 14), (a, b) => -b * 0.35 + a * 0.1 + open2(a));
    const metre = on0 => { const a = on0.clone().project(cam), b = on0.clone().add(V(0, 1, 0)).project(cam); return +((b.y - a.y) / 2 * S.h / S.w).toFixed(4); };
    const on = p => { const q = p.clone().project(cam); return [+((q.x + 1) / 2).toFixed(4), +((1 - q.y) / 2).toFixed(4)]; };
    /* only as much picture as there is slice */
    const [t0, b0] = rows(pic), crop = document.createElement('canvas'); crop.width = S.w; crop.height = b0 - t0; crop.getContext('2d').drawImage(pic, 0, -t0);
    const at2 = p => { const q = on(p); return [+q[0].toFixed(4), +((q[1] * S.h - t0) / S.w).toFixed(4)]; }, edge = cut.hull.map(p => at2(cut.at(...p).setY(-0.03)));
    /* in widths of the picture, from its top left: the picture's height, the flag's foot, the front edge of the ground, a metre
       at each stand */
    return { key, webp: await webp(crop, S.q), info: { h: +((b0 - t0) / S.w).toFixed(4), cup: at2(V(h.cup[0], groundH(h, ...h.cup), h.cup[1])), tee: at2(V(h.tee[0], groundH(h, ...h.tee), h.tee[1])), back: Math.min(...edge.map(e => e[1])), front: Math.max(...edge.map(e => e[1])), number: [...at2(number), metre(number)], buddy: [...at2(buddy), metre(buddy)] } };
  };
}

const html = build();
const print = (...a) => crypto.createHash('sha1').update(a.join('\n')).digest('hex').slice(0, 10);
const srv = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(html); });
srv.listen(0, '127.0.0.1', async () => {
  let browser;
  try {
    const pw = require('playwright-core');
    browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM || pw.chromium.executablePath(), args: process.platform === 'darwin' ? ['--use-angle=metal', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    fs.mkdirSync(OUT, { recursive: true });
    const tab = await browser.newPage({ viewport: { width: 1200, height: 700 }, reducedMotion: 'reduce' });
    tab.on('pageerror', e => console.error(String(e))); tab.setDefaultTimeout(600000);
    await tab.goto(`http://127.0.0.1:${srv.address().port}/`);
    await tab.waitForFunction(() => window.booted === true);
    await tab.evaluate(() => { window.requestAnimationFrame = () => 0; progress.neon = false; });
    await tab.evaluate(kit);
    const list = path.join(OUT, 'maps.json'), had = fs.existsSync(list) ? JSON.parse(fs.readFileSync(list, 'utf8')) : { isles: {}, holes: {} }, now = { isles: {}, holes: {} };
    const mine = print(fs.readFileSync(__filename, 'utf8')), looks = {}, courses = await tab.evaluate(() => allCourses().map(c => ({ c, defs: WORLDS[c].defs.map(d => JSON.stringify(d, (k, v) => k === 'sol' ? undefined : v)) })));
    let bytes = 0, taken = 0; const t0 = Date.now(), want = k => !only || only.includes(k), keep = (k, was, p) => !all && was === p && fs.existsSync(path.join(OUT, `${k}.webp`)) || !want(k);
    const save = (k, b64) => { const b = Buffer.from(b64, 'base64'); fs.writeFileSync(path.join(OUT, `${k}.webp`), b); taken++; bytes += b.length; };
    for (let n = 1; n <= 3; n++) if (!keep('cloud' + n, had.clouds, mine)) save('cloud' + n, await tab.evaluate(n => cloudPicture(n), n));
    now.clouds = !want('cloud1') && had.clouds || mine;
    for (const { c, defs } of courses) {
      looks[c] = fs.readFileSync(path.join(ROOT, `courses/c${String(c).padStart(2, '0')}.look.js`), 'utf8');
      const p = print(mine, looks[c], ...defs), was = had.isles[c];
      if (keep('i' + c, was && was.print, p)) { if (was) now.isles[c] = was; }
      else { const r = await tab.evaluate(([c, S]) => islePicture(c, S), [c, Object.assign({}, ISLE, tune)]); save('i' + c, r.webp); now.isles[c] = Object.assign({ hole: r.key }, r.info, { print: p }); }
      for (let n = 1; n <= defs.length; n++) {
        const k = `${c}-${n}`, q = print(mine, looks[c], defs[n - 1]);
        if (keep('h' + k, had.holes[k], q)) { if (had.holes[k]) now.holes[k] = had.holes[k]; continue; }
        save('h' + k, await tab.evaluate(([k, S]) => holePicture(k, S), [k, Object.assign({}, HOLE, tune)])); now.holes[k] = q;
      }
    }
    fs.writeFileSync(list, JSON.stringify(now) + '\n');
    const total = fs.readdirSync(OUT).reduce((a, f) => a + fs.statSync(path.join(OUT, f)).size, 0);
    console.log(`${taken} pictures taken, ${(bytes / 1e6).toFixed(1)} MB in ${((Date.now() - t0) / 1e3).toFixed(0)} s; all of them ${(total / 1e6).toFixed(1)} MB`);
  } catch (e) { console.error(e); process.exitCode = 1; }
  if (browser) await browser.close();
  srv.close();
});
