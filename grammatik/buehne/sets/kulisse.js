/* Kulisse: a place that exists only as baked images (assets/scene/sets/<name>.json), first used by the C1 films.
   It has no drawing code of its own: until its images have loaded it shows a plain floor and wall. Same interface as
   the other sets (size, setCam, foot, draw, V); the parts a manifest names in `state` are set by `set` steps. */
export function createKulisse(bg, fg) {
  const V = { W: 1, H: 1, dpr: 1, cam: { x: 0, z: 100 }, gy: 0, hz: 0, cacheKey: '', t: 0 };
  const m = (v) => v * V.cam.z;
  const Yd = (d) => (d >= 0 ? V.gy + m(d) * 0.55 : V.gy + (V.gy - V.hz) * Math.max(-1, d / 2.6));
  function size(W, H, dpr) { V.W = W; V.H = H; V.dpr = dpr; V.cacheKey = ''; for (const c of [bg, fg]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } }
  function setCam(x, z, ty = 0) { V.cam.x = x; V.cam.z = z; V.gy = V.H * 0.8 + ty * z; V.hz = V.gy - m(1.05); }
  const foot = (x, d = 0) => ({ x: V.W / 2 + (x - V.cam.x) * V.cam.z, y: Yd(d), k: d < 0 ? 1 + d * 0.06 : 1 });
  const toWorld = (sx) => V.cam.x + (sx - V.W / 2) / V.cam.z;
  function draw() {
    const c = bg.getContext('2d'), f = fg.getContext('2d'); c.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); f.setTransform(1, 0, 0, 1, 0, 0); f.clearRect(0, 0, fg.width, fg.height);
    c.fillStyle = '#efe4cf'; c.fillRect(0, 0, V.W, V.H); c.fillStyle = '#c9a77c'; c.fillRect(0, Yd(-1.7), V.W, V.H);
  }
  return { V, size, setCam, foot, draw, toWorld };
}
