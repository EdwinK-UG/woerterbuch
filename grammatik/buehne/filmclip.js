/* A short silent film inside a scene (since k176, step clip): it fills the picture for a moment, under the bubbles and
   boards, over people, props and the spotlight. The scene file's `clips` names the films, { name: 'clip/schreibt.mp4' };
   they lie with the film's own art (assets/film/<base>/).

     clip: { name: 'schreibt', x: 0.6, rate: 0.9 }     starts it from its beginning; x: which part of it a narrow screen
                                                        shows (0 its left edge, 1 its right one; [0.5, 0.4]: it glides); it stops on its last picture
     clip: false                                        the scene behind it is there again

   The scene's clock leads: the film waits when the scene is paused, follows its speed and ends when the scene ends. A phone
   that will not play it (a power-saving mode) gets its pictures one by one; until the film is there, and if it never comes,
   the scene behind it is what the learner sees. So that scene must make sense by itself.

   A film that shows words of the lesson doesn't lie with the art, which anybody can read, but with the chapter's private
   recordings, as the cue "<tag>|clip:<name>|-". It is then fetched whole and played from memory, like an opening film. */
const ROOT = new URL('../../assets/film/', import.meta.url);

export function createFilmclip(B, base, { url = (file) => new URL(base + '/' + file, ROOT).href } = {}) {
  const S = B.S, els = {}; let cur = null, old = null;      // old: the film before this one, shown until this one has its first picture
  function make(name) {
    if (els[name]) return els[name];
    const file = ((S.lines && S.lines.clips) || {})[name]; if (!file) return null;
    const v = document.createElement('video'); v.className = 'filmclip'; v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
    v.preload = 'auto'; v.disableRemotePlayback = true; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    const far = (S.lines.clipUrls || {})[name]; if (!far) v.src = url(file);
    else fetch(far).then((r) => (r.ok ? r.blob() : Promise.reject(Error('clip ' + r.status)))).then((b) => { v.src = URL.createObjectURL(new Blob([b], { type: 'video/mp4' })); v.load(); }).catch(() => { delete els[name]; v.remove(); });
    document.getElementById('stage').insertBefore(v, document.getElementById('corner')); return (els[name] = v);
  }
  // in the learner's first tap: the phone may load the films and show their first picture later without a wait
  function preload() { for (const n of Object.keys((S.lines && S.lines.clips) || {})) if (!els[n]) { const v = make(n); if (v && v.src) v.load(); } }
  document.addEventListener('click', preload, { capture: true });
  const rest = (v) => { v.classList.remove('on'); v.pause(); };
  function stop() { if (cur) rest(cur.v); if (old) rest(old); cur = old = null; }
  function clip(o) {
    const v = o && make(o.name), was = cur && cur.v; if (!v || !was || was === v || !was.classList.contains('on')) stop(); else { if (old) rest(old); was.pause(); old = was; }
    if (!v) return;
    if (v.readyState && v.currentTime) v.currentTime = 0;
    cur = { v, t0: S.t, rate: o.rate || 1, own: true, x: [].concat(o.x ?? 0.5) };
  }
  B.onFrame.push((t) => {
    if (!cur) return; const { v } = cur, still = S.paused || document.hidden;
    if (v.readyState < 2 || !v.duration) return;
    const end = v.duration - 0.04, want = Math.min(end, (t - cur.t0) * cur.rate), late = want - v.currentTime;
    const [a, z = a] = cur.x, k = want / end; v.style.objectPosition = `${((a + (z - a) * k) * 100).toFixed(2)}% 50%`;
    if (still || want >= end) { if (!v.paused) v.pause(); if (Math.abs(late) > 0.05 && !v.seeking) v.currentTime = want; }
    else {
      if (cur.own && v.paused) { v.playbackRate = cur.rate; const p = v.play(), c = cur; if (p) p.catch((e) => { if (e.name === 'NotAllowedError') c.own = false; }); }
      if (!v.seeking && Math.abs(late) > (cur.own ? 0.3 : 0.08)) v.currentTime = want;
    }
    if (!v.seeking && Math.abs(want - v.currentTime) < 0.5) { v.classList.add('on'); if (old) { rest(old); old = null; } }
  });
  return { clip, stop, preload };
}
