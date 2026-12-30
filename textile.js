// The woven world behind the level. Three layers (near hills, far peaks, clouds) start flat;
// each key embroiders one of them, stitch by stitch, many needles at once.
// Everything here is drawn at twice the pixel density of the game so the threads stay fine.
const PALETTES = [ // January to December: [near hills, far peaks, clouds], each [dark, mid, light, accent]. The key takes the same colours.
  [['#5b4a9c', '#8f78d0', '#c9b5f0', '#f7c0a8'], ['#2f8577', '#66b795', '#bfe0a0', '#f6e6a2'], ['#d97f9f', '#f4adb4', '#ffdccd', '#fff6e0']], // blossom
  [['#a8323e', '#d9595a', '#f5a99a', '#ffe08a'], ['#b8791f', '#e5a93c', '#fbdc86', '#fff6d0'], ['#ef8fa0', '#f9bcbc', '#ffe3d8', '#fff6e0']], // Tet: red, apricot gold
  [['#2f7d5c', '#5cb07e', '#b4e0a0', '#fff0b0'], ['#7a62b8', '#a58fdb', '#d8ccf5', '#ffe0ea'], ['#8fb8e0', '#b9d6f0', '#e4f1fb', '#fff3d6']], // new rice, wisteria
  [['#17708a', '#36a6b8', '#93dfd6', '#fff0a0'], ['#2c8f5a', '#5cc07a', '#b9e88c', '#fff2a6'], ['#f2994a', '#ffc65c', '#ffeaa6', '#fffbe8']], // sea, ricefields, sun
  [['#236b4f', '#43a06b', '#9fd98a', '#fff3a0'], ['#1f6f8f', '#46a0bd', '#9ad9dd', '#f7f0b0'], ['#f08a6a', '#f9b48c', '#ffe0b8', '#fff8e0']], // deep green evening
  [['#2c5a7c', '#4b86ab', '#9cc7d8', '#ffe6a0'], ['#4a5f8c', '#768cba', '#b9c8e2', '#e6f0d0'], ['#6d7fa6', '#97a8c8', '#c9d5e6', '#f0f4fa']], // monsoon
  [['#a3432f', '#d6714a', '#f2ae78', '#ffe6a8'], ['#744a97', '#a476c5', '#d7b0e4', '#ffd5c6'], ['#dba13a', '#f3cb6c', '#fce8b0', '#fffdf2']], // maple, heather, hay
  [['#8a5a22', '#c48a34', '#efc76a', '#fff0b8'], ['#a8452f', '#d8714c', '#f3b184', '#ffe4b0'], ['#d98f6a', '#efb994', '#fbe0c4', '#fff6e8']], // harvest
  [['#3b2f72', '#5f4fa8', '#a08fdc', '#ffd77a'], ['#8a3f5c', '#c0627a', '#eda2a0', '#ffdc9a'], ['#4f5fa0', '#7385c4', '#aab8e6', '#ffe9b0']], // full moon
  [['#35518c', '#5c7fc0', '#a0bde7', '#f2f7ff'], ['#5b6b9c', '#8fa3cf', '#cddaf0', '#ffffff'], ['#a585cf', '#cdb2ea', '#ebdcf8', '#ffffff']], // ice, slate, dusk
  [['#3f6a78', '#6a9aa6', '#b3d4d8', '#ffffff'], ['#6a5a86', '#9787b3', '#cfc4e0', '#ffffff'], ['#9fb0c4', '#c3d0de', '#e6edf4', '#ffe6c8']], // frost
  [['#8a2f4e', '#c0546d', '#ecabb2', '#fff3e0'], ['#2b665a', '#5a9b87', '#b2dac8', '#ffffff'], ['#86a8d2', '#b6cfeb', '#e3eefa', '#ffe0b4']] // berries, firs, snow light
];
const CELL = 4, TW = 192, TH = 120; // one crossing = 4 px; a tile is 192 x 120 crossings and repeats sideways
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const wrapD = (a, b) => { let d = ((a - b) % TW + TW) % TW; return d > TW / 2 ? d - TW : d; };

/* Silhouettes: top row, nearest summit and side for every column */
function ridge(seed, n, slope, lo, hi) {
  const r = rng(seed), P = Array.from({ length: n }, (_, k) => ({ x: (k + .2 + r() * .6) * TW / n, y: lo + r() * (hi - lo), s: slope * (.8 + r() * .5) }));
  return Array.from({ length: TW }, (_, i) => { let b = { top: 1e9 }; for (const p of P) { const d = wrapD(i, p.x), y = p.y + Math.abs(d) * p.s + Math.sin(i * .9 + p.x) * .7; if (y < b.top) b = { top: y, d, peak: p.y }; } b.top = Math.max(0, Math.round(b.top)); return b; });
}
function billow(seed) {
  const r = rng(seed), B = Array.from({ length: 17 }, (_, k) => ({ x: k * TW / 17 + r() * 5, y: 15 + Math.sin(k / 17 * Math.PI * 6) * 6 + r() * 5, R: 8 + r() * 7 }));
  return Array.from({ length: TW }, (_, i) => { let t = 30; for (const b of B) { const d = wrapD(i, b.x); if (Math.abs(d) < b.R) t = Math.min(t, b.y - Math.sqrt(b.R * b.R - d * d)); } return { top: Math.max(0, Math.round(t)), d: 0, peak: 0 }; });
}
const SHAPE = { near: ridge(41, 5, .5, 3, 15).map((v, i, a) => a[i & ~1]).map(v => ({ ...v, top: v.top & ~1 })), far: ridge(23, 6, .95, 2, 16), cloud: billow(8) };

/* Flat, not yet woven: same pale pixel look the sky always had, with pinholes marking the canvas */
const AIR = { spring: ['#5fb4e6', '#7ac6ee', '#ffffff', 0], summer: ['#2f9fe6', '#58bef2', '#3fb4f0', .18], autumn: ['#86b4cf', '#b5cfd8', '#f6dcb8', .42], winter: ['#94b6d6', '#b9d1e6', '#f1f6fc', .45] }; // sky top, sky, haze colour, haze strength
const airOf = month => THEMES[month]?.air || AIR[seasonOf(month)];
function flat(kind, month) {
  const haze = c => `rgb(${blend(rgb(c), rgb(airOf(month)[2]), airOf(month)[3]).map(Math.round)})`;
  const [c, x] = mk(TW * CELL, TH * CELL), S = SHAPE[kind], [fill, dim, rim] = { near: ['#74b6dc', '#69abd3', '#9ad3ec'], far: ['#8cc8ea', '#80bfe4', '#b4e0f4'], cloud: ['#b3e2f7', '#a6daf3', '#e6f8fd'] }[kind].map(haze);
  S.forEach((s, i) => {
    const X = i * CELL, Y = s.top * CELL; px(x, fill, X, Y, CELL, TH * CELL); if (kind !== 'cloud' && s.d > 0) for (let j = 0; j < 26; j++) if (j + Math.abs((i % 16) - 8) < 26) px(x, dim, X, Y + j * CELL, CELL, CELL); px(x, rim, X, Y, CELL, CELL);
    for (let j = s.top + 3 - s.top % 3; j < TH; j += 3) if (i % 3 === 0) px(x, rim, X + 1, j * CELL + 1, 2, 2);
  });
  return c;
}

/* One warp/weft crossing. weft = the horizontal thread is on top */
function woven(kind, pal) {
  const W = TW * CELL, [c, x] = mk(W, TH * CELL), im = x.createImageData(W, TH * CELL), D = im.data, S = SHAPE[kind];
  const idx = c.idx = new Uint8Array(TW / 2 * TH / 2).fill(255), air = { near: .06, far: .14, cloud: .08 }[kind];
  const P = pal.map(h => { const m = blend(rgb(h), [207, 232, 246], air); return { hi: blend(m, [255, 255, 255], .28), mid: m, lo: blend(m, [40, 25, 70], .22), gap: blend(m, [40, 25, 70], .42) }; });
  const put = (a, b, q) => { const o = (b * W + a) * 4; D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = 255; };
  const cross = (i, j, p, weft) => { for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const u = weft ? b : a, v = weft ? a : b; put(i * 4 + a, j * 4 + b, u === 3 ? p.gap : v === 3 ? p.lo : u === 0 ? p.hi : p.mid); } };
  if (kind === 'near') { // counted cross-stitch: glyphs on linen, arranged in stepped diamonds
    const G = { x: (a, b) => a < 7 && b < 7 && (Math.abs(a - b) < 2 || Math.abs(a + b - 6) < 2), p: (a, b) => (a > 1 && a < 5 && b < 7) || (b > 1 && b < 5 && a < 7), d: (a, b) => { const m = Math.abs(a - 3) + Math.abs(b - 3); return m === 3 || m === 2; }, o: (a, b) => (a - 3) ** 2 + (b - 3) ** 2 < 6 };
    for (let i = 0; i < TW / 2; i++) { const s = S[i * 2], shade = s.d > 0; for (let j = s.top / 2; j < TH / 2; j++) {
      const u = Math.abs((i % 12) - 6), v = Math.abs(((j + 200) % 12) - 6), m = u + v, edge = j - s.top / 2;
      const dusk = shade && edge + m < 17; let g = 'x', p = P[1]; if (m < 1) { g = 'o'; p = P[3]; } else if (m < 3) { g = 'd'; p = P[2]; } else if (m === 4) { g = 'p'; p = P[0]; } else if (m > 9) { g = 'p'; p = P[3]; } else if (m > 7) { g = 'x'; p = P[2]; }
      if (edge === 0) { g = 'x'; p = P[2]; } if (dusk && p === P[1]) p = P[0];
      idx[j * TW / 2 + i] = P.indexOf(p) + (g === 'p' ? 4 : 0);
      const base = dusk ? P[1].lo : P[1].hi, line = blend(base, [40, 25, 70], .14), f = G[g];
      for (let b = 0; b < 8; b++) for (let a = 0; a < 8; a++) put(i * 8 + a, j * 8 + b, f(a, b) ? (b < 2 ? p.hi : b > 5 ? p.lo : p.mid) : (a === 7 || b === 7) ? line : p === P[0] && f(a, b - 1) ? P[0].gap : base);
    } }
  } else for (let i = 0; i < TW; i++) { const s = S[i]; for (let j = s.top; j < TH; j++) {
    if (kind === 'far') { // diamond twill inside zigzag bands, light caps on the summits
      const zig = Math.abs((i % 16) - 8), k = (j + zig + 160) % 24, m = Math.abs((i % 16) - 8) + Math.abs(((j + 160) % 16) - 8);
      let n = k < 3 ? 3 : k < 6 ? 2 : k > 20 ? 0 : m < 4 ? 2 : m % 6 < 3 ? 1 : 0; if (s.d > 1 && n === 1 && (i + j) % 2) n = 0; if (s.d > 1 && n === 2 && (i + j) % 3 === 0) n = 1;
      if (j < s.peak + 7 + (zig % 3)) n = s.d > 1 && (i + j) % 2 ? 2 : 3; if (!(i & 1) && !(j & 1)) idx[(j >> 1) * TW / 2 + (i >> 1)] = n + 4; cross(i, j, P[n], (i + j) % 4 < 2);
    } else { // overshot: rows of lens shapes that swell and shrink while the colour drifts
      const v = Math.cos(i / 24 * 2 * Math.PI) * Math.cos(j / 6 * Math.PI) + Math.sin(j / 36 * 2 * Math.PI) * .75, A = [2, 1, 3, 0], z = Math.floor((j + 9) / 36), on = v > 0; const order = z % 2 ? [1, 0] : [2, 1];
      let n = on ? order[0] : order[1]; if (Math.abs(v) < .1) n = 3; if (j - s.top < 2) n = 3; if (!(i & 1) && !(j & 1)) idx[(j >> 1) * TW / 2 + (i >> 1)] = n + 8; cross(i, j, P[n], on ? (i + j) % 2 === 0 : (i + 2 * j) % 4 < 2);
    }
  } }
  x.putImageData(im, 0, 0); return c;
}
const skyCloth = (() => { // faint plain weave with a scatter of stitches: shown once all three keys are in
  const [c, x] = mk(128, 128); for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const w = (i + j) % 2; px(x, 'rgba(255,255,255,.17)', i * 4, j * 4, w ? 4 : 1, w ? 1 : 4); px(x, 'rgba(30,60,130,.13)', i * 4 + (w ? 0 : 3), j * 4 + (w ? 3 : 0), w ? 4 : 1, w ? 1 : 4); }
  for (const [a, b] of [[5, 6], [21, 6], [13, 14], [29, 14], [5, 22], [21, 22], [13, 30], [29, 30]]) for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) px(x, 'rgba(255,244,214,.6)', (a + i) * 4, (b + j) * 4, 3, 3);
  return c;
})();
const FLATS = {}, flatSet = m => FLATS[m] ||= { near: flat('near', m), far: flat('far', m), cloud: flat('cloud', m) };
const KINDS = ['near', 'far', 'cloud']; // key 1, 2, 3
const LAYERS = [{ k: 2, at: .1, par: .1, drift: .04 }, { k: 1, at: .2, par: .18, drift: 0 }, { k: 0, at: .4, par: .3, drift: 0 }]; // back to front

// Sewing one stitch, in frames: four pinholes (0-7), first leg pulled corner to corner (8-15), second leg laid over it (16-23)
const STITCH = 24, ROW = 4.5, COL = .4; // each row starts ROW frames after the one above, each column COL frames after its neighbour
function stitches(pal) { // sheet: a frame per column; a row per colour (4) and stitch: 0 cross, 1 plus, 2 half
  const [c, x] = mk(STITCH * 8, 12 * 8), hole = 'rgba(40,35,80,.6)', shade = 'rgba(40,25,70,.3)';
  const tone = pal.map(h => { const m = rgb(h), f = q => `rgb(${q.map(Math.round)})`; return [f(blend(m, [255, 255, 255], .4)), f(m), f(blend(m, [40, 25, 70], .35))]; });
  for (let s = 0; s < 3; s++) for (let n = 0; n < 4; n++) for (let f = 0; f < STITCH; f++) {
    const X = f * 8, Y = (s * 4 + n) * 8, [hi, mid, lo] = tone[n], P = (col, a, b, w = 1, h = 1) => { if (a < 8 && b < 8 && a >= 0 && b >= 0) px(x, col, X + a, Y + b, Math.min(w, 8 - a), Math.min(h, 8 - b)); };
    for (const [a, b] of s === 1 ? [[0, 3], [7, 3], [3, 0], [3, 7]] : [[0, 0], [7, 0], [0, 7], [7, 7]]) P(hole, a, b, f > 2 ? 1 : 1, 1);
    // twisted thread: light and dark plies alternate along its length
    const ply = q => q % 3 === 0 ? hi : q % 3 === 1 ? mid : lo;
    const leg = (len, dir) => { for (let q = 0; q < len; q++) { if (s === 1) { if (dir) { P(shade, 5, q); P(ply(q), 3, q, 2); } else { P(shade, q, 5); P(ply(q), q, 3, 1, 2); } } else { const a = dir ? 7 - q : q; P(shade, a, q + 2); P(ply(q), a, q); P(mid, a, q + 1); } } };
    leg(Math.max(0, Math.min(8, f - 7)), s === 2); if (s < 2) leg(Math.max(0, f - 15), true);
  }
  return c;
}

const Backdrop = {
  cloth: [], sewn: [], cache: {}, k0: [], w: [0, 0, 0], sky: 0,
  load(lv, done) { const m = this.month = LEVELS[lv].month; this.air = airOf(m); this.flat = flatSet(m); this.pal = PALETTES[m - 1]; this.cloth = this.cache[lv] ||= KINDS.map((k, i) => woven(k, this.pal[i])); this.sewn = this.pal.map(stitches); this.k0 = []; const v = done ? 1e5 : 0; this.w = [v, v, v]; this.sky = v; },
  start(i) { this.w[i] = 1; this.k0[i] = undefined; },
  tick() { this.w = this.w.map(v => v && v + 1); if (this.w.every(v => v > 150)) this.sky++; },
  draw(b, W, H, cx, cy, worldH, t, q) { // q: snap to whole screen pixels
    b.fillStyle = this.air[0]; b.fillRect(0, 0, W, H); b.fillStyle = this.air[1]; b.fillRect(0, H * .22 | 0, W, H);
    if (this.sky) { b.save(); b.beginPath(); for (let c = 0; c * 8 < W; c++) b.rect(c * 8, 0, 8, Math.max(0, Math.floor((this.sky - c * COL) / ROW)) * 8); b.clip(); b.fillStyle = this.skyPat ||= b.createPattern(skyCloth, 'repeat'); b.fillRect(0, 0, W, H); b.restore(); }
    if (THEMES[this.month]?.moon) { const X = Math.round(W * .74), Y = Math.round(H * .13); blob(b, '#5a5a9c', X, Y, 40); blob(b, '#fff1b8', X, Y, 32); blob(b, '#f3dc92', X - 10, Y - 8, 7); blob(b, '#f3dc92', X + 9, Y + 10, 9); blob(b, '#f3dc92', X + 13, Y - 13, 4); }
    this.tip = null; const tw = TW * CELL, mod = (a, n) => (a % n + n) % n;
    for (const l of LAYERS) {
      const off = q((cx * l.par + t * l.drift) * 2), y = q((H / 2 * l.at + Math.max(0, worldH - H / 2 - cy) * .05) * 2), T = this.w[l.k], cloth = this.cloth[l.k];
      const lay = c => { for (let x = -mod(off, tw); x < W; x += tw) b.drawImage(c, x, y); };
      if (!T) { lay(this.flat[KINDS[l.k]]); continue; }
      if (T === 1 || this.k0[l.k] === undefined) this.k0[l.k] = Math.floor(off / 8);
      const k0 = this.k0[l.k], first = Math.floor(off / 8), cols = Math.ceil(W / 8) + 1, rows = Math.ceil((H - y) / 8);
      if (T > STITCH + (cols + Math.abs(first - k0)) * COL + rows * ROW) { lay(cloth); continue; }
      lay(this.flat[KINDS[l.k]]);
      // finished stitches: one tall slice per column, a staircase because every column starts a little later
      const done = c => Math.floor((T - STITCH - Math.max(0, c - k0) * COL) / ROW) + 1;
      b.save(); b.beginPath(); for (let c = first; c < first + cols; c++) { const n = done(c); if (n > 0) b.rect(c * 8 - off, y, 8, n * 8); } b.clip(); lay(cloth); b.restore();
      // the few rows being sewn right now
      for (let c = first; c < first + cols; c++) { const u = mod(c, TW / 2), late = Math.max(0, c - k0) * COL;
        for (let r = Math.max(0, done(c)); r < rows; r++) { const age = T - late - r * ROW; if (age < 0) break; const q = cloth.idx[r * TW / 2 + u]; if (q === 255) continue;
          b.drawImage(this.sewn[l.k], Math.min(STITCH - 1, age | 0) * 8, q * 8, 8, 8, c * 8 - off, y + r * 8, 8, 8); if (age > 8 && age < 16) this.tip = [(c * 8 - off) / 2, (y + r * 8) / 2, this.pal[l.k]]; } }
    }
  }
};
