const Sound = (() => {
  let ac, out, on = true, timer, stepN = 0, next = 0;
  const init = () => { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = on ? .5 : 0; out.connect(ac.destination); } catch (e) { return; } if (ac && ac.state === 'suspended') ac.resume(); };
  const tone = (f0, f1, d, type = 'square', v = .12, at = 0) => { if (!ac) return; const t = at || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .02); };
  const seq = (n, d, type, v) => n.forEach((f, i) => tone(f, f, d * 1.6, type, v, ac ? ac.currentTime + i * d : 0));
  const fx = {
    jump: () => tone(260, 620, .13), walljump: () => tone(330, 820, .14), land: () => tone(140, 70, .06, 'triangle', .14), turn: () => tone(180, 120, .05, 'triangle', .1),
    c: n => { const f = 660 * 2 ** (Math.min(n, 9) / 12); seq([f, f * 1.5], .05, 'square', .09); }, key: () => seq([523, 659, 784, 1047], .07, 'square', .11), flag: () => seq([392, 523, 659], .08, 'triangle', .22),
    ram: () => tone(160, 420, .16, 'sawtooth', .09), hit: () => { tone(300, 60, .2, 'square', .2); tone(1100, 500, .08, 'square', .08); }, bonk: () => tone(120, 55, .14, 'square', .2), boing: () => tone(240, 620, .12, 'triangle', .2),
    boost: n => seq([392, 494, 587, 784].map(f => f * 2 ** (n * 3 / 12)), .045, 'triangle', .16), hop: () => tone(420, 1000, .14, 'triangle', .2), saved: () => { tone(900, 200, .25, 'triangle', .25); tone(1400, 700, .12, 'square', .07); },
    weave: n => seq([0, 4, 7, 9, 12, 16, 19, 21, 24, 19, 16, 12].map(v => 294 * 2 ** ((v + n * 2) / 12)), .1, 'triangle', .13),
    bounce: () => tone(200, 900, .2, 'triangle', .25), stomp: () => tone(420, 90, .14, 'square', .14), dead: () => tone(500, 60, .35, 'sawtooth', .12), win: () => seq([523, 659, 784, 1047, 784, 1047, 1319], .1, 'square', .11)
  };
  // background music: original 32-step melody, 0 = rest (semitones from C4)
  const mel = [7, 0, 9, 12, 0, 9, 7, 0, 4, 0, 7, 9, 0, 7, 4, 0, 5, 0, 9, 12, 0, 14, 12, 0, 11, 0, 7, 11, 14, 0, 11, 0], bass = [0, 0, -3, -3, 5, 5, -5, -5], hz = n => 261.63 * 2 ** (n / 12);
  const tick = () => { if (!ac || document.hidden) { next = 0; return; } if (next < ac.currentTime) next = ac.currentTime + .05; while (next < ac.currentTime + .25) { const n = mel[stepN % 32]; if (n) tone(hz(n), hz(n), .16, 'triangle', .085, next); if (stepN % 2 === 0) { const b = hz(bass[(stepN % 32) >> 2] - 24 + (stepN % 4 ? 12 : 0)); tone(b, b, .13, 'square', .035, next); } stepN++; next += .165; } };
  return { init, play: (k, a) => ac && fx[k] && fx[k](a), music(v) { clearInterval(timer); if (v) timer = setInterval(tick, 60); }, get on() { return on; }, set on(v) { on = v; if (out) out.gain.value = v ? .5 : 0; } };
})();
