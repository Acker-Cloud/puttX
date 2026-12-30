/* The cast: every world has a number cut from its own stuff (lava, ice, candy, planks) and a character
   who minds how you did. Each is a small photograph with a clear background, taken once in a studio of
   its own and kept: the menus lay them over a course's picture, and scripts/export-cast.cjs writes the
   same ones for iOS. One unit is the height of a number; the ground is y = 0 and the lens is at +z. */

/* the figures' outlines, 1000 to the em and 700 tall: Barlow Condensed ExtraBold Italic (src/fonts/OFL.txt) */
const DIGITS = {
  0: [443, 'M25 165Q25 175 27 199L64 501Q76 596 138 654Q199 712 289 712Q370 712 417 664Q464 617 464 536Q464 513 462 501L425 199Q413 103 352 46Q290 -12 200 -12Q119 -12 72 36Q25 84 25 165ZM263 189 302 511Q303 516 303 526Q303 546 295 558Q287 569 272 569Q254 569 242 553Q230 537 227 511L187 189Q186 185 186 176Q186 156 194 144Q203 131 218 131Q235 131 247 147Q259 163 263 189Z'],
  1: [285, 'M172 700H314Q319 700 322 696Q325 693 324 688L241 12Q240 7 236 4Q233 0 228 0H90Q85 0 82 4Q79 7 80 12L145 539Q145 544 141 544L68 540Q57 540 58 551L69 657Q70 667 80 670L157 697Q164 700 172 700Z'],
  2: [438, 'M217 142H411Q416 142 419 138Q422 135 421 130L407 12Q406 7 402 4Q399 0 394 0H14Q3 0 3 12L18 134Q19 139 25 149L89 217Q193 326 233 378Q265 421 282 456Q298 492 298 525Q298 566 267 566Q251 566 239 552Q227 538 225 516L220 473Q219 468 216 464Q212 461 207 461H67Q62 461 59 464Q56 468 57 473L63 523Q79 606 142 657Q205 708 293 708Q370 708 416 662Q462 617 462 541Q462 531 460 509Q453 455 432 410Q410 365 368 313Q335 272 258 193L215 148Q213 146 214 144Q214 142 217 142Z'],
  3: [432, 'M418 225 408 160Q395 85 338 38Q280 -8 197 -8Q116 -8 68 34Q19 75 19 143Q19 156 20 163Q21 180 25 216Q27 228 38 228H175Q186 228 186 218Q186 207 184 196Q183 186 183 177Q183 157 191 146Q199 135 214 135Q230 135 242 146Q253 158 258 178L267 243L269 265Q272 289 272 312Q272 329 264 339Q255 349 241 349Q225 349 206 333Q200 329 197 329Q195 329 189 333L128 409Q125 414 125 417Q125 421 130 426L260 553Q265 559 259 559H92Q87 559 84 562Q81 566 82 571L96 688Q97 693 100 696Q104 700 109 700H463Q468 700 471 696Q474 693 473 688L459 567Q458 560 451 553L331 428Q327 422 332 422Q375 419 400 380Q426 341 422 286Q422 267 418 225Z'],
  4: [493, 'M502 310 486 184Q485 179 482 176Q478 172 473 172H441Q436 172 436 167L417 12Q416 7 412 4Q409 0 404 0H266Q261 0 258 4Q255 7 256 12L275 167Q275 172 270 172H24Q19 172 16 176Q13 179 14 184L26 284Q28 294 30 298L202 690Q207 700 216 700H363Q369 700 371 696Q373 692 371 686L220 328Q217 322 223 322H289Q294 322 294 327L305 413Q306 418 310 422Q313 425 318 425H456Q461 425 464 422Q467 418 466 413L455 327Q455 322 460 322H492Q497 322 500 318Q503 315 502 310Z'],
  5: [436, 'M426 220 418 163Q407 83 348 38Q289 -8 200 -8Q117 -8 72 34Q26 75 26 158L28 186Q30 198 41 198H179Q188 198 189 189V183V172Q189 134 217 134Q250 134 258 175Q261 190 265 220Q266 228 267 238Q268 248 268 259Q269 277 261 288Q253 299 238 299Q211 299 201 275Q196 264 187 264H48Q43 264 40 268Q37 271 38 276L88 688Q89 693 92 696Q96 700 101 700H469Q474 700 477 696Q480 693 479 688L465 570Q464 565 460 562Q457 558 452 558H238Q233 558 233 553L215 412Q215 409 217 408Q219 408 221 410Q259 442 306 442Q366 442 399 404Q432 367 432 299Q432 289 430 269Q430 254 426 220Z'],
  6: [437, 'M427 220 420 165Q408 83 350 38Q291 -8 202 -8Q118 -8 72 34Q25 76 28 158Q28 180 31 205L69 527Q78 610 138 659Q198 708 287 708Q364 708 411 666Q458 624 458 553Q458 545 456 527L451 490Q450 485 446 482Q443 478 438 478H300Q295 478 292 482Q289 485 290 490L293 516L294 526Q294 541 286 552Q279 562 269 562Q254 562 243 550Q232 537 229 516L217 418Q217 412 223 416Q261 445 301 445Q364 445 398 405Q433 365 433 295Q433 277 432 268Q431 255 427 220ZM265 232 270 285Q271 303 263 314Q255 325 242 325Q227 325 216 314Q206 303 202 284L194 232L188 176Q187 156 195 145Q203 134 218 134Q233 134 243 146Q253 157 257 177Z'],
  7: [409, 'M56 14 278 552Q281 558 275 558H193Q189 558 187 553L183 519Q182 514 178 510Q175 507 170 507H63Q58 507 55 510Q52 514 53 519L75 688Q76 693 80 696Q83 700 88 700H456Q461 700 464 696Q468 693 467 688L452 565L448 551L223 10Q220 0 210 0H64Q58 0 56 4Q54 8 56 14Z'],
  8: [433, 'M370 360Q400 339 411 301Q419 271 419 239Q419 229 417 205Q412 158 389 114Q361 58 310 25Q258 -8 196 -8Q134 -8 90 24Q46 57 31 114Q26 135 26 167Q26 192 28 205Q34 259 55 299Q74 338 112 359Q117 362 113 366Q82 388 72 427Q64 456 64 485Q64 496 66 516Q72 568 94 606Q121 656 172 685Q223 714 285 714Q345 714 389 686Q433 659 448 606Q457 579 457 545Q457 478 427 428Q406 390 370 367Q365 362 370 360ZM222 500Q220 475 221 465Q221 446 228 435Q236 424 249 424Q263 424 274 436Q284 447 288 466Q294 494 294 499Q296 522 295 531Q295 550 288 561Q281 572 267 572Q254 572 244 560Q234 549 229 531Q225 517 222 500ZM259 215Q262 240 261 255Q262 275 254 286Q247 298 233 298Q220 298 210 286Q199 274 194 254Q188 223 188 218Q185 196 185 177Q185 157 192 146Q200 134 213 134Q228 134 238 146Q249 159 254 180Q258 201 259 215Z'],
  9: [433, 'M193 -8Q115 -8 68 34Q22 76 22 148Q22 156 24 174L29 210Q30 215 34 218Q37 222 42 222H180Q185 222 188 218Q191 215 190 210L187 185L186 175Q186 159 194 148Q201 138 211 138Q226 138 237 151Q248 164 251 185L262 281Q263 284 261 284Q259 285 257 283Q221 255 179 255Q117 255 82 295Q47 335 47 405Q47 423 48 432Q49 447 53 481Q55 499 61 535Q72 617 130 662Q189 708 279 708Q360 708 406 668Q453 628 453 549Q453 525 450 495L411 174Q402 91 342 42Q282 -8 193 -8ZM278 416 285 468Q288 492 291 524Q293 544 285 556Q277 567 263 567Q248 567 238 555Q227 543 222 523L219 498L215 468Q214 462 210 416Q209 397 217 386Q225 376 239 376Q254 376 264 386Q274 397 278 416Z']
};
const CAST_GOLD = '#FFC83D';
/* one tint for each world: the X of the wordmark, the ring round the chosen course, an under par chip */
const WORLD_TINT = { 1: '#FFC21F', 2: '#5FD6E8', 3: '#8EDB5A', 4: '#7FD8FF', 5: '#FFB347', 6: '#FF8A2B', 7: '#C79BFF', 8: '#A8F25A', 9: '#FF7FB0', 10: '#FFD75E', 98: '#FF8272', 99: '#FF5FA2' };
/* whose number and character a course uses: its world's, or its own for the two extra courses */
const castOf = c => isExtra(c) ? Number(c) : worldOf(c);

const castMat = o => new THREE.MeshPhysicalMaterial(Object.assign({ roughness: 0.6 }, o));
const castTex = (n, draw) => { const t = canvasTex(n, n, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
/* cracks between cells: how far each point is from the nearest edge, the pattern repeating */
function castCells(n, seed, k, paint) {
  const r = rng32(seed), xs = [], ys = [];
  for (let i = 0; i < k; i++) { xs.push(r()); ys.push(r()); }
  return castTex(n, x => {
    const d = x.createImageData(n, n);
    for (let i = 0; i < n * n; i++) {
      const u = (i % n) / n, v = Math.floor(i / n) / n; let a = 9, b = 9;
      for (let j = 0; j < k; j++) {
        let p = Math.abs(u - xs[j]), q = Math.abs(v - ys[j]); if (p > 0.5) p = 1 - p; if (q > 0.5) q = 1 - q;
        const e = Math.sqrt(p * p + q * q); if (e < a) { b = a; a = e; } else if (e < b) b = e;
      }
      const c = paint(b - a, r()); d.data[4 * i] = c[0]; d.data[4 * i + 1] = c[1]; d.data[4 * i + 2] = c[2]; d.data[4 * i + 3] = 255;
    }
    x.putImageData(d, 0, 0);
  });
}
const castSpeck = (x, n, r, a, b, k) => { for (let i = 0; i < n; i++) { x.fillStyle = r() < 0.5 ? a : b; x.fillRect(r() * 512, r() * 512, k, k); } };
const castStripe = (x, w, gap, color) => { x.fillStyle = color; for (let i = -Math.ceil(512 / gap); i * gap < 512; i++) { x.beginPath(); x.moveTo(i * gap, 512); x.lineTo(i * gap + w, 512); x.lineTo(i * gap + w + 512, 0); x.lineTo(i * gap + 512, 0); x.fill(); } };

/* what each world's number is made of: [its face, its sides] */
const CAST_STUFF = {
  1: () => { const t = castTex(512, x => { x.fillStyle = '#FFBF1A'; x.fillRect(0, 0, 512, 512); castStripe(x, 118, 256, '#19191B'); castSpeck(x, 5000, rng32(1), 'rgba(0,0,0,.10)', 'rgba(255,255,255,.12)', 1.6); }); t.repeat.set(1.5, 1.5); return [castMat({ map: t, roughness: 0.42, clearcoat: 0.5 }), castMat({ color: '#E0A000', roughness: 0.45 })]; },
  2: () => [castMat({ roughness: 0.9, map: castTex(512, x => { const r = rng32(2), c = ['#E8743B', '#F6A85A', '#C9532B', '#F3C07E', '#DB6433', '#EE9550']; let y = 0, i = 0; while (y < 512) { const h = 22 + r() * 60; x.fillStyle = c[i++ % 6]; x.fillRect(0, y, 512, h + 1); y += h; } castSpeck(x, 9000, r, 'rgba(90,30,10,.12)', 'rgba(255,240,210,.14)', 2); }) }), castMat({ color: '#B94E26', roughness: 0.95 })],
  3: () => [castMat({ roughness: 0.95, map: castTex(512, x => {
    const r = rng32(3); x.fillStyle = '#9BA08B'; x.fillRect(0, 0, 512, 512); castSpeck(x, 14000, r, 'rgba(40,50,30,.16)', 'rgba(255,255,240,.14)', 3);
    x.strokeStyle = 'rgba(40,46,30,.6)'; x.lineWidth = 8; for (let j = 0; j < 4; j++) for (const k of [-10, 190, 390]) x.strokeRect(k - (j % 2) * 90, j * 128, 200, 128);
    for (let i = 0; i < 80; i++) { x.fillStyle = `rgba(${70 + r() * 40},${125 + r() * 40},50,.5)`; x.beginPath(); x.arc(r() * 512, r() * 512, 6 + r() * 24, 0, 7); x.fill(); }
  }) }), castMat({ color: '#7D836D', roughness: 0.95 })],
  4: () => [castMat({ roughness: 0.12, clearcoat: 1, emissive: '#0E5F9A', emissiveIntensity: 0.22, map: castCells(256, 4, 16, e => { const k = Math.min(1, e * 14); return [195 - 172 * k, 238 - 108 * k, 255 - 48 * k]; }) }), castMat({ color: '#2388C0', roughness: 0.15, clearcoat: 1 })],
  5: () => [castMat({ roughness: 0.72, map: castTex(512, x => {
    const r = rng32(5);
    for (let j = 0; j < 4; j++) {
      const v = Math.round(112 + r() * 36); x.fillStyle = `rgb(${v + 48},${v},${v - 50})`; x.fillRect(0, j * 128, 512, 124); x.fillStyle = '#2E1D10'; x.fillRect(0, j * 128 + 121, 512, 7); x.strokeStyle = 'rgba(70,40,18,.38)'; x.lineWidth = 2;
      for (let k = 0; k < 11; k++) { const y = j * 128 + 8 + r() * 106; x.beginPath(); x.moveTo(0, y); for (let q = 0; q <= 8; q++) x.lineTo(q * 64, y + Math.sin(q * 1.7 + k) * 4); x.stroke(); }
      for (const q of [40, 296]) { x.fillStyle = '#232327'; x.beginPath(); x.arc(q + (j % 2) * 128, j * 128 + 62, 10, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(q + (j % 2) * 128 - 3, j * 128 + 59, 3.4, 0, 7); x.fill(); }
    }
  }) }), castMat({ color: '#6E4728', roughness: 0.8 })],
  6: () => {
    const rock = castCells(256, 6, 20, (e, q) => { const v = 34 + q * 16 + 22 * Math.min(1, e * 6); return [v, v * 0.88, v * 0.92]; }), hot = castCells(256, 6, 20, e => { const k = Math.max(0, 1 - e * 19), h = Math.max(0, 1 - e * 7); return [255 * Math.min(1, k + h * 0.55), 190 * k * k + 45 * h, 40 * k * k * k]; });
    return [2.6, 1.5].map(k => castMat({ map: rock, roughness: 0.85, emissive: '#ffffff', emissiveMap: hot, emissiveIntensity: k }));
  },
  7: () => { const t = castTex(512, x => { x.fillStyle = '#F07A1C'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) { const g = x.createLinearGradient(i * 64, 0, i * 64 + 64, 0); g.addColorStop(0, 'rgba(120,40,0,.62)'); g.addColorStop(0.4, 'rgba(255,190,90,.28)'); g.addColorStop(1, 'rgba(120,40,0,.62)'); x.fillStyle = g; x.fillRect(i * 64, 0, 64, 512); } }); t.repeat.set(1.6, 1); return [castMat({ map: t, roughness: 0.42, clearcoat: 0.6, emissive: '#FF5A00', emissiveIntensity: 0.3 }), castMat({ color: '#A84606', roughness: 0.5, emissive: '#FF5A00', emissiveIntensity: 0.16 })]; },
  8: () => [castMat({ roughness: 0.3, metalness: 0.1, clearcoat: 0.8, emissive: '#5A64A0', emissiveIntensity: 0.22, map: castTex(512, x => {
    const r = rng32(8); x.fillStyle = '#F4F6FF'; x.fillRect(0, 0, 512, 512); x.strokeStyle = 'rgba(40,46,80,.5)'; x.lineWidth = 4;
    for (let i = 0; i < 9; i++) x.strokeRect(r() * 400, r() * 400, 60 + r() * 190, 50 + r() * 150);
    for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(40,46,80,.6)'; x.beginPath(); x.arc(r() * 512, r() * 512, 3.6, 0, 7); x.fill(); }
    x.fillStyle = '#FF4A3A'; x.fillRect(0, 232, 512, 40);
  }) }), castMat({ color: '#6F78B4', roughness: 0.3, metalness: 0.6 })],
  9: () => { const t = castTex(512, x => { x.fillStyle = '#FFF7F9'; x.fillRect(0, 0, 512, 512); castStripe(x, 64, 128, '#D9124F'); }); t.repeat.set(1.3, 1.3); return [castMat({ map: t, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 }), castMat({ color: '#B80F42', roughness: 0.2, clearcoat: 1 })]; },
  10: () => [castMat({ roughness: 0.25, clearcoat: 0.8, map: castTex(512, x => { const r = rng32(10); x.fillStyle = '#FBFAF7'; x.fillRect(0, 0, 512, 512); x.strokeStyle = 'rgba(110,122,155,.42)'; for (let i = 0; i < 12; i++) { x.lineWidth = 1 + r() * 4; x.beginPath(); let u = r() * 512, v = 0; x.moveTo(u, v); while (v < 512) { u += (r() - 0.45) * 60; v += 30; x.lineTo(u, v); } x.stroke(); } }) }), castMat({ color: '#EBA92E', roughness: 0.25, metalness: 0.85 })],
  98: () => [castMat({ roughness: 0.5, clearcoat: 0.3, map: castTex(512, x => { x.fillStyle = '#FFFDF6'; x.fillRect(0, 0, 512, 512); x.fillStyle = 'rgba(60,70,60,.22)'; for (let j = 0; j < 8; j++) x.fillRect(0, j * 64, 512, 4); }) }), castMat({ color: '#2E8A48', roughness: 0.5, clearcoat: 0.3 })],
  99: () => [castMat({ color: '#2A1552', roughness: 0.3, clearcoat: 1 }), castMat({ color: '#FF5FA2', emissive: '#FF1F7A', emissiveIntensity: 0.85, roughness: 0.4 })]
};
/* what has settled on a number's upward edges */
const CAST_CAP = { 3: ['#5E9A3C', 0.045], 4: ['#FFFFFF', 0.056] };
const castStuff = {};
const stuffOf = w => castStuff[w] = castStuff[w] || CAST_STUFF[w]();

/* one figure's outline as closed runs of points, a unit tall */
const digitRuns = {};
function digitOf(ch) {
  if (digitRuns[ch]) return digitRuns[ch];
  const [w, d] = DIGITS[ch], runs = []; let p = null, x = 0, y = 0;
  for (const [, op, a] of d.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)) {
    const n = (a.match(/-?\d+/g) || []).map(v => v / 700);
    if (op === 'M') { p = [[x = n[0], y = n[1]]]; runs.push(p); for (let i = 2; i < n.length; i += 2) p.push([x = n[i], y = n[i + 1]]); }
    else if (op === 'L') for (let i = 0; i < n.length; i += 2) p.push([x = n[i], y = n[i + 1]]);
    else if (op === 'H') p.push([x = n[0], y]);
    else if (op === 'V') p.push([x, y = n[0]]);
    else if (op === 'Q') for (let i = 0; i < n.length; i += 4) { const x0 = x, y0 = y; for (let k = 1; k <= 6; k++) { const t = k / 6, u = 1 - t; p.push([x = u * u * x0 + 2 * u * t * n[i] + t * t * n[i + 2], y = u * u * y0 + 2 * u * t * n[i + 1] + t * t * n[i + 3]]); } }
  }
  const area = c => c.reduce((s, q, i) => { const o = c[(i + 1) % c.length]; return s + (q[0] * o[1] - o[0] * q[1]) / 2; }, 0);
  for (const c of runs) if (Math.hypot(c[0][0] - c[c.length - 1][0], c[0][1] - c[c.length - 1][1]) < 1e-6) c.pop();
  const most = runs.reduce((a, c) => Math.abs(area(c)) > Math.abs(area(a)) ? c : a), sign = Math.sign(area(most));
  return digitRuns[ch] = { w: w / 700, sign, out: runs.filter(c => Math.sign(area(c)) === sign), holes: runs.filter(c => Math.sign(area(c)) !== sign) };
}
function castNumber(w, text) {
  const g = new THREE.Group(), stuff = stuffOf(w), r = rng32(77), v2 = (c, x) => c.map(p => new THREE.Vector2(p[0] + x, p[1])), dots = [];
  let x = 0;
  for (const ch of String(text)) {
    const G = digitOf(ch), sh = G.out.map(c => new THREE.Shape(v2(c, x)));
    for (const c of G.holes) sh[0].holes.push(new THREE.Path(v2(c, x)));
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.022, bevelSegments: 5, curveSegments: 1 }), stuff);
    o.position.y = 0.022; o.castShadow = o.receiveShadow = true; g.add(o);
    if (CAST_CAP[w]) for (const c of G.out.concat(G.holes)) for (let i = 0; i < c.length; i++) {
      const p = c[i], q = c[(i + 1) % c.length], dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
      if (L < 0.004 || -dx / L * G.sign < 0.6) continue;
      for (let j = 0, n = Math.max(1, Math.round(L / 0.04)); j <= n; j++) for (let k = 0; k < 4; k++) dots.push([p[0] + x + dx * j / n, p[1] + dy * j / n + 0.035, k * 0.085 + r() * 0.03, CAST_CAP[w][1] * (0.7 + r() * 0.6)]);
    }
    x += G.w * 0.985;
  }
  if (dots.length) g.add(castDots(dots, castMat({ color: CAST_CAP[w][0], roughness: 1 }), 0.65));
  for (const o of g.children) o.position.x -= x / 2;
  const turned = new THREE.Group(); turned.add(g); turned.rotation.y = 0.24; turned.userData.wide = x; return turned;
}
/* many little lumps as one mesh: [x, y, z, size] */
function castDots(list, m, flat = 1, geo = new THREE.SphereGeometry(1, 12, 9)) {
  const o = new THREE.InstancedMesh(geo, m, list.length), t = new THREE.Object3D();
  list.forEach(([x, y, z, s], i) => { t.position.set(x, y, z); t.scale.set(s, s * flat, s); t.updateMatrix(); o.setMatrixAt(i, t.matrix); });
  o.castShadow = o.receiveShadow = true; return o;
}

/* ---- the characters ---- */
const put = (g, geo, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
const ballOf = (g, r, m, x = 0, y = 0, z = 0, sy = 1) => { const o = put(g, new THREE.SphereGeometry(r, 40, 28), m, x, y, z); o.scale.y = sy; return o; };
/* a rounded block, from its middle */
function castBlock(w, h, d, r) {
  const a = w / 2 - r, b = h / 2 - r, s = new THREE.Shape();
  s.absarc(a, b, r * 0.5, 0, Math.PI / 2); s.absarc(-a, b, r * 0.5, Math.PI / 2, Math.PI); s.absarc(-a, -b, r * 0.5, Math.PI, Math.PI * 1.5); s.absarc(a, -b, r * 0.5, Math.PI * 1.5, Math.PI * 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - r, bevelEnabled: true, bevelThickness: r / 2, bevelSize: r / 2, bevelSegments: 5, curveSegments: 6 }); g.translate(0, 0, -(d - r) / 2); return g;
}
/* a round bar from one point to another */
function castLimb(g, m, a, b, r) {
  const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p), o = put(g, new THREE.CapsuleGeometry(r, d.length(), 8, 18), m);
  o.position.copy(p).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o;
}
const INKY = () => castMat({ color: '#17130F', roughness: 0.12, clearcoat: 1 });
/* a pair of eyes (or one) that look toward the number, and a mouth. skin: the lids' material */
function castFace(g, mood, { shut = false, y, z, s = 0.075, gap = 0.1, my = -0.15, mz = 0.02, mw = 0.09, skin, one = false, mouth = true, ink = null }) {
  const dark = ink || INKY(), white = castMat({ color: '#FFFFFF', roughness: 0.12, clearcoat: 1 }), look = mood === 'aww' ? [-0.16, -0.34] : mood === 'yay' ? [-0.05, 0.1] : [-0.3, 0.02];
  for (const k of one ? [0] : [-1, 1]) {
    const e = new THREE.Group(); e.position.set(k * gap, y, z); e.rotation.y = k * 0.22; g.add(e);
    if (shut) { const o = ballOf(e, s, skin); o.scale.z = 0.72; o.castShadow = false; const c = put(e, new THREE.TorusGeometry(s * 0.62, s * 0.13, 10, 24, Math.PI * 0.8), dark, 0, s * 0.4, s * 0.7); c.rotation.x = 0.12; c.rotation.z = Math.PI * 1.1; c.castShadow = false; continue; }
    const w = ballOf(e, s, white); w.scale.z = 0.72; w.castShadow = false;
    const pr = s * (mood === 'yay' ? 0.62 : 0.54), p = ballOf(e, pr, dark, look[0] * s, look[1] * s, s * 0.42); p.scale.z = 0.62; p.castShadow = false;
    const glint = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
    for (const [a, b, c] of [[-0.2, 0.26, 0.2], [0.16, -0.12, 0.09]]) { const h = new THREE.Mesh(new THREE.SphereGeometry(s * c, 10, 8), glint); h.position.set(look[0] * s + a * s, look[1] * s + b * s, s * 0.42 + pr * 0.6); e.add(h); }
    if (mood === 'aww' && skin) { const lid = put(e, new THREE.SphereGeometry(s * 1.09, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), skin); lid.scale.z = 0.86; lid.rotation.z = -k * 0.34; lid.rotation.x = 0.2; }
  }
  if (!mouth) return;
  if (mood === 'yay') {
    const s2 = new THREE.Shape(); s2.moveTo(-mw, 0); s2.quadraticCurveTo(0, mw * 0.22, mw, 0); s2.bezierCurveTo(mw * 0.95, -mw * 1.5, -mw * 0.95, -mw * 1.5, -mw, 0);
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s2, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3, curveSegments: 18 }), castMat({ color: '#4A0F17', roughness: 0.5 })); o.position.set(0, y + my + mw * 0.4, z + mz); o.rotation.x = -0.12; g.add(o);
    const t = ballOf(g, mw * 0.55, castMat({ color: '#F2677A', roughness: 0.4 }), 0, y + my - mw * 0.36, z + mz + 0.012, 0.55); t.scale.z = 0.3; t.castShadow = false;
  } else {
    const o = put(g, new THREE.TorusGeometry(mw * (mood === 'aww' ? 0.7 : 0.9), 0.013, 10, 26, Math.PI * 0.72), dark, 0, y + my + (mood === 'aww' ? -mw * 0.75 : mw * 0.75), z + mz); o.castShadow = false;
    o.rotation.z = mood === 'aww' ? Math.PI * 0.14 : Math.PI * 1.14;
  }
}
/* both arms: up for yay, one raised to say hello, down for aww. at: where the shoulder is */
function castArms(g, mood, m, { swing = 0, x, y, z = 0.02, r = 0.03, len = 0.24, hand = r * 1.7, hm = m }) {
  for (const k of [-1, 1]) {
    const a = (mood === 'yay' ? 1.0 : mood === 'aww' ? -1.15 : k > 0 ? 0.75 : -0.7) + (mood === 'yay' || k > 0 ? swing : 0), e = [k * (x + Math.cos(a) * len), y + Math.sin(a) * len, z + 0.05];
    castLimb(g, m, [k * x, y, z], e, r); if (hand) ballOf(g, hand, hm, e[0], e[1], e[2]);
  }
}
const CAST = {
  /* the digger: its cab is its head, its boom its arm */
  1: (mood, { shut, swing }) => {
    const g = new THREE.Group(), yel = castMat({ color: '#FFB912', roughness: 0.35, clearcoat: 0.7 }), dark = castMat({ color: '#232326', roughness: 0.7 }), steel = castMat({ color: '#4A4B52', roughness: 0.4, metalness: 0.6 }), glass = castMat({ color: '#2A3B46', roughness: 0.08, clearcoat: 1 });
    for (const k of [-1, 1]) { put(g, castBlock(0.17, 0.2, 0.6, 0.08), dark, k * 0.23, 0.1, 0); for (const q of [-0.2, 0, 0.2]) { const o = put(g, new THREE.CylinderGeometry(0.062, 0.062, 0.02, 24), steel, k * 0.32, 0.1, q); o.rotation.z = Math.PI / 2; } for (let i = 0; i < 6; i++) put(g, new THREE.BoxGeometry(0.175, 0.022, 0.03), steel, k * 0.23, 0.035 + i * 0.03, 0.302 - Math.abs(i - 2.5) * 0.006); }
    put(g, castBlock(0.56, 0.17, 0.5, 0.07), yel, 0, 0.27, -0.02); put(g, castBlock(0.44, 0.4, 0.38, 0.1), yel, -0.05, 0.54, -0.04); put(g, castBlock(0.36, 0.23, 0.04, 0.05), glass, -0.05, 0.585, 0.15);
    const hat = castMat({ color: '#FF6A2B', roughness: 0.3, clearcoat: 0.8 }), dome = put(g, new THREE.SphereGeometry(0.17, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), hat, -0.05, 0.745, -0.03); dome.scale.y = 0.8; put(g, new THREE.CylinderGeometry(0.225, 0.225, 0.022, 36), hat, -0.05, 0.75, -0.01); put(g, castBlock(0.05, 0.06, 0.3, 0.02), hat, -0.05, 0.86, -0.03);
    const lift = { yay: [[0.3, 0.32, 0.08], [0.46, 0.66, 0.12], [0.4, 0.98, 0.2]], idle: [[0.3, 0.32, 0.08], [0.47, 0.64, 0.14], [0.6, 0.42, 0.22]], aww: [[0.3, 0.32, 0.08], [0.48, 0.42, 0.16], [0.6, 0.17, 0.24]] }[mood];
    lift[2][1] += swing * 0.22; lift[2][0] += swing * 0.1; lift[1][1] += swing * 0.08;
    castLimb(g, yel, lift[0], lift[1], 0.045); castLimb(g, yel, lift[1], lift[2], 0.038); ballOf(g, 0.056, steel, ...lift[1]); const b = put(g, castBlock(0.17, 0.13, 0.15, 0.04), steel, lift[2][0], lift[2][1] - (mood === 'yay' ? -0.04 : 0.04), lift[2][2]); b.rotation.z = mood === 'yay' ? 0.3 : -0.2; for (const k of [-1, 0, 1]) put(g, new THREE.ConeGeometry(0.02, 0.06, 8), castMat({ color: '#D8DCE4', metalness: 0.7, roughness: 0.3 }), b.position.x + k * 0.05, b.position.y + (mood === 'yay' ? 0.09 : -0.09), b.position.z + 0.04).rotation.z = mood === 'yay' ? 0 : Math.PI;
    const f = new THREE.Group(); f.position.x = -0.05; g.add(f); castFace(f, mood, { shut, y: 0.6, z: 0.165, s: 0.088, gap: 0.093, my: -0.18, mz: 0.0, mw: 0.075, skin: yel }); return g;
  },
  /* the saguaro */
  2: (mood, { shut, swing }) => {
    const g = new THREE.Group(), m = castMat({ color: '#4FA24A', roughness: 0.6 }), ribs = o => { const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const t = Math.atan2(a.getZ(i), a.getX(i)), k = 1 + 0.045 * Math.cos(t * 12); a.setX(i, a.getX(i) * k); a.setZ(i, a.getZ(i) * k); } o.geometry.computeVertexNormals(); return o; };
    ribs(put(g, new THREE.CapsuleGeometry(0.2, 0.5, 20, 96), m, 0, 0.42, 0));
    for (const k of [-1, 1]) { const up = mood === 'aww' ? -1 : 1, y = mood === 'aww' ? 0.46 : k > 0 ? 0.36 : 0.44; castLimb(g, m, [k * 0.15, y, 0], [k * 0.33, y, 0.02], 0.072); ribs(castLimb(g, m, [k * 0.33, y, 0.02], [k * (mood === 'yay' ? 0.4 + swing * 0.18 : 0.33 + (k > 0 ? swing * 0.16 : 0)), y + up * (mood === 'yay' ? 0.32 : mood === 'aww' ? 0.16 : 0.18 + (k > 0 ? swing * 0.2 : 0)), 0.03], 0.072)); }
    const petal = castMat({ color: '#FF5C93', roughness: 0.5 }); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, o = ballOf(g, 0.05, petal, 0.05 + Math.cos(a) * 0.055, 0.88, 0.06 + Math.sin(a) * 0.055, 0.6); o.rotation.z = -Math.cos(a) * 0.5; } ballOf(g, 0.036, castMat({ color: CAST_GOLD }), 0.05, 0.9, 0.06);
    /* spines sit on the crests of the ribs, on the skin at every height, clear of the face */
    const sp = []; for (let i = 0; i <= 6; i++) for (let j = 0; j < 9; j++) { const a = i * Math.PI / 6, y = 0.1 + j * 0.08 + (i % 2) * 0.04, d = Math.max(0, 0.17 - y, y - 0.67), R = Math.sqrt(0.04 - d * d) * 1.045; if (y > 0.36 && Math.abs(a - Math.PI / 2) < 0.85) continue; sp.push([Math.cos(a) * R, y, Math.sin(a) * R, 0.0055]); } g.add(castDots(sp, castMat({ color: '#FFF6D8' })));
    castFace(g, mood, { shut, y: 0.64, z: 0.165, s: 0.073, gap: 0.082, my: -0.16, mz: 0.045, mw: 0.075, skin: m }); return g;
  },
  /* the idol, with leaves for hair */
  3: (mood, { shut, swing }) => {
    const g = new THREE.Group(), m = castMat({ roughness: 0.95, color: '#B4B79E' }), deep = castMat({ color: '#4B4A3A', roughness: 1 }), moss = castMat({ color: '#6CAB42', roughness: 1 });
    put(g, castBlock(0.52, 0.16, 0.42, 0.06), m, 0, 0.08, 0); put(g, castBlock(0.46, 0.62, 0.38, 0.09), m, 0, 0.45, 0); put(g, castBlock(0.5, 0.09, 0.16, 0.05), m, 0, 0.67, 0.14);
    put(g, castBlock(0.1, 0.2, 0.1, 0.05), m, 0, 0.51, 0.2); for (const k of [-1, 1]) { put(g, castBlock(0.09, 0.24, 0.16, 0.05), m, k * 0.26, 0.5, 0.02); const o = put(g, new THREE.TorusGeometry(0.042, 0.016, 10, 24), castMat({ color: CAST_GOLD, metalness: 0.8, roughness: 0.25 }), k * 0.27, 0.35, 0.06); o.rotation.y = 0.5; }
    const leaf = castMat({ color: '#3F9A3C', roughness: 0.6, side: THREE.DoubleSide }), lift = (mood === 'aww' ? 0.75 : mood === 'yay' ? 0.12 : 0.4) - swing * 0.4; for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, o = put(g, new THREE.ConeGeometry(0.055, 0.34, 10), leaf, Math.cos(a) * 0.09, 0.79, Math.sin(a) * 0.08); o.scale.z = 0.45; o.geometry.translate(0, 0.17, 0); o.rotation.order = 'YXZ'; o.rotation.y = -a + Math.PI / 2; o.rotation.x = lift + (i % 2) * 0.2; }
    const r = rng32(33), d = []; for (let i = 0; i < 40; i++) d.push([(r() - 0.5) * 0.44, 0.755 + r() * 0.012, (r() - 0.5) * 0.34, 0.03 + r() * 0.02]); for (let i = 0; i < 16; i++) d.push([(r() - 0.5) * 0.5, 0.16, 0.12 + r() * 0.08, 0.018 + r() * 0.02]); g.add(castDots(d, moss, 0.6));
    if (mood === 'yay') { put(g, castBlock(0.3, 0.15, 0.03, 0.05), deep, 0, 0.29, 0.185); for (const q of [-0.1, -0.034, 0.034, 0.1]) put(g, castBlock(0.05, 0.05, 0.03, 0.014), castMat({ color: '#FFFDF2', roughness: 0.4 }), q, 0.335, 0.2); }
    else { const o = put(g, castBlock(mood === 'aww' ? 0.18 : 0.26, 0.05, 0.03, 0.024), deep, 0, 0.29, 0.185); if (mood === 'idle') for (const q of [-0.07, 0, 0.07]) put(g, castBlock(0.045, 0.026, 0.03, 0.01), castMat({ color: '#FFFDF2', roughness: 0.4 }), q, 0.297, 0.198); o.rotation.z = mood === 'aww' ? 0.12 : 0; }
    castFace(g, mood, { shut, y: 0.555, z: 0.185, s: 0.074, gap: 0.118, skin: m, mouth: false }); return g;
  },
  /* the snowman */
  4: (mood, { shut, swing }) => {
    const g = new THREE.Group(), m = castMat({ color: '#FFFFFF', roughness: 0.95, emissive: '#9CC4E8', emissiveIntensity: 0.1 }), coal = castMat({ color: '#1B1816', roughness: 0.7 }), red = castMat({ color: '#E8344A', roughness: 0.85 }), slump = mood === 'aww' ? 0.045 : 0;
    ballOf(g, 0.29, m, 0, 0.255 - slump / 2, 0, 0.92 - slump); const top = new THREE.Group(); top.position.y = 0.62 - slump * 1.6; g.add(top); ballOf(top, 0.21, m);
    const scarf = put(g, new THREE.TorusGeometry(0.165, 0.045, 14, 40), red, 0, 0.47 - slump, 0.005); scarf.rotation.x = Math.PI / 2; const tail = put(g, castBlock(0.09, 0.22, 0.035, 0.03), red, 0.13, 0.36 - slump, 0.235); tail.rotation.set(-0.25, 0.4, 0.12);
    for (const y of [0.34, 0.24]) ballOf(g, 0.026, coal, -0.02, y - slump, y > 0.3 ? 0.272 : 0.285); const nose = put(top, new THREE.ConeGeometry(0.036, 0.2, 18), castMat({ color: '#FF8420', roughness: 0.6 }), -0.02, -0.02, 0.27); nose.rotation.set(Math.PI / 2, 0, 0.25);
    const hat = new THREE.Group(); hat.position.set(0.02, 0.17, 0); hat.rotation.z = mood === 'aww' ? -0.34 : -0.12; if (mood === 'yay') hat.position.y = 0.23 + swing * 0.1; top.add(hat); put(hat, new THREE.CylinderGeometry(0.21, 0.21, 0.024, 40), coal); put(hat, new THREE.CylinderGeometry(0.15, 0.135, 0.21, 40), coal, 0, 0.11, 0); put(hat, new THREE.CylinderGeometry(0.1385, 0.1375, 0.05, 40), red, 0, 0.04, 0);
    const wood = castMat({ color: '#5E4129', roughness: 0.9 }); for (const k of [-1, 1]) { const a = (mood === 'yay' ? 0.95 : mood === 'aww' ? -0.55 : k > 0 ? 0.7 : -0.1) + (mood === 'yay' || k > 0 ? swing : 0), s = [k * 0.23, 0.36, 0.02], e = [k * (0.23 + Math.cos(a) * 0.25), 0.36 + Math.sin(a) * 0.25, 0.06]; castLimb(g, wood, s, e, 0.014); for (const b of [0.6, -0.5]) castLimb(g, wood, e, [e[0] + k * Math.cos(a + b) * 0.07, e[1] + Math.sin(a + b) * 0.07, e[2] + 0.01], 0.01); }
    castFace(top, mood, { shut, y: 0.045, z: 0.165, s: 0.058, gap: 0.082, my: -0.145, mz: 0.035, mw: 0.065, skin: m }); return g;
  },
  /* the old pirate */
  5: (mood, { shut, swing }) => {
    const g = new THREE.Group(), m = castMat({ color: '#F6EEDA', roughness: 0.55, clearcoat: 0.2 }), deep = castMat({ color: '#2A1E16', roughness: 1 }), red = castMat({ color: '#D92B3E', roughness: 0.8 }), drop = mood === 'yay' ? 0.09 + swing * 0.12 : Math.max(0, swing) * 0.08;
    for (const k of [-1, 1]) { castLimb(g, m, [k * 0.34, 0.09, -0.12], [-k * 0.34, 0.33, -0.16], 0.04); for (const [x, y] of [[k * 0.36, 0.06], [k * 0.39, 0.12], [-k * 0.36, 0.37], [-k * 0.39, 0.31]]) ballOf(g, 0.052, m, x, y, x * k > 0 ? -0.12 : -0.16); }
    put(g, castBlock(0.3, 0.15, 0.26, 0.09), m, 0, 0.1, 0.03); if (drop) put(g, castBlock(0.25, 0.14, 0.16, 0.05), deep, 0, 0.21, 0.03);
    const s = new THREE.Group(); s.position.y = drop; if (mood === 'aww') { s.rotation.z = 0.13; s.position.set(0.05, -0.015, 0); } g.add(s); put(s, castBlock(0.3, 0.14, 0.26, 0.06), m, 0, 0.26, 0.04); const dome = ballOf(s, 0.29, m, 0, 0.51, 0, 0.95); dome.scale.z = 0.95;
    for (const y of [0.165, 0.215 + drop]) for (let i = 0; i < 5; i++) put(g, castBlock(0.045, 0.055, 0.03, 0.016), castMat({ color: '#FFFDF4', roughness: 0.3, clearcoat: 0.6 }), -0.1 + i * 0.05, y, 0.165);
    const nose = put(s, new THREE.ConeGeometry(0.036, 0.06, 3), deep, 0, 0.365, 0.262); nose.rotation.set(-0.1, Math.PI, 0); for (const k of [-1, 1]) { const o = ballOf(s, 0.1, deep, k * 0.115, 0.485, 0.212); o.scale.z = 0.5; }
    const cap = put(s, new THREE.SphereGeometry(0.302, 40, 18, 0, Math.PI * 2, 0, Math.PI * 0.4), red, 0, 0.515, -0.005); cap.scale.set(1, 0.96, 0.97); cap.rotation.x = -0.12; const d = [], r = rng32(5); for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, t = 0.25 + r() * 0.75; d.push([Math.sin(t) * Math.cos(a) * 0.303, 0.515 + Math.cos(t) * 0.29, Math.sin(t) * Math.sin(a) * 0.293 - 0.03, 0.017]); } s.add(castDots(d, castMat({ color: '#FFFFFF' }), 1));
    ballOf(s, 0.045, red, 0.28, 0.6, -0.05); for (const a of [-0.35, -0.95]) { const o = put(s, castBlock(0.17, 0.06, 0.025, 0.02), red, 0.35, 0.6 + a * 0.09, -0.05); o.rotation.z = a; }
    const f = new THREE.Group(); f.position.x = -0.115; s.add(f); castFace(f, mood, { shut, y: 0.485, z: 0.222, s: 0.07, one: true, mouth: false, skin: m }); const patch = ballOf(s, 0.094, castMat({ color: '#17130F', roughness: 0.6 }), 0.115, 0.485, 0.232); patch.scale.z = 0.42; const strap = put(s, new THREE.TorusGeometry(0.294, 0.011, 8, 60, Math.PI), castMat({ color: '#17130F' }), 0, 0.52, 0); strap.rotation.set(-1.45, 0.26, 0); return g;
  },
  /* the ember */
  6: (mood, { shut, swing }) => {
    const g = new THREE.Group(), m = stuffOf(6)[0].clone(); m.emissiveIntensity = mood === 'aww' ? 1.2 : 2.6; m.map = m.map.clone(); m.emissiveMap = m.emissiveMap.clone(); for (const t of [m.map, m.emissiveMap]) t.repeat.set(2, 1);
    const b = ballOf(g, 0.33, m, 0, 0.285, 0, mood === 'aww' ? 0.8 : 0.9), a = b.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), k = 1 + 0.035 * Math.sin(x * 17 + 1) * Math.cos(y * 15) + 0.03 * Math.sin(z * 13 + y * 9); a.setXYZ(i, x * k, y * k, z * k); } b.geometry.computeVertexNormals(); b.position.y = mood === 'aww' ? 0.255 : 0.285;
    const tall = { idle: 1, yay: 1.5, aww: 0.42 }[mood] + swing * 0.35, flame = (x, y, z, s, lean, c, e) => { const o = put(g, new THREE.LatheGeometry([[0, 0], [0.62, 0.1], [0.92, 0.42], [0.86, 0.8], [0.55, 1.35], [0.24, 1.9], [0, 2.4]].map(p => new THREE.Vector2(p[0] * s, p[1] * s * tall)), 24), castMat({ color: c, emissive: c, emissiveIntensity: e, roughness: 0.6 }), x, y, z); o.rotation.z = lean; o.castShadow = false; };
    const top = mood === 'aww' ? 0.45 : 0.52; flame(-0.14, top - 0.03, -0.04, 0.085, 0.3, '#FF4A08', 0.9); flame(0.14, top - 0.03, -0.04, 0.085, -0.3, '#FF4A08', 0.9); flame(0, top, -0.05, 0.12, 0.05, '#FF5208', 0.9); flame(-0.05, top, 0.03, 0.075, 0.16, '#FFA114', 1.0); flame(0.06, top, 0.02, 0.066, -0.16, '#FFA114', 1.0);
    const rock = castMat({ color: '#2B2326', roughness: 0.9 }); castArms(g, mood, rock, { swing, x: 0.29, y: 0.27, r: 0.034, len: 0.17, hand: 0.056 });
    castFace(g, mood, { shut, y: 0.35, z: 0.275, s: 0.082, gap: 0.1, my: -0.17, mz: 0.045, mw: 0.08, skin: rock, ink: mood === 'yay' ? null : castMat({ color: '#170C08', roughness: 0.3 }) }); return g;
  },
  /* the ghost */
  7: (mood, { shut, swing }) => {
    const g = new THREE.Group(), m = castMat({ color: '#F6F2FF', roughness: 0.55, emissive: '#8F7BFF', emissiveIntensity: 0.22, side: THREE.DoubleSide });
    const pts = [[0, 0.86], [0.1, 0.845], [0.19, 0.79], [0.25, 0.7], [0.275, 0.58], [0.285, 0.42], [0.31, 0.24], [0.345, 0.1]].reverse().map(p => new THREE.Vector2(p[0], p[1])), curve = new THREE.SplineCurve(pts).getPoints(40), geo = new THREE.LatheGeometry(curve, 90), a = geo.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), t = Math.atan2(z, x), k = Math.max(0, 1 - (y - 0.1) / 0.45); a.setXYZ(i, x * (1 + 0.1 * k * Math.cos(t * 7)), y + 0.055 * k * Math.cos(t * 7), z * (1 + 0.1 * k * Math.cos(t * 7))); } geo.computeVertexNormals(); put(g, geo, m);
    castArms(g, mood, m, { swing, x: 0.24, y: 0.47, r: 0.052, len: 0.16, hand: 0.066 }); const pink = castMat({ color: '#FF9CC0', roughness: 0.8 }); for (const k of [-1, 1]) { const o = ballOf(g, 0.036, pink, k * 0.17, 0.525, 0.212, 0.6); o.scale.z = 0.3; o.castShadow = false; }
    castFace(g, mood, { shut, y: 0.62, z: 0.215, s: 0.074, gap: 0.09, my: -0.15, mz: 0.075, mw: 0.07, skin: m }); return g;
  },
  /* the visitor, with one great eye */
  8: (mood, { shut, swing }) => {
    const g = new THREE.Group(), m = castMat({ color: '#7DDB3E', roughness: 0.35, clearcoat: 0.5, emissive: '#2E7A10', emissiveIntensity: 0.25 }), pale = castMat({ color: '#C9F59A', roughness: 0.5 }), gold = castMat({ color: '#FFD23A', emissive: '#FFB000', emissiveIntensity: mood === 'aww' ? 0.1 : 1.1 });
    const b = ballOf(g, 0.27, m, 0, 0.39, 0, 1.14); b.scale.z = 0.95; const belly = ballOf(g, 0.18, pale, 0, 0.27, 0.105, 0.85); belly.castShadow = false; for (const k of [-1, 1]) { const o = ballOf(g, 0.085, m, k * 0.13, 0.055, 0.05, 0.62); o.scale.z = 1.35; }
    for (const k of [-1, 1]) { const tip = mood === 'aww' ? [k * 0.25, 0.74, 0.06] : [k * 0.17, mood === 'yay' ? 0.96 : 0.9, 0]; castLimb(g, m, [k * 0.09, 0.66, 0], tip, 0.014); ballOf(g, 0.046, gold, ...tip); }
    castArms(g, mood, m, { swing, x: 0.235, y: 0.36, r: 0.032, len: 0.19, hand: 0.055 }); castFace(g, mood, { shut, y: 0.5, z: 0.215, s: 0.125, one: true, my: -0.2, mz: 0.092, mw: 0.08, skin: m }); return g;
  },
  /* the gumdrop */
  9: (mood, { shut, swing }) => {
    const g = new THREE.Group(), m = castMat({ color: '#35C46B', roughness: 0.3, clearcoat: 0.5, emissive: '#0E7A3A', emissiveIntensity: 0.3 }), pts = new THREE.SplineCurve([[0.001, 0.72], [0.12, 0.7], [0.2, 0.61], [0.25, 0.46], [0.29, 0.28], [0.32, 0.1], [0.29, 0.02], [0.001, 0]].reverse().map(p => new THREE.Vector2(p[0], p[1]))).getPoints(48); put(g, new THREE.LatheGeometry(pts, 60), m);
    const r = rng32(9), d = []; for (let i = 0; i < 900; i++) { const k = 3 + r() * 43, p = pts[Math.floor(k)].clone().lerp(pts[Math.floor(k) + 1], k % 1), a = r() * Math.PI * 2; if (Math.sin(a) > 0.55 && p.y > 0.26 && p.y < 0.6) continue; d.push([Math.cos(a) * p.x, p.y, Math.sin(a) * p.x, 0.004 + r() * 0.0045]); } g.add(castDots(d, castMat({ color: '#FFFFFF', roughness: 0.15, clearcoat: 1 }), 1, new THREE.OctahedronGeometry(1.35, 0)));
    const cane = stuffOf(9)[0], stick = castMat({ color: '#FFF6F8', roughness: 0.2, clearcoat: 1 }), twist = [cane, stick]; castArms(g, mood, twist[0], { swing, x: 0.25, y: 0.33, r: 0.03, len: 0.2, hand: 0.05, hm: castMat({ color: '#FFFFFF', roughness: 0.2, clearcoat: 1 }) });
    const mint = new THREE.Group(); mint.position.set(0.02, mood === 'yay' ? 0.8 : 0.765, 0); mint.rotation.set(0.55, 0, mood === 'aww' ? -0.4 : -0.14); g.add(mint); const pie = castTex(256, x => { for (let i = 0; i < 12; i++) { x.fillStyle = i % 2 ? '#FFFFFF' : '#E3174F'; x.beginPath(); x.moveTo(128, 128); x.arc(128, 128, 190, i * Math.PI / 6, (i + 1) * Math.PI / 6); x.fill(); } }); put(mint, new THREE.CylinderGeometry(0.17, 0.17, 0.055, 48), [castMat({ color: '#FFFFFF', roughness: 0.2, clearcoat: 1 }), castMat({ map: pie, roughness: 0.15, clearcoat: 1 }), castMat({ map: pie, roughness: 0.2 })]);
    castFace(g, mood, { shut, y: 0.47, z: 0.205, s: 0.074, gap: 0.088, my: -0.15, mz: 0.098, mw: 0.075, skin: m }); return g;
  },
  /* the little cloud who is king */
  10: (mood, { shut, swing }) => {
    const g = new THREE.Group(), dull = mood === 'aww', m = castMat({ color: dull ? '#C3CCDD' : '#FFFFFF', roughness: 1, emissive: '#8FA8D8', emissiveIntensity: 0.2 }), up = dull ? 0.06 : 0.12;
    for (const [x, y, z, s] of [[0, 0.3, 0, 0.27], [-0.25, 0.2, -0.02, 0.18], [0.26, 0.21, -0.01, 0.19], [-0.13, 0.43, -0.05, 0.18], [0.14, 0.42, -0.04, 0.17], [-0.12, 0.14, 0.08, 0.15], [0.12, 0.14, 0.08, 0.15], [-0.4, 0.15, -0.03, 0.1], [0.42, 0.15, -0.03, 0.105]]) ballOf(g, s, m, x, y + up, z);
    const gold = castMat({ color: '#FFC22E', metalness: 0.85, roughness: 0.22 }), cr = new THREE.Group(); cr.position.set(0.02, up + (mood === 'yay' ? 0.66 + swing * 0.12 : 0.575 + swing * 0.05), 0); cr.rotation.z = dull ? -0.3 : -0.1; g.add(cr); put(cr, new THREE.CylinderGeometry(0.135, 0.125, 0.07, 40, 1, true), Object.assign(gold.clone(), { side: THREE.DoubleSide })); const rim = put(cr, new THREE.TorusGeometry(0.126, 0.014, 10, 40), gold, 0, -0.03, 0); rim.rotation.x = Math.PI / 2;
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + 0.2, o = put(cr, new THREE.ConeGeometry(0.046, 0.11, 4), gold, Math.cos(a) * 0.13, 0.07, Math.sin(a) * 0.13); o.scale.z = 0.4; o.rotation.y = -a + Math.PI / 2; ballOf(cr, 0.019, castMat({ color: i % 2 ? '#E8344A' : '#FFFFFF', roughness: 0.15, clearcoat: 1 }), Math.cos(a) * 0.13, 0.13, Math.sin(a) * 0.13); }
    if (dull) for (const [x, y] of [[-0.2, 0.05], [0.05, 0.02], [0.27, 0.06]]) ballOf(g, 0.022, castMat({ color: '#9FD4F5', roughness: 0.1, clearcoat: 1 }), x, y, 0.12, 1.5);
    const pink = castMat({ color: '#FFB3C9', roughness: 0.9 }); for (const k of [-1, 1]) { const o = ballOf(g, 0.038, pink, k * 0.185, 0.24 + up, 0.215, 0.6); o.scale.z = 0.3; o.castShadow = false; }
    castFace(g, mood, { shut, y: 0.34 + up, z: 0.225, s: 0.07, gap: 0.092, my: -0.14, mz: 0.045, mw: 0.07, skin: m }); return g;
  },
  /* the windmill */
  98: (mood, { shut, swing }) => {
    const g = new THREE.Group(), m = castMat({ color: '#FFFBF0', roughness: 0.6 }), red = castMat({ color: '#E2473C', roughness: 0.5, clearcoat: 0.3 }), green = castMat({ color: '#2E8A48', roughness: 0.6 }), wood = castMat({ color: '#8A5F38', roughness: 0.8 });
    put(g, new THREE.CylinderGeometry(0.33, 0.34, 0.06, 8), green, 0, 0.03, 0).rotation.y = Math.PI / 8; put(g, new THREE.CylinderGeometry(0.2, 0.3, 0.56, 8), m, 0, 0.33, 0).rotation.y = Math.PI / 8; put(g, new THREE.CylinderGeometry(0.225, 0.225, 0.04, 8), red, 0, 0.61, 0).rotation.y = Math.PI / 8; put(g, new THREE.ConeGeometry(0.25, 0.24, 8), red, 0, 0.75, 0).rotation.y = Math.PI / 8;
    const hub = new THREE.Group(); hub.position.set(0, 0.76, 0.21); hub.rotation.z = { idle: 0.68, yay: Math.PI / 4, aww: 0.98 }[mood] + swing * 0.5; g.add(hub); ballOf(hub, 0.042, castMat({ color: CAST_GOLD, metalness: 0.7, roughness: 0.25 }), 0, 0, 0.02);
    for (let i = 0; i < 4; i++) { const s = new THREE.Group(); s.rotation.z = i * Math.PI / 2; hub.add(s); put(s, castBlock(0.022, 0.37, 0.018, 0.006), wood, 0, 0.185, 0); put(s, castBlock(0.1, 0.25, 0.008, 0.004), i % 2 ? red : m, 0.055, 0.24, 0); for (const y of [0.12, 0.18, 0.24, 0.3, 0.36]) put(s, castBlock(0.115, 0.01, 0.014, 0.004), wood, 0.055, y, 0.004); }
    castFace(g, mood, { shut, y: 0.4, z: 0.225, s: 0.07, gap: 0.083, my: -0.15, mz: 0.045, mw: 0.07, skin: m }); return g;
  },
  /* the stunt ball */
  99: (mood, { shut, swing }) => {
    const g = new THREE.Group(), c = 0.31, m = castMat({ color: '#FFFFFF', roughness: 0.3, clearcoat: 0.8 }), b = put(g, new THREE.IcosahedronGeometry(c, 40), m, 0, c + 0.05, 0), a = b.geometry.attributes.position, dirs = []; for (let i = 0; i < 150; i++) { const y = 1 - 2 * (i + 0.5) / 150, t = i * 2.39996, q = Math.sqrt(1 - y * y); dirs.push([Math.cos(t) * q, y, Math.sin(t) * q]); }
    for (let i = 0; i < a.count; i++) { const x = a.getX(i) / c, y = a.getY(i) / c, z = a.getZ(i) / c; let k = 0; for (const p of dirs) { const e = x * p[0] + y * p[1] + z * p[2]; if (e > 0.9945) k = Math.max(k, (e - 0.9945) / 0.0055); } const s = c * (1 - 0.045 * Math.sqrt(k)); a.setXYZ(i, x * s, y * s, z * s); } b.geometry.computeVertexNormals();
    const pink = castMat({ color: '#FF4F9A', roughness: 0.8 }), band = put(g, new THREE.CylinderGeometry(0.262, 0.293, 0.085, 60, 1, true), Object.assign(pink.clone(), { side: THREE.DoubleSide }), 0, c + 0.2, 0); band.scale.setScalar(1.02); const line = put(g, new THREE.CylinderGeometry(0.277, 0.284, 0.02, 60, 1, true), castMat({ color: '#2EF2FF', emissive: '#2EF2FF', emissiveIntensity: 0.6 }), 0, c + 0.2, 0); line.scale.setScalar(1.035);
    ballOf(g, 0.04, pink, 0.27, c + 0.21, -0.05); for (const q of [-0.3, -0.95]) { const o = put(g, castBlock(0.17, 0.055, 0.02, 0.016), pink, 0.34, c + 0.21 + q * 0.09, -0.05); o.rotation.z = q + (mood === 'yay' ? 0.8 : 0); }
    const shoe = castMat({ color: '#FF4F9A', roughness: 0.4, clearcoat: 0.6 }); for (const k of [-1, 1]) { const o = ballOf(g, 0.08, shoe, k * 0.12, 0.045, 0.06, 0.58); o.scale.z = 1.45; } castArms(g, mood, m, { swing, x: 0.29, y: c, r: 0.028, len: 0.17, hand: 0.055 });
    castFace(g, mood, { shut, y: c + 0.1, z: 0.272, s: 0.076, gap: 0.092, my: -0.16, mz: 0.04, mw: 0.078, skin: m }); return g;
  }
};

/* ---- the studio ---- */
let castRoom = null;
function castStudio() {
  if (castRoom) return castRoom;
  const s = new THREE.Scene(), sunny = new THREE.DirectionalLight(0xffdcb4, 3.6), rim = new THREE.DirectionalLight(0xbfd4ff, 1.1);
  Object.assign(sunny.shadow.camera, { left: -1.7, right: 1.7, top: 1.7, bottom: -1.7, near: 1, far: 12 }); sunny.castShadow = true; sunny.shadow.mapSize.set(1024, 1024); sunny.shadow.normalBias = 0.012; sunny.shadow.bias = -0.0004; rim.position.set(2.4, 2, -2.6);
  s.add(sunny, sunny.target, rim, new THREE.HemisphereLight(0xfff6e6, 0x9a8f7a, 0.55));
  /* what shines in the glossy ones: a pale sky, warm ground, a big window on the left and a strip on the right */
  const e = new THREE.Scene(), glow = (c, k) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }), box = (w, h, x, y, z, k) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), glow('#fff4e2', k)); o.position.set(x, y, z); o.lookAt(0, 0, 0); e.add(o); };
  const dome = new THREE.SphereGeometry(20, 32, 16), col = [], p = dome.attributes.position, a = new THREE.Color('#5d5646'), b = new THREE.Color('#aebfd4'), t = new THREE.Color(); for (let i = 0; i < p.count; i++) { t.lerpColors(a, b, clamp(p.getY(i) / 12 + 0.45, 0, 1)); col.push(t.r, t.g, t.b); } dome.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); e.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  box(7, 9, -9, 7, 6, 5); box(2, 9, 10, 4, 2, 3); box(8, 2, 0, 10, -5, 2.5);
  const pm = new THREE.PMREMGenerator(renderer); s.environment = pm.fromScene(e, 0.02, 0.1, 100).texture; pm.dispose(); s.environmentIntensity = 0.75;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShadowMaterial({ opacity: 0.5, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; s.add(floor);
  /* the dark where it touches the ground */
  const touch = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(0.55, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }) })); touch.rotation.x = -Math.PI / 2; touch.position.y = 0.002; touch.renderOrder = 1; s.add(touch);
  const stage = new THREE.Group(); s.add(stage);
  return castRoom = { s, sunny, floor, touch, stage, cam: new THREE.PerspectiveCamera(20, 1, 0.5, 30) };
}
/* the darkroom: what stands on the studio's stage, looked at n times on a clear ground and developed as one picture.
   lens3(cam, jx, jy) sets the camera for a look, moved by jx, jy of a pixel */
function castShoot(W, H, n, lens3) {
  const st = castStudio(), cam = st.cam;
  const F = THREE.HalfFloatType, one = new THREE.WebGLRenderTarget(W, H, { type: F, samples: 4 }), sum = new THREE.WebGLRenderTarget(W, H, { type: F, depthBuffer: false }), out = new THREE.WebGLRenderTarget(W, H, { depthBuffer: false });
  const VS = 'varying vec2 vU; void main() { vU = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }', flatM = { vertexShader: VS, depthTest: false, depthWrite: false, toneMapped: false };
  const add = new THREE.ShaderMaterial(Object.assign({ uniforms: { t: { value: one.texture }, k: { value: 1 / n } }, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, fragmentShader: 'uniform sampler2D t; uniform float k; varying vec2 vU; void main() { vec4 c = texture2D( t, vU ); gl_FragColor = vec4( min( c.rgb, vec3( 24.0 ) ), c.a ) * k; }' }, flatM));
  /* ACES as three.js has it, so a character sits in the light of the picture behind it */
  const dev = new THREE.ShaderMaterial(Object.assign({ uniforms: { t: { value: sum.texture }, ex: { value: 1.03 } }, blending: THREE.NoBlending, fragmentShader: `uniform sampler2D t; uniform float ex; varying vec2 vU;
    vec3 fit( vec3 v ) { return ( v * ( v + 0.0245786 ) - 0.000090537 ) / ( v * ( 0.983729 * v + 0.4329510 ) + 0.238081 ); }
    void main() {
      vec4 c = texture2D( t, vU ); vec3 v = c.a > 0.0 ? c.rgb / c.a * ex / 0.6 : vec3( 0.0 );
      v = mat3( 0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777 ) * v;
      v = clamp( mat3( 1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602 ) * fit( v ), 0.0, 1.0 );
      gl_FragColor = vec4( mix( pow( v, vec3( 0.41666 ) ) * 1.055 - 0.055, v * 12.92, vec3( lessThanEqual( v, vec3( 0.0031308 ) ) ) ), c.a );
    }` }, flatM));
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), add), flat = new THREE.Scene(), lens = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; flat.add(quad);
  const was = { t: renderer.getRenderTarget(), c: renderer.getClearColor(new THREE.Color()), a: renderer.getClearAlpha(), auto: renderer.autoClear };
  renderer.setClearColor(0, 0); renderer.autoClear = true;
  for (let i = 0; i < n; i++) {
    /* each look moves by part of a pixel, and the sun by a little of its width */
    const jx = (i * 0.7548 + 0.5) % 1 - 0.5, jy = (i * 0.5698 + 0.5) % 1 - 0.5, q = Math.sqrt((i + 0.5) / n) * 0.42, t = i * 2.39996;
    st.sunny.position.set(-2.9 + Math.cos(t) * q, 4.7 + Math.sin(t) * q, 3.0); st.sunny.target.position.set(0, 0.45, 0); st.sunny.target.updateMatrixWorld();
    lens3(cam, jx, jy); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(true);
    renderer.setRenderTarget(one); renderer.render(st.s, cam);
    renderer.setRenderTarget(sum); if (!i) renderer.clear(); renderer.autoClear = false; renderer.render(flat, lens); renderer.autoClear = true;
  }
  quad.material = dev; renderer.setRenderTarget(out); renderer.render(flat, lens);
  const px = new Uint8Array(W * H * 4), canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d'), pic = ctx.createImageData(W, H); renderer.readRenderTargetPixels(out, 0, 0, W, H, px);
  for (let y = 0; y < H; y++) pic.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4);
  ctx.putImageData(pic, 0, 0);
  renderer.setRenderTarget(was.t); renderer.setClearColor(was.c, was.a); renderer.autoClear = was.auto;
  for (const o of [one, sum, out, add, dev, quad.geometry]) o.dispose();
  return canvas;
}
/* Takes one: { w: world, text } a number, or { w: world, mood } its character, or with part 'shadow' only what
   the character throws on the ground. Moods: 'idle' (with 'blink' and 'wave' to swap in now and then), 'yay' (with
   'hop', its arms halfway down, for the other half of a bounce) and 'aww'. unit: canvas px to one unit; n: looks at it.
   -> { canvas, unit, left, foot, wide }: the px from the left edge to its middle, from the foot of the
   canvas up to the ground, and how wide the number stands, all in canvas px. */
const CAST_BOX = { l: 0.72, r: 1.05, t: 1.2, b: 0.13 };
const CAST_POSE = { idle: { mood: 'idle' }, blink: { mood: 'idle', shut: true }, wave: { mood: 'idle', swing: 0.5 }, yay: { mood: 'yay' }, hop: { mood: 'yay', swing: -0.45 }, aww: { mood: 'aww' } };
function castArt({ w, text = null, mood = 'idle', part = null, unit = 300, n = 8 }) {
  const pose = Object.assign({ shut: false, swing: 0 }, CAST_POSE[mood]), st = castStudio(), who = text === null ? CAST[w](pose.mood, pose) : castNumber(w, text), wide = text === null ? 0 : who.userData.wide;
  const l = text === null ? CAST_BOX.l : wide / 2 + 0.14, r = text === null ? CAST_BOX.r : wide / 2 + 0.86, W = Math.round((l + r) * unit), H = Math.round((CAST_BOX.t + CAST_BOX.b) * unit), quiet = [];
  if (text === null && part !== 'shadow') who.rotation.y = -0.2;
  if (part === 'shadow') who.rotation.y = -0.2;
  st.stage.add(who); st.floor.visible = st.touch.visible = text !== null || part === 'shadow'; st.touch.scale.set(text === null ? 0.86 : wide + 0.26, 0.62, 1);
  if (part === 'shadow') who.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (!quiet.includes(m)) { quiet.push(m); m.colorWrite = false; m.depthWrite = false; } });
  /* the lens of the hero picture: three metres off, a little above, the number 62 cm tall */
  const D = 4.84, eye = new THREE.Vector3(0, 0.48, D), near = 0.5, s = near / D;
  const canvas = castShoot(W, H, n, (cam, jx, jy) => { jx /= unit; jy /= unit; cam.position.copy(eye); cam.rotation.set(0, 0, 0); cam.projectionMatrix.makePerspective((-l + jx) * s, (r + jx) * s, (CAST_BOX.t - eye.y + jy) * s, (-CAST_BOX.b - eye.y + jy) * s, near, 30); });
  for (const m of quiet) { m.colorWrite = true; m.depthWrite = true; }
  st.stage.remove(who); who.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material && text === null) for (const m of [].concat(o.material)) if (!Object.values(castStuff).flat().includes(m)) m.dispose(); });
  return { canvas, unit, left: Math.round(l * unit), foot: Math.round(CAST_BOX.b * unit), wide: Math.round(wide * unit) };
}
