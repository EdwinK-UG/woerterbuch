// Sound: beds that belong to places, one-shots tied to movements, one voice at a time.
const B = {}, beds = {}; let ac = null, master, bus, voiceBus, duck, on = true, current = null, token = 0;
// the recordings travel in packs, one for each place: a table (name -> start, length) and the mp3 files behind it
const { holen, json } = window.SEEDORF;
const teile = (b) => { const n = new DataView(b).getUint32(0), k = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); return Object.fromEntries(Object.entries(k).map(([name, [a, l]]) => [name, b.slice(4 + n + a, 4 + n + a + l)])); };
export function unlock() {            // must run inside the first tap, or an iPhone stays silent
  if (ac) return ac.resume();
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {}
  ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' });
  master = ac.createGain(); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -9; lim.ratio.value = 8; lim.attack.value = .004; lim.release.value = .2; master.connect(lim); lim.connect(ac.destination);
  bus = ac.createGain(); duck = ac.createGain(); bus.connect(duck); duck.connect(master); voiceBus = ac.createGain(); voiceBus.gain.value = 1.25; voiceBus.connect(master);
  const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start();
  return ac.resume();
}
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
for (const e of ['pointerdown', 'touchend']) addEventListener(e, () => { if (ac && ac.state !== 'running' && !document.hidden) ac.resume(); }, { passive: true });
const raw = {}, packs = {}; let index = {};
export function pack(p) { if (!p) return Promise.resolve(); return packs[p] = packs[p] || holen('klang/' + p + '.bin').then((b) => { Object.assign(raw, teile(b)); }).catch((e) => { console.warn('klang', p, e); delete packs[p]; }); }
export async function begin(step) { index = await json('klang/index.json'); await pack('start'); step && step(); }
async function buf(n) { if (B[n]) return B[n]; if (!ac) return null; if (!raw[n]) await pack(index[n]); const a = raw[n]; if (!a) return null; if (!B[n]) B[n] = await new Promise((ok, no) => { const p = ac.decodeAudioData(a.slice(0), ok, no); p && p.catch && p.catch(no); }).catch(() => null); return B[n]; }
export const warm = (names) => Promise.all(names.map(buf));
export function setOn(v) { on = v; if (master) master.gain.setTargetAtTime(v ? 1 : 0, ac.currentTime, .05); }
export const isOn = () => on;
export async function hit(n, { vol = 1, pan = 0, rate = 1, delay = 0 } = {}) {
  if (!ac) return; const b = await buf(n); if (!b) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g);
  if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); g.connect(p); p.connect(bus); } else g.connect(bus); s.start(ac.currentTime + delay);
}
export async function bed(n, vol, pan = 0) {   // sets how loud a place is heard now; the loop starts when it is first needed
  if (!ac) return; let q = beds[n];
  if (!q) { if (vol < .01) return; q = beds[n] = { v: 0 }; const b = await buf(n); if (!b) return; const s = ac.createBufferSource(); s.buffer = b; s.loop = true; { if (n === 'fest') { s.loopStart = .12; s.loopEnd = 24.12; } else { s.loopStart = .12; s.loopEnd = b.duration - .13; } } q.g = ac.createGain(); q.g.gain.value = 0; s.connect(q.g); if (ac.createStereoPanner) { q.p = ac.createStereoPanner(); q.g.connect(q.p); q.p.connect(bus); } else q.g.connect(bus); q.s = s; s.start(0, .12 + (n === 'fest' ? 0 : Math.random() * (b.duration - .4))); }
  if (!q.g) return; if (vol < .01) { q.off = q.off || ac.currentTime; if (ac.currentTime - q.off > 9) { try { q.s.stop(); } catch {} q.g.disconnect(); delete beds[n]; delete B[n]; return; } } else q.off = 0; if (Math.abs(q.v - vol) > .004) { q.v = vol; q.g.gain.setTargetAtTime(vol, ac.currentTime, .35); } if (q.p) q.p.pan.setTargetAtTime(Math.max(-.9, Math.min(.9, pan)), ac.currentTime, .3);
}
const lower = (v) => duck && duck.gain.setTargetAtTime(v ? .42 : 1, ac.currentTime, v ? .08 : .35);
export function hush() { token++; if (current) { try { current.stop(); } catch {} current = null; } lower(false); }
/** one word out of a longer recording, from second a to second b */
export async function part(n, a, b) { if (!ac) return; const q = await buf(n); if (!q) return; if (current) { try { current.stop(); } catch {} } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = q; s.connect(g); g.connect(voiceBus); const t = ac.currentTime + .01; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .015); g.gain.setValueAtTime(1, t + b - a - .02); g.gain.linearRampToValueAtTime(0, t + b - a); s.start(t, a, b - a); current = s; lower(true); await new Promise((r) => setTimeout(r, (b - a) * 1000 + 30)); if (current === s) { current = null; lower(false); } }
/** speaks lines one after the other; resolves true when all were heard, false when something else took over */
export async function say(...names) {
  hush(); const my = token; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  for (const n of names) {
    if (my !== token) return false;
    if (typeof n === 'number') { await sleep(n * 1000); continue; }
    if (typeof n === 'function') { n(); continue; }
    if (!ac) { await sleep(900); continue; }
    const b = await buf(n); if (my !== token) return false; if (!b) { await sleep(600); continue; }
    lower(true); await new Promise((r) => { const s = ac.createBufferSource(); s.buffer = b; s.connect(voiceBus); s.onended = r; current = s; s.start(); setTimeout(r, b.duration * 1000 + 400); }); if (my === token) current = null;
  }
  if (my === token) { lower(false); return true; } return false;
}
export const state = () => ({ ctx: ac && ac.state, beds: Object.fromEntries(Object.entries(beds).map(([k, q]) => [k, +q.v.toFixed(2)])), decoded: Object.keys(B).length, current: !!current });
