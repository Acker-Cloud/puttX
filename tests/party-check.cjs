/* party-check (browser): pass and play. The options sheet's 1 to 4 segment says how many play, the
   choice is kept in the save, and a count badge on the map (and beside a profile's carry-on button)
   shows it and opens the sheet; with 2 or more, starting a course tees off the party; each player plays the hole out in turn with their own ball colour, and the hand-over waits for a tap,
   showing who has putted, who is up and who waits; the hole's scoreboard crowns the best score and the
   honour passes to it; nothing is saved (no stars, coins or mulligans); the
   course ends on a scorecard with a row per player and a crown; leaving ends the party. No words
   and no small targets anywhere along the way. */
'use strict';
const { check, done, open, fresh, URL, visibleLetters, smallTargets } = require('./lib.cjs');
const tap = (page, id) => page.evaluate(i => document.getElementById(i).click(), id);
/* sink the ball from 20 cm short of the cup after `extra` wasted strokes */
const sink = extra => `(() => { loopPaused = true; play.round.strokes += ${extra}; const h = play.hole, x = h.cup[0], z = h.cup[1] - 0.2;
  play.ball = newBall(h, x, z); beginPutt(Math.atan2(h.cup[0] - x, h.cup[1] - z) * 180 / Math.PI, 0);
  for (let i = 0; i < 400 && play.phase !== 'done'; i++) advance(1 / 60); })()`;
const clean = async (page, what) => {
  const words = await visibleLetters(page), small = await smallTargets(page);
  check(`${what}: no words, no small targets`, words.length === 0 && small.length === 0, JSON.stringify({ words, small }));
};

(async () => {
  const { browser, page, errors } = await open();
  await fresh(page, '?map');
  const solo = await page.evaluate(() => { showMap(playable()[0]); return { players: progress.players, badge: partyBtn.querySelector('.cnt').textContent, shown: partyBtn.getClientRects().length > 0 }; });
  check('a fresh save is one player, and the map says so', solo.players === 1 && solo.badge === '1' && solo.shown, JSON.stringify(solo));
  await tap(page, 'partyBtn');
  check('the count badge opens the options, which offer 1 to 4 players', await page.evaluate(() => settings.classList.contains('show') && [1, 2, 3, 4].every(i => document.getElementById('partyN' + i).getClientRects().length)
    && partyN1.classList.contains('on') && settings.querySelectorAll('.pn.on').length === 1 && !document.getElementById('partyPick')));
  await clean(page, 'options');
  /* the scrim really covers the map and the sheet's buttons really take the tap */
  const hit = await page.evaluate(() => ['partyN1', 'partyN2', 'partyN3', 'partyN4', 'soundBtn', 'neonSet', 'handR', 'handL', 'setClose'].filter(id => { const r = document.getElementById(id).getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !e || !e.closest('#' + id); }));
  check('every option is on top and tappable', hit.length === 0, hit.join());
  await tap(page, 'partyN4');
  await page.goto(URL + '?map'); await page.waitForFunction(() => window.booted === true);
  const four = await page.evaluate(() => { showMap(playable()[0]); return { n: progress.players, badge: partyBtn.querySelector('.cnt').textContent, on: partyN4.classList.contains('on'), locks: holePath.querySelectorAll('.lock').length }; });
  check('the count survives a reload, on the badge and in the options, and no hole looks locked', four.n === 4 && four.badge === '4' && four.on && four.locks === 0, JSON.stringify(four));
  await clean(page, 'party map');
  /* a profile saved at four players says so beside carry on, and carry on tees the party off */
  const prof = await page.evaluate(() => {
    const k = playable()[0]; recordHole(progress, k + '-1', 2, 2); saveProgress(); showProfiles();
    const who = profileRow.querySelector('.who'), out = { badge: who && who.querySelector('.cnt').textContent };
    if (who) { who.click(); out.opens = settings.classList.contains('show'); setClose.click(); }
    profileRow.querySelector('.cont').click();
    Object.assign(out, { on: party.on, n: party.n, key: play.key });
    homeBtn.click(); progress = freshProgress(); repairExtras(progress); shopRepair(progress); setPlayers(1); showMap(k);
    return out;
  });
  check('a profile set to four shows the count, opens the options from it, and carries on as a party', prof.badge === '4' && prof.opens && prof.on && prof.n === 4 && /-1$/.test(prof.key), JSON.stringify(prof));

  /* a new profile that has only ever played a party still says so: the count, and a carry on that tees the party off */
  const only = await page.evaluate(() => {
    const k = playable()[0], home = slot, cards = () => profileRow.querySelectorAll('.pcard'), out = {};
    showProfiles(); out.plus = cards()[1].classList.contains('empty'); cards()[1].click(); out.solo = play.key + '/' + party.on; homeBtn.click();
    partyBtn.click(); partyN4.click(); setClose.click(); holePath.querySelectorAll('.node')[0].click(); out.party = party.on; homeBtn.click();
    out.holes = Object.keys(progress.holes).length;
    showProfiles(); out.empty = cards()[1].classList.contains('empty'); out.badge = [...profileRow.querySelectorAll('.who .cnt')].map(c => c.textContent).join();
    cards()[1].click(); out.tap = currentScene; showProfiles();
    const go = profileRow.querySelector('[aria-label="carry on with profile 2"]'); if (go) go.click();
    Object.assign(out, { on: party.on, n: party.n, key: play.key, slot }); homeBtn.click();
    /* a count that makes no sense is one player, so that slot is still a new one */
    localStorage.setItem(slotKey(2), JSON.stringify({ ...freshProgress(), players: 9 })); showProfiles(); out.bad = cards()[1].classList.contains('empty');
    eraseSlot(2); useSlot(home); showMap(k);
    return out;
  });
  check('a profile with a party but no holes of its own shows its count and never starts solo', only.plus && only.party && only.holes === 0 && !only.empty && only.badge === '4' && only.tap === 'worlds'
    && only.on && only.n === 4 && /-1$/.test(only.key) && only.slot === 2 && only.bad, JSON.stringify(only));
  /* the options open over the map, so neon night has to repaint it there */
  const neon = await page.evaluate(() => {
    const look = () => [map.style.background, map.classList.contains('night'), mapBadge.classList.contains('night')].join('|'), day = look();
    partyBtn.click(); neonSet.click(); const night = look(); neonSet.click(); const back = look(); setClose.click();
    return { day, night, back };
  });
  check('neon night chosen over the map repaints its sky and badge, and back', neon.day !== neon.night && /true\|true$/.test(neon.night) && neon.back === neon.day, JSON.stringify(neon));

  await tap(page, 'partyBtn'); await tap(page, 'partyN2'); await tap(page, 'setClose');
  const before = await page.evaluate(() => JSON.stringify(progress));
  check('choosing players starts nothing by itself', await page.evaluate(() => currentScene === 'map' && !party.on && !settings.classList.contains('show') && progress.players === 2));
  await page.evaluate(() => holePath.querySelectorAll('.node')[0].click());
  const s1 = await page.evaluate(() => ({ scene: currentScene, key: play.key, chip: partyChip.classList.contains('show'), p: partyPlayer(), mull: canMulligan() }));
  check('two players: hole 1 opens with player 1 up', s1.scene === 'hole' && /-1$/.test(s1.key) && s1.chip && s1.p === 0, JSON.stringify(s1));
  await page.evaluate(() => { play.intro = null; holeBanner.classList.remove('show'); });
  await clean(page, 'party hole');

  /* player 1 sinks in 1; the pass screen hands over to player 2, whose ball is a different colour */
  await page.evaluate(sink(0));
  const pass = await page.evaluate(() => ({ pass: partyPass.classList.contains('show'), p: partyPlayer(), done: holeDone.classList.contains('show') }));
  check('after player 1 holes out the device passes to player 2 (no result card)', pass.pass && pass.p === 1 && !pass.done, JSON.stringify(pass));
  await clean(page, 'pass screen');
  const wait = await page.evaluate(() => ({ done: [...partyPass.querySelectorAll('.pp.done')].map(e => e.querySelector('.pball').textContent + ':' + e.querySelector('.s').textContent).join(),
    up: [...partyPass.querySelectorAll('.pp.up .pball')].map(e => e.textContent).join(), waiting: partyPass.querySelectorAll('.pp.wait').length }));
  check('the pass screen shows who has putted, with the score, and who is up', wait.done === '1:1' && wait.up === '2' && wait.waiting === 0, JSON.stringify(wait));
  await page.waitForTimeout(3000);
  check('the pass screen waits for a tap: it never moves on by itself', await page.evaluate(() => partyPass.classList.contains('show') && play.phase === 'done'));
  await tap(page, 'partyPass');
  const s2 = await page.evaluate(() => ({ key: play.key, strokes: play.round.strokes, colour: ballMesh.material.color.getHexString(), chip: partyChipBall.textContent }));
  check('player 2 tees off the same hole with their own ball', /-1$/.test(s2.key) && s2.strokes === 0 && s2.colour !== 'ffffff' && s2.chip === '2', JSON.stringify(s2));

  /* player 2 takes 3: player 1 is crowned and keeps the honour */
  await page.evaluate(sink(2));
  const board = await page.evaluate(() => ({ show: partyDone.classList.contains('show'), rows: partyRows.querySelectorAll('.prow:not(.top)').length, crowns: partyRows.querySelectorAll('.crown').length, order: party.order.join() }));
  check('the hole scoreboard lists both players and crowns the best', board.show && board.rows === 2 && board.crowns === 1, JSON.stringify(board));
  check('the best score alone wears the wash', await page.evaluate(() => [...partyRows.querySelectorAll('.prow:not(.top)')].map(r => r.classList.contains('best')).join()) === 'true,false');
  check('the honour goes to the lowest score', board.order === '0,1', JSON.stringify(board));
  await clean(page, 'hole scoreboard');

  /* hole 2: player 2 wins it, so player 2 tees off first on hole 3 */
  await tap(page, 'partyNextBtn');
  const h2 = await page.evaluate(() => ({ key: play.key, p: partyPlayer() }));
  check('next hole starts with the player holding the honour', /-2$/.test(h2.key) && h2.p === 0, JSON.stringify(h2));
  await page.evaluate(sink(3)); await tap(page, 'partyPass'); await page.evaluate(sink(0));
  const h3 = await page.evaluate(() => { partyNextBtn.click(); return { key: play.key, p: partyPlayer(), order: party.order.join() }; });
  check('winning a hole takes the honour', /-3$/.test(h3.key) && h3.p === 1 && h3.order === '1,0', JSON.stringify(h3));

  /* play the course out and check the scorecard */
  const card = await page.evaluate(`(() => {
    for (let guard = 0; guard < 200 && currentScene === 'hole'; guard++) {
      if (partyPass.classList.contains('show')) partyPass.click();
      else if (partyDone.classList.contains('show')) partyNextBtn.click();
      else ${sink(0)};
    }
    return { scene: currentScene, rows: cardRow.querySelectorAll('.sc.lb .pball').length, nines: cardRow.children.length, crown: cardPanel.querySelectorAll('.crown').length === 1, next: getComputedStyle(cardNext).display };
  })()`);
  check('the course ends on a scorecard with a row per player, nine by nine', card.scene === 'card' && card.rows === 2 * card.nines, JSON.stringify(card));
  check('the winner is crowned and the card offers no next course', card.crown && card.next === 'none', JSON.stringify(card));
  /* the wash marks each hole's one best score; every tied hole stays plain */
  const wash = await page.evaluate(() => {
    const hs = WORLDS[party.course].holes, bad = [], cells = [...cardRow.children].flatMap((n, k) => [0, 1].map(p => [...n.querySelectorAll('.sc.me:not(.sub)')].slice(p * 9, p * 9 + 9)));
    hs.forEach((h, i) => { const sc = party.scores[h.key], best = Math.min(...sc), alone = sc.filter(v => v === best).length === 1;
      [0, 1].forEach(p => { const c = cells[Math.floor(i / 9) * 2 + p][i % 9]; if (c.classList.contains('win') !== (alone && sc[p] === best)) bad.push(h.key + '/' + p); }); });
    return { bad, n: cardRow.querySelectorAll('.win').length };
  });
  check('the scorecard washes a hole only where one player alone has its best', wash.bad.length === 0 && wash.n === 2, JSON.stringify(wash));
  /* every cell of the four cards keeps its place: no cell lies over another, or leaves the paper */
  const laid = await page.evaluate(() => {
    const r = [...cardRow.querySelectorAll('.sc')].map(e => [e, e.getBoundingClientRect()]).filter(([, b]) => b.width), box = cardRow.getBoundingClientRect(), bad = [];
    r.forEach(([e, a], i) => {
      if (getComputedStyle(e).position === 'absolute' || a.left < box.left - 1 || a.right > box.right + 1) bad.push(e.className + ' ' + e.textContent);
      for (const [f, b] of r.slice(i + 1)) if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad.push(e.className + ' over ' + f.className);
    });
    return { n: r.length, bad: bad.slice(0, 6) };
  });
  check('the four cards: every cell in its own place', laid.n > 80 && laid.bad.length === 0, JSON.stringify(laid));
  await clean(page, 'party scorecard');
  const after = await page.evaluate(() => JSON.stringify(progress));
  check('a party saves nothing: no stars, coins, mulligans or unlocks', after === before);
  /* a rematch: the same players, the same course, a clean card */
  await tap(page, 'cardAgain');
  const again = await page.evaluate(() => ({ on: party.on, n: party.n, key: play.key, scores: Object.keys(party.scores).length, scene: currentScene, p: partyPlayer() }));
  check('the card offers a rematch: same players, same course, from the first tee', again.on && again.n === 2 && again.scene === 'hole' && /-1$/.test(again.key) && again.scores === 0 && again.p === 0, JSON.stringify(again));
  /* four players, two tied for first: both are first, the next is third, and nobody alone is crowned */
  const tied = await page.evaluate(() => {
    startParty(4, playable()[0]);
    WORLDS[party.course].holes.forEach((h, i) => { party.scores[h.key] = i ? [3, 3, 3, 3] : [2, 3, 2, 5]; });
    showCard(party.course);
    return { ranks: [...cardRanks.querySelectorAll('.rk')].map(e => e.querySelector('.r').textContent + ':' + e.querySelector('.pball').textContent + ':' + [...e.querySelectorAll('.lab > span')].pop().textContent).join(' '), crowns: cardPanel.querySelectorAll('.crown').length, wash: cardRow.querySelectorAll('.win').length };
  });
  check('tied players share a place with a T, the next place is skipped and no crown is given', tied.ranks === 'T1:1:53 T1:3:53 3:2:54 4:4:56' && tied.crowns === 0 && tied.wash === 0, JSON.stringify(tied));
  await clean(page, 'four player scorecard');
  const fit = await page.evaluate(() => { const r = e => e.getBoundingClientRect(), hits = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom, P = r(cardPanel);
    const parts = [...cardRow.children, cardRanks, cardMap, cardAgain].map(r); return parts.flatMap((a, i) => parts.slice(i + 1).filter(b => hits(a, b)).map(() => i)).concat(parts.filter(a => a.left < P.left || a.right > P.right || a.bottom > P.bottom).map(() => 'out')); });
  check('the four player card fits: rows, ranks and buttons clear of each other', fit.length === 0, JSON.stringify(fit));
  /* a hand-over in the middle of four: done, up and waiting all on screen */
  const mid = await page.evaluate(`(() => { startParty(4, playable()[0]); ${sink(0)}; partyPass.click(); ${sink(1)};
    return ['done', 'up', 'wait'].map(c => partyPass.querySelectorAll('.pp.' + c).length).join(); })()`);
  check('mid-round with four: two have putted, one is up, one waits', mid === '2,1,1', mid);
  await clean(page, 'four player pass screen');
  /* the card is only ever reached with every hole played */
  await page.evaluate(() => { WORLDS[party.course].holes.forEach(h => { party.scores[h.key] = [3, 3, 3, 3]; }); showCard(party.course); });
  /* a tie on a hole: nobody is washed or crowned, and the order of play stays */
  const drawn = await page.evaluate(() => { startParty(3, playable()[0]); for (const s of [2, 2, 3]) { play.phase = 'done'; partyFinish(s); partyGo(); }
    return { rows: partyRows.querySelectorAll('.prow:not(.top)').length, best: partyRows.querySelectorAll('.best').length, crowns: partyRows.querySelectorAll('.crown').length, order: party.order.join() }; });
  check('a tie on a hole washes and crowns nobody', drawn.rows === 3 && drawn.best === 0 && drawn.crowns === 0 && drawn.order === '0,1,2', JSON.stringify(drawn));
  /* a finger still on the glass must not skip the hand-over; the next tap moves on */
  await page.evaluate(() => { startParty(2, playable()[0]); });
  const early = await page.evaluate(() => { play.phase = 'done'; partyFinish(2); return partyPass.classList.contains('show') && performance.now() - party.passAt < 350; });
  await page.evaluate(() => { party.passAt = performance.now() + 60000; });
  await page.mouse.click(512, 384);
  const held = await page.evaluate(() => { const on = partyPass.classList.contains('show'); party.passAt = 0; return on; });
  await page.mouse.click(512, 384);
  check('the pass screen ignores a tap in its first moment and takes the next', early && held && await page.evaluate(() => !partyPass.classList.contains('show')), JSON.stringify([early, held]));
  await page.evaluate(() => { startParty(4, playable()[0]); WORLDS[party.course].holes.forEach(h => { party.scores[h.key] = [3, 3, 3, 3]; }); showCard(party.course); });
  await tap(page, 'cardMap');
  const end = await page.evaluate(() => ({ scene: currentScene, on: party.on, colour: ballMesh.material.color.getHexString() }));
  check('leaving the card ends the party and gives the ball back', end.scene === 'map' && !end.on && end.colour === 'ffffff', JSON.stringify(end));

  check('no console errors', errors.length === 0, errors.join(' | '));
  await browser.close();
  done();
})().catch(e => { console.error(e); process.exit(1); });
