#!/usr/bin/env node
/* export-cast3d: the numbers and the characters of src/cast.js as real meshes for iOS, so they can stand on a
   live course in its own light (scripts/export-cast.cjs writes the same ones as pictures, for the menus):

     ios/PuttX/Scene/cast/n<world>.json   the ten figures, each about its own middle, with how far it moves the next
     ios/PuttX/Scene/cast/b<world>.json   the character in its six poses: idle, blink, wave, yay, hop, aww
     ios/PuttX/Scene/geo, tex             the meshes and textures, content-hashed with the scenery's

   One unit is the height of a number and the ground is y = 0. Run it again whenever src/cast.js changes.
   Usage: node scripts/export-cast3d.cjs [--world 4,6]   (CHROMIUM=/path/to/chrome when needed) */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const { build, ROOT } = require('./build.cjs');
const { sceneWriter } = require('./scene-writer.cjs');
const { encode: geoBin } = require('./scene-format.cjs');

const only = (i => i > 0 ? process.argv[i + 1].split(',').map(Number) : null)(process.argv.indexOf('--world'));
const OUT = path.join(ROOT, 'ios/PuttX/Scene'), ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 98, 99];

/* runs in the page: a group's meshes in its own frame */
function partsOf(W, g) {
  const parts = [], small = new THREE.SphereGeometry(1, 8, 6);
  g.updateMatrixWorld(true);
  g.traverse(o => {
    if (!o.isMesh) return;
    /* the lumps of moss and snow are a few pixels each: rounder ones cost more than they show */
    if (o.isInstancedMesh && o.geometry.type === 'SphereGeometry') o.geometry = small;
    const p = W.node(o, g); delete p.order;
    if (o.isInstancedMesh) { const m = new THREE.Matrix4(); p.inst = Array.from({ length: o.count }, (_, k) => { o.getMatrixAt(k, m); return Array.from(m.elements, v => Math.round(v * 1e5) / 1e5); }); }
    parts.push(p);
  });
  return parts;
}
function grabCast(w) {
  const warn = [], N = sceneWriter(warn), B = sceneWriter(warn), figures = {}, poses = {};
  for (const ch of '0123456789') { const g = castNumber(w, ch); g.rotation.y = 0; figures[ch] = { wide: digitOf(ch).w * 0.985, parts: partsOf(N, g) }; }
  for (const mood of Object.keys(CAST_POSE)) { const pose = Object.assign({ shut: false, swing: 0 }, CAST_POSE[mood]); poses[mood] = partsOf(B, CAST[w](pose.mood, pose)); }
  const pack = W => ({ mats: W.mats, geos: Object.fromEntries(W.geos), texs: Object.fromEntries(W.texs) });
  return { figures, poses, n: pack(N), b: pack(B), warn };
}

/* one vertex where the web has several alike: an extruded figure comes as loose triangles. The stunt ball's dimpled
   skin is 100,000 loose corners, each lit flat: welded by place alone, its normals smoothed across the dimples */
function weld(g) {
  if (g.pos.length > 180000) g = smooth(g);
  const at = new Map(), pos = [], nor = [], uv = g.uv ? [] : null, map = [], q = (v, k) => Math.round(v * k);
  for (let i = 0; i < g.pos.length / 3; i++) {
    const key = [0, 1, 2].map(k => q(g.pos[i * 3 + k], 1e5)).concat([0, 1, 2].map(k => q(g.nor[i * 3 + k], 200)), uv ? [q(g.uv[i * 2], 1e4), q(g.uv[i * 2 + 1], 1e4)] : []).join();
    if (!at.has(key)) { at.set(key, pos.length / 3); pos.push(...g.pos.slice(i * 3, i * 3 + 3)); nor.push(...g.nor.slice(i * 3, i * 3 + 3)); if (uv) uv.push(...g.uv.slice(i * 2, i * 2 + 2)); }
    map.push(at.get(key));
  }
  return Object.assign({}, g, { pos, nor, uv, idx: g.idx.map(i => map[i]) });
}

function smooth(g) {
  const at = new Map(), pos = [], map = [];
  for (let i = 0; i < g.pos.length / 3; i++) { const p = g.pos.slice(i * 3, i * 3 + 3), key = p.map(v => Math.round(v * 1e5)).join(); if (!at.has(key)) { at.set(key, pos.length / 3); pos.push(...p); } map.push(at.get(key)); }
  const idx = g.idx.map(i => map[i]), nor = new Array(pos.length).fill(0), P = i => pos.slice(i * 3, i * 3 + 3);
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map(k => P(idx[t + k])), u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    for (let k = 0; k < 3; k++) for (let q = 0; q < 3; q++) nor[idx[t + k] * 3 + q] += n[q];
  }
  for (let i = 0; i < nor.length; i += 3) { const L = Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1; for (let k = 0; k < 3; k++) nor[i + k] /= L; }
  return Object.assign({}, g, { pos, nor, uv: null, idx });
}

const hash = buf => crypto.createHash('sha256').update(buf).digest('hex').slice(0, 20), page = build([1]);
const srv = http.createServer((req, res) => { res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); res.end(page); });
srv.listen(0, '127.0.0.1', async () => {
  let browser;
  try {
    const pw = require('playwright-core');
    browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM || pw.chromium.executablePath(), args: process.platform === 'darwin' ? ['--use-angle=metal', '--ignore-gpu-blocklist'] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
    for (const d of ['geo', 'tex', 'cast']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
    const tab = await browser.newPage({ viewport: { width: 900, height: 600 }, reducedMotion: 'reduce' });
    tab.setDefaultTimeout(600000);
    await tab.goto(`http://127.0.0.1:${srv.address().port}/`);
    await tab.waitForFunction(() => window.booted === true);
    await tab.addScriptTag({ content: sceneWriter.toString() + '\n' + partsOf.toString() });
    let bytes = 0;
    const put = (f, b) => { if (!fs.existsSync(f)) { fs.writeFileSync(f, b); bytes += b.length; } };
    const keep = (name, body, pack, parts) => {
      const gmap = {}, tmap = {};
      for (const [k, g] of Object.entries(pack.geos)) { const b = geoBin(weld(g)), h = hash(b); put(path.join(OUT, 'geo', h + '.bin'), b); gmap[k] = h; }
      for (const [k, url] of Object.entries(pack.texs)) { const b = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'), h = hash(b); put(path.join(OUT, 'tex', h + '.png'), b); tmap[k] = h; }
      for (const m of pack.mats) for (const k of Object.keys(m)) if (m[k] && typeof m[k] === 'object' && 't' in m[k]) m[k].t = tmap[m[k].t];
      /* the builders make a material for every part: keep one of each */
      const mats = [], seen = new Map(), at = pack.mats.map(m => { const k = JSON.stringify(m); if (!seen.has(k)) { seen.set(k, mats.length); mats.push(m); } return seen.get(k); });
      for (const p of parts) { p.g = gmap[p.g]; p.m = Array.isArray(p.m) ? p.m.map(i => at[i]) : at[p.m]; }
      const text = JSON.stringify(Object.assign(body, { mats })) + '\n';
      fs.writeFileSync(path.join(OUT, 'cast', name + '.json'), text); bytes += text.length;
    };
    for (const w of only || ALL) {
      const r = await tab.evaluate(grabCast, w);
      for (const s of new Set(r.warn)) console.warn(`${w}: ${s}`);
      keep(`n${w}`, { figures: r.figures }, r.n, Object.values(r.figures).flatMap(f => f.parts));
      keep(`b${w}`, { poses: r.poses }, r.b, Object.values(r.poses).flat());
      process.stdout.write(w + ' ');
    }
    console.log(`\n${(bytes / 1048576).toFixed(1)} MB written`);
  } catch (e) { console.error(e); process.exitCode = 1; }
  if (browser) await browser.close();
  srv.close();
});
