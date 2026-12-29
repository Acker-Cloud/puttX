/* contrast-check: the look of docs/design/glass/spec.md, measured twice with the WCAG 2 formula. First the colour
   tokens in src/shell.html, with glass over pure white, worse than any snow. Then the page itself: over snow, clouds,
   candy and a dark course every number and glyph on every screen is measured against the pixels really behind it
   (the lightest or darkest twentieth of them, whichever is worse for it). 4.5 for a number, 3 for a glyph, the wordmark (a logo) or a focus ring. */
'use strict';
const fs = require('fs');
const path = require('path');
const { check, done, open } = require('./lib.cjs');

const ROOT = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(ROOT, 'src', 'shell.html'), 'utf8');
const tokens = {};
for (const block of css.matchAll(/:root\s*\{([^}]*)\}/g)) for (const m of block[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) tokens[m[1]] = m[2].trim();
const token = n => { if (!tokens['--' + n]) throw new Error('no token --' + n); const of = tokens['--' + n].match(/^var\(--([\w-]+)\)$/); return of ? token(of[1]) : tokens['--' + n]; };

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
const TEXT = 4.5, GLYPH = 3;
const pairs = [], pair = (name, fg, bg, need) => pairs.push({ name, r: ratio(over(fg, bg), bg), need });
const glass = over(token('glass'), '#FFFFFF'), solid = over(token('glass-solid'), '#FFFFFF');
for (const [n, under] of [['glass', glass], ['solid glass', solid]]) {
  pair(`white on ${n} over white`, token('white'), under, TEXT);
  pair(`the quieter white on ${n} over white`, token('soft'), under, TEXT); pair(`a label on ${n} over white`, token('label'), under, TEXT);
  for (const a of ['accent', 'earned']) pair(`${a} on ${n} over white`, token(a), under, TEXT);
}
for (const a of ['accent', 'earned']) pair(`what is written on ${a}`, token('on-' + a), token(a), TEXT);
pair('a stroke gone wrong on glass over white', token('off'), glass, GLYPH);
pair('white on the armed bin', token('white'), token('danger'), TEXT);
for (const p of [1, 2, 3, 4]) pair(`ink on ball ${p}`, token('ink'), token('p' + p), TEXT);
for (const c of ['ink', 'stage-dark', 'card-dark']) { pair(`white on ${c}`, token('white'), token(c), TEXT); pair(`quiet on ${c}`, token('quiet'), token(c), TEXT); for (const a of ['accent', 'earned']) pair(`${a} on ${c}`, token(a), token(c), TEXT); }
pair('white on the red of under par', token('white'), token('under'), TEXT);
pair('focus ring: the accent on ink', token('accent'), token('ink'), GLYPH);
check('glass is never thinner than .69, nor its solid stand-in than .85', rgba(token('glass'))[3] >= 0.69 && rgba(token('glass-solid'))[3] >= 0.85);
/* the accent lives in the stylesheet's tokens alone: a new one is a change of that line, and of the icons drawn from it */
const once = ['src/shell.html', 'src/game.js', 'src/shop.js'].map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('').split(new RegExp(token('accent') + '|' + token('earned'), 'i')).length - 1;
check('the accent and the earned colour are named once each and nowhere else', once === 2, String(once));
check('the icons wear the accent', ['icon.svg', 'favicon.svg'].every(f => fs.readFileSync(path.join(ROOT, 'docs', 'icons', f), 'utf8').includes(`fill="${token('accent')}"`)));
for (const p of pairs) check(p.name, p.r >= p.need, `${p.r.toFixed(2)}, needs ${p.need}`);

(async () => {
  const { browser, page, errors } = await open('', { reducedMotion: 'reduce' });
  await page.evaluate(() => { localStorage.clear(); const real = heroStart; heroStart = (c, w, h, o) => real(c, Math.round(w / 2), Math.round(h / 2), Object.assign({}, o, { n: 6 })); });
  /* every number and glyph in sight: its box (a figure's own height, not its line's), its colour, how far it is faded. What is locked, or not won yet, is meant to recede */
  const marks = () => page.evaluate(() => {
    const out = [], away = '.locked, .shut, .obj:not(.on), .ft.none, .tt.zero, .star:not(.on), svg.coin, svg.gold, svg.tok, .lay, .ball, .thumb, #sprite, #rotate, [data-off], .pp.wait, #partyChipOrder', R = stage.getBoundingClientRect();
    const add = (el, r, need, label) => {
      if (r.width < 3 || r.height < 3 || r.left < R.left || r.right > R.right + 1 || r.top < R.top || r.bottom > R.bottom + 1 || el.closest(away) || getComputedStyle(el).visibility === 'hidden') return;
      const top = document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2); if (settings.classList.contains('show') && !settings.contains(el)) return;
      let o = 1; for (let e = el; e && e !== stage; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
      const s = getComputedStyle(el), c = (el.matches('.star') ? s.fill : s.color).match(/[\d.]+/g).map(Number);
      out.push({ label, need, x: r.left, y: r.top, w: r.width, h: r.height, c: c.slice(0, 3), a: (c.length > 3 ? c[3] : 1) * o, top: top.length });
    };
    const w = document.createTreeWalker(stage, NodeFilter.SHOW_TEXT), g = document.createRange();
    for (let n; (n = w.nextNode());) if (n.nodeValue.trim() && n.parentElement.getClientRects().length && !n.parentElement.closest('svg')) { g.selectNodeContents(n); const el = n.parentElement, b = g.getBoundingClientRect(), tall = Math.min(b.height, parseFloat(getComputedStyle(el).fontSize) * 0.72 * stageScale); add(el, new DOMRect(b.left, b.top + (b.height - tall) / 2, b.width, tall), el.closest('[data-logo]') ? 3 : 4.5, n.nodeValue.trim() + ' in ' + (el.id || (el.closest('[id]') || stage).id)); }
    for (const e of stage.querySelectorAll('svg.ic, svg.star')) if (e.getClientRects().length) { const u = e.querySelector('use'); add(e, e.getBoundingClientRect(), 3, (u ? u.getAttribute('href') : 'star') + ' in ' + (e.closest('[id]') || stage).id); }
    return out;
  });
  const measure = async () => {
    await page.evaluate(() => { for (const a of document.getAnimations()) { try { a.finish(); } catch (e) { /* endless */ } } });
    const list = await marks();
    const hide = await page.addStyleTag({ content: '#stage * { color: transparent !important; text-shadow: none !important; } #stage svg:not(#sprite) { opacity: 0 !important; } #stage .mk:not(.a)::before, #stage .mk::after { opacity: 0 !important; }' });
    const png = (await page.screenshot()).toString('base64');
    await hide.evaluate(e => e.remove());
    return page.evaluate(async ([list, png]) => {
      const im = new Image(); im.src = 'data:image/png;base64,' + png; await im.decode();
      const cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
      const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, lum = c => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
      return list.map(m => { const d = x.getImageData(Math.round(m.x), Math.round(m.y), Math.max(1, Math.round(m.w)), Math.max(1, Math.round(m.h))).data, rs = [];
        for (let i = 0; i < d.length; i += 4) { const b = [d[i], d[i + 1], d[i + 2]], a = lum(m.c.map((v, k) => v * m.a + b[k] * (1 - m.a))), u = lum(b); rs.push((Math.max(a, u) + 0.05) / (Math.min(a, u) + 0.05)); }
        rs.sort((p, q) => p - q); return { label: m.label, need: m.need, r: rs[Math.floor(rs.length * 0.05)] }; });
    }, [list, png]);
  };
  const save = c => page.evaluate(c => { endParty(); settings.classList.remove('show'); progress = freshProgress(); repairExtras(progress); shopRepair(progress);
    for (const w of WORLD_ORDER.flatMap(coursesOf)) { if (!progress.worlds.includes(w)) progress.worlds.push(w); if (w === c) break; for (const h of WORLDS[w].holes) progress.holes[h.key] = { best: h.par, stars: 2 }; }
    WORLDS[c].holes.slice(0, 5).forEach((h, i) => { progress.holes[h.key] = { best: h.par - 1 + i % 3, stars: 3 - i % 3 }; }); progress.coins = 2655; saveProgress(); updatePlayers(); }, c);
  /* the result comes up as home does: the course's picture, then whoever stands in it */
  await page.evaluate(() => { window.posed = () => { for (let i = 0; i < 400 && doneState !== 'on'; i++) doneFrame(1); while (castDue(0)) { castRest = 0; castTake(0); } castFrame(1); return doneState; }; });
  const sink = "play.ball = newBall(play.hole, ...play.hole.cup); play.ball.y -= 0.15; play.cam.yaw = play.aim * Math.PI / 180;";
  const SCREENS = {
    home: () => { homeKey = ''; showTitle(); homeWait = 0; for (let i = 0; i < 60 && !homeRest; i++) homeFrame(1); },
    options: () => { homeKey = ''; showTitle(); homeWait = 0; for (let i = 0; i < 60 && !homeRest; i++) homeFrame(1); openSettings(); },
    hole: c => { settings.classList.remove('show'); goHole(c + '-6'); play.intro = null; holeBanner.classList.remove('show'); loopPaused = true; snapCamera(); for (const e of [mulliganBtn, guideBtn, shotPanel]) e.classList.add('show'); renderFrame(0); },
    intro: c => { for (const e of [mulliganBtn, guideBtn, shotPanel]) e.classList.remove('show'); goHole(c + '-6'); loopPaused = true; if (play.intro) play.intro.t = 1; clearTimeout(holeBanner._t); holeBanner.classList.add('show'); renderFrame(0); },
    under: (c, s) => { goHole(c + '-6'); play.intro = null; holeBanner.classList.remove('show'); loopPaused = true; eval(s); play.round.score = play.hole.par - 1; finishHole(true); snapCamera(); posed(); },
    over: (c, s) => { goHole(c + '-3'); play.intro = null; holeBanner.classList.remove('show'); loopPaused = true; eval(s); play.round.score = play.hole.par + 1; finishHole(true); snapCamera(); posed(); },
    party: (c, s) => { startParty(3, c); play.intro = null; holeBanner.classList.remove('show'); loopPaused = true; for (const n of [2, 3, 4]) { eval(s); play.phase = 'done'; partyFinish(n); if (n < 4) partyGo(); } snapCamera(); renderFrame(0); },
    pass: (c, s) => { endParty(); startParty(3, c); play.intro = null; holeBanner.classList.remove('show'); loopPaused = true; eval(s); play.phase = 'done'; partyFinish(2); snapCamera(); renderFrame(0); },
    worlds: () => { endParty(); progress.players = 1; showWorlds(); }, world: c => showWorld(worldOf(c)), map: c => showMap(c), card: c => showCard(coursesOf(worldOf(c))[0] === c ? c - 1 : c), profiles: () => showProfiles(),
    shop: () => { showWorlds(); openShop(); shopSetTab('putter'); }, market: () => shopSetTab('gold'),
  };
  for (const [name, c] of [['snow', 4], ['clouds', 10], ['candy', 9], ['a dark course', 7]]) {
    await save(c);
    await page.evaluate(c => { loopPaused = true; for (const k of [c, c - 1, ...WORLD_ORDER]) if (!courseStill(k)) shootStill(k); }, c);
    for (const [screen, go] of Object.entries(SCREENS)) {
      await page.evaluate(([f, c, s]) => { (0, eval)('(' + f + ')')(c, s); }, [go.toString(), c, sink]);
      await page.waitForTimeout(60);
      const got = await measure(), bad = got.filter(m => m.r < m.need).map(m => `${m.label} ${m.r.toFixed(2)}`);
      check(`${screen} over ${name}: every number and glyph can be read`, got.length > 2 && bad.length === 0, bad.length ? bad.join(', ') : `${got.length} measured, least ${Math.min(...got.map(m => m.r)).toFixed(2)}`);
    }
  }
  check('no console errors', errors.length === 0, errors.join(' | '));
  await browser.close();
  done();
})().catch(e => { console.error(e); process.exit(1); });
