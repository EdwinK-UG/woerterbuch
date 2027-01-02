/* The animal kit and the case rings (plan §1.3, §1.4, M2), drawn in Canvas 2D in the village's flat style.
   - Animals: the dog (der Hund), Minka the cat (die Katze), a beach ball (der Ball), birds (die Vögel), a backpack.
     Each is an actor in metres on the set's ground (x, d), walks or runs to a target, faces left or right, and has
     its own idle life (a wagging tail, breathing, ears). Drawn on two canvases around the Rive people:
     #fxb (behind the people: the back half of the rings, shadows) and #fx (in front: animals, the rings' front half,
     badges, flying things).
   - Case rings: a coloured ellipse on the ground around whoever is subject (N, amber) or object (A, teal), with the
     letter for colour-blind learners. Arrow and pin are not cases (plan §1.4), so they are not here.
   Nothing here holds lesson text. */
import * as baked from './baked.js?v=953156255';           // the baked sprites (as the apps draw them); live drawing until loaded
const TAU = Math.PI * 2;
export const CASE = { n: { col: '#d48a12', soft: 'rgba(252,240,217,.55)', l: 'N' }, a: { col: '#0b8579', soft: 'rgba(220,243,239,.55)', l: 'A' },
  d: { col: '#7c3aed', soft: 'rgba(241,234,254,.55)', l: 'D' }, g: { col: '#4b5d73', soft: 'rgba(230,235,241,.55)', l: 'G' } };
const ease = (k) => k * k * (3 - 2 * k);

export function createFx(B) {
  const back = document.getElementById('fxb'), front = document.getElementById('fx'), set = B.set;
  const F = { animals: {}, rings: [], flyers: [], birds: null, pack: null };

  /* ---------- animals ---------- */
  // h = the animal's height in metres, used for its ring and its feet
  const KIND = { dog: { h: 0.62, speed: 1.6, run: 3.6, ring: 0.42 }, cat: { h: 0.4, speed: 1.0, run: 3.2, ring: 0.3 }, ball: { h: 0.24, speed: 1.4, run: 3.4, ring: 0.2 } };
  function animal(key, kind, { x = 0, d = 0.15, left = false, show = false } = {}) {
    const a = { key, kind, K: KIND[kind], x, d, left, show, tx: null, speed: 1, running: false, t: Math.random() * 10, hop: 0, spin: 0, alpha: show ? 1 : 0, mood: 'idle', look: 0 };
    F.animals[key] = a; return a;
  }
  function moveTo(a, x, { run = false, speed } = {}) {
    a.tx = x; a.running = run; a.speed = speed || (run ? a.K.run : a.K.speed); a.left = x < a.x; a.show = true;
    return B.until(() => a.tx === null);
  }
  const placeA = (a, x, { d = a.d, left = a.left, show = true } = {}) => { a.x = x; a.d = d; a.left = left; a.show = show; a.tx = null; a.running = false; };
  function hop(a) { a.hop = 1; }

  /* ---------- rings ---------- */
  // ring(target, case): target is a Rive actor (B.A.max) or an animal; on → fades in; ringOff(target) fades out
  function ring(target, c) {
    let r = F.rings.find((q) => q.target === target);
    if (!r) { r = { target, c, k: 0, want: 1, pulse: 1 }; F.rings.push(r); } else { r.pulse = r.c !== c ? 1 : r.pulse; r.c = c; r.want = 1; }
  }
  const ringOff = (target) => { const r = F.rings.find((q) => q.target === target); if (r) r.want = 0; };
  const ringsOff = () => F.rings.forEach((r) => (r.want = 0));

  /* ---------- the frame ---------- */
  function fit(cv) { const w = Math.round(set.V.W * set.V.dpr), h = Math.round(set.V.H * set.V.dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); c.setTransform(set.V.dpr, 0, 0, set.V.dpr, 0, 0); return c; }
  B.onFrame.push((t, dt) => {
    const cb = fit(back), cf = fit(front), Z = set.V.cam.z;
    for (const a of Object.values(F.animals)) {               // move
      a.t += dt; a.alpha += ((a.show ? 1 : 0) - a.alpha) * Math.min(1, dt * 6); a.hop = Math.max(0, a.hop - dt * 2.4);
      if (a.tx !== null) { const dir = Math.sign(a.tx - a.x), mv = a.speed * dt; if (Math.abs(a.tx - a.x) <= mv) { a.x = a.tx; a.tx = null; a.running = false; } else a.x += dir * mv; if (a.kind === 'ball') a.spin += dir * mv / 0.12; }
    }
    for (const r of F.rings) { r.k += (r.want - r.k) * Math.min(1, dt * 5); r.pulse = Math.max(0, r.pulse - dt * 1.5); }
    F.rings = F.rings.filter((r) => r.want > 0 || r.k > 0.02);
    // what stands where, back to front
    const items = [...Object.values(F.animals).filter((a) => a.alpha > 0.02).map((a) => ({ d: a.d, draw: () => drawAnimal(cf, a, Z) }))];
    for (const r of F.rings) drawRing(cb, cf, r, Z, t);
    if (F.pack) items.push({ d: F.pack.d, draw: () => drawPack(cf, F.pack, Z) });
    items.sort((p, q) => p.d - q.d).forEach((it) => it.draw());
    for (const f of F.flyers) drawFlyer(cf, f, Z);
    if (F.birds) drawBirds(cf, F.birds, t, Z);
  });

  function where(target) {           // feet position, size and ring radius of a Rive actor or an animal
    if (target.K) { const f = set.foot(target.x, target.d); return { x: f.x, y: f.y, k: f.k, r: target.K.ring, alpha: target.alpha }; }
    const f = set.foot(target.x, target.d); return { x: f.x, y: f.y, k: f.k, r: target.C.m * 0.2, alpha: target.show ? 1 : 0 };
  }
  function drawRing(cb, cf, r, Z, t) {
    const w = where(r.target); if (!w.alpha) return;
    const C = CASE[r.c], rx = w.r * Z * w.k * (1 + 0.25 * r.pulse * Math.sin(t * 12)), ry = rx * 0.3, a = r.k * w.alpha;
    for (const [c, half] of [[cb, 'back'], [cf, 'front']]) {
      c.save(); c.globalAlpha = a; c.beginPath();
      if (half === 'back') c.ellipse(w.x, w.y, rx, ry, 0, Math.PI, TAU); else c.ellipse(w.x, w.y, rx, ry, 0, 0, Math.PI);
      if (half === 'back') { c.fillStyle = C.soft; c.save(); c.beginPath(); c.ellipse(w.x, w.y, rx, ry, 0, 0, TAU); c.fill(); c.restore(); }
      c.strokeStyle = C.col; c.lineWidth = Math.max(2.5, Z * 0.035); c.lineCap = 'round'; c.shadowColor = C.col; c.shadowBlur = 8 + 10 * r.pulse; c.stroke(); c.restore();
    }
    // the letter badge at the ring's front right
    const bx = w.x + rx * 0.78, by = w.y + ry * 0.75, br = Math.max(9, Z * 0.085);
    cf.save(); cf.globalAlpha = a; cf.fillStyle = C.col; cf.beginPath(); cf.arc(bx, by, br, 0, TAU); cf.fill();
    cf.strokeStyle = '#fff'; cf.lineWidth = Math.max(1.5, br * 0.16); cf.stroke();
    cf.fillStyle = '#fff'; cf.font = `800 ${br * 1.15}px Inter, system-ui, sans-serif`; cf.textAlign = 'center'; cf.textBaseline = 'middle'; cf.fillText(C.l, bx, by + br * 0.05); cf.restore();
  }

  /* ---------- drawing the animals (side view, facing right; mirrored for left) ---------- */
  function drawAnimal(c, a, Z) {
    const f = set.foot(a.x, a.d), s = Z * f.k;                // pixels per metre at its depth
    const moving = a.tx !== null, state = moving ? (a.running ? 'run' : 'walk') : a.mood === 'happy' || a.mood === 'scared' ? a.mood : 'idle';
    c.save(); c.globalAlpha = a.alpha;
    const ok = baked.animal(c, { kind: a.kind, state, running: moving && a.running, t: a.t, hop: a.hop, left: a.left, raise: a.raise, spin: a.spin }, f.x, f.y, s);
    c.restore(); if (ok) return;
    c.save(); c.globalAlpha = a.alpha; c.translate(f.x, f.y);
    // a soft shadow
    if (!a.raise) { c.fillStyle = 'rgba(40,60,30,.18)'; c.beginPath(); c.ellipse(0, 0, s * a.K.h * (a.kind === 'ball' ? 0.45 : 0.62), s * 0.04, 0, 0, TAU); c.fill(); }
    const lift = Math.sin(Math.PI * a.hop) * s * (a.kind === 'ball' ? 0.25 : 0.18);
    c.translate(0, -lift - (a.raise || 0) * s);        // raise: carried above the ground (the ball in the dog's mouth)
    if (a.left) c.scale(-1, 1); c.scale(s, s);
    if (a.kind === 'dog') dog(c, a); else if (a.kind === 'cat') cat(c, a); else ball(c, a);
    c.restore();
  }
  function leg(c, x, y, len, ang, w, col, paw) {
    c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(-w / 2, 0, w, len, w / 2) : c.rect(-w / 2, 0, w, len); c.fill();
    c.fillStyle = paw; c.beginPath(); c.ellipse(w * 0.25, len - w * 0.1, w * 0.75, w * 0.42, 0, 0, TAU); c.fill(); c.restore();
  }
  function dog(c, a) {
    const t = a.t, run = a.running, ph = t * (run ? 13 : 0), sw = run ? 0.75 : 0, bob = run ? Math.abs(Math.sin(ph)) * 0.035 : Math.sin(t * 2.2) * 0.004;
    const fur = '#b8743d', dark = '#8a5228', light = '#f3e2c8', paw = '#f3e2c8';
    c.translate(0, -bob);
    // far legs (darker), then body, near legs
    leg(c, 0.17, -0.36, 0.33, Math.sin(ph + 0.6) * sw, 0.065, dark, '#d9c4a5'); leg(c, -0.2, -0.36, 0.33, Math.sin(ph + Math.PI + 0.6) * sw, 0.07, dark, '#d9c4a5');
    // tail: wags (fast when happy, straight back when running)
    const wag = run ? 0.2 * Math.sin(t * 9) : 0.55 * Math.sin(t * (a.mood === 'happy' ? 16 : 7));
    c.save(); c.translate(-0.29, -0.43); c.rotate(-0.9 + wag + (run ? 0.6 : 0)); c.strokeStyle = fur; c.lineWidth = 0.05; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-0.02, -0.12, 0.05, -0.2); c.stroke();
    c.fillStyle = light; c.beginPath(); c.arc(0.05, -0.2, 0.028, 0, TAU); c.fill(); c.restore();
    // body
    c.fillStyle = fur; c.beginPath(); c.ellipse(-0.01, -0.42, 0.31, 0.13, run ? Math.sin(ph) * 0.06 : 0, 0, TAU); c.fill();
    c.fillStyle = light; c.beginPath(); c.ellipse(0.04, -0.35, 0.2, 0.06, 0, 0, TAU); c.fill();
    c.fillStyle = dark; c.beginPath(); c.ellipse(-0.1, -0.5, 0.11, 0.06, 0.2, 0, TAU); c.fill();       // a dark patch on the back
    leg(c, 0.2, -0.36, 0.33, Math.sin(ph) * sw, 0.07, fur, paw); leg(c, -0.17, -0.36, 0.33, Math.sin(ph + Math.PI) * sw, 0.075, fur, paw);
    // neck and head
    const hx = 0.31, hy = -0.6 + (run ? Math.sin(ph) * 0.015 : 0), look = a.look;
    c.fillStyle = fur; c.beginPath(); c.moveTo(0.16, -0.5); c.quadraticCurveTo(0.24, -0.62, hx, hy - 0.04); c.lineTo(hx + 0.05, hy + 0.08); c.quadraticCurveTo(0.26, -0.42, 0.2, -0.36); c.fill();
    c.save(); c.translate(hx, hy); c.rotate(look);
    c.fillStyle = fur; c.beginPath(); c.arc(0, 0, 0.115, 0, TAU); c.fill();
    c.fillStyle = light; c.beginPath(); c.ellipse(0.11, 0.035, 0.085, 0.058, 0.1, 0, TAU); c.fill();     // snout
    c.fillStyle = '#2a1d16'; c.beginPath(); c.ellipse(0.185, 0.012, 0.027, 0.021, 0, 0, TAU); c.fill(); // nose
    c.fillStyle = '#2a1d16'; c.beginPath(); c.arc(0.04, -0.03, 0.018, 0, TAU); c.fill();                // eye
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0.046, -0.037, 0.006, 0, TAU); c.fill();
    if (run || a.mood === 'happy') { c.fillStyle = '#e7738a'; c.beginPath(); c.ellipse(0.12, 0.095, 0.03, 0.045, 0.3, 0, TAU); c.fill(); }   // tongue
    // the floppy ear (it flies back when running)
    const flap = run ? -0.6 + 0.3 * Math.sin(ph * 1.1) : 0.1 * Math.sin(t * 2.4);
    c.save(); c.translate(-0.04, -0.07); c.rotate(flap); c.fillStyle = dark; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-0.09, 0.03, -0.07, 0.15); c.quadraticCurveTo(-0.02, 0.17, 0.03, 0.06); c.closePath(); c.fill(); c.restore();
    c.restore();
    // the red collar with a golden tag
    c.strokeStyle = '#d2453b'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(0.2, -0.56); c.lineTo(0.27, -0.46); c.stroke();
    c.fillStyle = '#f2c94c'; c.beginPath(); c.arc(0.26, -0.43, 0.022, 0, TAU); c.fill();
  }
  function cat(c, a) {
    const t = a.t, run = a.running, ph = t * (run ? 14 : 0), sw = run ? 0.7 : 0, bob = run ? Math.abs(Math.sin(ph)) * 0.025 : 0;
    const fur = '#8f8f9a', dark = '#5e5e6a', white = '#f4f1ec';
    c.translate(0, -bob);
    leg(c, 0.11, -0.22, 0.21, Math.sin(ph + 0.6) * sw, 0.04, dark, '#d6d3cc'); leg(c, -0.13, -0.22, 0.21, Math.sin(ph + Math.PI + 0.6) * sw, 0.045, dark, '#d6d3cc');
    // the long tail: an S that sways
    const sway = Math.sin(t * 1.6) * 0.15;
    c.strokeStyle = fur; c.lineWidth = 0.035; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.19, -0.27);
    if (run) c.bezierCurveTo(-0.3, -0.3, -0.38, -0.3, -0.45, -0.34); else c.bezierCurveTo(-0.3, -0.3, -0.3 + sway, -0.48, -0.2 + sway, -0.55); c.stroke();
    c.fillStyle = fur; c.beginPath(); c.ellipse(0, -0.27, 0.2, 0.075, 0, 0, TAU); c.fill();
    c.strokeStyle = dark; c.lineWidth = 0.018; for (const sx of [-0.1, -0.03, 0.04]) { c.beginPath(); c.moveTo(sx, -0.34); c.quadraticCurveTo(sx + 0.02, -0.29, sx - 0.005, -0.24); c.stroke(); }   // tabby stripes
    leg(c, 0.13, -0.22, 0.21, Math.sin(ph) * sw, 0.045, fur, white); leg(c, -0.11, -0.22, 0.21, Math.sin(ph + Math.PI) * sw, 0.05, fur, white);
    const hx = 0.2, hy = -0.37;
    c.fillStyle = white; c.beginPath(); c.ellipse(0.17, -0.28, 0.06, 0.05, 0, 0, TAU); c.fill();      // white chest
    c.fillStyle = fur; c.beginPath(); c.arc(hx, hy, 0.085, 0, TAU); c.fill();
    for (const [ex, tilt] of [[-0.045, -0.2], [0.04, 0.2]]) { c.beginPath(); c.moveTo(hx + ex - 0.035, hy - 0.05); c.lineTo(hx + ex + tilt * 0.05, hy - 0.14); c.lineTo(hx + ex + 0.035, hy - 0.06); c.fill(); }   // ears
    c.fillStyle = '#e9a3b3'; c.beginPath(); c.moveTo(hx + 0.025, hy - 0.06); c.lineTo(hx + 0.05, hy - 0.115); c.lineTo(hx + 0.06, hy - 0.06); c.fill();
    c.fillStyle = white; c.beginPath(); c.ellipse(hx + 0.05, hy + 0.025, 0.045, 0.032, 0, 0, TAU); c.fill();
    const blink = (t % 3.7) < 0.12;
    c.fillStyle = '#7cc46b'; if (!blink) { c.beginPath(); c.ellipse(hx + 0.035, hy - 0.015, 0.018, 0.022, 0, 0, TAU); c.fill(); c.fillStyle = '#1d1d22'; c.beginPath(); c.ellipse(hx + 0.038, hy - 0.015, 0.006, 0.017, 0, 0, TAU); c.fill(); }
    else { c.strokeStyle = '#1d1d22'; c.lineWidth = 0.008; c.beginPath(); c.moveTo(hx + 0.02, hy - 0.015); c.lineTo(hx + 0.05, hy - 0.015); c.stroke(); }
    c.fillStyle = '#d97c8e'; c.beginPath(); c.arc(hx + 0.08, hy + 0.012, 0.011, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.004; for (const dy of [-0.01, 0.01]) { c.beginPath(); c.moveTo(hx + 0.07, hy + 0.025); c.lineTo(hx + 0.16, hy + 0.02 + dy * 2.5); c.stroke(); }
  }
  function ball(c, a) {
    const r = 0.12, bounce = a.running ? Math.abs(Math.sin(a.t * 7)) * 0.14 : 0;
    c.translate(0, -r - bounce); c.rotate(a.spin);
    const cols = ['#e0463c', '#fdf7ec', '#2f7fd1', '#fdf7ec', '#f2c94c', '#fdf7ec'];
    for (let i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, i * TAU / 6, (i + 1) * TAU / 6); c.closePath(); c.fill(); }
    c.fillStyle = '#fdf7ec'; c.beginPath(); c.arc(0, 0, r * 0.22, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 0.008; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke();
    c.rotate(-a.spin); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-r * 0.35, -r * 0.4, r * 0.28, r * 0.15, -0.6, 0, TAU); c.fill();
  }

  /* ---------- birds (die Vögel): a little flock that crosses the sky ---------- */
  function birds(on, { x = 0, y = 2.2 } = {}) { F.birds = on ? { x0: x, y, t0: B.S.t } : null; }
  function drawBirds(c, b, t, Z) {
    const f = set.foot(0, -1), dt = t - b.t0;
    if (baked.birds(c, dt, b.x0, b.y, (wx) => set.V.W / 2 + (wx - set.V.cam.x) * Z, f.y, Z)) return;
    for (let i = 0; i < 5; i++) {
      const wx = b.x0 - 3 + dt * 0.9 + i * 0.45 + Math.sin(i * 3.1) * 0.2, wy = b.y + Math.sin(i * 1.7) * 0.25 + Math.sin(dt * 1.4 + i) * 0.05;
      const x = set.V.W / 2 + (wx - set.V.cam.x) * Z, y = f.y - wy * Z, s = Z * 0.09, flap = Math.sin(dt * 9 + i * 1.3) * 0.6;
      c.strokeStyle = '#3a3f4a'; c.lineWidth = Math.max(1.5, s * 0.16); c.lineCap = 'round'; c.beginPath();
      c.moveTo(x - s, y - s * flap * 0.6); c.quadraticCurveTo(x - s * 0.4, y - s * (0.5 + flap * 0.3), x, y); c.quadraticCurveTo(x + s * 0.4, y - s * (0.5 + flap * 0.3), x + s, y - s * flap * 0.6); c.stroke();
    }
  }

  /* ---------- the backpack and things that fly into it (Max packt) ---------- */
  function pack(x, d = 0.3) { F.pack = x == null ? null : { x, d, fill: 0, shake: 0 }; }
  function drawPack(c, p, Z) {
    const f = set.foot(p.x, p.d), s = Z * f.k, sh = Math.sin(B.S.t * 40) * p.shake * 0.03;
    p.shake = Math.max(0, p.shake - 0.03);
    if (baked.pack(c, p, f.x, f.y, s, B.S.t)) return;
    c.save(); c.translate(f.x, f.y); c.rotate(sh); c.scale(s, s);
    c.fillStyle = 'rgba(40,60,30,.2)'; c.beginPath(); c.ellipse(0, 0, 0.26, 0.04, 0, 0, TAU); c.fill();
    const h = 0.5 + p.fill * 0.06;
    c.fillStyle = '#2f6f8f'; c.beginPath(); c.roundRect(-0.2, -h, 0.4, h, 0.09); c.fill();
    c.fillStyle = '#285f7a'; c.beginPath(); c.roundRect(-0.15, -0.24, 0.3, 0.2, 0.05); c.fill();      // front pocket
    c.fillStyle = '#f2c94c'; c.fillRect(-0.02, -0.2, 0.04, 0.025);
    c.fillStyle = '#3b84a8'; c.beginPath(); c.moveTo(-0.2, -h + 0.1); c.quadraticCurveTo(0, -h - 0.08, 0.2, -h + 0.1); c.lineTo(0.2, -h + 0.16); c.quadraticCurveTo(0, -h + 0.02, -0.2, -h + 0.16); c.fill();   // flap
    c.strokeStyle = '#1f4f66'; c.lineWidth = 0.025; c.beginPath(); c.arc(0, -h - 0.02, 0.06, Math.PI, TAU); c.stroke();   // handle
    c.restore();
  }
  // a thing (one of THINGS) appears above the pack and flies in (ok) or bounces off (no)
  function thing(kind, { x, d = 0.3 } = {}) { const f = { kind, x, d, y: 1.25, k: 0, mode: 'show', t0: B.S.t }; F.flyers = [f]; return f; }
  function sendThing(f, ok) {
    f.mode = ok ? 'in' : 'off'; f.t0 = B.S.t;
    return B.wait(ok ? 0.8 : 0.9).then(() => { if (ok && F.pack) { F.pack.fill = Math.min(4, F.pack.fill + 1); F.pack.shake = 1; } if (ok) F.flyers = F.flyers.filter((q) => q !== f); else { f.mode = 'show'; f.t0 = B.S.t; } });
  }
  function drawFlyer(c, f, Z) {
    const dt = B.S.t - f.t0; let wy = f.y + Math.sin(B.S.t * 2) * 0.03, wx = f.x, rot = 0, sc = Math.min(1, dt / 0.3);
    if (f.mode === 'in') { const k = ease(Math.min(1, dt / 0.8)); wx = f.x + ((F.pack ? F.pack.x : f.x) - f.x) * k; wy = f.y * (1 - k) + 0.35 * k + Math.sin(Math.PI * k) * 0.5; rot = k * 2.5; sc = 1 - 0.5 * k; }
    if (f.mode === 'off') { const k = Math.min(1, dt / 0.9); wx = f.x + Math.sin(k * 30) * 0.04 * (1 - k); wy = f.y + Math.sin(Math.PI * k) * 0.15; }
    const g = set.foot(wx, f.d), s = Z * g.k; if (baked.thing(c, f.kind, g.x, g.y - wy * s, s, rot, sc)) return; c.save(); c.translate(g.x, g.y - wy * s); c.rotate(rot); c.scale(s * sc, s * sc); THINGS[f.kind](c); c.restore();
  }

  B.occupiers.push(() => Object.values(F.animals).filter((a) => a.alpha > 0.5).map((a) => {
    const f = set.foot(a.x, a.d), s = set.V.cam.z * f.k, h = a.K.h * s; return { x: f.x - h * 0.7, y: f.y - h - (a.raise || 0) * s, w: h * 1.4, h, who: a.key };
  }));
  return { F, animal, moveTo, place: placeA, hop, ring, ringOff, ringsOff, birds, pack, thing, sendThing, where };
}

// k86: a shirt hanging upside down on the line by its hem, two small pegs hold it (origin: on the rope, in the middle)
function hemd(c, col, dark) {
  c.fillStyle = col; c.beginPath(); c.moveTo(-0.17, 0); c.quadraticCurveTo(0, 0.02, 0.17, 0); c.lineTo(0.17, 0.3); c.lineTo(0.29, 0.5); c.lineTo(0.2, 0.55); c.lineTo(0.15, 0.46); c.lineTo(0.08, 0.5); c.quadraticCurveTo(0, 0.45, -0.08, 0.5); c.lineTo(-0.15, 0.46); c.lineTo(-0.2, 0.55); c.lineTo(-0.29, 0.5); c.lineTo(-0.17, 0.3); c.closePath(); c.fill();
  c.strokeStyle = dark; c.lineWidth = 0.012; c.stroke(); c.beginPath(); c.moveTo(0, 0.01); c.lineTo(0, 0.47); c.stroke();
  c.fillStyle = '#fbfaf4'; for (const y of [0.1, 0.2, 0.3, 0.4]) { c.beginPath(); c.arc(0.02, y, 0.011, 0, TAU); c.fill(); }
  c.fillStyle = '#dca35c'; for (const x of [-0.13, 0.13]) c.fillRect(x - 0.015, -0.05, 0.03, 0.11);
}

/* Things: the backpack's camping kit (about 0.3 m, centred on (0, 0)), and the films' props (below). */
export const THINGS = {
  /* k88 · Leihladen: Anton's lending counter with the metal rail, the shelf behind it, and what people borrow.
     Standing things have their origin at the foot (or where they stand), small ones in the middle. */
  // the counter: 4.6 m wide, 1.02 m high; the rail runs along its front (its middle 0.72 m above the floor)
  theke(c) {
    const w = 4.6, x0 = -w / 2;
    c.fillStyle = 'rgba(40,24,10,.25)'; c.beginPath(); c.ellipse(0, 0.01, w / 2 + 0.05, 0.05, 0, 0, TAU); c.fill();
    c.fillStyle = '#8f5d35'; c.fillRect(x0 + 0.05, -0.96, w - 0.1, 0.96);
    for (let i = 0; i < 6; i++) { const x = x0 + 0.14 + i * 0.73; c.fillStyle = '#a56f42'; c.beginPath(); c.roundRect(x, -0.42, 0.67, 0.33, 0.03); c.fill(); c.strokeStyle = 'rgba(70,40,18,.45)'; c.lineWidth = 0.012; c.stroke(); }
    c.fillStyle = '#6d4526'; c.fillRect(x0 + 0.05, -0.06, w - 0.1, 0.06);
    c.fillStyle = '#c9955a'; c.beginPath(); c.roundRect(x0, -1.04, w, 0.09, 0.02); c.fill(); c.fillStyle = '#e0b57a'; c.fillRect(x0 + 0.01, -1.04, w - 0.02, 0.025); c.fillStyle = 'rgba(60,34,14,.35)'; c.fillRect(x0 + 0.05, -0.95, w - 0.1, 0.025);
    // the rail: a steel channel, screwed on
    const y = -0.9, h = 0.38, rx = -2.12, rw = 4.24, g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#dfe5ea'); g.addColorStop(0.1, '#9aa6b1'); g.addColorStop(0.16, '#56616c'); g.addColorStop(0.84, '#6b7783'); g.addColorStop(0.9, '#c3ccd4'); g.addColorStop(1, '#7f8b96');
    c.fillStyle = g; c.beginPath(); c.roundRect(rx, y, rw, h, 0.03); c.fill(); c.strokeStyle = 'rgba(30,38,46,.5)'; c.lineWidth = 0.01; c.stroke();
    c.fillStyle = '#eef2f5'; for (const x of [rx + 0.035, rx + rw - 0.035]) for (const q of [y + 0.03, y + h - 0.03]) { c.beginPath(); c.arc(x, q, 0.013, 0, TAU); c.fill(); }
  },
  // the lending shelf on the wall: 2.2 m wide, things stand on its board (the origin); its sign hangs under the board
  leihregal(c) {
    c.fillStyle = 'rgba(50,28,12,.18)'; c.fillRect(-1.08, 0.03, 2.2, 0.1);
    c.fillStyle = '#5e3b20'; for (const x of [-0.95, 0.95]) { c.beginPath(); c.moveTo(x - 0.03, 0.05); c.lineTo(x + 0.03, 0.05); c.lineTo(x + 0.03, 0.2); c.lineTo(x - 0.03, 0.16); c.fill(); }
    c.fillStyle = '#7a4f2c'; c.fillRect(-1.1, 0, 2.2, 0.06); c.fillStyle = '#a5713f'; c.fillRect(-1.1, 0, 2.2, 0.02);
  },
  // a stepladder, folded, 0.86 m
  leiter(c) {
    c.strokeStyle = '#8d98a3'; c.lineWidth = 0.035; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.1, -0.84); c.lineTo(-0.15, 0); c.moveTo(0.12, -0.84); c.lineTo(0.19, 0); c.stroke();
    c.strokeStyle = '#e2574c'; c.lineWidth = 0.045; c.beginPath(); c.moveTo(-0.11, -0.84); c.lineTo(-0.2, 0); c.moveTo(0.11, -0.84); c.lineTo(0.15, 0); c.stroke();
    c.strokeStyle = '#f0f3f5'; c.lineWidth = 0.035; for (let i = 0; i < 4; i++) { const y = -0.13 - i * 0.19, k = i * 0.017; c.beginPath(); c.moveTo(-0.175 + k, y); c.lineTo(0.135 - k * 0.5, y); c.stroke(); }
    c.fillStyle = '#c0392b'; c.beginPath(); c.roundRect(-0.15, -0.89, 0.3, 0.07, 0.02); c.fill(); c.lineCap = 'butt';
  },
  // a small lawnmower, 0.62 m long
  rasenmaeher(c) {
    c.strokeStyle = '#3f4850'; c.lineWidth = 0.025; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.13, -0.17); c.lineTo(-0.33, -0.55); c.lineTo(-0.42, -0.57); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = '#2f8f57'; c.beginPath(); c.moveTo(-0.24, -0.07); c.lineTo(-0.2, -0.19); c.quadraticCurveTo(0, -0.24, 0.2, -0.19); c.lineTo(0.28, -0.07); c.closePath(); c.fill(); c.fillStyle = '#23724a'; c.fillRect(-0.24, -0.09, 0.52, 0.035);
    c.fillStyle = '#3a434c'; c.beginPath(); c.roundRect(-0.09, -0.32, 0.2, 0.13, 0.03); c.fill(); c.fillStyle = '#f2c94c'; c.fillRect(-0.05, -0.34, 0.12, 0.03); c.fillStyle = '#c3ccd4'; c.fillRect(0.02, -0.28, 0.06, 0.02);
    for (const x of [-0.18, 0.2]) { c.fillStyle = '#23282e'; c.beginPath(); c.arc(x, -0.065, 0.068, 0, TAU); c.fill(); c.fillStyle = '#c3ccd4'; c.beginPath(); c.arc(x, -0.065, 0.028, 0, TAU); c.fill(); }
  },
  // a tray with screwdrivers
  schraubenzieher(c) {
    [['#d24a3a', -0.13, -0.16], ['#2f7fd1', -0.045, 0.02], ['#f2a33a', 0.05, 0.1], ['#2f8f57', 0.13, 0.2]].forEach(([col, x, a]) => { c.save(); c.translate(x, -0.06); c.rotate(a); c.fillStyle = '#aab4be'; c.fillRect(-0.008, -0.08, 0.016, 0.1); c.fillStyle = col; c.beginPath(); c.roundRect(-0.025, -0.2, 0.05, 0.13, 0.02); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-0.014, -0.19, 0.01, 0.1); c.restore(); });
    c.fillStyle = '#a5713f'; c.beginPath(); c.roundRect(-0.21, -0.1, 0.42, 0.1, 0.015); c.fill(); c.fillStyle = '#7a4f2c'; c.fillRect(-0.21, -0.03, 0.42, 0.03);
  },
  // a handful of wall plugs
  duebel(c) {
    [[-0.09, 0.02, -0.5], [0.0, -0.03, 0.15], [0.09, 0.02, 0.6], [-0.02, 0.05, 1.3]].forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#9aa6b1'; c.beginPath(); c.roundRect(-0.065, -0.02, 0.13, 0.04, 0.012); c.fill(); c.strokeStyle = '#5d6873'; c.lineWidth = 0.006; c.stroke(); for (const q of [-0.03, 0, 0.03]) { c.beginPath(); c.moveTo(q, -0.02); c.lineTo(q + 0.012, 0.02); c.stroke(); } c.fillStyle = '#5d6873'; c.fillRect(0.055, -0.024, 0.012, 0.048); c.restore(); });
  },
  schutzbrille(c) {
    c.strokeStyle = '#2a2f3a'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(-0.17, -0.01); c.quadraticCurveTo(-0.24, -0.02, -0.25, 0.05); c.moveTo(0.17, -0.01); c.quadraticCurveTo(0.24, -0.02, 0.25, 0.05); c.stroke();
    c.fillStyle = '#f2a33a'; c.beginPath(); c.roundRect(-0.18, -0.075, 0.36, 0.15, 0.06); c.fill(); c.fillStyle = '#bfe3f2'; for (const x of [-0.15, 0.015]) { c.beginPath(); c.roundRect(x, -0.05, 0.135, 0.1, 0.04); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 0.014; for (const x of [-0.12, 0.045]) { c.beginPath(); c.moveTo(x, 0.02); c.lineTo(x + 0.05, -0.03); c.stroke(); }
  },
  // the drill's charger with its cable
  ladegeraet(c) {
    c.strokeStyle = '#2a2f3a'; c.lineWidth = 0.018; c.beginPath(); c.moveTo(0.13, 0.05); c.bezierCurveTo(0.27, 0.07, 0.17, -0.08, 0.27, -0.06); c.stroke(); c.fillStyle = '#2a2f3a'; c.beginPath(); c.roundRect(0.255, -0.09, 0.06, 0.055, 0.012); c.fill(); c.fillStyle = '#c3ccd4'; c.fillRect(0.31, -0.082, 0.035, 0.01); c.fillRect(0.31, -0.054, 0.035, 0.01);
    c.fillStyle = '#3a434c'; c.beginPath(); c.moveTo(-0.17, 0.08); c.lineTo(-0.14, -0.04); c.lineTo(0.12, -0.04); c.lineTo(0.15, 0.08); c.closePath(); c.fill(); c.fillStyle = '#ff9a3c'; c.fillRect(-0.165, 0.045, 0.31, 0.02);
    c.fillStyle = '#23282e'; c.beginPath(); c.roundRect(-0.09, -0.12, 0.16, 0.09, 0.015); c.fill(); c.fillStyle = '#ff9a3c'; c.fillRect(-0.09, -0.1, 0.16, 0.02);
    c.fillStyle = '#7ee08a'; c.beginPath(); c.arc(0.105, 0.012, 0.014, 0, TAU); c.fill();
  },
  // a thumb with a big plaster
  daumen(c) {
    c.fillStyle = '#eab58e'; c.strokeStyle = '#b97f58'; c.lineWidth = 0.012; c.beginPath(); c.moveTo(-0.15, 0.2); c.lineTo(-0.15, 0.03); c.quadraticCurveTo(-0.13, -0.02, -0.07, -0.02); c.lineTo(-0.07, -0.16); c.quadraticCurveTo(-0.06, -0.24, 0.005, -0.24); c.quadraticCurveTo(0.075, -0.24, 0.075, -0.15); c.lineTo(0.07, -0.02); c.quadraticCurveTo(0.16, -0.01, 0.16, 0.05); c.lineTo(0.13, 0.2); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); for (const y of [0.05, 0.1, 0.15]) { c.moveTo(0.03, y); c.lineTo(0.14, y); } c.stroke();
    c.save(); c.translate(0.003, -0.13); c.rotate(-0.12); c.fillStyle = '#f7ead2'; c.beginPath(); c.roundRect(-0.095, -0.05, 0.19, 0.1, 0.035); c.fill(); c.strokeStyle = '#cdb58d'; c.lineWidth = 0.008; c.stroke(); c.fillStyle = '#fffdf8'; c.fillRect(-0.038, -0.042, 0.076, 0.084); c.fillStyle = '#cdb58d'; for (const x of [-0.07, 0.07]) for (const y of [-0.02, 0.02]) { c.beginPath(); c.arc(x, y, 0.006, 0, TAU); c.fill(); } c.restore();
  },
  hammer(c) { c.save(); c.rotate(0.6); c.fillStyle = '#b06a35'; c.beginPath(); c.roundRect(-0.022, -0.08, 0.044, 0.34, 0.015); c.fill(); c.fillStyle = '#59636d'; c.beginPath(); c.roundRect(-0.12, -0.16, 0.2, 0.09, 0.015); c.fill(); c.beginPath(); c.moveTo(0.08, -0.15); c.lineTo(0.17, -0.12); c.lineTo(0.08, -0.08); c.fill(); c.fillStyle = '#8b97a3'; c.fillRect(-0.12, -0.16, 0.035, 0.09); c.restore(); },
  schluessel(c) { c.strokeStyle = '#c9992e'; c.fillStyle = '#e0b23c'; c.lineWidth = 0.03; c.beginPath(); c.arc(-0.1, 0, 0.065, 0, TAU); c.stroke(); c.fillRect(-0.035, -0.018, 0.22, 0.036); c.fillRect(0.1, 0.01, 0.028, 0.055); c.fillRect(0.15, 0.01, 0.028, 0.045); },
  // a small wooden person with open hands (whoever gets something); the origin at the foot
  holzfigur(c) {
    c.fillStyle = 'rgba(40,24,10,.2)'; c.beginPath(); c.ellipse(0, 0, 0.12, 0.02, 0, 0, TAU); c.fill();
    c.strokeStyle = '#6d28d9'; c.lineWidth = 0.045; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.05, -0.2); c.lineTo(-0.13, -0.16); c.moveTo(0.05, -0.2); c.lineTo(0.17, -0.22); c.stroke(); c.lineCap = 'butt'; c.fillStyle = '#e8c79a'; for (const [x, y] of [[-0.14, -0.155], [0.185, -0.225]]) { c.beginPath(); c.arc(x, y, 0.026, 0, TAU); c.fill(); }
    c.fillStyle = '#7c3aed'; c.beginPath(); c.moveTo(-0.095, 0); c.quadraticCurveTo(-0.09, -0.26, 0, -0.26); c.quadraticCurveTo(0.09, -0.26, 0.095, 0); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(-0.05, -0.22, 0.02, 0.2);
    c.fillStyle = '#e8c79a'; c.beginPath(); c.arc(0, -0.335, 0.085, 0, TAU); c.fill(); c.fillStyle = '#7a4a28'; c.beginPath(); c.arc(0, -0.35, 0.087, Math.PI, TAU); c.fill(); c.fillStyle = '#2a2f3a'; for (const x of [-0.01, 0.045]) { c.beginPath(); c.arc(x, -0.33, 0.01, 0, TAU); c.fill(); } c.strokeStyle = '#8a4b2e'; c.lineWidth = 0.009; c.beginPath(); c.arc(0.018, -0.312, 0.028, 0.3, 2.6); c.stroke();
  },
  /* k86 · Satzklammer: the washing line. Standing things have their origin at the foot; what hangs has it where it hangs. */
  pfosten(c) {
    c.fillStyle = 'rgba(30,40,30,.18)'; c.beginPath(); c.ellipse(0, 0.01, 0.13, 0.03, 0, 0, TAU); c.fill();
    c.fillStyle = '#8a5a34'; c.beginPath(); c.roundRect(-0.04, -1.16, 0.08, 1.17, 0.015); c.fill();
    c.fillStyle = '#a8733f'; c.fillRect(-0.04, -1.15, 0.03, 1.14); c.beginPath(); c.roundRect(-0.17, -1.13, 0.34, 0.06, 0.015); c.fill();
    c.fillStyle = '#5b3a1e'; c.beginPath(); c.arc(0, -1.02, 0.018, 0, TAU); c.fill();
  },
  // the rope: 5.3 m to the right of its origin, sagging a little
  seil(c) { c.strokeStyle = '#6b5a45'; c.lineWidth = 0.028; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(2.65, 0.07, 5.3, 0); c.stroke(); c.strokeStyle = '#e9dcc3'; c.lineWidth = 0.014; c.stroke(); },
  // the bedsheet, hung at its top left corner (it swings around the first peg)
  laken(c) {
    const w = 2.26, h = 0.52;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(w / 2, 0.06, w, 0); c.lineTo(w - 0.02, h - 0.02); c.bezierCurveTo(w * 0.8, h + 0.05, w * 0.7, h - 0.04, w * 0.5, h + 0.01); c.bezierCurveTo(w * 0.3, h + 0.05, w * 0.18, h - 0.04, 0.02, h); c.closePath();
    c.fillStyle = '#fbfaf4'; c.fill(); c.strokeStyle = '#a9b7c4'; c.lineWidth = 0.02; c.stroke(); c.save(); c.clip();
    c.fillStyle = '#cfe0ee'; c.fillRect(0, h - 0.1, w, 0.035); c.fillRect(0, h - 0.05, w, 0.015);
    c.fillStyle = 'rgba(120,140,165,.13)'; for (const x of [0.28, 0.86, 1.42, 1.95]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 0.07, 0); c.lineTo(x + 0.13, h + 0.05); c.lineTo(x - 0.03, h + 0.05); c.closePath(); c.fill(); }
    c.restore();
  },
  // a wooden clothes peg on the rope: two legs, a steel spring
  klammer(c) {
    for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.fillStyle = s < 0 ? '#c98a45' : '#dca35c'; c.beginPath(); c.moveTo(0.004, -0.02); c.lineTo(0.05, -0.13); c.lineTo(0.075, -0.12); c.lineTo(0.045, 0.02); c.lineTo(0.04, 0.12); c.lineTo(0.008, 0.12); c.closePath(); c.fill(); c.strokeStyle = '#8a5a2b'; c.lineWidth = 0.008; c.stroke(); c.restore(); }
    c.strokeStyle = '#68737d'; c.lineWidth = 0.014; c.beginPath(); c.moveTo(-0.048, -0.02); c.lineTo(0.048, -0.02); c.moveTo(-0.046, 0.002); c.lineTo(0.046, 0.002); c.stroke();
  },
  hemdblau(c) { hemd(c, '#3f7fc0', '#2f639a'); },
  hemdrot(c) { hemd(c, '#d25b44', '#a8402e'); },
  waeschekorb(c) {
    c.fillStyle = 'rgba(30,40,30,.16)'; c.beginPath(); c.ellipse(0, 0.01, 0.31, 0.035, 0, 0, TAU); c.fill();
    c.fillStyle = '#fbfaf4'; c.beginPath(); c.ellipse(-0.1, -0.27, 0.15, 0.09, -0.2, 0, TAU); c.fill(); c.fillStyle = '#8fb8d8'; c.beginPath(); c.ellipse(0.11, -0.27, 0.14, 0.08, 0.2, 0, TAU); c.fill();
    c.fillStyle = '#c9985a'; c.beginPath(); c.moveTo(-0.3, -0.26); c.lineTo(0.3, -0.26); c.lineTo(0.24, 0); c.lineTo(-0.24, 0); c.closePath(); c.fill();
    c.save(); c.clip(); c.strokeStyle = '#a67639'; c.lineWidth = 0.012; for (let y = -0.21; y < 0; y += 0.05) { c.beginPath(); c.moveTo(-0.3, y); c.lineTo(0.3, y); c.stroke(); } for (let x = -0.27; x < 0.3; x += 0.09) { c.beginPath(); c.moveTo(x, -0.26); c.lineTo(x * 0.8, 0); c.stroke(); } c.restore();
    c.fillStyle = '#b5813f'; c.beginPath(); c.roundRect(-0.32, -0.29, 0.64, 0.045, 0.02); c.fill();
  },
  // k87 · Sturm am Bahnhof: weiche
  weiche(c) { c.strokeStyle='#73817e';c.lineWidth=.035;c.beginPath();c.moveTo(-.26,-.04);c.lineTo(.26,-.04);c.moveTo(-.25,-.12);c.lineTo(.25,-.12);c.moveTo(-.08,-.12);c.lineTo(.25,-.28);c.stroke();c.strokeStyle='#394745';c.lineWidth=.025;c.beginPath();c.moveTo(0,-.1);c.lineTo(.07,-.38);c.stroke();c.fillStyle='#d4553d';c.beginPath();c.arc(.07,-.38,.04,0,TAU);c.fill(); },
  // k87 · Sturm am Bahnhof: kupplung
  kupplung(c) { c.lineCap='round';for(const [w,k] of [[.07,'#232b30'],[.042,'#f2a03d']]){c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(-.1,0);c.lineTo(.03,0);c.arc(.03,-.06,.06,Math.PI/2,-Math.PI*.8,true);c.stroke();} },
  // k87 · Sturm am Bahnhof: stellwerk
  stellwerk(c) { c.fillStyle='#bd9d72';c.fillRect(-.3,-.38,.6,.38);c.fillStyle='#79533d';c.beginPath();c.moveTo(-.36,-.38);c.lineTo(0,-.7);c.lineTo(.36,-.38);c.closePath();c.fill();c.fillStyle='#9ec4c6';for(const x of [-.19,.05])c.fillRect(x,-.31,.14,.12);c.strokeStyle='#364849';c.lineWidth=.035;c.beginPath();c.moveTo(.25,-.1);c.lineTo(.4,-.4);c.stroke();c.fillStyle='#d25b44';c.beginPath();c.arc(.4,-.4,.04,0,TAU);c.fill(); },
  // k87 · Sturm am Bahnhof: pappbecher
  pappbecher(c) { c.fillStyle='#e6dbca';c.beginPath();c.moveTo(-.065,-.19);c.lineTo(.065,-.19);c.lineTo(.05,0);c.lineTo(-.05,0);c.closePath();c.fill();c.fillStyle='#8e7763';c.fillRect(-.07,-.21,.14,.035);c.fillStyle='#c6ae8d';c.fillRect(-.055,-.13,.11,.06); },
  // k87 · Sturm am Bahnhof: laptop
  laptop(c) { c.fillStyle='#34424b';c.beginPath();c.roundRect(-.18,-.27,.36,.24,.015);c.fill();c.fillStyle='#a9c5cc';c.fillRect(-.16,-.25,.32,.19);c.fillStyle='#64838b';for(let i=0;i<4;i++)c.fillRect(-.14,-.22+i*.035,.23-(i%2)*.06,.008);c.fillStyle='#8c9ca4';c.beginPath();c.moveTo(-.18,-.03);c.lineTo(.18,-.03);c.lineTo(.23,0);c.lineTo(-.23,0);c.fill(); },
  // k87 · Sturm am Bahnhof: aktentasche
  aktentasche(c) { c.fillStyle='#81532f';c.beginPath();c.roundRect(-.24,-.35,.48,.31,.035);c.fill();c.strokeStyle='#543820';c.lineWidth=.025;c.beginPath();c.arc(0,-.35,.09,Math.PI,0);c.stroke();c.fillStyle='#b08a54';c.fillRect(-.025,-.2,.05,.04); },
  // k87 · Sturm am Bahnhof: schirmkaputt
  schirmkaputt(c) { c.strokeStyle='#30363b';c.lineWidth=.025;c.lineCap='round';c.beginPath();c.moveTo(0,-.7);c.lineTo(0,-.1);c.quadraticCurveTo(0,.04,.11,.02);c.moveTo(-.35,-.75);c.lineTo(0,-.52);c.lineTo(.35,-.75);c.stroke();c.fillStyle='#303b45';c.beginPath();c.moveTo(-.35,-.75);c.quadraticCurveTo(-.22,-.45,0,-.52);c.quadraticCurveTo(.22,-.45,.35,-.75);c.lineTo(.19,-.65);c.lineTo(0,-.58);c.lineTo(-.2,-.65);c.closePath();c.fill(); },
  // k87 · Sturm am Bahnhof: schirm
  schirm(c) { c.strokeStyle='#30363b';c.lineWidth=.035;c.lineCap='round';c.beginPath();c.moveTo(0,-.84);c.lineTo(0,-.1);c.quadraticCurveTo(0,.04,.11,.02);c.stroke();c.fillStyle='#252d35';c.beginPath();c.moveTo(0,-.9);c.lineTo(-.1,-.36);c.lineTo(0,-.28);c.lineTo(.1,-.36);c.closePath();c.fill(); },
  schlafsack(c) { c.fillStyle = '#d2453b'; c.beginPath(); c.roundRect(-0.2, -0.1, 0.4, 0.2, 0.1); c.fill(); c.strokeStyle = '#a3332b'; c.lineWidth = 0.015; for (const x of [-0.08, 0.06]) { c.beginPath(); c.moveTo(x, -0.1); c.lineTo(x, 0.1); c.stroke(); } c.fillStyle = '#f2c94c'; c.beginPath(); c.ellipse(0.2, 0, 0.03, 0.1, 0, 0, TAU); c.fill(); },
  zelt(c) { c.fillStyle = '#4f8a52'; c.beginPath(); c.moveTo(-0.22, 0.12); c.lineTo(0, -0.16); c.lineTo(0.22, 0.12); c.fill(); c.fillStyle = '#2f5d34'; c.beginPath(); c.moveTo(-0.05, 0.12); c.lineTo(0, 0.0); c.lineTo(0.05, 0.12); c.fill(); c.strokeStyle = '#7a4a2a'; c.lineWidth = 0.012; c.beginPath(); c.moveTo(0, -0.16); c.lineTo(0, -0.22); c.stroke(); },
  taschenlampe(c) { c.fillStyle = '#3d4f6b'; c.beginPath(); c.roundRect(-0.18, -0.045, 0.26, 0.09, 0.02); c.fill(); c.fillStyle = '#59636d'; c.beginPath(); c.moveTo(0.08, -0.06); c.lineTo(0.17, -0.08); c.lineTo(0.17, 0.08); c.lineTo(0.08, 0.06); c.fill(); c.fillStyle = 'rgba(255,240,170,.55)'; c.beginPath(); c.moveTo(0.17, -0.07); c.lineTo(0.32, -0.15); c.lineTo(0.32, 0.15); c.lineTo(0.17, 0.07); c.fill(); c.fillStyle = '#f2c94c'; c.fillRect(-0.06, -0.015, 0.05, 0.03); },
  schuhe(c) { for (const dx of [-0.11, 0.07]) { c.fillStyle = '#8a5228'; c.beginPath(); c.moveTo(dx - 0.06, -0.12); c.lineTo(dx + 0.03, -0.12); c.lineTo(dx + 0.04, 0.02); c.lineTo(dx + 0.12, 0.05); c.lineTo(dx + 0.12, 0.1); c.lineTo(dx - 0.07, 0.1); c.closePath(); c.fill(); c.fillStyle = '#3a2a1a'; c.fillRect(dx - 0.07, 0.08, 0.19, 0.03); c.strokeStyle = '#f2c94c'; c.lineWidth = 0.008; for (const y of [-0.08, -0.04, 0]) { c.beginPath(); c.moveTo(dx - 0.04, y); c.lineTo(dx + 0.02, y); c.stroke(); } } },
  hut(c) { c.fillStyle = '#7a5434'; c.beginPath(); c.ellipse(0, 0.06, 0.22, 0.05, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-0.12, 0.06); c.quadraticCurveTo(-0.12, -0.12, 0, -0.12); c.quadraticCurveTo(0.12, -0.12, 0.12, 0.06); c.fill(); c.fillStyle = '#d2453b'; c.fillRect(-0.12, 0.0, 0.24, 0.035); c.fillStyle = '#4f8a52'; c.beginPath(); c.ellipse(0.08, -0.02, 0.025, 0.06, 0.6, 0, TAU); c.fill(); },
  kompass(c) { c.fillStyle = '#c9d2da'; c.beginPath(); c.arc(0, 0, 0.13, 0, TAU); c.fill(); c.fillStyle = '#fdf7ec'; c.beginPath(); c.arc(0, 0, 0.1, 0, TAU); c.fill(); c.fillStyle = '#d2453b'; c.beginPath(); c.moveTo(0, -0.08); c.lineTo(0.025, 0); c.lineTo(-0.025, 0); c.fill(); c.fillStyle = '#3d4f6b'; c.beginPath(); c.moveTo(0, 0.08); c.lineTo(0.025, 0); c.lineTo(-0.025, 0); c.fill(); },
  /* Props for the films (requisiten.js: steps prop, move), in metres. Things that stand have their origin at their
     foot (y up is negative); things that float have it in their middle. */
  // a white work glove, palm to us, thumb to the right (the "invisible hands" of the passive)
  handschuh(c) {
    c.fillStyle = '#fbfbf6'; c.strokeStyle = '#b9c6d3'; c.lineWidth = 0.008; c.lineJoin = 'round';
    [[-0.055, 0.075], [-0.02, 0.092], [0.015, 0.086], [0.05, 0.07]].forEach(([x, h]) => { c.beginPath(); c.roundRect(x - 0.015, -0.05 - h, 0.03, h + 0.03, 0.015); c.fill(); c.stroke(); });
    c.save(); c.translate(0.07, -0.015); c.rotate(0.75); c.beginPath(); c.roundRect(-0.016, -0.075, 0.032, 0.085, 0.016); c.fill(); c.stroke(); c.restore();
    c.beginPath(); c.roundRect(-0.075, -0.06, 0.145, 0.1, 0.03); c.fill(); c.stroke();
    c.fillStyle = '#e9eef3'; c.beginPath(); c.roundRect(-0.07, 0.03, 0.135, 0.07, 0.015); c.fill(); c.stroke();
    c.strokeStyle = '#9fb3c8'; c.lineWidth = 0.006; c.beginPath(); c.moveTo(-0.065, 0.05); c.lineTo(0.06, 0.05); c.moveTo(-0.065, 0.075); c.lineTo(0.06, 0.075); c.stroke();
  },
  // Lena's bicycle, standing (origin on the floor between the wheels)
  fahrrad(c) {
    const R = 0.33, wx = 0.52, wy = -0.34;
    for (const x of [-wx, wx]) {
      c.strokeStyle = '#2a2f3a'; c.lineWidth = 0.045; c.beginPath(); c.arc(x, wy, R, 0, TAU); c.stroke();
      c.strokeStyle = '#a3acb5'; c.lineWidth = 0.008; for (let k = 0; k < 10; k++) { const a = (k * TAU) / 10; c.beginPath(); c.moveTo(x, wy); c.lineTo(x + Math.cos(a) * R * 0.93, wy + Math.sin(a) * R * 0.93); c.stroke(); }
      c.fillStyle = '#59636d'; c.beginPath(); c.arc(x, wy, 0.035, 0, TAU); c.fill();
    }
    c.strokeStyle = '#8b97a3'; c.lineWidth = 0.014; c.beginPath(); c.moveTo(-0.02, -0.38); c.lineTo(-wx, wy - 0.03); c.moveTo(-0.02, -0.32); c.lineTo(-wx, wy + 0.03); c.stroke();   // the chain
    c.strokeStyle = '#9b5fb5'; c.lineWidth = 0.042; c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-wx, wy); c.lineTo(-0.02, -0.35); c.lineTo(-0.2, -0.8); c.closePath(); c.moveTo(-0.02, -0.35); c.lineTo(0.37, -0.79); c.lineTo(-0.2, -0.8); c.moveTo(0.37, -0.79); c.lineTo(wx, wy); c.stroke();
    c.fillStyle = '#8b97a3'; c.beginPath(); c.arc(-0.02, -0.35, 0.065, 0, TAU); c.fill();
    c.strokeStyle = '#2a2f3a'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(-0.02, -0.35); c.lineTo(0.08, -0.25); c.stroke(); c.fillRect(0.05, -0.27, 0.08, 0.03);
    c.strokeStyle = '#59636d'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(-0.2, -0.8); c.lineTo(-0.24, -0.92); c.moveTo(0.37, -0.79); c.lineTo(0.35, -0.97); c.moveTo(0.27, -0.98); c.lineTo(0.45, -0.97); c.stroke();
    c.fillStyle = '#2a2f3a'; c.beginPath(); c.ellipse(-0.25, -0.94, 0.11, 0.03, 0, 0, TAU); c.fill();
    c.strokeStyle = '#d2453b'; c.lineWidth = 0.014; c.beginPath(); c.moveTo(0.4, -0.97); c.lineTo(0.47, -0.91); c.stroke();                   // the brake lever
    c.fillStyle = '#f2c94c'; c.beginPath(); c.arc(0.47, -0.84, 0.03, 0, TAU); c.fill();                                                     // the lamp
  },
  // a bicycle tyre (the size of the bicycle's wheel), slightly squashed: flat
  reifen(c) { c.strokeStyle = '#1f232b'; c.lineWidth = 0.055; c.beginPath(); c.ellipse(0, 0.02, 0.335, 0.31, 0, 0, TAU); c.stroke(); c.strokeStyle = '#3d4450'; c.lineWidth = 0.012; c.beginPath(); c.ellipse(0, 0.02, 0.31, 0.285, 0, 0, TAU); c.stroke(); },
  // a tyre patch
  flicken(c) { c.fillStyle = '#e8873a'; c.beginPath(); c.roundRect(-0.045, -0.045, 0.09, 0.09, 0.02); c.fill(); c.strokeStyle = '#b8651f'; c.lineWidth = 0.008; c.stroke(); },
  // an oil can with a long spout (the spout to the right)
  oelkanne(c) {
    c.fillStyle = '#4f8a52'; c.beginPath(); c.moveTo(-0.08, 0.06); c.lineTo(0.08, 0.06); c.lineTo(0.06, -0.04); c.lineTo(-0.06, -0.04); c.closePath(); c.fill();
    c.fillStyle = '#3d6e40'; c.beginPath(); c.ellipse(0, -0.04, 0.06, 0.02, 0, 0, TAU); c.fill();
    c.strokeStyle = '#8b97a3'; c.lineWidth = 0.014; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.02, -0.05); c.lineTo(0.17, -0.13); c.stroke();
    c.strokeStyle = '#3d6e40'; c.lineWidth = 0.014; c.beginPath(); c.arc(-0.085, 0.0, 0.04, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
    c.fillStyle = '#f2c94c'; c.beginPath(); c.arc(0.175, -0.13, 0.012, 0, TAU); c.fill();
  },
  // a coffee mug
  tasse(c) {
    c.strokeStyle = '#2f7fd1'; c.lineWidth = 0.016; c.beginPath(); c.arc(0.055, 0.0, 0.03, -1.3, 1.3); c.stroke();
    c.fillStyle = '#2f7fd1'; c.beginPath(); c.roundRect(-0.05, -0.055, 0.1, 0.11, 0.015); c.fill();
    c.fillStyle = '#6b4226'; c.beginPath(); c.ellipse(0, -0.05, 0.043, 0.01, 0, 0, TAU); c.fill(); c.fillStyle = '#fffcf6'; c.fillRect(-0.035, -0.02, 0.07, 0.012);
  },
  // a woodworking plane (sole down, the front to the right)
  hobel(c) {
    c.fillStyle = '#b06a35'; c.beginPath(); c.moveTo(-0.16, 0.04); c.lineTo(0.16, 0.04); c.lineTo(0.15, -0.03); c.lineTo(-0.14, -0.035); c.closePath(); c.fill();
    c.fillStyle = '#59636d'; c.fillRect(-0.16, 0.035, 0.32, 0.015);
    c.fillStyle = '#8b97a3'; c.beginPath(); c.moveTo(-0.02, -0.03); c.lineTo(0.02, -0.03); c.lineTo(0.05, 0.04); c.lineTo(0.01, 0.04); c.closePath(); c.fill();
    c.fillStyle = '#7a4a2a'; c.beginPath(); c.arc(0.11, -0.05, 0.03, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-0.13, -0.03); c.quadraticCurveTo(-0.15, -0.12, -0.08, -0.12); c.lineTo(-0.05, -0.03); c.closePath(); c.fill();
  },
  // a curly wood shaving
  span(c) { c.strokeStyle = '#e9c48c'; c.lineWidth = 0.018; c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < 3.4 * Math.PI; a += 0.2) { const r = 0.012 + a * 0.006; const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.8; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); },
  // a small house: the workshop's roof (origin on the ground); the timeline shows it in May, today and soon
  dach(c) {
    c.fillStyle = '#c99a5b'; c.fillRect(-0.48, -0.5, 0.96, 0.5); c.fillStyle = 'rgba(90,55,30,.25)'; for (let i = 0; i < 6; i++) c.fillRect(-0.48 + i * 0.16, -0.5, 0.012, 0.5);
    c.fillStyle = '#7a4a2a'; c.fillRect(-0.1, -0.32, 0.2, 0.32); c.fillStyle = '#d8eef8'; c.fillRect(0.2, -0.38, 0.17, 0.14); c.fillRect(-0.37, -0.38, 0.17, 0.14);
    c.fillStyle = '#b5543a'; c.beginPath(); c.moveTo(-0.62, -0.48); c.lineTo(0, -1.0); c.lineTo(0.62, -0.48); c.closePath(); c.fill();
    c.strokeStyle = '#8f3d28'; c.lineWidth = 0.014; for (let i = 1; i < 5; i++) { const y = -0.48 - i * 0.1, w = 0.62 * (1 - i * 0.1 / 0.52); c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#6d4526'; c.fillRect(-0.66, -0.5, 1.32, 0.04);
  },
  // a grey rain cloud
  wolke(c) {
    c.strokeStyle = '#7aa6c9'; c.lineWidth = 0.014; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = -0.22 + i * 0.09; c.beginPath(); c.moveTo(x, 0.1); c.lineTo(x - 0.03, 0.2); c.stroke(); }
    c.fillStyle = '#8d97a3'; for (const [x, y, r] of [[-0.18, 0.02, 0.1], [-0.04, -0.06, 0.14], [0.13, -0.01, 0.12], [0.26, 0.04, 0.08], [0.03, 0.05, 0.1]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  },
  // an envelope
  brief(c) { c.fillStyle = '#fffdf6'; c.fillRect(-0.1, -0.065, 0.2, 0.13); c.strokeStyle = '#b9b2a2'; c.lineWidth = 0.008; c.strokeRect(-0.1, -0.065, 0.2, 0.13); c.beginPath(); c.moveTo(-0.1, -0.065); c.lineTo(0, 0.01); c.lineTo(0.1, -0.065); c.stroke(); c.fillStyle = '#d2453b'; c.fillRect(0.055, -0.05, 0.03, 0.035); },
  // a round cake on a plate
  kuchen(c) {
    c.fillStyle = '#e2e8ee'; c.beginPath(); c.ellipse(0, 0.07, 0.2, 0.035, 0, 0, TAU); c.fill();
    c.fillStyle = '#c98a4b'; c.beginPath(); c.roundRect(-0.15, -0.06, 0.3, 0.13, 0.02); c.fill(); c.fillStyle = '#a86f38'; c.fillRect(-0.15, 0.0, 0.3, 0.015);
    c.fillStyle = '#fdf1e0'; c.beginPath(); c.ellipse(0, -0.06, 0.15, 0.03, 0, 0, TAU); c.fill();
    c.fillStyle = '#d2453b'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-0.1 + i * 0.05, -0.07, 0.014, 0, TAU); c.fill(); }
  },
  // a speaker's lectern with two microphones (origin on the floor)
  pult(c) {
    c.fillStyle = '#3d4f6b'; c.beginPath(); c.moveTo(-0.2, 0); c.lineTo(0.2, 0); c.lineTo(0.16, -0.95); c.lineTo(-0.16, -0.95); c.closePath(); c.fill();
    c.fillStyle = '#2c3a52'; c.beginPath(); c.moveTo(-0.27, -0.92); c.lineTo(0.27, -0.92); c.lineTo(0.23, -1.04); c.lineTo(-0.23, -1.04); c.closePath(); c.fill();
    c.fillStyle = '#f2c94c'; c.beginPath(); c.arc(0, -0.55, 0.07, 0, TAU); c.fill(); c.fillStyle = '#3d4f6b'; c.beginPath(); c.arc(0, -0.55, 0.045, 0, TAU); c.fill();
    c.strokeStyle = '#2a2f3a'; c.lineWidth = 0.014; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 0.06, -1.03); c.quadraticCurveTo(s * 0.1, -1.15, s * 0.05, -1.22); c.stroke(); c.fillStyle = '#2a2f3a'; c.beginPath(); c.ellipse(s * 0.05, -1.24, 0.025, 0.035, 0, 0, TAU); c.fill(); }
  },
  // a camera flash: a white starburst
  blitz(c) { c.fillStyle = '#fffbe6'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i * TAU) / 16, r = i % 2 ? 0.05 : 0.16; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 0.045, 0, TAU); c.fill(); },
  // a paper plane with big quotation marks on its wing (someone's words, passed on), nose to the right
  papierflieger(c) {
    c.fillStyle = '#fffdf6'; c.strokeStyle = '#b9b2a2'; c.lineWidth = 0.008; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(0.2, 0); c.lineTo(-0.18, -0.12); c.lineTo(-0.08, 0.0); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#efe9dc'; c.beginPath(); c.moveTo(0.2, 0); c.lineTo(-0.08, 0.0); c.lineTo(-0.14, 0.08); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#3f6fa0'; for (const x of [-0.09, -0.04]) { c.beginPath(); c.arc(x, -0.06, 0.016, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x + 0.012, -0.055); c.quadraticCurveTo(x + 0.012, -0.02, x - 0.012, -0.015); c.lineTo(x, -0.05); c.fill(); }
  },
  // a mobile phone
  handy(c) { c.fillStyle = '#2a2f3a'; c.beginPath(); c.roundRect(-0.04, -0.075, 0.08, 0.15, 0.012); c.fill(); c.fillStyle = '#8fc3ea'; c.fillRect(-0.032, -0.06, 0.064, 0.115); c.fillStyle = '#4f8a52'; c.beginPath(); c.arc(0, 0.035, 0.012, 0, TAU); c.fill(); },
  // a cordless drill, the bit to the right
  bohrer(c) {
    c.fillStyle = '#8b97a3'; c.fillRect(0.12, -0.012, 0.1, 0.024); c.fillStyle = '#59636d'; c.fillRect(0.08, -0.03, 0.05, 0.06);
    c.fillStyle = '#f2994a'; c.beginPath(); c.roundRect(-0.12, -0.05, 0.21, 0.09, 0.03); c.fill();
    c.fillStyle = '#2a2f3a'; c.beginPath(); c.moveTo(-0.07, 0.03); c.lineTo(-0.02, 0.03); c.lineTo(-0.04, 0.16); c.lineTo(-0.1, 0.16); c.closePath(); c.fill(); c.fillRect(-0.12, 0.15, 0.11, 0.04);
  },
  // a board with a hole in it
  brett(c) { c.fillStyle = '#e0b57a'; c.fillRect(-0.4, -0.04, 0.8, 0.08); c.fillStyle = '#c99a5b'; c.fillRect(-0.4, 0.025, 0.8, 0.015); c.fillStyle = '#5b3b26'; c.beginPath(); c.ellipse(0.12, -0.005, 0.022, 0.018, 0, 0, TAU); c.fill(); },
  // a newspaper (the headline is the scene's own text, on a word prop)
  zeitung(c) {
    c.fillStyle = '#fbf8ef'; c.fillRect(-0.22, -0.15, 0.44, 0.3); c.strokeStyle = '#c9c0ad'; c.lineWidth = 0.006; c.strokeRect(-0.22, -0.15, 0.44, 0.3);
    c.fillStyle = '#2a2f3a'; c.fillRect(-0.19, -0.12, 0.38, 0.04); c.fillStyle = '#cfd8e3'; c.fillRect(-0.19, -0.06, 0.15, 0.17);
    c.fillStyle = '#b9b2a2'; for (let i = 0; i < 7; i++) c.fillRect(-0.02, -0.06 + i * 0.025, 0.21, 0.01);
  },
  // a football
  fussball(c) {
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 0.11, 0, TAU); c.fill(); c.strokeStyle = '#2a2f3a'; c.lineWidth = 0.008; c.stroke();
    c.fillStyle = '#2a2f3a'; const pent = (x, y, r) => { c.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU) / 5; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); c.fill(); };
    pent(0, 0, 0.035); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU) / 5; pent(Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0.025); }
  },
  // a plate with a slice of cake
  teller(c) { c.fillStyle = '#e2e8ee'; c.beginPath(); c.ellipse(0, 0.02, 0.1, 0.022, 0, 0, TAU); c.fill(); c.fillStyle = '#c98a4b'; c.beginPath(); c.moveTo(-0.05, 0.015); c.lineTo(0.06, 0.015); c.lineTo(0.06, -0.035); c.closePath(); c.fill(); c.fillStyle = '#fdf1e0'; c.beginPath(); c.moveTo(-0.05, 0.015); c.lineTo(0.06, -0.035); c.lineTo(0.06, -0.045); c.closePath(); c.fill(); },
  // the lake ferry, facing right (origin on the waterline below its middle): a white hull, a cabin, a funnel
  faehre(c) {
    c.fillStyle = '#2f4a6b'; c.beginPath(); c.moveTo(-1.55, -0.42); c.lineTo(1.45, -0.42); c.lineTo(1.75, -0.6); c.lineTo(1.6, -0.12); c.lineTo(1.3, 0.04); c.lineTo(-1.35, 0.04); c.lineTo(-1.55, -0.18); c.closePath(); c.fill();
    c.fillStyle = '#f7f4ec'; c.fillRect(-1.5, -0.62, 2.95, 0.22); c.fillStyle = '#d2453b'; c.fillRect(-1.5, -0.44, 3.0, 0.05);
    c.fillStyle = '#f7f4ec'; c.beginPath(); c.roundRect(-1.0, -1.25, 1.9, 0.65, 0.06); c.fill(); c.strokeStyle = '#c9c3b5'; c.lineWidth = 0.02; c.stroke();
    c.fillStyle = '#8fc3ea'; for (let i = 0; i < 6; i++) { c.beginPath(); c.roundRect(-0.88 + i * 0.3, -1.12, 0.2, 0.2, 0.04); c.fill(); }
    c.fillStyle = '#d2453b'; c.fillRect(0.98, -1.55, 0.2, 0.32); c.fillStyle = '#2a2f3a'; c.fillRect(0.98, -1.58, 0.2, 0.06);
    c.strokeStyle = '#59636d'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(-1.45, -0.62); c.lineTo(-1.45, -0.9); c.lineTo(-1.05, -0.9); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(-1.6, 0.06); c.quadraticCurveTo(-1.9, 0.0, -2.2, 0.07); c.moveTo(1.4, 0.06); c.quadraticCurveTo(1.7, 0.02, 1.9, 0.08); c.stroke();
  },
  // a red wooden rowing boat with two oars (origin on the waterline below its middle); people sit in it
  ruderboot(c) {
    c.strokeStyle = '#8a5a33'; c.lineWidth = 0.035; c.lineCap = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-0.15, -0.5); c.lineTo(-0.15 + s * 0.55, 0.12); c.stroke(); c.fillStyle = '#a06a3d'; c.beginPath(); c.ellipse(-0.15 + s * 0.6, 0.15, 0.1, 0.035, s * 0.9, 0, TAU); c.fill(); }
    c.fillStyle = '#b8432f'; c.beginPath(); c.moveTo(-1.25, -0.52); c.lineTo(1.2, -0.52); c.quadraticCurveTo(1.32, -0.5, 1.4, -0.66); c.quadraticCurveTo(1.25, -0.05, 0.9, 0.03); c.lineTo(-0.95, 0.03); c.quadraticCurveTo(-1.25, -0.05, -1.3, -0.62); c.closePath(); c.fill();
    c.fillStyle = '#d8573f'; c.fillRect(-1.24, -0.55, 2.5, 0.08); c.fillStyle = '#8f3424'; c.fillRect(-1.0, -0.22, 2.0, 0.035);
    c.fillStyle = '#f2e4c4'; c.fillRect(-1.22, -0.58, 2.46, 0.04);
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(0, 0.06, 1.25, 0.045, 0, 0, TAU); c.fill();
  },
  // a present with a ribbon
  geschenk(c) {
    c.fillStyle = '#2f7fd1'; c.fillRect(-0.15, -0.12, 0.3, 0.24); c.fillStyle = '#f2c94c'; c.fillRect(-0.025, -0.12, 0.05, 0.24); c.fillRect(-0.15, -0.02, 0.3, 0.04);
    c.strokeStyle = '#f2c94c'; c.lineWidth = 0.02; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.05, -0.15, 0.05, 0.03, s * 0.5, 0, TAU); c.stroke(); }
  },
  // a giant eraser (pink, with its blue end), tilted
  radierer(c) {
    c.save(); c.rotate(-0.35); c.fillStyle = '#f19cb0'; c.beginPath(); c.roundRect(-0.3, -0.12, 0.6, 0.24, 0.04); c.fill();
    c.fillStyle = '#4a7fc4'; c.beginPath(); c.roundRect(0.08, -0.12, 0.22, 0.24, [0, 0.04, 0.04, 0]); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-0.28, -0.1, 0.56, 0.05); c.restore();
  },
  // a padlock
  schloss(c) {
    c.strokeStyle = '#8b97a3'; c.lineWidth = 0.025; c.beginPath(); c.arc(0, -0.06, 0.055, Math.PI, TAU); c.lineTo(0.055, 0.0); c.moveTo(-0.055, -0.06); c.lineTo(-0.055, 0.0); c.stroke();
    c.fillStyle = '#d9a72e'; c.beginPath(); c.roundRect(-0.085, -0.01, 0.17, 0.13, 0.02); c.fill(); c.fillStyle = '#6b4c10'; c.beginPath(); c.arc(0, 0.045, 0.018, 0, TAU); c.fill(); c.fillRect(-0.007, 0.05, 0.014, 0.04);
  },
  // scissors, open
  schere(c) {
    c.strokeStyle = '#d2453b'; c.lineWidth = 0.025; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(-0.13, s * 0.06, 0.05, 0.035, 0, 0, TAU); c.stroke(); }
    c.fillStyle = '#c9d2da'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-0.09, s * 0.05); c.lineTo(0.18, -s * 0.05); c.lineTo(0.18, -s * 0.03); c.lineTo(-0.08, s * 0.025); c.closePath(); c.fill(); }
    c.fillStyle = '#59636d'; c.beginPath(); c.arc(0.0, 0.0, 0.015, 0, TAU); c.fill();
  },
  // a calendar page with a summer sun (no words)
  kalender(c) {
    c.fillStyle = '#fffdf6'; c.fillRect(-0.16, -0.18, 0.32, 0.36); c.strokeStyle = '#c9c0ad'; c.lineWidth = 0.006; c.strokeRect(-0.16, -0.18, 0.32, 0.36);
    c.fillStyle = '#d2453b'; c.fillRect(-0.16, -0.18, 0.32, 0.08); c.fillStyle = '#59636d'; for (const x of [-0.08, 0.08]) { c.beginPath(); c.arc(x, -0.18, 0.015, 0, TAU); c.fill(); }
    c.fillStyle = '#f2c94c'; c.beginPath(); c.arc(0, 0.04, 0.06, 0, TAU); c.fill(); c.strokeStyle = '#f2c94c'; c.lineWidth = 0.012; for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; c.beginPath(); c.moveTo(Math.cos(a) * 0.08, 0.04 + Math.sin(a) * 0.08); c.lineTo(Math.cos(a) * 0.11, 0.04 + Math.sin(a) * 0.11); c.stroke(); }
  },
  // the Futur II film (id 439): moving day. A standing thing has its origin on the floor, a small one in its middle.
  // a closed moving box, taped (0.6 × 0.45 m)
  kiste(c) {
    c.fillStyle = '#c99a5b'; c.fillRect(-0.3, -0.45, 0.6, 0.45); c.fillStyle = '#b5844a'; c.beginPath(); c.moveTo(-0.3, -0.45); c.lineTo(-0.22, -0.52); c.lineTo(0.38, -0.52); c.lineTo(0.3, -0.45); c.closePath(); c.fill();
    c.fillStyle = '#a8733f'; c.beginPath(); c.moveTo(0.3, -0.45); c.lineTo(0.38, -0.52); c.lineTo(0.38, -0.07); c.lineTo(0.3, 0); c.closePath(); c.fill();
    c.fillStyle = '#e8d3a8'; c.fillRect(-0.04, -0.45, 0.08, 0.2); c.beginPath(); c.moveTo(-0.04, -0.45); c.lineTo(0.04, -0.52); c.lineTo(0.12, -0.52); c.lineTo(0.04, -0.45); c.fill();
    c.strokeStyle = 'rgba(90,60,30,.5)'; c.lineWidth = 0.006; c.strokeRect(-0.3, -0.45, 0.6, 0.45);
    c.strokeStyle = '#3a2a1a'; c.lineWidth = 0.012; for (const x of [-0.2, -0.12]) { c.beginPath(); c.moveTo(x, -0.12); c.lineTo(x, -0.24); c.moveTo(x - 0.025, -0.2); c.lineTo(x, -0.24); c.lineTo(x + 0.025, -0.2); c.stroke(); }
  },
  // an open, empty moving box, its flaps out
  kisteauf(c) {
    c.fillStyle = '#5e4128'; c.beginPath(); c.moveTo(-0.3, -0.45); c.lineTo(-0.22, -0.52); c.lineTo(0.38, -0.52); c.lineTo(0.3, -0.45); c.closePath(); c.fill();
    c.fillStyle = '#d9ad72'; c.beginPath(); c.moveTo(-0.3, -0.45); c.lineTo(-0.48, -0.62); c.lineTo(-0.12, -0.6); c.lineTo(0.0, -0.45); c.fill(); c.beginPath(); c.moveTo(0.38, -0.52); c.lineTo(0.56, -0.68); c.lineTo(0.22, -0.66); c.lineTo(0.1, -0.52); c.fill();
    c.fillStyle = '#c99a5b'; c.fillRect(-0.3, -0.45, 0.6, 0.45); c.fillStyle = '#a8733f'; c.beginPath(); c.moveTo(0.3, -0.45); c.lineTo(0.38, -0.52); c.lineTo(0.38, -0.07); c.lineTo(0.3, 0); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(90,60,30,.5)'; c.lineWidth = 0.006; c.strokeRect(-0.3, -0.45, 0.6, 0.45);
  },
  // flattened boxes, stacked and leaning (done: unpacked)
  kartons(c) {
    for (let i = 0; i < 5; i++) { c.save(); c.translate(-0.25 + i * 0.07, 0); c.rotate(-0.12 + i * 0.015); c.fillStyle = ['#c99a5b', '#bf8f52', '#d4a66a', '#c49455', '#cfa063'][i]; c.fillRect(-0.03, -0.95, 0.06, 0.95); c.fillStyle = 'rgba(90,60,30,.35)'; c.fillRect(0.02, -0.95, 0.01, 0.95); c.restore(); }
    c.strokeStyle = '#e8d3a8'; c.lineWidth = 0.025; c.beginPath(); c.moveTo(-0.3, -0.5); c.lineTo(0.12, -0.52); c.stroke();
  },
  // a potted plant (origin: the bottom of its pot)
  pflanze(c) {
    c.fillStyle = '#b5552f'; c.beginPath(); c.moveTo(-0.13, -0.24); c.lineTo(0.13, -0.24); c.lineTo(0.1, 0); c.lineTo(-0.1, 0); c.closePath(); c.fill(); c.fillStyle = '#9a4526'; c.fillRect(-0.14, -0.27, 0.28, 0.05);
    for (const [a, l, col] of [[-1.9, 0.42, '#3f7a3c'], [-1.35, 0.5, '#4f8a52'], [-0.9, 0.45, '#5f9c48'], [-2.3, 0.36, '#5f9c48'], [-0.55, 0.34, '#3f7a3c']]) {
      c.save(); c.translate(0, -0.27); c.rotate(a + Math.PI / 2); c.fillStyle = col; c.beginPath(); c.ellipse(0, -l / 2, 0.07, l / 2, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 0.008; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -l * 0.9); c.stroke(); c.restore();
    }
  },
  // a round wall clock at a quarter past eight
  wanduhr(c) {
    c.fillStyle = '#5e3b20'; c.beginPath(); c.arc(0, 0, 0.25, 0, TAU); c.fill(); c.fillStyle = '#fbf6ea'; c.beginPath(); c.arc(0, 0, 0.21, 0, TAU); c.fill();
    c.strokeStyle = '#2a2f3a'; c.lineCap = 'round'; c.lineWidth = 0.012; for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; c.beginPath(); c.moveTo(Math.cos(a) * 0.16, Math.sin(a) * 0.16); c.lineTo(Math.cos(a) * 0.19, Math.sin(a) * 0.19); c.stroke(); }
    const h = ((8 + 15 / 60) / 12) * TAU - Math.PI / 2, mi = (15 / 60) * TAU - Math.PI / 2;
    c.lineWidth = 0.022; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(h) * 0.1, Math.sin(h) * 0.1); c.stroke(); c.lineWidth = 0.014; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(mi) * 0.16, Math.sin(mi) * 0.16); c.stroke();
    c.fillStyle = '#d2453b'; c.beginPath(); c.arc(0, 0, 0.018, 0, TAU); c.fill();
  },
  // a big magnifying glass (for guessing what has happened)
  lupe(c) {
    c.strokeStyle = '#7a4a2a'; c.lineWidth = 0.07; c.lineCap = 'round'; c.beginPath(); c.moveTo(0.15, 0.15); c.lineTo(0.42, 0.42); c.stroke();
    c.fillStyle = 'rgba(200,230,250,.55)'; c.beginPath(); c.arc(0, 0, 0.22, 0, TAU); c.fill(); c.strokeStyle = '#59636d'; c.lineWidth = 0.05; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-0.08, -0.09, 0.07, 0.035, -0.7, 0, TAU); c.fill();
  },
  // a parcel, taped, with an address label
  paket(c) {
    c.fillStyle = '#c99a5b'; c.fillRect(-0.22, -0.15, 0.44, 0.3); c.fillStyle = '#e8d3a8'; c.fillRect(-0.03, -0.15, 0.06, 0.3); c.fillRect(-0.22, -0.02, 0.44, 0.05);
    c.fillStyle = '#fffdf6'; c.fillRect(0.06, 0.04, 0.12, 0.08); c.fillStyle = '#b9b2a2'; c.fillRect(0.08, 0.06, 0.08, 0.012); c.fillRect(0.08, 0.085, 0.06, 0.012);
    c.strokeStyle = 'rgba(90,60,30,.5)'; c.lineWidth = 0.006; c.strokeRect(-0.22, -0.15, 0.44, 0.3);
  },
  // a glass marble that glows (the Perfekt rolling along the time band)
  murmel(c) {
    const g = c.createRadialGradient(-0.02, -0.025, 0.005, 0, 0, 0.07); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#ffe9a6'); g.addColorStop(1, '#e0a92a');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 0.07, 0, TAU); c.fill(); c.strokeStyle = 'rgba(160,110,20,.6)'; c.lineWidth = 0.006; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.01; c.beginPath(); c.arc(0, 0, 0.045, -2.4, -1.2); c.stroke();
  },
  // a bookshelf, built and full of books (1.1 × 1.9 m)
  regal(c) {
    c.fillStyle = '#a8733f'; c.fillRect(-0.55, -1.9, 1.1, 1.9); c.fillStyle = '#f0e4cf'; for (let i = 0; i < 5; i++) c.fillRect(-0.5, -1.85 + i * 0.37, 1.0, 0.32);
    const cols = ['#d2453b', '#2f7fd1', '#4f8a52', '#f2c94c', '#9b6ee8', '#e8873a', '#3d4f6b'];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 12; j++) { if (i === 2 && j > 8) continue; const h = 0.22 + ((i * 7 + j * 3) % 5) * 0.02; c.fillStyle = cols[(i * 5 + j) % 7]; c.fillRect(-0.48 + j * 0.08, -1.53 + i * 0.37 - h, 0.07, h); }
    c.fillStyle = '#4f8a52'; c.beginPath(); c.arc(0.36, -0.9, 0.08, 0, TAU); c.fill(); c.fillStyle = '#b5552f'; c.fillRect(0.3, -0.85, 0.12, 0.08);
  },
  // the same shelf half built: two sides, two boards, the rest leaning beside it, screws on the floor
  regalhalb(c) {
    c.fillStyle = '#a8733f'; c.fillRect(-0.55, -1.9, 0.05, 1.9); c.save(); c.translate(0.52, 0); c.rotate(0.08); c.fillRect(-0.03, -1.85, 0.05, 1.85); c.restore();
    c.fillStyle = '#c4935d'; c.fillRect(-0.5, -0.4, 1.0, 0.035); c.fillRect(-0.5, -0.77, 1.0, 0.035);
    for (let i = 0; i < 3; i++) { c.save(); c.translate(0.75 + i * 0.06, 0); c.rotate(-0.18 + i * 0.03); c.fillStyle = ['#c4935d', '#b8864f', '#cf9e66'][i]; c.fillRect(-0.02, -1.0, 0.04, 1.0); c.restore(); }
    c.fillStyle = '#9aa6b1'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(-0.3 + i * 0.07, -0.01, 0.012, 0, TAU); c.fill(); }
  },
  // the front of a sofa (2.1 m): its seat and arms, over the laps of whoever sits on it (the set draws the sofa behind)
  sofa(c) {
    c.fillStyle = '#4c7a75'; c.fillRect(-0.95, -0.12, 0.08, 0.12); c.fillRect(0.87, -0.12, 0.08, 0.12);
    c.fillStyle = '#5f8f8a'; c.beginPath(); c.roundRect(-0.98, -0.5, 1.96, 0.4, 0.08); c.fill(); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(-0.94, -0.48, 1.88, 0.05);
    c.strokeStyle = 'rgba(40,70,65,.35)'; c.lineWidth = 0.01; c.beginPath(); c.moveTo(0, -0.48); c.lineTo(0, -0.12); c.stroke();
    c.fillStyle = '#6fa19b'; c.beginPath(); c.roundRect(-1.12, -0.6, 0.24, 0.5, 0.1); c.fill(); c.beginPath(); c.roundRect(0.88, -0.6, 0.24, 0.5, 0.1); c.fill();
  },
  // a floor lamp (1.7 m) with a warm shade
  stehlampe(c) {
    c.fillStyle = '#3a3530'; c.beginPath(); c.ellipse(0, -0.02, 0.18, 0.04, 0, 0, TAU); c.fill(); c.fillRect(-0.015, -1.45, 0.03, 1.43);
    c.fillStyle = '#f2c94c'; c.beginPath(); c.moveTo(-0.25, -1.4); c.lineTo(-0.15, -1.72); c.lineTo(0.15, -1.72); c.lineTo(0.25, -1.4); c.closePath(); c.fill(); c.fillStyle = '#fff3c4'; c.beginPath(); c.ellipse(0, -1.4, 0.25, 0.04, 0, 0, TAU); c.fill();
  },
  // a thermos flask
  thermos(c) {
    c.fillStyle = '#d2453b'; c.beginPath(); c.roundRect(-0.06, -0.16, 0.12, 0.3, 0.03); c.fill(); c.fillStyle = '#59636d'; c.fillRect(-0.065, -0.2, 0.13, 0.06); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(-0.04, -0.12, 0.02, 0.22);
  },
  // the shelf's instructions: a folded sheet with a drawing of a shelf
  anleitung(c) {
    c.fillStyle = '#fffdf6'; c.fillRect(-0.15, -0.2, 0.3, 0.4); c.strokeStyle = '#c9c0ad'; c.lineWidth = 0.006; c.strokeRect(-0.15, -0.2, 0.3, 0.4); c.beginPath(); c.moveTo(0, -0.2); c.lineTo(0, 0.2); c.stroke();
    c.strokeStyle = '#3d4f6b'; c.lineWidth = 0.01; c.strokeRect(-0.11, -0.14, 0.08, 0.2); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-0.11, -0.14 + i * 0.05); c.lineTo(-0.03, -0.14 + i * 0.05); c.stroke(); }
    c.fillStyle = '#b9b2a2'; for (let i = 0; i < 5; i++) c.fillRect(0.03, -0.14 + i * 0.06, 0.09, 0.012);
  },
  // one fat raindrop
  tropfen(c) { c.fillStyle = '#7fb8e6'; c.beginPath(); c.moveTo(0, -0.05); c.quadraticCurveTo(0.035, 0.0, 0.03, 0.02); c.arc(0, 0.02, 0.03, 0, Math.PI); c.quadraticCurveTo(-0.035, 0.0, 0, -0.05); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-0.01, 0.015, 0.008, 0, TAU); c.fill(); },
  // a splash of water
  spritzer(c) {
    c.fillStyle = 'rgba(160,205,235,.9)'; for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.1 + 0.8 * i / 8), r = 0.22 + (i % 3) * 0.06; c.beginPath(); c.ellipse(Math.cos(a) * r, Math.sin(a) * r, 0.03, 0.05, a + Math.PI / 2, 0, TAU); c.fill(); }
    c.beginPath(); c.ellipse(0, 0, 0.26, 0.06, 0, 0, TAU); c.fill();
  },
  // since k482 (Nominalstil, the newsroom): Frau Adler's red pen, a stack of press releases, an official letter
  rotstift(c) {
    c.save(); c.rotate(-0.6); c.fillStyle = '#c0392b'; c.beginPath(); c.roundRect(-0.075, -0.011, 0.13, 0.022, 0.008); c.fill(); c.fillStyle = '#8e2a1f'; c.fillRect(0.03, -0.011, 0.012, 0.022);
    c.fillStyle = '#f1d5b0'; c.beginPath(); c.moveTo(0.055, -0.011); c.lineTo(0.085, 0); c.lineTo(0.055, 0.011); c.fill(); c.fillStyle = '#c0392b'; c.beginPath(); c.moveTo(0.075, -0.004); c.lineTo(0.088, 0); c.lineTo(0.075, 0.004); c.fill(); c.restore();
  },
  meldungen(c) {
    for (let i = 0; i < 6; i++) { c.save(); c.translate(0, -i * 0.012); c.rotate(((i * 37) % 7 - 3) * 0.012); c.fillStyle = i % 2 ? '#fffdf6' : '#f1ece0'; c.fillRect(-0.15, -0.006, 0.3, 0.012); c.restore(); }
    c.fillStyle = '#fffdf6'; c.save(); c.translate(0, -0.08); c.rotate(-0.04); c.fillRect(-0.15, -0.006, 0.3, 0.012); c.restore(); c.fillStyle = '#3f6fa0'; c.fillRect(-0.12, -0.075, 0.08, 0.006);
  },
  amtsbrief(c) {
    c.fillStyle = '#fffdf6'; c.fillRect(-0.15, -0.21, 0.3, 0.42); c.strokeStyle = '#c9c0ad'; c.lineWidth = 0.006; c.strokeRect(-0.15, -0.21, 0.3, 0.42);
    c.fillStyle = '#2a2f3a'; c.fillRect(-0.11, -0.17, 0.12, 0.02); c.fillStyle = '#b9b2a2'; for (let i = 0; i < 9; i++) c.fillRect(-0.11, -0.12 + i * 0.03, i % 4 === 3 ? 0.13 : 0.22, 0.01);
    c.fillStyle = '#b3263a'; c.beginPath(); c.arc(0.08, 0.15, 0.04, 0, TAU); c.fill(); c.fillStyle = '#d2453b'; c.beginPath(); c.arc(0.08, 0.15, 0.026, 0, TAU); c.fill();
  },
  /* k89 · Der Abend vor der Prüfung: four-compartment shelf on a low cabinet (1.6 m wide, shelf 0.9 m high; origin at
     0.85 m above the floor so y: 0.85 stands it on the floor unclipped; compartment centres at x offsets −0.6, −0.2,
     0.2, 0.6 m from the thing's centre, y 1.3 m when standing on the floor). */
  fachregal(c) {
    // low wooden cabinet (0.0–0.80 m above floor → y +0.05 … +0.85)
    c.fillStyle = '#6b4423'; c.fillRect(-0.76, 0.78, 0.08, 0.07); c.fillRect(0.68, 0.78, 0.08, 0.07);
    c.fillStyle = '#8f5d34'; c.fillRect(-0.82, 0.05, 1.64, 0.74);
    c.fillStyle = '#7a4d29'; c.fillRect(-0.84, 0.02, 1.68, 0.05);
    for (const dx of [-0.4, 0.4]) {
      c.fillStyle = '#a46e41'; c.beginPath(); c.roundRect(dx - 0.36, 0.11, 0.72, 0.62, 0.02); c.fill();
      c.strokeStyle = '#6b4423'; c.lineWidth = 0.012; c.stroke();
    }
    c.fillStyle = '#d9b24a'; c.beginPath(); c.arc(-0.07, 0.42, 0.02, 0, TAU); c.arc(0.07, 0.42, 0.02, 0, TAU); c.fill();
    // open four-compartment wooden shelf (0.80–1.70 m → y −0.85 … +0.05; compartments 1.00–1.60 m → y −0.75 … −0.15)
    c.fillStyle = '#b57c48'; c.fillRect(-0.82, -0.85, 1.64, 0.88);
    c.fillStyle = '#9c6839'; c.fillRect(-0.84, -0.87, 1.68, 0.04);
    const cols = ['#2f7fd1', '#d2453b', '#4f8a52', '#f2c94c'], xs = [-0.6, -0.2, 0.2, 0.6];
    for (let i = 0; i < 4; i++) {
      const cx = xs[i];
      c.fillStyle = cols[i]; c.fillRect(cx - 0.175, -0.75, 0.35, 0.6);
      c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(cx - 0.175, -0.75, 0.35, 0.035);
      c.fillStyle = '#8a582e'; c.fillRect(cx - 0.175, -0.15, 0.35, 0.04);
    }
    // painted icons (upper half of each compartment, no text)
    const iy = -0.57;
    // 0: blue + clock
    c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(-0.6, iy, 0.085, 0, TAU); c.fill();
    c.strokeStyle = '#1f4e8c'; c.lineWidth = 0.016; c.stroke();
    c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.6, iy); c.lineTo(-0.6, iy - 0.055); c.moveTo(-0.6, iy); c.lineTo(-0.555, iy + 0.015); c.stroke();
    // 1: red + question mark shape (drawn as path, no font)
    c.strokeStyle = '#fffdf6'; c.lineWidth = 0.026; c.lineCap = 'round';
    c.beginPath(); c.arc(-0.2, iy - 0.03, 0.042, Math.PI * 0.85, TAU + 0.35); c.quadraticCurveTo(-0.158, iy + 0.005, -0.2, iy + 0.02); c.lineTo(-0.2, iy + 0.038); c.stroke();
    c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(-0.2, iy + 0.075, 0.016, 0, TAU); c.fill();
    // 2: green + open hand
    c.fillStyle = '#fffdf6';
    for (const [fx, fh] of [[-0.042, 0.065], [-0.014, 0.08], [0.014, 0.076], [0.042, 0.06]]) { c.beginPath(); c.roundRect(0.2 + fx - 0.011, iy - fh, 0.022, fh + 0.02, 0.011); c.fill(); }
    c.save(); c.translate(0.258, iy + 0.015); c.rotate(0.65); c.beginPath(); c.roundRect(-0.012, -0.055, 0.024, 0.065, 0.012); c.fill(); c.restore();
    c.beginPath(); c.roundRect(0.2 - 0.054, iy + 0.005, 0.108, 0.075, 0.025); c.fill();
    // 3: yellow + map pin
    c.fillStyle = '#7a2e22'; c.beginPath(); c.arc(0.6, iy - 0.02, 0.062, Math.PI * 0.82, Math.PI * 0.18); c.lineTo(0.6, iy + 0.085); c.closePath(); c.fill();
    c.fillStyle = '#fffdf6'; c.beginPath(); c.arc(0.6, iy - 0.02, 0.026, 0, TAU); c.fill();
  },
  // k89: a messy stack of index cards (0.25 m wide)
  lernkarten(c) {
    const tint = ['#fffdf6', '#e8f2fc', '#fceae8', '#eaf5ec', '#fdf4d7'];
    const bar = ['#2f7fd1', '#d2453b', '#4f8a52', '#e5b535', '#2f7fd1'];
    for (let i = 0; i < 7; i++) {
      c.save(); c.translate(((i * 19) % 5 - 2) * 0.012, -i * 0.011); c.rotate(((i * 31) % 7 - 3) * 0.045);
      c.fillStyle = tint[i % 5]; c.fillRect(-0.11, -0.065, 0.22, 0.13);
      c.strokeStyle = '#c5bcab'; c.lineWidth = 0.005; c.strokeRect(-0.11, -0.065, 0.22, 0.13);
      c.fillStyle = bar[i % 5]; c.fillRect(-0.11, -0.065, 0.22, 0.022);
      c.fillStyle = '#b9b2a2'; for (let j = 0; j < 3; j++) c.fillRect(-0.085, -0.022 + j * 0.025, j === 2 ? 0.11 : 0.16, 0.008);
      c.restore();
    }
  },
  // k89: a small retro kitchen radio (0.3 m wide, origin at its feet)
  radio(c) {
    c.strokeStyle = '#8b97a3'; c.lineWidth = 0.01; c.lineCap = 'round'; c.beginPath(); c.moveTo(-0.09, -0.19); c.lineTo(0.09, -0.29); c.stroke();
    c.fillStyle = '#d2453b'; c.beginPath(); c.arc(0.09, -0.29, 0.014, 0, TAU); c.fill();
    c.fillStyle = '#3a2a1a'; c.fillRect(-0.12, -0.02, 0.035, 0.02); c.fillRect(0.085, -0.02, 0.035, 0.02);
    c.fillStyle = '#3d6b7a'; c.beginPath(); c.roundRect(-0.15, -0.2, 0.3, 0.185, 0.03); c.fill();
    c.fillStyle = '#f7f0df'; c.beginPath(); c.roundRect(-0.13, -0.175, 0.26, 0.135, 0.02); c.fill();
    c.fillStyle = '#2a2f3a'; c.fillRect(-0.11, -0.155, 0.22, 0.028);
    c.fillStyle = '#e5b535'; c.fillRect(-0.1, -0.144, 0.2, 0.006); c.fillStyle = '#d2453b'; c.fillRect(-0.02, -0.153, 0.012, 0.024);
    c.fillStyle = '#8b97a3'; for (let i = 0; i < 4; i++) c.fillRect(-0.11, -0.11 + i * 0.016, 0.12, 0.008);
    for (const [kx, r] of [[0.045, 0.024], [0.098, 0.018]]) {
      c.fillStyle = '#3d4f6b'; c.beginPath(); c.arc(kx, -0.082, r, 0, TAU); c.fill();
      c.fillStyle = '#f7f0df'; c.fillRect(kx - 0.004, -0.082 - r * 0.75, 0.008, r * 0.75);
    }
  },
  /* k90 · Das Schachfest: folding chair (seat 0.45 m), chess folding table (0.75 m), garden chess pieces (white & black),
     violin case, suitcase, empty/full glass, and cloth banner (2.4 m wide; origin 0.9 m above floor so y: 0.9 stands it
     on the ground unclipped). */
  klappstuhl(c) {
    c.strokeStyle = '#7a4d29'; c.lineWidth = 0.028; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-0.18, 0); c.lineTo(0.14, -0.45); c.moveTo(0.18, 0); c.lineTo(-0.16, -0.8); c.stroke();
    c.fillStyle = '#b57c48'; c.beginPath(); c.roundRect(-0.2, -0.48, 0.38, 0.05, 0.015); c.fill();
    c.fillStyle = '#a46e41'; c.beginPath(); c.roundRect(-0.21, -0.78, 0.14, 0.16, 0.02); c.fill();
    c.fillStyle = '#59636d'; c.beginPath(); c.arc(-0.01, -0.24, 0.014, 0, TAU); c.fill();
  },
  klapptisch(c) {
    c.strokeStyle = '#59636d'; c.lineWidth = 0.028; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-0.34, 0); c.lineTo(0.28, -0.72); c.moveTo(0.34, 0); c.lineTo(-0.28, -0.72); c.stroke();
    c.fillStyle = '#8f5d34'; c.beginPath(); c.roundRect(-0.44, -0.76, 0.88, 0.06, 0.015); c.fill();
    // perspective chessboard on top
    c.fillStyle = '#f7f0df'; c.beginPath(); c.moveTo(-0.32, -0.76); c.lineTo(0.32, -0.76); c.lineTo(0.26, -0.83); c.lineTo(-0.26, -0.83); c.closePath(); c.fill();
    c.fillStyle = '#3a2a1a';
    for (let i = 0; i < 6; i++) { if (i % 2 === 0) c.fillRect(-0.27 + i * 0.09, -0.795, 0.085, 0.03); else c.fillRect(-0.25 + i * 0.085, -0.825, 0.08, 0.028); }
  },
  dame(c) {
    c.fillStyle = '#f5efe2'; c.strokeStyle = '#9c9282'; c.lineWidth = 0.012;
    c.beginPath(); c.ellipse(0, -0.02, 0.12, 0.03, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.1, -0.03); c.quadraticCurveTo(-0.05, -0.24, -0.055, -0.4); c.lineTo(0.055, -0.4); c.quadraticCurveTo(0.05, -0.24, 0.1, -0.03); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.065, -0.4); c.lineTo(-0.095, -0.51); c.lineTo(-0.04, -0.46); c.lineTo(0, -0.53); c.lineTo(0.04, -0.46); c.lineTo(0.095, -0.51); c.lineTo(0.065, -0.4); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, -0.545, 0.022, 0, TAU); c.fill(); c.stroke();
  },
  dameschwarz(c) {
    c.fillStyle = '#2d333d'; c.strokeStyle = '#171b21'; c.lineWidth = 0.012;
    c.beginPath(); c.ellipse(0, -0.02, 0.12, 0.03, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.1, -0.03); c.quadraticCurveTo(-0.05, -0.24, -0.055, -0.4); c.lineTo(0.055, -0.4); c.quadraticCurveTo(0.05, -0.24, 0.1, -0.03); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.065, -0.4); c.lineTo(-0.095, -0.51); c.lineTo(-0.04, -0.46); c.lineTo(0, -0.53); c.lineTo(0.04, -0.46); c.lineTo(0.095, -0.51); c.lineTo(0.065, -0.4); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, -0.545, 0.022, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 0.01; c.beginPath(); c.moveTo(-0.03, -0.08); c.lineTo(-0.025, -0.38); c.stroke();
  },
  koenig(c) {
    c.fillStyle = '#f5efe2'; c.strokeStyle = '#9c9282'; c.lineWidth = 0.012;
    c.beginPath(); c.ellipse(0, -0.02, 0.13, 0.032, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.105, -0.03); c.quadraticCurveTo(-0.055, -0.26, -0.06, -0.43); c.lineTo(0.06, -0.43); c.quadraticCurveTo(0.055, -0.26, 0.105, -0.03); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.075, -0.43); c.lineTo(-0.09, -0.52); c.lineTo(0.09, -0.52); c.lineTo(0.075, -0.43); c.closePath(); c.fill(); c.stroke();
    c.fillRect(-0.014, -0.6, 0.028, 0.085); c.strokeRect(-0.014, -0.6, 0.028, 0.085);
    c.fillRect(-0.04, -0.575, 0.08, 0.026); c.strokeRect(-0.04, -0.575, 0.08, 0.026);
  },
  koenigschwarz(c) {
    c.fillStyle = '#2d333d'; c.strokeStyle = '#171b21'; c.lineWidth = 0.012;
    c.beginPath(); c.ellipse(0, -0.02, 0.13, 0.032, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.105, -0.03); c.quadraticCurveTo(-0.055, -0.26, -0.06, -0.43); c.lineTo(0.06, -0.43); c.quadraticCurveTo(0.055, -0.26, 0.105, -0.03); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.075, -0.43); c.lineTo(-0.09, -0.52); c.lineTo(0.09, -0.52); c.lineTo(0.075, -0.43); c.closePath(); c.fill(); c.stroke();
    c.fillRect(-0.014, -0.6, 0.028, 0.085); c.fillRect(-0.04, -0.575, 0.08, 0.026);
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 0.01; c.beginPath(); c.moveTo(-0.032, -0.08); c.lineTo(-0.028, -0.41); c.stroke();
  },
  bauer(c) {
    c.fillStyle = '#f5efe2'; c.strokeStyle = '#9c9282'; c.lineWidth = 0.011;
    c.beginPath(); c.ellipse(0, -0.02, 0.095, 0.025, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.08, -0.025); c.quadraticCurveTo(-0.04, -0.15, -0.042, -0.24); c.lineTo(0.042, -0.24); c.quadraticCurveTo(0.04, -0.15, 0.08, -0.025); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, -0.245, 0.055, 0.016, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, -0.305, 0.05, 0, TAU); c.fill(); c.stroke();
  },
  bauerschwarz(c) {
    c.fillStyle = '#2d333d'; c.strokeStyle = '#171b21'; c.lineWidth = 0.011;
    c.beginPath(); c.ellipse(0, -0.02, 0.095, 0.025, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-0.08, -0.025); c.quadraticCurveTo(-0.04, -0.15, -0.042, -0.24); c.lineTo(0.042, -0.24); c.quadraticCurveTo(0.04, -0.15, 0.08, -0.025); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, -0.245, 0.055, 0.016, 0, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.arc(0, -0.305, 0.05, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 0.009; c.beginPath(); c.moveTo(-0.025, -0.06); c.lineTo(-0.02, -0.22); c.stroke();
  },
  geigenkoffer(c) {
    c.fillStyle = '#4a2e1b'; c.strokeStyle = '#2b190d'; c.lineWidth = 0.01;
    c.beginPath(); c.ellipse(-0.14, 0.01, 0.11, 0.085, 0, 0, TAU); c.ellipse(0.02, 0.01, 0.085, 0.068, 0, 0, TAU); c.fill();
    c.beginPath(); c.roundRect(0.06, -0.028, 0.22, 0.056, 0.022); c.fill(); c.stroke();
    c.beginPath(); c.arc(0.28, 0.0, 0.032, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = '#2b190d'; c.lineWidth = 0.016; c.beginPath(); c.arc(-0.04, -0.065, 0.045, Math.PI, TAU); c.stroke();
    c.fillStyle = '#d9b24a'; c.fillRect(-0.12, -0.006, 0.022, 0.014); c.fillRect(0.02, -0.006, 0.022, 0.014);
  },
  koffer(c) {
    c.strokeStyle = '#5b3a22'; c.lineWidth = 0.02; c.beginPath(); c.arc(0, -0.31, 0.055, Math.PI, TAU); c.stroke();
    c.fillStyle = '#a86f3d'; c.beginPath(); c.roundRect(-0.22, -0.31, 0.44, 0.31, 0.035); c.fill();
    c.strokeStyle = '#6b4423'; c.lineWidth = 0.012; c.stroke();
    c.fillStyle = '#7a4d29'; for (const x of [-0.12, 0.1]) c.fillRect(x, -0.31, 0.024, 0.31);
    c.fillStyle = '#d9b24a'; c.fillRect(-0.116, -0.17, 0.016, 0.03); c.fillRect(0.104, -0.17, 0.016, 0.03);
  },
  glas(c) {
    c.fillStyle = 'rgba(205,232,248,.36)';
    c.beginPath(); c.moveTo(-0.065, -0.2); c.lineTo(0.065, -0.2); c.lineTo(0.05, 0); c.lineTo(-0.05, 0); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(110,145,175,.8)'; c.lineWidth = 0.01; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(-0.045, -0.18, 0.014, 0.15);
  },
  glasvoll(c) {
    c.fillStyle = 'rgba(205,232,248,.36)';
    c.beginPath(); c.moveTo(-0.065, -0.2); c.lineTo(0.065, -0.2); c.lineTo(0.05, 0); c.lineTo(-0.05, 0); c.closePath(); c.fill();
    c.fillStyle = '#e86f3a';
    c.beginPath(); c.moveTo(-0.058, -0.165); c.lineTo(0.058, -0.165); c.lineTo(0.046, -0.01); c.lineTo(-0.046, -0.01); c.closePath(); c.fill();
    c.fillStyle = '#f2b84b'; c.beginPath(); c.ellipse(0, -0.165, 0.057, 0.014, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(110,145,175,.85)'; c.lineWidth = 0.01;
    c.beginPath(); c.moveTo(-0.065, -0.2); c.lineTo(0.065, -0.2); c.lineTo(0.05, 0); c.lineTo(-0.05, 0); c.closePath(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.65)'; c.fillRect(-0.043, -0.175, 0.013, 0.145);
  },
  banner(c) {
    // origin at 0.9 m above the ground (y +0.9 = ground, y -0.9 = pole tops); cloth empty for a paper prop
    c.fillStyle = '#7a4d29'; c.fillRect(-1.2, -0.88, 0.05, 1.78); c.fillRect(1.15, -0.88, 0.05, 1.78);
    c.fillStyle = '#d9b24a'; c.beginPath(); c.arc(-1.175, -0.9, 0.038, 0, TAU); c.arc(1.175, -0.9, 0.038, 0, TAU); c.fill();
    c.fillStyle = '#fbf6ea'; c.beginPath(); c.moveTo(-1.15, -0.82); c.quadraticCurveTo(0, -0.78, 1.15, -0.82); c.lineTo(1.15, -0.36); c.quadraticCurveTo(0, -0.32, -1.15, -0.36); c.closePath(); c.fill();
    c.strokeStyle = '#c99a5b'; c.lineWidth = 0.018; c.stroke();
    c.fillStyle = '#2f7fd1'; c.fillRect(-1.12, -0.8, 2.24, 0.04); c.fillStyle = '#d2453b'; c.fillRect(-1.12, -0.41, 2.24, 0.035);
  },

  /* ---------- k91 "Montagmorgen im Büro" (whiteboard, coffee counter, cake box, flowers) ---------- */
  // 2.6 × 1.4 m office whiteboard on a stand; origin at 0.97 m above floor (place at y: 0.97 -> stand at 0 m, board 0.50..1.90 m)
  whiteboard(c) {
    for (const sx of [-0.88, 0.88]) {
      c.fillStyle = '#4a525d'; c.fillRect(sx - 0.028, 0.45, 0.056, 0.49);
      c.fillStyle = '#343b44'; c.beginPath(); c.roundRect(sx - 0.22, 0.92, 0.44, 0.045, 0.02); c.fill();
      c.fillStyle = '#23272f'; c.beginPath(); c.arc(sx - 0.17, 0.96, 0.02, 0, TAU); c.arc(sx + 0.17, 0.96, 0.02, 0, TAU); c.fill();
    }
    c.fillStyle = '#5c6672'; c.fillRect(-0.9, 0.68, 1.8, 0.035);
    c.fillStyle = 'rgba(25,35,45,.14)'; c.beginPath(); c.roundRect(-1.31, -0.94, 2.64, 1.46, 0.035); c.fill();
    c.fillStyle = '#8d99a6'; c.beginPath(); c.roundRect(-1.32, -0.96, 2.64, 1.46, 0.03); c.fill();
    c.fillStyle = '#fcfcfa'; c.fillRect(-1.28, -0.92, 2.56, 1.38);
    c.strokeStyle = 'rgba(150,165,180,.22)'; c.lineWidth = 0.006;
    for (let y = -0.72; y <= 0.32; y += 0.26) { c.beginPath(); c.moveTo(-1.22, y); c.lineTo(1.22, y); c.stroke(); }
    c.fillStyle = '#6f7c8a'; c.fillRect(-0.95, 0.48, 1.9, 0.032);
    for (const [mx, col] of [[-0.55, '#d2453b'], [-0.36, '#2f7fd1'], [-0.17, '#4f8a52']]) {
      c.fillStyle = '#fff'; c.fillRect(mx, 0.462, 0.12, 0.018); c.fillStyle = col; c.fillRect(mx, 0.462, 0.032, 0.018);
    }
    c.fillStyle = '#3a404a'; c.fillRect(0.35, 0.456, 0.11, 0.024);
  },
  // office coffee machine (0.5 m) on a kitchenette counter (0.78 m); origin at 0.64 m above floor (place at y: 0.64 -> floor at 0 m)
  kaffeemaschine(c) {
    c.fillStyle = 'rgba(25,35,45,.16)'; c.beginPath(); c.ellipse(0, 0.64, 0.44, 0.035, 0, 0, TAU); c.fill();
    c.fillStyle = '#dfe5e8'; c.fillRect(-0.4, -0.11, 0.8, 0.75);
    c.strokeStyle = '#b9c4ca'; c.lineWidth = 0.01; c.strokeRect(-0.37, -0.06, 0.35, 0.65); c.strokeRect(0.02, -0.06, 0.35, 0.65);
    c.fillStyle = '#7d8a94'; c.fillRect(-0.06, 0.18, 0.018, 0.14); c.fillRect(0.042, 0.18, 0.018, 0.14);
    c.fillStyle = '#c9a77c'; c.beginPath(); c.roundRect(-0.43, -0.15, 0.86, 0.045, 0.012); c.fill();
    c.fillStyle = '#2d333c'; c.beginPath(); c.roundRect(-0.19, -0.57, 0.38, 0.42, 0.024); c.fill();
    c.fillStyle = '#49525e'; c.fillRect(-0.16, -0.54, 0.32, 0.11);
    c.fillStyle = 'rgba(70,50,35,.78)'; c.beginPath(); c.moveTo(-0.13, -0.57); c.lineTo(-0.1, -0.64); c.lineTo(0.1, -0.64); c.lineTo(0.13, -0.57); c.closePath(); c.fill();
    c.fillStyle = '#1b2026'; c.beginPath(); c.roundRect(-0.12, -0.4, 0.24, 0.21, 0.015); c.fill();
    c.fillStyle = '#8b97a3'; c.fillRect(-0.045, -0.4, 0.09, 0.055); c.fillRect(-0.028, -0.345, 0.014, 0.028); c.fillRect(0.014, -0.345, 0.014, 0.028);
    c.fillStyle = '#9aa5b1'; c.fillRect(-0.15, -0.185, 0.3, 0.028);
    c.fillStyle = '#d2453b'; c.beginPath(); c.arc(-0.11, -0.485, 0.016, 0, TAU); c.fill();
    c.fillStyle = '#8fc3ea'; c.fillRect(-0.05, -0.505, 0.11, 0.04);
    c.fillStyle = '#4f8a52'; c.beginPath(); c.arc(0.11, -0.485, 0.016, 0, TAU); c.fill();
  },
  // white pastry cake box tied with baker's string
  kuchenkarton(c) {
    c.fillStyle = 'rgba(30,40,50,.14)'; c.beginPath(); c.ellipse(0, 0.045, 0.18, 0.025, 0, 0, TAU); c.fill();
    c.fillStyle = '#fbfaf5'; c.beginPath(); c.roundRect(-0.165, -0.12, 0.33, 0.16, 0.014); c.fill();
    c.fillStyle = '#ece8dc'; c.fillRect(-0.165, -0.075, 0.33, 0.014);
    c.strokeStyle = '#cfc8b8'; c.lineWidth = 0.008; c.strokeRect(-0.165, -0.12, 0.33, 0.16);
    c.strokeStyle = '#d2453b'; c.lineWidth = 0.014;
    c.beginPath(); c.moveTo(-0.165, -0.04); c.lineTo(0.165, -0.04); c.moveTo(0, -0.12); c.lineTo(0, 0.04); c.stroke();
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 0.042, -0.145, 0.042, 0.022, s * 0.42, 0, TAU); c.stroke(); }
    c.fillStyle = '#d2453b'; c.beginPath(); c.arc(0, -0.125, 0.016, 0, TAU); c.fill();
  },
  // cheerful bouquet of flowers wrapped in kraft paper
  blumen(c) {
    c.strokeStyle = '#3f7a3c'; c.lineWidth = 0.014; c.lineCap = 'round';
    for (const dx of [-0.03, 0, 0.03]) { c.beginPath(); c.moveTo(dx * 0.5, 0.08); c.lineTo(dx, -0.02); c.stroke(); }
    c.fillStyle = '#e5cfa6'; c.beginPath(); c.moveTo(-0.035, 0.04); c.lineTo(-0.135, -0.16); c.lineTo(0.135, -0.16); c.lineTo(0.035, 0.04); c.closePath(); c.fill();
    c.strokeStyle = '#c4a97a'; c.lineWidth = 0.008; c.stroke();
    c.fillStyle = '#d2453b'; c.fillRect(-0.045, -0.02, 0.09, 0.022);
    for (const [x, y, rx, ry, a] of [[-0.1, -0.18, 0.05, 0.024, -0.5], [0.1, -0.18, 0.05, 0.024, 0.5], [0, -0.23, 0.045, 0.022, 0.1]]) {
      c.fillStyle = '#4f8a52'; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill();
    }
    for (const [x, y, r, col, mid] of [[-0.075, -0.21, 0.042, '#e86f52', '#f2c94c'], [0.075, -0.205, 0.04, '#2f7fd1', '#fbf6ea'], [0, -0.265, 0.046, '#f2c94c', '#d2453b'], [-0.035, -0.165, 0.036, '#eb82a5', '#fff'], [0.042, -0.165, 0.035, '#fbfaf5', '#f2c94c']]) {
      c.fillStyle = col; for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.52, y + Math.sin(a) * r * 0.52, r * 0.48, 0, TAU); c.fill(); }
      c.fillStyle = mid; c.beginPath(); c.arc(x, y, r * 0.34, 0, TAU); c.fill();
    }
  },
};
