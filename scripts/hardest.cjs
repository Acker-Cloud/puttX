#!/usr/bin/env node
/* hardest: marks each course's four hardest holes `crazy: true`, the ones the app calls HARD, and unmarks the rest. Two on
   Cosmic, whose others an average player beats, and none on Par 2. How hard a hole is comes from playing it, not from how it
   looks: an average player's strokes over par, as scripts/tune.cjs measures them.
   Usage: node scripts/tune.cjs --hardest --course 8 --runs 60 --out hard.json && node scripts/hardest.cjs hard.json [more.json]
   Only the courses in the files change. Then npm run build and node scripts/export-ios.cjs. */
'use strict';
const fs = require('fs'), path = require('path');
const MANY = { 98: 0, 99: 2 }, by = {};
for (const f of process.argv.slice(2)) for (const h of JSON.parse(fs.readFileSync(f, 'utf8'))) { const [c, n] = h.key.split('-').map(Number); (by[c] = by[c] || {})[n] = h.over; }
if (!Object.keys(by).length) { console.error('which measurements? node scripts/hardest.cjs hard.json'); process.exit(1); }
for (const c of Object.keys(by).map(Number).sort((a, b) => a - b)) {
  const file = path.join(__dirname, '../courses', `c${String(c).padStart(2, '0')}.sim.js`), src = fs.readFileSync(file, 'utf8').replace(/ crazy: true,/g, ''), START = /^( *\{ par: \d+,)/gm;
  const holes = (src.match(START) || []).length, got = Object.keys(by[c]).length;
  if (holes !== got) { console.error(`course ${c}: ${got} holes measured, ${holes} in ${path.basename(file)}`); process.exit(1); }
  const hard = Object.entries(by[c]).sort((a, b) => b[1] - a[1]).slice(0, MANY[c] ?? 4).map(e => +e[0]);
  let n = 0;
  fs.writeFileSync(file, src.replace(START, m => hard.includes(++n) ? m + ' crazy: true,' : m));
  console.log(`course ${c}: ${hard.sort((a, b) => a - b).join(', ')}`);
}
