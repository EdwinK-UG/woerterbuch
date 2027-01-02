import { createHaende } from './haende.js';
import { viewingTime } from './pace.js';
import { createVoice } from './voice.js?v=4';
import { createTempo, speedButton } from './tempo.js?v=1';

// The private lesson supplies all speech, text, practice and drawing labels.
export async function mount(film, listen) {
  const captions = film.labels;

  // cast
  const $ = (k) => document.getElementById(k),
    cv = $('scene');
  let c = cv.getContext('2d');
  const people = {},
    stage = {
      S: { t: 0 },
      A: people,
      set: { V: { cam: { z: 1 } }, foot: (x, d) => ({ x, y: 0, k: 1 }) },
      onFrame: [],
      resetHooks: [],
      fresh: () => true,
    };
  const ik = createHaende(stage, {});
  let low;
  async function cast() {
    low = await rive.RuntimeLoader.awaitInstance();
    await Promise.all(
      Object.entries(film.people).map(async ([key, encoded]) => {
        const C = key === 'anton' ? { id: 'A02', m: 2.1286, g: 2028.8 } : { id: 'A05', m: 2.204, g: 2029.4 };
        const file = await low.load(encoded);
        const ab = file.artboardByName(C.id + ' 3q'),
          sm = new low.StateMachineInstance(ab.stateMachineByName('Character'), ab);
        const vm = file.defaultArtboardViewModel(ab).defaultInstance();
        ab.bindViewModelInstance(vm);
        sm.bindViewModelInstance(vm);
        const buf = document.createElement('canvas');
        buf.width = 600;
        buf.height = 800;
        const ren = low.makeRenderer(buf, false);
        const a = (people[key] = {
          key,
          C,
          file,
          r: { artboard: ab },
          sm,
          vm,
          buf,
          ren,
          x: 0,
          d: 0,
          left: false,
          face: vm.enum('face').value,
        });
        if (!ab.bone('handR')) throw Error('This rig has no poseable wrist');
        for (let j = 0; j < 12; j++) sm.advanceAndApply(1 / 30);
      }),
    );
    await Promise.all([document.fonts.load('700 32px Fraunces'), document.fonts.load('500 32px Inter')]);
  }
  function actor(key, x, y, z, opt = {}) {
    const a = people[key],
      { C, vm, sm, ren, buf } = a,
      ab = a.r.artboard;
    a.left = opt.left ?? key === 'anton';
    const hand = (pt) =>
      pt ? { own: true, x: ((pt[0] - x) / z) * (a.left ? -1 : 1), y: (y - pt[1]) / z, a: pt[2] } : null;
    const dt = opt.dt ?? clockDt;
    for (const [k, v] of Object.entries({
      facingLeft: a.left,
      walking: opt.walk,
      talking: opt.talk,
      sitting: opt.sit,
    }))
      vm.boolean(k).value = !!v;
    vm.enum('face').value = opt.face || a.face;
    if (opt.gesture && opt.gesture !== a.gesture) vm.trigger(opt.gesture).trigger();
    if (a.gesture && !opt.gesture) for (let j = 0; j < 24; j++) sm.advanceAndApply(0.08);
    a.gesture = opt.gesture;
    if (a.lastLeft !== a.left || a.sat !== !!opt.sit) {
      for (let j = 0; j < 24; j++) sm.advanceAndApply(0.05);
      a.lastLeft = a.left;
      a.sat = !!opt.sit;
    }
    sm.advanceAndApply(dt * (opt.speed || 1));
    ik.hands({ [key]: { r: hand(opt.r), l: hand(opt.l), lean: opt.lean || 0, look: opt.look || 0 } });
    stage.onFrame.forEach((fn) => fn(stage.S.t, 0.4));
    ren.clear();
    ren.save();
    ren.align(
      low.Fit.contain,
      low.Alignment.center,
      { minX: 0, minY: 0, maxX: buf.width, maxY: buf.height },
      ab.bounds,
    );
    ab.draw(ren);
    ren.restore();
    ren.flush?.();
    low.resolveAnimationFrame?.();
    const h = C.m * z;
    c.drawImage(buf, x - h * 0.375, y - (h * C.g) / 2048, h * 0.75, h);
  }
  async function warmup() {
    await cast();
    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    probe.canvas.width = 2;
    probe.canvas.height = 2;
    for (let i = 0; i < 480; i++) {
      await new Promise(requestAnimationFrame);
      actor('berger', -700, 638, 255);
      actor('anton', -700, 638, 255);
      if (
        i % 4 === 0 &&
        Object.values(people).every((a) => {
          probe.clearRect(0, 0, 2, 2);
          probe.drawImage(a.buf, 0, 0, 1, 1, 0, 0, 1, 1);
          probe.drawImage(a.buf, 300, 480, 1, 1, 1, 0, 1, 1);
          const d = probe.getImageData(0, 0, 2, 1).data;
          return d[3] === 0 && d[7] > 0;
        })
      ) {
        await new Promise(requestAnimationFrame);
        return;
      }
    }
    throw Error('Rive characters did not finish loading.');
  }

  // art
  const tau = 2 * Math.PI,
    sin = Math.sin,
    cos = Math.cos,
    clamp = (v) => Math.min(1, Math.max(0, v)),
    mix = (a, b, t) => a + (b - a) * t;
  function ease(t, a = 0, b = 1) {
    let k = clamp((t - a) / (b - a));
    return k * k * (3 - 2 * k);
  }
  const fade = (t, a, b, d = 0.4) => ease(t, a, a + d) * (1 - ease(t, b - d, b));
  function tr(x, y, s = 1, r = 0, sy = s) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(s, sy);
  }
  const pop = () => c.restore();
  function box(f, x, y, w, h, r = 0) {
    c.fillStyle = f;
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fill();
  }
  function oval(f, x, y, w, h = w, r = 0) {
    c.fillStyle = f;
    c.beginPath();
    c.ellipse(x, y, w, h, r, 0, tau);
    c.fill();
  }
  function draw(f, d, w = 0) {
    let p = new Path2D(d);
    if (w) {
      c.lineCap = 'round';
      c.lineJoin = 'round';
      c.strokeStyle = f;
      c.lineWidth = w;
      c.stroke(p);
    } else {
      c.fillStyle = f;
      c.fill(p);
    }
  }
  function line(f, w, ...pts) {
    c.beginPath();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = f;
    c.lineWidth = w;
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.stroke();
  }
  function ring(f, w, x, y, r, a = 0, b = tau) {
    c.strokeStyle = f;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(x, y, r, a, b);
    c.stroke();
  }
  function grad(y1, y2, ...cols) {
    const g = c.createLinearGradient(0, y1, 0, y2);
    cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v));
    return g;
  }
  function glow(x, y, r, col) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, '#fff1ac00');
    oval(g, x, y, r);
  }
  function txt(s, x, y, sz, f = '#fff7de', weight = 650, family = 'Inter', max = 1200, align = 'center') {
    c.font = weight + ' ' + sz + 'px ' + family;
    c.textBaseline = 'middle';
    c.textAlign = align;
    c.fillStyle = f;
    c.fillText(s, x, y, max);
  }
  function shadow(x, y, rx, ry = 10, a = 0.35) {
    tr(x, y, 1, 0, ry / rx);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, 'rgba(51,21,12,' + a + ')');
    g.addColorStop(1, 'rgba(49,20,6,0)');
    oval(g, 0, 0, rx);
    pop();
  }
  const ink = '#263839',
    wood = '#704333',
    light = '#fff0c9',
    metal = '#a2b6ad',
    gold = '#ffcc59',
    paper = '#fff6dd',
    red = '#b93e29',
    jade = '#226e61';
  function screw(x, y, r = 4) {
    oval('#5a3526', x, y + 1, r + 1);
    oval('#d9ad68', x, y, r);
    line('#805135', 1.6, x - r * 0.5, y + r * 0.6, x + r * 0.5, y - r * 0.6);
  }
  function wrench(x, y, s = 1, r = 0) {
    tr(x, y, s, r);
    for (let [color, w] of [
      [ink, 16],
      ['#acc5bb', 12],
    ]) {
      line(color, w, 0, -5, 0, -76);
      ring(color, w * 0.6, 0, 0, 9);
      ring(color, w * 0.62, 0, -83, 14, -0.64, 3.92);
    }
    line('#fffbdc', 1.8, -3, -15, -3, -66);
    line('#6a8381', 2.2, 2, -19, 2, -64);
    pop();
  }
  function clock(x, y, r, t) {
    oval('#5e372a55', x + 4, y + 6, r + 2);
    oval(ink, x, y, r);
    oval('#ca8a48', x, y, r - 5);
    oval('#fff6cf', x, y, r - 8);
    for (let i = 0; i < 12; i++)
      oval(wood, x + (r - 13) * sin((i * tau) / 12), y + (r - 13) * cos((i * tau) / 12), 1.9);
    for (const [angle, d, w] of [
      [-0.94, 0.43, 4],
      [0.58, 0.62, 3],
      [t * 0.9, 0.73, 1.7],
    ])
      line(w < 2 ? red : ink, w, x, y, x + d * r * sin(angle), y - d * r * cos(angle));
    oval(red, x, y, 3);
  }
  function sparkle(x, y, s = 1) {
    tr(x, y, s);
    draw('#fff8c4', 'M0 -17 Q1 -1 12 0 Q1 1 0 17 Q-1 1 -12 0 Q-1 -1 0 -17');
    pop();
  }
  function wheel(x, y, angle) {
    tr(x, y, 1, angle);
    ring('#222d31', 15, 0, 0, 83.5);
    ring('#554e42', 3, 0, 0, 87);
    ring('#ecd5a2', 4, 0, 0, 79);
    ring('#364647', 4, 0, 0, 75);
    for (let j = 0; j < 28; j++) {
      let a = (j * tau) / 28;
      line(j % 2 ? '#364142a8' : '#657575cc', 1.55, 8 * sin(a + 1), 8 * cos(a + 1), 74 * sin(a), 74 * cos(a));
    }
    ring('#faf2d4', 1.7, 0, 0, 76);
    oval('#aeafa3', 0, 0, 11);
    oval(ink, 0, 0, 6);
    oval('#e2e2c7', 0, 0, 2.6);
    box('#e59a38', -5, 48, 10, 22, 3);
    line('#fff7a6', 2, 0, 51, 0, 66);
    pop();
  }
  function chain(crank, rust, slack = 0) {
    const stroke = rust ? '#a75223' : '#737d75';
    tr(-16, -91);
    const d = 'M-126 -14 L0 -32 A32 32 0 0 1 0 32 Q-86 ' + (24 + slack * 99) + captions.cd39139cfba;
    draw('#30281f', d, 7);
    c.setLineDash([3.7, 4.3]);
    c.lineDashOffset = -crank * 32;
    draw(stroke, d, 5);
    c.setLineDash([]);
    for (const [x, r] of [
      [-126, 10],
      [0, 28],
    ]) {
      tr(x, 0, 1, (crank * 28) / r);
      ring(ink, 6, 0, 0, r);
      ring(rust ? '#b06339' : '#bdc7bb', 3, 0, 0, r - 2);
      for (let j = 0; j < 5; j++)
        line(ink, 5, 0, 0, (r - 1) * cos((j * tau) / 5), (r - 1) * sin((j * tau) / 5));
      pop();
    }
    const px = 47 * cos(crank),
      py = 47 * sin(crank);
    line(ink, 10, 0, 0, px, py);
    line('#b8c1b6', 5, 0, -1, px, py - 1);
    oval('#d8d8b9', 0, 0, 9);
    oval(ink, 0, 0, 5);
    box(ink, px - 18, py - 6, 36, 12, 3);
    box('#f5b842', px - 11, py - 2, 22, 4, 2);
    pop();
  }
  function bike(x, y, s = 1, o = {}) {
    tr(x, y, s);
    const color = o.color || '#2b3738',
      a = (o.travel || 0) / 91;
    shadow(0, -1, 244, 12);
    for (const wx of [-142, 142]) shadow(wx, -1, 55, 6, 0.64);
    for (let wx of [-142, 142]) {
      wheel(wx, -91, a);
      ring(ink, 8, wx, -91, 98, wx < 0 ? 3.13 : 3.51, wx < 0 ? 5.25 : 5.54);
      ring(color, 5, wx, -91, 99, wx < 0 ? 3.13 : 3.51, wx < 0 ? 5.25 : 5.54);
      ring('#f6d6a6', 1.6, wx, -91, 102, 3.6, 5.16);
    }
    line('#535c58', 5, -142, -91, -206, -202, -97, -202, -52, -211);
    line(ink, 8, -227, -202, -92, -202);
    box('#c54c2b', -231, -206, 13, 12, 3);
    line('#f2ad61', 2, -227, -204, -227, -198);
    const tubes = [
      [-142, -91, -54, -221, 95, -221, 105, -188, -16, -91, -142, -91],
      [-16, -91, -60, -245],
      [104, -190, 142, -91],
    ];
    for (const pts of tubes) {
      line('#182327', 14, ...pts);
      line(color, 10, ...pts);
      line('#fff5c375', 1.9, ...pts.map((v, i) => v - (i % 2 ? 3 : 2)));
    }
    for (const i of [0, 6]) {
      line('#dda756', 3, 71 - i, -225, 71 - i, -217);
      line('#dda756', 3, -43, -185 + i, -51, -183 + i);
    }
    line(ink, 10, -52, -216, -62, -248);
    line(metal, 6, -52, -216, -62, -248);
    draw('#362923', 'M-91 -259 C-117 -260 -102 -231 -79 -235 L-25 -246 Q-15 -257 -41 -257 Z');
    draw('#99512e', 'M-95 -258 Q-108 -256 -99 -247 Q-85 -240 -27 -252 Q-27 -260 -95 -258');
    line('#f4b068', 2, -94, -254, -39, -254);
    draw(ink, 'M97 -219 L86 -256 Q78 -276 107 -285 Q125 -297 78 -293', 11);
    draw('#b6c5b8', 'M97 -219 L86 -256 Q78 -276 107 -285 Q125 -297 78 -293', 6);
    draw(ink, 'M86 -271 Q152 -268 111 -172', 2.5);
    oval('#f9d47b', 112, -267, 10, 9);
    line(ink, 4, 102, -261, 123, -261);
    oval(paper, 111, -270, 3);
    line('#472921', 16, 64, -293, 94, -293);
    line('#975737', 10, 64, -294, 94, -294);
    line('#dea65e', 3, 65, -297, 93, -297);
    oval(ink, 119, -224, 16, 12);
    oval('#ffe5a2', 130, -224, 6, 11);
    chain(o.crank ?? 0.61, o.rust, o.slack);
    if (o.tag) {
      line(wood, 2, 25, -221, 39, -206, 19, -181);
      tr(18, -188, 1, 0.11);
      box('#53342555', -24, 3, 55, 56, 3);
      box('#fff4c7', -27, 0, 55, 56, 3);
      oval(wood, 0, 7, 3);
      txt(o.tag, 0, 33, 29, ink, 780);
      pop();
    }
    if (o.shine)
      for (let i = 0; i < 4; i++)
        sparkle(
          [-171, 98, 174, -54][i],
          [-179, -263, -104, -245][i],
          Math.max(0.01, o.shine * (0.75 + 0.45 * sin(i * 3 + o.t * 6))),
        );
    if (o.magic) {
      const ang = 0.72 + 0.25 * sin(o.t * 7);
      draw(ink, 'M102 -282 Q185 -274 202 -185', 9);
      wrench(202, -185, 1.47, Math.PI + ang);
      line(ink, 8, 70, -293, 5, -277, -32, -185);
      wrench(-32, -185, 1.45, Math.PI - ang);
      oval('#fff3cf', 97, -235, 13);
      oval(ink, 99, -231, 6);
    }
    pop();
  }
  function sign(gl = 0) {
    tr(630, 100);
    for (let x of [-144, 144]) {
      line('#422f23', 5, x, -97, x, -25);
      line('#bb8251', 2, x - 1, -94, x - 1, -37);
    }
    box('#321b1966', -206, -42, 424, 108, 7);
    box('#6a3924', -212, -51, 424, 106, 7);
    box(grad(-48, 51, '#fdf1c6', '#ebce95'), -207, -46, 414, 95, 4);
    for (let x of [-195, 195]) screw(x, 0);
    if (gl) {
      c.save();
      c.globalAlpha = gl;
      glow(14, -12, 140, '#ffe665');
      box(gold, -120, -34, 278, 37, 6);
      pop();
    }
    txt(captions.c6413cc23b4, 0, -14, 27, ink, 740, 'Fraunces', 367);
    txt(captions.c6332a9c9a2, 0, 20, 26, wood, 590, 'Fraunces');
    pop();
  }
  function dayOff(t, wake = 0, stretch = 0) {
    tr(1107, 173);
    box('#633a29', -106, 0, 212, 16, 3);
    box('#bf7844', -111, -2, 222, 8, 3);
    for (let x of [-76, 76]) draw(wood, captions.c08f271887c + (x - 12) + captions.c4b8981cddb);
    tr(0, -3, 1, -0.03 * wake, 1 + 0.05 * stretch);
    shadow(0, 0, 91, 7);
    box('#905b2a', -77, -64, 154, 65, 10);
    box(grad(-65, -4, '#fff19f', '#e7a63b'), -77, -67, 150, 63, 8);
    txt(captions.c35487809a6, -3, -26, 30, '#583826', 760, 'Fraunces');
    for (const x of [-15, 15]) {
      if (wake > 0.35 && (x === 15 || stretch)) {
        oval(light, x, -53, 7, 8);
        oval(ink, x - 2 + sin(t * 3) * 3, -53, 3.3, 4);
      } else ring('#65472a', 2.8, x, -56, 6, 0.2, 2.94);
      if (stretch)
        line(wood, 5, Math.sign(x) * 74, -12, Math.sign(x) * (76 + 24 * stretch), -12 - 50 * stretch);
    }
    sparkle(-62, -55, 0.4 + 0.12 * sin(t * 2));
    if (wake < 0.3) {
      for (let j = 0; j < 2; j++) {
        let k = (t * 0.46 + j * 0.5) % 1;
        c.globalAlpha = sin(k * Math.PI);
        txt(captions.c594e519ae4, 68 + k * 23, -65 - 55 * k, 16 + 9 * k, ink, 800);
      }
    }
    pop();
    pop();
  }
  function mountainWindow() {
    tr(25, 46);
    box('#643b2b', -32, -17, 350, 382, 30);
    box('#cb8952', -19, -8, 328, 363, 23);
    box(grad(0, 340, '#83c8d0', '#f8f1bf', '#fcebc4'), -12, 1, 312, 335, 18);
    c.save();
    c.clip();
    oval('#fff3b0', 228, 74, 39);
    glow(228, 74, 99, '#fff3bdce');
    for (let i = 0; i < 9; i++) {
      oval('#fff7dcbb', -15 + i * 16, 75 + sin(i) * 4, 37, 6 + (i % 3) * 6);
      oval('#fff9e4', 159 + i * 13, 127 + cos(i) * 6, 30, (i % 4) * 6 + 5);
    }
    draw('#83a9a9', 'M-15 139L40 98 80 124 133 58 185 117 209 96 303 165V290H-15');
    draw('#47797d', 'M133 58L120 153 60 230 10 230Z M209 96L154 190 201 150Z');
    draw('#fff8e1', 'M88 115L133 58 185 117 153 97 142 102 131 82 112 110 111 99Z');
    draw('#5d8e7b', 'M-15 140 Q135 185 308 249V345H-15');
    draw('#b5bd71', 'M-15 250 Q213 195 312 158V355H-15');
    for (let i = 0; i < 26; i++) {
      const x = -20 + i * 14,
        y = 190 + 55 * sin(0.17 * i),
        h = 29 + ((i * 61) % 66);
      tr(x, y);
      draw(i % 2 ? '#3c7867' : '#528064', 'M0 0l-13 ' + h + captions.cef4df6e4de);
      pop();
    }
    function house(x, y, s, col) {
      tr(x, y, s);
      box('#fff2ce', -47, -62, 94, 62);
      box('#c79e69', 10, -62, 37, 62);
      box('#e1b37b', 19, -104, 13, 40);
      draw(col, 'M-58 -59L-15 -98H25L58 -59Z');
      draw('#ffdeab', 'M-47 -59L-16 -88 12 -59Z');
      line(wood, 4, -57, -57, -16, -94, 19, -57, 57, -57);
      for (let j of [-33, -10, 26]) box('#3b5852', j, -44, 9, 16, 1);
      box(wood, -20, -20, 14, 20);
      pop();
    }
    house(117, 283, 0.63, '#c86e43');
    house(210, 289, 0.92, '#a54b2f');
    house(320, 266, 0.6, '#bc6d40');
    for (let j = 0; j < 19; j++) {
      oval(j % 2 ? '#557c45' : '#789c55', j * 18, 310 + 13 * cos(j), 28, 37);
      oval('#ecbc4d', j * 18, 310 + 13 * cos(j) - 25, 3);
    }
    pop();
    for (let x of [88, 196]) {
      box('#815431', x, -2, 13, 341);
      box('#edf1c2', x + 1, 1, 3, 334);
    }
    box('#946039', -14, 130, 315, 14);
    box('#f5d39a', -14, 129, 316, 4);
    box(wood, -25, 337, 345, 20, 4);
    box('#d49657', -29, 335, 353, 9, 3);
    tr(235, 335);
    for (let j = 0; j < 15; j++) {
      tr(3, 0, 1, sin(j * 2) * 0.92);
      let h = 57 + (j % 4) * 16;
      line('#4f6d39', 3, 0, 0, 0, -h);
      oval(j % 3 ? '#547e45' : '#7a9c4a', 9, -h + 12, 10, 23, 0.4);
      if (j % 3 === 0) {
        oval('#cf472c', 0, -h, 12);
        oval('#fb8c54', -4, -h, 6);
        oval(gold, 0, -h - 2, 3);
      }
      pop();
    }
    draw('#b95331', 'M-30 -42H30L22 0H-23Z');
    box('#e58a47', -35, -48, 70, 12, 3);
    pop();
    pop();
  }
  function coffee(x, y) {
    tr(x, y);
    box('#392820', -44, -86, 88, 86, 8);
    box('#ab4b2f', -49, -103, 96, 29, 9);
    box('#7f3126', -46, -81, 19, 75, 4);
    box('#8b3524', 29, -81, 14, 75, 4);
    box('#cec6a9', -47, -16, 91, 12, 3);
    oval(paper, 12, -88, 10);
    line(ink, 2, 12, -88, 15, -94);
    oval(gold, -26, -89, 5);
    box(ink, -16, -79, 32, 12, 4);
    line(ink, 7, 0, -68, 0, -59);
    ring('#ffeabe', 5, 16, -35, 9);
    box('#ffedc7', -17, -45, 34, 29, 9);
    oval(wood, 0, -43, 15, 3);
    pop();
  }
  let cache, finished;
  function workshop(clear = false) {
    let seed = 1009;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    box(grad(0, 520, '#bb7742', '#f1c280', '#e3aa66', '#ad5c35'), 0, 0, 1280, 720);
    for (let i = 0; i < 43; i++) {
      const x = i * 31;
      box(i % 2 ? '#ffda941b' : '#783b230d', x, 0, 31, 410);
      line('#63382320', 2, x, 15, x, 410);
    }
    box(grad(350, 546, '#438578', '#2e6058', '#1b4a46'), 0, 352, 1280, 219);
    for (let x = 0; x < 1280; x += 37) {
      line('#153b3a99', 3, x, 356, x, 556);
      line('#ffedad29', 1, x + 3, 356, x + 3, 556);
    }
    box(wood, 0, 346, 1280, 13);
    box('#db9751', 0, 344, 1280, 5);
    for (const x of [333, 951, 1244]) {
      box('#6236234d', x + 8, 0, 49, 570);
      box('#8a482a', x, 0, 45, 560);
      box('#b96d39', x + 1, 0, 32, 556);
      line('#eeaa62', 2, x + 3, 28, x + 3, 545);
      for (let j = 0; j < 8; j++) oval('#74371840', x + 10 + rnd() * 17, rnd() * 528, 3, rnd() * 28);
    }
    box('#73442c', 0, 0, 1280, 25);
    box('#ac6740', 0, 5, 1280, 10);
    line('#3b2c1b45', 9, 0, 29, 1280, 29);
    mountainWindow();

    box('#7b4228', 511, 201, 379, 19, 3);
    box('#ab6233', 511, 202, 375, 10);
    for (let x of [540, 596, 655, 717, 810]) {
      if (x < 600) {
        let s = (x - 440) / 80;
        tr(x, 211);
        ring('#3e3e32', 5, 0, 20, 20);
        line(ink, 6, -20, 20, -20, 89);
        line(ink, 6, 20, 20, 20, 89);
        ring(ink, 5, 0, 89, 20, 0, Math.PI);
        pop();
      } else if (x < 740) {
        wrench(x, 211, 0.94, Math.PI + 0.1);
      } else {
        ring(ink, 12, x, 263, 57);
        ring('#7b765b', 2, x, 263, 56);
        ring('#4b4c3b', 4, x + 3, 268, 51);
      }
      screw(x, 211, 6);
    }
    clock(896, 99, 40, 0);
    box('#623b2a', 1015, 228, 194, 104, 6);
    box('#324c40', 1021, 234, 182, 92, 4);
    txt(captions.c03f8678688, 1112, 254, 16, '#f9ca6b', 780);
    line('#ecdaac66', 1, 1037, 271, 1188, 271);
    txt(captions.c2fa7c23e63, 1112, 294, 20, light, 600, 'Fraunces', 163);

    for (let x of [778, 1203]) {
      box('#4f3228', x, 394, 38, 174);
      box('#8e4e2d', x, 414, 24, 149);
    }
    box('#513422', 788, 417, 430, 120);
    box('#864b2b', 927, 425, 263, 123);
    for (let y of [424, 464, 504]) {
      box('#ae6233', 933, y, 249, 34, 4);
      line('#dc8a44', 3, 939, y + 3, 1179, y + 3);
      box('#68371f', 1033, y + 12, 46, 10, 4);
      box('#caa05b', 1034, y + 10, 44, 7, 3);
    }
    box('#70402a', 751, 389, 511, 36, 4);
    box('#d89146', 746, 384, 524, 18, 4);
    box('#ffcb76', 749, 382, 517, 5, 1);
    coffee(780, 382);
    for (let x of [1031, 1062]) {
      box('#294a43', x, 342, 26, 40, 5);
      box('#dfb864', x + 5, 332, 16, 11, 2);
      box('#ffeac6', x + 1, 351, 24, 20, 3);
      txt(captions.c81ebde1caf, x + 12, 362, 13, ink);
    }
    for (let i = 0; i < 7; i++) {
      line(i % 2 ? red : ink, 8, 1171, 369, 1139 + i * 12, 321 - 18 * sin(i * 5));
    }
    box('#226b61', 1141, 339, 57, 43, 5);
    box('#f4d092', 1141, 339, 57, 5);

    box(grad(548, 720, '#986039', '#d28a4d', '#d99b5d'), 0, 548, 1280, 172);
    for (let i = -12; i <= 12; i++) {
      let x = 640 + i * 98;
      line('#51291755', 2, x, 548, x + i * 49, 720);
      line('#ffc87555', 2, x + 3, 548, x + 3 + i * 49, 720);
    }
    for (let y of [552, 586, 636, 708]) {
      line('#69361f73', 3, 0, y, 1280, y);
      line('#f4be7b55', 2, 0, y + 3, 1280, y + 3);
    }
    for (let i = 0; i < 340; i++) {
      let x = rnd() * 1280,
        y = 548 + rnd() * 175;
      line(i % 3 ? '#74361922' : '#ffe89a2b', rnd() * 2.9, x, y, x + rnd() * 40, y);
    }
    draw('#ffe49a55', 'M0 546L275 546 707 720H250Z');
    draw('#ffe5a649', 'M357 546H446L941 720H803Z');

    if (!clear) {
      line(ink, 12, 132, 571, 132, 411, 180, 411);
      line(metal, 5, 130, 568, 130, 410, 179, 410);
      line(ink, 9, 80, 574, 132, 558, 195, 574);
      bike(150, 540, 0.54, { color: '#448c84' });
      box('#9d4627', 111, 405, 32, 12, 4);
      screw(126, 411);
    }
    glow(197, 205, 321, '#ffed9a45');
    draw('#ffedba1a', 'M25 129L283 129 966 606 375 602Z');
    for (let x of [384, 949]) {
      line('#3f3328', 5, x, 0, x, 68);
      box(ink, x - 12, 54, 24, 28, 5);
      oval('#ffed95', x, 102, 19, 21);
      tr(x, 82);
      draw('#174641', 'M-53 22 Q-25 -23 0 -15 Q28 -20 53 22Z');
      oval('#144038', 0, 22, 54, 10);
      oval('#fff4a1', 0, 23, 48, 7);
      glow(0, 35, 121, '#ffda6960');
      pop();
    }
    const d = c.getImageData(0, 0, 1280, 720);
    for (let k = 0; k < d.data.length; k += 4) {
      let v = rnd() * 10 - 5;
      for (let i = 0; i < 3; i++) d.data[k + i] += v;
    }
    c.putImageData(d, 0, 0);
  }
  function room(t, gl = 0, wake = 0, stretch = 0, evening = false, clear = false) {
    if (!cache) {
      cache = document.createElement(captions.ca457e8f04a);
      cache.width = 1280;
      cache.height = 720;
      let old = c;
      c = cache.getContext('2d');
      workshop();
      c = old;
    }
    if (clear && !finished) {
      finished = document.createElement(captions.ca457e8f04a);
      finished.width = 1280;
      finished.height = 720;
      let old = c;
      c = finished.getContext('2d');
      workshop(true);
      c = old;
    }
    c.drawImage(clear ? finished : cache, 0, 0);
    clock(896, 99, 40, t);
    sign(gl);
    dayOff(t, wake, stretch);
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.51 + i / 3) % 1;
      tr(778 + 6 * sin(p * 5 + i), 334 - 60 * p);
      c.globalAlpha = 0.55 * sin(p * Math.PI);
      draw('#fffbdc', 'M-2 3 Q-9 -4 0 -7 T1 -19', 3);
      pop();
    }
    for (let i = 0; i < 30; i++)
      oval(
        '#fff5c67d',
        65 + ((i * 27) % 380) + sin(t + i) * 18,
        120 + ((i * 67 + t * 9) % 421),
        1 + (i % 3) * 0.45,
      );
    if (evening) {
      box('#251f4b73', 0, 0, 1280, 720);
      glow(895, 354, 510, '#ffbf584c');
      glow(384, 170, 227, '#ffc95957');
    }
  }

  // boards
  const { titleList, boardData } = film;
  const chalk = '#fff7e0';
  function marked(str, x, y, size = 43, max = 1100) {
    const colors = {
      v: [chalk, '#243f35'],
      e: [gold, '#2c312e'],
      d: ['#ede4ff', '#6d37a4'],
      a: ['#d7f7ef', '#08655d'],
      n: ['#dbeeff', '#164f8b'],
      x: ['#ffd5c4', '#8a2d23'],
      t: [null, chalk],
    };
    let pieces = str
      .split(/(\{\w+:[^}]+\})/g)
      .filter(Boolean)
      .map((k) => {
        let m = k.match(/^\{(\w+):([^}]+)\}$/),
          s = m ? m[2] : k;
        c.font = '620 ' + size + captions.cb58f0f953d;
        return { s, key: m?.[1], w: c.measureText(s).width + (m ? 23 : 0) };
      });
    let w = pieces.reduce((a, b) => a + b.w, 0);
    tr(x, y, Math.min(1, max / w));
    let dx = -w / 2;
    for (let p of pieces) {
      const col = colors[p.key];
      if (col) {
        if (col[0]) box(col[0], dx + 1, -size * 0.67, p.w - 2, size * 1.34, 9);
        else {
          c.beginPath();
          c.roundRect(dx + 2, -size * 0.65, p.w - 4, size * 1.3, 9);
          c.lineWidth = 2.5;
          c.strokeStyle = chalk;
          c.stroke();
        }
      }
      txt(p.s, dx + p.w / 2, 1, size, col?.[1] || chalk, 620);
      dx += p.w;
    }
    pop();
  }
  function panel(title, way) {
    box('#39231cb3', 42, 32, 1208, 601, 21);
    box(wood, 34, 23, 1212, 598, 19);
    box(grad(43, 596, '#ce9359', '#9f5731', '#cd8244'), 39, 26, 1202, 587, 17);
    box('#3d3226', 55, 42, 1170, 557, 9);
    box(grad(45, 614, '#294d40', '#234437', '#1a392f'), 60, 48, 1160, 543, 7);
    for (let x of [49, 1231]) for (let y of [41, 598]) screw(x, y, 5);
    tr(0, -64);
    box('#79432b', 838, 643, 310, 25, 3);
    box('#e1a46c', 830, 641, 326, 8, 2);
    box('#f9eed6', 878, 628, 62, 13, 4);
    box(gold, 950, 628, 33, 13, 4);
    box('#c28448', 1028, 611, 83, 30, 5);
    box('#56726b', 1025, 627, 89, 12, 4);
    pop();
    txt(title, 640, 85, 48, chalk, 640, 'Fraunces', way ? 698 : 1030);
    line('#ebd79c63', 2, 112, 119, 1168, 119);
    if (way)
      for (let j = 0; j < 5; j++) {
        let x = 1025 + j * 36;
        oval(j + 1 === way ? gold : '#ffffff23', x, 81, 14);
        txt(j + 1, x, 81, 17, j + 1 === way ? ink : chalk, 780);
      }
  }
  function fan(t) {
    let p = ease(t, 2.85, 4.5);
    const w = 52 + 925 * p,
      y = 460;
    tr(640, y);
    for (let j = 0; j < 10; j++) {
      let x = -w / 2 + (j * w) / 10;
      draw(
        j % 2 ? '#ffe4a6' : '#f2cf89',
        captions.c08f271887c +
          x +
          captions.c53ce723eb1 +
          (w / 10 + 1) +
          ' ' +
          (j % 2 ? 6 : -6) +
          captions.c617231128d +
          (w / 10 + 1) +
          captions.cbbeebd879e,
      );
    }
    if (p > 0.13) {
      c.globalAlpha = ease(p, 0.14, 0.77);
      txt(captions.ccbd1717a98, 0, 0, 43, ink, 750, 'Fraunces', w * 0.94);
    }
    pop();
  }
  function modalBike(t) {
    const p = ease(t, 7.5, 10.6),
      flip = ease(t, 9.65, 10.65),
      z = Math.max(0.035, Math.abs(cos(Math.PI * flip)));
    line('#a46a3e', 18, 141, 548, 1137, 548);
    line('#efbd80', 6, 134, 541, 1146, 541);
    bike(mix(947, 241, p), 535, 0.399, { travel: -706 * p, color: red, shine: p * 0.8, t });
    tr(432, 504, z, 0, 1);
    box(flip < 0.5 ? '#e5d5ff' : '#cee7ff', -72, -34, 144, 68, 10);
    txt(flip < 0.5 ? captions.c9c09272bdf : captions.c0b6722a8ad, 0, 0, 44, ink, 760);
    pop();
    c.save();
    c.globalAlpha = 1 - ease(t, 15.92, 16.3);
    txt(flip < 0.5 ? captions.c96bcb6a667 : captions.cec182f5abe, 432, 589, 29, chalk);
    pop();
    tr(635, 505 - 60 * ease(t, 8, 9.7));
    c.globalAlpha = 1 - ease(t, 8.37, 9.3);
    box(paper, -88, -34, 176, 66, 7);
    txt(captions.c19411365c2, 0, 0, 39, ink);
    pop();
    if (t > 8.4) {
      tr(635, 505);
      c.globalAlpha = ease(t, 8.5, 9.8);
      box(gold, -90, -34, 180, 66, 7);
      txt(captions.c057e4dee45, 0, 0, 38, ink);
      pop();
    }
    marked(captions.ce6376f2817, 879, 505, 38);
    c.save();
    c.globalAlpha = 1 - ease(t, 15.92, 16.3);
    if (t > 12) txt(captions.c50b74a99f5, 878, 590, 28, gold);
    pop();
  }
  function clothes(t) {
    const outfits = [
      [captions.c29b324ecda, captions.c988145a310, 3.52],
      [captions.cbeeaf874c5, captions.c428ddaae54, 5.05],
      [captions.cb26fb7088b, captions.cf0222e7b74, 9.1],
      [captions.c777ba7c009, captions.ce2c707b9d8, 12.53],
      [captions.c5054e38efa, captions.c8df828dd31, 14.71],
    ];
    line('#c88f52', 10, 115, 237, 1165, 237);
    line('#f2cb8b', 3, 115, 233, 1165, 233);
    for (let j = 0; j < 5; j++) {
      let [a, b, start] = outfits[j],
        p = ease(t, start - 0.72, start + 0.38),
        suit = j < 2,
        shirt = j === 2;
      if (!p) continue;
      tr(
        214 + j * 212 + 98 * (1 - p),
        272 - 20 * sin(p * 3 * Math.PI) * (1 - p),
        p,
        -0.09 * sin(p * 3 * Math.PI) * (1 - p) + 0.025 * sin(t * 2 + j),
      );
      const step = 18 * (1 - p) * sin(p * 17);
      for (let side of [-1, 1]) {
        line('#849283', 16, side * 32, 225, side * (34 + step), 259);
        oval('#c98253', side * (34 + step) - 5, 262, 21, 8);
      }
      ring('#ddc78c', 5, 0, -22, 15, -2.8, 1.55);
      line('#ddc78c', 5, 0, -7, 0, 10, -79, 53, 79, 53, 0, 10);
      draw(
        suit ? '#192937' : shirt ? '#f9ebce' : '#356fa0',
        'M-31 26L-85 50L-101 136L-74 148L-58 103L-64 231H64L58 103L74 148L101 136L85 50L31 26Z',
      );
      draw(suit ? '#fff6db' : shirt ? '#cf9856' : '#f7d69d', 'M-29 26H29L0 93Z');
      if (suit) {
        draw('#d57949', 'M-9 32H9L4 48L10 73L0 91L-10 73L-4 48Z');
        draw('#394655', 'M-35 26L0 100L-56 63L-42 55L-55 46Z');
      }
      if (j > 2) {
        for (let k of [-1, 1]) {
          box('#1e4c72', k * 38 - 8, 32, 16, 66, 3);
          oval(gold, k * 38, 80, 5);
        }
        oval('#273943cc', -84, 125, 9, 15, 0.3);
      }
      box(shirt ? '#34635a' : '#fff1cc', -94, 102, 188, 90, 6);
      txt(a, 0, 130, 25, shirt ? paper : ink, 750, 'Inter', 176);
      txt(b, 0, 165, 25, shirt ? paper : ink, 700, 'Inter', 174);
      pop();
    }
    for (const [x, at, s] of [
      [322, 3.5, captions.cf00f656bcb],
      [640, 9, captions.c7e2372f411],
      [957, 12.45, captions.c81458c9687],
    ])
      if (t >= at) txt(s, x, 566, 30, gold);
  }
  function drawLesson(id, t, g) {
    room(g, 0, id === 'e29' ? 1 : 0, id === 'e29' ? 1 : 0);
    const [title, rows] = boardData[id],
      way = L[id].act - 1;
    if (id === 'e29' && t < 0.95) {
      tr(-2420, -134, 2.95);
      room(g, 0, 1, ease(t, 0, 0.6));
      pop();
      return;
    }
    panel(title, way > 0 && way <= 5 ? way : 0);
    tr(0, -64);
    const custom = [
      'e03',
      'e04',
      'e08',
      'e09',
      'e12',
      'e14',
      'e15',
      'e17',
      'e18',
      'e21',
      'e24',
      'e28',
      'e31',
    ].includes(id);
    const Y = custom ? 245 : 404 - ((rows.length - 1) * Math.min(128, 402 / rows.length)) / 2;
    for (let i = 0; i < rows.length; i++) {
      let [at, s, sub] = rows[i];
      if (t < at) continue;
      const k = i ? ease(t, at, at + 0.39) : 1;
      let y = Y + i * (custom ? 99 : Math.min(128, 402 / rows.length));
      if (id === 'e08' && i === 1 && t < 12.9) s = s.replace(captions.c9205a1b5ae, '___');
      if (id === 'e10' && i < 3 && t >= 8.9) continue;
      if (id === 'e10') y = 267 + (i % 3) * 121;
      if (id === 'e18' && i === 2) y = 591;

      if (id === 'e15' && i === 0 && t < 2.9) s = s.slice(0, -1) + captions.c233e7df754;
      tr(640, y + (1 - k) * 16);
      c.globalAlpha = k;
      marked(s, 0, sub ? -15 : 0, rows.length > 4 ? 36 : 44, 1066);
      if (sub)
        txt(
          sub,
          0,
          sub && rows.length > 4 ? 25 : 32,
          rows.length > 4 ? 26 : 31,
          '#c6dfce',
          510,
          'Inter',
          1040,
        );
      pop();
    }
    if (id === 'e03') {
      for (let j = 1; j <= 5; j++) {
        let k = ease(t, 3 + j * 0.17, 3.7 + j * 0.17);
        if (!k) continue;
        tr(640 + (j - 3) * 164, 486 + 67 * (1 - k), k);
        box('#ffffff18', -71, -53, 142, 106, 8);
        txt(j, 0, 0, 49, gold, 710, 'Fraunces');
        pop();
      }
      if (t > 5) {
        let x = mix(314, 962, ease(t, 7.9, 9.4));
        line('#f6eed2', 5, 314, 591, 962, 591);
        oval(gold, x, 591, 14);
      }
    }
    if (id === 'e04' || id === 'e31') {
      bike(mix(294, 639, ease(t, 0, 2)), 606, 0.81, {
        travel: 345 * ease(t, 0, 2),
        color: id === 'e04' ? ink : red,
        t,
        shine: id === 'e31' ? 0.83 : 0,
      });
      if (id === 'e04' && t > 9.28) txt('?', 904, 413 + 6 * sin(t * 3), 97, gold, 740, 'Fraunces');
    }
    if (id === 'e06' && t > 6.05 && t < 11.35) helmet(t);
    if (id === 'e13' && t > 4 && t < 9) letter(t);
    if (id === 'e06' && t > 11.35) clock(1122, 590, 36, g);
    if (id === 'e08') {
      let k = ease(t, 3, 4.2);
      tr(640, 556 + 78 * (1 - k));
      box(metal, -17, -1, 34, 68, 6);
      draw('#99482e', 'M-162 -32 Q-172 -76 -83 -70 L156 -44 Q194 -21 144 -13 L-95 2 Q-167 10 -162 -32');
      draw('#f7a65d', 'M-142 -43 Q-142 -63 -68 -56L123 -39 Q126 -33 -16 -31Z');
      pop();
      if (t > 12.3 && t < 12.93) {
        tr(646, 476 - 141 * ease(t, 12.31, 12.92));
        marked(captions.c9205a1b5ae, 0, 0, 39);
        pop();
      }
    }
    if (id === 'e09') fan(t);
    if (id === 'e12') {
      let k = ease(t, 1.1, 2.45);
      marked(captions.c424c8eda8e, 557 - 49 * k, 470, 49);
      marked(captions.c3df1dea08c, 727 + 41 * k, 470, 49);
      marked(captions.c45db109679, 1001, 470, 46);
      if (k) {
        tr(595, 578 - k * 108, k);
        marked(captions.ca73a22eebd, 0, 0, 45);
        pop();
      }
      if (t > 8.4) {
        tr(336 + 54 * ease(t, 8.5, 9.1), 470 - 44 * sin(ease(t, 8.5, 9.1) * Math.PI));
        marked(captions.c8a1b8ddab3, 0, 0, 42);
        pop();
      }
      for (let x of [421, 640, 859]) {
        tr(x, 579, 0.5, 0, 0.22 + 0.19 * ease(t, 10, 12));
        wheel(0, 0, 0);
        pop();
      }
    }
    if (id === 'e14') {
      tr(816, 710, 2.18);
      chain(t * 0.4, true);
      pop();
      if (t > 7) sparkle(610, 459, 0.85 + 0.2 * sin(4 * t));
    }
    if (id === 'e15') {
      const slide = ease(t, 2.45, 5.25),
        hold = ease(t, 2.36, 3.12) - ease(t, 5.6, 6.26);
      const x = 195 + 397 * slide,
        y = 649;

      shadow(x, y, 89, 10);
      actor('anton', x, y, 155, {
        left: false,
        walk: slide > 0.01 && slide < 0.99,
        speed: 0.9,
        lean: 5 + 8 * hold,
        look: 11,
        r: [x + 52, 495, 48],
      });
      box('#ac6b3d', 275, 533, 450, 21, 4);
      box('#79402d', 296, 554, 28, 102);
      box('#79402d', 679, 554, 28, 102);
      box('#434e4d', 746, 535, 301, 98, 5);
      for (let j = 0; j < 3; j++) {
        let dx = Math.max(334 + j * 106, x + 90 + j * 43),
          k = clamp((dx - 660 + 60 * ease(t, 5.1, 5.48)) / 62);
        wrench(dx + 156 * k, 522 + 61 * k * k, 0.752, 1.57 - k * 3.14);
      }

      line('#915433', 9, x + 41, 484, x + 67, 515);
      box('#d9a15b', x + 50, 512, 35, 9, 2);
      for (let j = 0; j < 8; j++) line('#f2d08c', 3, x + 52 + j * 4, 522, x + 49 + j * 4, 532);
      frontFingers('anton', x, y, 155, x + 52, 495);
      box('#8c9b9a', 737, 556, 317, 96, 5);
      box('#bbc9c1', 733, 550, 325, 13, 4);
      txt(captions.cbf1349a866, 896, 604, 26, ink);
    }
    if (id === 'e17') {
      let d = 460 * ease(t, 0.3, 3);
      bike(1110 - d, 601, 0.66, { color: red, travel: -d, shine: 0.7, t });
    }
    if (id === 'e18') modalBike(t);
    if (id === 'e21') {
      tr(640, 494);
      c.globalAlpha = 1 - 0.75 * ease(t, 9.25, 10.63);
      marked(captions.c5463399cdd, -238, 0, 64);
      pop();
      marked(t < 7.5 ? captions.c428ddaae54 : captions.ceb1686d499, 795, 494, 62);
      if (t > 7.5) sparkle(1003, 454, 0.8 + 0.44 * sin(g * 4));
    }
    if (id === 'e24') {
      line('#b87849', 10, 105, 609, 1171, 609);
      for (let j = 0; j < 3; j++) {
        let k = ease(t, 5.4, 7.4),
          x = 291 + j * 348 + (-103 + 33 * j) * k;
        bike(x, 604, 0.72 - 0.16 * k, {
          t: t + j,
          travel: (-103 + j * 33) * k,
          magic: t < 5.42,
          color: [red, '#528e87', '#db9227'][j],
        });
        if (t < 5.42) {
          sparkle(x - 80, 526, Math.max(0.1, 1.12 * sin(7 * t + j)));
          sparkle(x + 99, 521, 0.7 + 0.6 * sin(t * 7 + j));
        }
      }
    }
    if (id === 'e28') clothes(t);
    pop();
  }
  function helmet(t) {
    tr(640, 546, 0.85, -0.095);
    draw('#191f22', 'M-82 -4L-29 62 Q10 85 44 44 L68 -8', 9);
    draw('#f59b46', 'M-98 2Q-90 -94 -15 -88Q80 -94 103 -15L118 -6L118 8L-93 17Z');
    draw('#de552d', 'M-96 -8Q-70 -62 -24 -62Q53 -76 89 -26Q19 -36 -61 -7Z');
    draw('#fff0c6', 'M-69 -46Q-48 -78 -5 -81L21 -71Q-30 -74 -69 -46');
    line('#1c3538', 11, -92, 14, 120, 6);
    for (let i = 0; i < 3; i++) oval(ink, -48 + 41 * i, -21 - 7 * sin(i), 13, 6, -0.22);
    sparkle(15, -58, 0.75 + 0.2 * sin(t * 3));
    pop();
  }
  function letter(t) {
    let k = ease(t, 5, 7.15);
    tr(640, 565, 0.66, -0.12);
    box('#e0b968', -96, -46, 192, 113, 7);
    box(paper, -80, -47 - 34 * k, 160, 93, 3);
    for (let i = 0; i < 3; i++)
      line('#b68953', 4, -63, -27 + i * 16 - k * 34, 18 + i * 13, -27 + i * 16 - k * 34);
    draw('#eac379', 'M-96 -44L0 20L96 -44V67H-96Z');
    draw('#ffdc9b', 'M-96 67L0 -2L96 67Z');
    oval('#b53f28', 0, 12, 16);
    pop();
  }

  // scenes
  const L = film.lines;
  function talking(id, t, who) {
    const line = L[id];
    return line?.who === who && line.mouth[Math.floor(t * 20)] === '1';
  }
  function rider(x, y, opts = {}) {
    const { walk = false, travel = 0, rust = true, talk = false, face, look = 0, ride = false, t = 0 } = opts;
    const ax = x + (ride ? -21 : 7),
      ay = y - (ride ? 122 : 3) - (opts.settle || 0);
    if (!ride) shadow(ax, ay, 92, 13, 0.52);
    const grip = [x + (ride ? 56 : 80), y - 293, ride ? 34 : 25];
    actor('berger', ax, ay, 255, {
      r: grip,
      l: ride ? [x + 79, y - 293, 24] : null,
      walk,
      sit: ride,
      lean: ride ? 11 : 6,
      look,
      face,
      talk,
      speed: opts.speed || 1,
    });
    bike(x, y, 1, { travel, rust, crank: ride ? -0.51 : 0.59, color: opts.color, shine: opts.shine, t });
    if (ride) {
      c.save();
      c.beginPath();
      c.rect(x - 143, y - 269, 194, 156);
      c.clip();
      const a = people.berger,
        h = a.C.m * 255;
      c.drawImage(a.buf, ax - h * 0.375, ay - (h * a.C.g) / 2048, h * 0.75, h);
      pop();
      line(wood, 13, x + 43, y - 293, x + 78, y - 293);
    }

    c.save();
    c.beginPath();
    c.ellipse(grip[0], grip[1] - 2, 12, 12, 0, 0, tau);
    c.clip();
    const a = people.berger,
      h = a.C.m * 255;
    c.drawImage(a.buf, ax - h * 0.375, ay - (h * a.C.g) / 2048, h * 0.75, h);
    pop();
  }
  function person(key, x, y, z, opt) {
    shadow(x, y, z * 0.44, 14, 0.49);
    actor(key, x, y, z, opt);
  }
  function oilCan(x, y, angle = 0) {
    tr(x, y, 1, angle);
    draw(ink, 'M0 0 L100 -93 L133 -109', 15);
    draw('#deb662', 'M0 0 L101 -93 L133 -109', 9);
    line('#fff1c3', 2, 4, -2, 101, -95);
    ring('#642720', 12, 236, -124, 41);
    ring('#cf6039', 6, 236, -124, 41);
    box('#653723', 115, -141, 128, 92, 20);
    box(grad(-144, -53, '#e06b41', '#a7352a'), 119, -145, 120, 89, 16);
    box('#672e25', 149, -171, 61, 30, 5);
    line('#ffc465', 6, 145, -169, 214, -169);
    txt(captions.c81ebde1caf, 174, -101, 39, paper, 780, 'Fraunces');

    draw(
      '#a55e3e',
      'M390 -209L289 -192 Q244 -201 219 -167L205 -143 Q203 -119 235 -137L245 -142 Q241 -69 287 -81L403 -95Z',
    );
    draw(
      '#efaf78',
      'M398 -205L289 -187 Q245 -196 225 -166L209 -143 Q208 -125 229 -138L261 -156 L251 -100 Q274 -69 310 -92L405 -100Z',
    );
    for (let j = 0; j < 4; j++) {
      let y = -149 + j * 18;
      box('#934a32', 236, y, 53, 24, 10);
      box('#f7bd87', 237, y, 50, 20, 10);
      line('#ffe0ac', 3, 245, y + 5, 260, y + 4);
    }
    draw('#724330', 'M320 -214L562 -275V-74L340 -74Z');
    draw('#f9dfae', 'M312 -212L549 -288V-86L326 -77Z');
    line('#dbb585', 5, 344, -213, 358, -87);
    pop();
  }
  function chainShot(t, oil = false) {
    box(grad(0, 720, '#345c55', '#20483f', '#182e2b'), 0, 0, 1280, 720);
    glow(660, 505, 580, '#fae3a124');
    let turn = oil ? ease(t, 2, 6) * 6.4 + 0.5 * sin(t * 7) * fade(t, 0, 2) : 0.6;
    tr(1020, 925, 5.3);
    for (let i of [0, 1]) {
      line('#162727', 16, -142, -91, -54, -221, 95, -221);
      line('#647a6c', 3, -142, -94, -54, -224, 95, -224);
      line('#162727', 15, -16, -91, -60, -245);
      line('#647a6c', 3, -19, -91, -63, -245);
      line('#152424', 16, -142, -91, -16, -91);
      line('#637468', 2, -142, -94, -16, -94);
    }
    chain(turn, !oil || t < 2.6);
    pop();
    if (oil) {
      let p = clamp(t / 4),
        x = 504 + 125 * p,
        cy = 358 - (x - 267) * 0.143;
      let yy = 171 - 45 * ease(t, 3.2, 4.4);
      oilCan(x, yy, 0.05 * sin(t * 3));
      for (let j = 0; j < 4; j++) {
        let u = clamp((t - j * 0.81 - 0.21) / 0.64);
        if (u > 0 && u < 1) {
          let dy = mix(yy, cy, u * u);
          oval('#ffcc56', x, dy, 10, 11 + u * 7);
          oval('#fff6d0', x - 4, dy - 4, 3, 5);
        }
        if (u === 1) sparkle(x - j * 30, cy + 13 + j * 6, 0.6 + 0.38 * sin(j + t * 4));
      }
    } else {
      const p = ease(t, 0.12, 0.64) - ease(t, 1.45, 2.15),
        x = 713 - 136 * ease(t, 0.58, 1.52),
        y = 379 - (x - 267) * 0.143 - 120 * (1 - p);
      tr(x, y, 1, -0.28);
      draw(
        '#8c5332',
        'M0 -1Q-21 -13 -5 -34L111 -171Q140 -202 214 -226L427 -360 512 -245 303 -129Q261 -51 213 -45L111 -61 40 -11Q20 2 0 -1Z',
      );
      draw(
        '#edaf77',
        'M6 -5Q-16 -13 1 -34L111 -167Q150 -201 216 -220L431 -354 496 -250 297 -131Q265 -61 213 -52L111 -66 36 -16Q19 -3 6 -5Z',
      );
      for (let j = 0; j < 3; j++) {
        box('#9a5331', 101 + j * 42, -119, 61, 98 - j * 6, 26);
        box('#f5b67e', 103 + j * 42, -122, 55, 95 - j * 6, 25);
      }
      if (t > 0.85) {
        c.globalAlpha = ease(t, 0.82, 1.26);
        oval('#312c26', 11, -16, 20, 12, -0.58);
        oval('#514637', 24, -23, 7, 9);
      }
      pop();
    }
  }
  function meet(id, t, g) {
    const b = talking(id, t, 'berger'),
      a = talking(id, t, 'anton');
    const entry = id === 'e01',
      p = entry ? clamp((t - 0.48) / 4.8) : 1;

    let u = p < 0.1 ? (p * p) / 0.18 : p > 0.9 ? 1 - (1 - p) ** 2 / 0.18 : (p - 0.05) / 0.9;
    let x = mix(-239, 432, u),
      moving = u > 0 && u < 1;
    const point = id === 'a02' ? ease(t, 2.1, 3.1) : id === 'e02' ? 1 - ease(t, 0, 1) : 0;
    const emphasis = id === 'a02' ? ease(t, 3.05, 3.85) : id === 'e02' ? 1 - ease(t, 0, 1.4) : 0;
    const check = id === 'a01' ? ease(t, 0.38, 2.28) : 0;
    room(g, emphasis, id === 'e02' ? fade(t, 7.3, 10.5, 0.5) : 0);
    const vx = id === 'a01' ? check : 0;
    rider(x, 656, {
      travel: x + 239,
      walk: moving,
      talk: b,
      t: g,
      look: entry ? 10 * (1 - ease(t, 4, 6)) : id === 'b02' ? 7 : point * -17,
      face: id === 'b02' ? 'surprised' : 'happy',
      speed: 0.7,
    });
    const ax = 923 - 104 * vx;
    let n = sin(t * 5) * 2 * (a ? 1 : 0.23);
    person('anton', ax, 653, 270, {
      walk: check > 0.02 && check < 0.97,
      talk: a,
      look: 7 + 12 * check - 22 * point + n,
      lean: 2 + 16 * check,
      face: id === 'a02' ? captions.cfa1eadc4c6 : id === 'b02' ? 'surprised' : 'happy',
      gesture: point > 0.45 ? captions.c251fecd592 : null,
    });
    if (id === 'a01' && t > 2.31) chainShot(t - 2.31);
    if (id === 'e02' && t > 7.65) {
      tr(-2420, -134, 2.95);
      room(g, 0, fade(t, 7.68, 10.2, 0.39));
      pop();
    }
  }
  function report(id, t, g, final = false) {
    room(g, 0, 0, 0, !final, final);
    let talkB = talking(id, t, 'berger'),
      talkA = talking(id, t, 'anton');
    if (final) {
      box(wood, 394, 165, 488, 286, 8);
      box(paper, 402, 171, 472, 272, 4);
      txt(captions.cbd5c67127a, 638, 227, 44, ink, 800, 'Fraunces');
      line(red, 3, 427, 269, 845, 269);
      txt(captions.c85234788ad, 638, 322, 32, ink, 650, 'Fraunces');
      txt(captions.c5aac11bf08, 638, 373, 36, ink, 650, 'Fraunces');
      screw(640, 186, 6);
      person('berger', 298, 646, 250, {
        talk: talkB,
        r: [400, 318, 0],
        lean: 6,
        look: -9,
        face: captions.cfa1eadc4c6,
      });
      person('anton', 1037, 650, 265, {
        talk: talkA,
        face: captions.c31e289f536,
        gesture: id === captions.cc6635f5d29 ? captions.c19051351bb : null,
      });
      return;
    }
    const ax = 862,
      by = 652,
      stroke = (t * 31) % 43,
      px = 549 + stroke,
      py = 401 + 3 * sin(t * 19);
    box('#72432f', 322, 407, 134, 18, 5);
    for (const x of [338, 427]) box(wood, x, 424, 18, 228, 5);
    person('anton', ax, by - 20, 256, {
      look: 12,
      lean: 8,
      talk: talkA,
      face: talkA ? captions.cfa1eadc4c6 : 'happy',
    });
    person('berger', 449, by - 104, 264, {
      sit: true,
      talk: talkB,
      lean: 9,
      look: 9,
      r: [px - 40, py - 34, 33],
    });
    for (let x of [416, 812]) {
      box(wood, x, 440, 41, 225);
      box('#b06e38', x, 440, 27, 224);
    }
    box('#603521', 378, 433, 524, 40);
    box('#bf7434', 373, 430, 540, 28, 4);
    draw('#dfa25e', 'M374 432 L415 383H866L913 432Z');
    draw(paper, 'M485 426L516 387H703L713 427Z');
    line(ink, 1.8, 542, 399, px, 399);
    line(ink, 2, 540, 409, 661, 409);
    line('#632f21', 7, px - 53, py - 56, px - 2, py - 4);
    line('#c88939', 3, px - 51, py - 55, px - 4, py - 6);
    line(ink, 2, px - 4, py - 6, px, py);
    c.save();
    c.beginPath();
    c.arc(px - 40, py - 34, 12, 0, tau);
    c.clip();
    const a = people.berger,
      h = a.C.m * 264;
    c.drawImage(a.buf, 449 - h * 0.375, by - 104 - (h * a.C.g) / 2048, h * 0.75, h);
    pop();
    txt(captions.cbd5c67127a, 645, 453, 21, paper, 650, 'Fraunces');
  }
  function filmScene(id, t, g) {
    if (L[id].who === 'narrator') t = stageTime(id, t);
    stage.S.t = g;
    if (['e01', 'b01', 'a01', 'b02', 'a02', 'e02'].includes(id)) return meet(id, t, g);
    if (id === 'b06' || id === 'a05' || id.startsWith('end')) return report(id, t, g, id.startsWith('end'));
    if (id === 'b03') {
      room(g);
      let x = -180 + t * 500;
      rider(x, 643, {
        ride: true,
        travel: x,
        t,
        face: captions.cfa1eadc4c6,
        talk: talking(id, t, 'berger'),
        rust: false,
      });
      return;
    }
    if (id[0] !== captions.c3f79bb7b43) {
      const a = talking(id, t, 'anton'),
        b = talking(id, t, 'berger');
      room(g);
      person('berger', 319, 637, 254, {
        talk: b,
        face: id === 'a03' ? captions.cfa1eadc4c6 : id === 'b04' ? 'surprised' : 'happy',
        look: b ? -4 : 7,
        lean: b ? 4 : 0,
        gesture: id === 'b04' ? captions.cdc2fc19d8f : null,
      });
      person('anton', 951, 639, 263, {
        talk: a,
        face: id === 'a03' ? captions.c31e289f536 : id === 'a06' ? 'surprised' : 'happy',
        look: a ? 1 : 5,
        lean: a ? 4 : 0,
        gesture: id === 'a04' ? captions.c251fecd592 : null,
      });
      bike(611, 661, 0.92, { color: id === 'b05' ? '#cc3b24' : '#285e56', t, shine: id === 'b05' ? 0.8 : 0 });
      if (id === 'b05') {
        ring('#343338', 8, 648, 478, 42);
        box('#e4a243', 631, 509, 34, 29, 5);
      }
      if (L[id].slip) {
        for (const x of [464, 791]) line(wood, 4, x, 152, x, 187);
        box('#fff1cf', 398, 184, 487, 97, 4);
        txt(
          '✕   ' +
            {
              a06: captions.c146b1aacb7,
              b07: captions.ce6d2fd009a,
              a07: captions.cf95214eb5c,
              b08: captions.c71e6329d0c,
            }[id],
          642,
          235,
          33,
          '#9d3024',
          740,
          'Fraunces',
          455,
        );
      }
      return;
    }
    if (id === 'e05' && t < 4.63) return chainShot(t, true);
    if (id === 'e08' && t > 3.39 && t < 6.3) return trySaddle(t - 3.39, g);
    if (id === 'e14' && t < 3.31) return chalkMark(t, g);
    if (id === 'e17' && t < 3.68) return loanBike(t, g);
    drawLesson(id, t, g);
  }

  function repairScene(n, phase, t, g, choice, reaction, rt) {
    room(g, phase === 'good' ? 0.65 : 0, 0, 0, false, true);
    const good = phase === 'good',
      bad = phase === 'bad',
      act = n === 2;
    const self = act && choice === captions.c2786a335ce,
      done = act && choice === captions.c320e213d9a;
    const ride = good ? ease(t, 1.35, 3.3) : 0,
      work = good ? fade(t, 0, 1.56, 0.3) : 0;
    const drop = bad && !act ? ease(t, 0, 0.51) : 0,
      dist = 985 * ride;
    const colors = ['#bd4735', '#418e87', '#c49a3a', '#6f5874', '#385e91'];
    for (let j = Math.min(3, 9 - n); j > 0; j--) {
      bike(56 + 153 * j - (act && good ? 105 * ride : 0), 589 - j * 11, 0.5, {
        color: colors[(j + n) % 5],
        magic: self,
        shine: done ? 1 : 0,
        t: g,
        tag: n + j + 1,
      });
    }
    const bx = 755,
      by = 662;
    const focus = good ? work : 0,
      hit = focus * sin(t * 24),
      talk = (who) => talking(reaction, rt, who);
    const who = talk('berger') ? 'berger' : 'anton';
    if (who === 'berger') person('berger', 351, 645, 255, { talk: true, face: 'surprised' });
    const ax = 849;
    person('anton', ax, 638, 260, {
      lean: 6 + 19 * focus,
      look: bad ? 17 : 9 + 5 * hit,
      talk: talk('anton'),
      face: bad ? 'surprised' : good ? captions.cfa1eadc4c6 : 'happy',
      r: work > 0.03 ? [ax - 94, 393 + 15 * hit, 46] : null,
      gesture: ride > 0.6 ? captions.c4b125ec99a : null,
    });
    const x = bx - dist;
    bike(x, by, 0.9, {
      color: colors[n % 5],
      travel: -dist,
      t: g,
      crank: 0.64 + focus * t * 9,
      slack: drop,
      shine: done ? 1 : good ? ease(t, 0.65, 1.3) : 0,
      magic: self,
      tag: n + 1,
      rust: !good,
    });
    if (work > 0.06) {
      wrench(ax - 94, 393 + hit * 15, 1.08, 3.48 + 0.43 * hit);
      frontFingers('anton', ax, 638, 260, ax - 94, 393 + hit * 15);
      sparkle(ax - 123, 478, 0.8 + 0.48 * hit);
    }
    if (good && t > 1.1 && t < 2.4)
      for (let j = 0; j < 3; j++)
        ring('#fff6b7', 3, 855 - dist, 421, 20 + 14 * j + 13 * sin(t * 3), -1.53, -0.37);
    if (bad && act) {
      for (const x of [389, 750]) {
        line(wood, 4, x, 160, x, 187);
        screw(x, 161, 3);
      }
      box(paper, 334, 174, 469, 113, 7);
      txt(captions.c49372b8af4 + choice + captions.ccd93fdc848, 568, 210, 31, ink, 760, 'Fraunces', 445);
      txt(self ? captions.c64fc723ab4 : captions.c8980db9253, 568, 252, 25, red);
    }
    if (bad && !act) {
      for (let j = 0; j < 3; j++) {
        let x = 621 + j * 24,
          y = 598 + 23 * sin(t * 9 + j);
        if (t < 0.75) sparkle(x, y, 0.6);
      }
    }
  }

  function loanBike(t, g) {
    room(g);
    const k = clamp(t / 3.3),
      v = k < 0.8 ? k / 0.9 : 1 - (1 - k) ** 2 / 0.36;
    let x = 1309 - 582 * v,
      y = 656,
      gripX = x - 80,
      gripY = y - 293;
    const ax = x + 9,
      ay = y - 4,
      z = 265;
    person('berger', 296, 643, 254, { face: captions.cfa1eadc4c6, look: 8 + sin(t * 3) });
    person('anton', ax, ay, z, { walk: k < 0.98, r: [gripX, gripY, 24], lean: 7, look: 8, speed: 0.79 });
    tr(x, y, -1, 0, 1);
    bike(0, 0, 1, { color: '#d74124', travel: 582 * v, shine: 0.78, t: g });
    pop();
    frontFingers('anton', ax, ay, z, gripX, gripY);
  }
  function frontFingers(key, x, y, z, mx, my) {
    c.save();
    c.beginPath();
    c.ellipse(mx, my - 2, 13.5, 12.5, 0, 0, tau);
    c.clip();
    let a = people[key],
      h = a.C.m * z;
    c.drawImage(a.buf, x - h * 0.375, y - (h * a.C.g) / 2048, h * 0.75, h);
    pop();
  }
  function chalkMark(t, g) {
    room(g);
    const k = ease(t, 0, 1.34),
      ax = 1040 - 242 * k,
      bend = ease(t, 1.12, 1.78) - ease(t, 2.65, 3.27);
    const x = 573,
      y = 647,
      u = ease(t, 1.78, 2.65),
      d = u < 0.4 ? u / 0.4 : 1 - (u - 0.4) / 0.6;
    const mx = mix(ax - 34, 679 + 54 * u, bend),
      my = mix(411, 392 + 23 * d, bend);
    person('anton', ax, 650, 267, {
      walk: t < 1.28,
      r: [mx, my, 65],
      look: 16 + 6 * bend,
      lean: 5 + 21 * bend,
      face: 'happy',
    });
    bike(x, y, 1, { rust: true });
    line('#53331f', 2, 661, 354, 695, 405, 644, 354);
    box('#533523', 645, 399, 104, 62, 5);
    box('#325b4b', 649, 403, 96, 54, 3);
    screw(696, 404, 3);
    line('#e5d0ad', 8, mx, my, mx - 8, my + 29);
    line(paper, 5, mx - 2, my, mx - 9, my + 30);
    frontFingers('anton', ax, 650, 267, mx, my);
    if (u > 0) {
      line(paper, 5, 670, 422, 670 + 54 * Math.min(0.4, u), 422 + 23 * Math.min(1, u / 0.4));
      if (u > 0.4) line(paper, 5, 692, 445, 670 + 54 * u, 422 + 23 * d);
    }
  }
  function trySaddle(t, g) {
    room(g);
    const s = ease(t, 0.08, 1.19),
      bob = sin(s * Math.PI) * 5;
    person('anton', 1014, 646, 257, { face: captions.cfa1eadc4c6, look: 5 + sin(t * 3) });
    rider(526, 652, {
      ride: true,
      t,
      face: s > 0.84 ? captions.cfa1eadc4c6 : 'happy',
      look: 16 * (1 - s),
      rust: false,
      settle: 20 * (1 - s) - bob,
    });
    if (s > 0.75 && t < 2.4) sparkle(432, 393, 0.9 * fade(t, 1, 2.4));
  }

  // subtitles
  const plain = (s) => s.replace(/\{\w+:([^}]+)\}/g, '$1');

  const { cuts, translationCuts } = film;
  function splitAt(text, starts) {
    let p = 0,
      result = [];
    for (const start of starts || []) {
      const next = text.indexOf(' ' + start, p);
      if (next < 0) throw Error(captions.c66201908a8 + start + captions.c2eb9d0d30d + text);
      result.push(text.slice(p, next));
      p = next + 1;
    }
    result.push(text.slice(p));
    return result;
  }
  function makeSubtitles(id, l) {
    const de = splitAt(plain(l.text), cuts[id]);
    let en = l.gloss ? splitAt(l.gloss, translationCuts[id]) : [];
    if (l.gloss && de.length !== en.length) throw Error(captions.cf0fa9f4857 + id);
    const accented = [];
    for (let [, lang, phrase] of l.spans) {
      const parts = phrase.split(' ');
      for (let w of parts) accented.push(lang === 'de');
    }
    const source = l.text
      .replace(/\{(\w+):([^}]+)\}/g, (_, type, s) =>
        s
          .split(' ')
          .map((w) => (type === 'de' ? '' : '•') + w)
          .join(' '),
      )
      .split(' ');
    let at = 0;
    return de.map((s, i) => {
      const start = at ? l.words[at] : 0;
      const words = s.split(' ').map((text) => {
        let emphasis = accented[at] || source[at]?.includes('•');
        at++;
        return { text, emphasis };
      });
      return { start, s, translation: en[i] || '', words, slip: l.slip };
    });
  }
  const subtitles = Object.fromEntries(Object.entries(L).map(([k, line]) => [k, makeSubtitles(k, line)]));
  function currentSub(id, t) {
    return subtitles[id].findLast((s) => s.start <= t + 0.025) || subtitles[id][0];
  }

  function splitLines(q) {
    c.font = captions.c5d7e529153;
    const width = (words) => c.measureText(words.map((w) => w.text).join(' ')).width;
    const first = q.slip ? [{ text: '✕', miss: true }, ...q.words] : q.words;
    if (q.translation) return [first, [{ text: q.translation, gloss: true }]];
    if (width(first) <= 1152) return [first];
    let best = 1,
      smallest = Infinity;
    for (let i = 1; i < first.length; i++) {
      let l = first.slice(0, i),
        r = first.slice(i);
      const tail = l.at(-1).text,
        penalty = /^(a|an|the|or|of|with|to|Herrn?|Meister|Partizip|zu|ein|die|im|in|der)$/i.test(tail)
          ? 210
          : 0;
      const cost = Math.max(width(l), width(r)) + penalty - (/[.,?!:]$/.test(tail) ? 94 : 0);
      if (cost < smallest) {
        best = i;
        smallest = cost;
      }
    }
    return [first.slice(0, best), first.slice(best)];
  }
  let showCC = true;
  function paintSubtitle(q) {
    if (!q || !showCC) return;
    c.save();
    const lines = q.rows ?? (q.rows = splitLines(q)),
      two = lines.length > 1;

    const heights = two ? [48, 44] : [52],
      bottom = 700;
    let y = bottom - (two ? heights[0] + heights[1] : heights[0]);
    for (let [i, words] of lines.entries()) {
      const translation = words[0].gloss,
        size = translation ? 35 : two ? 40 : 42;
      c.font = (translation ? '480 ' : '580 ') + size + captions.cb58f0f953d;
      c.textBaseline = 'middle';
      c.textAlign = 'left';
      const widths = words.map((w, j) => c.measureText((j ? ' ' : '') + w.text).width);
      const w = widths.reduce((a, b) => a + b, 0),
        scale = Math.min(1, 1174 / w);
      const h = heights[i];
      const visible = w * scale;
      box('rgba(8,12,14,.86)', 640 - visible / 2 - 15, y - 2, visible + 30, h + 4, 6);
      tr(640 - visible / 2, y + h * 0.5 + 0.5, scale);
      let x = 0;
      for (let [j, v] of words.entries()) {
        c.fillStyle = v.miss ? '#ff9a7a' : v.emphasis ? '#ffda76' : translation ? '#e1eee9' : '#fff';
        c.fillText((j ? ' ' : '') + v.text, x, 0);
        x += widths[j];
      }
      pop();
      y += h;
    }
    c.restore();
  }

  function stageTime(id, t) {
    let a = L[id].animation;
    for (let j = 1; j < a.length; j++) {
      let [x, y] = a[j - 1],
        [x1, y1] = a[j];
      if (t <= x1) return mix(y, y1, (t - x) / (x1 - x || 1));
    }
    return t - a.at(-1)[0] + a.at(-1)[1];
  }

  // player
  const clips = Object.keys(L).filter((i) => L[i].act <= 10),
    rounds = film.practice;
  let duration = 0,
    seq = clips.map((id) => {
      const { act, dur } = L[id],
        start = duration;
      const linger = { a01: 2.6, e09: 1.06, b03: 0.19, e18: 0.75, e29: 0.9 }[id] ?? 0.42;
      duration += dur + linger;
      return { id, start, end: duration, act };
    });
  const starts = titleList.map((_, i) => seq.find((s) => s.act === i + 1).start);
  const whole = seq,
    length = duration;
  let beginning, viewed, cover;
  // the whole film, or only one of its sections (the guided lesson changes the section in place)
  function choose(part) {
    film.part = part;
    seq = part == null ? whole : whole.filter((s) => s.act === part + 1);
    duration = part == null ? length : seq.at(-1).end;
    beginning = seq[0].start;
    viewed = viewingTime(
      seq,
      seq.map((s) => L[s.id]),
    );
    // the picture before a section starts: its first finished board instead of an empty one
    const full = part > 0 ? seq.find((s) => boardData[s.id]) : null;
    cover = full ? [full.id, L[full.id].dur - 0.05, full.start] : [part == null ? 'b01' : seq[0].id, 0, beginning];
  }
  choose(film.part);
  const icons = {
    prev: 'M5 5v14M19 5 8 12l11 7Z',
    next: 'M19 5v14M5 5l11 7-11 7Z',
    play: 'M7 4l12 8-12 8Z',
    pause: 'M8 5v14M16 5v14',
    sound: 'M3 9v6h4l5 4V5L7 9ZM16 8q4 4 0 8M19 5q7 7 0 14',
    muted: 'M3 9v6h4l5 4V5L7 9ZM16 9l6 6m0-6-6 6',
    wide: 'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  };
  function svg(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[name] + '"/></svg>';
  }
  const fmt = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const escapeText = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  function rich(s) {
    return escapeText(s).replace(/\{(\w+):([^}]+)\}/g, '<mark class="$1">$2</mark>');
  }
  let clockDt = 1 / 30,
    pos = beginning,
    run = false,
    mode = 'film',
    prev = 0,
    lastFrame = 0,
    silent = false,
    poster = true,
    until = null, // the end of a single sentence
    lastCap = '',
    context;
  // the recording leads and the picture follows it (voice.js)
  const sound = createVoice({
      refused: (e) => {
        if (e.name === 'NotAllowedError') $('notice').textContent = 'Tap the sound button to enable audio.';
      },
    }),
    voice = sound.element,
    stopVoice = sound.stop;
  // the learner's speed, and the ideas the film stops after (tempo.js)
  const tempo = createTempo({
    apply: (rate) => {
      voice.defaultPlaybackRate = voice.playbackRate = rate;
    },
    tell: (k, state) => window.frameElement?.dkClip?.idea?.(k, state),
  });
  let rested = ''; // the line of the whole film that has had its breath
  for (const [id, line] of Object.entries(L)) line.id ??= id;
  function cue(id, t, playing) {
    if (playing) sound.say(L[id], t);
    else if (sound.current) stopVoice();
  }
  function enableSfx() {
    if (!context && window.AudioContext) context = new AudioContext();
    if (context?.state === 'suspended') context.resume();
  }
  function effect(kind) {
    if (!context || silent) return;
    let base = context.currentTime;
    const tone = (at, f, stop, d, g, type = 'sine') => {
      const osc = context.createOscillator(),
        amp = context.createGain(),
        t = base + at;
      osc.type = type;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(stop, t + d);
      amp.gain.setValueAtTime(0.0001, t);
      amp.gain.exponentialRampToValueAtTime(g, t + 0.007);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + d);
      osc.connect(amp).connect(context.destination);
      osc.start(t);
      osc.stop(t + d);
    };
    if (kind === 'bell')
      for (let o of [0, 0.135])
        for (let f of [1260, 2330, 3591]) tone(o, f, f * 0.992, 0.91, (0.045 * 1260) / f);
    if (kind === 'clank')
      for (let i = 0; i < 5; i++) tone(0.055 * i, 792 - i * 78, 130, 0.17, 0.05, 'triangle');
    if (kind === 'squeak') {
      tone(0, 900, 1490, 0.19, 0.019, 'triangle');
      tone(0.11, 1440, 630, 0.21, 0.015);
    }
    if (kind === 'oil') tone(0, 700, 260, 0.113, 0.026);
  }
  const snd = [
    ['e01', 2.09, 'squeak'],
    ['e01', 5, 'squeak'],
    ['e05', 0.82, 'oil'],
    ['e05', 1.63, 'oil'],
    ['e05', 2.44, 'oil'],
    ['e05', 3.25, 'oil'],
    ['b03', 2.18, 'bell'],
  ];
  function caption(id, t) {
    if (document.documentElement.classList.contains('bare')) return; // in a step the sentence stands beside the picture
    const q = currentSub(id, t);
    paintSubtitle(q);
    if (lastCap !== q) {
      lastCap = q;
      const speaker = { narrator: 'Narrator', anton: 'Meister Anton', berger: 'Herr Berger' }[L[id].who];
      $('spoken').textContent = [speaker, q.slip ? 'Find the mistake' : '', q.s, q.translation]
        .filter(Boolean)
        .join(' · ');
    }
  }
  function locate(at) {
    return seq.find((s) => s.end > at) || seq.at(-1);
  }
  function frame(at, force = false) {
    const { id, act, start } = locate(at),
      t = at - start;
    if (!poster) {
      for (const [who, sec, k] of snd)
        if (run && id === who && t >= sec && t - clockDt < sec && !force) effect(k);
      filmScene(id, t, at);
      if (at < duration) caption(id, t);
      cue(id, t, run);
    } else {
      filmScene(...cover);
    }
    const board = boardData[id];
    $('read').hidden = poster || !board;
    if (board && !poster) {
      const boardTime = stageTime(id, t);
      const key =
        id +
        '-' +
        board[1].filter(([at]) => boardTime >= at).length +
        (id === 'e09' && boardTime >= 3 ? '-rel' : '');
      if ($('read').dataset.key !== key) {
        $('read').dataset.key = key;
        const rows = board[1].filter(([at]) => at <= boardTime);
        if (id === 'e28')
          rows.push([0, captions.c1737602f8b], [0, captions.c58dfae185f], [0, captions.c81b9d18e2e]);
        if (id === 'e09' && boardTime >= 3) rows.push([3, captions.ccbd1717a98]);
        $('rows').innerHTML =
          '<h3>' +
          escapeText(board[0]) +
          '</h3>' +
          rows
            .map(
              ([, s, en]) => '<p>' + rich(s) + (en ? '<small>' + escapeText(en) + '</small>' : '') + '</p>',
            )
            .join('');
      }
    }
    if ($('scrub').valueAsNumber !== at) $('scrub').value = at;
    $('time').textContent = fmt(viewed(at)) + ' / ' + fmt(viewed(duration));
    $('chapters').value = act - 1;
    $('prev').disabled = act === 1 && at < 1;
    $('next').disabled = act === 10;
  }
  function hero() {
    $('toggle').innerHTML = svg(run ? 'pause' : 'play');
    $('toggle').ariaLabel = run ? 'Pause' : 'Play';
    $('hero').hidden = run || (!poster && pos < duration);
    $('hero').innerHTML = svg('play') + (poster ? (film.part == null ? 'Play film' : 'Play clip') : pos >= duration ? 'Replay' : 'Resume');
  }
  function release(whole) {
    const u = until;
    until = null;
    u?.ok(whole);
  }
  function seek(at, go = run) {
    stopVoice();
    release(false);
    poster = false;
    tempo.setSlow(false);
    tempo.jump();
    rested = '';
    pos = Math.min(Math.max(at, beginning), duration);
    run = go;
    prev = performance.now();
    lastFrame = prev;
    hero();
    frame(pos, true);
  }
  function toggle() {
    if (mode !== 'film') return;
    enableSfx();
    seek(pos >= duration ? 0 : pos, !run);
  }
  function goSection(n) {
    seek(starts[Math.min(9, Math.max(0, n))], true);
  }
  function grade(q, answer) {
    const norm = (s) =>
      s
        .normalize('NFC')
        .trim()
        .replace(/^[„“"»«]+|[.“"”«»]+$/g, '')
        .replace(/\s*,\s*/g, ', ')
        .replace(/\s+/g, ' ')
        .trim();
    let a = norm(answer);
    const targets = q.answers.map(norm);
    if (targets.includes(a)) return 'ok';
    if (q.kind === 'type' && targets.some((s) => s.toLocaleLowerCase('de') === a.toLocaleLowerCase('de')))
      return 'case';
    return 'miss';
  }
  let n = 0,
    tries = 0,
    score = 0,
    state = 'ask',
    choice = '',
    since = 0,
    results = [],
    timeInGame = 0,
    heard = null,
    bell = false;
  function gameFrame() {
    let t = timeInGame - since,
      reaction = '',
      rt = 0;
    heard = null;
    if (state === 'end') {
      const second = t > L.end1.dur + 0.44,
        id = second ? 'end2' : 'end1',
        at = second ? t - L.end1.dur - 0.44 : t;
      filmScene(id, at, timeInGame);
      heard = { l: L[id], t: at };
      cue(id, at, true);
      caption(id, at);
      return;
    }
    if (state === 'bad') {
      rt = t;
      for (let r of rounds[n].react) {
        if (rt < L[r].dur + 0.26) {
          reaction = r;
          break;
        }
        rt -= L[r].dur + 0.26;
      }
      if (reaction) {
        heard = { l: L[reaction], t: rt };
        cue(reaction, rt, true);
      }
    }
    if (state === 'good' && t >= 1.12 && !bell) {
      effect('bell');
      bell = true;
    }
    repairScene(n, state, t, timeInGame, choice, reaction, rt);
    if (reaction) caption(reaction, rt);
    else if (lastCap) {
      lastCap = '';
      $('spoken').textContent = '';
    }
  }
  function dots() {
    $('dots').innerHTML = rounds
      .map((_, i) => '<span class="' + (results[i] || (i === n ? 'now' : '')) + '"></span>')
      .join('');
    $('count').textContent = n === 10 ? 'Workshop closed' : 'Bike ' + (n + 1) + ' of 10';
  }
  function round() {
    stopVoice();
    state = 'ask';
    choice = '';
    since = timeInGame;
    bell = false;
    lastCap = '';
    $('spoken').textContent = '';
    $('answer').hidden = false;
    $('again').hidden = true;
    $('continue').hidden = true;
    $('result').textContent = '';
    $('options').replaceChildren();
    dots();
    const q = rounds[n];
    $('question').textContent = q.q;
    $('type').disabled = $('check').disabled = false;
    $('type').value = '';
    $('writing').hidden = q.kind !== 'type';
    const choices = [...q.options];

    if (choices.length) choices.push(...choices.splice(0, (n * 7 + 1) % 3));
    for (const [j, option] of choices.entries()) {
      const b = document.createElement('button');
      b.type = 'button';
      b.lang = 'de';
      b.dataset.val = option;
      b.innerHTML = '<span>' + String.fromCharCode(65 + j) + '</span>' + escapeText(option);
      b.onclick = () => submit(option);
      $('options').append(b);
    }
    gameFrame();
  }
  function submit(a) {
    if (state !== 'ask') return;
    if (!a.trim()) {
      $('result').textContent = 'Write a sentence first.';
      return;
    }
    const q = rounds[n],
      answer = grade(q, a);
    if (answer === 'case') {
      $('result').innerHTML = '<strong>Check the capital letters.</strong> The words are right.';
      return;
    }
    enableSfx();
    choice = a;
    since = timeInGame;
    tries++;
    const ok = answer === 'ok';
    state = ok ? 'good' : 'bad';
    $('type').disabled = $('check').disabled = true;
    for (let b of $('options').children) {
      b.disabled = true;
      if (a === b.dataset.val) b.classList.add(ok ? 'correct' : 'miss');
      if (!ok && tries >= 3 && grade(q, b.dataset.val) === 'ok') b.classList.add('correct');
    }
    if (ok) {
      if (tries === 1) score++;
      $('result').innerHTML = '<b>Correct!</b> This bike is ready.';
      if (q.answers.length > 1)
        $('result').innerHTML +=
          '<br>Also correct<br>' +
          q.answers
            .filter((s) => grade({ ...q, answers: [s] }, a) !== 'ok')
            .map(escapeText)
            .join('<br>');
    } else {
      if (n !== 2) effect('clank');
      const why = q.react
        .map((r) => rich(L[r].text) + (L[r].gloss ? ' <i>' + escapeText(L[r].gloss) + '</i>' : ''))
        .join('<br>');
      $('result').innerHTML =
        '<strong>Not quite.</strong><details class="review"><summary>Read the explanation</summary>' +
        why +
        '</details>';
      if (tries >= 3)
        $('result').innerHTML += '<p><b>Model answer</b><br>' + escapeText(q.answers[0]) + '</p>';
    }
    if (ok || tries >= 3) {
      results[n] = ok ? 'good' : 'help';
      dots();
      $('continue').hidden = false;
      $('continue').textContent = n === 9 ? 'Finish' : 'Next bike →';
    } else $('again').hidden = false;
    gameFrame();
  }
  function finish() {
    stopVoice();
    state = 'end';
    since = timeInGame;
    dots();
    $('answer').hidden = true;
    $('again').hidden = true;
    $('question').textContent = 'All ten rounds complete';
    $('result').textContent = score + ' of 10 correct on the first try.';
    $('continue').textContent = 'Play again';
    gameFrame();
  }
  function playAlong() {
    enableSfx();
    run = false;
    stopVoice();
    poster = false;
    mode = 'game';
    n = 0;
    score = 0;
    results = [];
    tries = 0;
    $('read').hidden = true;
    $('practice').hidden = false;
    $('transport').hidden = $('hit').hidden = true;
    document.body.classList.add('exercise');
    round();
  }
  function watch() {
    mode = 'film';
    stopVoice();
    document.body.classList.remove('exercise');
    $('practice').hidden = true;
    $('transport').hidden = $('hit').hidden = false;
    lastCap = '';
    seek(pos >= duration ? 0 : pos, false);
  }
  function loop(now) {
    requestAnimationFrame(loop);
    if (suspended || document.hidden || now - lastFrame < 1000 / 32) return;
    const elapsed = Math.max(0, (now - prev) / 1000);
    prev = lastFrame = now;
    clockDt = Math.min(elapsed, 0.1);
    if (mode === 'game') {
      if (sound.interrupted) sound.giveUp();
      const step = Math.min(elapsed, 0.2);
      timeInGame += heard ? sound.step(heard.l, heard.t, step * tempo.rate) - heard.t : step;
      gameFrame();
      return;
    }
    if (!run) return;
    if (sound.interrupted) {
      // a call or unplugged headphones: the film waits for the viewer
      run = false;
      stopVoice();
      hero();
      return;
    }
    if (tempo.resting(elapsed)) return;
    const { id, start } = locate(pos),
      before = pos;
    pos = Math.min(duration, start + sound.step(L[id], pos - start, elapsed * tempo.rate));
    if (until && pos >= until.at) {
      pos = until.at;
      run = false;
      stopVoice();
      hero();
      frame(pos);
      release(true);
      return;
    }
    if (!until && film.part != null) {
      const k = tempo.reached(before, pos);
      if (k >= 0 && !tempo.through) {
        pos = tempo.ideas[k].to;
        run = false;
        stopVoice();
        hero();
        frame(pos);
        tempo.ended(k);
        return;
      }
      // a film that goes on by itself rests between two lines, never inside a recording
      if (k >= 0 && pos - start >= L[id].dur) tempo.breathe();
      tempo.follow(pos);
    } else if (film.part == null && L[id].who === 'narrator' && pos - start >= L[id].dur && rested !== id) {
      rested = id;
      tempo.breathe();
    }
    if (pos >= duration) {
      window.frameElement?.dkClip?.done();
      run = false;
      hero();
      stopVoice();
    }
    frame(pos);
  }
  function controls() {
    for (const k of ['prev', 'next', 'sound', 'wide']) $(k).innerHTML = svg(k);
    $('cc').onclick = $('gameCC').onclick = () => {
      showCC = !showCC;
      for (const id of ['cc', 'gameCC']) $(id).setAttribute('aria-pressed', String(showCC));
      if (mode === 'game') gameFrame();
      else frame(pos, true);
    };
    $('scrub').min = beginning;
    $('scrub').max = duration;
    $('chapters').innerHTML = titleList
      .map((s, i) => '<option value="' + i + '">' + (i + 1) + ' · ' + escapeText(s) + '</option>')
      .join('');
    $('chapters').onchange = () => goSection(+$('chapters').value);
    $('scrub').oninput = () => {
      seek(+$('scrub').value);
      if (film.part != null) tempo.follow(pos);
    };
    $('prev').onclick = () => {
      const { act } = locate(pos);
      goSection(act - 1 - (pos - starts[act - 1] < 2 ? 1 : 0));
    };
    $('next').onclick = () => goSection(locate(pos).act);
    $('hit').onclick = $('toggle').onclick = toggle;
    $('readspeaker').innerHTML = svg('sound');
    $('readspeaker').onclick = $('sound').onclick = () => {
      enableSfx();
      silent = !silent;
      voice.muted = silent;
      $('sound').innerHTML = svg(silent ? 'muted' : 'sound');
      $('readspeaker').innerHTML = $('sound').innerHTML;
      $('readspeaker').ariaLabel = $('sound').ariaLabel = silent ? 'Unmute' : 'Mute';
      $('notice').textContent = '';
    };
    speedButton(tempo, $('wide'));
    $('wide').onclick = () =>
      document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    if (!document.fullscreenEnabled) $('wide').hidden = true;
    $('read').ontoggle = () => {
      if ($('read').open && run) toggle();
    };
    $('playAlong').onclick = playAlong;
    $('back').onclick = watch;
    $('again').onclick = () => {
      let v = $('type').value;
      round();
      $('type').value = v;
      if (v) $('type').focus();
    };
    $('continue').onclick = () => {
      tries = 0;
      if (n === 10) return playAlong();
      if (++n === 10) finish();
      else round();
    };
    for (let ch of captions.cddf6d68a0d) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = ch;
      b.onclick = () => {
        const input = $('type');
        if (input.disabled) return;
        input.setRangeText(ch, input.selectionStart, input.selectionEnd, 'end');
        input.focus();
      };
      $('extra').append(b);
    }
    $('answer').onsubmit = (e) => {
      e.preventDefault();
      submit($('type').value);
    };
    $('type').onkeydown = (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        submit($('type').value);
      }
    };
    document.addEventListener('keydown', (e) => {
      if (
        e.code === 'KeyC' &&
        !e.repeat &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey &&
        !e.target.matches('input,textarea,select')
      ) {
        $('cc').click();
        return;
      }
      if (mode !== 'film' || e.target.matches('input,select,button,textarea')) return;
      if (e.code === 'Space') {
        e.preventDefault();
        toggle();
      }
      if (e.key === 'ArrowLeft') seek(pos - 5);
      if (e.key === 'ArrowRight') seek(pos + 5);
    });
    document.addEventListener('visibilitychange', () => {
      prev = performance.now();
      if (document.hidden) {
        stopVoice();
        run = false;
        hero();
      }
    });
  }
  async function init() {
    await warmup();
    controls();
    for (let i = 0; i < 5; i++) {
      await new Promise(requestAnimationFrame);
      frame(beginning);
    }
    $('transport').hidden = false;
    $('loading').hidden = true;
    hero();
    window.ready = true;
    prev = performance.now();
    requestAnimationFrame(loop);
  }

  let suspended = false;
  listen((paused) => {
    suspended = paused;
    if (paused) {
      run = false;
      stopVoice();
      release(false);
      hero();
    }
  });
  await init();
  // What the guided lesson asks of a film (guide.js), the same as in stage.js.
  const moment = (id, t) =>
    whole.find((s) => s.id === id).start + Math.max(0, Math.min(t ?? L[id].dur, L[id].dur - 0.02));
  const stand = (to) => {
    stopVoice();
    choice = to;
    since = timeInGame;
    lastCap = '';
    $('spoken').textContent = '';
    gameFrame();
  };
  return {
    // the ideas of the open section, as beats.js gives them
    ideas(list) {
      tempo.setIdeas(
        list.map(({ from, to }) => {
          const place = (id) => whole.find((s) => s.id === id),
            z = place(to[0]),
            dur = L[to[0]].dur;
          return {
            from: place(from[0]).start + from[1],
            to: z.start + (to[1] ?? dur + Math.min(0.3, (z.end - z.start - dur) * 0.6)),
          };
        }),
      );
    },
    idea(k, slow) {
      suspended = false;
      mode = 'film';
      enableSfx();
      seek(tempo.ideas[k]?.from ?? beginning, false);
      tempo.jump(k);
      tempo.setSlow(slow);
      run = true;
      prev = performance.now();
      hero();
      frame(pos, true); // the sound has to begin within the learner's tap
    },
    pace({ speed, through }) {
      if (speed) tempo.setSpeed(speed);
      if (through !== undefined) tempo.setThrough(through);
    },
    async part(i) {
      await film.load(i);
      seek(pos, false);
      mode = 'film';
      choose(i);
      poster = true;
      pos = beginning;
      $('scrub').min = beginning;
      $('scrub').max = duration;
      hero();
      frame(pos, true);
    },
    play() {
      suspended = false;
      mode = 'film';
      enableSfx();
      seek(pos >= duration ? beginning : pos, true);
    },
    still([id, , to]) {
      mode = 'film';
      seek(moment(id, to), false);
    },
    line([id, from, to], slow) {
      suspended = false;
      mode = 'film';
      seek(moment(id, from || 0), false);
      tempo.setSlow(slow);
      return new Promise((ok) => {
        until = { at: moment(id, to), ok };
        run = true;
        prev = performance.now();
        hero();
        frame(pos, true); // the sound has to begin within the learner's tap
      });
    },
    async round(k) {
      await film.loadLines(rounds[k].react).catch(() => {});
      seek(pos, false);
      mode = 'game';
      n = k;
      tries = 0;
      state = 'ask';
      bell = false;
      stand('');
    },
    answer(ok, value) {
      suspended = false;
      enableSfx();
      state = ok ? 'good' : 'bad';
      stand(value);
    },
    again() {
      state = 'ask';
      stand('');
    },
    pause() {
      run = false;
      stopVoice();
      release(false);
      hero();
    },
  };
}
