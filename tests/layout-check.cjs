/* layout-check (browser): where everything sits (docs/design/glass/geometry.md), measured on the drawn page. Every screen is
   opened with the smallest and with the largest numbers it can hold, and both times: boxes stand on the shared edges and the
   top row's centre line, segments fill their bar with the hairlines on the boundaries, targets are 88 stage px and 8 apart,
   nothing lies over anything, and what is drawn in a cell (its ink, from two pictures, with and without it) is centred within
   one stage px. Between the two, no box may move. Then the same boxes at a phone's and a tablet's size. */
'use strict';
const { check, done, open } = require('./lib.cjs');

/* the screens: how to open one with small and with large numbers. `c` is the first course */
const SCREENS = {
  home: [() => { fill(0); showTitle(); rested(); }, () => { fill(18, 5); showTitle(); rested(); }],
  options: [() => { fill(0); showMap(first()); openSettings(); }, () => { fill(0); progress.players = 4; showMap(first()); updatePlayers(); openSettings(); }],
  worlds: [() => { fill(0); showWorlds(); }, () => { fill(18, 5); showWorlds(); }],
  world: [() => { fill(0); showWorld(worldOf(first())); }, () => { fill(18, 5); showWorld(worldOf(first())); }],
  tracker: [() => { fill(0); showWorld(worldOf(first())); openTracker(); }, () => { fill(18, 5); progress.tally = { birdie: 9999, eagle: 9999, alb: 9999, ace: 9999 }; showWorld(worldOf(first())); openTracker(); }],
  map: [() => { fill(1, 0); showMap(first()); }, () => { fill(17, 5); showMap(first()); }],
  'party map': [() => { fill(0); progress.players = 2; showMap(first()); }, () => { fill(0); progress.players = 4; showMap(first()); }],
  card: [() => { fill(18, -9); showCard(first()); }, () => { fill(18, 9); showCard(first()); }],
  'card of nine': [() => { fill(0); nine(-9); showCard(BONUS); }, () => { fill(0); nine(9); showCard(BONUS); }],
  profiles: [() => { fill(1, 0); saves(); showProfiles(); }, () => { fill(18, 5); progress.players = 4; saves(); showProfiles(); }],
  putters: [() => { fill(0); showWorlds(); openShop(); shopSetTab('putter'); }, () => { fill(18, 5); showWorlds(); openShop(); shopSetTab('putter'); }],
  balls: [() => { fill(0); showWorlds(); openShop(); shopSetTab('ball'); }, () => { fill(18, 5); showWorlds(); openShop(); shopSetTab('ball'); }],
  mulligans: [() => { fill(0); showWorlds(); openShop(); shopSetTab('mull'); }, () => { fill(18, 5); showWorlds(); openShop(); shopSetTab('mull'); }],
  market: [() => { fill(0); showWorlds(); openShop(); shopSetTab('gold'); }, () => { fill(18, 5); showWorlds(); openShop(); shopSetTab('gold'); }],
  hole: [() => { fill(0); at(first() + '-1'); guideBtn.classList.add('show'); }, () => { fill(18, 5); at(hard().key); play.round.strokes = capOf(play.hole) - 1; updateHud(); drawShot({ turn: 2, power: 1 }); play.undo = {}; mulliganN.textContent = progress.mulligans; for (const e of [guideBtn, mulliganBtn, shotPanel]) e.classList.add('show'); }],
  'hole, left hand': [() => { fill(0); setHand('L'); at(first() + '-1'); guideBtn.classList.add('show'); }, () => { fill(18, 5); at(hard().key); setHand('L'); guideBtn.classList.add('show'); mulliganBtn.classList.add('show'); }],
  'hole with a mode': [() => { fill(0); practiceMode = true; at(first() + '-1'); practiceMode = false; guideBtn.classList.add('show'); }, () => { fill(0); startParty(4, first()); still(); guideBtn.classList.add('show'); }],
  introduction: [() => { fill(0); goHole(first() + '-1'); loopPaused = true; clearTimeout(holeBanner._t); renderFrame(0); }, () => { fill(18, 5); goHole(hard().key); loopPaused = true; clearTimeout(holeBanner._t); renderFrame(0); }],
  'result, under par': [() => { fill(0); at(first() + '-1'); sunk(1); }, () => { fill(18, 5); at(hard().key); sunk(hard().par - 1); doneTok.classList.add('show'); doneCoins.querySelector('.n').textContent = '+999'; }],
  'result, over par': [() => { fill(0); at(first() + '-2'); sunk(play.hole.par); }, () => { fill(18, 5); at(hard().key); sunk(capOf(play.hole)); }],
  'passing on': [() => { fill(0); round(2, [1]); }, () => { fill(0); round(4, [2, 3, 4]); }],
  leaderboard: [() => { fill(0); round(4, [1, 2, 3, 4]); }, () => { fill(0); round(4, [1, 9, 9, 10], 9); }],
  'leaderboard of two': [() => { fill(0); round(2, [1, 1]); }, () => { fill(0); round(2, [9, 10], 9); }],
  'party card': [() => { fill(0); round(4, [], -1); showCard(first()); }, () => { fill(0); round(4, [], 9); showCard(first()); }],
  'party card of two': [() => { fill(0); round(2, [], 0); showCard(first()); }, () => { fill(0); round(2, [], 9); showCard(first()); }],
};

/* in the page: putting a screen up, and what is measured on it */
const setUp = () => {
  const g = window, real = heroStart;
  heroStart = (c, w, h, o) => real(c, Math.round(w / 2), Math.round(h / 2), Object.assign({}, o, { n: 2 }));
  stepFrame = () => 0; wantStills = () => {};   /* nothing moves between two pictures but what is asked to, and no window's photograph arrives */
  g.first = () => playable()[0];
  /* the longest numbers a hole has: two figures, par 5 */
  g.hard = () => Object.values(WORLDS).flatMap(w => w.holes).find(h => h.par === 5 && /-1\d$/.test(h.key) && !h.key.startsWith(first() + '-'));
  g.clearAll = () => { endParty(); practiceMode = false; for (const e of [settings, tracker, guideBtn, mulliganBtn, shotPanel, holeBanner, holeDone, partyDone, partyPass]) e.classList.remove('show'); };
  /* a save with n holes of the first course played, each `by` over its par (within its limits), and purses to match */
  g.fill = (n, by = 0) => { clearAll(); progress = freshProgress(); repairExtras(progress); shopRepair(progress); setHand('R');
    WORLDS[first()].holes.slice(0, n).forEach(h => { progress.holes[h.key] = { best: Math.max(1, Math.min(capOf(h), h.par + by)), stars: 3 }; });
    progress.mulligans = n > 9 ? 999 : 0; progress.coins = n > 9 ? 9999999 : 0;
    if (n > 9) { for (const w of WORLD_ORDER.flatMap(coursesOf)) { if (!progress.worlds.includes(w)) progress.worlds.push(w); if (w !== first()) for (const h of WORLDS[w].holes) { progress.holes[h.key] = { best: h.par, stars: 3 }; progress.lost[h.key] = 1; } }
      const last = hard(); delete progress.holes[last.key]; progress.daily = { d: dayStr(), best: 1, streak: 365 }; }
    saveProgress(); updatePlayers(); };
  g.nine = by => { WORLDS[BONUS].holes.forEach(h => { progress.holes[h.key] = { best: Math.max(1, Math.min(capOf(h), h.par + by)), stars: 3 }; }); };
  g.saves = () => { for (const n of [1, 2, 3]) localStorage.setItem(slotKey(n), JSON.stringify(progress)); };
  g.still = () => { play.intro = null; holeBanner.classList.remove('show'); loopPaused = true; snapCamera(); renderFrame(0); };
  g.at = key => { goHole(key); still(); };
  g.rested = () => { homeWait = 0; for (let i = 0; i < 90 && !homeRest; i++) homeFrame(1); stood(); };
  g.stood = () => { while (castDue(0)) { castRest = 0; castTake(0); } castFrame(1); };
  g.sunk = n => { play.phase = 'sunk'; play.round.score = play.round.strokes = n; finishHole(true); for (let i = 0; i < 90 && doneState !== 'on'; i++) doneFrame(1); stood(); };
  /* a party of n on the first course: every hole before the last already scored `by` over par, then these scores on this one */
  g.round = (n, scores, by) => { startParty(n, first()); const hs = WORLDS[first()].holes, last = hs[hs.length - 1];
    if (by !== undefined) { hs.forEach(h => { party.scores[h.key] = Array.from({ length: n }, (_, p) => Math.max(1, Math.min(capOf(h), h.par + by - (p ? 0 : 1)))); }); if (scores.length) { delete party.scores[last.key]; goHole(last.key); } }
    still(); for (const s of scores) { play.phase = 'done'; partyFinish(s); if (scores.indexOf(s) >= 0 && party.turn && partyPass.classList.contains('show') && Object.keys(party.scores[play.key]).length < scores.length) partyGo(); } still(); };

  const R = () => stage.getBoundingClientRect();
  g.box = e => { const s = R(), r = e.getBoundingClientRect(); return [r.left - s.left, r.top - s.top, r.right - s.left, r.bottom - s.top].map(v => v / stageScale); };
  g.seen = e => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
  g.topmost = () => [settings, tracker, partyPass, partyDone, holeDone].find(e => e.classList.contains('show') && seen(e)) || document.getElementById(currentScene);
  g.nameOf = e => e.id || (e.closest('[id]') || stage).id + ' ' + (e.className || e.tagName) + [...topmost().querySelectorAll('.' + (e.className.split && e.className.split(' ')[0] || 'x'))].indexOf(e);
};

/* the boxes: edges, rows, segments, hairlines, targets, overlaps */
const boxes = () => {
  const bad = [], near = (a, b) => Math.abs(a - b) < 0.6, root = topmost(), all = s => [...root.querySelectorAll(s)].filter(seen), out = {};
  const say = (e, why) => bad.push(nameOf(e) + ' ' + why), at = b => b.map(v => Math.round(v * 10) / 10).join();
  const plates = all('.btn, .plate, .bar, .sheet, .where, .pc, .node, .nine, #partyRows, .rk, #cardSum, #shopStage, #shopTabs').filter(e => !e.parentElement.closest('.plate, .bar, #cardRow > .nine, #shopStage, .pc') && getComputedStyle(e).position !== 'static' || e.matches('.node, .rk, .nine'));
  for (const e of plates) { const b = out[nameOf(e)] = box(e), inSheet = e.closest('.sheet') && !e.matches('.sheet');
    if (e.matches('.sheet')) { if (!near(b[0] + b[2], 1200) || !near(b[1] + b[3], 700)) say(e, 'is off the middle: ' + at(b)); continue; }
    if (inSheet || e.matches('#pinTag, .pill')) continue;
    if (b[0] < 23.5 || b[2] > 1176.5 || b[1] < 23.5 || b[3] > 676.5) say(e, 'is past the edge: ' + at(b));
    if (b[1] < 112 && !(near(b[1], 24) && near(b[3], 112))) say(e, 'is off the top row: ' + at(b));
    if (e.matches('.bar') && !(near(b[1], 572) && near(b[3], 676) && (e.matches('.slotBar') || near(b[0], e.id === 'shopPager' ? 456 : 24) && near(b[2], 1176)))) say(e, 'is off the bar\'s place: ' + at(b));
  }
  /* neighbours: apart by 8 or 16, never over each other */
  const list = plates.filter(e => !e.matches('.sheet, .nine:has(.node), #pinTag') && !(e.closest('.sheet')));
  list.forEach((e, i) => list.slice(i + 1).forEach(f => { if (e.contains(f) || f.contains(e)) return; const a = box(e), b = box(f), x = Math.max(a[0], b[0]) - Math.min(a[2], b[2]), y = Math.max(a[1], b[1]) - Math.min(a[3], b[3]);
    if (x < -0.5 && y < -0.5) say(e, 'lies over ' + nameOf(f)); const gap = x > -0.5 && y < -0.5 ? x : y > -0.5 && x < -0.5 ? y : 99; if (gap < 23.5 && !near(gap, 8) && !near(gap, 16)) say(e, `is ${gap.toFixed(1)} from ${nameOf(f)}`); }));
  /* segments fill their plate, end to end, and a hairline stands on each boundary */
  for (const p of all('.bar, .plate')) { const segs = [...p.children].filter(e => seen(e) && e.matches('.sg, .go, .btn, .lab')); if (segs.length < 2) continue;
    const tall = getComputedStyle(p).flexDirection === 'column', [s, t] = tall ? [1, 3] : [0, 2], P = box(p); segs.forEach((e, i) => { const b = box(e), from = i ? box(segs[i - 1])[t] : P[s]; if (!near(b[s], from)) say(e, `starts ${(b[s] - from).toFixed(1)} off its boundary`); if (i === segs.length - 1 && !near(b[t], P[t])) say(e, 'leaves a strip'); });
    segs.slice(1).forEach(e => { const h = getComputedStyle(e, '::before'); if (h.content !== 'none' && h.display !== 'none' && !e.matches('.go') && h[tall ? 'top' : 'left'] !== '-1px') say(e, 'has its hairline off the boundary: ' + h.left); }); }
  /* equal cells: the kinds that must match */
  for (const s of ['.node', '.wcard', '.cnode:not(.now)', '.pcard', '.thumb', '.rk', '.sw > .pn', '.sw.duo > span', '#setHands > button', '#shopTabs > button', '#hudBug > .lab', '#trackTotals > .sg', '.tc', '.sc.hd:not(.lb, .sub)', '.sc.hd.sub', '#cardFeats > .ft', '#partyPassRow > .sg']) { const w = [...new Set(all(s).map(e => { const b = box(e); return Math.round((b[2] - b[0]) * 2) / 2; }))]; if (w.length > 1) bad.push(`${s} are ${w.join(' and ')} wide`); }
  /* under a thumb */
  const taps = all('button').filter(e => e.id !== 'partyPass' && !e.classList.contains('act'));
  for (const e of taps) { const b = box(e); if (Math.min(b[2] - b[0], b[3] - b[1]) < 87.5) say(e, 'is a small target: ' + at(b)); }
  taps.forEach((e, i) => taps.slice(i + 1).forEach(f => { const a = box(e), b = box(f), x = Math.max(a[0], b[0]) - Math.min(a[2], b[2]), y = Math.max(a[1], b[1]) - Math.min(a[3], b[3]), one = e.closest('.plate, .bar, .sw') === f.closest('.plate, .bar, .sw') && e.closest('.plate, .bar, .sw'); if (Math.max(x, y) < (one ? -0.6 : 7.4)) say(e, `is ${Math.max(x, y).toFixed(1)} from ${nameOf(f)}, both to press`); }));
  /* the corners: back and home top left, the bar's main end at the right (home's at the left) */
  const go = all('.bar > .go')[0]; if (go && root.id !== 'profiles') { const b = box(go); if (root.id === 'title' ? !near(b[0], 24) : !near(b[2], 1176)) say(go, 'is not in its corner'); }
  const back = all('#homeBtn, #mapBack, #worldBack, #worldsHome, #profilesBack, #shopBack')[0]; if (back && at(box(back)) !== '24,24,112,112') say(back, 'is not top left');
  /* number and character: one ground line, 8 clear of the bar and the top row, over no control */
  const acts = all('.act').filter(e => currentScene === 'title' || currentScene === 'hole').map(e => box(e)); if (acts.length) { const feet = [cast[0].y, cast[cast.length - 1].y]; if (Math.max(...feet) - Math.min(...feet) > 2) bad.push('the cast stands on ' + feet.join()); for (const b of acts) if (b[1] < 120 || b[3] > 564) bad.push('the cast reaches ' + at(b)); }
  if (currentScene === 'hole' && seen(holeDone) && !(doneFx.compareDocumentPosition(holeDone.querySelector('.bar')) & 4)) bad.push('the confetti is over the bar');
  return { bad, out };
};

/* the cells whose ink must be centred, and where their middle is: a slanted end's is its middle width */
const cells = () => {
  const root = topmost(), all = s => [...root.querySelectorAll(s)].filter(e => seen(e) && e.textContent.trim() + e.innerHTML.includes('<svg') && !e.closest('.locked, [data-off]')), out = [];
  /* a thousands comma hangs under the line: those are measured across only (the same cell's short numbers have been measured both ways) */
  const add = (e, how = 'xy', pad = 0) => { if (e.textContent.includes(',') || e.querySelector('.th')) how = 'x'; const b = box(e), cut = e.matches('.goL') ? -16.5 : e.matches('.goR') ? 16.5 : 0; out.push({ name: nameOf(e), how, own: e.matches('.vs'), b, x: (b[0] + b[2] + cut) / 2, y: (b[1] + b[3]) / 2, pad, tri: e.children.length === 1 && !e.textContent.trim() && !!e.querySelector(':scope > .tri') }); };
  for (const e of all('.bar .sg, .bar > .go, .plate > .sg, .plate > .btn, .btn')) if (!e.matches('.run') && !e.querySelector(':scope > :is(.tk, .sg, .ft)') && e.id !== 'shopDots') add(e, 'xy', e.matches('.sg') ? 4 : 0);
  for (const e of all('.sw > button, .sw > span, .sc:not(.lb), .sc.lb, .prow > *:not(.s), .prow .mk, .tt, .ft, .node .mk, .vs, .pball b')) add(e);
  for (const e of all('#hudBug > .lab')) add(e.children[0], 'x'), add(e.children[1], 'x');
  for (const e of all('.lab:not(.row)')) if (getComputedStyle(e).alignItems === 'center') { const b = box(e), l = parseFloat(getComputedStyle(e).paddingLeft); for (const k of [0, 1]) { const c = box(e.children[k]); out.push({ name: nameOf(e) + (k ? ' number' : ' label'), how: 'x', b: [b[0] + l - 8, c[1], b[2] + 8, c[3]], x: (b[0] + l + b[2]) / 2, y: 0, pad: 0 }); } }
  for (const e of all('.where > *, #homeAt > *, #cardSum > *, .where').filter(e => !e.matches('.lab, #homeAt'))) add(e, 'y');
  return out;
};
/* a score's own cell is measured by its number, its plate left in both pictures: a dark plate's edge is lost on a dark sky */
const BLANK = '#stage * { color: transparent !important; }';
const HIDE = `#stage * { color: transparent !important; } #stage svg:not(#sprite), #stage .lay, #stage .pball, #stage .mk::before, #stage .mk::after, #stage .vs::before, #stage .swatches, #stage .tk { opacity: 0 !important; }`;

(async () => {
  const { browser, page, errors } = await open('', { reducedMotion: 'reduce', viewport: { width: 1200, height: 700 }, scale: 2 });
  await page.evaluate(() => localStorage.clear()); await page.evaluate(setUp);
  const only = process.env.PUTTX_ONLY && process.env.PUTTX_ONLY.split(',');
  const ink = async () => {
    const list = await page.evaluate(cells), shot = async () => { await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); return (await page.screenshot({ timeout: 120000 })).toString('base64'); }, full = await shot(), hide = await page.addStyleTag({ content: HIDE }), bare = await shot();
    await hide.evaluate(e => e.remove());
    const blank = await page.addStyleTag({ content: BLANK }), plate = list.some(c => c.own) ? await shot() : bare; await blank.evaluate(e => e.remove());
    return page.evaluate(async ([list, a, b, o]) => {
      const load = async s => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); return x; };
      const A = await load(a), B = await load(b), O = await load(o), bad = [], k = A.canvas.width / innerWidth * stageScale, off = stage.getBoundingClientRect(), dpr = A.canvas.width / innerWidth;
      for (const c of list) { const x0 = Math.max(0, Math.round(off.left * dpr + c.b[0] * k)), y0 = Math.max(0, Math.round(off.top * dpr + c.b[1] * k)), w = Math.round((c.b[2] - c.b[0]) * k), h = Math.round((c.b[3] - c.b[1]) * k); if (w < 2 || h < 2) continue;
        const p = A.getImageData(x0, y0, w, h).data, q = (c.own ? O : B).getImageData(x0, y0, w, h).data; let l = w, r = -1, t = h, u = -1;
        for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 90) { const x = (i >> 2) % w, y = Math.floor((i >> 2) / w); l = Math.min(l, x); r = Math.max(r, x + 1); t = Math.min(t, y); u = Math.max(u, y + 1); }
        if (r < 0) { bad.push(c.name + ' is empty'); continue; }
        const mx = c.b[0] + (c.tri ? l + (r - l) / 3 : (l + r) / 2) / k - c.x, my = c.b[1] + (t + u) / 2 / k - c.y;
        if (c.how.includes('x') && Math.abs(mx) > 1.05) bad.push(`${c.name} is ${mx.toFixed(1)} off across`); if (c.how.includes('y') && Math.abs(my) > 1.05) bad.push(`${c.name} is ${my.toFixed(1)} off down`);
        if (c.pad && (l / k < c.pad || (w - r) / k < c.pad)) bad.push(`${c.name} is full: ${(l / k).toFixed(1)} and ${((w - r) / k).toFixed(1)} left`); }
      return { bad, n: list.length };
    }, [list, full, bare, plate]);
  };
  /* a picture can be taken before the page is all painted: what is off is measured again, and what is really off stays off */
  const inked = async () => { let d = await ink(); for (let i = 0; i < 2 && d.bad.length; i++) d = await ink(); return d; };
  const put = async f => { await page.evaluate(f => { (0, eval)('(' + f + ')')(); for (const a of document.getAnimations()) { try { a.finish(); } catch (e) { /* endless */ } } }, f.toString()); await page.waitForTimeout(30); };
  const seen = {};
  for (const [name, sizes] of Object.entries(SCREENS)) {
    if (only && !only.includes(name)) continue;
    const at = [];
    for (const [i, how] of sizes.entries()) {
      await put(how); const b = await page.evaluate(boxes), d = await inked(), what = i ? 'largest' : 'smallest';
      check(`${name}, ${what} numbers: every box in its place, no overlap, 88 px targets`, b.bad.length === 0, b.bad.slice(0, 12).join('; '));
      check(`${name}, ${what} numbers: what is drawn is centred within 1`, d.n > 0 && d.bad.length === 0, d.bad.slice(0, 12).join('; ') || d.n + ' cells');
      at.push(b.out);
    }
    const moved = Object.keys(at[0]).filter(k => at[1][k] && !/pinTag|where/i.test(k) && at[0][k].some((v, i) => Math.abs(v - at[1][k][i]) > 0.6)).map(k => `${k} ${at[0][k].map(Math.round)} to ${at[1][k].map(Math.round)}`);
    check(`${name}: no box moves when its numbers grow`, moved.length === 0, moved.join('; '));
    seen[name] = at[1];
  }
  /* the stage is one picture, scaled: a phone and a tablet have every box in the same place, whole and in the middle */
  for (const [what, width, height] of [['a phone', 844, 390], ['a tablet', 1024, 768]]) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(80); const bad = [];
    /* a busy machine hands the page its new size late; a stage that never takes it still fails below */
    await page.waitForFunction(w => innerWidth === w && Math.abs(stage.getBoundingClientRect().left + stage.getBoundingClientRect().right - w) < 1 && stage.getBoundingClientRect().width <= w + 1, width, { timeout: 5000 }).catch(() => {});
    for (const [name, sizes] of Object.entries(SCREENS)) { if (only && !only.includes(name) || /result|home/.test(name)) continue; await put(sizes[1]); const b = await page.evaluate(boxes), s = await page.evaluate(() => { const r = stage.getBoundingClientRect(); return Math.abs(r.left + r.right - innerWidth) < 1 && Math.abs(r.top + r.bottom - innerHeight) < 1 && r.width <= innerWidth + 1 && r.height <= innerHeight + 1; });
      if (!s) bad.push(name + ': the stage is cut or off the middle'); bad.push(...b.bad.map(x => name + ': ' + x)); for (const k in b.out) if (seen[name][k] && !/pinTag/.test(k) && b.out[k].some((v, i) => Math.abs(v - seen[name][k][i]) > 0.8)) bad.push(`${name}: ${k} has moved`); }
    check(`${what}: the same boxes in the same places`, bad.length === 0, bad.slice(0, 12).join('; '));
  }
  /* where a hole is: its par stays put from hole 1 to hole 18 */
  const par = await page.evaluate(() => { endParty(); at(first() + '-1'); sunk(2); return [1, 9, 10, 18].map(n => { doneWhere.innerHTML = whereNow(first() + '-' + n); return box(doneWhere.lastChild)[0].toFixed(1); }); });
  check('the par beside a hole\'s number stands still from hole 1 to 18', new Set(par).size === 1, par.join());
  check('no console errors', errors.length === 0, errors.join(' | '));
  await browser.close();
  done();
})().catch(e => { console.error(e); process.exit(1); });
