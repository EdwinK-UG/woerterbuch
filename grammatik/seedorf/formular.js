// The form from the counter: it fills in by hand, and can be signed with a finger.
// where a field's writing starts: x, middle of the line, widest it may be, size of the writing (picture is 940 x 1240)
const EINS = Object.fromEntries(['vorname', 'familienname', 'strasse', 'hausnummer', 'wohnort'].map((k, i) => [k, [72, (40 + i * 38 + 12) * 4 + 40, 780, 66]]));
const ZWEI = Object.fromEntries([['vorname', 'familienname'], ['geburtsjahr', 'geburtsort'], ['geschlecht', 'familienstand'], ['wohnort', 'beruf']].flatMap((r, i) => r.map((k, j) => [k, [(12 + j * 108) * 4 + 16, (42 + i * 48 + 23) * 4, 385, 58]])));
export const FELDER = ZWEI;
export function formular(cv, srcs, on) {
  const g = cv.getContext('2d'), ims = srcs.map((u) => { const i = new Image(); i.onload = () => draw(); i.src = u; return i; }); let art = 0, hot = null, W = 300, H = 396, k = 1, dpr = 1, values = {}, part = 0, strokes = [], cur = null, sign = null, marked = 0, run = 0, finished = false, timer = 0; document.fonts?.load('600 66px Caveat', 'Lena').then(draw).catch(() => {});
  function draw() { const im = ims[art], FELD = art ? ZWEI : EINS;
    g.setTransform(dpr * k, 0, 0, dpr * k, 0, 0); g.clearRect(0, 0, 940, 1240); if (im.complete && im.naturalWidth) g.drawImage(im, 0, 0, 940, 1240); else { g.fillStyle = '#fbf7ea'; g.fillRect(0, 0, 940, 1240); }
    if (sign && !finished) { g.fillStyle = 'rgba(232,178,58,.26)'; g.fillRect(40, 1024, 860, 134); }
    if (marked) { g.strokeStyle = 'rgba(179,50,43,.9)'; g.lineWidth = 9; g.beginPath(); g.ellipse(470, 1092, 420, 98, -.03, -2.4, -2.4 + 6.5 * marked); g.stroke(); }
    g.fillStyle = '#20386e'; g.textBaseline = 'middle'; const keys = Object.keys(FELD).filter((q) => values[q]); const all = keys.reduce((s, q) => s + values[q].length, 0); let left = part * all;
    if (hot && FELD[hot]) { const [x, y, w] = FELD[hot]; g.save(); g.fillStyle = 'rgba(232,178,58,.30)'; g.fillRect(x - 12, y - 42, art ? 404 : 836, 84); g.restore(); g.fillStyle = '#20386e'; }
    for (const q of keys) { const s = values[q], n = Math.min(s.length, left); left -= n; if (n <= 0) break; const [X, Y, mw, fs] = FELD[q]; g.font = `600 ${fs}px Caveat, "Segoe Print", cursive`; const full = g.measureText(s).width, sq = Math.min(1, mw / full), whole = Math.floor(n); g.save(); g.translate(X, Y); g.scale(sq, 1); g.fillText(s.slice(0, whole), 0, 0); if (n > whole) { const x = g.measureText(s.slice(0, whole)).width; g.beginPath(); g.rect(x - 4, -52, (n - whole) * g.measureText(s[whole]).width + 4, 104); g.clip(); g.fillText(s[whole], x, 0); } g.restore(); }
    g.strokeStyle = '#20386e'; g.lineCap = g.lineJoin = 'round'; for (const s of strokes) { for (let i = 1; i < s.length; i++) { const a = s[i - 1], b = s[i], v = Math.hypot(b[0] - a[0], b[1] - a[1]); g.lineWidth = Math.max(4, 10 - v * .12); g.beginPath(); const p = i > 1 ? [(s[i - 2][0] + a[0]) / 2, (s[i - 2][1] + a[1]) / 2] : a; g.moveTo(...p); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.stroke(); } if (s.length === 1) { g.beginPath(); g.arc(s[0][0], s[0][1], 4, 0, 7); g.fill(); } }
  }
  const at = (e) => { const r = cv.getBoundingClientRect(), a = 1.1 * Math.PI / 180, cx = r.left + r.width / 2, cy = r.top + r.height / 2, x = e.clientX - cx, y = e.clientY - cy; return [(x * Math.cos(a) - y * Math.sin(a) + W / 2) / k, (x * Math.sin(a) + y * Math.cos(a) + H / 2) / k]; };
  cv.addEventListener('pointerdown', (e) => { if (!sign || finished) return; const p = at(e); if (p[1] < 960) return; clearTimeout(timer); cur = [p]; strokes.push(cur); try { cv.setPointerCapture(e.pointerId); } catch {} on.stift(); draw(); });
  cv.addEventListener('pointermove', (e) => { if (!cur) return; const p = at(e), q = cur[cur.length - 1]; if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 5) { cur.push(p); if (cur.length % 26 === 0) on.stift(); draw(); } });
  const end = () => { if (!cur) return; cur = null; const len = strokes.reduce((s, a) => s + a.reduce((q, p, i) => q + (i ? Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0), 0), 0); if (len > 260) timer = setTimeout(() => { finished = true; const f = sign; sign = null; draw(); f && f(); }, 1000); };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  return {
    /** which printed form: 0 = name and address, 1 = the long one */
    art(i) { art = i; strokes = []; finished = false; hot = null; draw(); }, hot(k) { hot = k; draw(); },
    /** one more field is written, the others stay */
    add(k, v) { const all = { ...values, [k]: v }, keys = Object.keys(art ? ZWEI : EINS).filter((q) => all[q]); const my = ++run; values = {}; const old = keys.filter((q) => q !== k); for (const q of old) values[q] = all[q]; part = 1; const t0 = performance.now(), dur = Math.max(420, v.length * 80); let beat = -1; return new Promise((ok) => { const f = () => { if (my !== run) return ok(); const u = Math.min(1, (performance.now() - t0) / dur); values = {}; for (const q of old) values[q] = all[q]; const m = Math.max(1, Math.ceil(u * v.length)); values[k] = v.slice(0, m); part = 1; const b = Math.floor(u * v.length / 5); if (b !== beat) { beat = b; on.stift(); } draw(); u < 1 ? requestAnimationFrame(f) : ok(); }; f(); }); },
    size(w, h) { k = Math.min(w / 940, Math.max(220, h) / 1240); W = 940 * k; H = 1240 * k; dpr = Math.min(3, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px'; draw(); },
    /** write = letters appear one after the other, as if by hand */
    show(v, p, write) { const my = ++run; values = v; part = p; marked = 0; sign = null; draw(); if (!write) return Promise.resolve(); const n = Object.values(v).join('').length, dur = n * 95, t0 = performance.now(); let beat = -1; return new Promise((ok) => { const f = () => { if (my !== run) return ok(); part = Math.min(1, (performance.now() - t0) / dur); const b = Math.floor(part * n / 6); if (b !== beat && part < 1) { beat = b; on.stift(); } draw(); part < 1 ? requestAnimationFrame(f) : ok(); }; f(); }); },
    sign(done) { strokes = []; finished = false; sign = done; draw(); },
    mark() { const my = run, t0 = performance.now(), f = () => { if (my !== run) return; marked = Math.min(1, (performance.now() - t0) / 700); draw(); if (marked < 1) requestAnimationFrame(f); }; f(); },
    signed: () => finished,
    /** a sample signature when the learner has not signed yet */
    auto(s) { const my = run; let i = 0; const f = () => { if (my !== run) return; draw(); i = Math.min(1, i + .025); g.save(); g.beginPath(); g.rect(60, 960, 40 + 640 * i, 240); g.clip(); g.font = '600 104px Caveat, cursive'; g.fillStyle = '#20386e'; g.translate(96, 1086); g.rotate(-.05); g.fillText(s, 0, 0); g.restore(); if (i < 1 || marked < 1) requestAnimationFrame(f); }; on.stift(); f(); },
  };
}
