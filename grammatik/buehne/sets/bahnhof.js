/* k87: the waiting room of a small station at night. World coordinates are metres; all artwork is original.
   Heights written u are metres above the ground line (where people with d = 0 stand); every picture shows up to 2.75 m.
   The rails run just above the window sill, so the word trains ride over the heads of people who stand at d ≈ 0.9.
   The board, the bench, the shelf and the machine stand in the room (parallax 1): props on them stay on them. */
export const SPOTS = { door: -5.8, bench: -2.5, window: 1.5, board: -2.5, coffee: 4.65 };
export const WINDOW = { x0: -0.65, x1: 3.65, u0: 1.47, u1: 2.64 };
export const TRACK = { d: -1.6, u: 1.66, upper: 2.03, x0: -0.5, x1: 3.5 };            // u: the middle of a word wagon on the front track; upper: a label above it
export const BOARD = { x: -2.5, u: 2.16, w: 1.8, d: -1.6 };
export const BENCH = { x0: -3.5, x1: -1.5, d: -1.5, seat: 0.97 };                     // seat, top: u of the surface
export const SHELF = { x0: -0.35, x1: 3.35, d: -1.4, top: 1.04 };
const TAU = Math.PI * 2, P = 0.93, WALL_D = -1.7;
export function createBahnhof(bg, fg) {
  const V = { W: 1, H: 1, dpr: 1, cam: { x: 0, z: 100 }, gy: 0, hz: 0, door: 0, storm: 0, morning: 0, taxi: 0, train: 0 };
  const X = (x, p = 1) => V.W / 2 + (x - V.cam.x * p) * V.cam.z;
  const m = v => v * V.cam.z;
  const U = u => V.gy - m(u);
  const Yd = d => d >= 0 ? V.gy + m(d) * 0.55 : V.gy + (V.gy - V.hz) * Math.max(-1, d / 2.6);
  const WX = x => X(x, P);
  const box = (c, x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
  const round = (c, x, y, w, h, r, color) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const circle = (c, x, y, r, color) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const glow = (c, x, y, r, color) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(255,224,140,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  const line = (c, pts, w, color) => { c.strokeStyle = color; c.lineWidth = m(w); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  function size(W, H, dpr) { Object.assign(V, { W, H, dpr }); for (const c of [bg, fg]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); } }
  function setCam(x, z, ty = 0) { V.cam.x = x; V.cam.z = z; V.gy = V.H * 0.8 + ty * z; V.hz = V.gy - m(1.05); }
  function wall(c) {
    const foot = Yd(WALL_D), rail = U(1.3);
    box(c, 0, 0, V.W, foot, '#c3d0c6');
    box(c, 0, rail, V.W, foot - rail, '#8fa99d');
    c.strokeStyle = 'rgba(72,96,86,.16)'; c.lineWidth = Math.max(1, m(.01));
    for (let u = .78; u < 1.3; u += .17) { c.beginPath(); c.moveTo(0, U(u)); c.lineTo(V.W, U(u)); c.stroke(); }
    for (let x = -16.2; x <= 16.2; x += .34) { c.beginPath(); c.moveTo(WX(x), rail); c.lineTo(WX(x), foot); c.stroke(); }
    box(c, 0, rail - m(.05), V.W, m(.06), '#f0ead8'); box(c, 0, foot - m(.07), V.W, m(.07), '#6d8479');
    // an empty timetable frame between the door and the bench
    round(c, WX(-4.75), U(2.35), m(.72), m(.9), m(.03), '#786a51'); box(c, WX(-4.7), U(2.3), m(.62), m(.8), '#f0ecdc');
    for (let i = 0; i < 6; i++) box(c, WX(-4.62), U(2.18 - i * .11), m(i % 3 === 2 ? .3 : .46), m(.03), '#b9b39d');
  }
  const pane = (c) => { c.beginPath(); c.rect(WX(WINDOW.x0), U(WINDOW.u1), m(WINDOW.x1 - WINDOW.x0), m(WINDOW.u1 - WINDOW.u0)); c.clip(); };
  function tracks(c, near, far, color, tie) {
    c.fillStyle = tie;
    for (let x = WINDOW.x0 - .2; x < WINDOW.x1 + .2; x += .22) { c.beginPath(); c.moveTo(WX(x), U(near - .025)); c.lineTo(WX(x + .08), U(near - .025)); c.lineTo(WX(x + .12), U(far + .02)); c.lineTo(WX(x + .05), U(far + .02)); c.closePath(); c.fill(); }
    line(c, [[WX(WINDOW.x0), U(far)], [WX(WINDOW.x1), U(far)]], .02, color); line(c, [[WX(WINDOW.x0), U(near)], [WX(WINDOW.x1), U(near)]], .028, color);
  }
  function outside(c, day = false) {
    const x = WX(WINDOW.x0), w = m(WINDOW.x1 - WINDOW.x0), top = U(WINDOW.u1);
    c.save(); pane(c);
    const sky = c.createLinearGradient(0, top, 0, U(2.1)); sky.addColorStop(0, day ? '#86c5e8' : '#13223a'); sky.addColorStop(1, day ? '#fde6bd' : '#35506b');
    c.fillStyle = sky; c.fillRect(x, top, w, U(2.05) - top);
    c.fillStyle = day ? '#8fb783' : '#21364a'; c.beginPath(); c.moveTo(x, U(2.05)); c.lineTo(x, U(2.2));
    c.quadraticCurveTo(WX(.5), U(2.42), WX(1.5), U(2.18)); c.quadraticCurveTo(WX(2.6), U(2.4), x + w, U(2.2)); c.lineTo(x + w, U(2.05)); c.closePath(); c.fill();
    // the trees lean in the storm and stand straight in the morning
    for (const [tx, k] of [[-.35, 1], [1.05, .75], [2.35, .9], [3.45, 1.05]]) {
      const lean = day ? 0 : .12 * k, base = 2.04;
      line(c, [[WX(tx), U(base)], [WX(tx + lean * .6), U(base + .2 * k)]], .03, day ? '#6b4d35' : '#152434');
      c.fillStyle = day ? '#4f8a55' : '#182b3c'; c.beginPath(); c.ellipse(WX(tx + lean), U(base + .3 * k), m(.15 * k), m(.19 * k), day ? 0 : .45, 0, TAU); c.fill();
    }
    box(c, x, U(2.06), w, U(WINDOW.u0) - U(2.06), day ? '#b9b7a2' : '#414e55');
    box(c, x, U(1.8), w, m(.06), day ? '#d8d4c2' : '#56656b');
    tracks(c, 1.87, 1.94, day ? '#767b7c' : '#a5b0b3', day ? '#8f7b62' : '#333d43');
    tracks(c, 1.53, 1.6, day ? '#6d7273' : '#b4bec0', day ? '#8a7459' : '#2e383e');
    // the siding leaves the front track at the switch
    c.strokeStyle = day ? '#767b7c' : '#a5b0b3'; c.lineWidth = m(.02);
    for (const u of [1.53, 1.6]) { c.beginPath(); c.moveTo(WX(1.2), U(u)); c.quadraticCurveTo(WX(2.5), U(u + .01), x + w, U(u + .17)); c.stroke(); }
    if (!day) {           // the tree on the line
      c.save(); c.translate(WX(2.95), U(1.95)); c.rotate(-.09);
      round(c, m(-.62), m(-.045), m(.95), m(.09), m(.04), '#6a4a33'); line(c, [[m(-.2), 0], [m(-.32), m(-.14)]], .03, '#6a4a33');
      for (const [a, b, r] of [[.36, -.02, .16], [.53, .05, .13], [.5, -.13, .14], [.28, .08, .1]]) circle(c, m(a), m(b), m(r), '#3f6b4c');
      c.restore();
    }
    for (const lx of [.25, 2.1]) {
      box(c, WX(lx) - m(.015), U(2.5), m(.03), m(.72), day ? '#6f7774' : '#4b565b');
      if (!day) glow(c, WX(lx), U(2.5), m(.42), 'rgba(255,224,140,.55)');
      circle(c, WX(lx), U(2.5), m(.075), day ? '#f3efd9' : '#ffe08c');
    }
    box(c, WX(3.4) - m(.012), U(2.42), m(.024), m(.58), '#39434a'); round(c, WX(3.4) - m(.055), U(2.46), m(.11), m(.22), m(.03), '#20282e');
    circle(c, WX(3.4), U(2.405), m(.032), day ? '#4a3a3a' : '#f0533f'); circle(c, WX(3.4), U(2.295), m(.032), day ? '#4fd07a' : '#28463a');
    c.restore();
    c.strokeStyle = '#f0ead8'; c.lineWidth = m(.06); c.strokeRect(x, top, w, U(WINDOW.u0) - top);
    box(c, x - m(.07), U(WINDOW.u0) - m(.01), w + m(.14), m(.06), '#f7f2e4');
  }
  function train(c) {     // the real morning train, on the back track
    c.save(); pane(c);
    const y = U(2.46), h = m(.5);
    round(c, WX(.05), y, m(4.4), h, m(.12), '#cf3b32'); box(c, WX(.05), y + h * .66, m(4.4), m(.05), '#fbf6ea'); box(c, WX(.17), y, m(4.2), m(.05), '#8d2723');
    c.fillStyle = '#d5ecf5'; c.beginPath(); c.moveTo(WX(.1), y + h * .58); c.lineTo(WX(.17), y + h * .2); c.lineTo(WX(.5), y + h * .2); c.lineTo(WX(.5), y + h * .58); c.closePath(); c.fill();
    for (const wx of [1.15, 1.6, 2.05, 2.95, 3.4]) round(c, WX(wx), y + h * .2, m(.36), h * .36, m(.03), '#d5ecf5');
    for (const dx of [.65, 2.5]) { round(c, WX(dx), y + h * .16, m(.36), h * .78, m(.02), '#e9e3d3'); box(c, WX(dx + .175), y + h * .16, m(.012), h * .78, '#9a9384'); round(c, WX(dx + .04), y + h * .24, m(.11), h * .3, m(.015), '#a8cfdd'); round(c, WX(dx + .21), y + h * .24, m(.11), h * .3, m(.015), '#a8cfdd'); }
    for (const wx of [.4, .75, 2.2, 2.55, 3.5]) circle(c, WX(wx), U(1.93), m(.055), '#2b3236');
    circle(c, WX(.14), y + h * .8, m(.03), '#fff3b5');
    c.restore(); frame(c);
  }
  function frame(c) { c.strokeStyle = '#f0ead8'; c.lineWidth = m(.06); c.strokeRect(WX(WINDOW.x0), U(WINDOW.u1), m(WINDOW.x1 - WINDOW.x0), U(WINDOW.u0) - U(WINDOW.u1)); }
  function streaks(c, t = 0) {
    c.save(); pane(c); c.strokeStyle = 'rgba(214,232,240,.6)'; c.lineWidth = Math.max(1, m(.011));
    for (let i = 0; i < 40; i++) { const x = WX(WINDOW.x0 + .1 + (i * .37) % 4.2), y = U(WINDOW.u1 + .12) + m((i * .41 + t * .7) % 1.4); c.beginPath(); c.moveTo(x, y); c.lineTo(x - m(.06), y + m(.15)); c.stroke(); }
    c.restore();
  }
  function taxi(c) {      // close to the glass: the sill hides its wheels; at the right, where the summary board leaves it visible
    c.save(); pane(c);
    const x = WX(1.95), s = U(1.5);
    const g = c.createLinearGradient(x + m(1.5), 0, x + m(2.7), 0); g.addColorStop(0, 'rgba(255,240,170,.75)'); g.addColorStop(1, 'rgba(255,240,170,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x + m(1.48), s - m(.17)); c.lineTo(x + m(2.7), s - m(.34)); c.lineTo(x + m(2.7), s + m(.05)); c.closePath(); c.fill();
    c.fillStyle = '#efe2ae'; c.beginPath(); c.moveTo(x, s + m(.1)); c.lineTo(x + m(.02), s - m(.22)); c.quadraticCurveTo(x + m(.1), s - m(.27), x + m(.25), s - m(.28));
    c.lineTo(x + m(.45), s - m(.53)); c.quadraticCurveTo(x + m(.75), s - m(.58), x + m(1.0), s - m(.52)); c.lineTo(x + m(1.2), s - m(.28)); c.quadraticCurveTo(x + m(1.48), s - m(.25), x + m(1.5), s - m(.1)); c.lineTo(x + m(1.5), s + m(.1)); c.closePath(); c.fill();
    c.fillStyle = '#4d6576'; c.beginPath(); c.moveTo(x + m(.35), s - m(.29)); c.lineTo(x + m(.49), s - m(.48)); c.lineTo(x + m(.71), s - m(.5)); c.lineTo(x + m(.71), s - m(.29)); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x + m(.77), s - m(.29)); c.lineTo(x + m(.77), s - m(.5)); c.lineTo(x + m(.97), s - m(.47)); c.lineTo(x + m(1.1), s - m(.29)); c.closePath(); c.fill();
    glow(c, x + m(.73), s - m(.62), m(.2), 'rgba(255,224,120,.8)'); round(c, x + m(.61), s - m(.66), m(.25), m(.1), m(.02), '#ffd85e');
    circle(c, x + m(1.46), s - m(.16), m(.05), '#fff6c9'); glow(c, x + m(1.46), s - m(.16), m(.2), 'rgba(255,246,190,.8)');
    c.restore(); frame(c);
  }
  function door(c) {
    const x = WX(-6.3), y = U(2.62), w = m(1), h = Yd(WALL_D) - y, k = Math.max(0, Math.min(1, V.door)), lw = w * Math.cos(k * 1.3);
    box(c, x - m(.07), y - m(.07), w + m(.14), h + m(.07), '#f0ead8');
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    const sky = c.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, '#13223a'); sky.addColorStop(1, '#35506b'); c.fillStyle = sky; c.fillRect(x, y, w, h);
    box(c, x, y + h * .84, w, h * .16, '#4d5b61'); glow(c, x + w * .75, y + h * .22, m(.4), 'rgba(255,224,140,.5)'); circle(c, x + w * .75, y + h * .22, m(.06), '#ffe08c'); box(c, x + w * .75 - m(.012), y + h * .25, m(.024), h * .6, '#4b565b');
    c.restore();
    round(c, x, y, lw, h, m(.015), '#587a6d'); c.strokeStyle = '#3f5b50'; c.lineWidth = m(.025); c.strokeRect(x, y, lw, h);
    round(c, x + lw * .16, y + h * .09, lw * .68, h * .42, m(.02), '#9fc0c4'); round(c, x + lw * .16, y + h * .6, lw * .68, h * .3, m(.02), '#6b8f81');
    round(c, x + lw * .84, y + h * .53, Math.max(m(.015), lw * .08), m(.05), m(.02), '#e5bd67');
  }
  function board(c) { const x = X(BOARD.x - BOARD.w / 2); round(c, x, U(BOARD.u + .21), m(BOARD.w), m(.42), m(.03), '#ca9b43'); round(c, x + m(.04), U(BOARD.u + .17), m(BOARD.w - .08), m(.34), m(.02), '#1f2a2b'); }
  function floor(c) {
    const y = Yd(WALL_D); box(c, 0, y, V.W, V.H - y, '#a9b3a9'); c.strokeStyle = 'rgba(57,72,66,.2)'; c.lineWidth = 1;
    for (let d = -1.7; d < 2; d += .45) { c.beginPath(); c.moveTo(0, Yd(d)); c.lineTo(V.W, Yd(d)); c.stroke(); }
    for (let x = -16.2; x < 16.2; x += .6) { c.beginPath(); c.moveTo(X(x, P), y); c.lineTo(X(x), V.H); c.stroke(); }
  }
  function furniture(c) {
    // the bench
    const b0 = X(BENCH.x0), bw = m(BENCH.x1 - BENCH.x0), feet = Yd(-1.3);
    for (const x of [BENCH.x0 + .18, BENCH.x1 - .25]) box(c, X(x), U(1.42), m(.06), feet - U(1.42), '#4a4f4c');
    round(c, b0, U(1.46), bw, m(.12), m(.03), '#8a6038'); round(c, b0, U(1.29), bw, m(.1), m(.03), '#8a6038');
    round(c, b0, U(BENCH.seat), bw, m(.11), m(.03), '#a87545'); box(c, b0 + m(.03), U(BENCH.seat), bw - m(.06), m(.025), '#c08d58');
    // the shelf under the window
    const s0 = X(SHELF.x0), sw = m(SHELF.x1 - SHELF.x0), sf = Yd(-1.2);
    for (const x of [SHELF.x0 + .12, (SHELF.x0 + SHELF.x1) / 2, SHELF.x1 - .17]) box(c, X(x), U(SHELF.top), m(.05), sf - U(SHELF.top), '#5d6662');
    round(c, s0, U(SHELF.top + .015), sw, m(.075), m(.02), '#a87545'); box(c, s0 + m(.02), U(SHELF.top + .015), sw - m(.04), m(.022), '#c08d58');
    // the coffee machine, without lettering
    const cf = X(4.3), cy = U(2.05), ch = Yd(-1.3) - cy;
    round(c, cf, cy, m(.72), ch, m(.04), '#4f5b59'); round(c, cf + m(.08), cy + m(.08), m(.56), m(.5), m(.02), '#b5653d');
    c.fillStyle = '#fbf3e0'; c.beginPath(); c.roundRect(cf + m(.25), cy + m(.28), m(.18), m(.16), m(.03)); c.fill(); c.strokeStyle = '#fbf3e0'; c.lineWidth = m(.025); c.beginPath(); c.arc(cf + m(.45), cy + m(.35), m(.045), 0, TAU); c.stroke();
    for (const dx of [.28, .36]) line(c, [[cf + m(dx), cy + m(.24)], [cf + m(dx + .02), cy + m(.16)]], .018, '#fbf3e0');
    round(c, cf + m(.12), cy + m(.72), m(.36), m(.4), m(.02), '#262f2e'); for (let i = 0; i < 4; i++) circle(c, cf + m(.58), cy + m(.76 + i * .1), m(.028), i ? '#d8d2c1' : '#e5bd67');
  }
  function front(c) { const x = X(-8.1), y = Yd(.6) - m(.6); round(c, x, y, m(.38), m(.6), m(.04), '#56615e'); box(c, x - m(.02), y, m(.42), m(.06), '#3f4a47'); box(c, X(10.5), 0, m(.45), V.H, '#93a29a'); }
  function draw(t) {
    const c = bg.getContext('2d'); c.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); c.clearRect(0, 0, V.W, V.H);
    const fade = (a, fn) => { if (a > 0) { c.save(); c.globalAlpha = Math.min(1, a); fn(); c.restore(); } };
    wall(c); outside(c); fade(V.morning, () => outside(c, true)); fade(V.train, () => train(c)); fade(V.taxi, () => taxi(c)); fade(V.storm, () => streaks(c, t % 2));
    door(c); floor(c); board(c); furniture(c);
    const f = fg.getContext('2d'); f.setTransform(V.dpr, 0, 0, V.dpr, 0, 0); f.clearRect(0, 0, V.W, V.H); front(f);
  }
  function foot(wx, d = 0) { const k = d < 0 ? 1 + d * .06 : 1; return { x: X(wx), y: Yd(d), k }; }
  return { V, size, setCam, draw, foot, toWorld: sx => (sx - V.W / 2) / V.cam.z + V.cam.x };
}
