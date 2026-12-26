/* A film's own sounds (since the C1 film k415): short recordings that a step names (sfx: 'pfeife', or 'pfeife:0.5' for
   half as loud) and sound beds that go on under the scene (amb: { voegel: 0.5, regen: 0 }), softer while somebody speaks.
   The scene file's `sounds` names them, { name: file }; the files lie with the film's own art (assets/film/<base>/).

   They never get in the way of the voices (ton.js). Nothing here touches the phone's sound before the learner has
   started the film with a tap (in that tap the voices come first, then sfx.js). While the film stands still, for
   whatever reason (pause, mute, the box "Turn the sound on", its end, another tab, the opening film), nothing plays at
   all: the beds fade out within a moment and are stopped, not only turned down, and start again when the film goes on. */
import { audioContext, sfx, play } from './sfx.js?v=16';
const ROOT = new URL('../../assets/film/', import.meta.url);

export function createKlang(B, base, { load = (file) => fetch(new URL(base + '/' + file, ROOT)).then((r) => { if (!r.ok) throw Error(file + ' ' + r.status); return r.arrayBuffer(); }) } = {}) {
  const S = B.S, bufs = {}, beds = {}; let raw = null, live = [], hushed = false, asked = 0;
  const files = () => (S.lines && S.lines.sounds) || {}, has = (n) => n in files();
  const still = () => S.paused || S.muted || S.feedbackSeeking || sfx.muted || hushed || S.mode === 'idle' || document.hidden;
  const end = (s) => { try { s.stop(); } catch (e) { /* it had ended */ } };

  function preload() { if (raw) return; raw = {}; for (const [n, f] of Object.entries(files())) raw[n] = load(f).catch(() => null); }
  function buffer(n) {          // one decoding per sound, also when it is asked for twice
    return bufs[n] || (bufs[n] = (async () => {
      preload(); const c = audioContext(), b = raw[n] && await raw[n]; if (!c || !b) return null;
      return new Promise((ok) => { c.decodeAudioData(b.slice(0), ok, () => ok(null)); });
    })());
  }
  function start(b, vol, loop) {
    const c = audioContext(), src = c.createBufferSource(), g = c.createGain(); src.buffer = b; src.loop = loop; g.gain.value = vol; src.connect(g); g.connect(c.destination);
    if (loop) src.start(0, Math.random() * b.duration); else src.start(); return { src, g };
  }
  async function once(n, vol) {
    if (still()) return; const gen = S.gen, b = await buffer(n); if (!b || gen !== S.gen || still()) return;
    const { src } = start(b, vol * (S.line ? 0.5 : 0.8), false); live.push(src); src.onended = () => { live = live.filter((q) => q !== src); };
  }
  async function wake(n, e) {
    e.waking = true; const b = await buffer(n); e.waking = false; if (!b) { e.vol = 0; return; }
    if (e.on || !e.vol || still()) return; e.cur = 0; e.on = start(b, 0, true);
  }
  const quiet = (e) => { if (e.on) end(e.on.src); e.on = null; e.cur = 0; };
  function silence() { live.forEach(end); live = []; Object.values(beds).forEach(quiet); }      // at once

  const amb = (v) => { for (const [n, x] of Object.entries(v)) if (has(n)) (beds[n] || (beds[n] = { cur: 0, on: null })).vol = x; };
  function stop() { live.forEach(end); live = []; for (const e of Object.values(beds)) e.vol = 0; }      // a scene ends: its beds fade
  B.onFrame.push((t, dt) => {
    const no = still(); if (no && live.length) { live.forEach(end); live = []; }
    for (const [n, e] of Object.entries(beds)) {
      if (!e.on) { if (!no && e.vol && !e.waking) wake(n, e); continue; }
      const want = no ? 0 : e.vol * (S.line ? 0.5 : 1); e.cur += (want - e.cur) * Math.min(1, Math.max(dt, 0.016) * (no ? 12 : 2)); e.on.g.gain.value = e.cur;
      if (!want && e.cur < 0.004) quiet(e);
    }
    // the phone took the sound away for a moment (a call): ask for it again, at most once a second
    if (!no && t - asked > 1 && Object.values(beds).some((e) => e.on)) { asked = t; audioContext(); }
    if (t < asked) asked = t;
  });
  // frames stand still in a hidden tab, so there the sounds end at once
  document.addEventListener('visibilitychange', () => { if (document.hidden) silence(); });
  addEventListener('pagehide', silence);
  // the chapter's opening film starts beside the lesson: nothing sounds here until the learner is back
  addEventListener('message', (e) => { if (e.origin === location.origin && e.data && e.data.type === 'werkstatt-pause') { hushed = true; silence(); } });
  document.addEventListener('click', () => { hushed = false; }, true);
  return { sfx(v) { const [n, x] = String(v).split(':'); if (has(n)) once(n, x ? +x : 1); else if (play[n]) play[n](); }, amb, stop, preload };
}
