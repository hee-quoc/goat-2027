{
const $ = id => document.getElementById(id), view = $('view'), scr = view.getContext('2d');
const SCARVES = [['#ff5a5f', '#b5304a', 0], ['#ffc94a', '#d8912a', 3], ['#5ad1e0', '#2f8fb0', 6], ['#b48cf2', '#7450b8', 9], ['#7ee07a', '#2a8a62', 12], ['#ffffff', '#c7c9e6', 15]];
let save = { un: 1, best: {}, scarf: 0, sound: true, food: {} };
try { save = Object.assign(save, JSON.parse(localStorage.getItem('tho-vot') || '{}')); } catch (e) {}
const store = () => { try { localStorage.setItem('tho-vot', JSON.stringify(save)); } catch (e) {} };
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const [low, g] = mk(320, 180), [back, bg] = mk(640, 360);
let VW = 320, VH = 180, SC = 4;
function resize() {
  const d = devicePixelRatio || 1, W = innerWidth * d, H = innerHeight * d;
  const fit = Math.min(Math.max(W, H) / 290, Math.min(W, H) / 168), even = Math.floor(fit / 2) * 2; SC = Math.max(2, fit - even > 1.4 ? even + 2 : even); // always even, so the fine canvas lands on whole pixels
  VW = Math.ceil(W / SC); VH = Math.ceil(H / SC); low.width = VW; low.height = VH; back.width = VW * 2; back.height = VH * 2; view.width = W; view.height = H; scr.imageSmoothingEnabled = g.imageSmoothingEnabled = false;
}
addEventListener('resize', resize); resize();

let earthPat = null, toastT = 0, L, S, lv = 0, img, mode = 'menu', keys = { l: 0, r: 0, u: 0, d: 0 }, taps = new Map(), seq = 0, held = false, keyArt = [], thread = null, got, cp, deaths, frames, combo, cam = { x: 0, y: 0 }, parts = [], shake = 0, stop = 0, wipe = 0, deadT = 0, sq = 0, scarf = [], pops = {};
const anim = { t: 0 }, heroes = []; // one sprite set per scarf colour, drawn on first use

function load(n, done) {
  lv = n; L = buildLevel(LEVELS[n]); Backdrop.load(n, done); keyArt = PALETTES[n].map(keyIcon);
  let nk = 0, nf = 0; for (const it of L.items) { if (it.k === 'key') it.n = nk++; else it.f = MENU[n][nf++ % MENU[n].length]; it.img = it.k === 'key' ? keyArt[it.n] : FOOD[it.f].img; } img = renderLevel(L, n + 1); S = newState(L); got = new Set(); cp = null; deaths = 0; frames = 0; combo = 0; parts = []; deadT = 0; wipe = 0; pops = {};
  scarf = Array.from({ length: 7 }, () => ({ x: S.x, y: S.y + 7 })); snapCam(); hud();
}
const aim = () => ({ x: S.x + 5 - VW / 2 + S.dir * VW * .1, y: S.y - VH * .52 });
const clampCam = c => { const w = L.w * T, h = L.h * T; c.x = w < VW ? (w - VW) / 2 : Math.max(-8, Math.min(w - VW + 8, c.x)); c.y = h < VH ? (h - VH) / 2 : Math.min(h - VH, c.y); return c; };
const snapCam = () => { cam = clampCam(aim()); };
const canvasOf = a => { const c = document.createElement('canvas'); c.width = a.width; c.height = a.height; c.getContext('2d').drawImage(a, 0, 0); return c; };
function hud() {
  const k = L.items.filter((i, n) => i.k === 'key' && got.has(n)).length, c = got.size - k;
  $('keys').replaceChildren(...keyArt.map((a, i) => { const c = canvasOf(a); c.style.opacity = L.items.some((it, n) => it.n === i && got.has(n)) ? 1 : .45; return c; })); $('carrots').lastElementChild.textContent = '×' + c; $('lvname').textContent = (lv + 1) + '. ' + L.name; return [k, c];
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
  if (k === 'stomp') { flash(a.x + 6, a.y + 4); bits(a.x + 6, a.y + 5, [PAL.c, PAL.C, C.line]); stop = 4; }
}
function tick() {
  anim.t++; if (mode !== 'pause' && !stop) Backdrop.tick(); if (toastT && !--toastT) $('toast').textContent = '';
  if (mode === 'menu') { cam.x += .35; if (cam.x > L.w * T - VW) cam.x = 0; }
  else if (mode === 'play') {
    if (stop) { stop--; return; }
    if (deadT) { if (++deadT === 34) respawn(); }
    else {
      frames++; step(L, S, input(), onEv); hint();
      if (S.ground && Math.abs(S.vx) > 1 && S.t % 4 === 0) parts.push({ k: 'puff', x: S.x + 5 - S.dir * 7, y: S.y + 12, vx: -S.dir * .2, vy: -.15, r: 1.5 + Math.random() * 2.2, t: 0, m: 18 });
      if (S.wall && S.vy > 0 && S.t % 4 === 0) parts.push({ k: 'puff', x: S.x + 5 + S.dir * 5, y: S.y + 2, vx: 0, vy: -.3, r: 2, t: 0, m: 14 });
      L.items.forEach((it, i) => { if (!got.has(i) && touches(S, it, 7)) { got.add(i); if (it.k === 'key') { Sound.play('key'); const p = PALETTES[lv][it.n]; flash(it.x, it.y); ring(it.x, it.y, p[2], 24); bits(it.x, it.y, p, 18); stop = 5; Backdrop.start(it.n); if (still) Backdrop.w[it.n] = 1e5; thread = { x: it.x, y: it.y, t: 0 }; Sound.play('weave', it.n); } else { Sound.play('c', combo++); ring(it.x, it.y, '#fff'); bits(it.x, it.y, [PAL.g, PAL.l, PAL.G], 5, 1.4); if (!save.food[it.f]) { save.food[it.f] = 1; store(); $('toast').textContent = 'New: ' + FOOD[it.f].name; toastT = 130; } } hud(); } });
      L.flags.forEach(f => { if (cp !== f && !f.on && Math.abs(S.x - f.x) < 14 && S.y < f.y && S.y > f.y - 40) { f.on = true; cp = f; Sound.play('flag'); bits(f.x + 8, f.y - 34, [PAL.r, PAL.y, PAL.w, PAL.c], 16); } });
      if (S.dead) { deadT = 1; deaths++; shake = still ? 0 : 7; Sound.play('dead'); flash(S.x + 5, S.y + 6); bits(S.x + 5, S.y + 6, [PAL.e, PAL.h, SCARVES[save.scarf][0]], 18, 3); }
      else if (S.win) finish();
    }
  } else if (mode === 'win' && anim.t % 14 === 0) bits(cam.x + Math.random() * VW, cam.y + Math.random() * VH * .5, [PAL.r, PAL.y, PAL.c, PAL.g], 14);
  if (mode === 'pause') return;
  sq *= .82; if (shake) shake--; for (const k in pops) if (pops[k]) pops[k]--;
  parts = parts.filter(p => { p.t++; if (p.vx !== undefined) { p.x += p.vx; p.y += p.vy; if (p.k === 'bit') p.vy += .14; } return p.t < p.m; });
  // scarf trails behind with inertia
  scarf[0].x = S.x + 5 - S.dir * 7; scarf[0].y = S.y + 4;
  for (let i = 1; i < scarf.length; i++) { const p = scarf[i], q = scarf[i - 1]; p.y += .35 + Math.sin(anim.t * .3 - i) * .35; p.x -= S.dir * .3; const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; if (d > 2.3) { p.x = q.x + dx / d * 2.3; p.y = q.y + dy / d * 2.3; } }
  if (mode !== 'menu' && !deadT) { const a = clampCam(aim()); cam.x += (a.x - cam.x) * .06; cam.y += (a.y - cam.y) * .1; }
}
function respawn() { const t = S.t; S = newState(L); S.t = t; if (cp) { S.x = cp.x + 3; S.y = cp.y - PH; S.dir = cp.dir; } deadT = 0; combo = 0; wipe = 1; for (const p of scarf) { p.x = S.x; p.y = S.y; } snapCam(); S.held = !!input().jump; }
function finish() {
  const [k, c] = hud(), all = L.items.length - 3, b = save.best[lv] || { k: 0, c: 0 }, s = (frames / 60).toFixed(1);
  save.best[lv] = { k: Math.max(b.k, k), c: Math.max(b.c, c), s: Math.min(b.s || 1e9, +s) }; save.un = Math.max(save.un, Math.min(LEVELS.length, lv + 2)); store();
  Sound.play('win'); setMode('win'); const last = lv === LEVELS.length - 1;
  $('wTitle').textContent = last ? 'All 5 levels done!' : 'Home safe!';
  $('wKeys').replaceChildren(...[0, 1, 2].map(i => { const q = document.createElement('canvas'); q.width = keyArt[i].width; q.height = keyArt[i].height; q.style.cssText = 'width:80px;opacity:' + (L.items.some((it, n) => it.n === i && got.has(n)) ? 1 : .2); q.getContext('2d').drawImage(keyArt[i], 0, 0); return q; }));
  $('wStats').textContent = `Forage ${c}/${all} · ${s}s · ${deaths} ${deaths === 1 ? 'fall' : 'falls'}`; $('bNext').hidden = last; ($(last ? 'bAgain' : 'bNext')).focus({ preventScroll: true });
}

/* ---------- drawing ---------- */
const at = (s, x, y, flip) => { x = Math.round(x); y = Math.round(y); if (!flip) return g.drawImage(s, x, y); g.save(); g.translate(x + s.width, y); g.scale(-1, 1); g.drawImage(s, 0, 0); g.restore(); };
function circle(x, y, r, col) { blob(g, col, x, y, Math.max(0, Math.round(r))); }
function draw() {
  const sh = shake ? (Math.random() - .5) * shake : 0, cx = Math.round(cam.x + sh), cy = Math.round(cam.y + sh), t = anim.t;
  Backdrop.draw(bg, VW * 2, VH * 2, cx, cy, L.h * T, t); g.clearRect(0, 0, VW, VH);
  // the level itself is cloth too: drawn on the fine canvas, and the same print carries on outside its edges
  { const w = L.w * T * 2, h = L.h * T * 2, X = cx * 2, Y = cy * 2; bg.save(); bg.translate(-X, -Y); bg.fillStyle = earthPat ||= bg.createPattern(earthTile, 'repeat');
    if (X < 0) bg.fillRect(X, Y, -X, VH * 2); if (Y < 0) bg.fillRect(X, Y, VW * 2, -Y); if (X + VW * 2 > w) bg.fillRect(w, Y, X + VW * 2 - w, VH * 2); if (Y + VH * 2 > h) bg.fillRect(X, h, VW * 2, Y + VH * 2 - h);
    bg.drawImage(img, 0, 0); bg.restore(); }
  g.save(); g.translate(-cx, -cy);
  const vis = x => x > cx - 40 && x < cx + VW + 40;
  for (const f of L.flags) if (vis(f.x)) { px(g, C.line, f.x + 6, f.y - 40, 5, 40); for (let k = 0; k < 38; k += 4) px(g, k & 4 ? PAL.w : PAL.r, f.x + 7, f.y - 38 + k, 3, 4); circle(f.x + 8, f.y - 41, 4, C.line); circle(f.x + 8, f.y - 41, 3, PAL.y); if (f.on) at(ICON.flag[(t >> 3) & 1], f.x + 10, f.y - 37); }
  L.items.forEach((it, i) => { if (got.has(i) && mode !== 'menu' || !vis(it.x)) return; const s = it.img, b = Math.sin(t * .08 + it.x * .05) * 2; at(s, it.x - s.width / 2, it.y - s.height / 2 + b); if (it.k === 'key' && (t + i * 9) % 70 < 14) { const q = 7 - Math.abs((t + i * 9) % 70 - 7), a = it.x + 5, c = it.y - 4 + b; px(g, '#fff', a - q / 2, c, q, 1); px(g, '#fff', a, c - q / 2, 1, q); } });
  for (const s of L.slimes) if (vis(s.x)) { const ph = (S.t + (mode === 'menu' ? t : 0) + s.ph) % SLIME.period; let q = ph >= SLIME.calm ? SLEEPER.spiky : ph > SLIME.calm - 26 && ph & 4 ? SLEEPER.warn : SLEEPER.calm[(t >> 4) & 1]; const y = s.y + 9 - q.height; if (pops[s.x]) { const h = q.height - Math.round(pops[s.x] / 3); g.drawImage(q, s.x - 2, s.y + 9 - h, q.width + 2, h); } else at(q, s.x - 1, y); if (ph < SLIME.calm - 40 && ph % 50 < 34) { g.fillStyle = '#fff'; const z = ph % 50 / 5, a = Math.round(s.x + 13 + z / 2), b = Math.round(s.y - 6 - z); g.fillRect(a, b, 4, 1); g.fillRect(a + 2, b + 1, 1, 1); g.fillRect(a + 1, b + 2, 1, 1); g.fillRect(a, b + 3, 4, 1); } }
  L.walkers.forEach((w, i) => { if (S.killed >> i & 1) return; const e = walkerAt(w, mode === 'menu' ? t : S.t); if (vis(e.x)) at(BEETLE[(t >> 3) & 1], e.x - 1, w.y + 2, e.d < 0); });
  // butterflies
  for (let i = 0; i < 7; i++) { const b = L.items[(i * 5 + 1) % L.items.length], x = b.x + 30 + Math.sin(t * .017 + i * 2) * 22, y = b.y - 14 + Math.sin(t * .041 + i) * 9, o = (t + i * 3 >> 2) & 1; if (cell(L, x >> 4, y >> 4) === 0) { px(g, C.line, x, y, 1, 3); const c = [PAL.y, PAL.p, PAL.w][i % 3]; px(g, c, x - (o ? 3 : 1), y - 1, o ? 3 : 1, 3); px(g, c, x + 1, y - 1, o ? 3 : 1, 3); } }
  for (const p of parts) if (p.k === 'puff') { const r = p.r * (1 - p.t / p.m); circle(p.x, p.y, r, r > 2 ? '#fff' : '#dff3fb'); }
  if (mode !== 'menu' && !deadT && mode !== 'win') hero(t);
  for (const p of parts) { const u = p.t / p.m;
    if (p.k === 'bit') px(g, p.col, p.x, p.y, u < .6 ? 3 : 2, u < .6 ? 3 : 2);
    if (p.k === 'flash') { circle(p.x, p.y, 13 - Math.abs(p.t - 2) * 2, '#fff'); }
    if (p.k === 'ring') for (let k = 0; k < 10; k++) { const a = k * .628, R = p.R * Math.sqrt(u), q = u < .5 ? 3 : 2; px(g, p.col, p.x + Math.cos(a) * R - 1, p.y + Math.sin(a) * R - 1, q, q); }
    if (p.k === 'arc') { g.fillStyle = '#fff'; for (let k = -5; k <= 5; k++) { const w = (1 - Math.abs(k) / 6) * 4 * (1 - u); if (w > .5) g.fillRect(Math.round(p.x - p.d * (3 - Math.abs(k) * .5 + u * 5)), Math.round(p.y + k), Math.ceil(w), 1); } }
  }
  g.restore();
  // a loose thread runs from the eaten key up to the needles
  if (thread && Backdrop.tip && ++thread.t < 60) { const [X, Y, p] = Backdrop.tip, x0 = thread.x - cx, y0 = thread.y - cy; for (let k = 0; k <= 60; k++) { const u = k / 60; if (u < thread.t / 60 - .35 || u > thread.t / 18) continue; const w = Math.sin(u * 14 - t * .3) * 7 * Math.sin(u * Math.PI); px(g, k % 3 ? p[1] : p[3], x0 + (X - x0) * u + w, y0 + (Y - y0) * u - Math.sin(u * Math.PI) * 18, 2, 2); } } else thread = null;
  // circle wipe on death / respawn
  const R = Math.hypot(VW, VH) * .6; let q = deadT > 16 ? 1 - (deadT - 16) / 17 : wipe ? wipe / 18 : 1;
  if (wipe && ++wipe > 18) wipe = 0;
  if (q < 1) { const X = S.x + 5 - cx, Y = S.y + 6 - cy, r = R * Math.max(0, q); g.fillStyle = C.line; for (let y = 0; y < VH; y++) { const d = y - Y, w = Math.abs(d) < r ? Math.sqrt(r * r - d * d) : 0; if (!w) g.fillRect(0, y, VW, 1); else { g.fillRect(0, y, X - w, 1); g.fillRect(X + w, y, VW, 1); } } }
  scr.drawImage(back, 0, 0, VW * SC, VH * SC);
  scr.drawImage(low, 0, 0, VW * SC, VH * SC);
}
function hero(t) {
  const [c1, c2] = SCARVES[save.scarf], HERO = heroes[save.scarf] ||= makeHero(c1, c2);
  for (let i = scarf.length - 1; i > 0; i--) { const p = scarf[i]; px(g, C.line, p.x - 2, p.y - 2, 5, i > 5 ? 4 : 5); }
  for (let i = scarf.length - 1; i > 0; i--) { const p = scarf[i]; px(g, i % 3 === 0 ? c2 : c1, p.x - 1, p.y - 1, 3, i > 5 ? 2 : 3); }
  const idle = S.ground && Math.abs(S.vx) < .3; let s = idle ? (t % 130 < 7 ? HERO.blink : HERO.idle) : HERO.run[(S.t / 4 | 0) % 4]; if (!S.ground) s = S.wall ? HERO.slide : S.vy < 0 ? HERO.up : HERO.fall;
  const duck = idle && input().down ? .28 : 0;
  const w = Math.round(s.width * (1 + sq * .22)), h = Math.round(s.height * (1 - sq * .2 - duck)), X = Math.round(S.x + 5), Y = Math.round(S.y + PH + 2);
  g.save(); g.translate(X, Y); if (S.dir < 0) g.scale(-1, 1); g.drawImage(s, -(w >> 1), -h, w, h);
  g.restore();
}

/* ---------- controls ---------- */
function setMode(m) {
  mode = m; $('menu').hidden = m !== 'menu'; $('pause').hidden = m !== 'pause'; $('win').hidden = m !== 'win';
  for (const id of ['top', 'keys', 'carrots', 'lvname']) $(id).hidden = m === 'menu' || m === 'win';
  if (m === 'menu') menu(); Sound.music(m === 'play'); release(); $('pads').hidden = $('hint').hidden = m !== 'play';
}
const go = n => { load(n); setMode('play'); S.held = true; hint(); document.activeElement?.blur?.(); };
function menu() {
  const keys = Object.values(save.best).reduce((a, b) => a + b.k, 0);
  $('levels').replaceChildren(...LEVELS.map((d, i) => { const b = document.createElement('button'), s = document.createElement('small'), ok = i < save.un; b.textContent = i + 1; s.textContent = ok ? (save.best[i]?.k || 0) + '/3' : 'locked'; b.append(s); b.disabled = !ok; b.setAttribute('aria-label', `Level ${i + 1}: ${d.name}`); b.onclick = () => { Sound.init(); go(i); }; return b; }));
  const lab = document.createElement('span'); lab.textContent = `Scarf (${keys}/15 keys)`;
  $('scarf').replaceChildren(lab, ...SCARVES.map(([c, , need], i) => { const b = document.createElement('button'); b.style.background = c; b.disabled = keys < need; b.setAttribute('aria-pressed', save.scarf === i); b.setAttribute('aria-label', `Scarf ${i + 1}, needs ${need} keys`); b.title = `Needs ${need} keys`; b.onclick = () => { save.scarf = i; store(); menu(); }; return b; }));
  $('bBook').textContent = `Forage ${Object.keys(save.food).length}/${FOOD.length}`; $('bPlay').textContent = save.best[0] ? 'Continue' : 'Play'; $('bSound').textContent = 'Sound: ' + (save.sound ? 'on' : 'off');
}
function input() { const on = k => keys[k] || [...taps.values()].includes(k); const h = [...taps.values()].filter(k => k === 'l' || k === 'r').pop(); /* latest key wins */ return { x: h ? (h === 'r' ? 1 : -1) : Math.sign(keys.r - keys.l), jump: !!on('u') || held, down: !!on('d') }; }
function release() { held = false; taps.clear(); for (const k in keys) keys[k] = 0; lit(); }
const lit = () => { for (const p of document.querySelectorAll('.pad')) p.classList.toggle('on', [...taps.values()].includes(p.dataset.k)); };
// touch: sliding a finger between buttons works
const padAt = e => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.pad')?.dataset.k || (e.clientX > innerWidth * .6 ? 'u' : '');
addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' && !document.body.classList.contains('touch')) { document.body.classList.add('touch'); resize(); }
  if (mode !== 'play' || e.target.closest('button,.panel')) return; e.preventDefault(); Sound.init();
  if (e.pointerType === 'mouse' && !e.target.closest('.pad')) held = true; else { taps.set(e.pointerId, padAt(e)); lit(); }
});
addEventListener('pointermove', e => { if (taps.has(e.pointerId)) { taps.set(e.pointerId, padAt(e)); lit(); } });
for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { if (e.pointerType === 'mouse') held = false; taps.delete(e.pointerId); lit(); });
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
addEventListener('contextmenu', e => e.preventDefault());
const KEY = { KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyW: 'u', ArrowUp: 'u', Space: 'u', KeyS: 'd', ArrowDown: 'd' };
addEventListener('keydown', e => {
  if (e.code === 'Escape' || e.code === 'KeyP') { if (mode === 'play') setMode('pause'); else if (mode === 'pause') setMode('play'); return; }
  if (e.code === 'KeyR' && (mode === 'play' || mode === 'pause')) return go(lv);
  if (KEY[e.code] && mode === 'play') { e.preventDefault(); Sound.init(); if (!e.repeat) keys[KEY[e.code]] = ++seq; }
});
addEventListener('keyup', e => { if (KEY[e.code]) keys[KEY[e.code]] = 0; });
// level 1 hints: [from tile, to tile, keyboard text, touch text]
const HINTS = [[0, 14, 'A D to run, W or Space to jump', '◀ ▶ to run, ▲ to jump'], [15, 28, 'Hold W longer to jump higher', 'Hold ▲ longer to jump higher'], [58, 66, 'Land on the beetle to squash it', 'Land on the beetle to squash it'], [68, 77, 'Jump against the wall, press W again to kick up. Repeat to climb', 'Jump against the wall, tap ▲ again to kick up. Repeat to climb'], [78, 86, 'S to drop fast', '▼ to drop fast']];
function hint() { const c = S.x / T, h = lv === 0 && HINTS.find(q => c >= q[0] && c < q[1] + 1), s = h ? h[document.body.classList.contains('touch') ? 3 : 2] : ''; if ($('hint').textContent !== s) $('hint').textContent = s; }
const doze = () => { release(); if (mode === 'play') setMode('pause'); };
addEventListener('blur', doze); document.addEventListener('visibilitychange', () => document.hidden && doze());
const home = () => { load(0, true); cam.x = 0; setMode('menu'); };
$('bPlay').onclick = () => { Sound.init(); let n = LEVELS.findIndex((_, i) => !save.best[i]); go(n < 0 ? 0 : n); };
$('bSound').onclick = () => { save.sound = !save.sound; Sound.init(); Sound.on = save.sound; store(); menu(); };
$('bBook').onclick = () => { $('foods').replaceChildren(...FOOD.map((f, i) => { const d = document.createElement('div'), n = document.createElement('span'), ok = save.food[i]; d.append(canvasOf(f.img), n); n.textContent = ok ? f.name : '?'; d.className = ok ? '' : 'off'; return d; })); $('menu').hidden = true; $('book').hidden = false; };
$('bBack').onclick = () => { $('book').hidden = true; $('menu').hidden = false; };
$('bFull').onclick = () => { try { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())?.catch?.(() => {}); } catch (e) {} };
$('bPause').onclick = () => { if (mode === 'play') setMode('pause'); }; $('bResume').onclick = () => { setMode('play'); document.activeElement.blur(); };
$('bRetry').onclick = $('bAgain').onclick = () => go(lv); $('bNext').onclick = () => go(lv + 1); $('bMenu').onclick = $('bMenu2').onclick = home;
Sound.on = save.sound;

let last = performance.now(), acc = 0;
function loop(now) { acc += Math.min(100, now - last); last = now; let n = 0; while (acc >= 1000 / 60 && n++ < 6) { tick(); acc -= 1000 / 60; } draw(); requestAnimationFrame(loop); }
const boot = d => { if (d && Number.isInteger(d.lv) && d.lv < LEVELS.length && d.lv < save.un) go(d.lv); else home(); requestAnimationFrame(loop); };
const hot = window.claude?.hot; hot?.snapshot?.(() => mode === 'menu' ? {} : { lv }); hot?.ready ? hot.ready(boot) : boot(hot?.data);
window.__dev = { go, put(x, y, o = {}) { S = newState(L); S.x = x * T; S.y = y * T - PH; Object.assign(S, o); snapCam(); setMode('play'); }, hold: v => { held = v; }, keys, get s() { return { ...S, mode, deaths, keys: hud() }; }, tick };
}
