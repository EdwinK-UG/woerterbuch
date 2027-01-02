/* A firm grip (Jan 2027). A film puts a thing beside a person ({ thing, on }); here the hand goes to it: each thing has a place
   where it is held. Films that lead the hands themselves (step hands, or a prop with `grip`) are left alone.
   GRIPS: r, l: where the near and the far hand hold it, in metres from the thing's origin (x forwards, y up), and the way the hand
   points (degrees, 0 forwards, 90 down); over: the fingers close over the thing; carry: where somebody who stands or walks holds
   it, from their own place ([x, y]: a bag hangs from a straight arm; low: also a thing on the floor); lap: where it lies
   forwards when somebody sits with it on the lap; down: the hand's way when the thing hangs upside down. */
export const GRIPS = {
  aktentasche: { r: [0, 0.44, 88], over: 1, carry: [0.04, 0.36] },
  geigenkoffer: { r: [-0.04, 0.115, 80], over: 1 },
  handy: { r: [-0.02, -0.05, -62] },
  tasse: { r: [-0.055, -0.01, -8], over: 1 },
  kuchen: { r: [-0.1, -0.1, 0], l: [0.1, -0.1, 0] },
  kuchenkarton: { r: [-0.1, -0.08, 0], l: [0.1, -0.08, 0] },
  geschenk: { r: [-0.09, -0.15, 0], l: [0.09, -0.15, 0] },
  pflanze: { r: [-0.1, 0.1, 0], l: [0.1, 0.1, 0], over: 1 },
  salad: { r: [-0.1, 0.05, 0], l: [0.1, 0.05, 0], carry: [0.3, 0.84] },
  amtsbrief: { r: [-0.13, -0.1, -20], over: 1 },
  anleitung: { r: [-0.13, -0.12, -20], l: [0.13, -0.12, -20], over: 1 },
  meldungen: { r: [-0.09, -0.02, 0] },
  rotstift: { r: [-0.035, -0.025, -30], over: 1 },
  brief: { r: [-0.08, -0.03, -10], over: 1 },
  zeitung: { r: [-0.17, -0.08, -15], over: 1 },
  laptop: { r: [-0.12, 0, 0], l: [0.1, 0, 0], lap: 0.1 },
  schirm: { r: [0, 0.1, -5], over: 1, down: 80 },
  schirmkaputt: { r: [0, 0.12, -5], over: 1 },
  blumen: { r: [0, -0.02, -15], over: 1 },
  flicken: { r: [-0.03, 0, -10], over: 1 },
  fahrrad: { r: [-0.27, 0.9, 20], over: 1, carry: [0.62, 0], low: 1 },
  drill: { r: [-0.05, 0.13, 15], over: 1, carry: [0.27, 0.74] },
  notebook: { r: [-0.08, 0.12, -10], over: 1, carry: [0.24, 0.84] },
  cardfan: { r: [0, 0.07, -45], over: 1 },
  flashlight: { r: [0.1, 0.11, 30], over: 1, carry: [0.3, 1.0], down: 30 },
  newspaper: { r: [-0.13, 0.12, -10], over: 1 },
};
// the thing's place from its holder, and whether this module holds it at all
export function held(p, a) {
  const G = p.thing && !p.grip && p.on && a && GRIPS[p.thing]; if (!G || !a.bones) return null;
  const carry = G.carry && !a.sit && (G.low || p.y > 0.3) && !(p.mv && !p.mv.done);
  return { G, x: carry ? G.carry[0] : a.sit && G.lap != null && p.y < 0.7 ? G.lap : p.x, y: carry ? G.carry[1] : p.y };
}
// the hands that hold something now: who → { r, l } as goals of haende.js, from the person's own place
export function gripGoals(props, A) {
  const out = new Map();
  for (const p of props) {
    const a = p.on && A[p.on]; if (!a || !p.show || !a.show) continue;
    const h = held(p, a); if (!h) continue; const o = out.get(p.on) || {}, k = p.s || 1, m = p.flip ? -1 : 1;
    const turned = (p.rot || 0) * m * (a.left ? -1 : 1), co = Math.cos(turned), si = Math.sin(turned); p.hands = '';
    for (const s of ['r', 'l']) {
      const g = h.G[s]; if (!g) continue;
      const use = !o[s] ? s : s === 'r' && !h.G.l && !o.l ? 'l' : null; if (!use) continue;      // the near hand is full: the other one
      const gx = g[0] * co + g[1] * si, gy = g[1] * co - g[0] * si;                                // (rot turns clockwise on the screen)
      o[use] = { own: 1, auto: 1, x: h.x + m * gx * k, y: h.y + gy * k, a: Math.abs(p.rot || 0) > 2 && h.G.down != null ? h.G.down : g[2], dur: 0.25 }; p.hands += use;
    }
    out.set(p.on, o);
  }
  return out;
}
