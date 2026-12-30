// All the pixel art. Sprites are written as text; the dark outline is added automatically.
const C = { line: '#241830', earth: '#33243f', earth2: '#3c2b4a', edge: '#59456b', g1: '#8fe37a', g2: '#4fbf67', g3: '#2a8a62',
  sky: ['#5fb4e6', '#7ac6ee', '#99d7f4'], cloud: '#c3ebfa', cloud2: '#e6f8fd', hill: '#84cfe0', panel: '#4a5a94', panel2: '#6377b3' };
const PAL = { o: '#ff9a3c', O: '#e8662e', y: '#ffd35c', Y: '#d8912a', w: '#ffffff', W: '#d9dcf0', g: '#5fce6b', G: '#2a8a62', r: '#ff5a5f', R: '#b5304a', k: '#241830',
  t: '#f6d9ae', T: '#d9a878', b: '#8a5638', B: '#5f3830', p: '#ff9fa8', v: '#8d6bb8', V: '#5f4690', c: '#7fe3e8', C: '#3aa7c0', m: '#a5496b', M: '#74304f',
  e: '#fff8ec', f: '#e2cdbd', h: '#dba765', q: '#e88791' };
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
function outline(src, col = C.line) {
  const w = src.width + 2, h = src.height + 2, [c, x] = mk(w, h), [s, sx] = mk(w, h);
  sx.drawImage(src, 1, 1); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = col; sx.fillRect(0, 0, w, h);
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) x.drawImage(s, a, b);
  x.drawImage(src, 1, 1); return c;
}
function spr(rows, line = true) {
  const w = Math.max(...rows.map(r => r.length)), [c, x] = mk(w, rows.length);
  rows.forEach((r, j) => [...r].forEach((ch, i) => { if (PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(i, j, 1, 1); } }));
  return line ? outline(c) : c;
}
const px = (x, col, a, b, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(a | 0, b | 0, w | 0, h | 0); };
function blob(x, col, cx, cy, rx, ry = rx) { // x.fine: half-pixel steps, for smoother scenery
  const q = x.fine ? .5 : 1, R = v => Math.round(v / q) * q; x.fillStyle = col;
  for (let j = -ry; j <= ry + 1 - q; j += q) { const w = R(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .5)) ** 2))); x.fillRect(R(cx - w), R(cy + j), w * 2 + 1, q); }
}

/* The goat, facing right. Pose = horns + ears + body + legs. c1, c2 = scarf colour and its shade. */
function drawGoat(c1, c2, ear, legs, eye = 1, dy = 0) {
  const [c, x] = mk(18, 22), p = (k, a, b, w, h) => px(x, PAL[k], a + ox, b + dy + oy, w, h); x.translate(0, 3);
  const down = ear === 'ram', bow = on => { [ox, oy] = down && on ? [2, 4] : [0, 0]; }; let ox = 0, oy = 0; // ramming: head down, horns first
  for (const [a, b] of legs) { px(x, PAL.f, a, b, 2, 18 - b); px(x, PAL.B, a, 18, 2, 1); }
  // tail and body
  p('e', 1, 11, 2, 2); p('e', 0, 12, 1, 2);
  p('e', 3, 9, 9, 7); p('e', 2, 10, 11, 5); p('f', 3, 15, 9, 1);
  // horns sweep back
  bow(1);
  p('b', 8, 2, 2, 2); p('b', 6, 1, 3, 2); p('b', 4, 1, 3, 1); p('b', 3, 2, 1, 1);
  p('h', 11, 2, 3, 2); p('h', 10, 0, 3, 2); p('h', 8, -1, 4, 2); p('h', 6, -2, 4, 2); p('h', 5, -1, 1, 2); p('b', 11, 1, 1, 1); p('b', 9, 0, 1, 1); p('b', 7, -1, 1, 1);
  // scarf: an even band hugging the head from nape to chin. Drawn before the head, so the head sits inside it
  bow(0);
  const q = (col, a, b, w, h = 1) => px(x, col, a, b + dy, w, h);
  q(C.line, 4, 7, 2, 4); q(C.line, 5, 10, 2, 3); q(C.line, 6, 12, 2, 2); q(C.line, 8, 14, 6); q(C.line, 1, 10, 4); q(C.line, 14, 12, 1, 2);
  q(c1, 5, 7, 3, 3); q(c1, 6, 10, 8, 2); q(c1, 7, 12, 7); q(c2, 8, 13, 6); q(c2, 7, 12, 1); q(c2, 6, 11, 1);
  q(c1, 1, 8, 4); q(c2, 1, 9, 4);
  // head and muzzle
  bow(1);
  p('e', 8, 4, 7, 7); p('e', 7, 5, 9, 5); p('f', 12, 9, 4, 2); p('q', 14, 8, 2, 1); p('M', 13, 10, 2, 1);
  if (eye) { p('k', 10, 6, 1, 2); p('k', 14, 6, 1, 2); } else { p('k', 9, 7, 2, 1); p('k', 13, 7, 2, 1); }
  // ear
  // beard hangs off the chin, in front of the scarf
  p('e', 14, 11, 2, 1); p('e', 15, 12, 1, 1); p('f', 15, 13, 1, 1);
  if (ear === 'down') { p('f', 5, 5, 3, 2); p('f', 4, 6, 3, 3); p('p', 5, 7, 1, 2); }
  if (ear === 'back' || down) { p('f', 3, 5, 5, 2); p('p', 4, 6, 3, 1); }
  if (ear === 'up') { p('f', 3, 3, 3, 2); p('f', 4, 4, 4, 2); p('p', 4, 4, 2, 1); }
  return outline(c);
}
const makeHero = (c1, c2) => { const goat = (...a) => drawGoat(c1, c2, ...a); return {
  run: [goat('back', [[2, 16], [5, 16], [10, 16], [13, 15]], 1, 0), goat('down', [[4, 16], [6, 16], [9, 16], [11, 16]], 1, -1), goat('back', [[5, 16], [7, 15], [8, 16], [10, 16]], 1, -1), goat('down', [[3, 16], [6, 16], [9, 16], [12, 16]], 1, 0)],
  up: goat('down', [[1, 15], [4, 16], [10, 14], [13, 14]]), fall: goat('up', [[3, 16], [5, 16], [10, 16], [13, 15]]), ram: goat('ram', [[1, 16], [4, 15], [11, 16], [14, 15]]), slide: goat('up', [[4, 16], [6, 16], [11, 14], [13, 13]]),
  idle: goat('down', [[3, 16], [6, 16], [9, 16], [11, 16]]), blink: goat('back', [[3, 16], [6, 16], [9, 16], [11, 16]], 0)
}; };
const KEY_ROWS = ['.yyyy.........', 'yYyyYy........', 'yy..yyyyyyyyyy', 'yy..yyYYYyYYyY', 'yYyyYy...yy.yy', '.YYYY....YY.YY'];
function keyIcon([dark, mid, light]) { const { y, Y } = PAL; PAL.y = light; PAL.Y = mid; const k = outline(spr(KEY_ROWS), '#fff4dc'); PAL.y = y; PAL.Y = Y; return k; }
const ICON = {
  flag: [0, 1].map(n => spr(n ? ['rr........', 'rrrrr.....', 'rrrrrrr...', 'rrrrrrrrr.', 'RRrrrrr...', '..RRr.....'] : ['r.........', 'rrrr......', 'rrrrrrrr..', 'rrrrrrrrr.', 'rrrrrr....', 'RRr.......']))
};
const SLEEPER = { // sleepy hedgehog: soft = bouncy, spiky = deadly
  calm: [spr(['....vvvvvv....', '..vvvvvvvvtt..', '.vvvvvvvvttttt', 'vvvVvvVvttkttk', 'vVvvvvvvtttttt', '.VVVVVVTTTTTT.']), spr(['..............', '...vvvvvvvtt..', '.vvvvvvvvttttt', 'vvvVvvVvttkttk', 'vVvvvvvvtttttt', '.VVVVVVTTTTTT.'])],
  warn: spr(['....vvwvvw....', '..wvvvvvvvtt..', '.vvvvwvvvttttt', 'vvvVvvVvttwttw', 'vVvvvvvvttkttk', '.VVVVVVTTTTTT.']),
  spiky: spr(['..w...w...w...', '..rw.wrw.wr..w', 'w.rrrrrrrrr.w.', '.rrrrrrrrrrrr.', 'wrrRrrRrwkrwkr', 'rrrrrrrrrrrrrr', '.RRRRRRRRRRRR.'])
};
const BEETLE = [0, 1].map(n => spr(['.........C.C', '...CCCC...C.', '..cCCCCCkkk.', '.ccCCkCCkkwk', '.cCCCkCCkkkk', '.CCCCkCCCkk.', '..CCCCCCC...', n ? '..k..k..k...' : '...k..k..k..']));
const THORN = spr(['...w....w...', '...m....m...', '..mm...mmm..', '..mmm..mmm..', '.mmmM.mmmmM.', '.mmMM.mmmMM.', 'mmmMMmmmmMMM']);

const rng = s => () => (s = Math.imul(s ^ s >>> 15, 1 | s), s ^= s + Math.imul(s ^ s >>> 7, 61 | s), ((s ^ s >>> 14) >>> 0) / 4294967296);

/* Scenery, standing on (x, y) */
const DECO = {
  puff(x, a, y, r, h) { // round layered tree
    const H = Math.min(h * 16 - 14, 58 + r() * 34 | 0);
    px(x, C.line, a - 4, y - H, 8, H); px(x, PAL.B, a - 3, y - H, 6, H); px(x, PAL.b, a - 3, y - H, 2, H);
    const L = [[0, -H, 19, 13], [-10, -H + 15, 14, 10], [11, -H + 13, 13, 10], [0, -H + 20, 17, 9]];
    for (const [i, j, p, q] of L) blob(x, '#256f5a', a + i, y + j, p + 1, q + 1);
    for (const [i, j, p, q] of L) blob(x, '#3fae68', a + i, y + j, p, q);
    for (const [i, j, p, q] of L) blob(x, '#6fd57a', a + i - 3, y + j - 3, p * .62 | 0, q * .5 | 0);
    for (let k = 0; k < 5; k++) px(x, PAL.r, a - 14 + r() * 28, y - H + r() * 24, 2, 2);
  },
  pine(x, a, y, r, h) {
    const n = Math.min(h - 1, 3 + r() * 2 | 0); px(x, C.line, a - 3, y - 8, 6, 8); px(x, PAL.b, a - 2, y - 8, 4, 8);
    for (let k = 0; k < n; k++) { const b = y - 7 - k * 11, w = 15 - k * 3; for (let j = 0; j < 15; j++) { const q = Math.max(1, w * (1 - j / 16)) | 0; px(x, '#1f6457', a - q - 1, b - j, q * 2 + 2, 1); px(x, j < 3 ? '#2a8a62' : '#38a56a', a - q, b - j, q * 2, 1); px(x, '#62cc78', a - q, b - j, Math.max(1, q * .6), j < 3 ? 0 : 1); } }
  },
  bush(x, a, y, r) { const L = [[0, -8, 14, 10], [-13, -5, 9, 7], [14, -4, 9, 6]]; for (const [i, j, p, q] of L) blob(x, '#256f5b', a + i, y + j, p + 1, q + 1); for (const [i, j, p, q] of L) blob(x, '#4fbf67', a + i, y + j, p, q); for (const [i, j, p, q] of L) blob(x, '#84dd7e', a + i - 3, y + j - 2, p * .5 | 0, q * .4 | 0); for (let k = 0; k < 4; k++) px(x, PAL.w, a - 14 + r() * 28, y - 12 + r() * 8, 2, 2); },
  fence(x, a, y, r) { const n = 3 + (r() * 3 | 0); for (let k = 0; k < n; k++) { const X = a + k * 9 - n * 4; px(x, C.line, X - 1, y - 15, 6, 15); px(x, '#d58f6b', X, y - 14, 4, 14); px(x, '#f1b58a', X, y - 14, 2, 13); } for (const j of [-11, -6]) { px(x, C.line, a - n * 4 - 3, y + j - 1, n * 9 + 2, 4); px(x, '#b86f58', a - n * 4 - 2, y + j, n * 9, 2); } },
  shroom(x, a, y, r) { const b = r() < .5, s = 9 + r() * 5 | 0; px(x, C.line, a - 5, y - s - 1, 10, s + 1); px(x, PAL.t, a - 4, y - s, 8, s); px(x, PAL.T, a + 1, y - s, 3, s); blob(x, C.line, a, y - s - 5, 15, 8); blob(x, b ? '#ff7a6b' : '#f7a24a', a, y - s - 5, 14, 7); px(x, C.line, a - 14, y - s + 1, 29, 3); px(x, b ? '#c9475a' : '#cf6f33', a - 13, y - s, 27, 2); for (const [i, j, q] of [[-7, -8, 4], [2, -10, 5], [8, -5, 3], [-2, -4, 2]]) px(x, PAL.w, a + i, y - s + j, q, q - 1); },
  lamp(x, a, y) { px(x, C.line, a - 2, y - 30, 4, 30); px(x, PAL.V, a - 1, y - 30, 2, 30); px(x, C.line, a - 5, y - 40, 11, 12); px(x, PAL.y, a - 4, y - 39, 9, 10); px(x, PAL.w, a - 2, y - 37, 3, 6); px(x, PAL.V, a - 6, y - 42, 13, 3); },
  tuft(x, a, y, r) { for (let k = -2; k <= 2; k++) { const h = 6 - Math.abs(k) * 1.5 + r() * 2; px(x, '#1f6457', a + k * 3, y - h, 2, h); px(x, C.g2, a + k * 3 + (k < 0 ? -1 : 1), y - h, 1, 2); } },
  flower(x, a, y, r) { const c = [PAL.r, PAL.y, PAL.w, PAL.p][r() * 4 | 0]; px(x, C.g3, a, y - 7, 1, 7); px(x, c, a - 2, y - 9, 5, 3); px(x, c, a - 1, y - 10, 3, 5); px(x, PAL.O, a, y - 8, 1, 1); }
};

function renderLevel(L, month) {
  const seed = month, prints = PRINT_SETS[month] ||= monthPrints(month);
  const [cv, x] = mk(L.w * T * 2, L.h * T * 2), r = rng(seed * 7919 + 13), s = (i, j) => cell(L, i, j) === 1, busy = new Set();
  const [fg, f] = mk(L.w * T * 2, L.h * T * 2); // twice the game's pixel density, so the prints stay fine
  for (const q of [x, f]) { q.scale(2, 2); q.fine = true; }
  for (const q of L.slimes) busy.add((q.x >> 4) + ',' + ((q.y >> 4) + 1));
  const door = L.door; for (let k = -3; k <= 3; k++) busy.add((door.x >> 4) + k + ',' + (door.y >> 4));
  const clear = (i, j) => { let n = 0; while (n < 12 && !s(i, j - 1 - n) && j - 1 - n >= 0) n++; return n; };
  // background walls
  for (let j = 2; j < L.h; j++) for (let i = 1, run = 0; i < L.w; i++) {
    run = s(i, j) && !s(i, j - 1) ? run + 1 : 0;
    if (run === 5 && r() < .3) { let e = i; while (e < L.w && s(e, j) && !s(e, j - 1)) e++; const w = Math.min(e - i + 4, 4 + r() * 5 | 0) * T, h = Math.min(clear(i - 2, j), 2 + r() * 2.5 | 0) * T - 6, X = (i - 4) * T + 2, Y = j * T; px(x, C.panel2, X, Y - h, w, h); px(x, C.panel, X + 2, Y - h + 2, w - 2, h); px(x, '#43528a', X + 6, Y - h + 7, w - 12, 2); run = -4; }
  }
  // plants
  let last = -9;
  for (let j = 2; j < L.h; j++) { last = -9; for (let i = 1; i < L.w - 1; i++) {
    if (!s(i, j) || s(i, j - 1) || L.g[(j - 1) * L.w + i] === 2) continue;
    const h = clear(i, j), X = i * T + 8, Y = j * T + 1, edge = !s(i - 1, j) || !s(i + 1, j) || s(i - 1, j - 1) || s(i + 1, j - 1), u = r();
    if (!busy.has(i + ',' + j) && !edge && i - last > 2) {
      let k = u < .24 && h >= 5 ? 'puff' : u < .4 && h >= 4 ? 'pine' : u < .55 ? 'bush' : u < .7 ? 'fence' : u < .8 ? 'shroom' : u < .87 && h >= 4 ? 'lamp' : 0;
      if (k) { DECO[k](x, X, Y, r, h); last = i; }
    }
    if (r() < .35) DECO[r() < .5 ? 'tuft' : 'flower'](x, X + r() * 8 - 4 | 0, Y, r);
  } }
  // ground is drawn on top so plants never cover it
  for (let j = 0; j < L.h; j++) for (let i = 0; i < L.w; i++) {
    const X = i * T, Y = j * T;
    if (L.g[j * L.w + i] === 2) { f.drawImage(THORN, X + 1, Y + 8); continue; }
    if (!s(i, j)) continue;
    const up = !s(i, j - 1), dn = !s(i, j + 1), lf = !s(i - 1, j), rt = !s(i + 1, j);
    px(f, C.earth, X, Y, T, T);
    if (r() < .13) { px(f, C.earth2, X + 3 + r() * 6, Y + 5 + r() * 6, 5, 3); } else if (r() < .03) { px(f, C.edge, X + 5, Y + 8, 3, 2); }
    if (lf) { px(f, C.line, X, Y, 1, T); px(f, C.edge, X + 1, Y, 2, T); }
    if (rt) { px(f, C.line, X + 15, Y, 1, T); px(f, C.edge, X + 13, Y, 2, T); }
    if (dn) { px(f, C.line, X, Y + 15, T, 1); px(f, '#2b1d38', X, Y + 12, T, 3); }
    if (up) {
      px(f, C.line, X, Y, T, 1); px(f, C.g1, X, Y + 1, T, 2); px(f, C.g2, X, Y + 3, T, 3); 
      for (let k = 0; k < 16; k += 4) { const d = [3, 5, 2, 4][(i * 3 + k / 4) % 4]; px(f, C.g2, X + k, Y + 6, 4, d - 2); px(f, C.g3, X + k, Y + 4 + d, 4, 2); px(f, '#2b1d38', X + k, Y + 6 + d, 4, 1); }
      if (r() < .5) px(f, '#d4f7a0', X + r() * 12, Y + 1, 3, 1);
    }
    const cut = (a, b) => { f.clearRect(a, b, 1, 1); };
    if (up && lf) { f.clearRect(X, Y, 2, 1); cut(X, Y + 1); px(f, C.line, X + 1, Y + 1); } if (up && rt) { f.clearRect(X + 14, Y, 2, 1); cut(X + 15, Y + 1); px(f, C.line, X + 14, Y + 1); }
    if (dn && lf) { f.clearRect(X, Y + 14, 1, 2); f.clearRect(X, Y + 15, 2, 1); px(f, C.line, X + 1, Y + 14); } if (dn && rt) { f.clearRect(X + 15, Y + 14, 1, 2); f.clearRect(X + 14, Y + 15, 2, 1); px(f, C.line, X + 14, Y + 14); }
  }
  // round den door
  const X = door.x + 8, Y = door.y;
  blob(x, C.line, X, Y - 14, 21, 20); blob(x, '#7a4d3a', X, Y - 14, 20, 19); blob(x, '#a56a48', X, Y - 15, 17, 16); blob(x, C.line, X, Y - 12, 13, 13); blob(x, '#ffd98a', X, Y - 11, 11, 12); blob(x, '#fff1c4', X, Y - 6, 7, 7);
  for (let k = -18; k <= 18; k += 4) px(x, C.g2, X + k, Y - 33 + Math.abs(k) * .55, 4, 4 + (k & 4));
  dye(cv, x, prints.decor); dye(fg, f, prints.ground); const [out, o] = mk(cv.width, cv.height); o.drawImage(cv, 0, 0); o.drawImage(fg, 0, 0); return out; // a fresh canvas stays on the graphics chip
}
