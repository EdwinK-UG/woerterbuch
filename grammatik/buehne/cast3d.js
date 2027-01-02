/* The 3D cast in a film (first used by C1 chapter 9): people drawn in 3D with the real thing in their hands, frame by
   frame, played by Rive. Every movement ("clip") is one small .riv file; `figur3d/clips.json` says for each clip how long it is,
   whether it goes round, where the picture lies against the spot the person stands on, how far the person moves, and when
   its line begins. A clip is held to the film's own clock (and, while someone speaks, to the recording), so pausing, jumping
   and the voices always stay together.

     trig: { anton: 'a01' }         starts a clip (a line of the same name starts its clip by itself)
     trig: { anton: 'ruhe:ai2' }    what the person does from now on when nothing else is asked of him
     trig: { anton: 'ruhe' }        back to that at once
   Only the clips of the scene on screen and of the next one are kept unpacked (phones have little room for pictures). */
import { loadEngine } from './figuren.js?v=3214535082';

let engine = null;
export const rive3d = () => (engine ||= (async () => { for (let n = 0; ; n++) { try { const lib = await loadEngine(n); return await lib.RuntimeLoader.awaitInstance(); } catch (e) { if (n > 5) throw e; await new Promise((r) => setTimeout(r, 800 * (n + 1))); } } })());

export function createCast3d({ dir, get = (f) => fetch(new URL(f, dir)).then((r) => { if (!r.ok) throw Error(f + ' ' + r.status); return r.arrayBuffer(); }) }) {
  const info = Promise.resolve(get('clips.json')).then((b) => (b.byteLength >= 0 ? JSON.parse(new TextDecoder().decode(b)) : b));
  const raw = new Map(), open = new Map(); let I = null; info.then((x) => { I = x; });
  const bytes = (n) => { if (!raw.has(n)) { const p = (async () => { for (let k = 0; ; k++) { try { return await get(n + '.riv'); } catch (e) { if (k > 4) throw e; await new Promise((r) => setTimeout(r, 700 * (k + 1))); } } })(); p.catch(() => raw.delete(n)); raw.set(n, p); } return raw.get(n); };
  // unpacks a clip: { ab, an } once ready
  function unpack(n) {
    if (open.has(n)) return open.get(n).ready;
    const c = { v: null, gone: false }; open.set(n, c);
    c.ready = (async () => { const [rt, b] = await Promise.all([rive3d(), bytes(n), info]); const file = await rt.load(new Uint8Array(b)); if (c.gone) { file.delete?.(); return null; } const ab = file.defaultArtboard(), an = new rt.LinearAnimationInstance(ab.animationByIndex(0), ab); return (c.v = { rt, file, ab, an, f: -1 }); })();
    c.ready.catch(() => open.delete(n)); return c.ready;
  }
  function drop(n) { const c = open.get(n); if (!c) return; open.delete(n); c.gone = true; if (c.v) { try { c.v.an.delete(); c.v.ab.delete(); c.v.file.delete?.(); } catch (e) { /* already gone */ } } }
  // the clips of a scene are ready; `later`: those of the next one follow in the background; the others are put away
  async function ready(names, later = []) {
    await info; names = names.filter((n) => I[n]); later = later.filter((n) => I[n]);
    const keep = new Set([...names, ...later]); for (const n of [...open.keys()]) if (!keep.has(n)) drop(n);
    await Promise.all(names.map(unpack)); (async () => { for (const n of later) await unpack(n); })().catch(() => {});
  }
  const all = async () => { await info; for (const n of Object.keys(I)) await bytes(n); };          // everything is fetched quietly, one after the other

  function make(home) {
    return (a, S) => {
      const flags = new Map(), out = document.createElement('canvas'), old = document.createElement('canvas'); let R = null, Rc = null;
      let cur = null, idle = home, last = S.t, fade = null, shown = '', acc = 0;
      const start = (n, at = 0) => { if (!I || !I[n]) return false; if (cur && cur.n !== n && cur.drawn) snap(); cur = { n, t: at, x0: a.x - (at ? sx(I[n], at) : 0), line: null, drawn: false }; return true; };
      const sx = (c, t) => { const s = c.go; if (!s) return 0; const f = Math.max(0, Math.min(s.length - 1, t * c.fps)), i = Math.floor(f); return s[i] + ((s[i + 1] ?? s[i]) - s[i]) * (f - i); };
      const box = () => (cur ? I[cur.n] : null);
      function snap() { const c = box(), v = a.cv; if (!c || !v.width) return; old.width = v.width; old.height = v.height; old.getContext('2d').drawImage(v, 0, 0); fade = { t: 0, ox: c.ox, oy: c.oy, w: c.w, h: c.h, ppm: c.ppm }; }
      function frame() {
        const dt = Math.max(0, S.t - last); last = S.t; if (!I) return; if (!cur) start(idle);
        const say = flags.get('talking')?.value && S.line && S.line.who.split('+').includes(a.key) ? S.line : null;
        if (say && I[say.id] && cur.line !== say) { start(say.id, I[say.id].at || 0); cur.line = say; }
        let c = box(); if (!c) return;
        if (cur.line && say === cur.line) cur.t = (c.at || 0) + (say.au ? say.au.currentTime : Math.min(S.t - say.t0, say.dur)); else cur.t += dt;
        if (c.loop) { if (cur.t >= c.dur) { const k = Math.floor(cur.t / c.dur); cur.t -= k * c.dur; cur.x0 += k * (c.step || 0); } } else if (cur.t >= c.dur) { const x = cur.x0 + sx(c, c.dur); a.x = x; start(I[c.then] ? c.then : idle); c = box(); }
        if (c.go) a.x = cur.x0 + sx(c, cur.t); else cur.x0 = a.x;
        const v = open.get(cur.n)?.v; if (!v) { unpack(cur.n); return; }
        if (fade) { fade.t += dt; if (fade.t > .14 || S.paused) fade = fade.t > .14 ? null : fade; }
        const k = c.keys; let f = 0; const q = cur.t * c.fps + 1e-3; for (let i = 0; i < k.length && k[i] <= q; i++) f = i; const sig = cur.n + f + (fade ? '~' + fade.t.toFixed(3) : ''); if (sig === shown) return; shown = sig;
        if (out.width !== c.w || out.height !== c.h) { out.width = c.w; out.height = c.h; } if (Rc !== out) { R = v.rt.makeRenderer(out); Rc = out; }
        if (v.f !== f || cur.redraw !== v) { v.an.time = (k[f] + .01) / c.fps; v.an.apply(1); v.ab.advance(0); v.f = f; cur.redraw = v; }
        R.clear(); R.save(); R.align(v.rt.Fit.fill, v.rt.Alignment.topLeft, { minX: 0, minY: 0, maxX: c.w, maxY: c.h }, v.ab.bounds); v.ab.draw(R); R.restore(); v.rt.resolveAnimationFrame();
        const cv = a.cv, g = cv.getContext('2d'); if (cv.width !== c.w || cv.height !== c.h) { cv.width = c.w; cv.height = c.h; } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, c.w, c.h); g.drawImage(out, 0, 0);
        if (fade) { const s = c.ppm / fade.ppm; g.globalAlpha = 1 - fade.t / .14; g.drawImage(old, (fade.ox - c.ox) * s, (fade.oy - c.oy) * s, fade.w * s, fade.h * s); g.globalAlpha = 1; }      // a soft change from one movement to the next
        cur.drawn = true; a.shownClip = cur.n;
      }
      a.r = { play() {}, pause() {}, resizeDrawingSurfaceToCanvas() {} };
      a.vm = {
        boolean(n) { if (!flags.has(n)) flags.set(n, { value: false }); return flags.get(n); },
        trigger: (n) => ({ trigger() { if (n.startsWith('ruhe')) { const to = n.slice(5); if (to) idle = to; if (!to || !cur || box()?.loop) start(idle); } else start(n); } }),
        enum: () => ({ set value(v) { /* the faces are drawn with the movement */ } }),
      };
      a.drawSprite = frame; a.home = () => { idle = home; cur = null; fade = null; shown = ''; };
      // where the picture lies: f = the spot on the floor, z = pixels a metre
      a.layout = (f, z) => { const c = box(); if (!c) return { x: 0, y: 0, w: 1, h: 1 }; const s = z / c.ppm; return { x: f.x + c.ox * s, y: f.y + c.oy * s, w: c.w * s, h: c.h * s }; };
      a.body = (f, z) => { const c = box(), b = (c && c.body) || [-.25, .25, 1.75]; return { x: f.x + b[0] * z, y: f.y - b[2] * z, w: (b[1] - b[0]) * z, h: b[2] * z }; };
      return Promise.all([rive3d(), info]).then(() => unpack(home)).then(() => { a.clean = true; frame(); return a; });
    };
  }
  return { make, ready, all, info };
}
