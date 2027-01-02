/* A film's own sounds (since the C1 film k415): short recordings that a step names (sfx: 'pfeife', or 'pfeife:0.5' for
   half as loud) and sound beds that go on under the scene (amb: { voegel: 0.5, regen: 0 }), softer while somebody speaks.
   The scene file's `sounds` names them, { name: file }; the files lie with the film's own art (assets/film/<base>/).

   Since k417 a scene file may bring its own mix, measured on its recordings (mix: { talk, sharp, gaps }): under a voice no
   sound is louder than talk[name]; a sharp or repeating one (tools, bells, ticking) sounds only where the voice pauses
   (gaps: { line id: [[from, to] seconds] }) and is left out when no pause is near. Between the lines the place opens up again.

   They never get in the way of the voices (ton.js). Nothing here touches the phone's sound before the learner has
   started the film with a tap (in that tap the voices come first, then sfx.js). While the film stands still, for
   whatever reason (pause, mute, the box "Turn the sound on", its end, another tab, the opening film), nothing plays at
   all: the beds fade out within a moment and are stopped, not only turned down, and start again when the film goes on. */
import { audioContext, sfx, play } from './sfx.js?v=1122172494';
const ROOT = new URL('../../assets/film/', import.meta.url);

export function createKlang(B, base, { load = (file) => fetch(new URL(base + '/' + file, ROOT)).then((r) => { if (!r.ok) throw Error(file + ' ' + r.status); return r.arrayBuffer(); }) } = {}) {
  const S = B.S, bufs = {}, beds = {}; let raw = null, live = [], ringing = [], ducked = false, hushed = false, asked = 0;
  const files = () => (S.lines && S.lines.sounds) || {}, has = (n) => n in files();
  const mix = () => (S.lines && S.lines.mix) || null, NEAR = 0.7;      // a sharp sound waits this long for a pause, no longer
  const under = (n, vol) => { const M = mix(); return Math.min(vol * 0.5, (M.talk || {})[n] ?? 0.05); };
  // is the voice pausing now (and for how long)? seconds until the next pause, 0 = now, null = none near
  function pause() {
    const L = S.line, id = S.speaking; if (!id) return 0; const au = L && L.id === id ? L.au : null; if (!au || !(au.duration > 0)) return null;
    const t = au.currentTime; for (const [a, b] of [...((mix().gaps || {})[id] || []), [au.duration, 1e9]]) { if (t >= a && t < b - 0.12) return 0; if (a > t) return a - t; } return 0;
  }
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
    const M = mix(), sharp = M && (M.sharp || []).includes(n);
    if (sharp && S.speaking) {      // not on top of a word: in the next pause, or not at all
      const t0 = S.t; for (let w = pause(); w !== 0; w = pause()) { if (w === null || w > NEAR || S.t - t0 > NEAR) return; await B.until(() => pause() === 0 || S.t - t0 > NEAR).catch(() => {}); if (gen !== S.gen || still()) return; }
    }
    const e = start(b, M ? (S.speaking ? under(n, vol) * (sharp ? 1.6 : 1) : vol * 0.7) : vol * (S.line ? 0.5 : 0.8), false), src = e.src; live.push(src);
    if (M) ringing.push({ ...e, n, vol }); src.onended = () => { live = live.filter((q) => q !== src); ringing = ringing.filter((q) => q.src !== src); };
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
    const M = mix(), talk = M && Boolean(S.speaking), low = M && (talk || t - (S.spoke ?? -9) < 0.5), fast = Math.min(1, Math.max(dt, 0.016) * 14);
    if (M && sfx.duck && talk !== ducked) { ducked = talk; sfx.duck(talk ? 0.22 : 0.8); }
    if (talk) for (const q of ringing) { const top = under(q.n, q.vol) * ((M.sharp || []).includes(q.n) && pause() === 0 ? 1.6 : 1); if (q.g.gain.value > top) q.g.gain.value += (top - q.g.gain.value) * fast; }      // what still rings when the voice begins
    const no = still(); if (no && live.length) { live.forEach(end); live = []; }
    for (const [n, e] of Object.entries(beds)) {
      if (!e.on) { if (!no && e.vol && !e.waking) wake(n, e); continue; }
      const want = no ? 0 : M ? (low ? under(n, e.vol) : e.vol * 0.85) : e.vol * (S.line ? 0.5 : 1); e.cur += (want - e.cur) * Math.min(1, Math.max(dt, 0.016) * (no ? 12 : M ? (want < e.cur ? 14 : 2.2) : 2)); e.on.g.gain.value = e.cur;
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
