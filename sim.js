// Pure physics, no drawing. Fixed 60 steps per second.
const T = 16, PW = 10, PH = 13;
const P = { run: 1.75, acc: .24, stop: .3, air: .34, turn: .6, kick: 1.7, lock: 6, dive: 6.5, g: .25, jump: -5.1, wall: -4.7, bounce: -5.3, fall: 4.6, slide: 1, coyote: 6, buffer: 10 };
// boosts from food: how long they last (steps) and what they change
const BOOST = { fast: 270, high: 330, air: 420, run: 1.28, jump: 1.15, wall: 1.07, hop: -4.5 };
// headbutt: how long it lasts, how fast, the wait before the next one, and how far the horns reach ahead
const RAM = { time: 13, speed: 3.6, rest: 32, live: 9, reach: 6 }; // the horns still count until `tired` drops to `live`, while the goat slides to a stop
const ramming = S => S.tired > RAM.live;
const SLIME = { period: 200, calm: 115 };

function buildLevel(d) {
  const L = { w: d.w, h: d.h, name: d.name, g: new Uint8Array(d.w * d.h).fill(1), items: [], slimes: [], walkers: [], flags: [], door: null, start: null };
  const rect = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < L.w && j < L.h) L.g[j * L.w + i] = v; };
  for (const op of d.ops.trim().split(/[\n;]+/)) {
    const [k, ...r] = op.trim().split(/\s+/), [a, b, c, e] = r.map(Number);
    if (k === 'open') rect(a, b, c, e, 0);        // carve open space: x y width height
    else if (k === 'block') rect(a, b, c, e, 1);  // place solid ground
    else if (k === 'pit') { rect(a, b, c, 1, 2); }          // spike pit: x y width (y = ground row)
    else if (k === 'spikes') rect(a, b, c, 1, 2);
    else if (k === 'start') L.start = { x: a * T + 3, y: b * T - PH };
    else if (k === 'door') L.door = { x: a * T, y: b * T };
    else if (k === 'flag') L.flags.push({ x: a * T, y: b * T, dir: c || 1 });
    else if (k === 'key') L.items.push({ k: 'key', x: a * T + 8, y: b * T + 8 });
    else if (k === 'c') for (let i = 0; i < (c || 1); i++) L.items.push({ k: 'c', x: (a + i * (e || 1)) * T + 8, y: b * T + 8 });
    else if (k === 'arc') for (let i = 0; i < c; i++) L.items.push({ k: 'c', x: (a + i) * T + 8, y: b * T + 8 - Math.sin((i + .5) / c * Math.PI) * 18 });
    else if (k === 'slime') L.slimes.push({ x: a * T + 1, y: b * T - 8, ph: c || 0 });
    else if (k === 'walk') L.walkers.push({ a: a * T, b: (c + 1) * T - 13, y: b * T - 11 });
  }
  return L;
}
const cell = (L, i, j) => i < 0 || i >= L.w || j < 0 ? 1 : j >= L.h ? 0 : L.g[j * L.w + i];
const hits = (L, x, y) => {
  const x1 = Math.floor((x + PW - .01) / T), y1 = Math.floor((y + PH - .01) / T);
  for (let j = Math.floor(y / T); j <= y1; j++) for (let i = Math.floor(x / T); i <= x1; i++) if (cell(L, i, j) === 1) return true;
  return false;
};
const slimeSpiky = (s, t) => (t + s.ph) % SLIME.period >= SLIME.calm;
const walkerAt = (w, t) => { const len = w.b - w.a, p = (t * .5) % (2 * len); return p < len ? { x: w.a + p, d: 1 } : { x: w.a + 2 * len - p, d: -1 }; };
const newState = L => ({ x: L.start.x, y: L.start.y, vx: 0, vy: 0, lock: 0, dir: 1, ground: true, wall: 0, co: 0, wco: 0, ws: 0, buf: 0, held: false, cut: false, t: 0, ram: 0, tired: 0, rheld: false, fast: 0, high: 0, air: 0, hop: 0, shield: 0, safe: 0, dead: 0, killed: 0, win: false });

// inp = { x: -1|0|1, jump, down, ram }
function step(L, S, inp, ev) {
  const held = inp.jump;
  S.t++; for (const k of ['fast', 'high', 'air', 'safe', 'tired']) if (S[k]) S[k]--;
  const hurt = () => { if (S.safe) return; if (S.shield) { S.shield = 0; S.safe = 80; S.vy = -4.8; S.cut = false; S.ground = false; ev && ev('saved'); } else S.dead = 1; };
  if (held && !S.held) S.buf = P.buffer; else if (S.buf) S.buf--;
  S.held = held;
  if (inp.ram && !S.rheld && !S.tired) { if (inp.x) S.dir = inp.x; S.ram = RAM.time; S.tired = RAM.rest; S.lock = 0; ev && ev('ram'); }
  S.rheld = !!inp.ram;
  if (S.ground) S.co = P.coyote; else if (S.co) S.co--;
  if (S.wco) S.wco--;
  if (S.buf) {
    if (S.co) { S.vy = P.jump * (S.high ? BOOST.jump : 1); S.co = S.buf = S.wco = 0; S.ground = false; S.cut = true; ev && ev('jump'); }
    else if (S.wco) { S.vy = P.wall * (S.high ? BOOST.wall : 1); S.dir = -S.ws; S.vx = S.dir * P.kick; S.lock = P.lock; S.ram = 0; S.buf = S.wco = 0; S.cut = true; ev && ev('walljump'); }
    else if (S.air && S.hop) { S.vy = BOOST.hop; S.hop = S.buf = 0; S.cut = true; ev && ev('hop'); }
  }
  if (!held && S.cut && S.vy < 0) { S.vy *= .5; S.cut = false; }
  if (S.vy >= 0) S.cut = false;
  S.vy = Math.min(S.vy + P.g + (inp.down && !S.ground ? .3 : 0), inp.down ? P.dive : P.fall);
  // horizontal
  S.wall = 0;
  if (S.ram) { S.ram--; S.vx = S.dir * RAM.speed; }
  else if (S.lock) S.lock--;
  else {
    const want = S.ground && inp.down ? 0 : inp.x * P.run * (S.fast ? BOOST.run : 1), a = !S.ground ? (want * S.vx < 0 ? P.turn : P.air) : want ? P.acc : P.stop;
    S.vx += Math.max(-a, Math.min(a, want - S.vx)); if (inp.x) S.dir = inp.x;
  }
  const nx = S.x + S.vx, side = Math.sign(S.vx);
  if (!hits(L, nx, S.y)) S.x = nx;
  else {
    const feet = S.y + PH, top = Math.floor((feet - .01) / T) * T;
    if (!S.ground && S.vy > -1.5 && feet - top <= 6 && !hits(L, nx, top - PH)) { S.y = top - PH; S.x = nx; S.vy = Math.max(S.vy, 0); }
    else {
      S.x = side > 0 ? Math.floor((nx + PW) / T) * T - PW : Math.ceil(nx / T) * T;
      if (S.ram) { S.ram = 0; S.tired = RAM.live; S.vx = -side * 1.5; S.lock = 7; ev && ev('bonk'); } else S.vx = 0;
      if (!S.ground && inp.x === side) { S.wall = side; if (!inp.down && S.vy > P.slide) S.vy = P.slide; }
    }
  }
  // airborne next to a wall is enough to wall jump, no need to hold toward it
  if (!S.ground) for (const d of [S.dir, -S.dir]) if (hits(L, S.x + d * 3, S.y)) { S.ws = d; S.wco = P.coyote; break; }
  if (S.ground || S.wco) S.hop = 1;
  // vertical
  const ny = S.y + S.vy, was = S.ground, v = S.vy; S.ground = false;
  if (!hits(L, S.x, ny)) S.y = ny;
  else if (S.vy > 0) { S.y = Math.floor((ny + PH) / T) * T - PH; S.vy = 0; S.ground = true; if (!was) ev && ev('land', v); }
  else { S.y = Math.ceil(ny / T) * T; S.vy = 0; }
  // hazards
  const cx = S.x + PW / 2, x2 = S.x + PW, y2 = S.y + PH;
  for (let j = Math.floor(S.y / T); j <= Math.floor((y2 - .01) / T); j++) for (let i = Math.floor(S.x / T); i <= Math.floor(x2 / T); i++)
    if (cell(L, i, j) === 2 && y2 > j * T + 9 && x2 > i * T + 2 && S.x < i * T + 14) hurt();
  if (S.y > L.h * T + 10) S.dead = 1;
  for (const s of L.slimes) if (x2 > s.x + 1 && S.x < s.x + 13 && y2 > s.y + 1 && S.y < s.y + 8) {
    if (slimeSpiky(s, S.t)) hurt();
    else if (S.vy > 0 && !S.ground) { S.y = s.y - PH; S.vy = P.bounce; S.cut = false; ev && ev('bounce', s); }
  }
  L.walkers.forEach((w, i) => {
    if (S.killed >> i & 1) return;
    const e = walkerAt(w, S.t);
    const front = ramming(S) ? RAM.reach : 0; // horns first: a charging goat hits before it can be hit
    if (front && x2 + (S.dir > 0 ? front : 0) > e.x && S.x - (S.dir < 0 ? front : 0) < e.x + 13 && y2 > w.y + 1 && S.y < w.y + 11) { S.killed |= 1 << i; ev && ev('hit', { x: e.x, y: w.y, d: S.dir }); return; }
    if (x2 > e.x + 1 && S.x < e.x + 12 && y2 > w.y + 1 && S.y < w.y + 11) {
      if (S.vy > 0 && y2 < w.y + 9) { S.vy = -4.2; S.cut = false; ev && ev('boing'); } // its shell is too hard to squash
      else hurt();
    }
  });
  if (L.door && Math.abs(cx - L.door.x - 8) < 7 && y2 > L.door.y - 24 && S.y < L.door.y) S.win = true;
}
const touches = (S, it, r) => Math.abs(S.x + PW / 2 - it.x) < r + PW / 2 && Math.abs(S.y + PH / 2 - it.y) < r + PH / 2;
if (typeof module !== 'undefined') module.exports = { T, PW, PH, buildLevel, newState, step, touches, SLIME };
