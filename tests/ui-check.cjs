/* ui-check (browser): title -> map -> hole -> result -> next -> card, with no words and no tap
   target under 64 px anywhere; ten course tabs, 18 holes per course; locked holes and courses
   boink; a course's last hole opens its card, which totals 18 holes and leads to the next
   course; the speaker toggle persists. Title -> worlds -> world map -> course map -> hole. */
'use strict';
const { check, done, open, fresh, visibleLetters, smallTargets } = require('./lib.cjs');
const tap = (page, id) => page.evaluate(i => document.getElementById(i).click(), id);
const sinkFrom = `(x, z) => { loopPaused = true; play.ball = newBall(play.hole, x, z); beginPutt(Math.atan2(play.hole.cup[0] - x, play.hole.cup[1] - z) * 180 / Math.PI, 0); for (let i = 0; i < 400 && play.phase !== 'done'; i++) advance(1 / 60); }`;
const sinkHere = `(() => { const h = play.hole; (${sinkFrom})(h.cup[0], h.cup[1] - 0.2); })()`;

(async () => {
  const { browser, page, errors } = await open();
  await fresh(page);
  await page.waitForTimeout(300);
  const first = await page.evaluate(() => playable()[0]), count = await page.evaluate(() => playable().length);
  const smallText = (root = 'hole') => page.evaluate(root => {
    const out = [], w = document.createTreeWalker(document.getElementById(root), NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const el = n.parentElement; if (!n.nodeValue.trim() || !el.getClientRects().length || getComputedStyle(el).visibility === 'hidden') continue;
      const svg = el.closest('svg'), k = svg ? svg.clientWidth / svg.viewBox.baseVal.width : 1, px = parseFloat(getComputedStyle(el).fontSize) * k; if (px < 20) out.push(n.nodeValue.trim() + '@' + px.toFixed(1)); }
    return out;
  }, root);
  const title = await page.evaluate(() => { for (const a of document.getAnimations()) { try { a.finish(); } catch (e) {} } return { scene: currentScene, phase: play.phase, go: Math.min(titleGo.getBoundingClientRect().width, titleGo.getBoundingClientRect().height) }; });
  check('title: the world of the day with a big GO', title.scene === 'title' && title.phase === 'title' && title.go >= 120, JSON.stringify(title));
  check('title: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0);

  /* home: seven buttons, none on top of another, each leading somewhere */
  const HOME = ['titleGo', 'homeCourses', 'homePlayers', 'homeShop', 'homeProfile', 'homeSet', 'dailyBtn'];
  const homeBox = await page.evaluate(ids => { const rs = ids.map(i => document.getElementById(i).getBoundingClientRect()), bad = [];
    rs.forEach((a, i) => { if (Math.min(a.width, a.height) / stageScale < 87.9) bad.push(ids[i] + ' small'); rs.forEach((b, j) => { if (j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(ids[i] + '/' + ids[j]); }); }); return bad; }, HOME);
  check('home: seven buttons of 88 stage px or more, none overlapping', homeBox.length === 0, homeBox.join());
  check('home: no numeral under 20 stage px', (await smallText('title')).length === 0, (await smallText('title')).join());
  const leads = await page.evaluate(ids => ids.slice(1).map(i => { showTitle(); document.getElementById(i).click(); const r = i + ':' + (settings.classList.contains('show') ? 'settings' : currentScene); settings.classList.remove('show'); return r; }), HOME);
  check('home: the rows lead to the worlds, the options, the shop, the profiles and the daily', leads.join() === 'homeCourses:worlds,homePlayers:settings,homeShop:shop,homeProfile:profiles,homeSet:settings,dailyBtn:hole', leads.join());
  /* home looks at its hole from the side; every hole opened from it sits where the hand wants it */
  const seat = await page.evaluate(() => { const was = progress.hand, out = {}; for (const hand of ['R', 'L']) { setHand(hand); showTitle(); const home = camera.view.offsetX; goHole(playable()[0] + '-1'); out[hand] = [home, camera.view.offsetX].join(); } setHand(was); showTitle(); return out; });
  check('a hole opened from home is framed for the hand, not where home stood', seat.R === '-230,60' && seat.L === '-230,-60', JSON.stringify(seat));
  /* the options over home: the other hand leaves the hole behind where it stands, and the next hole sits for that hand */
  const swap = await page.evaluate(() => { const was = progress.hand, out = {};
    for (const [from, to, b] of [['R', 'L', handL], ['L', 'R', handR]]) { setHand(from); showTitle(); homeSet.click(); b.click(); const home = camera.view.offsetX; setClose.click(); goHole(playable()[0] + '-1'); out[to] = [progress.hand, home, camera.view.offsetX].join(); }
    setHand(was); showTitle(); return out; });
  check('changing hand from home leaves its hole in place, and the next hole is framed for the new hand', swap.L === 'L,-230,-60' && swap.R === 'R,-230,60', JSON.stringify(swap));
  /* neon from there: the hole behind repaints at once, the same hole at the same turn, with the sheet still open;
     under reduced motion too, where home draws a single frame */
  const lit = [];
  for (const reducedMotion of ['no-preference', 'reduce']) {
    await page.emulateMedia({ reducedMotion });
    lit.push(await page.evaluate(() => { const was = progress.neon, wait = homeWait; setNeon(false); showTitle(); homeWait = 0; homeFrame(1); homeSet.click();
      play.time = 3; const night = () => !!holeGroup.getObjectByName('neonDrift'), at = play.key, seen = [night()];
      for (let i = 0; i < 2; i++) { neonSet.click(); homeFrame(0); seen.push([night(), ballHalo.visible, homeDrawn, play.key === at, play.time, play.phase, currentScene, settings.classList.contains('show'), camera.view.offsetX].join()); }
      setClose.click(); setNeon(was); homeWait = wait; showTitle(); return seen.join(' '); }));
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  check('neon from home repaints the hole behind the options, which stay open', lit.every(l => l === 'false true,true,true,true,3,title,title,true,-230 false,false,true,true,3,title,title,true,-230'), JSON.stringify(lit));
  /* with a save, play goes straight on: the next hole for one, the course from its first tee for a party */
  const on = await page.evaluate(() => { const keep = JSON.stringify(progress), f = playable()[0], out = {};
    for (const n of [1, 2, 3]) recordHole(progress, f + '-' + n, 2, 2); saveProgress(); showTitle();
    out.shown = titleGo.querySelector('.hc b').textContent; out.behind = play.hole.key === f + '-4'; titleGo.click(); out.solo = play.key + '/' + party.on;
    setPlayers(3); endParty(); showTitle(); out.balls = titleGo.querySelectorAll('.pball').length; out.tee = titleGo.querySelector('.hc b').textContent; titleGo.click(); out.many = play.key + '/' + party.on;
    endParty(); progress = JSON.parse(keep); saveProgress(); updatePlayers(); showTitle(); return out; });
  check('home: play carries on from the next hole, or tees the course off as a party', on.shown === '4' && on.behind && on.solo === first + '-4/false' && on.balls === 3 && on.tee === '1' && on.many === first + '-1/true', JSON.stringify(on));
  await page.evaluate(() => { localStorage.clear(); });
  await fresh(page);
  await tap(page, 'titleGo');
  const prof = await page.evaluate(() => { for (const a of document.getAnimations()) { try { a.finish(); } catch (e) {} } return { scene: currentScene, cards: profileRow.querySelectorAll('.pcard').length, empty: profileRow.querySelectorAll('.pcard.empty').length, bins: profileRow.querySelectorAll('.bin').length }; });
  check('profiles: three save slots, all new on a fresh install', prof.scene === 'profiles' && prof.cards === 3 && prof.empty === 3 && prof.bins === 0, JSON.stringify(prof));
  check('profiles: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));
  await page.evaluate(() => profileRow.querySelectorAll('.pcard')[0].click());
  const tee = await page.evaluate(() => ({ scene: currentScene, key: play.key, slot, first: playable()[0] + '-1' }));
  check('a new profile tees off on world 1, course 1, hole 1', tee.scene === 'hole' && tee.key === tee.first && tee.slot === 1, JSON.stringify(tee));
  await page.evaluate(() => showWorlds());
  const worlds = await page.evaluate(() => ({ scene: currentScene, cards: worldGrid.children.length, locked: worldGrid.querySelectorAll('.locked').length }));
  check('worlds: ten world cards, only the first open', worlds.scene === 'worlds' && worlds.cards === 10 && worlds.locked === 9, JSON.stringify(worlds));
  check('worlds: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));
  /* the board is finished before any photograph is: the room's dye, the emblem and the medal are there */
  const bare = await page.evaluate(() => { stills.clear(); showWorlds(); const at = b => getComputedStyle(b).getPropertyValue('--room-hi').trim().toUpperCase();
    return { none: courseStill(1) === null, dyes: new Set([...worldGrid.children].map(at)).size, bad: [...worldGrid.children].filter((b, i) => at(b) !== ROOM[i + 1][0].toUpperCase() || !b.querySelector('.pane > .ic').getClientRects().length || !b.querySelector('.medal .ic').getClientRects().length || b.querySelector('.still.on')).length }; });
  check('worlds look finished with no photograph: ten dyes, emblems and medals', bare.none && bare.dyes === 10 && bare.bad === 0, JSON.stringify(bare));
  await page.waitForFunction(() => stills.size > 0, null, { timeout: 60000 });
  const hung = await page.evaluate(() => { const c = [...stills.keys()][0], cv = worldGrid.querySelector(`.still[data-c="${c}"]`), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data, seen = new Set(); for (let i = 0; i < d.length; i += 4004) seen.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4);
    return { c, on: cv.classList.contains('on'), colours: seen.size, size: [courseStill(c).width, courseStill(c).height].join() }; });
  check('an open world is photographed first, and the picture lands in its window', hung.c === 1 && hung.on && hung.colours > 8 && hung.size === '720,420', JSON.stringify(hung));
  check('worlds: no numeral under 20 stage px', (await smallText('worlds')).length === 0, (await smallText('worlds')).join());
  const rowHit = await page.evaluate(() => { const rs = [...worldGrid.children, ...[...worlds.children].filter(e => e !== worldGrid && e.getClientRects().length)].map(b => b.getBoundingClientRect()), bad = [];
    rs.forEach((a, i) => rs.forEach((b, j) => { if (j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(i + '/' + j); })); return bad; });
  check('nothing on the worlds board overlaps', rowHit.length === 0, rowHit.join());
  await page.evaluate(() => worldGrid.children[9].click());
  check('a locked world boinks and stays put', await page.evaluate(() => currentScene === 'worlds' && sfxLog.slice(-1)[0] === 'boink'));
  await page.evaluate(() => worldGrid.children[0].click());
  const wm = await page.evaluate(() => ({ scene: currentScene, nodes: worldNodes.children.length, want: coursesOf(playable()[0]).length, open: worldNodes.querySelectorAll('.cnode:not(.locked)').length, ball: worldBall.classList.contains('show') }));
  check('world map: a node per course, only course 1 open, the ball on it', wm.scene === 'world' && wm.nodes === wm.want && wm.open === 1 && wm.ball, JSON.stringify(wm));
  check('world map: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));
  const wOverlap = await page.evaluate(() => {
    const rs = [...worldNodes.children, worldBack, trophyBtn, neonBtn, worldBadge, worldStars].map(b => b.getBoundingClientRect()), bad = [];
    rs.forEach((a, i) => rs.forEach((b, j) => { if (j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(i + '/' + j); }));
    return bad;
  });
  check('world map buttons never overlap', wOverlap.length === 0, wOverlap.join());
  await page.evaluate(() => worldNodes.children[0].click());
  const map = await page.evaluate(() => ({ scene: currentScene, nodes: holePath.querySelectorAll('.node').length, holes: WORLDS[mapWorld].holes.length,
    open: holePath.querySelectorAll('.node:not(.locked)').length }));
  check('course map: a node per hole, only hole 1 open', map.scene === 'map' && map.nodes === map.holes && map.open === 1, JSON.stringify(map));
  check('map: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));
  const overlap = await page.evaluate(() => {
    const rs = [...holePath.querySelectorAll('.node'), mapBack, mapBadge, mapStars, practiceBtn, mapLost, partyBtn, mapSum, teeBtn].filter(b => b.getClientRects().length).map(b => b.getBoundingClientRect()), bad = [];
    rs.forEach((a, i) => rs.forEach((b, j) => { if (j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) bad.push(i + '/' + j); }));
    return bad;
  });
  check('map buttons never overlap each other', overlap.length === 0, overlap.join());

  /* the whole column is the button: its corners hit it (a rounded outer corner may give one away) */
  const cols = await page.evaluate(() => { for (const a of document.getAnimations()) { try { a.finish(); } catch (e) { /* endless */ } }
    return [...holePath.querySelectorAll('.node')].flatMap((n, i) => { const r = n.getBoundingClientRect(), w = r.width / stageScale, t = r.height / stageScale;
      const hit = [[r.left + 3, r.top + 3], [r.right - 3, r.top + 3], [r.left + 3, r.bottom - 3], [r.right - 3, r.bottom - 3]].filter(([x, y]) => n.contains(document.elementFromPoint(x, y))).length;
      return Math.round(w) === 114 && Math.round(t) === 214 && hit >= 3 && !!n.querySelector('.lay svg') ? [] : [[i + 1, w, t, hit]]; }); });
  check('every map column is one 114 by 214 button with its layout drawn', cols.length === 0, JSON.stringify(cols));
  check('map: no numeral under 20 stage px', (await smallText('map')).length === 0, (await smallText('map')).join());
  check('the map wears its world: the room is dyed, and home is club green', await page.evaluate(() => { const r = () => document.documentElement.style.getPropertyValue('--room-mid'), at = r(), w = mapWorld; showTitle(); const home = r(); showMap(w); return at === ROOM[worldOf(w)][1] && home === ROOM[0][1]; }));
  await page.evaluate(() => teeBtn.click());
  check('the tee button starts the next hole', await page.evaluate(f => currentScene === 'hole' && play.key === f + '-1', first));
  await page.evaluate(() => showMap(playable()[0]));
  await page.evaluate(() => holePath.querySelectorAll('.node')[4].click());
  const boink = await page.evaluate(() => ({ scene: currentScene, world: mapWorld, log: sfxLog.slice(-1).join() }));
  check('a locked hole boinks and stays put', boink.scene === 'map' && boink.world === first && boink.log === 'boink', JSON.stringify(boink));

  await page.evaluate(() => holePath.querySelectorAll('.node')[0].click());
  check('hole 1 opens the hole scene', await page.evaluate(f => currentScene === 'hole' && play.key === f + '-1', first));
  check('hole scene: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0, JSON.stringify(await smallTargets(page)));
  /* the HUD reads over snow, sand and sky: a scrim behind the top row, a tag that points at the flag, no small numerals */
  const hud = await page.evaluate(() => {
    play.intro = null; holeBanner.classList.remove('show'); loopPaused = true; renderFrame(0);
    const s = getComputedStyle(hole, '::before'), out = { scrim: s.backgroundImage.includes('gradient') && parseFloat(s.height) >= 120 && s.pointerEvents === 'none', tags: [] };
    for (const back of [0.9, 3, 99]) {
      /* from near the cup out to the tee: the flag in the middle of the frame, then past its top edge */
      const h = play.hole, dx = h.tee[0] - h.cup[0], dz = h.tee[1] - h.cup[1], k = Math.min(1, back / Math.hypot(dx, dz));
      play.ball = newBall(h, h.cup[0] + dx * k, h.cup[1] + dz * k); snapCamera(); camera.updateMatrixWorld(); updatePinTag();
      const c = new THREE.Vector3(h.cup[0], groundH(h, ...h.cup) + 0.12, h.cup[1]).project(camera), R = stage.getBoundingClientRect();
      const cy = R.top + (1 - c.y) / 2 * R.height, t = pinTag.getBoundingClientRect(), a = getComputedStyle(pinTag, '::after');
      out.tags.push({ shown: pinTag.classList.contains('show'), arrow: a.content !== 'none' && a.borderStyle !== 'none', over: pinTag.classList.contains('over'), want: cy < t.top });
    }
    return out;
  });
  check('a scrim sits behind the top of the HUD and takes no taps', hud.scrim, JSON.stringify(hud));
  check('the distance tag points at the flag, up or down as it lies', hud.tags.every(t => t.shown && t.arrow && t.over === t.want), JSON.stringify(hud));
  const hudText = await page.evaluate(() => { mulliganBtn.classList.add('show'); hudMode.classList.add('show'); shotPanel.classList.add('show'); partyChip.classList.add('show'); partyChipBall.innerHTML = partyBall(3, 44); }).then(smallText);
  check('no HUD numeral is under 20 stage px', hudText.length === 0, hudText.join());
  /* everything the HUD can show at once: 88 stage px targets, nothing over anything, the pad on the player's side, the top bar fixed */
  const plates = await page.evaluate(() => {
    const box = e => { const r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.left - s.left, r.top - s.top, r.width, r.height].map(v => Math.round(v / stageScale)); };
    const out = { small: [], over: [] };
    guideBtn.classList.add('show'); holeBanner.classList.remove('show');
    for (const hand of ['R', 'L']) for (const right of [hudMode, partyChip]) {
      setHand(hand); hudMode.classList.toggle('show', right === hudMode); partyChip.classList.toggle('show', right === partyChip);
      const list = [homeBtn, hudBug, mulliganBtn, right, hudLeft, hudAim, swingPad, shotPanel];
      const b = list.map(box); b.forEach((x, i) => b.forEach((y, j) => { if (j > i && x[0] < y[0] + y[2] && y[0] < x[0] + x[2] && x[1] < y[1] + y[3] && y[1] < x[1] + x[3]) out.over.push(hand + ':' + list[i].id + '/' + list[j].id); }));
      for (const t of [homeBtn, mulliganBtn, guideBtn, readBtn, viewBtn, aimL, aimR]) if (Math.min(...box(t).slice(2)) < 88) out.small.push(t.id);
      out[hand] = { bug: box(hudBug), pad: box(swingPad), left: box(hudLeft), aim: box(hudAim) };
    }
    setHand('R'); guideBtn.classList.remove('show');
    return out;
  });
  check('HUD: 88 px targets, nothing overlaps in either hand', plates.small.length === 0 && plates.over.length === 0, JSON.stringify(plates));
  check('HUD: the pad keeps its size and changes sides with the hand; the top bar stays', plates.R.pad.join() === '1056,316,120,360' && plates.L.pad.join() === '24,316,120,360' && plates.R.bug.join() === '124,24,262,88' && plates.L.bug.join() === plates.R.bug.join() && plates.R.aim[0] === 24 && plates.L.aim[0] === 999, JSON.stringify(plates));
  const pips = await page.evaluate(() => { const was = play.round.strokes, par = play.hole.par, at = n => { play.round.strokes = n; updateHud(); return [hudPips.children.length, hudPips.querySelectorAll('.on').length, hudPips.classList.contains('over')].join('/'); };
    const out = [at(0), at(1), at(par), at(par + 1)]; play.round.strokes = was; updateHud(); return { out, want: [`${par}/0/false`, `${par}/1/false`, `${par}/${par}/false`, `${par}/${par}/true`] }; });
  check('a pip per stroke of par fills as you play, and all turn past it', pips.out.join() === pips.want.join(), JSON.stringify(pips));
  const intro = await page.evaluate(() => { goHole(play.key); const s = stage.getBoundingClientRect(), r = holeBanner.getBoundingClientRect(), h = play.hole;
    const out = { top: (r.top - s.top) / stageScale, shown: getComputedStyle(holeBanner).visibility, far: holeBannerFar.textContent, want: Math.hypot(h.cup[0] - h.tee[0], h.cup[1] - h.tee[1]).toFixed(1), dark: holeBannerMap.innerHTML.includes(DARK.felt), medal: !!holeBannerCourse.querySelector('.medal'), pad: getComputedStyle(swingPad).visibility };
    skipIntro(); return out; });
  check('the hole introduces itself in a lower third: number, par, layout, distance, course', intro.shown === 'visible' && intro.top > 470 && intro.far === intro.want && intro.dark && intro.medal, JSON.stringify(intro));
  await page.evaluate(() => { for (const e of [mulliganBtn, hudMode, shotPanel, partyChip]) e.classList.remove('show'); loopPaused = false; });
  await tap(page, 'homeBtn');
  check('home goes back to the map', await page.evaluate(() => currentScene === 'map'));

  /* finish hole 1 for real, then next */
  await page.evaluate(`goHole(playable()[0] + '-1'); ${sinkHere}`);
  check('result card: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0);
  const seen = ids => page.evaluate(l => l.filter(i => { const e = document.getElementById(i); return e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden'; }), ids);
  await page.evaluate(() => renderFrame(0));
  check('result card: one home button, not two', (await seen(['homeBtn', 'doneMap'])).join() === 'doneMap');
  const row = await page.evaluate(() => ['doneMap', 'doneRetry', 'doneNext'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left, r.right, Math.round(r.bottom)]; }));
  const dock = await page.evaluate(() => { const s = stage.getBoundingClientRect(), r = holeDone.getBoundingClientRect(), h = play.hole; for (const a of document.getAnimations()) { try { a.finish(); } catch (e) {} }
    return { top: Math.round((holeDone.getBoundingClientRect().top - s.top) / stageScale), hole: doneHoleN.textContent, diff: doneDiff.textContent, want: rel(play.round.score - h.par), mark: doneStrokes.className, wantMark: 'mk ' + markClass(play.round.score, h.par),
      next: !!doneNext.querySelector('.lay') && doneNext.textContent.trim(), scrim: getComputedStyle(holeDone).position }; });
  check('the result docks low, under the cup, with the score marked and signed and the next hole drawn', dock.top >= 390 && dock.hole === '1' && dock.diff === dock.want && dock.mark === dock.wantMark && dock.next === '2', JSON.stringify(dock));
  check('home, again and next stand in one row, next the last', row[0][2] === row[1][2] && row[1][2] === row[2][2] && row[0][1] < row[1][0] && row[1][1] < row[2][0], JSON.stringify(row));
  const need = await page.evaluate(() => { const h = play.hole, was = play.round.score, keep = JSON.stringify(progress), out = [];
    for (const s of [h.par - 1, h.par, h.par + 1]) { play.round.score = s; finishHole(true); out.push([...holeDone.querySelectorAll('.star')].map(e => (e.classList.contains('on') ? '*' : e.classList.contains('next') ? e.textContent.trim() : '-')).join('')); }
    const want = ['***', '**' + (h.par - 1), '*' + h.par + '-']; play.round.score = was; progress = JSON.parse(keep); saveProgress(); finishHole(true); progress = JSON.parse(keep); saveProgress(); return { out, want }; });
  check('the next star carries the strokes it takes', need.out.join() === need.want.join(), JSON.stringify(need));
  check('result card: no numeral under 20 stage px', (await smallText()).length === 0, (await smallText()).join());
  await tap(page, 'doneNext');
  check('next goes to hole 2', await page.evaluate(f => play.key === f + '-2' && currentScene === 'hole', first));
  await page.evaluate(() => { loopPaused = false; showMap(playable()[0]); });
  const m2 = await page.evaluate(() => { const n = holePath.querySelectorAll('.node')[0]; return { stars: n.querySelectorAll('.star.on').length, best: n.querySelector('.best').textContent, open2: !holePath.querySelectorAll('.node')[1].classList.contains('locked'), next: holePath.querySelectorAll('.node')[1].classList.contains('next'), tee: teeBtn.textContent }; });
  check('map shows hole 1 stars and best, hole 2 open', m2.stars >= 2 && m2.best === '1' && m2.open2 && m2.next && m2.tee.startsWith('2'), JSON.stringify(m2));

  /* the card after the course's last hole */
  const card = await page.evaluate(`(() => {
    const w = playable()[0], hs = WORLDS[w].holes;
    for (const h of hs.slice(0, -1)) recordHole(progress, h.key, h.par, h.par);
    startHole(hs[hs.length - 1].key); play.round.strokes = 3; ${sinkHere};
    doneNext.click();
    const pars = hs.reduce((a, h) => a + h.par, 0), total = hs.reduce((a, h) => a + progress.holes[h.key].best, 0);
    return { scene: currentScene, cells: cardRow.querySelectorAll('.sc.me:not(.sub)').length, holes: hs.length, total: cardTotal.textContent, want: String(total), diff: cardDiff.textContent, wantDiff: rel(total - pars),
      next: getComputedStyle(cardNext).display !== 'none', worlds: progress.worlds.join(), second: playable()[1], c2: WORLDS[w + COURSE_STEP] ? w + COURSE_STEP : 0 };
  })()`);
  check('after the last hole the card shows every hole and the total', card.scene === 'card' && card.cells === card.holes && card.total === card.want, JSON.stringify(card));
  check('card shows strokes against par with a sign', card.diff === card.wantDiff, JSON.stringify(card));
  if (count > 1) check('the next course unlocked, the next world still shut; the card offers the course', card.worlds === [first].concat(card.c2 ? [card.c2] : []).join() && card.next, JSON.stringify(card));
  check('card: no words, no small targets', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0);
  if (count > 1) {
    await tap(page, 'cardNext');
    check('next opens the world map with the next course waiting', await page.evaluate(() => currentScene === 'world' && worldNodes.querySelectorAll('.cnode:not(.locked)').length >= 2));
  }

  await page.evaluate(() => showMap());
  /* one options sheet for home, the worlds and the map: players first, and it closes onto the scene that opened it */
  const opt = await page.evaluate(() => [['title', showTitle, homeSet], ['title', showTitle, homePlayers], ['worlds', showWorlds, setBtn], ['map', () => showMap(playable()[0]), partyBtn]].map(([want, go, b], i) => {
    go(); b.click(); const open = settings.classList.contains('show') && setPanel.getClientRects().length > 0, firstIn = setPanel.querySelectorAll('button:not(#setClose)')[0].id;
    if (i % 2) settings.click(); else setClose.click();
    return open && firstIn === 'partyN1' && !settings.classList.contains('show') && currentScene === want; }));
  check('options open over home, worlds and map, players first, and close back to them', opt.every(Boolean), opt.join());
  await page.evaluate(() => partyBtn.click());
  check('options: no words, no small targets, no numeral under 20 stage px', (await visibleLetters(page)).length === 0 && (await smallTargets(page)).length === 0 && (await smallText('settings')).length === 0, JSON.stringify([await smallTargets(page), await smallText('settings')]));
  await tap(page, 'soundBtn');
  check('speaker toggle mutes and persists', await page.evaluate(() => JSON.parse(localStorage.getItem('puttx.v2')).sound === false && soundBtn.classList.contains('off')));

  /* base components: one serif, a press that only shrinks, a focus ring that shows on paper and on glass, stillness on request */
  await page.evaluate(() => { showWorlds(); document.activeElement.blur(); });
  await page.keyboard.press('Tab');
  const base = await page.evaluate(() => { const s = getComputedStyle(document.activeElement), t = getComputedStyle(stage);
    const press = [...document.styleSheets[0].cssRules].filter(r => /:active/.test(r.selectorText || '')).map(r => r.style.transform).join();
    return { on: document.activeElement.tagName, ring: s.outlineStyle + ' ' + s.outlineWidth + ' ' + s.outlineColor, gap: s.outlineOffset, dark: s.boxShadow.startsWith('rgb(14, 42, 31) 0px 0px 0px 3px'), serif: t.fontFamily.startsWith('ui-serif'), nums: t.fontVariantNumeric, press }; });
  check('one serif with lining, tabular numerals, buttons included', base.serif && /lining-nums tabular-nums/.test(base.nums) && await page.evaluate(() => getComputedStyle(shopBtn).fontFamily === getComputedStyle(stage).fontFamily), JSON.stringify(base));
  check('the keyboard\'s focus wears a brass ring over a dark one', base.on === 'BUTTON' && base.ring === 'solid 3px rgb(230, 204, 140)' && base.gap === '3px' && base.dark, JSON.stringify(base));
  check('a press shrinks a button and never shoves it', base.press.includes('scale(0.96)') && !/translate/.test(base.press), base.press);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const still = await page.evaluate(() => { const bad = []; for (const go of [showTitle, showProfiles, showWorlds, () => showWorld(playable()[0]), () => showMap(playable()[0]), openSettings, openShop, () => goHole(playable()[0] + '-1')]) { go(); for (const a of document.getAnimations()) bad.push(currentScene + ':' + (a.animationName || a.transitionProperty)); } settings.classList.remove('show'); return bad; });
  check('with reduced motion nothing on any screen animates', still.length === 0, still.join());
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  /* the Clubhouse kit: scores against par in golf's own signs, the marks a golfer draws, every glyph in the sprite */
  const kit = await page.evaluate(() => {
    const box = document.createElement('div'); stage.append(box);
    const cls = (s, p) => { box.innerHTML = mark(s, p); return box.firstChild.className + ':' + box.textContent; };
    const out = { rel: [-3, 0, 2].map(rel).join(), marks: [[3, 3], [2, 3], [3, 5], [4, 3], [6, 3], [1, 2], [1, 5]].map(([s, p]) => cls(s, p)).join(), num: num(1240) + '|' + num(27) };
    const uses = [...new Set([...document.documentElement.innerHTML.matchAll(/href="#(g-[\w]+)"/g)].map(m => m[1]))];
    out.missing = uses.filter(id => !document.getElementById(id));
    out.emblems = playable().concat(BONUS, CLASSIC).filter(w => !document.getElementById('g-w' + w));
    out.empty = [...sprite.querySelectorAll('symbol')].filter(s => !s.children.length || s.getAttribute('viewBox') !== '0 0 32 32').map(s => s.id);
    box.innerHTML = I('home', 40); const g = box.firstChild; out.glyph = Math.round(g.getBoundingClientRect().width / stageScale) + '/' + g.getAttribute('aria-hidden');
    box.innerHTML = medal(4, 64); out.medal = Math.round(box.firstChild.getBoundingClientRect().width / stageScale) + box.firstChild.style.getPropertyValue('--room-hi');
    box.innerHTML = hc(8, 3); out.hc = [...box.firstChild.children].map(c => c.textContent.trim()).join('/');
    const h = holeAt(playable()[0] + '-1'), plain = holeMapSvg(h, 0), paper = holeMapSvg(h, 0, PAPER), dark = holeMapSvg(h, 0, DARK), brass = holeMapSvg(h, 0, BRASS);
    out.maps = paper.includes(PAPER.felt) && dark.includes(DARK.felt) && !paper.includes(DARK.felt) && [paper, dark, brass].every(s => s.includes('r="4.5" fill="#FBF8E0"')) && plain === paper && new Set([paper, dark, brass]).size === 3;
    box.innerHTML = [star(30), star(30, false), coin(30), gold(30), tok(30)].join(''); out.drawn = [...box.children].every(e => Math.round(e.getBoundingClientRect().width / stageScale) === 30);
    const was = getComputedStyle(stage).getPropertyValue('--room-hi');
    out.rooms = [2, 12, 22, CLASSIC, BONUS, 0].map(c => { setRoom(roomOf(c)); return getComputedStyle(stage).getPropertyValue('--room-hi'); }).join();
    setRoom(0); if (!was) for (const k of ['hi', 'mid', 'lo']) stage.style.removeProperty('--room-' + k);
    box.remove();
    return out;
  });
  check('scores against par read \u00b10, +2 and a true minus', kit.rel === '\u22123,\u00b10,+2', kit.rel);
  check('score marks: plain, circle, double circle, box, double box, and a brass disc for any ace', kit.marks === 'mk:3,mk b:2,mk e:3,mk o:4,mk d:6,mk a:1,mk a:1', kit.marks);
  check('thousands part with a thin space', kit.num === '1\u202f240|27', kit.num);
  check('every glyph used is in the sprite, with an emblem for every world', kit.missing.length === 0 && kit.emblems.length === 0 && kit.empty.length === 0, JSON.stringify(kit));
  check('glyph, medal and hole column draw at their size, in the world\'s own dye', kit.glyph === '40/true' && kit.medal === '64#2F617C' && kit.hc === '8/3', JSON.stringify(kit));
  check('hole drawings take a palette, with an ivory tee in each', kit.maps);
  check('star, coin, gold ball and token draw at the size asked', kit.drawn);
  check('a world dyes its three courses; the extras and the club stay green', kit.rooms === '#7A3F22,#7A3F22,#7A3F22,#24573F,#24573F,#24573F', kit.rooms);

  /* arriving at the last hole without the earlier records (?hole=, or a gapped save) must not dead-end */
  const lastKey = await page.evaluate(() => { const hs = WORLDS[playable()[0]].holes; return hs[hs.length - 1].key; });
  await fresh(page, '?hole=' + lastKey);
  const gap = await page.evaluate(`(() => {
    const errs = []; addEventListener('error', e => errs.push(String(e.message)));
    ${sinkHere};
    try { doneNext.click(); } catch (e) { errs.push(e.message); }
    return { scene: currentScene, errs };
  })()`);
  check('the last hole without earlier records goes to the map instead of a broken card', gap.scene === 'map' && gap.errs.length === 0, JSON.stringify(gap));

  check('no console errors', errors.length === 0, errors.join(' | '));
  await browser.close();
  done();
})().catch(e => { console.error(e); process.exit(1); });
