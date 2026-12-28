/* Die Hände (since k176): a figure's hands go to a place in the picture and stay there: a pen on a card, a handlebar, a card
   held in both hands. The step  hands: { who: { r, l, look, lean } | null }  leads the near hand (r), the far hand (l) and the
   head; null lets them go. A hand is null or
     { x, y, d, on, own, a, write, dur }
   x, y in metres (y up): in the picture, or from the prop `on` (it moves along with it), or from the person's own place (`own`:
   x forwards). a: the way the hand points (degrees, 0 forwards, 90 down; left out: as the forearm). write: the hand writes there.
   look, lean: degrees the head and the upper body bend forwards.
   It needs a figure file whose bones have names (tools/liv3d/rive2d/posable.py). Any other figure just keeps its own arms.

   The figure's own animation goes on (breathing, blinking, talking). Just before each picture of it is drawn, both arms are turned
   (two bones: shoulder to elbow, elbow to wrist) so that the hand is where it should be, and set back afterwards. */
const RAD = Math.PI / 180,
  armEase = (k) => k * k * (3 - 2 * k),
  GRIP = 0.075; // metres from the wrist to what the closed hand holds
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export function createHaende(B, props) {
  const { S, A, set } = B,
    H = new Map(); // who → { r, l: { goal, k, x, y }, look, lean }
  const state = (key) => {
    let h = H.get(key);
    if (!h)
      H.set(key, (h = { r: { k: 0 }, l: { k: 0 }, look: 0, lean: 0, wantLook: 0, wantLean: 0, at: {} }));
    return h;
  };

  function hands(v) {
    for (const [key, o] of Object.entries(v)) {
      const h = state(key);
      arm(A[key]);
      if (o === null) {
        h.r.goal = h.l.goal = null;
        h.wantLook = h.wantLean = 0;
        continue;
      }
      for (const s of ['r', 'l'])
        if (s in o) {
          const q = h[s];
          if (o[s] && !q.goal && q.k < 0.02) q.x = null;
          q.goal = o[s] || null;
          q.since = S.t;
          if (B.fresh()) q.k = o[s] ? 0.999 : 0;
        }
      if ('look' in o) h.wantLook = o.look || 0;
      if ('lean' in o) h.wantLean = o.lean || 0;
      if (B.fresh()) {
        h.look = h.wantLook;
        h.lean = h.wantLean;
      } // right after a cut the hands are there already
    }
  }
  // the figure's place and scale in the picture
  const foot = (a) => set.foot(a.x, a.d),
    Z = () => set.V.cam.z;
  // a place in the picture → from the person's feet, in the figure's own metres (forwards, up)
  function fromFeet(a, x, y, d) {
    const f = foot(a),
      p = set.foot(x, d),
      z = Z() * f.k;
    return [
      ((p.x - f.x) / z) * (a.left ? -1 : 1),
      (f.y - p.y + y * Z() * p.k) / z - (a.y || 0) - (a.bob || 0),
    ];
  }
  function goalOf(a, g) {
    if (g.on) {
      const p = props.at(g.on);
      if (!p) return null;
      return fromFeet(a, p.x + (p.flip ? -1 : 1) * (g.x || 0), p.y + (g.y || 0), g.d ?? p.d);
    }
    if (g.own) return [g.x, g.y];
    return fromFeet(a, g.x, g.y, g.d ?? a.d);
  }
  // writing: small strokes, the hand moving on along the line and back to its beginning
  function strokes(t) {
    const line = 1.9,
      u = (t % line) / line,
      on = u < 0.86,
      w = on ? u / 0.86 : 1 - (u - 0.86) / 0.14;
    return [
      0.075 * (w - 0.5) + (on ? 0.007 * Math.sin(t * 23) : 0),
      on ? 0.008 * Math.abs(Math.sin(t * 17)) : 0.02 * Math.sin((Math.PI * (u - 0.86)) / 0.14),
    ];
  }

  B.onFrame.push((t, dt) => {
    for (const [key, h] of H) {
      const a = A[key];
      if (!a) continue;
      const e = Math.min(1, dt * 7);
      h.look += (h.wantLook - h.look) * e;
      h.lean += (h.wantLean - h.lean) * e;
      for (const s of ['r', 'l']) {
        const q = h[s],
          g = q.goal;
        q.k = Math.max(0, Math.min(1, q.k + ((g ? 1 : -1) * dt) / ((g && g.dur) || 0.35)));
        const p = g && goalOf(a, g);
        if (!p) continue;
        if (q.x == null) [q.x, q.y] = p;
        else {
          const f = Math.min(1, dt * 14),
            far = Math.hypot(p[0] - q.x, p[1] - q.y);
          q.x += (p[0] - q.x) * (far < 0.02 ? 1 : f);
          q.y += (p[1] - q.y) * (far < 0.02 ? 1 : f);
        }
        q.a = g.a;
        q.w = g.write ? strokes(t - q.since) : [0, 0];
      }
    }
  });
  B.resetHooks.push(() => H.clear());

  /* ---------- the bones ---------- */
  const NAMES = [
    'torso',
    'head',
    'uarmR',
    'larmR',
    'handR',
    'larmR_s',
    'uarmR_s',
    'uarmL',
    'larmL',
    'handL',
    'larmL_s',
    'uarmL_s',
  ];
  function arm(a) {
    if (!a || a.bones || !a.r || !a.r.artboard) return;
    const ab = a.r.artboard,
      b = {};
    for (const n of NAMES) {
      try {
        b[n] = ab.bone(n);
      } catch (e) {
        /* no such name */
      }
      if (!b[n]) {
        a.bones = null;
        return;
      }
    }
    a.bones = b;
    a.rest = Object.fromEntries(['uarmR', 'larmR', 'uarmL', 'larmL'].map((n) => [n, b[n].length]));
    const draw = ab.draw.bind(ab);
    ab.draw = (renderer) => {
      const back = pose(a, ab);
      draw(renderer);
      if (back.length) {
        for (const [o, k, v] of back) o[k] = v;
        ab.advance(0);
      }
    };
  }
  const M = (o) => {
    const m = o.worldTransform(),
      q = { a: m.xx, b: m.xy, c: m.yx, d: m.yy, x: m.tx, y: m.ty };
    if (m.delete) m.delete();
    return q;
  };
  const inv = (m, x, y) => {
    const D = m.a * m.d - m.b * m.c,
      u = x - m.x,
      v = y - m.y;
    return [(m.d * u - m.c * v) / D, (-m.b * u + m.a * v) / D];
  };
  function pose(a, ab) {
    const h = H.get(a.key),
      b = a.bones,
      back = [];
    if (!h) return back;
    const set1 = (o, k, v) => {
        back.push([o, k, o[k]]);
        o[k] = v;
      },
      px = 2048 / a.C.m,
      any = h.r.k > 0 || h.l.k > 0;
    if (Math.abs(h.lean) > 0.1) set1(b.torso, 'rotation', b.torso.rotation + h.lean * RAD);
    if (Math.abs(h.look) > 0.1) set1(b.head, 'rotation', b.head.rotation + h.look * RAD);
    if (Math.abs(h.lean) > 0.1) ab.advance(0);
    const T = M(b.torso),
      mirror = T.a * T.d - T.b * T.c < 0 ? -1 : 1,
      world = Math.atan2(T.b, T.a * mirror); // the upper body's own angle, as if facing right
    for (const [s, q] of [
      ['R', h.r],
      ['L', h.l],
    ]) {
      if (q.k <= 0 || q.x == null) continue;
      const U = b['uarm' + s],
        L = b['larm' + s],
        F = b['hand' + s],
        k = armEase(q.k),
        from = M(U),
        O = inv(T, from.x, from.y);
      const gx = 768 + mirror * (q.x + q.w[0]) * px,
        gy = a.C.g - (q.y + q.w[1]) * px,
        G = inv(T, gx, gy),
        l1 = a.rest['uarm' + s],
        l2 = a.rest['larm' + s];
      let dir = q.a == null ? Math.atan2(G[1] - O[1], G[0] - O[0]) : q.a * RAD - world,
        r1,
        r2,
        st = 1;
      for (let i = 0; i < 3; i++) {
        const wx = G[0] - Math.cos(dir) * GRIP * px,
          wy = G[1] - Math.sin(dir) * GRIP * px,
          dx = wx - O[0],
          dy = wy - O[1],
          D = Math.max(40, Math.hypot(dx, dy)),
          most = (l1 + l2) * 0.995;
        st = Math.min(1.18, Math.max(1, D / most));
        const p = l1 * st,
          r = l2 * st,
          d = Math.min(D, (p + r) * 0.999),
          c1 = Math.acos(Math.max(-1, Math.min(1, (p * p + d * d - r * r) / (2 * p * d))));
        const base = Math.atan2(dy, dx);
        r1 = base + c1;
        const ex = Math.cos(r1) * p,
          ey = Math.sin(r1) * p;
        r2 = Math.atan2((dy * d) / D - ey, (dx * d) / D - ex); // the elbow hangs down
        if (q.a == null) dir = r2;
      }
      set1(U, 'rotation', turn(U.rotation, r1, k));
      set1(L, 'rotation', turn(L.rotation, r2 - r1, k));
      set1(F, 'rotation', turn(F.rotation, dir - r2, k));
      set1(U, 'length', U.length + (l1 * st - U.length) * k);
      set1(L, 'length', L.length + (l2 * st - L.length) * k);
      for (const n of ['uarm', 'larm']) {
        const o = b[`${n}${s}_s`];
        set1(o, 'scaleX', o.scaleX + (st - o.scaleX) * k);
      }
    }
    if (back.length) ab.advance(0);
    if (h.watch || any)
      for (const s of ['R', 'L']) {
        const m = M(b['hand' + s]),
          D = Math.atan2(m.b, m.a * mirror),
          g = GRIP * px;
        h.at[s] = [
          (mirror * (m.x + Math.cos(D) * g * mirror - 768)) / px,
          (a.C.g - m.y - Math.sin(D) * g) / px,
          D,
        ];
      }
    return back;
  }
  // where a person's hand is now: in the picture (metres), and the way it points
  function handAt(key, s) {
    const a = A[key],
      h = state(key);
    arm(a);
    h.watch = true;
    const q = h.at[s === 'l' ? 'L' : 'R'];
    if (!a || !q) return null;
    return { x: a.x + (a.left ? -1 : 1) * q[0], y: q[1] + (a.y || 0) + (a.bob || 0), d: a.d, a: q[2] };
  }
  B.handAt = handAt;
  return { hands };
}
