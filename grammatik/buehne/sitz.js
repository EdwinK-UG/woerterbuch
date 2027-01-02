/* Seats that fit whoever sits on them (Jan 2027). A seated figure rests behind and above the point a film places it at, and
   every figure sits at its own height; a chair stands exactly where the film puts it. So while somebody sits on a seat, the seat
   is drawn under them: moved to where they rest, as high as they sit, its back behind their back. It keeps that place when they
   stand up. A film that lifts a sitter itself (y) has arranged the seat by hand and is left alone.
   REST: how far behind its place a figure rests, and how high (metres). SEATS, by film (base; '' = the shared things): seat height,
   half width, and whether the thing is seen from the side, its back on the left ('side') or from the front; 'long': for several. */
export const REST = { adler: [0.22, 0.45], berger: [0.26, 0.49], anton: [0.26, 0.48], opa: [0.19, 0.34], huber: [0.22, 0.38], lena: [0.24, 0.44], liv: [0.16, 0.2], max: [0.17, 0.23], mia: [0.16, 0.2], finn: [0.17, 0.23] };
export const SEATS = {
  '': { klappstuhl: [0.48, 0.18, 'side'] }, k439b: { kiste: [0.45, 0.28] },
  k410: { chair: [0.48, 0.24, 'side'] }, k137b: { chair: [0.47, 0.27] }, k144b: { seat: [0.48, 0.2] }, k160b: { seat: [0.395, 0.77, 'long'] },
  k408: { seat: [0.48, 0.3], bench: [0.45, 0.75, 'long'] }, k401: { bench: [0.45, 0.75, 'long'] }, k147b: { bench: [0.43, 0.69, 'long'] },
  k162b: { bench: [0.475, 0.56, 'long'] }, k169b: { bench: [0.41, 0.77, 'long'] }, k412: { stool: [0.5, 0.23] }, k407: { festbench: [0.445, 0.47, 'long'] },
  k415: { eimer: [0.42, 0.15], sitzbank: [0.46, 0.87, 'long'] }, k176: { stuhl176: [0.565, 0.26, 'side'], sitzbank: [0.43, 0.75, 'long'] },
  k98b: { theaterSeat: [0.5, 0.29], theaterThrone: [0.5, 0.42] }, k100b: { officeSeat: [0.575, 0.35, 'side'] }, k105b: { marketChair: [0.575, 0.35, 'side'] },
  k110b: { courierChair: [0.575, 0.35, 'side'] },
};
// a chair for somebody whom a film lets sit where nothing stands
export const EXTRA = { k89: { lena: 'klappstuhl' } };
// things a film left hanging in the air: where they stand
export const PLACED = { k439b: { thermos: { y: 0, x: 1.72 } } };
// the films on the shared stage alone put somebody at the newsroom's desk, where the chair is: they sit down on it (as in C1 chapter 1)
export const atDesk = (room, roomy, p, who) => (room === 'redaktion' && !roomy && p.x === -1.49 ? { x: -1.4, d: 0.02, y: who === 'huber' ? 0.1 : 0 } : null);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* One frame: gives every seat that is sat on its fit { x, flip, sy } (p.fit; requisiten.js draws with it) and a sitter on a shared,
   higher bench a small lift (a.lift). props: the film's props; dt in seconds; now: no easing (a cut). */
export function fitSeats({ base, actors, props, set, dt, now }) {
  const own = SEATS[base] || {}, kind = (p) => (p.thing ? own[p.thing] || SEATS[''][p.thing] : null), sat = new Map();
  for (const a of actors) {
    a.lift = 0; const R = REST[a.key];
    if (!R || !a.sit || !a.show || a.y || a.tx != null) continue;
    const hip = a.x + (a.left ? R[0] : -R[0]); let best = null, far = 9;
    for (const p of props) {
      const S = kind(p); if (!S || !p.show || p.on || p.y > 0.1 || Math.abs(p.d - a.d) > 0.6) continue;
      const off = Math.min(Math.abs(p.x - hip), Math.abs(p.x - a.x)), reach = S[2] === 'long' ? S[1] * p.s : 0.34;
      if (off <= reach && off < far) { best = p; far = off; }
    }
    if (best) { if (!sat.has(best)) sat.set(best, []); sat.get(best).push({ a, hip, rest: R[1] }); }
  }
  for (const [p, who] of sat) {
    const [high, , look] = kind(p), Z = set.V.cam.z, F = set.foot(p.x, p.d);
    const need = who.map((w) => { const f = set.foot(w.a.x, w.a.d); return (F.y - f.y + w.rest * f.k * Z) / (F.k * Z); });      // the seat's height on the picture, at the seat's own depth
    const top = Math.max(...need), sy = clamp(top / (high * p.s), 0.62, 1.2);
    const to = { x: look === 'long' ? p.x : who[0].hip, sy, flip: look === 'side' ? who[0].a.left : p.flip };
    who.forEach((w, i) => { w.a.lift = clamp(high * p.s * sy - need[i], 0, 0.14); });
    if (!p.fit || now) p.fit = to;
    else { const k = Math.min(1, dt * 7); p.fit = { x: p.fit.x + (to.x - p.fit.x) * k, sy: p.fit.sy + (sy - p.fit.sy) * k, flip: to.flip }; }
    p.fit.px = p.x; p.taken = true;
  }
  for (const p of props) { if (!sat.has(p)) p.taken = false; if (p.fit && p.fit.px !== p.x) p.fit = null; }                    // moved by the film: its own place again
}
