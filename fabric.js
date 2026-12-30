// Printed cloth for everything in front: ground, grass, trees, bushes, fences.
// The scenery is drawn in flat colours first, then every flat colour is swapped for a small repeating print.
// Curved, tonal prints on purpose, so they read as cut-out fabric against the woven world behind.
const abgr = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; };
const cloth = (w, h, fn) => ({ w, h, px: Uint32Array.from({ length: w * h }, (_, i) => abgr(fn(i % w, i / w | 0))) });
const near0 = (v, w) => Math.abs(v) < w;
// overlapping scallops: distance to the centre of the scale on top at (x, y). Repeats every 2R x R
const scallop = (x, y, R) => { for (let n = Math.ceil((y + R) / (R / 2)); ; n--) { const cy = n * R / 2, o = (n & 1) * R, dx = ((x + .5 - o) % (2 * R) + 3 * R) % (2 * R) - R, d = Math.hypot(dx, y + .5 - cy); if (d < R && y <= cy) return { d, dx, dy: cy - y }; if (cy < y - R) return { d: R, dx, dy: 0 }; } };
// interlocking circles. Repeats every 2s x 2s
const rings = (x, y, s) => { let m = 9; for (let i = -1; i < 4; i++) for (let j = -1; j < 4; j++) if (!((i + j) & 1)) m = Math.min(m, Math.abs(Math.hypot(x + .5 - i * s, y + .5 - j * s) - s)); return m; };
const flower = (x, y, cx, cy, r) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy); return d < r * .32 ? 2 : d < r * (.62 + .38 * Math.cos(5 * Math.atan2(dy, dx) - Math.PI / 2)) ? 1 : 0; };

const EARTH = cloth(48, 24, (x, y) => { // sashiko waves: running stitches along each arc
  const { d, dx, dy } = scallop(x, y, 24), a = Math.atan2(dy, dx) / Math.PI, dash = n => (a * n + 1) % 1 < .68;
  return d > 22.2 ? (dash(13) ? '#5f466f' : '#33243f') : near0(d - 16, .8) ? (dash(9) ? '#4c3859' : '#33243f') : near0(d - 10, .8) ? (dash(6) ? '#443150' : '#33243f') : d < 3.4 ? '#4c3859' : '#33243f'; });
const PRINTS = {
  ground: {
    [C.earth]: EARTH, [C.earth2]: EARTH,
    [C.g1]: cloth(8, 4, (x, y) => x < 2 ? '#c8f59a' : '#8fe37a'),
    [C.g2]: cloth(16, 32, (x, y) => near0((y % 16) - 8.5 - 2.2 * Math.sin(x / 8 * Math.PI), 1) ? '#a5ec86' : flower(x, y % 16, 4, 14, 2.6) ? '#7ddb7c' : '#4fbf67'),
    [C.g3]: cloth(4, 4, (x, y) => (x + y) % 4 ? '#2a8a62' : '#37a06f'),
    [C.edge]: cloth(4, 8, (x, y) => y < 5 ? '#6b5480' : '#4a3859')
  },
  decor: {
    '#3fae68': cloth(16, 8, (x, y) => { const { d } = scallop(x, y, 8); return d > 6.5 ? '#2f9259' : near0(d - 3.6, .7) ? '#63c97b' : '#3fae68'; }),
    '#6fd57a': cloth(16, 8, (x, y) => { const { d } = scallop(x, y, 8); return d > 6.5 ? '#4dbb6b' : near0(d - 3.6, .7) ? '#b6f09a' : '#6fd57a'; }),
    '#38a56a': cloth(12, 12, (x, y) => near0(((y + Math.abs(x - 5.5) * 1.1) % 6) - 3, .8) ? '#5cc486' : '#38a56a'),
    '#62cc78': cloth(6, 6, (x, y) => near0(((x + y) % 6) - 3, .9) ? '#a4ec95' : '#62cc78'),
    '#2a8a62': cloth(6, 6, (x, y) => (x % 6 < 2 && y % 6 < 2) ? '#4db083' : '#2a8a62'),
    '#4fbf67': cloth(16, 16, (x, y) => { const m = rings(x, y, 8); return m < .75 ? '#87df80' : '#4fbf67'; }),
    '#84dd7e': cloth(16, 16, (x, y) => { const f = flower(x, y, 4, 4, 3.6) || flower(x, y, 12, 12, 3.6); return f === 2 ? '#ffd35c' : f ? '#eafbc4' : '#84dd7e'; }),
    [PAL.b]: cloth(8, 16, (x, y) => near0((y + 1.6 * Math.sin(x / 4 * Math.PI)) % 8 - 4, .9) ? '#b27a52' : '#8a5638'),
    [PAL.B]: cloth(8, 16, (x, y) => near0((y + 1.6 * Math.sin(x / 4 * Math.PI)) % 8 - 4, .9) ? '#7d4c42' : '#5f3830'),
    '#d58f6b': cloth(4, 8, (x, y) => x % 4 < 1 ? '#c07652' : '#d58f6b'), '#f1b58a': cloth(4, 8, (x, y) => y % 8 < 2 ? '#ffd3a8' : '#f1b58a'),
    '#b86f58': cloth(8, 4, (x, y) => near0(y - 1.5 - Math.sin(x / 4 * Math.PI), .7) ? '#d99275' : '#b86f58'),
    '#ff7a6b': cloth(12, 6, (x, y) => { const { d } = scallop(x, y, 6); return d > 4.7 ? '#e25a58' : '#ff7a6b'; }),
    '#f7a24a': cloth(12, 6, (x, y) => { const { d } = scallop(x, y, 6); return d > 4.7 ? '#dd8133' : '#f7a24a'; }),
    '#4a5a94': cloth(24, 24, (x, y) => { const m = rings(x, y, 12); return m < .7 ? '#6072b0' : Math.hypot((x % 12) - 5.5, (y % 12) - 5.5) < 1.6 ? '#5566a4' : '#4a5a94'; }),
    '#7a4d3a': cloth(6, 6, (x, y) => (x + y) % 6 < 2 ? '#93614a' : '#7a4d3a'), '#a56a48': cloth(12, 6, (x, y) => scallop(x, y, 6).d > 4.7 ? '#c08a5f' : '#a56a48')
  }
};
function dye(c, x, prints) { // swap flat colours for prints, aligned to the level so neighbouring pieces match
  const im = x.getImageData(0, 0, c.width, c.height), D = new Uint32Array(im.data.buffer), W = c.width, map = new Map(Object.entries(prints).map(([k, v]) => [abgr(k), v]));
  let lastK = 0, last; for (let i = 0; i < D.length; i++) { const k = D[i]; if (!k) continue; if (k !== lastK) { lastK = k; last = map.get(k); } if (last) D[i] = last.px[((i / W | 0) % last.h) * last.w + i % W % last.w]; }
  x.putImageData(im, 0, 0);
}
const earthTile = (() => { const [c, x] = mk(EARTH.w, EARTH.h), im = x.createImageData(EARTH.w, EARTH.h); new Uint32Array(im.data.buffer).set(EARTH.px); x.putImageData(im, 0, 0); return c; })();
