/* contrast-check (Node): the Clubhouse pairs, measured. Reads the colour tokens from src/shell.html and
   the world rooms from src/game.js, recomputes the table in docs/design/ui-overhaul/final-spec.md (1.5)
   with the WCAG 2 formula and fails any pair under its need: 4.5 for text, 3 for a glyph or a focus
   ring. Glass is measured over pure white, worse than any snow; a two-stop face at its worst stop. */
'use strict';
const fs = require('fs');
const path = require('path');
const { check, done } = require('./lib.cjs');

const ROOT = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(ROOT, 'src', 'shell.html'), 'utf8'), game = fs.readFileSync(path.join(ROOT, 'src', 'game.js'), 'utf8');
const tokens = {};
for (const block of css.matchAll(/:root\s*\{([^}]*)\}/g)) for (const m of block[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) tokens[m[1]] = m[2].trim();
const token = n => { if (!tokens['--' + n]) throw new Error('no token --' + n); return tokens['--' + n]; };

/* [r, g, b, a] of a hex or rgba() */
function rgba(s) {
  const h = s.match(/^#([0-9a-f]{6})$/i);
  if (h) return [0, 2, 4].map(i => parseInt(h[1].slice(i, i + 2), 16)).concat(1);
  const f = s.match(/^rgba?\(([^)]+)\)$/);
  if (!f) throw new Error('not a colour: ' + s);
  const v = f[1].split(',').map(Number);
  return v.length < 4 ? v.concat(1) : v;
}
const over = (top, under) => { const t = rgba(top), u = rgba(under); return '#' + [0, 1, 2].map(i => Math.round(t[i] * t[3] + u[i] * (1 - t[3])).toString(16).padStart(2, '0')).join(''); };
const fade = (c, a) => { const v = rgba(c); return `rgba(${v[0]}, ${v[1]}, ${v[2]}, ${a})`; };
const lum = c => { const v = rgba(c).slice(0, 3).map(x => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/* the stops of a two-stop face, dark to light */
const stops = n => token(n).match(/#[0-9a-f]{6}/gi).sort((a, b) => lum(a) - lum(b));

const TEXT = 4.5, GLYPH = 3;
const smoke = over(token('smoke'), '#FFFFFF'), brass = stops('brass-face'), green = stops('green-face');
const pairs = [];
const pair = (name, fg, bg, need) => pairs.push({ name, r: ratio(over(fg, bg), bg), need });

check('the faces have two stops, never more', brass.length === 2 && green.length === 2);
for (const i of ['ink-900', 'ink-700', 'ink-500']) pair(`${i} on paper-low`, token(i), token('paper-low'), TEXT);
pair('ink-500 on a segment track', token('ink-500'), token('track'), TEXT);
for (const i of ['ink-900', 'ink-500', 'claret-500']) pair(`${i} on the best wash`, token(i), token('best'), TEXT);
pair('claret-500 on paper-low', token('claret-500'), token('paper-low'), TEXT);
for (const p of ['paper-low', 'best', 'next']) pair(`brass-600 glyph on ${p}`, token('brass-600'), token(p), GLYPH);
pair('green-600 pip on paper-low', token('green-600'), token('paper-low'), GLYPH);
pair('green-900 on the darkest brass stop', token('green-900'), brass[0], TEXT);
for (const i of ['ivory-50', 'brass-200']) pair(`${i} on the lightest green stop`, token(i), green[1], TEXT);
for (const i of ['ivory-50', 'brass-300']) pair(`${i} on green-900`, token(i), token('green-900'), TEXT);
for (const i of ['ivory-50', 'ivory-200', 'brass-300', 'rise', 'fall', 'claret-300']) pair(`${i} on smoke over white`, token(i), smoke, TEXT);
pair('ivory-50 at 72% on smoke over white', fade(token('ivory-50'), 0.72), smoke, TEXT);
for (const p of [1, 2]) pair(`ink-900 on ball ${p}`, token('ink-900'), token('p' + p), TEXT);
for (const p of [3, 4]) pair(`ivory-50 on ball ${p}`, token('ivory-50'), token('p' + p), TEXT);
pair('focus ring: brass-300 on green-950', token('brass-300'), token('green-950'), GLYPH);
pair('focus ring: green-900 on paper', token('green-900'), token('paper-low'), GLYPH);

/* the ten dyed rooms and the club's own: ROOM in src/game.js, [hi, mid, lo] */
const table = game.match(/const ROOM = \{([\s\S]*?)\};/);
const rooms = table ? [...table[1].matchAll(/(\d+): \['(#[0-9A-F]{6})', '(#[0-9A-F]{6})', '(#[0-9A-F]{6})'\]/gi)] : [];
check('a room for the club and each of the ten worlds', rooms.length === 11 && rooms.every((r, i) => +r[1] === i), rooms.map(r => r[1]).join());
for (const [, w, hi, mid, lo] of rooms) {
  pair(`room ${w}: ivory-50 on hi`, token('ivory-50'), hi, TEXT);
  pair(`room ${w}: brass-200 emblem on hi`, token('brass-200'), hi, GLYPH);
  pair(`room ${w}: ivory-50 at 72% on mid`, fade(token('ivory-50'), 0.72), mid, TEXT);
  pair(`room ${w}: brass-300 on lo`, token('brass-300'), lo, TEXT);
}
check('the club room is the tokens\' own room', rooms.length > 0 && ['room-hi', 'room-mid', 'room-lo'].every((n, i) => token(n).toUpperCase() === rooms[0][i + 2].toUpperCase()));
check('smoke is never thinner than .80', rgba(token('smoke'))[3] >= 0.8 && rgba(token('smoke-solid'))[3] >= 0.8);
for (const p of pairs) check(p.name, p.r >= p.need, `${p.r.toFixed(2)}, needs ${p.need}`);
done();
