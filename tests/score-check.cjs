/* score-check (browser): scores exactly as golf's scoreboards write them (docs/design/glass/spec.md). E for even and no
   plus-or-minus anywhere, the marks round a score, a paper scorecard whose OUT and IN make its TOT, a leaderboard with T for a
   shared place, and SHOT: 1 on the tee, 1 while that ball rolls, 2 once it has stopped. Labels are whole words from one short list. */
'use strict';
const fs = require('fs');
const path = require('path');
const { LABELS, check, done, open, visibleLetters } = require('./lib.cjs');
const ROOT = path.resolve(__dirname, '..');

(async () => {
  const written = ['src/shell.html', 'src/game.js', 'src/shop.js', 'src/gear.js', 'src/cast.js'].filter(f => /\u00b1|\\u00b1|&plusmn;/i.test(fs.readFileSync(path.join(ROOT, f), 'utf8')));
  check('no plus-or-minus sign in any source', written.length === 0, written.join());

  const { browser, page, errors } = await open();
  /* against par, on its chip and read aloud */
  const vs = await page.evaluate(() => { const box = document.createElement('div'); stage.append(box);
    const out = [-3, -1, 0, 1, 12].map(d => { box.innerHTML = chip(d); const e = box.firstChild; return [e.textContent, e.getAttribute('aria-label'), getComputedStyle(e, '::before').backgroundColor].join('|'); });
    box.remove(); return out; });
  const RED = 'rgb(200, 16, 46)', INK = 'rgb(13, 14, 16)';
  check('against par: a true minus on red, E and a plus on ink, said in words', vs.join() === [`\u22123|3 under|${RED}`, `\u22121|1 under|${RED}`, `E|even par|${INK}`, `+1|1 over|${INK}`, `+12|12 over|${INK}`].join(), vs.join());

  /* the marks, drawn: how many lines, round or square, and whether it is filled */
  const marks = await page.evaluate(() => { const box = document.createElement('div'), out = {}; stage.append(box);
    for (let par = 2; par <= 5; par++) for (let score = 1; score <= 7; score++) {
      box.innerHTML = mark(score, par); const e = box.firstChild, line = p => { const s = getComputedStyle(e, p); return s.content === 'none' ? '' : s.borderRadius === '50%' ? 'o' : '#'; }, a = getComputedStyle(e, '::before');
      out[par + ':' + score] = line('::before') + line('::after') + (a.content !== 'none' && a.backgroundColor === 'rgb(255, 200, 61)' ? '*' : '') + (getComputedStyle(e).color === 'rgb(255, 255, 255)' ? '' : 'i');
    }
    box.remove(); return out; });
  const wrong = [];
  for (let par = 2; par <= 5; par++) for (let score = 1; score <= 7; score++) {
    const d = score - par, want = (d <= -2 ? 'oo' : d === -1 ? 'o' : d === 0 ? '' : d === 1 ? '#' : '##') + (score === 1 ? '*i' : '');
    if (marks[par + ':' + score] !== want) wrong.push(`${score} on a par ${par}: ${marks[par + ':' + score]} not ${want}`);
  }
  check('marks for 1 to 7 on pars 2 to 5: a circle, two circles, nothing, a square, two squares; a hole in one filled', wrong.length === 0, wrong.join());

  /* the shot being played */
  const shots = await page.evaluate(() => {
    const out = {}; goHole(playable()[0] + '-1'); play.intro = null; holeBanner.classList.remove('show'); loopPaused = true;
    out.tee = hudShotN.textContent + '/' + play.phase; beginPutt(play.aim, 0.35); advance(1 / 60); for (let i = 0; i < 20 && play.phase !== 'roll'; i++) advance(1 / 60);
    out.rolling = hudShotN.textContent + '/' + play.phase; for (let i = 0; i < 1200 && play.phase === 'roll'; i++) advance(1 / 60);
    out.stopped = hudShotN.textContent + '/' + play.round.strokes; out.said = hudBug.getAttribute('aria-label'); out.par = play.hole.par;
    play.ball = newBall(play.hole, play.hole.cup[0], play.hole.cup[1] - 0.2); beginPutt(0, 0); for (let i = 0; i < 400 && !play.round.done; i++) advance(1 / 60);
    updateHud(); out.sunk = hudShotN.textContent + '/' + play.round.score; return out; });
  check('SHOT is 1 on the tee, 1 while that ball rolls, 2 once it has stopped, and stays with the one that drops', shots.tee === '1/aim' && shots.rolling === '1/roll' && shots.stopped === '2/1' && shots.sunk === '2/2', JSON.stringify(shots));
  check('hole, par and shot are read aloud in words', shots.said === `hole 1, par ${shots.par}, shot 2`, shots.said);

  /* the paper card */
  const card = await page.evaluate(() => {
    const c = playable()[0], hs = WORLDS[c].holes, out = {};
    hs.forEach((h, i) => { progress.holes[h.key] = { best: Math.max(1, h.par + [-1, 0, 1, 2, 0][i % 5]), stars: 1 }; }); showCard(c);
    const rows = [...cardRow.children].map(n => { const cols = getComputedStyle(n).gridTemplateColumns.split(' ').length, tops = {}; for (const e of n.querySelectorAll('.sc:not(.badge)')) (tops[Math.round(e.getBoundingClientRect().top)] = tops[Math.round(e.getBoundingClientRect().top)] || []).push(e.textContent); return { cols, rows: Object.values(tops) }; });
    out.out = rows[0].rows; out.in = rows[1].rows; out.par = hs.map(h => h.par); out.best = hs.map(h => progress.holes[h.key].best); out.total = cardTotal.textContent; out.diff = cardDiff.textContent; out.where = rel(out.best.reduce((a, b) => a + b) - out.par.reduce((a, b) => a + b));
    return out; });
  const add = l => l.reduce((a, b) => a + Number(b), 0), F = card.out, B = card.in, last = l => Number(l[l.length - 1]);
  check('the card reads as a paper one: HOLE, PAR and the score, 1 to 9 and OUT over 10 to 18, IN and TOT', F[0].join() === 'HOLE,1,2,3,4,5,6,7,8,9,OUT' && B[0].join() === 'HOLE,10,11,12,13,14,15,16,17,18,IN,TOT' && F[1][0] === 'PAR' && B[1][0] === 'PAR'
    && F[1].slice(1, 10).concat(B[1].slice(1, 10)).join() === card.par.join() && F[2].slice(1, 10).concat(B[2].slice(1, 10)).join() === card.best.join(), JSON.stringify(card));
  check('OUT and IN add up their nines and make TOT, for par and for the score', [1, 2].every(r => add(F[r].slice(1, 10)) === last(F[r]) && add(B[r].slice(1, 10)) === Number(B[r][10]) && last(F[r]) + Number(B[r][10]) === last(B[r])) && card.total === B[2][11] && card.diff === card.where, JSON.stringify([F[1], F[2], B[1], B[2], card.total, card.diff]));
  const even = await page.evaluate(() => { const c = playable()[0]; WORLDS[c].holes.forEach(h => { progress.holes[h.key] = { best: h.par, stars: 2 }; }); showCard(c); const out = [cardDiff.textContent, cardRow.querySelectorAll('.mk.o, .mk.b, .mk.d, .mk.e').length]; showMap(c); return out.concat(mapSum.querySelector('.vs').textContent); });
  check('a level round reads E on the card and the map, with no mark on it', even.join() === 'E,0,E', even.join());

  /* the leaderboard, on every hole and at the end */
  const board = await page.evaluate(() => {
    const read = () => ({ head: [...partyRows.querySelectorAll('.top > *')].map(e => e.textContent).join('|'), rows: [...partyRows.querySelectorAll('.prow:not(.top)')].map(r => [...r.children].slice(0, 5).map(e => e.textContent).join(' ')) });
    const c = playable()[0], hs = WORLDS[c].holes, out = {}; startParty(4, c); play.intro = null; loopPaused = true;
    for (const s of [3, 2, 3, 4]) { play.phase = 'done'; partyFinish(s); partyGo(); } out.one = read(); out.par = play.hole.par;
    hs.slice(0, 17).forEach(h => { party.scores[h.key] = [h.par, h.par, h.par - 1, h.par + 1]; }); partyDone.classList.remove('show'); goHole(hs[17].key); party.order = [0, 1, 2, 3]; party.turn = 0; play.intro = null;
    for (const d of [0, 0, 0, 1]) { play.phase = 'done'; partyFinish(play.hole.par + d); partyGo(); } out.last = read(); out.total = hs.reduce((a, h) => a + h.par, 0);
    partyNext(); out.card = [...cardRanks.querySelectorAll('.rk')].map(r => [r.querySelector('.r').textContent, r.querySelector('.pball').textContent, r.querySelector('.vs').textContent, ...[...r.querySelectorAll('.lab')].map(l => l.textContent)].join(' '));
    /* a hole nobody has played yet is blank, and adds nothing */
    delete party.scores[hs[17].key]; delete party.scores[hs[0].key]; showCard(c); const me = [...cardRow.children].map(n => [...n.querySelectorAll('.sc.me:not(.sub)')].map(e => e.textContent)); out.blank = [me[0][0], me[1][8], me[0][1]].join('|'); out.b = String(hs[1].par); endParty(); showMap(c); return out; });
  const p = board.par, t = board.total, m = d => (d < 0 ? '\u2212' + -d : d ? '+' + d : 'E');
  check('a leaderboard: place, player, against par, thru, total, the lowest first, and a shared place wears a T', board.one.head === '|||THRU|TOT|HOLE1' && board.one.rows.join() === [`1 2 ${m(2 - p)} 1 2`, `T2 1 ${m(3 - p)} 1 3`, `T2 3 ${m(3 - p)} 1 3`, `4 4 ${m(4 - p)} 1 4`].join(), JSON.stringify(board.one));
  check('after the last hole THRU is F', board.last.rows.join() === [`1 3 \u221217 F ${t - 17}`, `T2 1 E F ${t}`, `T2 2 E F ${t}`, `4 4 +18 F ${t + 18}`].join(), JSON.stringify(board.last));
  check('the card\'s leaderboard says the same', board.card.join() === [`1 3 \u221217 THRUF TOT${t - 17}`, `T2 1 E THRUF TOT${t}`, `T2 2 E THRUF TOT${t}`, `4 4 +18 THRUF TOT${t + 18}`].join(), JSON.stringify(board.card));
  check('an unplayed hole is blank', board.blank === '||' + board.b, board.blank);

  /* HOLE and PAR wherever a hole is named, and never a word that is not on the list */
  const named = await page.evaluate(() => {
    const out = {}, labs = e => [...e.querySelectorAll('.lab')].map(l => l.textContent).join(), c = playable()[0], k = c + '-3', h = holeAt(k); progress.holes = {}; for (const x of WORLDS[c].holes.slice(0, 2)) progress.holes[x.key] = { best: 2, stars: 2 };
    showTitle(); out.home = labs(homeAt); showMap(c); out.map = labs(holePath.children[0].children[2]); out.tee = labs(teeBtn); goHole(k); out.banner = labs(holeBanner); out.hud = labs(hudBug);
    play.intro = null; loopPaused = true; play.phase = 'sunk'; play.round.score = play.round.strokes = h.par; finishHole(true); out.done = labs(doneWhere); out.next = labs(doneNext); out.diff = doneDiff.textContent; showMap(c); out.par = h.par; return out; });
  const P = named.par;
  check('a hole is HOLE and a par is PAR on home, the map, the banner, the HUD and the result', named.home === `HOLE3,PAR${P}` && named.map === `PAR${P}` && named.tee === 'HOLE3' && named.banner === `HOLE3,PAR${P}` && named.hud === `HOLE3,PAR${P},SHOT1` && named.done === `HOLE3,PAR${P}` && named.next === 'HOLE4' && named.diff === 'E', JSON.stringify(named));
  const other = await visibleLetters(page);
  check('the labels are these and nothing else', LABELS.join() === 'HOLE,PAR,SHOT,OUT,IN,TOT,THRU,FT,E,F,T1,T2,T3' && other.length === 0, other.join());

  check('no console errors', errors.length === 0, errors.join(' | '));
  await browser.close();
  done();
})().catch(e => { console.error(e); process.exit(1); });
