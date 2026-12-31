#!/usr/bin/env node
/* editions: which holes play differently from a game already shipped, so that the app can start a fresh best score on
   them (an old 2 means nothing on a hole that is now par 6). Compares every hole's playing parts, not its look, with the
   courses of another checkout, and adds the changed ones to courses/editions.json as the next edition.
   Usage: node scripts/editions.cjs --shipped <dir with src/, courses/ and tests/sim.cjs> [--edition 2] [--dry] */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), val = f => { const i = args.indexOf(f); return i >= 0 ? args[i + 1] : null; };
const old = val('--shipped'), ed = Number(val('--edition') || 2);
if (!old) { console.error('editions: --shipped <dir> is needed'); process.exit(2); }
const was = require(path.resolve(old, 'tests/sim.cjs')).loadSim(), now = require('../tests/sim.cjs').loadSim();
const PARTS = ['par', 'g', 'feltMu', 'tee', 'cup', 'floors', 'walls', 'inner', 'moat', 'open', 'bumps', 'drains', 'ramps', 'tiers', 'zones', 'posts', 'movers', 'tubes', 'kicks', 'wells', 'keys', 'doors', 'bridges'];
/* the same hole written with an empty list or without it is the same hole */
const play = h => JSON.stringify(PARTS.map(k => { const v = h[k]; return v === undefined || v === null || Array.isArray(v) && !v.length ? 0 : v; }));
const FILE = path.join(ROOT, 'courses/editions.json');
const all = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : {};
const changed = [], per = {};
for (const c of now.allCourses()) for (const [i, h] of now.WORLDS[c].holes.entries()) {
  const o = was.WORLDS[c] && was.WORLDS[c].holes[i];
  if (!o || play(o) !== play(h)) { changed.push(h.key); per[c] = (per[c] || 0) + 1; }
}
all[ed] = changed;
if (!args.includes('--dry')) fs.writeFileSync(FILE, JSON.stringify(all) + '\n');
console.log(`${changed.length} holes play differently: ` + Object.entries(per).map(([c, n]) => `c${c} ${n}`).join(', '));
