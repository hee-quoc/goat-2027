{
const $ = id => document.getElementById(id), view = $('view'), scr = view.getContext('2d');
const SCARVES = [['#ff5a5f', '#b5304a', 0], ['#ffc94a', '#d8912a', 3], ['#5ad1e0', '#2f8fb0', 6], ['#b48cf2', '#7450b8', 9], ['#7ee07a', '#2a8a62', 12], ['#ffffff', '#c7c9e6', 15]];
let save = { v: 0, best: {}, scarf: 0, sound: true, food: {} };
try { save = Object.assign(save, JSON.parse(localStorage.getItem('tho-vot') || '{}')); } catch (e) {}
if (save.v !== 2) { // progress used to be stored by level number; now by month
  const old = save.best; save.best = {}; [1, 4, 7, 10, 12].forEach((month, i) => { if (old[i]) save.best[month] = old[i]; }); save.v = 2; delete save.un;
}
const bestOf = i => save.best[LEVELS[i].month], isOpen = i => i === 0 || LEVELS.some((_, j) => j >= i - 1 && bestOf(j)); // anything up to one past the furthest month finished
const store = () => { try { localStorage.setItem('tho-vot', JSON.stringify(save)); } catch (e) {} };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const g = scr; // drawn straight to the screen, scaled up, so things can move by single screen pixels
let VW = 320, VH = 180, SC = 4;
function resize() {
  const d = devicePixelRatio || 1, W = innerWidth * d, H = innerHeight * d;
  const fit = Math.min(Math.max(W, H) / 290, Math.min(W, H) / 168), even = Math.floor(fit / 2) * 2; SC = Math.max(2, fit - even > 1.4 ? even + 2 : even); // always even, so the fine canvas lands on whole pixels
  VW = Math.ceil(W / SC); VH = Math.ceil(H / SC); view.width = W; view.height = H; g.imageSmoothingEnabled = false;
}
addEventListener('resize', resize); resize();

let pressed = {}, mon = 1, season = 'spring', look = 1, earthPat = null, toastT = 0, L, S, lv = 0, img, mode = 'menu', keys = { l: 0, r: 0, u: 0, d: 0, j: 0 }, taps = new Map(), seq = 0, held = false, keyArt = [], thread = null, got, cp, deaths, frames, combo, cam = { x: 0, y: 0 }, parts = [], shake = 0, stop = 0, wipe = 0, deadT = 0, sq = 0, scarf = [], pops = {};
const anim = { t: 0 }, heroes = []; // one sprite set per scarf colour, drawn on first use

function load(n, done) {
  lv = n; L = buildLevel(LEVELS[n]); Backdrop.load(n, done); mon = LEVELS[n].month; season = seasonOf(mon); keyArt = PALETTES[mon - 1].map(keyIcon);
  let nk = 0, nf = 0; for (const it of L.items) { if (it.k === 'key') it.n = nk++; else it.f = MENU[mon - 1][nf++ % MENU[mon - 1].length]; it.img = it.k === 'key' ? keyArt[it.n] : FOOD[it.f].img; } img = renderLevel(L, mon); S = newState(L); got = new Set(); cp = null; deaths = 0; frames = 0; combo = 0; parts = []; deadT = 0; wipe = 0; pops = {};
  scarf = Array.from({ length: 7 }, () => ({ x: S.x, y: S.y + 7 })); snapCam(); hud();
}
const aim = () => ({ x: S.x + 5 - VW / 2 + look * VW * .1, y: S.y - VH * .52 });
const clampCam = c => { const w = L.w * T, h = L.h * T; c.x = w < VW ? (w - VW) / 2 : Math.max(-8, Math.min(w - VW + 8, c.x)); c.y = h < VH ? (h - VH) / 2 : Math.min(h - VH, c.y); return c; };
// smooth motion: remember where things were one step ago, and draw in between
let was = null, A = 1; const between = (a, b) => a + (b - a) * A, qz = v => Math.round(v * SC) / SC;
const mark = () => { was = { x: S.x, y: S.y, cx: cam.x, cy: cam.y, sc: scarf.map(p => ({ x: p.x, y: p.y })) }; };
const snapCam = () => { look = S.dir; cam = clampCam(aim()); mark(); };
const canvasOf = a => { const c = document.createElement('canvas'); c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); return c; };
function hud() {
  const k = L.items.filter((i, n) => i.k === 'key' && got.has(n)).length, c = got.size - k;
  $('keys').replaceChildren(...keyArt.map((a, i) => { const c = canvasOf(a); c.style.opacity = L.items.some((it, n) => it.n === i && got.has(n)) ? 1 : .45; return c; })); $('carrots').lastElementChild.textContent = '×' + c; $('lvname').textContent = MONTHS[LEVELS[lv].month - 1] + ' · ' + L.name; return [k, c];
}
$('carrots').firstElementChild.replaceWith(canvasOf(FOOD[0].img));

// particles
const puff = (x, y, n, sp = 1, up = .4) => { for (let i = 0; i < n; i++) parts.push({ k: 'puff', x: x + (Math.random() - .5) * 8, y: y - Math.random() * 3, vx: (Math.random() - .5) * sp, vy: -Math.random() * up, r: 2 + Math.random() * 3, t: 0, m: 16 + Math.random() * 12 }); };
const ring = (x, y, col, R = 14) => parts.push({ k: 'ring', x, y, col, R, t: 0, m: 20 });
const flash = (x, y) => parts.push({ k: 'flash', x, y, t: 0, m: 7 });
const bits = (x, y, cols, n = 12, sp = 2.4) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = sp * (.4 + Math.random() * .6); parts.push({ k: 'bit', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, col: cols[i % cols.length], t: 0, m: 26 + Math.random() * 16 }); } };
function onEv(k, a) {
  Sound.play(k); const cx = S.x + 5, fy = S.y + PH;
  if (k === 'jump') { sq = -1; puff(cx, fy, 6, 1.6); }
  if (k === 'walljump') { sq = -1; puff(cx - S.dir * 6, fy - 5, 6, 1, 1); parts.push({ k: 'arc', x: cx - S.dir * 5, y: fy - 5, d: S.dir, t: 0, m: 16 }); }
  if (k === 'land') { sq = 1; if (a > 2) puff(cx, fy, 7, 2.6, .2); combo = 0; }
  if (k === 'bounce') { pops[a.x] = 12; sq = -1; ring(cx, fy, '#fff', 16); }
  if (k === 'hop') { sq = -1; ring(cx, fy, BOOSTS.air.col, 14); puff(cx, fy, 4, 1.4); }
  if (k === 'saved') { ring(cx, S.y + 6, BOOSTS.shield.col, 26); flash(cx, S.y + 6); bits(cx, S.y + 6, [BOOSTS.shield.col, PAL.w], 14); shake = still ? 0 : 4; }
  if (k === 'ram') { sq = .6; puff(cx - S.dir * 7, fy, 7, 1.4, .3); }
  if (k === 'bonk') { shake = still ? 0 : 5; flash(cx + S.dir * 9, S.y + 7); puff(cx + S.dir * 9, S.y + 9, 5, 1.6, 1); }
  if (k === 'boing') { sq = -1; ring(cx, fy, '#fff', 12); }
  if (k === 'hit') { flash(a.x + 6, a.y + 4); bits(a.x + 6, a.y + 5, [PAL.c, PAL.C, C.line], 9); parts.push({ k: 'bug', x: a.x + 6, y: a.y + 4, vx: a.d * 3.2, vy: -3.6, t: 0, m: 60 }); shake = still ? 0 : 4; stop = 2; }
}
function boost(k) { const fresh = !S[k]; if (k === 'shield') S.shield = 1; else S[k] = BOOST[k]; if (k === 'air') S.hop = 1; if (fresh) { Sound.play('boost', ['fast', 'high', 'shield', 'air'].indexOf(k)); ring(S.x + 5, S.y + 6, BOOSTS[k].col, 20); } }
const chips = {}; for (const k in BOOSTS) { const d = document.createElement('div'), n = document.createElement('span'), b = document.createElement('i'); d.append(n, b); n.textContent = BOOSTS[k].name; d.style.setProperty('--c', BOOSTS[k].col); d.hidden = true; $('boosts').append(d); chips[k] = d; }
function showBoosts() { for (const k in chips) { const v = S[k], d = chips[k]; if (d.hidden !== !v) d.hidden = !v; if (v) d.lastChild.style.transform = `scaleX(${k === 'shield' ? 1 : (v / BOOST[k]).toFixed(2)})`; } }
function tick() {
  mark(); anim.t++; if (mode !== 'pause' && !stop) Backdrop.tick(); if (toastT && !--toastT) $('toast').textContent = '';
  if (mode === 'menu') { cam.x += .35; if (cam.x > L.w * T - VW) { cam.x = 0; mark(); } }
  else if (mode === 'play') {
    if (stop) { stop--; return; }
    if (deadT) { if (++deadT === 34) respawn(); }
    else {
      frames++; step(L, S, input(), onEv); pressed = {}; // a press shorter than one step still counts once
      hint(); if (S.t % 3 === 0) showBoosts();
      if (S.ram || S.fast && Math.abs(S.vx) > 1.5 && S.t % 3 === 0) parts.push({ k: 'dash', c: S.ram ? '#ffffff' : 0, x: S.x + 5 - S.dir * 9, y: S.y + 2 + Math.random() * 10, d: S.dir, t: 0, m: 10 });
      if (S.ground && Math.abs(S.vx) > 1 && S.t % 4 === 0) parts.push({ k: 'puff', x: S.x + 5 - S.dir * 7, y: S.y + 12, vx: -S.dir * .2, vy: -.15, r: 1.5 + Math.random() * 2.2, t: 0, m: 18 });
      if (S.wall && S.vy > 0 && S.t % 4 === 0) parts.push({ k: 'puff', x: S.x + 5 + S.dir * 5, y: S.y + 2, vx: 0, vy: -.3, r: 2, t: 0, m: 14 });
      L.items.forEach((it, i) => { if (!got.has(i) && touches(S, it, 7)) { got.add(i); if (it.k === 'key') { Sound.play('key'); const p = PALETTES[mon - 1][it.n]; flash(it.x, it.y); ring(it.x, it.y, p[2], 24); bits(it.x, it.y, p, 18); Backdrop.start(it.n); if (still) Backdrop.w[it.n] = 1e5; thread = { x: it.x, y: it.y, t: 0 }; Sound.play('weave', it.n); } else { Sound.play('c', combo++); ring(it.x, it.y, '#fff'); bits(it.x, it.y, [PAL.g, PAL.l, PAL.G], 5, 1.4); if (!save.food[it.f]) { save.food[it.f] = 1; store(); $('toast').textContent = 'New: ' + FOOD[it.f].name; toastT = 130; } boost(FOOD[it.f].boost); } hud(); } });
      L.flags.forEach(f => { if (cp !== f && !f.on && Math.abs(S.x - f.x) < 14 && S.y < f.y && S.y > f.y - 40) { f.on = true; cp = f; Sound.play('flag'); bits(f.x + 8, f.y - 34, [PAL.r, PAL.y, PAL.w, PAL.c], 16); } });
      if (S.dead) { deadT = 1; deaths++; shake = still ? 0 : 7; Sound.play('dead'); flash(S.x + 5, S.y + 6); bits(S.x + 5, S.y + 6, [PAL.e, PAL.h, SCARVES[save.scarf][0]], 18, 3); }
      else if (S.win) finish();
    }
  } else if (mode === 'win' && anim.t % 14 === 0) bits(cam.x + Math.random() * VW, cam.y + Math.random() * VH * .5, [PAL.r, PAL.y, PAL.c, PAL.g], 14);
  if (mode === 'pause') return;
  sq *= .82; if (shake) shake--; for (const k in pops) if (pops[k]) pops[k]--;
  parts = parts.filter(p => { p.t++; if (p.vx !== undefined) { p.x += p.vx; p.y += p.vy; if (p.k === 'bit') p.vy += .14; if (p.k === 'bug') p.vy += .24; } return p.t < p.m; });
  // scarf trails behind with inertia
  scarf[0].x = S.x + 5 - S.dir * 7; scarf[0].y = S.y + 4;
  for (let i = 1; i < scarf.length; i++) { const p = scarf[i], q = scarf[i - 1]; p.y += .35 + Math.sin(anim.t * .3 - i) * .35; p.x -= S.dir * .3; const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; if (d > 2.3) { p.x = q.x + dx / d * 2.3; p.y = q.y + dy / d * 2.3; } }
  if (mode !== 'menu' && !deadT) { look += (S.dir - look) * .035; const a = clampCam(aim()); cam.x += (a.x - cam.x) * .12; cam.y += (a.y - cam.y) * .08; }
}
function respawn() { const t = S.t; S = newState(L); S.t = t; if (cp) { S.x = cp.x + 3; S.y = cp.y - PH; S.dir = cp.dir; } deadT = 0; combo = 0; wipe = 1; for (const p of scarf) { p.x = S.x; p.y = S.y; } snapCam(); S.held = !!input().jump; S.rheld = !!input().ram; }
function finish() {
  const [k, c] = hud(), all = L.items.length - 3, mo = LEVELS[lv].month, b = save.best[mo] || { k: 0, c: 0 }, s = (frames / 60).toFixed(1);
  save.best[mo] = { k: Math.max(b.k, k), c: Math.max(b.c, c), s: Math.min(b.s || 1e9, +s) }; store();
  Sound.play('win'); setMode('win'); const last = lv === LEVELS.length - 1;
  $('wTitle').textContent = (lv === LEVELS.length - 1 ? 'What a year!' : MONTHS[mo - 1] + ' done!');
  $('wKeys').replaceChildren(...[0, 1, 2].map(i => { const q = document.createElement('canvas'); q.width = keyArt[i].width; q.height = keyArt[i].height; q.style.cssText = 'width:80px;opacity:' + (L.items.some((it, n) => it.n === i && got.has(n)) ? 1 : .2); q.getContext('2d').drawImage(keyArt[i], 0, 0); return q; }));
  $('wStats').textContent = `Forage ${c}/${all} · ${s}s · ${deaths} ${deaths === 1 ? 'fall' : 'falls'}`; $('bNext').hidden = last; ($(last ? 'bAgain' : 'bNext')).focus({ preventScroll: true });
}

/* ---------- drawing ---------- */
const at = (s, x, y, flip) => { x = qz(x); y = qz(y); if (!flip) return g.drawImage(s, x, y); g.save(); g.translate(x + s.width, y); g.scale(-1, 1); g.drawImage(s, 0, 0); g.restore(); };
function circle(x, y, r, col) { blob(g, col, x, y, Math.max(0, Math.round(r))); }
function draw() {
  const sh = shake ? (Math.random() - .5) * shake : 0, cx = qz(between(was.cx, cam.x) + sh), cy = qz(between(was.cy, cam.y) + sh), t = anim.t;
  g.setTransform(SC / 2, 0, 0, SC / 2, 0, 0); Backdrop.draw(g, VW * 2, VH * 2, cx, cy, L.h * T, t - 1 + A, v => Math.round(v * SC / 2) * 2 / SC);
  // the level itself is cloth too: drawn at double density, and the same print carries on outside its edges
  { const w = L.w * T * 2, h = L.h * T * 2, X = cx * 2, Y = cy * 2; g.save(); g.translate(-X, -Y); g.fillStyle = earthPat ||= g.createPattern(earthTile, 'repeat');
    if (X < 0) g.fillRect(X, Y, -X, VH * 2); if (Y < 0) g.fillRect(X, Y, VW * 2, -Y); if (X + VW * 2 > w) g.fillRect(w, Y, X + VW * 2 - w, VH * 2); if (Y + VH * 2 > h) g.fillRect(X, h, VW * 2, Y + VH * 2 - h);
    g.drawImage(img, 0, 0); g.restore(); g.setTransform(SC, 0, 0, SC, 0, 0); }
  g.save(); g.translate(-cx, -cy);
  const vis = x => x > cx - 40 && x < cx + VW + 40;
  for (const f of L.flags) if (vis(f.x)) { px(g, C.line, f.x + 6, f.y - 40, 5, 40); for (let k = 0; k < 38; k += 4) px(g, k & 4 ? PAL.w : PAL.r, f.x + 7, f.y - 38 + k, 3, 4); circle(f.x + 8, f.y - 41, 4, C.line); circle(f.x + 8, f.y - 41, 3, PAL.y); if (f.on) at(ICON.flag[(t >> 3) & 1], f.x + 10, f.y - 37); }
  L.items.forEach((it, i) => { if (got.has(i) && mode !== 'menu' || !vis(it.x)) return; const s = it.img, b = Math.sin(t * .08 + it.x * .05) * 2; at(s, it.x - s.width / 2, it.y - s.height / 2 + b); if (it.k === 'key' && (t + i * 9) % 70 < 14) { const q = 7 - Math.abs((t + i * 9) % 70 - 7), a = it.x + 5, c = it.y - 4 + b; px(g, '#fff', a - q / 2, c, q, 1); px(g, '#fff', a, c - q / 2, 1, q); } });
  for (const s of L.slimes) if (vis(s.x)) { const ph = (S.t + (mode === 'menu' ? t : 0) + s.ph) % SLIME.period; let q = ph >= SLIME.calm ? SLEEPER.spiky : ph > SLIME.calm - 26 && ph & 4 ? SLEEPER.warn : SLEEPER.calm[(t >> 4) & 1]; const y = s.y + 9 - q.height; if (pops[s.x]) { const h = q.height - Math.round(pops[s.x] / 3); g.drawImage(q, s.x - 2, s.y + 9 - h, q.width + 2, h); } else at(q, s.x - 1, y); if (ph < SLIME.calm - 40 && ph % 50 < 34) { g.fillStyle = '#fff'; const z = ph % 50 / 5, a = Math.round(s.x + 13 + z / 2), b = Math.round(s.y - 6 - z); g.fillRect(a, b, 4, 1); g.fillRect(a + 2, b + 1, 1, 1); g.fillRect(a + 1, b + 2, 1, 1); g.fillRect(a, b + 3, 4, 1); } }
  L.walkers.forEach((w, i) => { if (S.killed >> i & 1) return; const e = walkerAt(w, (mode === 'menu' ? t : S.t) - 1 + A); if (vis(e.x)) at(BEETLE[(t >> 3) & 1], e.x - 1, w.y + 2, e.d < 0); });
  // butterflies
  for (let i = 0; i < 7; i++) { const b = L.items[(i * 5 + 1) % L.items.length], x = b.x + 30 + Math.sin(t * .017 + i * 2) * 22, y = b.y - 14 + Math.sin(t * .041 + i) * 9, o = (t + i * 3 >> 2) & 1; if (cell(L, x >> 4, y >> 4) === 0) { px(g, C.line, x, y, 1, 3); const c = [PAL.y, PAL.p, PAL.w][i % 3]; px(g, c, x - (o ? 3 : 1), y - 1, o ? 3 : 1, 3); px(g, c, x + 1, y - 1, o ? 3 : 1, 3); } }
  for (const p of parts) if (p.k === 'dash') { g.fillStyle = p.c || BOOSTS.fast.col; g.fillRect(qz(p.x - (p.d > 0 ? 7 : 0)), qz(p.y), 7 * (1 - p.t / p.m), 1); } else if (p.k === 'puff') { const r = p.r * (1 - p.t / p.m); circle(p.x, p.y, r, r > 2 ? '#fff' : '#dff3fb'); }
  if (mode !== 'menu' && !deadT && mode !== 'win' && !(S.safe && (t >> 2) & 1)) hero(t);
  if (S.shield && mode !== 'menu' && !deadT && mode !== 'win') { const X = between(was.x, S.x) + 5, Y = between(was.y, S.y) + 4; g.fillStyle = BOOSTS.shield.col; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8 + t * .03; g.fillRect(qz(X + Math.cos(a) * 14 - .5), qz(Y + Math.sin(a) * 14 - .5), k % 4 ? 1 : 2, k % 4 ? 1 : 2); } }
  for (const p of parts) { const u = p.t / p.m;
    if (p.k === 'bit') px(g, p.col, p.x, p.y, u < .6 ? 3 : 2, u < .6 ? 3 : 2);
    if (p.k === 'bug') { const s = BEETLE[0]; g.save(); g.translate(qz(p.x), qz(p.y)); g.rotate(Math.round(p.t / 4) * Math.PI / 2 * Math.sign(p.vx)); g.drawImage(s, -(s.width >> 1), -(s.height >> 1)); g.restore(); }
    if (p.k === 'flash') { circle(p.x, p.y, 13 - Math.abs(p.t - 2) * 2, '#fff'); }
    if (p.k === 'ring') for (let k = 0; k < 10; k++) { const a = k * .628, R = p.R * Math.sqrt(u), q = u < .5 ? 3 : 2; px(g, p.col, p.x + Math.cos(a) * R - 1, p.y + Math.sin(a) * R - 1, q, q); }
    if (p.k === 'arc') { g.fillStyle = '#fff'; for (let k = -5; k <= 5; k++) { const w = (1 - Math.abs(k) / 6) * 4 * (1 - u); if (w > .5) g.fillRect(Math.round(p.x - p.d * (3 - Math.abs(k) * .5 + u * 5)), Math.round(p.y + k), Math.ceil(w), 1); } }
  }
  g.restore();
  weather(t - 1 + A, cx, cy);
  // a loose thread runs from the eaten key up to the needles
  if (thread && Backdrop.tip && ++thread.t < 60) { const [X, Y, p] = Backdrop.tip, x0 = thread.x - cx, y0 = thread.y - cy; for (let k = 0; k <= 60; k++) { const u = k / 60; if (u < thread.t / 60 - .35 || u > thread.t / 18) continue; const w = Math.sin(u * 14 - t * .3) * 7 * Math.sin(u * Math.PI); px(g, k % 3 ? p[1] : p[3], x0 + (X - x0) * u + w, y0 + (Y - y0) * u - Math.sin(u * Math.PI) * 18, 2, 2); } } else thread = null;
  // circle wipe on death / respawn
  const R = Math.hypot(VW, VH) * .6; let q = deadT > 16 ? 1 - (deadT - 16) / 17 : wipe ? wipe / 18 : 1;
  if (wipe && ++wipe > 18) wipe = 0;
  if (q < 1) { const X = qz(S.x + 5 - cx), Y = Math.round(S.y + 6 - cy), r = R * Math.max(0, q); g.fillStyle = C.line; for (let y = 0; y < VH; y++) { const d = y - Y, w = Math.abs(d) < r ? Math.sqrt(r * r - d * d) : 0; if (!w) g.fillRect(0, y, VW, 1); else { g.fillRect(0, y, X - w, 1); g.fillRect(X + w, y, VW, 1); } } }
}
// what is in the air: petals, pollen, leaves, snow. Positions come from the clock alone, nothing to store
function weather(t, cx, cy) {
  if (still) t = 0; const kind = THEMES[mon]?.weather || season, n = { spring: 22, apricot: 24, summer: mon === 5 ? 34 : 16, rain: 60, autumn: 20, lantern: 11, winter: 46, flurry: 20 }[kind], wrap = (v, m) => (v % m + m) % m;
  for (let i = 0; i < n; i++) {
    const a = i * 137.5 % 97, z = .6 + (i % 5) * .16; let x, y;
    const place = (vx, vy, sway, f) => { x = qz(wrap(i * 61.7 + t * vx * z + Math.sin(t * f + a) * sway - cx * z, VW + 20) - 10); y = qz(wrap(i * 43.3 + t * vy * z - cy * z, VH + 20) - 10); return cell(L, Math.floor((x + cx) / T), Math.floor((y + cy) / T)) !== 1; }; // hidden where there is solid ground
    if (kind === 'spring' || kind === 'apricot') { if (!place(-.25, .3, 10, .025)) continue; const o = Math.sin(t * .06 + a) > 0; const gold = kind === 'apricot'; g.fillStyle = gold ? (i % 3 ? '#ffd84f' : '#fff3b0') : i % 3 ? '#ffc4d6' : '#fff0f4'; g.fillRect(x, y, o ? 3 : 2, 2); g.fillStyle = gold ? '#e8932c' : '#ee86ab'; g.fillRect(x, y + (o ? 2 : 1), 1, 1); }
    else if (kind === 'rain') { if (place(-.9, 5.2, 0, 0)) { g.fillStyle = i % 3 ? 'rgba(215,234,246,.6)' : 'rgba(255,255,255,.75)'; for (let k = 0; k < 4; k++) g.fillRect(x - k * .5, y + k * 2, 1, 2); } }
    else if (kind === 'lantern') { if (!place(.05, -.16, 7, .012)) continue; g.fillStyle = 'rgba(255,190,90,.25)'; g.fillRect(x - 2, y - 2, 10, 12); g.fillStyle = '#b5304a'; g.fillRect(x + 1, y - 1, 4, 1); g.fillRect(x + 1, y + 7, 4, 1); g.fillStyle = '#ff7a4a'; g.fillRect(x, y, 6, 7); g.fillStyle = Math.sin(t * .1 + a) > -.4 ? '#ffe08a' : '#ffc45a'; g.fillRect(x + 2, y + 2, 2, 4); }
    else if (kind === 'summer') { if (place(.06, -.08, 14, .014)) if (Math.sin(t * .05 + a * 3) > -.2) { g.fillStyle = 'rgba(255,240,150,.35)'; g.fillRect(x - 1, y, 4, 2); g.fillRect(x, y - 1, 2, 4); g.fillStyle = '#fffbd0'; g.fillRect(x, y, 2, 2); } }
    else if (kind === 'autumn') { if (!place(-.4, .42, 14, .03)) continue; const o = Math.sin(t * .08 + a); g.fillStyle = ['#e8662e', '#f7b23c', '#b8432f'][i % 3]; if (o > .3) g.fillRect(x, y, 4, 2); else if (o > -.3) g.fillRect(x, y, 3, 3); else g.fillRect(x, y, 2, 4); g.fillStyle = '#7a3424'; g.fillRect(x + 1, y + 1, 1, 1); }
    else { if (!place(-.18, .5, 8, .02)) continue; g.fillStyle = i % 3 ? '#ffffff' : '#dcebfa'; const s = i % 4 ? 1.5 : 2.5; g.fillRect(x, y, s, s); }
  }
}
function hero(t) {
  const sq2 = (col, p, o, w, h) => { g.fillStyle = col; g.fillRect(qz(p.x) - o, qz(p.y) - o, w, h); }, trail = scarf.map((p, i) => ({ x: between(was.sc[i].x, p.x), y: between(was.sc[i].y, p.y) }));
  const [c1, c2] = SCARVES[save.scarf], HERO = heroes[save.scarf] ||= makeHero(c1, c2);
  for (let i = scarf.length - 1; i > 0; i--) { const p = trail[i]; sq2(C.line, p, 2, 5, i > 5 ? 4 : 5); }
  for (let i = scarf.length - 1; i > 0; i--) { const p = trail[i]; sq2(i % 3 === 0 ? c2 : c1, p, 1, 3, i > 5 ? 2 : 3); }
  const idle = S.ground && Math.abs(S.vx) < .3; let s = idle ? (t % 130 < 7 ? HERO.blink : HERO.idle) : HERO.run[(S.t / 4 | 0) % 4]; if (ramming(S)) s = HERO.ram; else if (!S.ground) s = S.wall ? HERO.slide : S.vy < 0 ? HERO.up : HERO.fall;
  const duck = idle && input().down ? .28 : 0;
  const w = Math.round(s.width * (1 + sq * .22)), h = Math.round(s.height * (1 - sq * .2 - duck)), X = qz(between(was.x, S.x) + 5), Y = qz(between(was.y, S.y) + PH + 2);
  g.save(); g.translate(X, Y); if (S.dir < 0) g.scale(-1, 1); g.drawImage(s, -(w >> 1), -h, w, h);
  g.restore();
}

/* ---------- controls ---------- */
function setMode(m) {
  mode = m; document.body.dataset.season = season; $('menu').hidden = m !== 'menu'; $('pause').hidden = m !== 'pause'; $('win').hidden = m !== 'win';
  for (const id of ['top', 'keys', 'carrots', 'lvname']) $(id).hidden = m === 'menu' || m === 'win';
  $('boosts').hidden = m !== 'play' && m !== 'pause'; if (m === 'menu') menu(); Sound.music(m === 'play'); release(); $('pads').hidden = $('hint').hidden = m !== 'play';
}
const go = n => { load(n); setMode('play'); showBoosts(); S.held = true; hint(); document.activeElement?.blur?.(); };
function menu() {
  const keys = Object.values(save.best).reduce((a, b) => a + b.k, 0);
  $('levels').replaceChildren(...MONTHS.map((name, m) => { // the calendar
    const i = LEVELS.findIndex(d => d.month === m + 1), b = document.createElement('button'), s = document.createElement('small'), ok = isOpen(i);
    b.textContent = name.slice(0, 3); s.textContent = ok ? (bestOf(i)?.k || 0) + '/3 keys' : 'locked'; b.append(s); b.disabled = !ok; b.className = seasonOf(m + 1); b.setAttribute('aria-label', name + ': ' + LEVELS[i].name); b.onclick = () => { Sound.init(); go(i); }; return b; }));
  const lab = document.createElement('span'); lab.textContent = `Scarf (${keys}/${LEVELS.length * 3} keys)`;
  $('scarf').replaceChildren(lab, ...SCARVES.map(([c, , need], i) => { const b = document.createElement('button'); b.style.background = c; b.disabled = keys < need; b.setAttribute('aria-pressed', save.scarf === i); b.setAttribute('aria-label', `Scarf ${i + 1}, needs ${need} keys`); b.title = `Needs ${need} keys`; b.onclick = () => { save.scarf = i; store(); menu(); }; return b; }));
  $('bBook').textContent = `Forage ${Object.keys(save.food).length}/${FOOD.length}`; $('bPlay').textContent = bestOf(0) ? 'Continue' : 'Play'; $('bSound').textContent = 'Sound: ' + (save.sound ? 'on' : 'off');
}
function input() { const on = k => keys[k] || [...taps.values()].includes(k); const h = [...taps.values()].filter(k => k === 'l' || k === 'r').pop(); /* latest key wins */ return { x: h ? (h === 'r' ? 1 : -1) : Math.sign(keys.r - keys.l), jump: !!(on('u') || held || pressed.u), down: !!on('d'), ram: !!(on('j') || pressed.j) }; }
function release() { held = false; pressed = {}; taps.clear(); for (const k in keys) keys[k] = 0; lit(); }
const lit = () => { for (const p of document.querySelectorAll('.pad')) p.classList.toggle('on', [...taps.values()].includes(p.dataset.k)); };
// touch: sliding a finger between buttons works
const padAt = e => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.pad')?.dataset.k || (e.clientX > innerWidth * .6 ? 'u' : '');
addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' && !document.body.classList.contains('touch')) { document.body.classList.add('touch'); resize(); }
  if (mode !== 'play' || e.target.closest('button,.panel')) return; e.preventDefault(); Sound.init();
  if (e.pointerType === 'mouse' && !e.target.closest('.pad')) { held = true; pressed.u = 1; } else { taps.set(e.pointerId, padAt(e)); pressed[padAt(e)] = 1; lit(); }
});
addEventListener('pointermove', e => { if (taps.has(e.pointerId)) { taps.set(e.pointerId, padAt(e)); lit(); } });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (e.pointerType === 'mouse') held = false; taps.delete(e.pointerId); lit(); });
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
addEventListener('contextmenu', e => e.preventDefault());
const KEY = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyW: 'u', ArrowUp: 'u', Space: 'u', KeyS: 'd', ArrowDown: 'd', KeyJ: 'j', KeyK: 'j', ShiftLeft: 'j', ShiftRight: 'j' };
addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') setMode('pause'); else if (mode === 'pause') setMode('play'); return; }
  if (e.code === 'KeyR' && (mode === 'play' || mode === 'pause')) return go(lv);
  if (KEY[e.code] && mode === 'play') { e.preventDefault(); Sound.init(); if (!e.repeat) { keys[KEY[e.code]] = ++seq; pressed[KEY[e.code]] = 1; } }
});
addEventListener('keyup', e => { if (KEY[e.code]) keys[KEY[e.code]] = 0; });
// level 1 hints: [from tile, to tile, keyboard text, touch text]
const HINTS = [[0, 14, 'A D to run, W or Space to jump', '◀ ▶ to run, ▲ to jump'], [15, 28, 'Hold W longer to jump higher', 'Hold ▲ longer to jump higher'], [29, 36, 'Grasses, leaves, herbs and water each give a short boost', 'Grasses, leaves, herbs and water each give a short boost'], [58, 66, 'Press J to ram the beetle', 'Tap RAM to charge the beetle'], [68, 77, 'Jump against the wall, press W again to kick up. Repeat to climb', 'Jump against the wall, tap ▲ again to kick up. Repeat to climb'], [78, 86, 'S to drop fast', '▼ to drop fast']];
function hint() { const c = S.x / T, h = lv === 0 && HINTS.find(q => c >= q[0] && c < q[1] + 1), s = h ? h[document.body.classList.contains('touch') ? 3 : 2] : ''; if ($('hint').textContent !== s) $('hint').textContent = s; }
const doze = () => { release(); if (mode === 'play') setMode('pause'); };
addEventListener('blur', doze); document.addEventListener('visibilitychange', () => document.hidden && doze());
const home = () => { load(0, true); cam.x = 0; setMode('menu'); };
$('bPlay').onclick = () => { Sound.init(); let n = LEVELS.findIndex((_, i) => !bestOf(i)); go(n < 0 ? 0 : n); };
$('bSound').onclick = () => { save.sound = !save.sound; Sound.init(); Sound.on = save.sound; store(); menu(); };
$('bBook').onclick = () => {
  $('foods').replaceChildren(...Object.entries(BOOSTS).flatMap(([k, z]) => { const h = document.createElement('h3'), q = document.createElement('b'); q.textContent = z.name; q.style.color = z.col; h.append(z.kind + ': ', q, ', ' + z.does);
    return [h, ...FOOD.map((f, i) => { if (f.boost !== k) return null; const d = document.createElement('div'), n = document.createElement('span'), ok = save.food[i]; d.append(canvasOf(f.img), n); n.textContent = ok ? f.name : '?'; d.className = ok ? '' : 'off'; return d; }).filter(Boolean)]; }));
  $('menu').hidden = true; $('book').hidden = false; };
$('bBack').onclick = () => { $('book').hidden = true; $('menu').hidden = false; };
$('bFull').onclick = () => { try { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())?.catch?.(() => {}); } catch (e) {} };
$('bPause').onclick = () => { if (mode === 'play') setMode('pause'); }; $('bResume').onclick = () => { setMode('play'); document.activeElement.blur(); };
$('bRetry').onclick = $('bAgain').onclick = () => go(lv); $('bNext').onclick = () => go(lv + 1); $('bMenu').onclick = $('bMenu2').onclick = home;
Sound.on = save.sound;

let last = performance.now(), acc = 0;
function loop(now) { acc += Math.min(100, now - last); last = now; let n = 0; while (acc >= 1000 / 60 && n++ < 6) { tick(); acc -= 1000 / 60; } if (acc > 1000 / 60) acc = 0; A = acc * 60 / 1000; draw(); requestAnimationFrame(loop); }
const boot = d => { if (d && Number.isInteger(d.lv) && d.lv < LEVELS.length && isOpen(d.lv)) go(d.lv); else home(); requestAnimationFrame(loop); };
const hot = window.claude?.hot; hot?.snapshot?.(() => mode === 'menu' ? {} : { lv }); hot?.ready ? hot.ready(boot) : boot(hot?.data);
window.__dev = { go, put(x, y, o = {}) { S = newState(L); S.x = x * T; S.y = y * T - PH; Object.assign(S, o); snapCam(); setMode('play'); }, hold: v => { held = v; }, keys, get s() { return { ...S, mode, deaths, keys: hud() }; }, tick };
}
