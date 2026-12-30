/* Small sounds for the scenes, made with Web Audio (no files): the clamp's click, a wagon rolling, a slip, a pop,
   a soft "right" and "not yet". Quiet on purpose; muted together with the voices. */
let ctx = null, out = null;
export const sfx = { muted: false };
const level = globalThis.__sfxLevel || (globalThis.__sfxLevel = { k: 1, outs: [] });      // one level for the page: some files import this module with ?v=…, some without
function ac() {
  if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); out = ctx.createGain(); out.gain.value = 0.35 * level.k; out.connect(ctx.destination); level.outs.push(out); }
  if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {});
  return ctx;
}
export function unlockSfx() { ac(); }
sfx.duck = (x) => { level.k = x; for (const o of level.outs) o.gain.value = 0.35 * x; };      // (since k417) klang.js: softer under a voice
export const audioContext = ac;      // klang.js: a film's own recordings
function tone(f0, f1, dur, type = 'sine', vol = 0.5, at = 0) {
  const c = ac(); if (!c || sfx.muted) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.3, freq = 1200, at = 0) {
  const c = ac(); if (!c || sfx.muted) return; const t = c.currentTime + at, n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(out); s.start(t);
}
export const play = {
  "press-stamp"() { noise(.10,.17,655); tone(163,95,.13,"triangle",.10); },
  "phone-ring"() { tone(645,645,.126,"sine",.20); tone(806,806,.11,"sine",.17,.17); },
  dryer() { noise(.57,.27,290); noise(.23,.14,680,.18); },
  "dryer-short"() { noise(.25,.16,410); },
  blower() { noise(.51,.17,740); noise(.38,.08,1480,.09); },
  knock() { noise(.068,.14,620); noise(.064,.13,515,.12); },
  thud() { noise(.095,.17,390); tone(184,111,.073,"triangle",.12); },
  purr() { tone(62,58,.21,"triangle",.07); noise(.18,.03,555); },
  tin() { noise(.103,.13,1760); noise(.087,.10,1300,.082); },
  drum() { tone(142,77,.135,"triangle",.18); noise(.083,.15,625); },
  rain() { noise(.46,.075,1530); },
  whistle() { tone(424,521,.30,"sine",.10); tone(628,534,.22,"sine",.046,.12); },
  switch() { noise(.064,.092,1090); tone(270,136,.10,"triangle",.08); },
  applause() { for (const offset of [0,.095,.15,.22,.32,.38,.46]) noise(.061,.16,1360+offset*420,offset); },
  bell() { tone(760,754,.27,"sine",.17); tone(1160,1161,.22,"sine",.092); },
  bounce() { tone(390,191,.13,"sine",.27); tone(260,119,.08,"triangle",.12,.22); },
  buzz() { tone(141,131,.21,"triangle",.21); tone(140,129,.19,"triangle",.19,.26); },
  clack() { noise(.079,.17,910); tone(197,135,.105,"triangle",.17); },
  howl() { tone(313,202,.43,"triangle",.21); noise(.27,.09,777); },
  jingle() { tone(1175,1199,.17,"sine",.13); tone(1597,1513,.12,"sine",.10,.08); },
  paper() { noise(.23,.15,1240); noise(.14,.09,2540,.04); },
  patter() { for (const offset of [0,.14,.27,.44]) noise(.07,.13,1000+600*offset,offset); },
  pencil() { noise(.14,.14,1800); },
  postdrop() { noise(.16,.13,740); noise(.09,.13,1490,.107); },
  rewind() { noise(.31,.13,1325); tone(540,260,.29,"triangle",.14); },
  roar() { tone(196,74,.52,"sawtooth",.23); tone(130,62,.40,"triangle",.15,.06); noise(.45,.20,450,.028); },
  shutter() { noise(.049,.19,2450); noise(.057,.17,1090,.056); },
  squeak() { tone(518,720,.17,"triangle",.12); },
  stamp() { noise(.087,.19,690); tone(190,125,.105,"triangle",.14); },
  swoosh() { noise(.32,.15,1680); noise(.23,.07,3100,.05); },
  click() { tone(1800, 900, 0.05, 'square', 0.25); tone(2400, 1200, 0.05, 'square', 0.2, 0.06); },
  roll() { noise(0.35, 0.18, 500); },
  slip() { tone(500, 180, 0.4, 'sawtooth', 0.12); noise(0.25, 0.15, 900, 0.05); },
  pop(p = 1) { tone(380 * p, 760 * p, 0.12, 'sine', 0.4); },
  right() { tone(660, 0, 0.14, 'sine', 0.35); tone(990, 0, 0.22, 'sine', 0.3, 0.1); },
  wrong() { tone(300, 240, 0.25, 'triangle', 0.25); },
  bark() { for (const at of [0, 0.22]) { tone(520, 260, 0.13, 'sawtooth', 0.16, at); noise(0.1, 0.22, 900, at); } },
  tick() { tone(1200, 0, 0.03, 'square', 0.12); },
  plopp() { tone(900, 260, 0.11, 'sine', 0.45); noise(0.08, 0.12, 2400); },          // a bubble bursts
  splash() { noise(0.5, 0.3, 700); noise(0.3, 0.2, 2200, 0.08); },                   // water
  creak() { tone(140, 220, 0.5, 'sawtooth', 0.07); tone(180, 120, 0.45, 'sawtooth', 0.06, 0.35); },   // an old door
};
