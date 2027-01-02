import { createHaende } from './haende.js?v=872462017';
import { viewingTime } from './pace.js?v=1819208732';
import { createVoice } from './voice.js?v=2861184641';
import { boardRows } from './board.js?v=2012840098';
import { createTempo, speedButton } from './tempo.js?v=733580097';
import { fullScreen } from './full.js?v=387026308';

// The private lesson supplies all speech, text, practice and drawing labels.
export async function mount(film, listen) {
  let full;
  const captions = film.labels;

  // direction
  const rigs = {
    opa: ['a01', 1.7595, 2024.7, 'Opa Sepp'],
    anton: ['a02', 2.1286, 2028.8, 'Meister Anton'],
    lena: ['a03', 1.9725, 2027.2, 'Lena'],
    huber: ['a04', 1.7248, 2024.3, 'Frau Huber'],
    berger: ['a05', 2.204, 2029.4, 'Herr Berger'],
    adler: ['a06', 1.9531, 2027, 'Frau Adler'],
    liv: ['c01', 1.3026, 2016.6, 'Liv'],
    max: ['c02', 1.4584, 2019.9, 'Max'],
  };
  const [place, story, setName, scheme, pair, things, device, tagline] = film.direction,
    leads = pair.split(' '),
    gear = things.split(' ');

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
        const [name, m, g] = rigs[key],
          C = { id: name.toUpperCase(), m, g };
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
  // chapter 26 has its own pictures: a presentation at the town hall
  const { townHall } = film.id === 426 ? await import('./rathaus.js?v=2154437397') : {};
  let hall;
  async function warmup() {
    await cast();
    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    probe.canvas.width = 2;
    probe.canvas.height = 2;
    for (let i = 0; i < 480; i++) {
      await new Promise(requestAnimationFrame);
      for (const key of film.cast) actor(key, -700, 638, 255);
      if (
        i % 4 === 0 &&
        Object.values(people).every((a) => {
          probe.clearRect(0, 0, 2, 2);
          probe.drawImage(a.buf, 0, 0, 1, 1, 0, 0, 1, 1);
          probe.drawImage(a.buf, 300, 455, 1, 1, 1, 0, 1, 1);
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

  // paint
  const pi = Math.PI,
    tau = pi * 2,
    { sin, cos } = Math,
    sat = (n) => Math.max(0, Math.min(1, n)),
    mix = (a, b, t) => a + (b - a) * t;
  function ease(t, a = 0, b = 1) {
    const q = sat((t - a) / (b - a));
    return q * q * (3 - 2 * q);
  }
  function flight(p, h) {
    return 4 * h * p * (1 - p);
  }
  function at(x, y, s = 1, r = 0, sy = s) {
    c.save();
    c.translate(x, y);
    c.rotate(r);
    c.scale(s, sy);
  }
  const back = () => c.restore();
  function box(fill, x, y, w, h, r = 0) {
    c.beginPath();
    c.roundRect(x, y, w, h, Math.max(0, r));
    c.fillStyle = fill;
    c.fill();
  }
  function oval(fill, x, y, w, h = w, r = 0) {
    c.beginPath();
    c.ellipse(x, y, Math.abs(w), Math.abs(h), r, 0, tau);
    c.fillStyle = fill;
    c.fill();
  }
  function path(fill, d, n = 0) {
    const p = new Path2D(d);
    if (n) {
      c.strokeStyle = fill;
      c.lineWidth = n;
      c.lineCap = c.lineJoin = 'round';
      c.stroke(p);
    } else {
      c.fillStyle = fill;
      c.fill(p);
    }
  }
  function line(col, n, ...p) {
    c.strokeStyle = col;
    c.lineWidth = n;
    c.lineCap = c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.stroke();
  }
  function ring(col, n, x, y, r, a = 0, b = tau) {
    c.strokeStyle = col;
    c.lineWidth = n;
    c.beginPath();
    c.arc(x, y, r, a, b);
    c.stroke();
  }
  function grad(a, b, ...cols) {
    const m = c.createLinearGradient(0, a, 0, b);
    cols.forEach((col, i) => m.addColorStop(i / (cols.length - 1), col));
    return m;
  }
  function glow(x, y, r, col) {
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, col);
    gr.addColorStop(1, '#fff4bb00');
    oval(gr, x, y, r);
  }
  const chalk = '#fff7df',
    gold = '#ffcc63',
    amber = '#e39a38',
    red = '#c44637',
    mint = '#a8e0bb',
    ink = '#1a3232',
    navy = '#273e4c',
    sky = '#abdafa',
    violet = '#d1b2ed',
    brown = '#72402b',
    wood = '#aa6239',
    cream = '#f5e5bd',
    teal = '#237a73',
    white = '#fffdf2';
  const [wall, shade, detail, tile, deep, light] = [
    ['#afc29b', '#638c72', '#296b60', '#ce8950', '#19483e', '#faecbf'],
    ['#67798a', '#304259', '#182c43', '#97553b', '#192e3f', '#ffde91'],
    ['#ecc393', '#c28964', '#a2533d', '#c4804a', '#244946', '#ffe2a4'],
    ['#ddb57c', '#ab7652', '#644030', '#b0693d', '#384236', '#ffe0a0'],
    ['#d9a695', '#a9675f', '#772f3d', '#ac6042', '#462d3b', '#f8db96'],
    ['#c6dadd', '#789fad', '#345876', '#bf824d', '#203d52', '#ffebba'],
  ][scheme];
  function label(
    s,
    x,
    y,
    size = 28,
    col = chalk,
    weight = 670,
    max = 1100,
    face = 'Inter',
    align = 'center',
  ) {
    c.fillStyle = col;
    c.font = weight + ' ' + size + 'px ' + face;
    c.textAlign = align;
    c.textBaseline = 'middle';
    const m = c.getTransform();
    if (m.a * m.d - m.b * m.c < 0) {
      at(x, y, -1, 0, 1);
      c.fillText(s, 0, 0, max);
      back();
    } else c.fillText(s, x, y, max);
  }
  function badge(s, x, y, w = 150, h = 45, bg = gold, fg = ink, size = 25) {
    box('#100e122f', x - w / 2, y - h / 2 + 4, w, h, 8);
    box(bg, x - w / 2, y - h / 2, w, h, 8);
    line('#ffffff58', 1.3, x - w * 0.5 + 6, y - h * 0.5 + 2, x + w * 0.5 - 6, y - h * 0.5 + 2);
    label(s, x, y + 1, size, fg, 730, w - 13);
  }
  function screw(x, y, r = 6) {
    oval('#29171080', x, y + 2, r);
    oval('#deb06a', x, y, r);
    line(brown, 1.7, x - r * 0.43, y + r * 0.43, x + r * 0.43, y - r * 0.43);
  }
  function arrow(x, y, X, Y, color = gold, n = 5) {
    const a = Math.atan2(Y - y, X - x);
    line(color, n, x, y, X, Y);
    at(X, Y, 1, a);
    path(color, 'M3 0 L-15 -9 -12 0 -15 9Z');
    back();
  }
  function clockFace(x, y, r, t = 0) {
    at(x, y, r / 48);
    oval('#130b134b', 3, 5, 51);
    oval(brown, 0, 0, 51);
    oval(cream, 0, 0, 46);
    ring('#dd9447', 2, 0, 0, 43);
    for (let j = 0; j < 12; j++) oval(ink, 36 * sin((j * pi) / 6), 36 * cos((j * pi) / 6), j % 3 ? 1.4 : 2.9);
    line(ink, 4, -17, -9, 0, 0, 7, -29);
    line(red, 2, 0, 0, 34 * sin((t * pi) / 30), -34 * cos((t * pi) / 30));
    oval(red, 0, 0, 4);
    back();
  }
  function cloud(x, y, s, col = '#fffbe6bd') {
    at(x, y, s);
    oval(col, -26, 2, 27, 15);
    oval(col, 6, -6, 30, 23);
    oval(col, 36, 5, 21, 12);
    box(col, -32, 0, 68, 17, 6);
    back();
  }
  function tree(x, y, s = 1) {
    at(x, y, s);
    box(brown, -6, -111, 12, 112, 5);
    line(brown, 7, -27, -87, 0, -54, 24, -104);
    for (const [a, b, r, col] of [
      [-23, -108, 40, '#385d43'],
      [25, -100, 39, '#53774d'],
      [-1, -147, 44, '#708d51'],
      [-13, -161, 29, '#98a95b'],
      [35, -134, 24, '#91a14d'],
    ])
      oval(col, a, b, r, r * 1.2);
    back();
  }
  function house(x, y, s, color = cream) {
    at(x, y, s);
    box(color, -53, -92, 106, 92);
    box('#64363225', -53, -87, 106, 10);
    path('#864732', 'M-65 -88L-36 -132H32L64 -88Z');
    line('#d68757', 4, -64, -88, 64, -88);
    box(brown, -12, -42, 24, 42, 3);
    for (const a of [-31, 31])
      for (let b of [-64, -32]) {
        box(white, a - 11, b - 14, 22, 28);
        box(scheme === 1 ? '#ffd177' : '#4e7977', a - 9, b - 12, 18, 24);
        line(white, 2, a, b - 12, a, b + 12);
      }
    back();
  }
  function landscape(k) {
    const night = scheme === 1,
      water = ['port', 'camp', 'lake'].includes(k);
    box(
      grad(0, 475, ...(night ? ['#172c49', '#626887', '#eea178'] : ['#79b5c5', '#d5e4c5', '#ffe8a2'])),
      0,
      0,
      1280,
      540,
    );
    glow(965, 119, 174, '#ffedabca');
    oval(white, 965, 119, 41);
    for (let i = 0; i < 8; i++) {
      if (night)
        for (let j = 0; j < 15; j++)
          oval(white, (i * 132 + j * 97) % 1280, 56 + ((i * 29 + j * 47) % 180), 1.3);
      else cloud(122 + i * 210, 95 + ((i * 43) % 102), 1 + (i % 3) * 0.3, '#fffae1a0');
    }
    path(
      night ? '#32485b' : '#7b9e94',
      'M0 253L115 175 189 232 368 111 535 249 701 150 934 279 1114 172 1280 282V506H0Z',
    );
    if (['alps', 'rail', 'platform'].includes(k))
      path(
        '#fffff2d9',
        'M272 176L368 111 459 186 394 161 370 179 351 153 323 176Z M641 185L701 150 766 186 718 173 690 189 677 173Z',
      );
    path(night ? '#253d47' : '#659276', 'M0 265 Q220 213 539 352 Q736 223 1280 260V518H0Z');
    for (let i = 0; i < 19; i++) {
      if (i % 3 === 0) house(i * 78, 364, 0.52 + (i % 4) * 0.07);
      else tree(i * 73, 356, 0.36 + (i % 4) * 0.07);
    }
    box(water ? '#6eaaaf' : night ? '#314e4e' : '#99ab5d', 0, 360, 1280, 176);
    if (water)
      for (let j = 0; j < 80; j++)
        box('#e1ffff88', (j * 137) % 1275, 365 + ((j * 51) % 143), 11 + (j % 6) * 6, 2);
    if (k === 'port') {
      for (let j of [85, 449, 803, 1196]) {
        line(brown, 3, j, 284, j, 397);
        at(j, 383);
        path(chalk, 'M-5 -93L-48 -8H-5ZM4 -78L37 -5H4Z');
        path(red, 'M-65 0H63L42 19H-43Z');
        back();
      }
    }
    if (['camp', 'sky', 'alps', 'field', 'cinema', 'gate', 'shed', 'lake'].includes(k)) {
      for (const i of [16, 146, 1154, 1266]) tree(i, 481, 1.37 + (i % 3) * 0.34);
      for (let i = 0; i < 165; i++) {
        const a = (73 * i) % 1277,
          b = 403 + ((i * 43) % 97);
        oval(i % 3 ? chalk : gold, a, b, 2.4, 1.8);
      }
      if (k === 'shed' || k === 'alps' || k === 'camp') house(729, 464, 1.75, '#c4814c');
      if (k === 'gate' || k === 'shed') for (let i = 0; i < 39; i++) box('#edd296', i * 34, 373, 29, 109, 8);
      if (k === 'lake') {
        box('#646d71', 0, 451, 1280, 58);
        for (let i = 0; i < 1280; i += 96) box(white, i, 478, 54, 4);
      }
    }
  }
  function windowFrame(x, w, h = 376, y = 60) {
    box('#4321184a', x - 19, y - 15, w + 38, h + 41, 14);
    box(brown, x - 16, y - 16, w + 32, h + 32, 12);
    box('#e5b57c', x - 10, y - 10, w + 20, h + 20, 7);
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    landscape(setName);
    if (setName === 'airport') box('#e9eef0b9', 0, 0, 1280, 525);
    c.restore();
    for (let j = 1; j < Math.round(w / 148); j++) {
      let a = x + (j * w) / Math.round(w / 148);
      box('#6c4230', a - 5, y, 10, h);
      box('#d6a776', a - 4, y, 5, h);
    }
    box('#895634', x, y + h * 0.37, w, 9);
    box('#e6be87', x, y + h * 0.37, w, 3);
    box(brown, x - 22, y + h + 11, w + 44, 16, 5);
    box('#e5b476', x - 23, y + h + 9, w + 46, 6, 3);
  }
  function shelf(x, y, w) {
    box('#301c1e44', x + 6, y + 18, w, 10, 4);
    box(brown, x, y, w, 18, 3);
    box('#e5a861', x, y, w, 6, 2);
  }
  function lamp(x, y) {
    line('#372b22', 5, x, 0, x, y - 18);
    box(brown, x - 12, y - 27, 24, 26, 5);
    oval('#ffecae', x, y + 27, 27, 20);
    glow(x, y + 35, 132, '#ffc96080');
    at(x, y);
    path(detail, 'M-60 26Q-49 -11 0 -12T60 26Z');
    line('#f4b96a', 4, -59, 26, 59, 26);
    back();
  }
  function book(x, y, h, i) {
    const col = [red, teal, navy, '#b77642', '#935147'][i % 5];
    box(col, x, y - h, 23, h, 3);
    box('#100d1536', x + 15, y - h, 7, h);
    for (let j of [-12, -h + 14]) box(gold, x + 2, y + j, 18, 3);
  }
  function plant(x, y, s) {
    at(x, y, s);
    for (let j = -3; j < 4; j++) {
      line('#255f46', 3, 0, 0, j * 12, -60 + j * j * 3);
      oval(j % 2 ? '#407953' : '#649756', j * 13, -65 + j * j * 3, 12, 27, j * 0.34);
    }
    path('#aa5032', 'M-29 -13H30L22 30H-20Z');
    box('#e89859', -32, -21, 64, 14, 3);
    back();
  }
  function floorBoards() {
    box(grad(478, 720, '#925736', tile, '#edb975'), 0, 478, 1280, 242);
    for (let x = -300; x < 1580; x += 101) {
      let a = 640 + (x - 640) * 0.65;
      line('#57351a66', 2, a, 478, x, 720);
      line('#ffe2a576', 1, a + 2, 478, x + 3, 720);
    }
    for (const b of [498, 535, 585, 653, 719]) {
      line('#53301a80', 1.8, 0, b, 1280, b);
      line('#ffefb064', 2, 0, b + 2, 1280, b + 2);
    }
  }
  function backdrop() {
    const k = setName,
      outside = /^(camp|sky|alps|field|cinema|gate|shed|lake|port)$/.test(k);
    if (outside) landscape(k);
    else {
      box(grad(0, 490, shade, wall, wall, shade), 0, 0, 1280, 503);
      for (let i = 0; i < 1280; i += 42) box(i % 84 ? '#ffffff0a' : '#00000006', i, 0, 42, 465);
      box(detail, 0, 346, 1280, 141);
      for (let i = 0; i < 1280; i += 34) box('#ffffff1a', i, 346, 2, 141);
      shelf(-2, 338, 1284);
      box(brown, 0, 465, 1280, 17);
      box(brown, 0, 0, 1280, 17);
      if (/^(airport|platform|rail|gym|hall|patio)$/.test(k)) {
        windowFrame(39, 1202, 342, 67);
        if (k === 'rail')
          for (let x of [40, 1150]) {
            box('#823832', x, 331, 97, 164, 28);
            box('#ba5541', x + 3, 329, 90, 125, 24);
          }
      } else if (k === 'stairs') {
        for (let j = 0; j < 12; j++) {
          box('#583632', j * 77, 454 - j * 23, 84, 27);
          box('#edbc83', j * 77, 448 - j * 23, 84, 9);
          line(brown, 7, j * 77 + 12, 440 - j * 23, j * 77 + 12, 337 - j * 23);
        }
        line(brown, 11, 0, 337, 921, 64);
        windowFrame(952, 274, 331);
      } else {
        if (k !== 'library' && k !== 'court' && k !== 'auction') windowFrame(45, 315, 321, 70);
        if (
          [
            'bread',
            'shop',
            'office',
            'cook',
            'antiques',
            'attic',
            'radio',
            'piano',
            'home',
            'library',
            'court',
          ].includes(k)
        ) {
          for (let x of k === 'library' || k === 'court' ? [24, 903] : [901]) {
            for (let y of [170, 294]) {
              shelf(x, y, 343);
              for (let j = 0; j < 13; j++) {
                if (k === 'library' || k === 'court' || k === 'home' || k === 'attic' || k === 'office') {
                  book(x + 8 + j * 25, y, 54 + ((j * j + 5 * j + y) % 41), j + y);
                  continue;
                }
                if (j % 3) continue;
                at(x + 35 + j * 24, y - 6);
                if (k === 'bread') {
                  oval('#b8642a', 0, -31, 17, 47, 0.43);
                  for (let t of [-16, 0, 16])
                    line('#ffdb89', 5, -9 - t * 0.35, -32 + t, 9 - t * 0.35, -27 + t);
                } else if (k === 'shop') {
                  ring(navy, 5, 0, -57, 10);
                  box(navy, -4, -49, 8, 39, 3);
                  box(j % 2 ? red : ink, -10, -23, 20, 19, 5);
                  screw(0, -57, 4);
                } else {
                  box('#fff7dcce', -21, -55, 42, 59, 9);
                  box([teal, amber, red, navy][j % 4], -19, -38, 38, 34, 5);
                  box(brown, -18, -56, 36, 9, 3);
                  box('#ffffff9d', -13, -43, 4, 26);
                }
                back();
              }
            }
          }
        } else {
          windowFrame(907, 324, 317, 71);
          plant(950, 386, 0.89);
        }
        if (['auction', 'gallery', 'piano'].includes(k)) {
          for (let x of [187, 1090]) {
            box(brown, x - 121, 81, 242, 230);
            box(gold, x - 116, 86, 232, 220);
            box(cream, x - 110, 92, 220, 208);
            at(x, 195);
            box('#64a7aa', -93, -90, 186, 180);
            oval('#fde4a1', 27, -45, 33);
            path('#355650', 'M-93 -43L44 51 93 -32V90H-93Z');
            back();
          }
        }
      }
      if (['auction', 'court', 'gallery', 'town'].includes(k))
        for (let x of [5, 1199]) {
          box('#6a2737', x, 0, 76, 466, 23);
          for (let j = 1; j < 4; j++) box('#ffe1b522', x + 17 * j, 0, 8, 455, 3);
          box(gold, x - 4, 278, 84, 22, 10);
        }
      if (!['airport', 'platform'].includes(k)) {
        lamp(84, 66);
        lamp(1194, 66);
      }
    }
    floorBoards();
    if (outside) {
      line(brown, 10, 0, 10, 1280, 10);
      for (let j = 0; j < 12; j++) {
        let x = 30 + j * 112,
          y = 12 + 40 * sin((x / 1280) * pi);
        line('#57371e', 2, x - 50, y - 5, x + 62, y + 5);
        oval(j % 3 ? chalk : gold, x, y + 9, 6, 8);
        glow(x, y + 10, 19, '#ffce5797');
      }
    }
    if (k === 'piano') piano(641, 503, 1.7);
    if (k === 'hall' || k === 'cinema')
      for (let x of [17, 1250]) {
        line(brown, 2, x, 465, x, 215);
        for (let j = -1; j < 2; j++)
          oval([red, gold, teal][j + 1], x + 24 * j, 182 + j * 35, 30, 43, j * 0.21);
      }
    if (k === 'cook' || k === 'bread' || k === 'office' || k === 'hotel' || k === 'court' || k === 'radio') {
      box(brown, 359, 384, 562, 136, 5);
      for (let i = 0; i < 4; i++) {
        box(wood, 370 + i * 136, 400, 124, 105, 5);
        screw(432 + i * 136, 421, 6);
      }
      shelf(348, 379, 584);
    }
    if (k === 'gym' || (k === 'field' && film.id === 441)) {
      box('#14332a', 456, 121, 368, 134, 10);
      label(captions.c772cd14144, 640, 155, 26, cream);
      label('2   :   0', 640, 212, 59, gold);
    }
    if (k === 'shop' || k === 'attic' || k === 'antiques' || k === 'hotel' || k === 'home')
      clockFace(815, 211, 48, 0);
    if (k === 'radio') {
      box('#291f27', 473, 124, 334, 61, 5);
      badge(captions.cc9cdc20f4b, 640, 155, 309, 46, red, white, 32);
    }
    if (k === 'airport') badge(captions.c6d03432254, 640, 207, 410, 70, navy, gold, 34);
    if (k === 'rail' || k === 'platform') badge(captions.c8e5fb4cd82, 646, 188, 201, 52, navy, white);
    if (k === 'town' || k === 'office' || k === 'hall') plant(99, 455, 1.41);
    if (k === 'library') line(red, 14, 38, 328, 1242, 328);
    if (k === 'cinema') {
      box(brown, 350, 93, 580, 280, 8);
      box('#e2d7ba', 359, 102, 562, 260, 5);
    }
    let seed = film.id;
    const noise = c.getImageData(0, 0, 1280, 720);
    for (let i = 0; i < noise.data.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      let value = (seed / 4294967296) * 10 - 5;
      for (let j = 0; j < 3; j++) noise.data[i + j] += value;
    }
    c.putImageData(noise, 0, 0);
  }
  let painted;
  function room(g) {
    if (!painted) {
      const old = c;
      painted = document.createElement('canvas');
      painted.width = 1280;
      painted.height = 720;
      c = painted.getContext('2d');
      backdrop();
      c = old;
    }
    c.drawImage(painted, 0, 0);
    if (['gym', 'cook'].includes(setName))
      for (let j = 0; j < 66; j++) {
        let x = 59 + ((j * 73) % 1154),
          y = 80 + ((j * 229 + g * 475) % 316);
        if (setName === 'gym') oval('#f9fffdba', x, y, 4);
        else if (x < 350) line('#f9fffdab', 1, x, y, x - 6, y + 16);
      }
    for (let j = 0; j < 28; j++)
      oval('#fff2b663', (g * 8 + j * 67) % 1270, 100 + ((j * 131) % 392) + 6 * sin(j + g), (j % 2) + 1);
  }
  function placard(title, g, y = 76, w = 490) {
    let sway = sin(g * 1.25) * 0.014;
    const dy = Math.sin(sway) * w * 0.4;
    for (let d of [-1, 1]) line('#5a3423', 4, 640 + d * w * 0.39, 0, 640 + d * w * 0.39, y + d * dy);
    at(640, y, 1, sway);
    box('#2b130e58', -w / 2 + 4, -37, w, 87, 7);
    box(brown, -w / 2, -43, w, 86, 7);
    box(grad(-40, 40, '#fff3ce', '#f0cd90'), -w / 2 + 5, -38, w - 10, 76, 4);
    for (let d of [-1, 1]) screw(w * 0.39 * d, -27);
    label(title, 0, 2, 42, '#493326', 730, w - 45, 'Fraunces');
    back();
  }

  // acting
  let clockDt = 1 / 30;
  const L = film.lines,
    isActor = (l) => l?.who && l.who !== 'narrator';
  function page(x, y, w = 74, h = 95, title = '', col = white) {
    at(x, y);
    box('#1a101944', -w / 2 + 4, -h / 2 + 5, w, h, 4);
    box(col, -w / 2, -h / 2, w, h, 4);
    line(red, 4, -w * 0.33, -h * 0.3, w * 0.19, -h * 0.3);
    for (let j = 0; j < 4; j++)
      line('#867d6e', 2, -w * 0.32, -h * 0.15 + 10 * j, w * (j % 2 ? 0.32 : 0.23), -h * 0.15 + 10 * j);
    if (title) label(title, 0, h * 0.29, 14, ink, 760, w - 10);
    back();
  }
  function lampGlass(x, y, s = 1, on = true) {
    at(x, y, s);
    if (on) glow(0, 0, 115, '#ffcf5099');
    ring(ink, 4, 0, -27, 26, pi, pi * 2);
    box(ink, -27, -30, 54, 63, 11);
    box(on ? gold : '#bdc5ba', -20, -24, 40, 49, 9);
    if (on) {
      oval('#ffeea2', 0, 10, 11, 15);
      oval(white, 0, 16, 5, 8);
      glow(0, 4, 39, '#ffce6fcc');
    }
    box(brown, -33, 27, 66, 12, 3);
    box(teal, -29, -39, 58, 12, 4);
    box(gold, -12, -45, 24, 8, 4);
    back();
  }
  function loaf(x, y, s = 1) {
    at(x, y, s, -0.12);
    oval('#9c4520', 0, 3, 53, 24);
    oval('#e7963d', 0, 0, 53, 22);
    for (let j = -1; j <= 1; j++) oval('#fff1b4', j * 23, -6, 4, 13, 0.55);
    back();
  }
  function volley(x, y, r, t) {
    at(x, y, r / 42, t);
    oval(chalk, 0, 0, 42);
    for (let i = 0; i < 3; i++) {
      c.rotate(tau / 3);
      path(i === 1 ? '#4279a6' : amber, 'M0 0Q-10 -29 20 -37Q42 -22 42 -2Q32 -23 0 0');
      path(ink, 'M0 0Q-10 -29 20 -37', 2);
    }
    ring(ink, 2, 0, 0, 42);
    back();
  }
  function luggage(x, y, s = 1, col = red) {
    at(x, y, s);
    box(brown, -23, -48, 46, 30, 6);
    box(cream, -16, -42, 32, 16, 2);
    box('#4a2822', -60, -33, 120, 84, 10);
    box(col, -58, -31, 116, 77, 10);
    for (let d of [-1, 1]) {
      box(brown, 36 * d - 6, -31, 12, 77);
      box(gold, 36 * d - 8, -4, 16, 10, 2);
      oval(ink, 37 * d, 52, 6);
    }
    box(cream, -18, -9, 35, 23, 2);
    line(red, 3, -11, -3, 10, -3);
    back();
  }
  function cup(x, y, s = 1, color = white) {
    at(x, y, s);
    ring(color, 7, 0, 0, 14);
    box(color, 7, -26, 53, 53, 11);
    box('#130d2233', 8, 15, 52, 8, 4);
    oval(cream, 33, -23, 26, 7);
    oval(brown, 33, -23, 21, 5);
    box(teal, 7, -3, 53, 8);
    back();
  }
  function lens(x, y, s = 1) {
    at(x, y, s, 0.23);
    line(brown, 12, 0, 15, 0, -32);
    line(amber, 4, 0, -28, 0, -19);
    oval('#b8f3fb80', 0, -63, 33);
    ring(ink, 7, 0, -63, 33);
    ring('#e4bd69', 3, 0, -63, 31);
    ring(white, 3, 0, -63, 23, 3.45, 4.55);
    back();
  }
  function crate(x, y, s = 1, col = wood) {
    at(x, y, s);
    box(brown, -53, -40, 106, 80, 4);
    box(col, -51, -38, 102, 72, 4);
    line(brown, 2, -51, -17, 51, -17);
    box('#f8cf8488', -10, -39, 20, 44);
    box(cream, 13, -12, 30, 22);
    for (let j = 0; j < 3; j++) line(ink, 1, 17, -8 + 4 * j, 38, -8 + 4 * j);
    back();
  }
  function handProp(name, g, lift) {
    const stick = (color = brown, h = 80) => {
      line(color, 10, 0, 21, 0, -h);
      line('#fff2c964', 2, -2, 18, -2, -h);
    };
    switch (name) {
      case 'remote':
        hall.remote();
        break;
      case 'flag':
        stick(brown, 112);
        path('#b34035', 'M3 -114H110L92 -89 110 -67H3Z');
        label(captions.c5434277b8c, 48, -89, 17, white, 750, 80);
        break;
      case 'cup':
        cup(0, 0, 0.91);
        break;
      case 'pot':
      case 'pan':
        line(ink, 11, -13, 0, 69, 0);
        box(name === 'pan' ? ink : red, 44, -10, 106, name === 'pan' ? 25 : 52, 16);
        oval(cream, 97, -9, 52, 9);
        oval(brown, 97, -9, 45, 6);
        break;
      case 'paddle':
        stick();
        oval(red, 0, -74, 39);
        label('12', 0, -75, 31);
        break;
      case 'mic':
      case 'torch':
      case 'radio':
        stick(ink, 56);
        box(navy, -13, -55, 26, 52, 6);
        box(gold, -13, -35, 25, 5);
        if (name === 'radio') {
          line(ink, 4, -6, -52, -6, -94);
          box('#95c790', -10, -50, 20, 11);
        } else if (name === 'mic') {
          oval(ink, 0, -64, 21, 25);
          for (let i = 0; i < 4; i++) line('#71888d', 2, -14, -76 + i * 7, 14, -76 + i * 7);
        } else {
          oval('#fff79b', 0, -60, 23, 8);
          glow(0, -61, 84, '#ffffb18c');
        }
        break;
      case 'ticket':
      case 'card':
        badge(
          name === 'card' ? '♥' : captions.cfc5e54d40c,
          34,
          -13,
          95,
          42,
          cream,
          red,
          name === 'card' ? 27 : 15,
        );
        break;
      case 'box':
      case 'gift':
        crate(37, -23, 0.87, name === 'box' ? wood : red);
        if (name === 'gift') {
          ring(gold, 6, 28, -68, 12);
          ring(gold, 6, 45, -68, 12);
        }
        break;
      case 'bag':
        luggage(0, 43, 0.93, teal);
        break;
      case 'tray':
      case 'bread':
        box(brown, -34, 0, 142, 11, 4);
        line(gold, 4, -34, -1, 107, -1);
        loaf(36, -22, 0.97);
        break;
      case 'spade':
        line(wood, 11, 0, -70, 0, 141);
        box('#557479', -26, 125, 52, 62, 23);
        break;
      case 'umbrella':
        stick(ink, 179);
        path('#a83233', 'M-117 -159Q0 -285 117 -159 Q92 -170 57 -152 Q0 -171 -57 -152 Q-87 -170 -117 -159');
        path('#e95b44', 'M-57 -152Q0 -276 57 -152Q0 -171 -57 -152Z');
        line(ink, 5, 0, -218, 0, -230);
        break;
      case 'lamp':
        lampGlass(0, 57, 1.08);
        break;
      case 'lens':
        lens(0, 0, 1.13);
        break;
      case 'spoon':
        stick(wood, 74);
        oval('#b66a39', 0, -81, 17, 26);
        oval('#7e3f25', 0, -80, 10, 18);
        break;
      case 'whistle':
      case 'key':
        ring('#c99338', 5, 0, 8, 14);
        line(gold, 7, 0, 17, 0, 58);
        box(amber, 0, 41, 19, 13, 2);
        if (name === 'whistle') box(teal, -4, 34, 39, 24, 5);
        break;
      case 'glasses':
        for (let i of [22, 66]) {
          oval('#bde6e396', i, -7, 19, 16);
          ring(ink, 4, i, -7, 19);
        }
        line(ink, 4, 39, -7, 47, -7);
        break;
      case 'ball':
        volley(34, -44, 48, g * 0.08);
        break;
      case 'wheel':
        ring(ink, 10, 36, -11, 39);
        line(ink, 8, 1, -10, 36, 2, 69, -11);
        oval(wood, 36, 0, 10);
        break;
      case 'camera':
        box(navy, -8, -38, 84, 59, 7);
        box(ink, 12, -46, 33, 17, 5);
        for (let j of [23, 19, 15, 9]) oval([9, 19].includes(j) ? ink : '#597278', 36, -7, j);
        oval(white, 31, -13, 4);
        break;
      case 'flask':
        box(teal, -19, -66, 42, 106, 11);
        box(navy, -15, -74, 34, 17, 5);
        box(cream, -18, -42, 40, 12);
        break;
      case 'basket':
        ring(brown, 6, 0, 39, 42, pi, tau);
        box(wood, -52, 33, 104, 62, 20);
        for (let i = 0; i < 5; i++) line(amber, 4, -42, 45 + i * 9, 42, 45 + i * 9);
        break;
      case 'drill':
        stick(ink, 38);
        box(red, -21, -70, 88, 49, 9);
        box(navy, 57, -62, 29, 32, 4);
        line('#456576', 9, 81, -46, 129, -46);
        break;
      case 'hammer':
      case 'gavel':
      case 'wrench':
        stick(name === 'wrench' ? '#8aa5a4' : wood, 86);
        if (name === 'wrench') {
          ring('#92b8ba', 11, 0, -94, 21, -0.62, 4.2);
          ring('#92b8ba', 6, 0, 24, 10);
        } else {
          box(name === 'hammer' ? navy : brown, -37, -105, 74, 37, 7);
          box(gold, -10, -105, 20, 37);
          box(brown, 30, -111, 13, 48, 4);
        }
        break;
      case 'baton':
      case 'pencil':
        at(0, 0, 1, 0.36);
        stick(name === 'baton' ? chalk : gold, name === 'baton' ? 125 : 66);
        path(ink, 'M-5 21 L5 21 0 35Z');
        back();
        break;
      case 'leash':
        ring(brown, 4, 0, 20, 19);
        break;
      case 'book':
      case 'score':
      case 'report':
      case 'leaflet':
      case 'map':
      case 'checklist':
      case 'paper':
      case 'photo':
        at(0, 0, 1, -0.06);
        box(name === 'book' ? red : teal, -8, -84, 85, 112, 6);
        page(
          34,
          -30,
          77,
          101,
          {
            score: captions.c96691f6ed6,
            report: captions.c7632057bd8,
            map: captions.c36a8c4994c,
            checklist: captions.ce4bb9f1ece,
          }[name] || '',
        );
        if (name === 'photo') {
          box(teal, 3, -72, 60, 78);
          house(34, -11, 0.36);
        }
        if (name === 'map') {
          box(mint, 3, -72, 60, 78);
          line('#4b8099', 4, 10, -56, 33, -18, 61, -7);
          oval(red, 27, -36, 6);
        }
        back();
        break;
    }
  }
  function contact(key, x, y, z, X, Y, radius) {
    const a = people[key],
      h = a.C.m * z;
    c.save();
    c.beginPath();
    c.ellipse(X, Y, radius * 1.1, radius, 0, 0, tau);
    c.clip();
    c.drawImage(a.buf, x - h * 0.375, y - (h * a.C.g) / 2048, h * 0.75, h);
    back();
  }
  function perform(key, x, y, z, g, faceLeft, prop, l, t, travel = 0) {
    const dir = faceLeft ? -1 : 1,
      active = l?.who === key,
      speech = active && l.mouth?.[Math.floor(Math.max(0, t - 0.036) * 20)] === '1';
    const start = active ? ease(t, 0, 0.57) * (1 - ease(t, l.dur - 0.54, l.dur)) : 0;
    const drift = 0.008 * sin(g * 2.1 + x),
      a = people[key];
    const high = ['flag', 'umbrella', 'lens', 'mic', 'torch', 'pencil', 'baton', 'glass', 'paddle'].includes(
      prop,
    );
    const angle =
      prop === 'hammer' || prop === 'gavel'
        ? 0.1 + 0.3 * start * sin(5 * g)
        : prop === 'pencil'
          ? -0.24
          : prop === 'spade'
            ? 0.17
            : 0;
    const h = rigs[key][1] / 2.03,
      side = key === 'opa' || key === 'huber' ? 0.37 : 0.395;

    const reading = ['map', 'photo', 'report', 'paper', 'book', 'card', 'ticket'].includes(prop);
    const load = [
      'tray',
      'pan',
      'ball',
      'pot',
      'box',
      'bread',
      'umbrella',
      'spade',
      'leash',
      'wheel',
      'basket',
    ].includes(prop);
    const beat = 0.5 - 0.5 * cos((g + x * 0.011) * 1.44);
    const inspect = reading ? beat * (1 - 0.44 * start) : 0;
    const rest = (1 - start) * (0.42 + 0.58 * beat) * (load ? 0.16 : reading ? 0.34 : 1);
    const height =
      ((high ? 1.1 : 0.968) + start * (high ? 0.185 : 0.11) + drift + inspect * 0.166 - rest * 0.19) * h;
    const tx = x + dir * z * (side + drift + 0.038 * start - 0.103 * rest - 0.036 * inspect),
      ty = y - z * height;
    const grip = prop ? [tx, ty, (high ? -8 : 8) + 6 * rest - 4 * inspect] : null;
    const look = 3 + 11 * inspect + 2 * rest;
    actor(key, x, y, z, {
      left: faceLeft,
      r: grip,
      walk: travel,
      speed: 1,
      talk: speech,
      look: look * (1 - start) + sin(g * 1.5) * 1.6 + start * 4 * cos(g * 5),
      lean: 1 + 2.1 * inspect + 2.7 * start + (prop === 'lens' ? 4 : 0),
      face: l?.slip ? 'surprised' : active ? 'happy' : undefined,
    });
    if (prop) {
      const actual = stage.handAt(key, 'r');
      const X = actual ? x + actual.x * z : tx,
        Y = actual ? y - actual.y * z : ty;
      at(X, Y, (z / 252) * dir, angle * dir, z / 252);
      handProp(prop, g, start);
      back();
      contact(key, x, y, z, X, Y, z * 0.052);
    }
  }

  // models
  function chair(x, y, s = 1, color = teal) {
    at(x, y, s);
    for (let a of [-49, 47]) line(brown, 10, a, 0, a * 0.95, -69);
    box(brown, -58, -161, 116, 101, 14);
    box(color, -50, -154, 100, 81, 9);
    box('#ffffff2f', -44, -147, 88, 5, 3);
    box(wood, -67, -61, 134, 17, 5);
    box(color, -66, -73, 132, 19, 7);
    back();
  }
  function cabinet(x, y, s = 1, col = wood) {
    at(x, y, s);
    box(brown, -105, -105, 210, 111, 6);
    box(col, -97, -97, 194, 93, 4);
    for (let i of [-1, 1]) {
      box('#00000028', i * 46 - 40, -86, 80, 71, 6);
      screw(i * 17, -53, 5);
    }
    shelf(-116, -114, 232);
    back();
  }
  function wheels(x, y, r, a) {
    at(x, y, 1, a);
    oval('#192627', 0, 0, r);
    oval('#b5c8c2', 0, 0, r * 0.64);
    for (let j = 0; j < 5; j++) {
      c.rotate(tau / 5);
      line('#576569', 3, 0, 0, r * 0.57, 0);
    }
    oval('#f1cb8b', 0, 0, r * 0.23);
    back();
  }
  function car(x, y, s, dist, col = red, sign = film.id === 446 ? captions.c62d3c044f4 : '') {
    at(x, y, s);
    oval('#32233244', 0, 0, 103, 8);
    path(
      col,
      'M-95 -20L-95 -55Q-95 -65 -74 -65L-42 -105H18Q32 -105 42 -90L64 -62L88 -58Q101 -54 101 -39L99 -16H-95Z',
    );
    path('#a9dfe0', 'M-70 -62 L-40 -98H-11V-62Z M-2 -98 H23L54 -62H-2Z');
    box('#ffffff55', -89, -53, 178, 5, 3);
    box(white, 81, -49, 21, 13, 4);
    box(ink, -100, -24, 203, 10, 4);
    for (let i of [-60, 62]) wheels(i, -20, 22, dist / 22);
    if (sign) badge(sign, 0, -116, 104, 28, white, ink, 15);
    back();
  }
  function wagon(x, y, word, d, engine = false, col = red) {
    at(x, y);
    box(ink, -84, -26, 168, 8);
    box(col, -72, -88, 144, 65, 9);
    if (engine) {
      box(navy, 21, -115, 38, 33, 4);
      box(wood, 13, -119, 54, 9, 3);
      oval(gold, 74, -47, 6, 13);
    } else box(cream, -77, -94, 154, 10, 5);
    for (let i of [-48, 47]) wheels(i, -15, 16, d / 16);
    label(word, 0, -55, 25, white, 760, 137);
    back();
  }
  function locomotive(labels, p) {
    line('#bd844f', 10, -293, 95, 293, 95);
    for (let x = -268; x < 300; x += 40) box(brown, x, 87, 15, 15, 3);
    const offset = -135 * (1 - p);
    labels.forEach((s, i) =>
      wagon((i - 1) * 155 + offset, 79, s, offset, i === 2, [teal, '#527b9d', red][i]),
    );
    for (let i = 0; i < 4; i++) {
      const r = (p + i * 0.22) % 1;
      c.save();
      c.globalAlpha = 1 - r;
      oval(chalk, 190 + offset - 90 * r, -50 - 102 * r, 9 + 13 * r);
      back();
    }
  }
  function piano(x, y, s = 1) {
    at(x, y, s);
    for (let d of [-114, 111]) box('#381f1a', d, -102, 17, 105, 3);
    box('#43251e', -130, -183, 260, 120, 7);
    box('#70452e', -122, -175, 244, 103, 5);
    box(ink, -139, -100, 278, 44, 5);
    for (let j = 0; j < 21; j++) {
      let a = -128 + 12.2 * j;
      box(white, a, -98, 11.2, 35, 1);
    }
    for (let j = 0; j < 20; j++) if (![2, 6].includes(j % 7)) box('#201c20', -119 + 12.2 * j, -98, 7, 20, 1);
    for (let j of [-1, 1]) {
      at(28 * j, -144, 0.68, j * 0.075);
      page(0, 0, 81, 90, '', chalk);
      back();
    }
    back();
  }
  function balloon(x, y, s, color = red) {
    at(x, y, s);
    for (let x of [-1, 1]) line('#67392a', 3, x * 30, -69, x * 14, -17);
    box(brown, -21, -29, 42, 30, 4);
    box(amber, -19, -25, 38, 19, 4);
    path(color, 'M-24 -61 C-44 -88 -81 -119 -74 -167 C-66 -255 66 -255 74 -167 C81 -119 44 -88 24 -61Z');
    path(cream, 'M-14 -61C-29 -111 -77 -208 0 -230C77 -208 29 -111 14 -61Z');
    path(color, 'M-4 -61Q-43 -228 0 -230Q43 -228 4 -61Z');
    box(brown, -26, -66, 52, 13, 4);
    back();
  }
  function dog(x, y, s, t) {
    at(x, y, s);
    at(-27, -47, 1, 0.65 * sin(t * 7));
    path(brown, 'M3 11Q-56 -2 -37 -37Q-18 -12 0 -7Z');
    back();
    oval('#bd6a33', 0, -38, 42, 52);
    for (let a of [-21, 21]) {
      oval('#d58641', a, -19, 15, 30);
      oval(cream, a, -1, 18, 8);
    }
    box(red, -34, -77, 68, 15, 5);
    oval(gold, 0, -62, 8);
    at(0, -104, 1, 0.13 * sin(t * 1.7));
    oval('#e59b51', 0, 0, 46, 43);
    for (let a of [-1, 1]) {
      oval(brown, a * 42, 4, 18, 39, -a * 0.43);
      oval(ink, a * 17, -6, 5, 7);
      oval(white, a * 17 - 1, -8, 1.9);
    }
    oval(cream, 0, 17, 24, 18);
    oval(ink, 0, 9, 12, 8);
    if (sin(t * 3) > 0.5) oval('#dc715b', 0, 29, 7, 10);
    back();
    back();
  }
  function treePot(x, y, s, t) {
    at(x, y, s);
    line(brown, 13, -34, 0, -34, -112, 14, -72, 64, -122);
    for (let i = 0; i < 7; i++)
      oval(i % 2 ? '#57805a' : '#84aa5e', -91 + i * 27, -112 - 38 * cos((i - 3) * 0.6), 46, 47);
    for (let i = 0; i < 7; i++) oval(amber, -91 + i * 26, -120 + sin(t + i) * 21, 6, 8);
    back();
  }
  function pile(x, y, s) {
    at(x, y, s);
    for (let j of [-1, 1]) crate(53 * j, -42);
    crate(0, -125, 1, '#c2834e');
    back();
  }
  function pumpkin(x, y, s) {
    at(x, y, s);
    path('#46694a', 'M-6 -84Q6 -120 -20 -128L-10 -137 Q13 -130 13 -87Z');
    for (let j = -2; j <= 2; j++)
      oval(
        ['#c45920', '#ed7820', '#ff9927', '#ec7423', '#d35a19'][j + 2],
        j * 26,
        -50,
        37,
        58 - j * j * 2,
        0.13 * j,
      );
    oval('#ffd976', -21, -83, 9, 16, 0.38);
    back();
  }
  function pot(x, y, s, t, hot = false) {
    at(x, y, s);
    for (let i of [0, 1, 2]) {
      const q = (t * 0.42 + i / 3) % 1;
      at(-34 + i * 30 + sin(t + i) * 6, -91 - q * 105, 0.5 + q * 0.6);
      c.globalAlpha = (1 - q) * 0.78;
      cloud(0, 0, hot ? 1.3 : 0.62, hot ? '#72777c' : white);
      back();
    }
    for (const j of [-1, 1]) ring(ink, 10, j * 91, -57, 21);
    box('#352f29', -80, -14, 160, 15, 6);
    box(hot ? red : '#317875', -94, -93, 188, 88, 28);
    box('#ffffff30', -80, -79, 14, 54, 6);
    oval('#bdd8cf', 0, -86, 94, 22);
    oval(hot ? brown : '#e1b056', 0, -86, 81, 15);
    for (let j = 0; j < 4; j++)
      oval(cream, Math.sin(t * 3 + j * 5) * 70, -86 + sin(t + j) * 7, 3 + 2 * sin(j + t));
    back();
  }
  function airplane(x, y, s, r) {
    at(x, y, s, r);
    path('#a8c1ce', 'M-19 -12L-64 -86H-43L37 -6Z');
    path(white, 'M-141 -3L-161 -45H-135L-92 -16H82Q120 -16 138 7Q148 23 59 24H-89Z');
    path(red, 'M-141 -3L-161 -45H-135L-92 -16Z M-125 7H134Q137 15 119 16H-103Z');
    path('#b6d2da', 'M-4 12L-74 77H-34L64 12Z');
    for (let i = -84; i < 84; i += 16) oval(navy, i, -4, 4, 5);
    box(navy, 102, -6, 18, 9, 4);
    back();
  }
  function personIcon(x, y, s, col = teal) {
    at(x, y, s);
    for (let d of [-1, 1]) {
      line(navy, 12, d * 11, -49, d * 14, -4);
      line(ink, 8, d * 14, -4, d * 20, -4);
    }
    box(col, -24, -105, 48, 65, 15);
    oval('#f2b37b', 0, -120, 24);
    path(brown, 'M-23 -119Q-31 -147 0 -149Q30 -147 25 -117Q13 -121 6 -134Q-7 -119 -23 -119');
    for (let i of [-8, 8]) oval(ink, i, -119, 2.3);
    back();
  }
  function tool(x, y, name, angle, s = 0.93) {
    at(x, y, s, angle);
    handProp(name, 0, 0);
    back();
  }
  function hanging(x, y, w, labelText, tilt = 0, col = cream) {
    at(x, y, 1, tilt);
    for (let side of [-1, 1]) line('#84512c', 3, side * w * 0.34, 0, side * w * 0.26, -62);
    badge(labelText, 0, 0, w, 53, col);
    back();
  }
  function sign(x, y, text, col) {
    line(brown, 13, x, y - 3, x, 98);
    badge(text, x, y, 187, 48, col, ink, 26);
  }
  function openBook(x, y, s, word) {
    at(x, y, s);
    for (let i of [-1, 1]) {
      at(0, 0, 1, i * 0.08);
      box(red, i === 1 ? -2 : -123, -75, 125, 150, 6);
      box(cream, i === 1 ? 1 : -116, -69, 115, 133, 3);
      for (let j = 0; j < 6; j++) line('#9c603555', 3, 16 * i, -51 + j * 18, 101 * i, -51 + j * 18);
      back();
    }
    badge(word, 0, 0, 189, 41, chalk, ink, 24);
    back();
  }
  function dominoes(good, p, x, y, n, dx, sc = 0.68) {
    for (let j = 0; j < n; j++) {
      let a = good ? ease(p, 0.16 + j * 0.09, 0.41 + j * 0.09) : 0;
      at(x + j * dx, y, sc, 1.28 * a);
      box('#412c1e', -14, -102, 28, 106, 5);
      box(j % 2 ? gold : chalk, -14, -104, 25, 104, 4);
      for (let i = 0; i < 3; i++) oval(ink, 0, -60 - i * 14, 3);
      line(ink, 2, -11, -49, 8, -49);
      oval(ink, -1, -23, 5);
      back();
    }
  }

  // driving
  function drivingLesson(l, t, g) {
    const id = l.id;
    const impact = L.h01.start + L.h01.dur - 0.22;
    const reset = L.d02.start + 1.3,
      second = L.h03.start - 0.62;
    const bump = g - impact;
    const jolt = bump > 0 && bump < 1.2 ? Math.sin(bump * 22) * Math.exp(-3.7 * bump) : 0;
    const turn = ease(g, second, second + 1.33) - ease(g, second + 1.33, second + 2.58);
    const angle = 0.042 * sin(g * 1.8) + turn * 0.58 - 0.24 * jolt;
    const shake = 1.5 * sin(4 * g) + 18 * jolt;
    box(navy, 0, 486, 1280, 234);
    for (let side of [-1, 1]) {
      let x = 640 + side * 348;
      box('#192f38', x - 165, 272, 330, 335, 58);
      box('#38515a', x - 152, 287, 304, 310, 49);
      box('#203542', x - 108, 146, 216, 166, 35);
      box('#49636a', x - 98, 154, 196, 151, 33);
      line('#e1be8e', 3, x - 121, 366, x - 121, 539);
      line('#e1be8e', 3, x + 121, 366, x + 121, 539);
      line(navy, 54, 640 + side * 504, -30, 640 + side * 680, 555);
      line('#a13a30', 16, 640 + side * 526, -30, 640 + side * 694, 555);
    }
    box('#8e3026', 0, 0, 1280, 39);
    box('#c34b36', 0, 0, 1280, 20);
    placard(captions.c62d3c044f4, g, 78, 364);
    const talk = (k) => l.who === k && l.mouth?.[Math.floor(t * 20)] === '1';
    const active = l.who === 'adler';
    let x = 296,
      y = 630 + shake,
      z = 311,
      tip = active ? Math.sin(pi * sat(t / l.dur)) : 0;
    actor('adler', x, y, z, {
      sit: true,
      talk: talk('adler'),
      look: 7 + tip * 6,
      lean: 2 + tip * 2 + 10 * jolt,
      r: [392, 399 - tip * 29, 4],
      face: bump > 0 && bump < 2.6 ? 'surprised' : null,
    });
    let wrist = stage.handAt('adler', 'r');
    if (wrist) {
      let X = x + wrist.x * z,
        Y = y - wrist.y * z;
      at(X, Y, 1.17, -0.15 - tip * 0.15);
      handProp('checklist', g, 1);
      back();
      contact('adler', x, y, z, X, Y, 19);
    }
    x = 970;
    y = 655 + shake;
    z = 354;
    const X = 865,
      Y = 415 + shake;
    const grip = (side) => [X + side * 79 * cos(angle), Y + side * 79 * sin(angle), -12 + angle * 45];
    actor('huber', x, y, z, {
      left: true,
      sit: true,
      talk: talk('huber'),
      look: sin(g * 1.37) * 3 + 7 * turn,
      lean: 4 + 9 * jolt,
      face: bump > 0 && bump < 3 ? 'surprised' : 'happy',
      r: grip(1),
      l: grip(-1),
    });
    const hand = (side) => {
      let a = stage.handAt('huber', side);
      return a ? [x + z * a.x, y - z * a.y] : grip(side === 'r' ? 1 : -1);
    };
    const [x1, y1] = hand('l'),
      [x2, y2] = hand('r'),
      rad = Math.hypot(x2 - x1, y2 - y1) / 2;
    at((x1 + x2) * 0.5, (y1 + y2) * 0.5, 1, Math.atan2(y2 - y1, x2 - x1));
    ring('#172738', 17, 0, 0, rad);
    ring('#6c7979', 3, 0, 0, rad - 6, 3.7, 5.77);
    line(ink, 17, -rad, 0, 0, 11, rad, 0);
    line(ink, 16, 0, 8, 0, rad);
    oval('#47505a', 0, 8, 26);
    oval(cream, 0, 8, 12);
    back();
    for (let [X, Y] of [
      [x1, y1],
      [x2, y2],
    ])
      contact('huber', x, y, z, X, Y, 19);
    path(navy, 'M0 480 Q516 537 748 484 Q900 434 1280 486V640H0Z');
    path('#cb4b3c', 'M0 512 Q633 538 1280 512V731H0Z');
    line('#fca06e', 9, 0, 530, 1280, 530);
    for (let X of [107, 1173]) {
      oval(ink, X, 582, 52, 39);
      oval(cream, X, 576, 43, 30);
    }

    box('#102832', 442, 134, 396, 195, 17);
    box('#36555d', 449, 141, 382, 181, 11);
    at(640, 218, 0.61);
    let pos = -211 + 135 * ease(g, 0, L.d01.start) + 211 * ease(g, impact - 0.61, impact + 0.94);
    pos -= 330 * ease(g, reset, second - 0.55);
    pos += 397 * ease(g, second, second + 2.66);
    const fall = ease(g, impact - 0.012, impact + 0.46) * (1 - ease(g, second - 0.41, second + 0.07));
    driveModel(
      pos,
      turn,
      fall,
      g < reset && bump > -0.32 ? captions.cfc6ec92f1f : g > second ? captions.cb2f86c77bb : '',
    );
    back();
  }
  function driveModel(x, turn, fall, word) {
    box('#536366', -291, -65, 582, 147, 8);
    for (let j = -8; j < 9; j++) box(white, j * 36, 10, 18, 4);
    const barrier = () => {
      at(0, 63, 1, fall * 1.56);
      line('#49382c', 8, 0, 0, 0, -92);
      box(white, -44, -89, 88, 32, 5);
      for (let m = -1; m <= 1; m++) line(red, 13, m * 26 - 6, -64, m * 26 + 6, -82);
      back();
    };
    if (fall > 0.02) barrier();
    car(x, 55 - 104 * turn, 0.69, x + 224, red);
    if (fall <= 0.02) barrier();
    if (word) badge(word, 0, 110, 214, 46, fall > 0.5 ? gold : mint, ink, 31);
  }

  // effects
  function exerciseEffect({ id, t, g, state, answer, round, p, q, r, wrong, correct, token, base }) {
    const ask = state === 'ask',
      second = round.id === 'p08',
      a = round.id;
    const breathe = sin(g * 3),
      shake = sin(g * 31);
    switch (id) {
      case 419: {
        base();
        const x = correct ? 62 - 41 * p : 65;
        personIcon(-71, 99, 1.19, red);
        personIcon(x, 99, 1.19, teal);
        line('#ffbd88', 14, -50, -8, -25, 59);
        let handX = wrong ? -111 + 55 * p : x - 19 - 59 * p,
          handY = -7 + 6 * shake * (wrong ? p : q);
        line('#f7b681', 14, wrong ? -92 : x - 20, -12, wrong ? -128 : x - 22, 28, handX, handY);
        oval('#ffd3a6', handX, handY, 10, 8);
        if (!ask) {
          ring(correct ? mint : '#f97151', 4, -52, -8, 19 + 6 * breathe);
          token(correct ? captions.c738708fe44 : '?', -143, -95, correct ? mint : cream);
        }
        break;
      }
      case 428: {
        base();
        personIcon(-166, 97, 1.04, teal);
        personIcon(166, 97, 1.04, brown);
        const x = 110 - 190 * p,
          y = 25 - flight(p, 38);
        line('#fcd1ae', 13, 145, 6, (145 + x) / 2, 23, x, y);
        if (p > 0.6) line('#fcd1ae', 13, -144, 3, -114, 29, x, y);
        if (wrong) {
          badge('1.000 €', x, y - 38, 184, 86, '#dcf5c6', teal, 31);
          line(teal, 2, x - 65, y - 13, x + 66, y - 13);
        } else if (correct) {
          for (let i of [-1, 0, 1]) {
            let xx = x + 40 * i,
              yy = y - 92 + 14 * i * i;
            line(teal, 6, x, y, xx, yy);
            for (let a = 0; a < 5; a++)
              oval(i === 1 ? gold : red, xx + cos(a * 1.257) * 13, yy + sin(a * 1.257) * 13, 11);
            oval(cream, xx, yy, 9);
          }
        } else token('?', 0, 7);
        break;
      }
      case 429:
        if (a === captions.cccb7957f96) {
          base();
          const sway = wrong ? 92 * sin(8 * g) * p : 0;
          at(sway, 99, 1, wrong ? 0.27 * sin(8 * g) * p : 0);
          personIcon(0, 0, 1.26, teal);
          for (let i of [-1, 1]) line(navy, 16, i * 14, -53, i * 14 + 9 * shake * p, -33, i * 18, -6);
          if (wrong) for (let i of [-1, 1]) label('♪', 77 * i, -93 + 24 * sin(g * 7 + i), 48, gold);
          back();
          if (!wrong) {
            box(wood, -58, 27, 116, 32, 6);
            line(ink, 5, 46, 27, 52, -32, 31, -43);
            oval(navy, 32, -42, 11, 6);
          }
          break;
        } else if (answer === captions.c74f24931f4) {
          page(0, 0, 149, 189, '200', white);
          box(red, -75, -98, 150, 44, 5);
          label(captions.c36f1504f51, 0, -77, 23, white);
          break;
        } else if (ask) {
          house(0, 95, 1.32);
          break;
        }
        return false;
      case 440: {
        base();
        for (let j = -1; j <= 1; j++) {
          const x = j * 187;
          house(x, 40, 0.92, j === -1 ? cream : sky);
          badge(['1965', captions.cb748a919ad, captions.ceb26d4fa53][j + 1], x, 76, 147, 40, cream);
        }
        const x = (answer === captions.c8c0e94753c ? 187 : answer === captions.cd0083227a3 ? 0 : -187) * p;
        at(x, 31 - flight(p, 64), 0.64);
        personIcon(0, 0, 1, navy);
        box(navy, -33, -153, 66, 26, 7);
        oval(gold, 0, -140, 6);
        back();
        if (!ask) token(captions.c7b6291cbc1, x, -111, correct ? mint : gold, 0.82);
        break;
      }
      case 441: {
        if (a !== captions.c6621a63d3f) return false;
        base();
        for (let i of [-1, 1]) {
          let x = i * 161;
          line(brown, 6, x, 98, x, -67);
          badge(i < 0 ? captions.c36a798e3f3 : captions.c3ca345463e, x, -77, 176, 49, i < 0 ? mint : cream);
        }
        if (answer === captions.c23e125affa) {
          path(red, 'M-161 -37 Q0 199 161 -37', 9);
          at(-58, 22, 0.91, 1.26);
          personIcon(0, 0, 1, teal);
          back();
        } else if (answer === captions.c0720771f0d) {
          personIcon(-54, 97, 1, teal);
          personIcon(45, 97, 1, navy);
          badge(captions.c04f7e85e0c, 6, -83, 108, 42, red, white);
        } else
          for (let j of [-1, 1]) {
            at(j * 134 * q, 98 - 21 * sat(sin(g * 8)) * p, 0.99, j * (0.13 * sin(9 * g) * p + 0.61 * r));
            personIcon(0, 0, 0.95, teal);
            back();
          }
        break;
      }
      case 446: {
        if (a === captions.c6617ecaab6) {
          driveModel(
            -219 + 433 * p,
            wrong ? 0 : flight(p, 1),
            wrong ? ease(p, 0.34, 0.62) : 0,
            ask ? '' : wrong ? captions.cfc6ec92f1f : captions.cb2f86c77bb,
          );
          break;
        }
        base();
        const x = wrong ? -128 * p : 0,
          y = wrong ? 91 - 69 * q : 97;
        house(x, y, 1.12, cream);
        for (let j = 0; j < 4; j++) {
          const a = pi * 0.5 * j + 0.52;
          if (wrong) {
            personIcon(x + (j - 1.5) * 46, 98, 0.46, navy);
          } else {
            let cx = cos(a) * 197,
              cy = 24 + sin(a) * 80;
            at(mix(j % 2 ? 225 : -225, cx, p), cy, 0.52);
            car(0, 0, 1, 239 * p, '#486c97', captions.c2dc22265c9);
            if (correct) glow(0, -121, 39 + 9 * sin(11 * g), j % 2 ? '#43afffaa' : '#e79d87aa');
            back();
          }
        }
        break;
      }
      case 449: {
        base();
        for (let a of [-1, 1]) house(165 * a, 95, 1.09, a > 0 ? red : cream);
        const x = answer === captions.c89b22b06fb ? 155 - 312 * p : 155,
          dy = answer === captions.c89b22b06fb ? flight(p, 72) : 0;
        at(x, -44 - dy, 1, answer === captions.c89b22b06fb ? 0.15 * sin(12 * p) * p : 0);
        box(cream, -20, -46, 40, 49);
        path('#943125', 'M-33 -46 L0 -103 33 -46Z');
        clockFace(0, -24, 15, g);
        back();
        if (ask) break;
        const aim = answer === captions.ccdde115a5b ? 21 + 21 * breathe : x;
        path(gold, 'M0 -80 Q65 98 ' + aim + ' ' + (answer === captions.ccdde115a5b ? 76 : -39 - dy), 5);
        token(answer, 0, -85, gold);
        break;
      }
      case 453: {
        base();
        box('#3d4e54', -84, -110, 168, 207, 14);
        box('#9da8a4', -71, -85, 142, 43, 4);
        oval(wrong ? red : mint, 44, -65, 10);
        box(ink, -12, -44, 24, 22);
        box('#677267', -56, 83, 112, 11);
        if (correct) {
          line(brown, 6, 0, -22, 0, -22 + 84 * ease(p, 0.07, 0.25));
          for (let i = 0; i < 5; i++) oval(cream, 10 * sin(g * 3 + i), 32 - i * 11 + sin(g + i) * 6, 3);
        }
        let thief = answer === captions.ccc7e441256 || answer === captions.cd43dd7e5ec,
          x = thief && !second ? 158 * p : 0;
        if (thief) {
          at(184, 99, 0.93, 0.07 * sin(g * 9));
          personIcon(0, 0, 1, navy);
          back();
        }
        if (wrong && answer === captions.c70f0b8e6e1) token('?', -166, 6, cream);
        cup(x - 34, 53, 1.12);
        if (!ask) token(answer, -169, -57, wrong ? cream : gold);
        break;
      }
      case 461: {
        base();
        for (let i of [-1, 1]) {
          let x = i * 166;
          box(wood, x - 67, -66, 134, 162, 6);
          oval(gold, x + 38, 15, 7);
          badge(i < 0 ? captions.c42972c1b3e : captions.cb410c0524b, x, -93, 154, 43, cream);
        }
        const x = correct ? -155 * p : answer === captions.c7892e20328 ? 155 * p : 0;
        at(x, 96, answer === captions.c31f17e0dc6 ? 1 + q * 0.44 : 0.86, -x * 0.001);
        for (let d of [-29, 29]) line(brown, 12, d, 0, d, -163);
        for (let j = 0; j < 5; j++) line('#f3ca81', 8, -29, -18 - j * 31, 29, -18 - j * 31);
        back();
        break;
      }
      case 463: {
        base();
        let fall = wrong ? ease(p, 0.36, 0.88) : 0,
          theta = wrong ? -0.36 * flight(p, 1) : 0.1 * p;
        path(wood, 'M-50 99L0 -21L50 99Z');
        at(0, -19, 1, theta);
        line(amber, 10, -181, 0, 181, 0);
        screw(0, 0, 11);
        for (let j of [-1, 1]) {
          let x = j * 154;
          for (let b of [-1, 1]) line(brown, 4, x, 0, x + b * 72, 62);
          box(wood, x - 75, 60, 150, 12, 3);
        }
        if (correct) badge(captions.c0286249762, 154, 36, 124, 45, mint);
        at(-154 - 60 * fall, 34 - 128 * (1 - q) + 61 * fall, 1, -fall * 0.9);
        badge(captions.cab98e5d7e5, 0, 0, 127, 44, sky);
        back();
        back();
        if (!ask) token(answer, 0, -96, gold);
        break;
      }
      case 464: {
        box('#378eae', -4, 32, 276, 67, 10);
        for (let j = 0; j < 5; j++)
          line(sky, 3, 10 + j * 51, 64 + 8 * sin(g + j), 43 + j * 51, 64 + 6 * sin(g + j));
        const f = wrong ? sin(pi * p) : 0;
        for (let i of [-1, 0, 1]) {
          const x = -156 + i * 47 + 282 * f + shake * 5 * r;
          const y = 95 - flight(f, 60) - 80 * f * (1 - f);
          personIcon(x, y, 0.64, wrong ? sky : teal);
          if (correct) box(cream, x - 16, y - 60, 32, 44, 6);
        }
        if (!ask) token(answer, 85, -85, gold);
        break;
      }
      case 465: {
        let distance = wrong ? 124 - 67 * sin(2 * pi * p) : 151 - 43 * p;
        let y = correct ? 21 + 73 * p : 58;
        for (let i of [-1, 1]) balloon(distance * i, y + 5 * breathe, 0.79, i < 0 ? teal : red);
        if (correct) line(wood, 5, -distance + 16, y - 6, distance - 16, y - 6);
        if (!ask) badge(answer, 0, 15, 267, 46, correct ? mint : cream);
        break;
      }
      case 467: {
        base();
        const statue = wrong || ask;
        at(0, 96, 1, statue ? 0 : 0.14 * sin(17 * p) * (1 - r));
        personIcon(0, 0, 1.19, statue ? '#838c8c' : teal);
        box(brown, -44, -166, 88, 9, 5);
        box(wood, -25, -194, 50, 32, 6);
        back();
        for (let j of [-1, 1]) {
          const x = j * (24 + (correct ? 190 : 0) * p),
            y = -100 - (correct ? 81 : 0) * p;
          oval('#7187a0', x, y, 21, 14);
          oval('#83a1bc', x + 14 * j, y - 10, 10);
          oval(ink, x + 15 * j, y - 12, 2);
          oval('#bbdbe0', x - 6 * j, y - 8, 19, 7, correct ? sin(g * 27) : 0);
        }
        break;
      }
      case 468: {
        base();
        if (wrong) {
          box('#e6a14e', -89, 39, 178, 59, 7);
          box('#592f23', -89, 22, 178, 29, 12);
        } else pot(0, 96, 0.91, g);
        at(59, -67, 1, -2.11 * p);
        box(chalk, -20, -44, 40, 76, 13);
        box(ink, -21, -51, 42, 16, 5);
        back();
        if (p > 0.58)
          for (let i = 0; i < 21; i++) oval(white, 19 + 21 * sin(i), -39 + ((i * 23 + g * 124) % 58), 2);
        if (!ask) token(answer, -154, -81, wrong ? cream : gold);
        break;
      }
      case 472: {
        base();
        let x = correct ? 2 + 152 * p : 2;
        at(x, 92, 0.86);
        box(cream, -95, -109, 190, 93, 19);
        box(teal, -95, -53, 190, 13);
        box(sky, -80, -92, 76, 36, 8);
        box(brown, 18, -94, 48, 79, 4);
        wheels(-46, -16, 22, x / 22);
        wheels(56, -16, 22, x / 22);
        back();
        personIcon(-120 - (wrong ? 117 * p : 0), 96, 0.75, amber);
        box(red, -209, -8, 14, 107, 4);
        line(white, 12, -203, -10, -79, -10);
        for (let i = 0; i < 4; i++) line(red, 11, -195 + i * 30, -10, -186 + i * 30, -10);
        if (!ask) token(answer, 0, -91, sky);
        break;
      }
      case 479: {
        base();
        chair(15, 98, 1);
        at(-160, 4 + shake * 5, 1, 0.08 * shake);
        tool(0, 0, captions.cb76419d9ad, 0.02, 1.1);
        if (wrong) {
          oval(red, 22, -54, 38, 25);
          for (let i of [-1, 1]) line(ink, 4, 22 + i * 4, -55, 22 + i * 18, -67);
        }
        back();
        personIcon(198, 96, 1, correct ? red : teal);
        if (correct) {
          oval('#e26345', 198, -25, 21);
          for (let i of [-1, 1]) line(ink, 4, 198 + i * 4, -24, 198 + i * 15, -31);
        }
        for (let i = 0; i < 3; i++) ring(gold, 4, -42, -45, 14 + ((11 * i + g * 36) % 43), -0.68, 0.68);
        break;
      }
      case 483: {
        base();
        if (wrong) box('#647070', 50, -12, 126, 108, 6);
        at(-164 + 265 * p, 37 - flight(p, 86), 1, wrong ? 2 * p : 0);
        page(0, 0, 81, 106, '€', white);
        back();
        badge(
          wrong ? captions.c52f27662aa : captions.c79a854cf74,
          112,
          61,
          178,
          63,
          wrong ? sky : mint,
          ink,
          21,
        );
        if (wrong) {
          at(-135, 72 - 88 * r, 1, -0.11);
          page(0, 0, 114, 150, captions.c74602cf060, red);
          back();
        }
        break;
      }
      case 486: {
        if (!second) return false;
        base();
        box(ink, -111, 43, 222, 53, 22);
        line(ink, 17, 95, 57, 234, 38);
        const f = wrong ? q : 0;
        if (!correct || p < 0.52) {
          at(-51, 4 + 34 * f, 1, 0.15 * sin(t * 12));
          box(gold, -39, -31, 78, 36, 4);
          back();
        }
        if (!ask) {
          at(correct ? -56 + 118 * p : 76, -66, 1, -2.3 * q);
          box(teal, -21, -21, 42, 68, 11);
          box(teal, -9, -51, 18, 40, 6);
          box(gold, -11, -53, 22, 11, 3);
          box(cream, -18, -9, 36, 22, 5);
          back();
          if (q > 0.55) line(amber, 6, 23, -35, 0, 47);
          if (wrong)
            for (let j = 0; j < 12; j++) oval(gold, -51 + 119 * sin(j) * r, 45 - flight(r, 83 + j * 6), 6, 9);
        }
        break;
      }
      case 487: {
        base();
        for (let i = 0; i < 3; i++) personIcon(-122 + i * 49 - (wrong ? 115 * p : 0), 90, 0.69, teal);
        personIcon(70 + (correct ? 144 * p : 0), 97, 0.88, red);
        if (!ask) {
          const pos = wrong ? 44 : -70;
          badge(captions.cb97bea264d, -171, -71, 171, 45, cream, ink, 22);
          badge(captions.c92862c8a40, -10, -71, 66, 45, cream, ink, 22);
          badge(captions.c5a4a86e6ed, 153, -71, 186, 45, cream, ink, 22);
          label(',', pos, -91 + 34 * q, 69, gold, 760);
        }
        break;
      }
      case 488: {
        base();
        const x = answer === captions.c80d9c34dad ? 70 : answer === captions.c1e514342b3 ? 111 : 96 - 279 * p;
        house(142, 90, 1.25, wood);
        if (answer === captions.c1e514342b3) house(-53, 90, 1.09, wood);
        personIcon(x, 95, 0.88, teal);
        if (!ask) {
          badge(captions.c685aa66704, -151, -84, 170, 42, cream);
          arrow(-55, -87, 3, -87);
          badge(answer, 112, -86, 178, 43, wrong ? cream : mint);
        }
        break;
      }
      default:
        return false;
    }
    return true;
  }

  // mechanisms
  function demonstrate(l, t, g, state = '', answer = '', round = null) {
    const id = film.id,
      act = l?.act ?? 2,
      raw = (l?.look || l?.text || '') + ' ' + (round?.look || round?.prompt || '') + ' ' + answer;
    const is = (s) => s.test(raw),
      intro = act === 0 && !state,
      quiz = !!state,
      action = round?.kind === 'act',
      wrong = state === 'bad',
      correct = state === 'good';
    const waiting = state === 'ask';
    const d = l?.dur || 6,
      u = quiz ? (state === 'ask' ? 0.04 : sat(t / 2.1)) : sat((t + 0.2) / Math.min(6.5, d + 0.15));
    const p = ease(u, 0.08, 0.88),
      q = ease(u, 0.3, 0.72),
      r = ease(u, 0.55, 0.95),
      bob = sin(g * 1.9),
      v = 1 - p,
      good = !wrong;
    const row = (a, b, c) => {
      [a, b, c].forEach((w, i) =>
        badge(w, (i - 1) * 180, 60, 166, 51, i === Math.min(2, Math.floor(3 * p)) ? gold : chalk, ink, 26),
      );
    };
    const base = () => {
      line('#191a1760', 11, -272, 105, 272, 105);
      line('#d39a5c', 6, -274, 101, 274, 101);
    };
    const token = (w, x, y, col = gold, scale = 1) => {
      at(x, y, scale);
      badge(w, 0, 0, Math.min(210, Math.max(72, 22 + w.length * 15)), 49, col);
      back();
    };
    const trail = (xa, ya, xb, yb, n = 6) => {
      for (let j = 0; j < n; j++) {
        let f = j / n;
        oval('#ffe8b7ac', mix(xa, xb, f), mix(ya, yb, f), 3);
      }
    };
    if (action && exerciseEffect({ id, t, g, state, answer, round, p, q, r, wrong, correct, token, base }))
      return;
    switch (id) {
      case 418: {
        base();
        if (intro) {
          for (let j = -1; j <= 1; j++) {
            chair(140 * j, 100, 0.88);
            at(j * 140, -57 + 12 * sin(g * 2 + j), 1, 0.1 * sin(g + j));
            label('♪', 0, 0, 64, gold);
            back();
          }
          break;
        }
        if (act === 1 && !quiz) {
          const has = is(/Hecke|Hausmeister/);
          if (has) {
            for (let i = 0; i < 5; i++) oval('#66a151', -125 + i * 53, 51, 47, 55);
            let x = 152 - 305 * ease(t, 1.7, 7.3);
            for (let a of [-1, 1]) {
              at(x, -1, 1, a * (0.22 + 0.2 * sin(g * 8)));
              line('#dadfda', 9, -80, 0, 0, 0);
              line(red, 10, 0, 0, 48, 0);
              back();
            }
            token(t < 9.1 ? captions.c3497a2d343 : captions.cec182f5abe, x * 0.73, -70, t < 9.1 ? mint : sky);
          } else {
            chair(-147, 100, 1);
            const fade = l.id === 'e06' ? ease(t, 5.3, 8.65) : p;
            at(-147, -18 - 85 * fade);
            c.globalAlpha = 1 - fade;
            token(captions.c999da4de4d, 0, 0, sky);
            back();
            token(captions.c19411365c2, 20, -18, cream);
            token(captions.c12394fcc27, 183, -18, mint);
          }
          break;
        }
        if (l?.id === 'e09') {
          const count = 1 + Math.floor(49 * ease(t, 1.9, 6.4));
          for (let j = 0; j < count; j++) {
            const row = Math.floor(j / 10);
            const x = ((j % 10) - 4.5) * 47 + sin(g * 3 + j) * 9,
              y = -32 + row * 32 + cos(g * 4 + j * 4) * 6;
            at(x, y, 0.32, 0.24 * sin(g * 4 + j));
            personIcon(0, 0, 1, j % 2 ? sky : mint);
            back();
          }
          badge(captions.cd5cd1184d6 + count, -123, -108, 199, 46, sky);
          badge(captions.c13b8bee0a1, 121, -108, 178, 46, cream);
          break;
        }
        for (let a of [-1, 1]) chair(a * 111, 99, 1.12, '#48776d');
        if (is(/dass|subordinate clause/) && !is(/Jetzt/)) {
          token(captions.cd717f80085, -211, -84, gold);
          token(captions.c814503c8c6, -111, -6, mint);
          token(captions.c19411365c2, 111, -6, cream);
          at(-97 - 91 * p, -93 + 42 * p);
          c.globalAlpha = 1 - p;
          token(captions.cc0bc1e08f9, 0, 0, sky);
          back();
          break;
        }
        let replace =
          l?.id === 'e11'
            ? false
            : wrong
              ? false
              : is(/\b[Hh]ier\b|Café|position one is full|Jetzt|Vorfeld|in der Leseecke/) || act > 3;
        const travel = l?.id === 'e11' ? ease(t, 7.5, 10.25) : l?.id === 'e12' ? ease(t, 2.65, 6.33) : p;
        let f = replace ? ease(travel, 0.11, 0.63) : 1 - ease(travel, 0.03, 0.6),
          x = -111 - 116 * f;
        at(x, -8 - flight(f, 75), 1, -0.25 * f);
        box('#d4d8d6', -44, -31, 88, 63, 18);
        oval('#485e5f', -22, -13, 3);
        oval('#485e5f', 22, -13, 3);
        label(captions.cc0bc1e08f9, 0, 5, 33, ink);
        back();
        token(captions.c19411365c2, 111, -8, cream);
        if (replace) {
          const m = ease(travel, 0.25, 0.94);
          token(is(/Jetzt/) ? captions.c43c73f447c : captions.c477a18d2c0, -111, -120 * (1 - m) - 9, sky);
        }
        break;
      }
      case 419: {
        base();
        if (intro) {
          for (let j = 0; j < 9; j++) {
            let z = (g * 0.88 + j * 0.47) % 1;
            oval('#e9ffff', -244 + 61 * j, 94 - 220 * Math.abs(sin(z * pi)), 5);
          }
          volley(-173 + 346 * p, 54 - flight(p, 148), 43, p * 7);
          break;
        }
        const accept = action
          ? good
          : !is(/hagelt|schlaf|nicht möglich|kein Passiv|no passive|Heimweh|kosten|haben\./i);
        box('#b55737', 14, -74, 19, 174, 5);
        box('#b55737', 204, -74, 19, 174, 5);
        badge(captions.c3f38dff846, 119, -73, 231, 54, accept ? mint : '#ff9d83');
        if (!accept) line('#ec5746', 8, 21, -44, 21, 100);
        at(22, 10, 1, -1.54 * ease(p, 0.2, 0.5) * Number(accept));
        line(cream, 11, 0, 0, 161, 0);
        for (let i = 0; i < 5; i++) line(red, 11, 32 * i + 8, 0, 32 * i + 19, 0);
        back();
        const dx = accept ? 400 * p : 178 * Math.sin(pi * p);
        volley(-218 + dx, 62 - flight((u * 2) % 1, 25) * (1 - r), 37, dx / 37);
        oval(accept ? '#47de97' : '#ff5538', 23, -28, 9);
        if (action) {
          token(good ? captions.c282fd74a1a : '?', -148, -60, good ? gold : cream);
        }
        break;
      }
      case 426: {
        if (intro) {
          at(0, 34, 1, -0.012);
          path('#ece9d9', 'M-245 29L-180 -72H183L245 29Z');
          box('#b9b39e', -245, 29, 490, 41);
          path('#50a6bd', 'M-208 15L-166 -55H163L206 15Z');
          for (let j = 0; j < 4; j++) line(white, 3, -116 + 77 * j, -52, -145 + 95 * j, 8);
          for (let j = 0; j < 3; j++) oval(white, -164 + j * 47 + 206 * p, -27 + j * 12, 11, 3);
          back();
          break;
        }
        if (action || is(/entsprechend/)) {
          at(0, 56);
          ring(cream, 17, 0, 0, 124, pi, tau);
          ring(red, 17, 0, 0, 124, 1.67 * pi, tau);
          ring(sky, 17, 0, 0, 124, pi, 1.34 * pi);
          let a = pi * (1.18 + (wrong ? 0.08 : 0.64 * p));
          line(gold, 10, 0, 0, 110 * cos(a), 110 * sin(a));
          oval(brown, 0, 0, 13);
          back();
          token(waiting ? '?' : wrong ? captions.cf07ee3e91f : captions.c133b8e5091, 0, 92, cream);
          break;
        }
        base();
        const after = is(/zufolge/) && !is(/hinsichtlich/);
        const a = after
          ? captions.c44a00de8d3
          : is(/hinsichtlich/)
            ? captions.cf07ee3e91f
            : captions.c0919faa4bf;
        const b = after
          ? captions.c00077d2735
          : is(/hinsichtlich/)
            ? captions.ca7473c0b39
            : captions.c7632057bd8;
        for (let j = 0; j < 2; j++) {
          const x = -142 + j * 252 + (j ? 105 * (1 - q) : -33 * v);
          for (let d of [-33, 33]) line(wood, 8, x + d, 65, x + d + 7 * sin(p * 12 + j), 92);
          token(j ? b : a, x, 48 + 4 * sin(p * 15 + j), j === +after ? gold : mint);
        }
        arrow(-133, -41, 130, -41);
        break;
      }
      case 427: {
        base();
        if (intro || action) {
          at(0, 99);
          box('#874129', -149, -103, 298, 102, 7);
          box('#ba7839', -142, -97, 284, 87, 5);
          box(gold, -17, -103, 34, 41, 6);
          screw(0, -84, 5);
          at(-149, -102, 1, -0.44 * p);
          box(wood, 0, -30, 300, 31, 9);
          line(cream, 4, 0, -3, 296, -3);
          back();
          back();
          if (action) {
            at(-29 + 229 * p, 71 - flight(p, 131), 1, wrong ? 0.1 : 0);
            path('#ffbd99', 'M-25 4Q-60 29 -72 4', 4);
            oval('#827463', 0, 0, 36, 23);
            oval('#bfa086', 27, -16, 14);
            oval(ink, 36, -5, 4);
            oval(red, 44, 5, 4);
            back();
          } else {
            at(30, -34 - 32 * p, 1, -0.13);
            badge(captions.cfc5e54d40c, 0, 0, 182, 66, cream, brown, 28);
            back();
          }
          break;
        }
        let w = 247 - 60 * q;
        for (let j of [-1, 1]) {
          box(wood, j * w - 20, -56, 40, 152, 6);
          box(amber, j * w - 46, 86, 92, 11, 4);
        }
        token(captions.c289c90decf, -w, 1);
        token(captions.ceb6cefc899, w, 1);
        token(is(/Frieden/i) ? captions.c89c6f2c190 : captions.c277c96db45, 0, -94 * v + 3, violet);
        at(w, -42 - flight(p, 40));
        path(gold, 'M-39 6L-45 -27L-17 -12L0 -40L17 -12L45 -27L40 6Z');
        back();
        break;
      }
      case 428: {
        if (intro || action) {
          box(brown, -153, -100, 306, 199, 7);
          box(gold, -144, -92, 288, 184, 6);
          box('#284e49', -134, -82, 268, 164);
          if (action && wrong) {
            page(0, 7, 214, 128, '1.000 €', cream);
          } else if (action) {
            box('#bde8ef', -127, -76, 254, 153);
            line(brown, 7, 0, -76, 0, 74);
            line(brown, 7, -123, 0, 123, 0);
          } else {
            path('#fffbe128', 'M-64 75Q-62 -4 -26 -4Q-46 -55 0 -61Q42 -57 24 -4Q66 2 70 75Z');
            label('?', 0, 20, 70, cream);
          }
          lens(178 - 156 * p, 73, 1.42);
          break;
        }
        const w = is(/zugunsten/)
          ? [captions.c82cefa8283, captions.c7f5b2c194a, captions.cd305a69e87]
          : is(/anhand/)
            ? [captions.cea325d761f, captions.cfa18c06733, captions.ca17ed1b0b2]
            : is(/zwecks/)
              ? [captions.c5c123d4feb, captions.c922e17b4ed, captions.caa8ae93c83]
              : [captions.c6604277e64, captions.c922e17b4ed, captions.cc56ce3f6cd];
        for (let j of [-1, 1]) {
          let x = j * (167 - 97 * p);
          box('#afebff5a', x - 62, -86, 124, 111, 11);
          line('#daffff', 3, x - 51, -69, x - 29, -82);
          label(w[+(j > 0)], x, -26, 27, white, 750, 119);
        }
        token(w[2], 0, 74, gold, 0.75 + 0.25 * q);
        break;
      }
      case 429: {
        if (action) {
          house(22, 90, 1.18, wood);
          if (wrong) {
            for (let i = 0; i < 11; i++) personIcon(-90 + i * 17, 90 - p * ((i % 3) * 35 + 61), 0.25, red);
          } else token(waiting ? captions.c66da7f8466 : captions.c8f69c96290, 0, -91, gold);
          break;
        }
        base();
        let blades = [
          captions.c30fb259129,
          captions.c74f24931f4,
          captions.c75df3579c7,
          captions.cb45f40c737,
          captions.ccb1afb47f6,
        ];
        let sel = l.usage
          ? ({ Ort: 0, Zeit: 1, Grund: 3, Verb: 4, Akkusativ: 4, Dativ: 4, Satz: 4, Wendung: 4, Menge: 2 }[
              l.usage
            ] ?? 2)
          : is(/time|Zeit|Easter|days/i)
            ? 1
            : is(/cause|Grund|fear/i)
              ? 3
              : is(/fixed|verb/i)
                ? 4
                : is(/way|style/i)
                  ? 2
                  : 0;
        for (let j = 0; j < 5; j++) {
          let a = -(0.36 + 0.585 * j) * (0.37 + 0.63 * ease(u, 0.025 * j, 0.43 + 0.08 * j));
          at(1, 53, 1, a);
          box(j === sel ? gold : '#dce9de', 0, -14, 140, 30, 13);
          back();
          let x = 178 * cos(a),
            y = 62 + 174 * sin(a);
          if (u > 0.42 || j === sel) label(blades[j], x, y, 23, j === sel ? gold : chalk);
        }
        badge(
          l.blade ||
            (is(/über/) ? captions.cb51c854170 : is(/\bvor\b/) ? captions.c929f1ca4b2 : captions.c424c8eda8e),
          0,
          69,
          205,
          55,
          '#be4634',
          white,
          32,
        );
        screw(-78, 69, 9);
        break;
      }
      case 430: {
        if (intro) {
          for (let j of [-1, 1]) {
            chair(109 * j, 101, 1.17, j < 0 ? '#a5513f' : '#356a70');
            badge(j < 0 ? '27' : '28', j * 109, -50, 46, 30, cream, ink, 18);
          }
          luggage(-103 + 204 * p, -27 - flight(p, 62), 0.77);
          break;
        }
        let a =
          is(/zum|Blumenladen|zum Glück/i) || action
            ? [captions.c82cefa8283, captions.c5bd1269b11, captions.ceeccef1ac2]
            : act === 2
              ? [captions.c289c90decf, captions.c96147cdbfd, captions.cbf49dee46b]
              : [captions.cd941a36dbe, captions.c82cefa8283, captions.c98970d1a1b];
        if (wrong) {
          wagon(-118, 92, captions.cd941a36dbe, 0, true);
          luggage(158, 19 + 18 * p, 0.94);
          label('×', 19, 33, 56, '#ff9173');
        } else locomotive(a, p);
        break;
      }
      case 431: {
        base();
        let mixed = action ? correct : is(/geben|leihen|zeigen|anhören|man hört/i);
        for (let i of [-1, 1]) {
          let fall = wrong && i === 1 ? q : 0;
          at(i * 132, 31 + fall * 57 - flight(p, 11), 1, fall * 0.39 * i);
          box(brown, -112, 15, 224, 16, 7);
          box(mixed && i < 0 ? gold : sky, -107, 8, 214, 11, 4);
          loaf(0, -12 - 73 * (i < 0 ? v : 1 - q), 0.98);
          badge(
            i < 0
              ? waiting
                ? '?'
                : mixed
                  ? captions.c96bcb6a667
                  : captions.c3497a2d343
              : captions.c3497a2d343,
            0,
            52,
            170,
            37,
            mixed && i < 0 ? gold : sky,
            ink,
            21,
          );
          back();
        }
        token(
          action
            ? captions.ce7ae19369c
            : is(/kosten/)
              ? captions.cb184048d48
              : is(/fragen/)
                ? captions.c7a34bcd49a
                : captions.c73b3ea77b7,
          0,
          -85,
          cream,
        );
        break;
      }
      case 432: {
        base();
        if (intro) {
          dog(0, 96, 1.24, g);
          break;
        }
        const list = [captions.cd4af6973f5, captions.c3497a2d343, captions.c0324ff4112];
        for (let j = 0; j < 3; j++) {
          const x = (j - 1) * 181;
          chair(x, 97, 1.01, [teal, '#3979a3', '#805693'][j]);
          badge(list[j], x, -37, 154, 36, [mint, sky, violet][j], ink, 22);
          if (j === 2) {
            let fall = wrong && (!action || answer.includes(captions.c70b2aec77d)) ? 90 * p : 0;
            token(captions.c34bee59a59, x + fall * 0.3, 9 + fall, cream, 0.78);
          }
        }
        const x = -179 * p;
        dog(
          x,
          -10 -
            flight(p, 74) +
            Number(wrong && (!action || answer.startsWith(captions.c5dd2e901de))) * p * 103,
          0.54,
          g,
        );
        break;
      }
      case 437: {
        base();
        if (intro || action) {
          box(wood, 20, -2, 216, 98, 4);
          for (let i = 0; i < 7; i++) {
            let y = 1 + i * 14;
            line(brown, 2, 22, y, 233, y);
          }
          const x = -216 + 430 * p,
            y = 64 - flight(p, 193);
          if (wrong) personIcon(x, y, 0.68, red);
          else {
            at(x, y, 1, 0.42 * (p - 0.5));
            path('#ce6027', 'M-18 6Q-63 9 -81 -37Q-42 -18 -23 -23Z');
            oval('#c76027', 0, -6, 37, 20);
            path('#f3833f', 'M17 -2L24 -47 41 -33 69 -11 31 -1Z');
            oval(ink, 44, -21, 3);
            back();
          }
          break;
        }
        box('#b06748', -110, -81, 366, 175, 7);
        box('#372e32', -95, -68, 335, 161);
        path('#965032', 'M-132 -76L66 -128 279 -76Z');
        token(captions.c18e1dd3921, -194, 37, cream);
        token(captions.c066399c520, -21, 51, sky);
        token(captions.c5e6e2b33d6, 141, 51, mint);
        for (let j = 0; j < 4; j++) box('#94a79b', -93, -66 + j * 16 * r, 332, 14 * r, 3);
        break;
      }
      case 440: {
        if (intro || action) {
          for (let j of [-1, 1]) {
            at(113 * j, 5, 1, 0.12 * j * (1 - p));
            box(white, -96, -109, 192, 218, 4);
            box(j < 0 ? '#c8a97e' : '#8ab6b0', -84, -98, 168, 160);
            house(29, 54, 0.66);
            personIcon(-35, 49, 0.8, j < 0 ? brown : teal);
            label(j < 0 ? '1965' : captions.c788a66ff5d, 0, 84, 24, ink);
            back();
          }
          if (action) {
            arrow(110, -84, -104, -84, wrong ? '#f77961' : gold);
            token(wrong ? captions.cb748a919ad : captions.c286618004c, 110 - 220 * p, 10 - flight(p, 41));
          }
          break;
        }
        if (is(/Futur|future|geimpft|vaccinat/)) {
          if (is(/geimpft|vaccinat/)) {
            const tense = [
              captions.c283ec9a96b,
              captions.c456ef18b32,
              captions.c51a1f05af8,
              captions.ca2d8daa428,
            ][Math.floor(t / 3.1) % 4];
            locomotive([captions.c84c92d8abf, tense, captions.cb3aee60162], p);
            if ([captions.c51a1f05af8, captions.ca2d8daa428].includes(tense))
              token(captions.cba80305b07, 113, -78, cream);
          } else {
            const next = is(/Futur II/);
            token(captions.c35487809a6, -137, -71, cream);
            label('+', -12, -72, 38, gold);
            token(next ? captions.c63bc777c9a : captions.c1ed7b834a3, 131, -71, mint);
            if (next) {
              token(captions.c89117405d5, 45, 47, sky);
              break;
            }
            let f = ease(t, 7.8, 10.2);
            for (let x of [-162, 162]) {
              line(cream, 5, x, -12, x, 92);
              badge(x < 0 ? captions.cf1c98ccb91 : captions.cbfaef50e7e, x, 20, 125, 46, x < 0 ? sky : gold);
            }
            line(wood, 6, -258, 93, 258, 93);
            wheels(160 - 321 * f, 72, 21, -15 * f);
          }
          break;
        }
        for (let j = 0; j < 3; j++) {
          const a = -213 + 213 * j;
          line('#dab782', 4, a, -48, 0, 65);
          badge(
            [captions.c118c777de9, captions.c75319a1352, captions.c2bd334242c][j],
            a,
            -83,
            167,
            39,
            [cream, mint, sky][j],
            ink,
            19,
          );
          wheels(a * (1 - q), -45 + 107 * q, 14, p * 6);
        }
        badge(captions.c869a3894a0, 0, 78, 245, 45, gold);
        break;
      }
      case 441: {
        base();
        if (intro) {
          badge(captions.c2fb6f3c897, -87, -35, 225, 54, teal, white);
          volley(-129 + 300 * p, 63 - flight(p, 131), 36, 6 * p);
          break;
        }
        if (is(/book|frozen|festen Wendungen/) && !action) {
          openBook(0, 2, 1.19, captions.c70f1f58c1b);
          token(captions.cc483e461ae, 0, 68, cream);
          break;
        }
        dominoes(good, p, -185, 99, 6, 49, 0.94);
        token(captions.c559aead082, -174, -79, sky);
        token('B', 37, -79, gold);
        arrow(-126, -79, -9, -79);
        const roll = good ? ease(p, 0.74, 1) : 0;
        volley(132 + 99 * roll, 65 - flight(roll, 78), 32, roll * 3);
        break;
      }
      case 443: {
        base();
        const certainty = action
          ? answer === captions.c5b49c43822
            ? 0.32
            : answer === captions.c23e125affa
              ? 0.98
              : 0.64
          : is(/könnte|vielleicht|might/)
            ? 0.34
            : is(/dürfte|probably/)
              ? 0.64
              : 0.98;
        house(-119, 89, 1.03, '#875239');
        at(38, 84, 1, action ? -1.34 * q : -0.31 * (1 - p) + 0.06 * bob);
        c.globalAlpha = intro ? 1 : Math.max(0.12, certainty * (0.33 + 0.67 * q));
        line('#d09a5a', 9, 0, -148, 0, 10);
        line('#c78942', 10, -65, -103, 65, -103);
        path('#df7144', 'M-41 -117H41L30 -85 19 -92L29 -44H-28L-19 -92L-35 -85Z');
        oval('#f4ce81', 0, -144, 30);
        box(brown, -43, -169, 86, 9);
        box(wood, -25, -193, 50, 28, 7);
        oval(ink, -11, -146, 4);
        oval(ink, 10, -146, 4);
        back();
        for (let j = 0; j < 3; j++) {
          let chosen = !waiting && Math.floor(certainty * 3) === j;
          badge(
            [captions.c5b49c43822, captions.cb98e825fdf, captions.c23e125affa][j],
            181,
            53 - j * 62,
            126,
            43,
            chosen ? gold : '#f1ecc4',
            ink,
            24,
          );
        }
        line(ink, 19, 102, 72, 102, -83);
        line(red, 10, 102, 72, 102, 72 - 157 * certainty * ease(p, 0, 0.68));
        oval(red, 102, 73, 15);
        break;
      }
      case 445: {
        base();
        if (intro || action || is(/Kalk|kalk|kettle/)) {
          ring(ink, 14, 65, -1, 51);
          path('#bbbfb6', 'M-63 12L-122 -70L-95 -70L-33 -10Z');
          box('#518e86', -83, -70, 166, 160, 46);
          box('#d6e6d4', -68, -91, 136, 26, 9);
          box(ink, -23, -104, 46, 16, 6);
          box(ink, -69, 78, 138, 16, 6);
          for (let j = 0; j < 19; j++) {
            const f = wrong ? 0 : p;
            oval(
              '#f2edcb',
              sin(j * 17) * 57 * (1 + 3 * f),
              38 + (j % 5) * 6 - flight(f, 88) + f * 37,
              (wrong ? 9 + q * 3 : 9) * (1 - f * 0.71),
            );
          }
          token(waiting ? '?' : wrong ? captions.c75a0ae837c : captions.c7fc9c29274, -181, -39, gold);
          if (!intro && good) arrow(112, 10, 212, -26);
          break;
        }
        const take = is(/ent-|entladen|away/);
        let amount = take ? 1 - p : p;
        car(-29, 96, 1.04, 0, teal);
        for (let i = 0; i < 3; i++) {
          let f = ease(amount, i * 0.15, 0.68 + i * 0.15);
          at(mix(-228 + i * 26, -94 + i * 62, f), mix(48 - i * 27, -61, f) - flight(f, 74), 0.55);
          crate(0, 0, 1);
          back();
        }
        token(take ? captions.cdabf1d84f7 : captions.cd004f964fc, 155, -51, gold);
        break;
      }
      case 446: {
        const cue = l?.id;
        const changes = { e02: [3.32, 6.74], e05: [14.7, 20.9], e06: [4.9, 12.3], e22: [5.9, 13.5] }[cue];
        let around, progress;
        if (changes) {
          around = t >= changes[1];
          const start = changes[+around];
          progress = ease(t, start, start + Math.min(3.35, l.dur - start));
        } else {
          around = !is(/knock|flatten|runs? over|knocked|drives? into|umgefahren|fährt .* um[.?!]/);
          progress = p;
        }
        driveModel(
          -211 + 427 * progress,
          around ? flight(progress, 1) : 0,
          around ? 0 : ease(progress, 0.34, 0.61),
          around ? captions.cb2f86c77bb : captions.cfc6ec92f1f,
        );
        if (changes) {
          const x = around ? 26 : -93;
          const strength = 1 + 0.16 * (0.5 + 0.5 * sin(11 * t)) * (1 - progress);
          at(x, -93, strength);
          badge(
            around ? captions.cdef6bb6ba8 : captions.cd3cd680850,
            0,
            0,
            82,
            42,
            around ? mint : gold,
            ink,
            23,
          );
          back();
        }
        break;
      }
      case 449: {
        if (intro || action || is(/deren|dessen/)) {
          box('#66abbd', -275, 61, 550, 39, 7);
          house(-146, 73, 0.84, cream);
          house(163, 71, 1.25, red);
          line(chalk, 6, -149, -45, -149, -104);
          box('#fdf5bd', -168, -108, 39, 39);
          let dest = wrong ? -146 : 161;
          path(
            '#ffe6ac',
            'M0 -112Q' + dest * 0.52 + ' ' + (-20 - q * 122) + ' ' + dest * p + ' ' + (-101 + 32 * q),
            4,
          );
          token(wrong ? captions.c89b22b06fb : captions.c60baabf626, 3, -95, wrong ? cream : gold);
          break;
        }
        badge(captions.c853fa4fa3f, -145, 41, 183, 57, cream);
        badge(captions.cb4cda227d6, 145, 41, 183, 57, cream);
        at(-53, 41, 1, -1.39 * v);
        box(brown, 0, -23, 108, 49, 4);
        badge(captions.ce3b98a4da3, 55, 0, 104, 49, gold);
        back();
        line(amber, 4, -191, 72, -191, 98);
        line(amber, 4, 191, 72, 191, 98);
        badge(captions.cb34113fc11, 0, -84, 239, 43, mint);
        break;
      }
      case 453: {
        if (intro || action) {
          cabinet(0, 98, 1.38);
          for (let i = 0; i < 4; i++) cup(-113 + i * 53, -85, 0.75);
          let x = wrong ? 158 * p : 0;
          at(x, -42, 1, 0.15 * sin(q * pi));
          handProp(captions.c74a51c3ce9, 0, 0);
          back();
          if (wrong) {
            at(x + 36, -34, 0.64);
            c.globalAlpha = 0.7;
            personIcon(0, 0, 1, navy);
            back();
          } else token(captions.c48b676e2b1, -162, 9, cream);
          break;
        }
        let pair = is(/jeder|jede\b/)
          ? [captions.cdd42d5e1f2, captions.ccc7e441256]
          : is(/alle/i)
            ? [captions.c2146a029ad, captions.c70f0b8e6e1]
            : is(/jemand/)
              ? [captions.c004670a988, captions.cd43dd7e5ec]
              : [captions.c48b676e2b1, captions.c48b676e2b1];
        for (let j of [-1, 1]) {
          let x = j * 162;
          if (pair[0] === captions.c2146a029ad || pair[0] === captions.c48b676e2b1)
            for (let z of [-1, 1]) personIcon(x + z * 45, 26, 0.64, '#699d8e');
          personIcon(x, 26, 0.89, teal);
          token(pair[+(j > 0)], x, 67, j > 0 ? mint : cream);
        }
        arrow(-96, 6, Math.max(-89, -96 + 192 * p), 6, '#ff8c69');
        break;
      }
      case 456: {
        base();
        if (intro) {
          for (let i of [-1, 1]) {
            cabinet(i * 143, 94, 0.82);
            lampGlass(i * 143, -59 + 4 * bob, 0.96, i < 0);
          }
          break;
        }
        const first = is(/dies|sämtlich|every|alle\b|welch/i);
        let x = (first ? -1 : 1) * (wrong ? 30 : 113 * p),
          drop = wrong ? 105 * q : 0;
        line('#caab74', 3, x, -130, x, -90 + drop);
        lampGlass(x, -38 + drop, 0.96, !wrong);
        badge(first ? captions.c26fb952d55 : captions.c86ff56b76a, -117, 67, 184, 48, first ? gold : cream);
        badge(
          waiting ? '?' : first ? captions.c5df7b8af50 : captions.c68870f7077,
          104,
          67,
          166,
          48,
          first ? cream : gold,
        );
        if (!wrong) arrow(x, 10, first ? -84 : 131, 40);
        break;
      }
      case 457: {
        if (intro) {
          cabinet(0, 97, 1.37);
          bell(0, -72, p);
          luggage(-165, 46, 0.93);
          break;
        }
        if (action) {
          personIcon(0, 90, 1.23, teal);
          at(0, -58);
          path(
            '#f2e5d3',
            'M-27 0L0 9L27 0 Q29 ' +
              (31 + 89 * p * Number(wrong)) +
              ' 0 ' +
              (39 + 95 * p * Number(wrong)) +
              captions.ccf77a3bf8e,
          );
          back();
          token(waiting ? '?' : wrong ? captions.c4d48fba6cf : captions.c07bb87f79e, 153, 3);
          break;
        }
        locomotive(
          is(/best|besten/)
            ? [captions.c8f4375ec65, captions.c52f27662aa, captions.c44d2846e09]
            : [captions.c48ef1188b4, captions.c4e9c01c399, captions.c44d2846e09],
          p,
        );
        arrow(-171, -64, 126, -64);
        break;
      }
      case 461: {
        base();
        if (action || intro) {
          for (let i = 0; i < 3; i++) crate(-154 + i * 42, 74 - i * 42, 0.58);
          at(110 - 160 * p, 92, wrong ? 1.24 : 1, wrong ? -0.7 * p : -0.32 + 0.58 * q);
          for (let d of [-29, 29]) line(wood, 10, d, 0, d, -196);
          for (let j = 0; j < 6; j++) line('#ebb16b', 7, -29, -20 - j * 31, 29, -20 - j * 31);
          back();
          if (action) token(wrong ? captions.c02d087933e : captions.c92862c8a40, 167, -64, gold);
          break;
        }
        for (let x of [-160, -104, -48, 163]) personIcon(x, 98, 0.73, x > 0 ? red : teal);
        badge(captions.cd1759198ba, -105, -69, 157, 48, cream);
        badge(captions.c75e6d0fc3c, 160, -69, 151, 48, gold);
        for (let x of [-160, -104, -48, 163]) {
          let y = -21 - 16 * sin(x + 0.5 * g);
          oval(white, x, y, 7 + 3 * sin(g + x));
        }
        if (is(/claim|woll/i)) arrow(228, 2, 183, 26);
        else arrow(-61, -19, 98, -19);
        break;
      }
      case 463: {
        base();
        const side = is(/wobei|counter|objection/) ? 1 : -1;
        const theta = side * (wrong ? -0.15 : 0.24) * q + 0.04 * v * sin(9 * p);
        path(wood, 'M-58 98L0 -32L58 98Z');
        at(0, -39, 1, theta);
        line(amber, 10, -184, 0, 184, 0);
        screw(0, 0, 12);
        back();
        for (let a of [-1, 1]) {
          const x = 173 * a * cos(theta),
            y = -39 + 173 * a * sin(theta);
          for (let b of [-1, 1]) line('#c79152', 3, x, y, x + 80 * b, y + 87);
          box(wood, x - 88, y + 82, 176, 15, 7);
          if (a < 0 && !wrong) badge(captions.cb45f40c737, x, y + 62, 138, 37, cream, ink, 21);
          if (side === a)
            badge(
              side === 1 ? captions.cad6f70890a : captions.c73dbb71e4a,
              x,
              y + (side === 1 ? 61 : 22) - 100 * (1 - q),
              137,
              40,
              gold,
              ink,
              24,
            );
        }
        break;
      }
      case 464: {
        if (intro) {
          box(ink, -215, -109, 430, 202, 7);
          box(q > 0.64 ? '#18232c' : cream, -205, -99, 410, 182, 6);
          if (q <= 0.64) house(0, 66, 1.11);
          else {
            glow(-74, 18, 94, '#fff589aa');
            tool(-132, 61, captions.c37bf51bfba, 0.72, 1);
          }
          break;
        }
        if (is(/weshalb|weswegen|sodass/) && !action) {
          locomotive(
            [
              captions.cb45f40c737,
              is(/weshalb/) ? captions.cc6c1dd6e3d : captions.c26edf10d3b,
              captions.ca742ba3865,
            ],
            p,
          );
          break;
        }
        box('#458eae', 32, 57, 238, 47, 9);
        for (let i = 0; i < 5; i++)
          line(white, 3, 53 + 43 * i, 68 + 8 * sin(i + g), 80 + 43 * i, 68 + 8 * sin(i + g));
        const jump = wrong ? p : Math.sin(p * pi) * 0.64;
        personIcon(-189 + 354 * jump, 66 - flight(jump, 90), 0.69, red);
        if (!wrong) {
          box('#b2dfec96', 3, -96, 18, 196, 5);
          token(captions.c82cefa8283, 10, -77, gold);
        }
        badge(captions.c8e52f40edf, 151, -39, 164, 49, mint);
        break;
      }
      case 465: {
        if (intro || action) {
          const y = 101 - 61 * p;
          for (let j of [-1, 1])
            balloon(j * (112 + (wrong ? 94 : 0) * p), y + 8 * sin(g + j), 0.72, j === 1 ? teal : red);
          if (action && !wrong) line(gold, 4, -107, y - 5, 108, y - 5);
          break;
        }
        const x = -132 - 39 * p;
        balloon(133, 103 - 57 * r, 0.84);
        token(captions.c312fc095dd, x, -39 + 131 * q, cream);
        token(captions.c7e406635c3, 102 - 222 * r, -46 - flight(r, 51), gold);
        arrow(-119, 18, -119, 63);
        token(captions.cd6db29d612, 96, 51, sky);
        break;
      }
      case 466: {
        base();
        line(wood, 8, -264, -31, -41, 54);
        at(-205, 64, 1, 0.7 * p - 0.57);
        line(amber, 15, 0, 0, 0, -112);
        oval(red, 0, -118, 21);
        back();
        const release = wrong ? 0.31 : 1,
          step = ease(u, 0.07, 0.49) * release;
        oval(gold, -235 + 206 * step, -35 + 78 * step, 16);
        dominoes(!wrong, ease(u, 0.34, 0.88), -13, 97, 6, 39, 0.65);
        if (action && wrong) {
          cloud(169, -38, 1.28);
          tool(179, -49, captions.c13809668fb, 0.65, 0.78);
        } else {
          line(wood, 6, 241, 98, 241, -30);
          oval(good && p > 0.77 ? gold : cream, 241, -49, 32);
          if (p > 0.77) glow(241, -50, 88, '#ffeb64d6');
        }
        break;
      }
      case 467: {
        base();
        if (intro || action) {
          oval('#4c3628', 0, 80, 124, 25);
          for (let i = 0; i < 8; i++) line('#896648', 4, -86 + 24 * i, 92, -74 + 24 * i, 78);
          if (intro) {
            at(0, 0);
            c.globalAlpha = 1 - q;
            pumpkin(0, 64, 1.21);
            back();
            label('?', 0, -54, 59, cream, 760);
          } else {
            personIcon(0, 89, 1.28, wrong ? '#888782' : teal);
            if (wrong) {
              cloud(0, -91 + 19 * r, 0.5, sky);
              box('#858786', -72, 83, 144, 19, 5);
            }
          }
          break;
        }
        pumpkin(0, 96, 0.93);
        badge(captions.c18e1dd3921, -201, -29, 111, 48, cream);
        token(is(/müssen/) ? captions.cf1ce4cfaa9 : captions.c529f00bc62, -37, -110 + 54 * p, sky);
        token(is(/müssen/) ? captions.c5e6e2b33d6 : captions.c71f063f406, 143, -108 + 52 * q, gold);
        break;
      }
      case 468: {
        base();
        if (intro || action) {
          if (!action) {
            pot(0, 95, 1.12, g);
            at(sin(g * 4) * 27, 3, 1, cos(g * 4) * 0.41);
            line(wood, 11, 0, 0, 0, -130);
            back();
          } else {
            box('#e6a14e', -89, 38, 178, 60, 7);
            box('#592f23', -89, 22, 178, 29, 12);
            at(84, -67, 1, -2.16 * p);
            box(chalk, -26, -51, 52, 86, 13);
            box(ink, -27, -57, 54, 19, 5);
            back();
            for (let j = 0; j < 21; j++) oval(white, 49 + 47 * sin(j), -37 + ((j * 23 + g * 124) % 60), 2);
            token(wrong ? captions.cdefe1a4a22 : captions.c80a61eee91, -143, -50);
          }
          break;
        }
        const actor = is(/object|asked|bat |bittet|auffordern/i);
        for (let i of [-1, 1]) personIcon(i * 163, 37, 0.97, i > 0 ? red : teal);
        token(captions.cd4af6973f5, -164, 75, sky);
        token(captions.cfe41f9bb18, 164, 75, mint);
        arrow(actor ? 111 : -111, -42, actor ? 49 : -49, -4, gold, 7);
        token(captions.c82cefa8283, 0, 23, gold);
        break;
      }
      case 471: {
        base();
        if (intro) {
          line('#b8834c', 9, -22, -115, -22, -97, -4, -97, -4, -107);
          at(0, 0);
          c.globalAlpha = 0.73 - 0.64 * p;
          clockFace(-14, -8, 78, g);
          back();
          label('?', -14, 0, 64, gold);
          break;
        }
        if (action) {
          chair(0, 99, 1.2, brown);
          token(
            waiting ? '?' : wrong ? captions.ccdde115a5b : captions.c60baabf626,
            0,
            -15,
            wrong ? cream : violet,
          );
          if (wrong) {
            for (let i = 0; i < 7; i++) oval(white, 13 * (i - 3), -50 - 76 * q + 6 * sin(i), 18, 13);
          }
          tool(158, -21, captions.c6761f4ad02, -0.8 - 1.32 * ease(p, 0.4, 0.63));
          break;
        }
        const fwd = is(/derer|forward/i);
        token(
          fwd ? captions.ccdde115a5b : is(/deren|feminine/) ? captions.c60baabf626 : captions.c89b22b06fb,
          0,
          -6,
          violet,
        );
        const x = fwd ? 1 : -1;
        arrow(87 * x, -7, (119 + 102 * p) * x, -7, gold, 6);
        label(fwd ? captions.c449ebccd3d : captions.c983967e5e1, x * 169, 53, 30, white);
        break;
      }
      case 472: {
        base();
        const first = is(/\bWem\b|dative/i)
            ? captions.cf6dbf6cb84
            : is(/\bWen\b/)
              ? captions.c6540639617
              : captions.cfdc07e2713,
          second = is(/\bden\b/i)
            ? captions.c8a8a1a9fe8
            : is(/\bdem\b/i)
              ? captions.c5bd1269b11
              : captions.c5050d80d22;
        for (let j of [-1, 1]) {
          house(144 * j, 92, 1.21, j < 0 ? cream : '#d99e6f');
          token(j === 1 ? second : first, j * 144, 17, j < 0 ? sky : gold);
        }
        line(wood, 8, -77, 74, 78, 74);
        label(',', 0, 7, 96, white, 700, 64, 'Fraunces');
        if (action) personIcon(-59 + (wrong ? -162 : 112) * p, 104, 0.5, red);
        else oval(gold, -63 + 126 * p, 65 - flight(p, 14), 6);
        break;
      }
      case 473: {
        base();
        if (action) {
          line(cream, 5, -213, 49, -161, -41, -36, -82, 54, -8, 207, -59);
          oval(red, -212, 49, 10);
          oval(red, 207, -59, 10);
          luggage(61, 42, 0.71 + (wrong ? 0 : 0.54) * p);
          if (wrong)
            for (let j = 0; j < 5; j++) {
              at(54 + 42 * (j - 2) * p, 8 - flight(p, 114), 0.4, p * (j - 2));
              page(0, 0);
              back();
            }
          break;
        }
        if (is(/sondern|not only|whole clause/)) {
          box('#583d31', -243, -98, 486, 191, 6);
          for (let j of [-1, 1]) box(teal, j * 111 * q + (j < 0 ? -224 : 0), -84, 224, 173, 5);
          if (p > 0.48) {
            token(captions.c48b676e2b1, -53, 11, cream);
            token(captions.c280721fcd0, 51, 11, gold);
          }
          badge(captions.cf1b7384743, 0, 72, 158, 39, sky);
          break;
        }
        token(captions.c9e507a6dfb, -217, -72, cream);
        arrow(-167, -72, 164, -72);
        token(captions.c74985f4fc4, -65, 38, mint);
        token(captions.c3d48332eea, 104, 38, sky);
        token(captions.c4c3c303013, -203, -51 + 89 * p, gold);
        break;
      }
      case 475: {
        at(0, 4, 1, -0.03);
        box('#d4cf98', -237, -100, 474, 199, 11);
        for (let j of [-1, 1]) line('#adad78', 3, 72 * j, -99, 72 * j, 99);
        path('#6aa7aa', 'M-226 -4Q-150 -120 -72 1T224 -22', 21);
        for (let i = 0; i < 13; i++) tree(-194 + i * 32, (i % 3) * 51 - 20, 0.16);
        const forward = action ? correct : is(/irgendwohin|wohin|direction|going|movement/i),
          rev = is(/woher|from|heraus/i) && !forward;
        if (forward || rev) {
          const a = rev ? -1 : 1;
          arrow(-178 * a, 27, a * (-136 + 302 * p), 27, red, 8);
          wagon(a * (-169 + 322 * p), 32, '', p * 313, true, teal);
        } else {
          line(ink, 5, 0, 44, 0, -46);
          oval(red, 0, -45, 25);
          oval(white, -7, -50, 7);
        }
        badge(
          waiting ? '?' : forward ? captions.c8de5f16ba7 : rev ? captions.c5cc04297e4 : captions.c60268658cf,
          0,
          72,
          202,
          43,
          cream,
        );
        back();
        break;
      }
      case 479: {
        base();
        if (intro || action) {
          chair(21, 98, 1.1);
          tool(-163, 14 + 3 * sin(g * 37), captions.cb76419d9ad, 0.12, 1.07);
          for (let i = 0; i < 3; i++) ring(gold, 4, -37, -36, 14 + ((11 * i + g * 36) % 44), -0.65, 0.65);
          personIcon(189, 90, 1.11, good ? red : teal);
          if (action) token(wrong ? captions.c47cd44ccb3 : captions.cbf92b3b276, -119, 73);
          break;
        }
        const a = is(/gerät|geraten|process/i) ? 1 : is(/Zustand|state|in Wut sein/) ? 2 : 0;
        box(brown, 25, -110, 185, 209, 6);
        box('#8a4030', 36, -100, 162, 201);
        badge(captions.c584c274905, 116, -73, 112, 41, cream);
        const x = a === 2 ? 119 : -117 + 232 * p;
        at(x, 95, 1, a === 1 ? 0.22 * sin(pi * p) : 0);
        if (a === 2) {
          chair(0, 0, 0.72, teal);
          personIcon(0, -3, 0.82, red);
          for (const d of [-1, 1]) line(navy, 8, d * 8, -37, d * 21, -32, d * 23, -5);
        } else personIcon(0, 0, 0.91, red);
        back();
        if (a === 0) arrow(-257, 25, -149 + 222 * p, 25);
        if (a === 1) path(gold, 'M-76 73Q-35 97 1 64Q-11 116 -76 73');
        break;
      }
      case 483: {
        base();
        if (intro) {
          pile(0, 98, 1.07);
          tool(-185, 48, captions.ca2afeec49a, 0.12 * sin(g));
          break;
        }
        if (action) {
          page(-146 + 268 * p, 4 - flight(p, 67), 97, 112, '€', white);
          box(teal, 57, 6, 147, 92, 9);
          badge(wrong ? captions.c52f27662aa : captions.c1e0f81423c, 122, 47, 153, 40, gold, ink, 21);
          break;
        }
        crate(0, 58, 0.91);
        token(captions.cadd26c1742, 0, 25, cream);
        token(is(/gestrichen/) ? captions.c5264991d44 : captions.c6f6f8985b1, -240 + 75 * p, 26, sky);
        token(captions.c9a8fc8d832, 241 - 64 * q, 26, mint);
        clockFace(-167, -65, 34, g);
        label('✓', 3, -68, 55, mint);
        page(167, -64, 54, 71, '', cream);
        break;
      }
      case 484: {
        base();
        if (intro || action) {
          piano(0, 98, 1.16);
          for (let i = 0; i < 5; i++) {
            let f = wrong ? (g * 0.7 + i * 0.2) % 1 : (p + i * 0.18) % 1;
            label('♪', -184 + i * 92, 19 - 123 * f, 43, wrong ? '#ff9a6a' : gold);
          }
          break;
        }
        const names = is(/nachdem|danach/)
          ? [captions.cd941a36dbe, captions.c0e5926e2d2, captions.ce6cebfa7ea]
          : [captions.c929f1ca4b2, captions.c587b57798d, captions.c356d7d6c69];
        ring(gold, 7, 0, -78, 30);
        for (let j = -1; j <= 1; j++) {
          at(j * 17, -61, 1, -j * (0.75 + 0.31 * q) + bob * 0.025);
          line('#d8a043', 13, 0, 0, 0, 136);
          box(gold, -3, 92, 26, 15);
          box(gold, -3, 121, 34, 16, 3);
          back();
          badge(names[j + 1], j * 168, 77, 136, 43, [mint, cream, sky][j + 1]);
        }
        break;
      }
      case 485: {
        base();
        if (is(/position two|seat|second position/i) && !action) {
          for (let j = 0; j < 3; j++) chair((j - 1) * 168, 91, 0.94);
          token(captions.ce7161771a5, -168, -13, cream);
          token(captions.cc5fab95bd1, 0, -112 + 98 * q, gold);
          token(captions.c84c92d8abf, 163 * p, -11 - flight(p, 66), sky);
          break;
        }
        for (let j = 0; j < 6; j++) cloud(36 * j + 6 * sin(g + j), 32 - j * 15, 1.45, '#dce1dce6');
        const x = wrong ? -191 + 173 * sin(pi * p) : -199 + 367 * p;
        airplane(x, -64 + (wrong ? 37 * sin(pi * p) : 137 * p), 0.73, wrong ? -0.42 * q : 0.28 * (1 - r));
        if (!intro) badge(is(/trotz/i) ? captions.c7409db07a6 : captions.cf376ccfd34, -91, 81, 279, 43, gold);
        break;
      }
      case 486: {
        base();
        pot(0, 97, 1.1, g, wrong);
        if (action || intro) {
          at(28 * sin(g * 3.2), 2, 1, 0.44 * cos(g * 3.2));
          line(wood, 11, 0, 0, 0, -119);
          back();
          for (let i of [-1, 1]) tool(i * 162, 2, captions.c7f480e744a, i * (wrong ? -0.4 : 0.1));
          break;
        }
        const same = !is(/damit|different|two people/i);
        for (let a of same ? [-1] : [-1, 1]) {
          let x = a * 166;
          personIcon(x, 105, 0.95, teal);
          cloud(x, -51 - flight(p, 16), 0.84, white);
          box(cream, x - 22, -45 - flight(p, 16), 44, 22, 3);
        }
        token(same ? captions.cf993e4e465 : captions.ce9858a5a7d, 0, -79, gold);
        break;
      }
      case 487: {
        if (intro) {
          treePot(0, 109, 1.1, g);
          badge(captions.cf9eadbd47d, 0, 34, 204, 53, cream, red);
          break;
        }
        base();
        const words = [captions.cb97bea264d, captions.c92862c8a40, captions.c5a4a86e6ed],
          pos = wrong ? 48 : -72;
        words.forEach((a, i) =>
          badge(a, [-174, -9, 157][i], 22, [173, 69, 189][i], 52, i === 1 ? gold : cream, ink, 22),
        );
        for (let x of [-143, 153]) {
          line('#b2a784', 3, x, -108, x, -61);
          oval(gold, x, -54, 18);
          glow(x, -54, 58, '#ffe87792');
        }
        label(',', pos, -87 + 119 * q, 71, wrong ? '#ff8970' : gold, 790, 62, 'Fraunces');
        if (!action) tool(-237 + 369 * p, -63, captions.c266550babb, -0.14, 1.23);
        break;
      }
      case 488: {
        base();
        if (intro) {
          for (let i = 0; i < 4; i++) {
            let x = -163 + 106 * i;
            line(wood, 4, x, -97, x, -77);
            screw(x, -92);
            tool(
              x,
              12,
              [captions.c702b023f61, 'hammer', captions.c13809668fb, captions.cb76419d9ad][i],
              0.13 * sin(g + i),
            );
          }
          break;
        }
        const first = is(/gehste|gehst/i)
          ? [captions.c9b278d3f2f, captions.c1a23612974, captions.c601b2c2473]
          : is(/ich hab|hab ich/)
            ? [captions.c3f71a66722, captions.c84c92d8abf, captions.ce670cee781]
            : [captions.c685aa66704, captions.c43ce6022b9, captions.c5050d80d22];
        token(first[0], 0, -81, cream);
        arrow(0, -47, 0, -5);
        token(action && wrong ? captions.c929f1ca4b2 : first[1], -31 - 65 * q, 51, gold);
        token(first[2], 31 + 65 * q, 51, mint);
        break;
      }
    }
  }
  function bell(x, y, p) {
    at(x, y);
    box(brown, -59, 21, 118, 11, 5);
    oval(amber, 0, 14, 48, 32);
    box(gold, -52, 7, 104, 13, 4);
    box(ink, -7, -33 + 7 * sin(p * pi), 14, 19, 3);
    oval(gold, 0, -33 + 7 * sin(p * pi), 22, 6);
    back();
  }

  // illustrate
  const coral = '#ffad92',
    fog = '#bad3cb',
    darkBoard = '#102f2c';
  function pill(text, x, y, width = 245, bg = cream, size = 33, height = 62) {
    badge(text, x, y, width, height, bg, ink, size);
  }
  function note(text, x, y, width = 340, col = chalk, size = 29) {
    label(text, x, y, size, col, 600, width);
  }
  function marker(x, y, col = gold, r = 8) {
    oval(col, x, y, r);
    ring(col, 2, x, y, r + 6);
  }
  function animateArrow(x, y, X, Y, p, col = gold) {
    if (p < 0.025) return;
    arrow(x, y, mix(x, X, p), mix(y, Y, p), col, 6);
  }
  function through(t, events) {
    const a = events.findLast((v) => v[0] <= t) || events[0];
    return [ease(t, a[0] + 0.22, a[0] + 1.94), ...a.slice(1)];
  }
  function linkWords(p, source, destination, reason = '', from = cream, to = mint) {
    pill(source, -321, 0, 398, from, 37, 82);
    line('#aac7bb70', 4, -96, 0, 96, 0);
    animateArrow(-96, 0, 96, 0, ease(p, 0.02, 0.74));
    if (reason) note(reason, 0, -83, 940, cream, 32);
    at(0, (1 - p) * 32);
    c.globalAlpha = ease(p, 0.19, 0.86);
    pill(destination, 321, 0, 398, to, 37, 82);
    back();
  }
  function places(p, a, b, c1, headingA = '1', headingB = '2', headingC = '3') {
    const xs = [-350, 0, 350];
    for (const [j, s] of [a, b, c1].entries()) {
      let f = ease(p, 0.03 + 0.23 * j, 0.53 + 0.23 * j),
        x = xs[j];
      if (!s) continue;
      note([headingA, headingB, headingC][j], x, -73, 319);
      line('#e9d7af82', 4, x - 148, 63, x + 148, 63);
      at(x, 17 - 55 * (1 - f));
      c.globalAlpha = f;
      pill(s, 0, 0, 312, [sky, gold, mint][j], 34, 77);
      back();
    }
  }
  function passiveGate(n, t, g) {
    const cues = {
      2: [
        [0, captions.cb531267934, 2],
        [4.2, captions.c9e30dbf73c, 0],
      ],
      4: [
        [0, captions.cb531267934, 2],
        [3.55, captions.c9e30dbf73c, 0],
      ],
      5: [[0, captions.c8c7651237c, 3]],
      6: [[0, captions.cb531267934, 2]],
      7: [[0, captions.c9e30dbf73c, 0]],
      8: [[0, captions.ce36646273d, 0]],
      9: [[0, captions.cf9a377e524, 1]],
      10: [
        [0, captions.c5f429daad2, 2],
        [7.72, captions.c8f408eedcb, 2],
        [11.26, captions.c19ceb8f712, 2],
      ],
      11: [[0, captions.c3401b95c28, 0]],
      12: [[0, captions.c22d8200814, 0]],
      13: [[0, captions.ced31ca2b43, 0]],
      14: [
        [0, captions.c57b8a48245, 0],
        [7, captions.cb49028278c, 0],
      ],
      15: [
        [0, captions.c367348aaa0, 0],
        [4, captions.c64c7b678a3, 0],
        [8.3, captions.c86c2c233c8, 0],
        [12.9, captions.c64c7b678a3, 0],
      ],
      16: [
        [0, captions.c7340f678ca, 2],
        [7.43, captions.c9482bf5d86, 0],
        [11.64, captions.c3612fce04c, 0],
      ],
      17: [[0, captions.c2709a0627e, 0]],
      18: [[0, captions.c5adaa65cbc, 0]],
      19: [[0, captions.cc7e330f06c, 0]],
      20: [
        [0, captions.ce928a6b98e, 0],
        [9.6, captions.c4a5dda50ef, 1],
      ],
      21: [
        [0, captions.cfe5cbc3410, 0],
        [4.35, captions.c512ef7faef, 0],
        [10.79, captions.c8198fbcb86, 0],
        [17.72, captions.c42123cdad2, 2],
      ],
      22: [
        [0, captions.c853333443a, 0],
        [4.95, captions.ce46342334f, 1],
      ],
      23: [[0, captions.cd5c32ed478, 0]],
      24: [
        [0, captions.cb9deb9bf3c, 0],
        [6.07, captions.c10ea033b12, 2],
      ],
      25: [[0, captions.ce4ead6fa81, 0]],
      26: [[0, captions.cc087e98e23, 0]],
      27: [[0, captions.c48edf83114, 0]],
      28: [
        [0, captions.c8c7651237c, 3],
        [6.8, captions.ce36646273d, 0],
        [10.8, captions.cf9a377e524, 1],
        [16.1, captions.c5f429daad2, 2],
      ],
      29: [[0, captions.c9e30dbf73c, 0]],
      30: [
        [0, captions.c8c7651237c, 3],
        [5.95, captions.cf9a377e524, 1],
        [10.16, captions.c5f429daad2, 2],
        [13, captions.cdb5ee27430, 0],
        [18.41, captions.cc7e330f06c, 0],
        [21.3, captions.ca268ffce27, 0],
        [24.08, captions.ce46342334f, 1],
      ],
    }[n];
    if (!cues) return false;
    const [p, word, outcome] = through(t, cues);
    const open = outcome === 1 || outcome === 2,
      question = outcome === 3,
      col = question ? cream : open ? mint : coral;
    const travel = question ? 0 : open ? 1.85 * p : p < 0.5 ? p * 2 : 1 - 0.69 * ease(p, 0.5, 1);
    line('#d7b072', 7, -492, 87, 492, 87);
    const x = -371 + 328 * travel;
    oval('#0e211f77', x, 78, 46, 9);
    for (const x of [23, 50]) box(wood, x, -91, 15, 174, 5);
    at(36, -51, 1, open ? -1.49 * ease(p, 0.01, 0.4) : 0);
    line(cream, 21, 0, 0, 0, 123);
    for (let j = 0; j < 4; j++) line(red, 17, 0, 7 + 30 * j, 0, 19 + j * 30);
    back();
    glow(25, -59, 68, open ? '#62ff8d55' : '#ef604544');
    oval(col, 27, -55, 35);
    label(question ? '?' : open ? '✓' : '×', 27, -55, 47, ink);
    volley(x, 38 - flight((p * 2) % 1, 44) * (1 - ease(p, 0.82, 1)), 39, travel * 6);
    pill(word, -298, -85, 430, cream, 33);
    note(
      [captions.c2ed070c20d, captions.c315dc83b48, captions.cf01f1fc45a, captions.c8c117a1d3b][outcome],
      305,
      -85,
      419,
      col,
      34,
    );
    if (outcome === 2) note(captions.c64c445c3d1, 363, 6, 240, cream);
    if (outcome === 1) note(captions.c72e8c87f93, 329, 6, 330, cream);
    return true;
  }
  function actingSubject(n, t) {
    const map = {
      2: [
        [0, captions.c80a61eee91, captions.c92c138b844, captions.cca5bcec12f, 1, captions.c30435c7796],
        [5, captions.c92c138b844, captions.c80a61eee91, captions.c7167356a02, 0, captions.c30435c7796],
      ],
      3: [
        [0, captions.ccc7e441256, captions.c0d1ef39084, captions.cca5bcec12f, 1, captions.c358d7bd388],
        [8, captions.c70f0b8e6e1, captions.cdf65e7b4f0, captions.c5c9675f6ff, 1, captions.c4a9abbabdb],
      ],
      4: [
        [0, captions.c92c138b844, captions.c80a61eee91, captions.c7167356a02, 0, captions.c30435c7796],
        [8.4, captions.c80a61eee91, captions.c92c138b844, captions.cca5bcec12f, 1, captions.c30435c7796],
      ],
      5: [[0, captions.c92c138b844, captions.c80a61eee91, captions.c7167356a02, 0, captions.c30435c7796]],
      6: [[0, captions.c92c138b844, captions.c80a61eee91, captions.c7167356a02, 0, captions.c30435c7796]],
      7: [[0, captions.c92c138b844, '', captions.c7167356a02, 0, captions.c30435c7796]],
      8: [[0, captions.c92c138b844, '', captions.cc3549d02be, 0, captions.ce39671664c]],
      9: [[0, captions.c92c138b844, '', captions.cd183c26664, 0, captions.cdcf389f999]],
      10: [[0, captions.c80a61eee91, captions.c88de3e267d, captions.c74d0377e62, 0, captions.c839066a05c]],
      11: [[0, captions.c80a61eee91, captions.c92c138b844, captions.cca5bcec12f, 1, captions.c7bef52a902]],
      12: [[0, captions.c80a61eee91, captions.c92c138b844, captions.cca5bcec12f, 1, captions.c7bef52a902]],
      13: [[0, captions.c80a61eee91, captions.c92c138b844, captions.c88e4ea1a61, 1, captions.c145adfd25d]],
      14: [[0, captions.c80a61eee91, captions.c92c138b844, captions.c449306cb6f, 1, captions.c6b1d2a2cc8]],
      15: [[0, captions.cdefe1a4a22, captions.c92c138b844, captions.cca5bcec12f, 1, captions.c9404ea62ef]],
      16: [[0, captions.c80a61eee91, captions.cdefe1a4a22, captions.c20dfdae528, 1, captions.ca9e28b9017]],
      17: [
        [0, captions.cdefe1a4a22, captions.c92c138b844, captions.cca5bcec12f, 1, captions.cc9a624c623],
        [4, captions.cdefe1a4a22, captions.c92c138b844, captions.cca5bcec12f, 0, captions.c14ef741ccd, true],
      ],
      18: [
        [0, captions.cdefe1a4a22, captions.c92c138b844, captions.c3436db9d27, 1, captions.c501ce190c9, true],
        [
          8.25,
          captions.cdefe1a4a22,
          captions.c92c138b844,
          captions.c70f0b8e6e1,
          0,
          captions.c14ef741ccd,
          true,
        ],
      ],
      19: [[0, captions.cdefe1a4a22, captions.c92c138b844, captions.cca5bcec12f, 2, captions.cc0ced3bee0]],
      20: [[0, captions.c80a61eee91, captions.cf791e023b8, captions.c0e8ef20ec8, 2, captions.c9a032d3c54]],
      23: [
        [0, captions.c80a61eee91, captions.c4f04eb7846, captions.c70f0b8e6e1, 0, captions.ccfd0c261f3, true],
      ],
      25: [
        [0, captions.c84c92d8abf, captions.c2b64c6d9af, captions.cc0b8316983, 0, captions.c79a9cab113],
        [4.1, captions.c84c92d8abf, captions.c30ee9c81e2, captions.ccca501495f, 1, captions.c159ed1891e],
        [
          7.4,
          captions.cdefe1a4a22,
          captions.c92c138b844,
          captions.c3436db9d27,
          1,
          captions.c501ce190c9,
          true,
        ],
      ],
    }[n];
    if (!map) return false;
    if (n === 14 && t > 3.42) {
      insertWord(
        t - 3.42,
        captions.cea325d761f,
        captions.c82cefa8283,
        captions.c7c6c30fb6f,
        captions.ce24986b95a,
      );
      return true;
    }
    const [p, a, b, verb, who, task, ref] = through(t, map);
    for (let j = 0; j < 2; j++) {
      const x = j ? 376 : -376,
        name = j ? b : a;
      if (!name) continue;
      if (j === who) {
        glow(x, -30, 111, '#98ffc740');
        ring(mint, 4, x, -37, 75);
      }
      personIcon(x, 24, 0.86, j === who ? teal : '#657671');
      pill(name, x, 67, 294, j === who ? mint : cream, 31);
      note(j ? captions.cfe41f9bb18 : captions.cd4af6973f5, x + (j ? 115 : -115), -84, 132, fog, 24);
    }
    pill(verb, 0, -81, 257, gold, 35);
    note(
      who === 2 ? captions.cfbba85d802 : ref ? captions.c49b53e0354 : captions.c8c7651237c,
      0,
      -13,
      429,
      cream,
      29,
    );
    if (who === 2) {
      pill(task, 0, 70, 417, violet, 34);
    } else {
      const sign = who ? 1 : -1;
      animateArrow(sign * 133, -55, sign * 279, -32, p, mint);
      at(0, 16 * (1 - p));
      c.globalAlpha = ease(p, 0.18, 0.8);
      pill(task, 0, 70, 403, mint, 34);
      back();
    }
    return true;
  }
  function trays(n, t) {
    const schedule = {
      5: [[0, captions.c7a34bcd49a, captions.c30ee9c81e2, captions.cb9373420d1]],
      6: [
        [0, captions.c374a7a908d, captions.cd43dd7e5ec, ''],
        [5.7, captions.c2acc51b960, captions.c92862c8a40, captions.cc038213665, 1],
      ],
      7: [[0, captions.c7a34bcd49a, captions.c30ee9c81e2, captions.cb9373420d1]],
      8: [[0, captions.c7a34bcd49a, captions.c30ee9c81e2, captions.cb9373420d1]],
      9: [[0, captions.cb184048d48, captions.c6007db63e1, captions.c9883291e66]],
      10: [[0, captions.cb184048d48, captions.cbb0a2ae5ba, captions.c8f36791f50]],
      11: [[0, captions.cb184048d48, captions.cbb0a2ae5ba, captions.c8f36791f50]],
      12: [
        [0, captions.c73b3ea77b7, captions.c0d1ef39084, captions.ce12ead00f7],
        [4.64, captions.c73b3ea77b7, captions.c0d1ef39084, captions.c2784b90c36],
      ],
      13: [
        [0, captions.ca4610fd8e5, captions.cbe67cd000b, captions.cfc8c4f4bba],
        [14.36, captions.ca4610fd8e5, captions.cdaa49be9dd, captions.cfc8c4f4bba, 1],
      ],
      14: [[0, captions.c6233d70a71, captions.cd43dd7e5ec, captions.c9939d02329]],
      15: [[0, captions.c6233d70a71, captions.cd43dd7e5ec, captions.cdc58da3659]],
      16: [[0, captions.c296faa13c8, captions.ca257ca8530, captions.cac1632d943]],
      17: [
        [0, captions.c7b211c5a54, captions.c30ee9c81e2, captions.c7f81298570],
        [8.3, captions.c7b211c5a54, captions.c135e825559, captions.c7f81298570],
      ],
      19: [
        [0, captions.c73b3ea77b7, captions.c752dd02be4, captions.c02bbde215d],
        [8.8, captions.c73b3ea77b7, captions.cd43dd7e5ec, captions.c3ff82bb524],
      ],
      20: [[0, captions.c6233d70a71, captions.c42972c1b3e, captions.c44c4a627f1]],
      21: [[0, captions.cb184048d48, captions.c0d1ef39084, captions.cb9373420d1]],
      22: [
        [0, captions.ce7ae19369c, captions.c2b64c6d9af, captions.ccf13ddb727, 1],
        [12.2, captions.ce7ae19369c, captions.c92862c8a40, captions.ccf13ddb727, 1],
      ],
      24: [
        [0, captions.cb184048d48, captions.c0d1ef39084, captions.cb9373420d1],
        [4.1, captions.c73b3ea77b7, captions.c0d1ef39084, captions.c02bbde215d],
      ],
    }[n];
    if (!schedule) return false;
    const [p, verb, left, right, mixed] = through(t, schedule);
    pill(verb, 0, -88, 287, cream, 36);
    for (let j = 0; j < 2; j++) {
      const word = j ? right : left;
      if (!word) continue;
      const x = right ? (j ? 255 : -255) : 0,
        f = ease(p, j * 0.35, 0.64 + j * 0.35),
        dativ = !j && mixed;
      const col = dativ ? gold : sky;
      box(wood, x - 208, 27, 416, 16, 8);
      line(col, 9, x - 205, 18, x - 193, 29, x + 193, 29, x + 205, 18);
      at(x, -14 - (1 - f) * 75 + 8 * sin(f * pi * 2) * (1 - f));
      c.globalAlpha = f;
      loaf(-150, -4, 0.78);
      note(word, 37, 0, 305, white, 32);
      back();
      pill(dativ ? captions.c96bcb6a667 : captions.c3497a2d343, x, 85, 273, col, 32, 52);
    }
    return true;
  }
  function thread(n, t) {
    const path = {
      4: [captions.c48b676e2b1, captions.c48b676e2b1, captions.cec182f5abe],
      5: [captions.c48b676e2b1, captions.c48b676e2b1, captions.cec182f5abe],
      6: [captions.c48b676e2b1, captions.c48b676e2b1, captions.cec182f5abe],
      7:
        t < 4
          ? [captions.c48b676e2b1, captions.c48b676e2b1, captions.cec182f5abe]
          : t < 8
            ? [captions.c48b676e2b1, captions.c9227a87d17, captions.c3497a2d343]
            : [captions.c48b676e2b1, captions.c597cc28c23, captions.c96bcb6a667],
      8: [captions.c48b676e2b1, captions.ca3c0e88264, captions.c8f3eb16346],
      9: [captions.cdd42d5e1f2, captions.ccc7e441256, captions.c64c445c3d1],
      10: [captions.cd04b16ff98, captions.c70f0b8e6e1, captions.c64c445c3d1],
      11:
        t < 5
          ? [captions.c48b676e2b1, captions.c48b676e2b1, captions.cec182f5abe]
          : [captions.cdd42d5e1f2, captions.ccc7e441256, captions.c64c445c3d1],
      12: [captions.c004670a988, captions.ccc7e441256, captions.c64c445c3d1],
      13: [captions.cae0043696e, captions.ccc7e441256, captions.c64c445c3d1],
      14:
        t < 4
          ? [captions.c004670a988, captions.c92862c8a40, captions.c96bcb6a667]
          : [captions.c004670a988, captions.ccc7e441256, captions.cec182f5abe],
      15: [captions.c2146a029ad, captions.c70f0b8e6e1, captions.c18fb6be336],
      16: [captions.cdd42d5e1f2, captions.c294f38543a, captions.c64c445c3d1],
      17: [captions.c2146a029ad, captions.c3f0c7119ff, captions.c18fb6be336],
      18: [captions.cd04b16ff98, captions.cbfe20ca02b, captions.c64c445c3d1],
      19: [captions.c48b676e2b1, captions.c597cc28c23, captions.c96bcb6a667],
      20: [captions.cdd42d5e1f2, captions.ccc7e441256, captions.c64c445c3d1],
      21: [captions.c48b676e2b1, captions.c48b676e2b1, captions.cec182f5abe],
      23:
        t < 3
          ? [captions.c48b676e2b1, captions.c48b676e2b1, captions.cec182f5abe]
          : t < 6
            ? [captions.cdd42d5e1f2, captions.ccc7e441256, captions.c64c445c3d1]
            : [captions.c2146a029ad, captions.c70f0b8e6e1, captions.c18fb6be336],
    }[n];
    if (!path) return false;
    const [a, b, rule] = path;
    const p = ease(t, n === 14 ? 4.2 : 0.6, n === 14 ? 6 : 3.6);
    for (let d of [-1, 1]) {
      if (a === captions.c2146a029ad) for (let j of [-1, 1]) personIcon(d * 374 + 54 * j, 31, 0.77, teal);
      personIcon(d * 374, 31, 0.92, a === captions.cd04b16ff98 ? red : '#408aa2');
      pill(d < 0 ? a : b, d * 374, 76, 292, d < 0 ? cream : mint);
    }
    note(rule, 0, -89, 430, cream, 33);
    at(-307, -26);
    c.beginPath();
    c.moveTo(0, 0);
    for (let i = 1; i <= 80; i++) {
      let f = (i / 80) * p;
      c.lineTo(f * 614, 59 * sin(f * pi));
    }
    c.lineWidth = 7;
    c.strokeStyle = '#ff815e';
    c.stroke();
    marker(614 * p, 59 * sin(pi * p), '#ff936d', 10);
    back();
    return true;
  }
  function relativeGenitive(n, t) {
    const a = {
      3: [captions.ce910b05ced, captions.c89b22b06fb, captions.c1dbcc1d228],
      5:
        t < 4.7
          ? [captions.cfbd3f3078f, captions.c89b22b06fb, captions.c2e25d097cd]
          : [captions.ca8d79f40dd, captions.c60baabf626, captions.c108d696493],
      7: [captions.cca6ec05782, captions.c89b22b06fb, captions.ce7246c96b7],
      8: [captions.cca6ec05782, captions.c89b22b06fb, captions.ce7246c96b7],
      11: [captions.caebbe09a7e, captions.c60baabf626, captions.ce4f8c29a45],
      12: [captions.c909b871949, captions.c89b22b06fb, captions.c741cb99892],
      14: [captions.c08244657ae, captions.c89b22b06fb, captions.c1f963a1a13],
      15: [captions.c41ee204bf8, captions.c60baabf626, captions.c33e6bdd6f3],
      16: [captions.c536675da7e, captions.c60baabf626, captions.ce4f8c29a45],
      17:
        t < 6.2
          ? [captions.cfbd3f3078f, captions.c89b22b06fb, captions.c2e25d097cd]
          : [captions.c2fb671d094, captions.c60baabf626, captions.c5883f7e664],
      18: [captions.ccdde115a5b, captions.c449ebccd3d, captions.c9afbcc718d, 1],
      19: [captions.c03f634e79e, captions.c60baabf626, captions.c108d696493],
      20: [captions.ca2418afbd3, captions.c60baabf626, captions.cf982c3b6f6],
      21: [captions.ccb5b166aec, captions.c60baabf626, captions.cf861e5998d],
      22: [captions.cb3013434c7, captions.c60baabf626, captions.ce4f8c29a45],
      23: [captions.c519aee0b91, captions.c89b22b06fb, captions.ce7246c96b7],
      24:
        t < 4.3
          ? [captions.c536675da7e, captions.c60baabf626, captions.c98360a5943]
          : [captions.ccdde115a5b, captions.c449ebccd3d, captions.c9afbcc718d, 1],
      27: [captions.c6f4b350259, captions.c89b22b06fb, captions.ce4f8c29a45],
    }[n];
    if (!a) return false;
    const [source, word, demand, ahead] = a;
    const p = ease(t, ahead && n !== 18 ? 5 : 0.6, ahead && n !== 18 ? 7.9 : 3.5);
    pill(source, -327, 33, 394, ahead ? violet : cream, 35, 78);
    pill(word, 327, 33, 394, ahead ? cream : violet, 38, 78);
    const start = ahead ? -325 : 325,
      dx = -start * 2;
    line('#d8c3f145', 3, -325, -22, -325, -78, 325, -78, 325, -22);
    const dist = (Math.abs(dx) + 112) * p;
    if (dist < 56) line(gold, 5, start, -22, start, -22 - dist);
    else {
      line(gold, 5, start, -22, start, -78, start + Math.sign(dx) * Math.min(650, dist - 56), -78);
      if (dist > 706) arrow(-start, -78, -start, -78 + dist - 706, gold, 5);
    }
    pill(demand, 0, -81, 407, gold, 29, 48);
    note(ahead ? '→' : '←', 0, 34, 160, cream, 60);
    return true;
  }
  function caseHouses(n, t) {
    const a = {
      4: [captions.cf6dbf6cb84, captions.c5050d80d22, captions.c7d00e0f8e4, captions.cf0abec8675],
      5: [captions.cfdc07e2713, captions.c5050d80d22, captions.cec182f5abe, captions.cec182f5abe],
      6: [captions.cfdc07e2713, captions.c5050d80d22, captions.c916e3d393d, captions.c80ca45afcf],
      7: [captions.cfdc07e2713, captions.c5050d80d22, captions.c2c9e62e724, captions.c9b96041854],
      9: [captions.cf6dbf6cb84, captions.c5050d80d22, captions.c7d00e0f8e4, captions.cf0abec8675],
      11: [captions.c6540639617, captions.c5bd1269b11, captions.cc26b231363, captions.c9eb837a37c],
      12:
        t < 6.5
          ? [captions.cf6dbf6cb84, captions.c89b22b06fb, captions.c7980c2dc6d, captions.c913ec6dc3a]
          : [captions.cb3f6893147, captions.c5050d80d22, captions.c1c32aad890, captions.c6d5b707e54],
      13: [captions.c60ab7b6614, captions.c501c16e318, captions.cd69421bfd1, captions.c8a15cce3c2],
      14: [captions.cf6dbf6cb84, captions.c87e56ebd31, captions.c917cb0903e, captions.cbd0a448978],
      15: [captions.cfdc07e2713, captions.cb454cf9876, captions.c9508201864, captions.c92da5df94e],
      16: [captions.c6540639617, captions.c80e62539ab, captions.cda4c4ad8b5, captions.cc26b231363],
      17: [captions.cf6dbf6cb84, captions.c5050d80d22, captions.c96bcb6a667, captions.cec182f5abe],
      22: [captions.cf6dbf6cb84, captions.c87e56ebd31, captions.c917cb0903e, captions.cbd0a448978],
      24: [captions.cb3f6893147, captions.c89b22b06fb, captions.c416eee37e4, captions.c5654536c21],
      26:
        t < 11
          ? [captions.cf6dbf6cb84, captions.c5050d80d22, captions.c7d00e0f8e4, captions.cf0abec8675]
          : t < 11.9
            ? [captions.cfdc07e2713, captions.c5050d80d22, captions.cec182f5abe, captions.cec182f5abe]
            : t < 12.72
              ? [captions.c6540639617, captions.c8a8a1a9fe8, captions.c3497a2d343, captions.c3497a2d343]
              : t < 13.5
                ? [captions.cf6dbf6cb84, captions.c5bd1269b11, captions.c96bcb6a667, captions.c96bcb6a667]
                : [captions.cb3f6893147, captions.c89b22b06fb, captions.c0324ff4112, captions.c0324ff4112],
    }[n];
    if (!a) return false;
    const cases = {
      wer: captions.cec182f5abe,
      wen: captions.c3497a2d343,
      wem: captions.c96bcb6a667,
      wessen: captions.c0324ff4112,
      dessen: captions.c0324ff4112,
      der: captions.cec182f5abe,
      dem: captions.c96bcb6a667,
      den: captions.c3497a2d343,
    };
    for (let j = 0; j < 2; j++) {
      let x = j ? 277 : -277,
        f = ease(t, j ? 2.5 : 0.1, j ? 4.2 : 1.6);
      let role = cases[a[j].replace(/[()]/g, '').split(' ').at(-1).toLowerCase()];
      let col =
        role === captions.c96bcb6a667
          ? gold
          : role === captions.c0324ff4112
            ? violet
            : role === captions.cec182f5abe
              ? mint
              : sky;
      box('#ffffff0d', x - 208, -29, 416, 143, 8);
      path(j ? '#b76342' : '#407972', captions.c08f271887c + (x - 229) + captions.cfe72b3246b);
      note(a[2 + j], x, -66, 270, white, 29);
      at(x, 9 - 27 * (1 - f));
      c.globalAlpha = f;
      pill(a[j], 0, 0, 234, col, 36, 57);
      note(role, 0, 69, 300, col, 29);
      back();
    }
    label(',', 0, 46, 95, white, 740, 66, 'Fraunces');
    return true;
  }
  function verbGarage(k, n, t) {
    const data = (
      k === 437
        ? {
            4: [captions.ce670cee781, captions.c066399c520, captions.c5e6e2b33d6],
            5: [captions.c18e1dd3921, captions.c066399c520, captions.c5e6e2b33d6],
            6: [captions.c18e1dd3921, captions.c066399c520, captions.c5e6e2b33d6],
            7:
              t < 4
                ? [captions.c18e1dd3921, captions.c6fd99303e4]
                : t < 8
                  ? [captions.cba9d261f6e, captions.c70ca1391fa, captions.c0bd0a852b8]
                  : [captions.cba9d261f6e, captions.cb8142b1761],
            8: [captions.ce670cee781, captions.c9a246623d9, captions.cb2e07b1cd6],
            9: [captions.c18e1dd3921, captions.c9a90a334ea, captions.c8cd9e4f678],
            11: [captions.ce670cee781, captions.c842d8f5a6b],
            13: [captions.ce670cee781, captions.c0809c8dfd8, null, 1],
            14: [captions.ce670cee781, captions.c066399c520, captions.c5e6e2b33d6],
            15:
              t < 11.2
                ? [captions.ce670cee781, captions.c0d207596b5, captions.cb2e07b1cd6]
                : [captions.c18e1dd3921, captions.c74bf940a56, captions.c8cd9e4f678],
            16:
              t < 6
                ? [captions.c35487809a6, captions.c29794e816a, captions.c5e6e2b33d6]
                : [captions.c85f994e61e, captions.c28ede2a42d, captions.c5e6e2b33d6],
            17: [captions.ce670cee781, captions.c89eaefd953, null, 1],
            19: [captions.c75700837a5, captions.c48b5c857be, captions.cd1759198ba],
            21: [captions.c18e1dd3921, captions.c9a90a334ea, captions.c8cd9e4f678],
            22: [captions.c18e1dd3921, captions.cddfe6726c3, captions.c8cd9e4f678],
            23: [captions.ce670cee781, captions.cc79798b764, captions.cb2e07b1cd6],
            24: [captions.ce670cee781, captions.c066399c520, captions.c5e6e2b33d6],
          }
        : {
            3:
              t < 5.5
                ? [captions.ce670cee781, captions.c0d207596b5, captions.cb2e07b1cd6]
                : t < 7.1
                  ? [captions.c18e1dd3921, captions.cf1ce4cfaa9, captions.c5e6e2b33d6]
                  : [captions.cba9d261f6e, captions.c74bf940a56, captions.c8cd9e4f678],
            4:
              t < 5.1
                ? [captions.ce670cee781, captions.c842d8f5a6b]
                : [captions.ce670cee781, captions.c4061504af8, captions.cb2e07b1cd6],
            5: [captions.ce670cee781, captions.c777ba7c009],
            6: [captions.ce670cee781, captions.c529f00bc62, captions.c71f063f406],
            11:
              t < 7.4
                ? [captions.c51a1f05af8, captions.ccbf70754d8]
                : t < 9.9
                  ? [captions.c51a1f05af8, captions.c4427b18dcb]
                  : [captions.ce670cee781, captions.c00f6e10312],
            13: [captions.c18e1dd3921, captions.cbeeb26352f, captions.c9bbc28d730],
            14: [captions.ce670cee781, captions.c529f00bc62, captions.c9bbc28d730],
            22: [captions.c18e1dd3921, captions.cbeeb26352f, captions.c9bbc28d730],
            23: [captions.c51a1f05af8, captions.ccbf70754d8],
          }
    )[n];
    if (!data) return false;
    const [help, first, last, final] = data;
    const change = (k === 437 && (n === 14 || n === 17)) || (k === 467 && n === 13);
    const delay = change
      ? n === 17
        ? 5.5
        : n === 14
          ? 2.35
          : 7.1
      : n === 15 && t >= 11.2
        ? 11.2
        : n === 16 && t >= 6
          ? 6
          : 0.4;
    const p = ease(t, delay, delay + Math.min(4.2, Math.max(2, 6.1 - delay)));

    const middle = final ? -194 : last ? 156 : 194;
    const w = last ? 602 : 380;
    box('#101e23', middle - w / 2, -24, w, 132, 9);
    box(wood, middle - w / 2 - 13, -25, 14, 134);
    box(wood, middle + w / 2, -25, 14, 134);
    path(
      '#b36046',
      captions.c08f271887c + (middle - w / 2 - 31) + captions.cde0edb403c + (w - 74) + captions.cd7cdd13a11,
    );
    note(last ? captions.cf5ba890a39 : captions.c63bc777c9a, middle, -57, w - 69, white);
    if (change) c.globalAlpha = ease(p, 0.74, 0.99);
    if (last) {
      pill(first, middle - 145, 44, 269, sky);
      pill(last, middle + 145, 44, 269, mint);
    } else pill(first, middle, 44, 342, sky);
    c.globalAlpha = 1;
    const x = final ? 222 : last ? -332 : -222;
    line('#dabe8d', 5, -508, 109, 508, 109);
    if (!change || p > 0.86) note(captions.ca3d3a562d8, x, -60, 254, cream);
    const xx = change ? mix(final ? -338 : 308, x, p) : x + (1 - p) * (final ? 126 : -70);
    at(xx, 39);
    pill(help, 0, 0, 271, gold, 36, 73);
    for (let j of [-86, 86]) wheels(j, 50, 18, (xx - x) / 18);
    back();
    return true;
  }

  hall = townHall?.(film, {
    at, back, box, oval, line, path, ring, label, grad, arrow, ease,
    words: (s, x, y, w, h) => wordsOnBoard(s, x, y, w, h, 1),
    canvas: () => c,
  });
  // the meeting of chapter 26: the slide on the big screen, the speaker beside it, the public in front
  function meeting(l, t, g, state, choice, round) {
    const quest = !!state, id = quest ? 'b07' : l.id;
    hall.screen(() => {
      if (quest && state !== 'end' && round?.kind === 'act')
        return hall.slide({ id, picture: 'seasons', t: state === 'ask' ? 0.9 : t + 0.9, g, l: null, sentence: state === 'ask' ? '' : (state === 'good' ? '✓ ' : '✗ ') + choice, sign: state !== 'bad' });
      if (quest)
        return hall.slide({ id, t, g, board: () => {
          at(300, 212, 0.98);
          if (state === 'end') badge(score + ' / 10', 0, -30, 338, 133, cream, teal, 77);
          else responseBoard(round, state, choice, t);
          back();
        } });
      let picture = hall.pictures[id] || 'title', from = 0;
      if (id === 'b02' && t >= l.caps[1][0]) { picture = 'hours'; from = l.caps[1][0]; }
      hall.slide({ id: from ? 'h02' : id, picture, t: t - from, g, l, sentence: l.act > 0 && isActor(l) ? spoken(l, t) : '', sign: !l.slip });
      if (l.who === 'berger' && !whole) hall.pointer(t, g);
    });
  }
  function drawConcept(l, t, g) {
    if (!/^e\d+/.test(l.id)) return false;
    const n = parseInt(l.id.slice(1), 10),
      k = film.id;
    if (k === 419) return passiveGate(n, t, g);
    if (k === 468) return actingSubject(n, t);
    if (k === 431) return trays(n, t);
    if (k === 453) return thread(n, t);
    if (k === 471) return relativeGenitive(n, t);
    if (k === 472) return caseHouses(n, t);
    if ((k === 437 || k === 467) && verbGarage(k, n, t)) return true;
    return demonstration(k, n, l, t, g);
  }
  function insertWord(t, a, b, d, result) {
    const f = ease(t, 0.28, 2.45);
    pill(a, -152 - 165 * f, 14, 281, sky, 39, 73);
    pill(d, 152 + 165 * f, 14, 281, mint, 39, 73);
    at(0, mix(-84, 14, ease(f, 0.27, 1)));
    pill(b, 0, 0, 216, gold, 40, 73);
    back();
    at(0, 0);
    c.globalAlpha = ease(f, 0.7, 1);
    note(result, 0, -78, 996, white, 36);
    back();
  }
  function modelWithText(l, t, g, top, bottom) {
    at(-243, 2, 0.84);
    demonstrate(l, t, g);
    back();
    note(top, 263, -46, 493, cream, 36);
    pill(bottom, 263, 42, 473, gold, 37, 79);
    return true;
  }
  function namedSource(n, t) {
    const police = n === 14;
    const f = n === 11 ? 0 : ease(t, police ? 4.4 : n === 12 ? 1.2 : 0.1, police ? 7 : n === 12 ? 5.7 : 2.6);
    const source = police
      ? [captions.c4a8ca78706, captions.cecfcf86191]
      : [captions.c2a92002a4c, captions.cbc48d7c6b8];
    page(-450, 0, 116, 160, police ? captions.c2dc22265c9 : captions.c2c17da9344);
    const order = police ? captions.c91156b9130 : captions.cf562cb0e48;
    const remain = police ? captions.c74a50c762b : captions.c3cc84b9aaf;
    for (let j of [0, 1]) {
      at(58, 0);
      c.globalAlpha = j ? f : 1 - f;
      note(source[j], 0, -86, 698, j ? mint : cream, 38);
      const y = j ? 51 : -23;
      pill(j ? captions.c1da8321dcc : captions.c6a26e2b7a5, j ? -285 : 117, y, 144, gold, 40, 65);
      note(order, j ? -12 : -152, y, 327, white, 36);
      note(remain, 302, y, 203, white, 32);
      back();
    }
    line('#e8d8ab66', 3, -360, 101, 471, 101);
    marker(175 - f * 402, 101, gold);
    return true;
  }
  function frameGenitive(n, t) {
    const s = {
      4: captions.c27d1d78b1e,
      5: captions.c0324ff4112,
      6: captions.c0324ff4112,
      7: captions.c0324ff4112,
      8: captions.c0324ff4112,
      10: captions.c89c6f2c190,
      11: captions.ca136c94aca,
      12: captions.c9a1ecb8d88,
      13: captions.c77267ecc85,
      14: captions.c4853280e02,
      15: captions.c7a682d4fc8,
      16: captions.cd790132aaf,
      19: captions.c6cab3da04e,
      20: captions.c4fc206e908,
      21: captions.ce9d34fb41c,
      23: captions.c0324ff4112,
    }[n];
    if (!s) return false;
    const f = ease(t, 0.25, 2.7);
    for (let d of [-1, 1]) {
      const x = d * (392 + 78 * (1 - f));
      box(wood, x - 79, -58, 158, 143, 14);
      pill(d < 0 ? captions.c289c90decf : captions.ceb6cefc899, x, 10, 149, cream, 37, 85);
      line(gold, 7, x - d * 80, -46, x - d * 80, 80, x - d * 141, 80);
    }
    pill(s, 0, 10, 559, violet, 40, 85);
    note(captions.c0324ff4112, 0, -82, 560, violet, 34);
    line('#ffe8b2', 5, -512, 89, 512, 89);
    return true;
  }
  function dogCase(t, g) {
    const p = ease(t, 0.62, 4.2);
    dog(-433, 92, 0.8, g);
    pill(captions.c59e5376032, -144, -66, 269, sky, 35);
    pill(captions.c34bee59a59, 267, -66, 379, violet, 35);
    animateArrow(-144, -25, -144, 29, p);
    line(violet, 6, 267, -27, 267, 24);
    ring(violet, 5, 267, -9, 13);
    box(violet, 250, -7, 34, 28, 5);
    oval(ink, 267, 4, 4);
    at(0, 0);
    c.globalAlpha = ease(p, 0.27, 0.88);
    pill(captions.cbe19231c87, -144, 72, 269, mint, 35);
    pill(captions.c34bee59a59, 267, 72, 379, violet, 35);
    back();
    return true;
  }
  function certainty(n, t) {
    const x = [-396, -132, 132, 396];
    let target =
      n === 9 ? 3 : n === 10 ? (t < 8.7 ? 2 : t < 15.4 ? 1 : 0) : n === 11 ? 0 : n === 12 ? 3 : null;
    const i =
      target ??
      Math.max(0, 3 - Math.floor((4 * t) / L[captions.c3f79bb7b43 + String(n).padStart(2, '0')].dur));
    const start = n === 10 ? [15.4, 8.7, 0][i] : 0;
    line('#bdd3c3', 10, -440, 18, 440, 18);
    line(mint, 10, -440, 18, mix(-440, x[i], ease(t, start, start + 1.65)), 18);
    for (let j = 0; j < 4; j++) {
      const col = i === j ? gold : cream;
      pill(
        [captions.c5b49c43822, captions.cb98e825fdf, captions.cef482b2480, captions.c23e125affa][j],
        x[j],
        -59,
        231,
        col,
        35,
      );
      marker(x[j], 18, col);
      note(
        [captions.ce6fb73e48e, captions.c743bcc98d2, captions.ca164039275, captions.c08f0887d42][j],
        x[j],
        83,
        251,
        col,
        28,
      );
    }
    return true;
  }
  function timeTrain(n, t) {
    const arr = {
      4: [captions.c79896468d7, '1965', 0],
      8: [captions.c5ca8788658, captions.cc440195469, 0],
      9: [captions.c3066a6f620, captions.c69c3de31e1, 0],
      10: [captions.c2caeb5565b, captions.c356d7d6c69, 0],
      12: [captions.c7b6291cbc1, captions.cf1c98ccb91, 1],
      13:
        t < 8.4
          ? [captions.c47e2a28a8a, captions.c39087c0c91, 2]
          : [captions.c47e2a28a8a, captions.cd9e8866cd4, 1],
      14:
        t < 11
          ? [captions.c81a3dc9a1e, captions.cd9e8866cd4, 0]
          : [captions.c81a3dc9a1e, captions.ce472800abc, 2],
      21: [captions.c7b6291cbc1, captions.c34ea652aa8, 0],
      22: [captions.c7b6291cbc1, captions.c2b2640f29b, 1],
      23: [captions.c24c9c3b97f, captions.cd48c3fb53c, 2],
      24: [captions.c259d473dad, captions.c54302e315a, 2],
      25: [captions.c643c3b12d9, captions.c118c777de9, 0],
      26: [captions.c2caeb5565b, captions.c2bd334242c, 0],
    }[n];
    if (!arr) return false;
    const [word, what, target] = arr;
    const start = n === 13 && t > 8.4 ? 8.4 : n === 14 && t > 11 ? 11 : 0;
    const p = ease(t, start + 0.1, start + 3.15),
      x = mix(start ? (n === 13 ? 337 : -337) : -440, (target - 1) * 337, p);
    for (let j = 0; j < 3; j++) {
      const xx = (j - 1) * 337;
      note(
        [captions.c869a3894a0, captions.cd0083227a3, captions.c8c0e94753c][j],
        xx,
        -89,
        315,
        j === target ? gold : fog,
        32,
      );
      if (j === target) note(what, xx, -44, 313, white, 26);
    }
    line(wood, 7, -511, 100, 511, 100);
    for (let j = -485; j <= 485; j += 33) line(brown, 5, j, 107, j + 10, 101);
    pill(word, x, 34, 302, sky, 33, 80);
    for (let a of [-91, 91]) wheels(x + a, 79, 20, x / 20);
    return true;
  }
  function demonstration(k, n, l, t, g) {
    const pair = (a, b, reason, start = 0) => {
      linkWords(ease(t, start + 0.1, start + 2.92), a, b, reason);
      return true;
    };
    const row = (...args) => {
      places(ease(t, 0.18, 3.65), ...args);
      return true;
    };
    const model = (a, b) => modelWithText(l, t, g, a, b);
    const f = ease(t, 0.36, 3.5);
    switch (k) {
      case 418:
        if (n === 5)
          return model(captions.c05a921a6c8, t < 9.1 ? captions.c3497a2d343 : captions.cec182f5abe);
        if (n === 6) return model(captions.cb12536509c, captions.c78a1b76fd3);
        if (n === 9) return model(captions.ca63ba14d1e, captions.cdde3974713);
        if (n === 11 || n === 12 || n === 26)
          return model(captions.cf741a1d1f0, n === 11 ? captions.ce156d0c36f : captions.ceccedad289);
        if (n === 13)
          return row(
            captions.cd717f80085,
            captions.ccf3fc512be,
            captions.c19411365c2,
            captions.c702d809f08,
            captions.c63bc777c9a,
            captions.c7fe20afd68,
          );
        if (n === 15) return pair(captions.c73a8db3d86, captions.c73a8db3d86, captions.c0d02931029);
        if (n === 19 && t >= 3.52)
          return row(
            captions.c43c73f447c,
            t < 7.93 ? captions.c283eb606c8 : captions.c1fcaff221b,
            t < 7.93 ? captions.cf63fb0c0ce : captions.c39f523a51c,
            captions.cf741a1d1f0,
            captions.c25c2d73f7d,
            captions.c63bc777c9a,
          );
        if (n === 18 || n === 19 || n === 24)
          return row(
            captions.c43c73f447c,
            captions.c4936a8c6ba,
            n === 18 ? captions.c9a102d907a : captions.c3a3f257300,
            captions.cf741a1d1f0,
            captions.cf38353c7bc,
            captions.c63bc777c9a,
          );
        if (n === 21) return pair(captions.ca565dd790f, captions.ca565dd790f, captions.c0d02931029);
        if (n === 22) return pair(captions.ce156d0c36f, captions.c8d355dc72a, captions.cf741a1d1f0);
        break;
      case 426:
        if ([11, 12, 14].includes(n)) return namedSource(n, t);
        if (n === 23)
          return row(
            captions.c0d85eb9129,
            captions.c1da8321dcc,
            captions.c252fe46283,
            captions.c0378894a52,
            captions.c51be6c77e6,
            captions.c54279d5dd3,
          );
        if (n === 8 || n === 24 || n === 26)
          return row(
            n === 24 ? captions.cf8cb368f71 : captions.c44a00de8d3,
            captions.c00077d2735,
            captions.c6c88f91685,
            captions.c96bcb6a667,
            captions.ce6cebfa7ea,
            captions.c51be6c77e6,
          );
        if (n === 6 || n === 7)
          return row(
            captions.c0919faa4bf,
            captions.c2c17da9344,
            captions.c6c88f91685,
            captions.c907d3a75c9,
            captions.c0378894a52,
            captions.c51be6c77e6,
          );
        if (n === 9 || n === 10)
          return pair(captions.c07020a5c9e, captions.ca37509f0c0, captions.ced09b9f212);
        if (n === 25) return pair(captions.c2304ef4d28, captions.c36b86a53c5, captions.c0324ff4112);
        if (n === 16) return pair(captions.c20dde25555, captions.c9fa696457b, captions.c0324ff4112);
        break;
      case 427:
        return frameGenitive(n, t);
      case 428: {
        const meaning = {
          5: [captions.cfa18c06733, captions.ca17ed1b0b2, captions.c1c1223542e],
          8: [captions.cbf1349a866, captions.cc56ce3f6cd, captions.c0324ff4112],
          9: [captions.c8b8af8fd66, captions.cfa3966790e, captions.c0324ff4112],
          10: [captions.c1c1223542e, captions.ca17ed1b0b2, captions.c0324ff4112],
          11: [captions.ceedf691268, captions.c3d2e7b679f, captions.cf3a0455754],
          12: [captions.c7e130df6ce, captions.cd305a69e87, captions.c0324ff4112],
          13: [captions.c79a63c24b8, captions.cc631a39bfc, captions.c96bcb6a667],
          14: [captions.c8903b72743, captions.cb4b722594e, captions.c96bcb6a667],
          15: [captions.cd1cbbd5b00, captions.c552e4cefa7, captions.c0324ff4112],
          17: [captions.c69220205e0, captions.c0c71741551, captions.c0324ff4112],
          18: [captions.c4da271bb37, captions.c01656a8ada, captions.c0324ff4112],
          19: [captions.c80a61eee91, captions.c3d2e7b679f, captions.cf3a0455754],
          23: [captions.c2b64c6d9af, captions.c3d2e7b679f, captions.cf3a0455754],
        }[n];
        if (meaning) return pair(...meaning);
        break;
      }
      case 429: {
        const use = {
          7:
            t < 3.5
              ? [captions.c582967534d, captions.c6376942e66, captions.c30fb259129]
              : t < 5.36
                ? [captions.cb51c854170, captions.c8aa61e2dc6, captions.c30fb259129]
                : t < 7.35
                  ? [captions.c266a2d74b8, captions.c61a1ecbffb, captions.c30fb259129]
                  : t < 10.2
                    ? [captions.c929f1ca4b2, captions.c4f4b8c1711, captions.c30fb259129]
                    : t < 12.1
                      ? [captions.cea325d761f, captions.c4fc465d004, captions.c30fb259129]
                      : t < 15.68
                        ? [captions.c424c8eda8e, captions.cdc1fbb02eb, captions.c30fb259129]
                        : t < 21.9
                          ? [captions.cea325d761f, captions.c5c577cae8a, captions.c30fb259129]
                          : [captions.c424c8eda8e, captions.ce4a848747f, captions.c30fb259129],
          8: [
            captions.c582967534d,
            t < 6.35 ? captions.c7f3cbb5f6e : captions.c544b2845ff,
            captions.c74f24931f4,
          ],
          9: [captions.cea325d761f, captions.ce8a139cbf0, captions.c74f24931f4],
          10: [captions.cb51c854170, captions.c6b6999b66d, captions.c74f24931f4],
          11: [captions.cea325d761f, captions.cc311563739, captions.c4405911001],
          12: [captions.c424c8eda8e, captions.cbe7b38c0f2, captions.c3497a2d343],
          13: [captions.c424c8eda8e, captions.cdc2406334e, captions.c96bcb6a667],
          15: [captions.cb51c854170, captions.cae32e1af75, captions.c8efce30cca],
          16: [captions.c424c8eda8e, captions.cc618871e18, captions.ce2f41466a1],
          17: [captions.cb51c854170, captions.c6797efac5d, captions.c1bece813ec],
          20: [captions.c929f1ca4b2, captions.c3ce51eaf8a, captions.cb45f40c737],
          21: [captions.c424c8eda8e, captions.cc90a493a18, captions.c3497a2d343],
          22: [captions.c929f1ca4b2, captions.cd8729321a1, captions.cb45f40c737],
          23: [captions.cea325d761f, captions.c2c69cd8d7a, captions.c8efce30cca],
          24: [captions.cb51c854170, captions.c1c15349ac3, captions.c1bece813ec],
        }[n];
        if (use) {
          at(-259, 0, 0.84);
          demonstrate({ ...l, blade: use[0], usage: use[2] }, t, g);
          back();
          note(use[2], 260, -64, 423, cream, 37);
          pill(use[1], 260, 33, 467, gold, 37, 75);
          return true;
        }
        break;
      }
      case 430: {
        const dest = {
          4: [captions.c263c2b544d, captions.cc4d6227f73, captions.c7fa81fd5f2],
          6: [captions.c98970d1a1b, captions.c4eb54aca2b, captions.c30fb259129],
          7: [captions.cd941a36dbe, captions.c263c2b544d, captions.c931092b350],
          8: [captions.c2337c37f07, captions.c87aba8d63c, captions.cc8448aeb88],
          10: [captions.c82133bfa3f, captions.c424e318e87, captions.c74f24931f4],
          11: [captions.cc4d6227f73, captions.c56aadcfa2e, captions.c496dd1704f],
          18: [captions.caea96a3552, captions.c5c123d4feb, captions.c3a3099faf0],
          19: [captions.c0803d6142e, captions.cfea23bfa0c, captions.c7fa81fd5f2],
          20: [captions.c98970d1a1b, captions.c82cefa8283, captions.c1ab84266a1],
        }[n];
        if (dest) {
          at(-217, 15, 0.75);
          locomotive([dest[0], '→', dest[1]], f);
          back();
          note(dest[2], 274, -63, 420, cream, 33);
          pill(dest[1], 274, 35, 459, gold, 36, 78);
          return true;
        }
        break;
      }
      case 432:
        if (n === 14) return dogCase(t, g);
        if (n === 10)
          return row(
            captions.c88eb1f4d15,
            captions.c59e5376032,
            captions.c791498078e,
            captions.cb180f3f24b,
            captions.c851aa594aa,
            captions.c659cdada05,
          );
        if (n === 20 || n === 25)
          return pair(captions.caedca72134, captions.cc93fdedac3, captions.c8d399fa64e);
        if (n === 21) return pair(captions.c9d483109ff, captions.c1f2aef5baf, 'n-Deklination');
        break;
      case 440:
        return timeTrain(n, t);
      case 441:
        if ([16, 28].includes(n)) return model(captions.c8978676a0e, captions.cb381703223);
        if (n === 21 || n === 24)
          return row(
            captions.c7b99228994,
            captions.ccd27d2d9cc,
            captions.c3586837cd7,
            captions.c702d809f08,
            captions.c7fe20afd68,
            captions.c9b96041854,
          );
        if (n === 23) return pair(captions.c34f86cd00f, captions.c2498648923, captions.c9d9129fb6f);
        if (n === 14) return pair(captions.cd1759198ba, captions.c8e8e122085, captions.cd606ae3e2f);
        break;
      case 443:
        if ([8, 9, 10, 11, 12, 24].includes(n)) return certainty(n, t);
        if (n === 17 || n === 23)
          return pair(captions.cff33feeee6, captions.c734597b4cd, captions.cc2d3526388);
        if (n === 22) return pair(captions.cd9d883b051, captions.cba80305b07, captions.c3f38dff846);
        break;
      case 445:
        if (n === 10 || n === 6) return model(captions.c6734e60b6d, captions.c2effcda26b);
        if (n === 24) return model(captions.c8d77a0241a, captions.c12f7772f18);
        if (n === 12 || n === 13) {
          for (let j = 0; j < 5; j++) {
            at(-435 + j * 72 + f * 33 * (j - 2), 6 + 65 * f * sin(j * 5), 1, (j - 2) * f * 0.28);
            box('#ceeaf3', -34, -58, 68, 116, 4);
            line('#91bad3', 5, -19, -26, 6, 11);
            back();
          }
          note(captions.cf8b0e4b710, 289, -65, 354, cream, 47);
          pill(captions.c5e17484e3a, 289, 29, 380, gold, 38);
          return true;
        }
        if (n === 8) return pair(captions.cf9b5086b76, captions.c4898890c25, captions.ca2a9797ac8);
        if (n === 22) return pair(captions.ca227f564b2, captions.ce25974818c, captions.c14e1b0bdc2);
        break;
      case 446:
        if ([2, 5, 6, 22].includes(n)) {
          const sw = { 2: 6.74, 5: 20.9, 6: 12.3, 22: 13.5 }[n],
            around = t >= sw;
          let word = around ? captions.ce97827d692 : captions.c709d7a33ae;
          if (n === 6)
            word =
              t < 8.12
                ? captions.cd18374ebf9
                : t < 12.3
                  ? captions.cd06f17de65
                  : t < 16.5
                    ? captions.c69def5cda4
                    : captions.c9917deebbf;
          return model(around ? captions.c10e4836fca : captions.c109c91d7b7, word);
        }
        if (n === 19) return pair(captions.c40462142c5, captions.ce9fc5ab188, captions.c109c91d7b7);
        if (n === 24) return ferry(t);
        break;
    }
    return furtherScenes(k, n, l, t, g, pair, row, model, f);
  }
  function ageScale(n, t) {
    const f = ease(t, 1.3, 4.6);

    line(cream, 6, -447, 65, 457, 65);
    for (const [i, x] of [-424, 52, 407].entries()) {
      const word = [captions.c85b37832ed, captions.cde65274b9b, captions.caeabaf742c][i];
      personIcon(x, 56, 0.68, [sky, teal, '#b97b49'][i]);
      if (i > 0) line('#e8e4d8', 7, x - 11, -41, x + 9, -41);
      pill(word, x, -86, [189, 372, 292][i], i === 1 ? gold : cream, 35, 56);
      marker(x, 65, i === 1 ? gold : cream);
    }
    const x = mix(407, 52, f);
    line(gold, 9, x, 84, x, 109);
    note(captions.cbfb0390d4a, -200, 1, 221, mint, 29);
    if (n === 15) note(captions.c8b810b3bf8, -50, 94, 123, cream, 26);
    if (n === 15) note(captions.c2b5f667e6e, 309, 94, 126, cream, 26);
    return true;
  }
  function inversion(t, n) {
    const f = n === 12 ? 1 : ease(t, n === 9 ? 4 : 0.5, n === 9 ? 7.6 : 4);
    at(0, 0);
    c.globalAlpha = 1 - ease(f, 0, 0.47);
    pill(captions.c312fc095dd, -372, 54 + 74 * f, 216, cream, 36, 75);
    back();
    pill(captions.cb874606351, 0, 54, 417, sky, 38, 75);
    const front = n === 12;
    const x = mix(372, -372, f);
    at(x, 54 - flight(f, 130));
    pill(
      front ? captions.c7e406635c3 : f > 0.54 ? captions.cdf53a0c58e : captions.c1da8321dcc,
      0,
      0,
      216,
      gold,
      38,
      75,
    );
    back();
    if (front && f > 0.38) pill(captions.cf0abec8675, 372, 54, 186, mint, 39, 75);
    line(cream, 5, -500, 99, 500, 99);
    const z = ease(f, 0.74, 1);
    at(0, 0);
    c.globalAlpha = z;
    note(front ? captions.c0b6f77d043 : captions.cbe3c4a9f51, 0, -72, 679, cream, 35);
    back();
    return true;
  }
  function leverScene(l, t, g, n) {
    const resultFirst = n === 9;
    at(-246, 0, 0.84);
    demonstrate(l, t, g);
    back();
    const order = resultFirst
      ? [captions.cc7815a8bfe, captions.cc5ca5f1d0b]
      : [captions.c45355f2efa, n === 11 ? captions.c422dd584bb : captions.c9b55d58cef];
    const f = ease(t, 1.12, 4.5);
    pill(order[0], 277, -68, 421, resultFirst ? mint : gold, 33, 66);
    animateArrow(277, -28, 277, 28, f, cream);
    at(0, 0);
    c.globalAlpha = ease(f, 0.19, 0.96);
    pill(order[1], 277, 70, 421, resultFirst ? gold : mint, 33, 66);
    back();
    return true;
  }
  function recital(n, t) {
    const once = n !== 17;
    const count = once ? 1 : 4;
    const f = ease(t, 0.1, 6);
    at(-387, 11, 0.68);
    piano(0, 96, 1);
    back();
    line(cream, 5, -214, 59, 501, 59);
    for (let j = 0; j < count; j++) {
      const x = once ? 100 : -158 + j * 197,
        phase = once ? ease(t, 0.5, 2.45) : ease(f, j * 0.23, 0.24 + j * 0.23);
      ring(fog, 3, x, 59, 24);
      if (phase > 0) {
        oval(gold, x, 59, phase * 20);
        label('♪', x, -2 - flight(phase, 43), 54, gold);
      }
    }
    pill(once ? captions.c95ef1dc7e8 : captions.c4f5aa85072, 100, -85, 475, cream, 37);
    return true;
  }
  function commaScene(n, t) {
    const review = n === 19 || n === 20 || n === 30 || (n === 31 && t >= 16.4 && t < 27);
    if (review && n === 19 && t >= 10.3) {
      linkWords(ease(t, 10.3, 12), captions.c84d1ea3934, captions.c75b2ad03ef, captions.ca49fa0345d);
      return true;
    }
    if (review) {
      note(captions.c533f4f538e, 0, -89, 1004, gold, 33);
      const second = n === 20 && t >= 7 && t < 10.6;
      const first = n === 19;
      const h = first ? captions.cc3dcc2d600 : second ? captions.c51b8d72bcc : captions.cb97bea264d;
      const z = first ? captions.c085485b01e : second ? captions.c240b1cfd2d : captions.c5df971576d;
      pill(h, -276, -8, 464, cream, 34, 70);
      label(',', 0, -19, 98, gold);
      pill(z, 276, -8, 464, mint, 34, 70);
      note(
        first
          ? captions.cac7a132f7c
          : n === 20 && t >= 7
            ? second
              ? captions.c116de8896a
              : captions.c72a126ef79
            : captions.c0723fe26e3,
        0,
        82,
        1001,
        white,
        31,
      );
      return true;
    }
    const insert = n === 12;
    if (n === 6 || n === 7 || insert) {
      const p = ease(t, 0.15, 3.3);
      const x = 205 + 108 * p;
      pill(insert ? captions.c738aa5bebc : captions.c83ee29c53d, -x - 51, 32, 289, cream, 33);
      pill(insert ? captions.cf669ad14a3 : captions.c77b8c8759b, x + 51, 32, 289, cream, 33);
      at(0, -81 * (1 - p));
      c.globalAlpha = ease(p, 0.35, 1);
      pill(insert ? captions.c133c1d1c96 : captions.c3fd8eb2fed, 0, 32, 334, sky, 33);
      for (let d of [-1, 1]) {
        lampGlass(198 * d, -64, 0.78, true);
        label(',', 198 * d, 17, 90, gold);
      }
      back();
      return true;
    }
    if (n === 8) {
      linkWords(ease(t, 0.2, 2.6), captions.c9b30c04e64, captions.cd027374dea, captions.c7cc22af34a);
      return true;
    }
    if (n === 14 || n === 26) {
      note(captions.c18b88db230, 0, -78, 890, cream, 36);
      pill(captions.c3051ea800f, -216, 21, 562, sky, 37, 79);
      pill(captions.cabf00aa59d, 304, 21, 363, mint, 39, 79);
      line(gold, 5, -486, 90, 56, 90);
      return true;
    }
    return false;
  }
  function furtherScenes(k, n, l, t, g, pair, row, model, f) {
    switch (k) {
      case 449:
        if ([5, 33].includes(n)) {
          insertWord(
            t,
            captions.c853fa4fa3f,
            captions.ce3b98a4da3,
            captions.cb4cda227d6,
            captions.cb34113fc11,
          );
          return true;
        }
        if (n === 11) return pair(captions.c63ff9fdb56, captions.c2156865d62, captions.c0324ff4112);
        if (n === 12) return pair(captions.cfbd3f3078f, captions.c89b22b06fb, captions.c0324ff4112);
        if (n === 14) return pair(captions.c66ca8c3262, captions.c0ad09e33fe, captions.c0324ff4112);
        if (n === 15) return pair(captions.c7e20d7a435, captions.cd853209ab7, captions.c0324ff4112);
        if (n === 16) return pair(captions.cb838790c0b, captions.cf0269cd7c8, captions.c80af3b15cb);
        if (n === 17) return pair(captions.ccd7f2f50e3, captions.c7d6e4bea33, captions.caf01465cd7);
        if (n === 34) return relativeGenitive(24, t);
        break;
      case 456: {
        const ex = {
          7: [captions.c5050d80d22, captions.c68870f7077, captions.c354bc956b8, 0],
          10: [captions.cdd42d5e1f2, captions.c2f34027404, captions.cd1da7fb396, 0],
          12: [captions.c4c3c303013, captions.c7c0ea37f8b, captions.c354bc956b8, 1],
          13: [captions.c389f73d20f, captions.c5df7b8af50, captions.cbf1349a866, 0],
          15: [captions.c86ff56b76a, captions.c963acb9724, captions.c8e1bf18c2a, 1],
          19: [captions.c9dbe3cfc5a, captions.c3183dad621, captions.c3c538f8e0f, 1],
          25: [captions.c2146a029ad, captions.ca98953f8ba, '…', 0],
          26: [captions.c86ff56b76a, captions.c68870f7077, '…', 1],
        }[n];
        if (ex) {
          for (let j = 0; j < 3; j++) {
            const x = (j - 1) * 349,
              lit = ex[3] === j;
            lampGlass(x, -54, 0.92, lit && f > 0.23);
            pill(ex[j], x, 53, 319, lit ? gold : cream, 37, 75);
          }
          return true;
        }
        break;
      }
      case 457:
        if ([14, 15, 16, 23, 25].includes(n)) return ageScale(n, t);
        if (n === 13 && t > 8) return ageScale(n, t - 8);
        if (n === 13) return pair(captions.cd5968db704, captions.c92c138b844, captions.cb79f2da757);
        if (n === 7 || n === 8 || n === 9 || n === 10 || n === 22) {
          const a =
            n === 9
              ? [captions.c7d0b02c1f3, captions.c67f40532c6, captions.c3f79bb7b43]
              : n === 10
                ? [captions.c48ef1188b4, captions.ce6fb73e48e, captions.c3f79bb7b43]
                : n === 22
                  ? [captions.c8f4375ec65, captions.ce6fb73e48e, captions.c3f79bb7b43]
                  : [captions.c48ef1188b4, captions.c4e9c01c399, captions.c3f79bb7b43];
          at(-178, 22, 0.95);
          locomotive(a, f);
          back();
          pill(a.join(''), 296, -11, 423, gold, 38, 78);
          return true;
        }
        break;
      case 461:
        if ([12, 16, 17, 19, 20, 23].includes(n)) {
          if (n === 19 && t < 3.47)
            return pair(captions.c4156535a4c, captions.cfa8ed0bdab, captions.c32041f2b75);
          const own =
            n === 16 ||
            n === 17 ||
            n === 19 ||
            (n === 23 && t > 5.28 && t < 8.6) ||
            (n === 20 && t > 3 && t < 7.2);
          if (!own) for (let j = 0; j < 2; j++) personIcon(-464 + j * 80, 51, 0.89, sky);
          personIcon(386, 51, 1.08, teal);
          const x = own ? 174 : -174;
          pill(own ? captions.cba607ecc1a : captions.c887a5d8060, x, -79, 310, cream, 34);
          path(cream, own ? 'M288 -52l31 24 -6 -25Z' : 'M-288 -52l-31 24 6 -25Z');
          animateArrow(own ? 295 : -287, -22, own ? 138 : -138, 20, f);
          pill(own ? captions.cbc16f5825a : captions.c3e4af9cd64, 0, 49, 214, gold, 40, 76);
          return true;
        }
        if (n === 7) return pair(captions.c8548cff9ca, captions.c66323ae220, captions.ca5dc92dbb8);
        if (n === 8) return pair(captions.cd48c3fb53c, captions.c4b42c15f8e, captions.ca5dc92dbb8);
        if (n === 9) return pair(captions.cf3bd932af5, captions.cb8d63591af, captions.cadcbdcfa37);
        break;
      case 463:
        if ([5, 6, 7, 10, 12, 24].includes(n)) {
          const objection = n === 10 || n === 12;
          const x = objection ? 318 : -318;
          path(wood, 'M-68 111L0 -11L68 111Z');
          at(0, 5, 1, (objection ? 1 : -1) * (0.09 * f - 0.03));
          line(cream, 9, -471, 0, 471, 0);
          oval(gold, 0, 0, 12);
          pill(captions.c7b503b767b, -289, -41, 275, mint, 32);
          pill(captions.cb6a5e61405, 289, -41, 275, coral, 32);
          at(x, 42 - 110 * (1 - f));
          c.globalAlpha = f;
          pill(objection ? captions.cad6f70890a : captions.c73dbb71e4a, 0, 0, 316, gold, 33);
          back();
          back();
          return true;
        }
        if (n === 20 || n === 22)
          return row(
            captions.cb005d86f91,
            captions.c0184a6574d,
            captions.c648d9d019b,
            captions.cf741a1d1f0,
            captions.c4405911001,
            captions.cd4af6973f5,
          );
        break;
      case 464:
        if ([17, 18, 21, 23, 27].includes(n)) {
          if (n === 21 && t >= 9.3)
            return pair(captions.ce4d9a4f0f9, captions.cac5d11d848, captions.ca742ba3865);
          const real = n === 21 && t < 5.2;
          for (let j = 0; j < 3; j++)
            path(j === 2 ? '#5ba6ba' : '#428395', 'M-500 ' + (12 + 32 * j) + captions.c1281201bb2);
          personIcon(-465, 0, 0.82, cream);
          line('#8d623b', 9, -520, 0, -401, 0);
          ring(coral, 7, -254, -27, 61);
          line(coral, 7, -296, -69, -212, 15);
          pill(real ? captions.c3d1fef14b3 : captions.cebae950eed, 254, -62, 432, gold, 36);
          note(real ? captions.c9615d46dc6 : captions.c2509656ba7, 250, 41, 529, white, 32);
          return true;
        }
        if (n === 19) return pair(captions.cae0043696e, captions.c004670a988, captions.c149fb83945);
        if (n === 9 || n === 26)
          return pair(captions.cc6c1dd6e3d, captions.c799a8bea6c, captions.ca742ba3865);
        break;
      case 465:
        if (n === 9 || n === 10 || n === 12 || n === 25) return inversion(t, n);
        if (n === 11) return pair(captions.cf63371cbe7, captions.c9f846c7ce4, captions.cc1d1da5a73);
        if (n === 13 || n === 22)
          return row(
            captions.c7e406635c3,
            n === 13 ? captions.cb874606351 : captions.c18a5ca6261,
            captions.c9c08a5d242,
            captions.cc04a7ef0eb,
            captions.cd4af6973f5,
            captions.c1ed7b834a3,
          );
        if (n === 18 || n === 26)
          return pair(captions.cc6c99c5f71, captions.cb6a5e61405, captions.c24b7a504c1);
        break;
      case 466:
        if ([6, 7, 9, 10, 11, 12].includes(n)) return leverScene(l, t, g, n);
        if (n === 13 || n === 15)
          return pair(captions.ca29f87e14e, captions.c918dce60ec, captions.c04d93180bc);
        if (n === 14 || n === 16 || n === 17)
          return pair(captions.c0ccef7ba5c, captions.c4a8d05174e, captions.ceae65ea379);
        if (n === 18 || n === 19 || n === 22)
          return pair(captions.c77358ab1aa, captions.cdce51cffb6, captions.c6604277e64);
        break;
      case 467:
        if ([16, 17, 18, 20].includes(n)) {
          const simultaneous = n === 18;
          const labels = simultaneous
            ? [captions.c9179adaf02, captions.cfbb2bc5aeb]
            : n === 17
              ? [captions.c9d6e7171a6, captions.c98d9aed67f]
              : [captions.c358bed5bb0, captions.cecd475d19e];
          arrow(-489, 57, 493, 57, cream, 6);
          for (let j = 0; j < 2; j++) {
            const x = j ? 272 : -272;
            pill(labels[j], x, -59, 462, j ? mint : gold, 34);
            marker(simultaneous ? 0 : x, 56, j ? mint : gold, 12);
            line(j ? mint : gold, 4, x, -23, simultaneous ? 0 : x, 56);
          }
          if (!simultaneous) animateArrow(-228, 56, 222, 56, f, gold);
          return true;
        }
        break;
      case 473:
        if ([8, 9, 10, 20, 23].includes(n)) {
          const x = {
            8: [captions.ca425179459, captions.c64afe61e08, captions.c2279bd134d],
            10: [captions.c9227a87d17, captions.cf4d607104e, captions.cb9b371f844],
            20: [captions.c4c3c303013, captions.c28f3795ab6, captions.c246185958e],
          }[n] || [captions.c4c3c303013, captions.c3d48332eea, captions.ccd8e22cf74];
          insertWord(
            n === 9 ? t - 4.4 : t,
            x[0],
            captions.c74985f4fc4,
            x[1],
            x[0] + captions.c4ac7054b1e + x[1] + ' ' + x[2],
          );
          return true;
        }
        if ([13, 14, 15, 16, 17, 19].includes(n))
          return pair(captions.cec73fe1d2f, captions.cfbee1fd673, captions.c1a359f473d);
        break;
      case 475:
        if ([4, 5, 6, 7, 8, 19, 23].includes(n)) {
          const rest = n === 6,
            from = n === 8;
          const x = rest ? -236 : mix(from ? -95 : -407, from ? -407 : -95, f);
          line(cream, 5, -468, 80, -43, 80);
          if (!rest) animateArrow(from ? -94 : -409, -68, from ? -409 : -94, -68, f);
          luggage(x, 68, 1.04);
          if (rest) {
            ring(gold, 5, x, -68, 23);
            path(gold, 'M-254 -54l18 32 18 -32Z');
          }
          note(
            rest ? captions.c4eb54aca2b : from ? captions.cc8448aeb88 : captions.c7fa81fd5f2,
            257,
            -59,
            459,
            white,
            38,
          );
          pill(
            rest ? captions.c60268658cf : from ? captions.c5cc04297e4 : captions.c8de5f16ba7,
            257,
            38,
            458,
            gold,
            38,
            87,
          );
          return true;
        }
        if (n === 11 || n === 12)
          return pair(captions.c7e628106b9, captions.c3817be27b7, captions.cb3ab5cd83a);
        if (n === 13) return pair(captions.c1d6c5bd878, captions.c4926985c16, captions.cb3ab5cd83a);
        if (n === 20) return pair(captions.c78198e7ab2, captions.c389f73d20f, captions.c96bcb6a667);
        break;
      case 479:
        if ([2, 4, 7, 8, 10, 25].includes(n)) {
          const times = {
            2: [
              [0, 0],
              [8.5, 1],
              [11.5, 2],
            ],
            7: [[0, 0]],
            8: [
              [0, 1],
              [4.5, 2],
            ],
            10: [[0, 1]],
            25: [
              [0, 0],
              [7, 1],
              [9.4, 2],
            ],
          }[n] || [
            [0, 0],
            [l.dur / 3, 1],
            [(2 * l.dur) / 3, 2],
          ];
          const [start, phase] = times.findLast((v) => t >= v[0]);
          const form = [captions.c0d561bbc5b, captions.c84ed430172, captions.cf0abec8675][phase];
          at(-243, 0, 0.86);
          demonstrate({ ...l, act: 2, text: captions.c9d6c4e16a0 + form, dur: 2.44 }, t - start, g);
          back();
          note(
            [captions.c4a8d05174e, captions.c49f323add8, captions.c630d1a734a][phase],
            256,
            -63,
            438,
            cream,
            38,
          );
          pill(captions.c9d6c4e16a0 + form, 256, 29, 469, gold, 37, 74);
          return true;
        }
        if (n === 24) return pair(captions.c34ca051743, captions.c96bcb6a667, captions.c22e5543a8d);
        break;
      case 483:
        if ([5, 6, 7, 13, 14, 24].includes(n)) {
          const plans = n === 7;
          if (plans) page(389, 2, 133, 177, captions.c8ec31b8793);
          else for (let j = 0; j < 2; j++) crate(387 + 17 * j, 90 - j * 89, 0.97);
          const word = plans ? captions.c8ec31b8793 : captions.cadd26c1742;
          pill(plans ? captions.cf2cf0f7adf : captions.c248a88475b, -308, 22, 417, sky, 34, 76);
          pill(word, 100, 22, 270, gold, 38, 76);
          note(captions.c036ee94e86, 100, -83, 316, gold, 31);
          animateArrow(262, 14, 316, 14, f, mint);
          return true;
        }
        if (n === 17) return pair(captions.c6b3b96d92b, captions.c526df9e9cc, captions.c3f38dff846);
        if (n === 23) {
          insertWord(
            t,
            captions.cfb8e20fc2e,
            captions.c82cefa8283,
            captions.c4756a966a1,
            captions.c9806182378,
          );
          return true;
        }
        break;
      case 484:
        if (n === 16 || n === 17 || n === 21) return recital(n, t);
        if ([5, 6, 7, 9].includes(n))
          return row(
            captions.c929f1ca4b2,
            captions.c587b57798d,
            captions.c467ea3d031,
            captions.c16a69cd099,
            captions.cd917cffb41,
            captions.c22822bf245,
          );
        if (n === 10 || n === 11 || n === 20)
          return row(
            captions.cd941a36dbe,
            captions.c0e5926e2d2,
            captions.ce6cebfa7ea,
            captions.c16a69cd099,
            captions.cd917cffb41,
            captions.c22822bf245,
          );
        if (n === 12)
          return row(
            captions.c2cd353f6bc,
            captions.c2cd353f6bc,
            captions.cfbb2bc5aeb,
            captions.c16a69cd099,
            captions.cd917cffb41,
            captions.c22822bf245,
          );
        if (n === 14)
          return row(
            captions.cbf49dee46b,
            captions.c4eb3413642,
            captions.c4eb3413642,
            captions.c16a69cd099,
            captions.cd917cffb41,
            captions.c22822bf245,
          );
        break;
      case 485:
        if ([2, 6, 7, 15, 16, 28].includes(n)) {
          const late = n < 15,
            p = ease(t, 0.2, late ? 5.5 : 3.6);
          line(cream, 6, -511, 95, 38, 95);
          airplane(-448 + 371 * p, -41 + 110 * p, 0.61, 0.16 * (1 - p));
          for (let j = 0; j < 3; j++)
            cloud(-354 + j * 128 + 24 * sin(g * 0.46 + j), 26 + 13 * j, 1.17, '#fffdfaaf');
          note(late ? captions.cf376ccfd34 : captions.c7409db07a6, 286, -61, 424, cream, 35);
          pill(late ? captions.cbfaef50e7e : captions.ce165daa8ab, 286, 37, 426, late ? gold : mint, 38, 77);
          return true;
        }
        if (n === 30) return pair(captions.cba8329b06b, captions.c8df0459959, captions.c75cf06df4c);
        break;
      case 486:
        if ([12, 13, 24].includes(n)) {
          const same = n === 12 || (n === 24 && t < 5.1);
          for (let d of [-1, 1]) {
            const anton = same || d === 1;
            personIcon(d * 358, 24, 0.91, anton ? teal : red);
            pill(
              anton ? captions.c42972c1b3e : captions.c80a61eee91,
              358 * d,
              77,
              266,
              anton ? mint : coral,
              33,
            );
          }
          note(same ? captions.c92446277af : captions.c343eb6f3af, 0, -83, 438, cream, 35);
          animateArrow(-267, -32, 267, -32, f);
          pill(same ? captions.cf993e4e465 : captions.ce9858a5a7d, 0, 53, 287, gold, 37, 76);
          return true;
        }
        if (n === 5) return pair(captions.c79b528d371, captions.c88e063c647, captions.cc1d1da5a73);
        if (n === 6 || n === 7) return pair(captions.c0ed1893b5a, captions.c6529b138a6, captions.cc1d1da5a73);
        if (n === 8) return pair(captions.c3207379c7d, captions.cdb2c03753a, captions.cc1d1da5a73);
        break;
      case 487:
        return commaScene(n, t);
      case 488: {
        const contractions = {
          5: [captions.c49fa6d753c, captions.ce274855560],
          6: [captions.c49fa6d753c, captions.ce274855560],
          7:
            t < 5.52
              ? [captions.ca7d9159d22, captions.ce316aa7053]
              : t < 8.94
                ? [captions.c9de62522d7, captions.cb140ceeb35]
                : [captions.cf1904a2e5b, captions.c3f9ad02fd8],
          8:
            t < 6.37
              ? [captions.c685aa66704, captions.cd404a51e67]
              : t < 8.95
                ? [captions.c33bf6fbd7c, captions.ca6f659994a]
                : [captions.cbdfad9bd40, captions.c55db805998],
          10: [captions.c9c20ed1b0b, captions.ce670cee781],
          11: [captions.cca7182edb6, captions.c03e165a8c9],
          12: [captions.c7126638bd8, captions.c2ad5759eba],
          13: [captions.c422668b8e7, captions.cffb016323d],
          17: [captions.cc8254229bf, captions.c92edbd5883],
          25: [captions.c49fa6d753c, captions.ce274855560],
        }[n];
        if (contractions) return pair(...contractions, captions.cab22c16f96);
        break;
      }
    }
    return false;
  }

  function ferry(t) {
    if (t >= 10.9) {
      const p = ease(t, 11.2, 14.2);
      page(-383, 0, 158, 196, captions.c801cfe0fa1);
      page(383, 0, 158, 196, captions.c94b382b61b);
      note(captions.cab42fcebd4, 0, -74, 412, gold, 41);
      animateArrow(-234, 5, 234, 5, p);
      pill(p > 0.53 ? captions.c5ab4d7f1fc : captions.c8be7139471, 0, 69, 336, mint, 34);
    } else {
      const p = ease(t, 3.8, 9.6);
      box('#3a7990', -449, 47, 898, 57, 6);
      for (let j = 0; j < 15; j++) {
        const x = -407 + 56 * j + 14 * sin(t + j);
        line(sky, 3, x, 80 + 8 * sin(j + t), x + 22, 80 + 8 * sin(j + t));
      }
      for (let j of [-1, 1]) {
        box(wood, j * 467 - 54, 18, 108, 84, 5);
        box('#c3925d', j * 467 - 68, 15, 136, 12, 4);
      }
      at(-299 + 598 * p, 39 + 3 * sin(4 * t), 1, 0.028 * sin(3 * t));
      for (let j of [-1, 1]) personIcon(39 * j, 0, 0.57, j > 0 ? teal : red);
      path(cream, 'M-112 -5h224l-32 31H-89Z');
      line(red, 8, -85, 19, 86, 19);
      back();
      pill(captions.c2c1f6c321a, 0, -86, 328, gold, 37);
    }
    return true;
  }
  function auctionClock(t, g) {
    at(-116, 4);
    box(brown, -85, -107, 170, 195, 12);
    path(wood, 'M-108 -103L0 -170L108 -103Z');
    at(0, -29, 1, 0.33 * sin(g * 3.7));
    line(cream, 6, 0, 0, 0, 81);
    oval(gold, 0, 83, 21);
    back();
    clockFace(0, -48, 61, g);
    box(wood, -103, 84, 206, 9, 5);
    back();
    const [p, name, role] = through(t, [
      [0, captions.c8429dfbb1b, captions.c17a441c5e8],
      [2.625, captions.c35f407fdd8, captions.c0324ff4112],
      [4.246, captions.cdc1403efc6, captions.c2c9e62e724],
      [7.307, captions.ca82361bc4a, captions.c16a69cd099],
    ]);
    at(144, -34 + 13 * (1 - p));
    box(deep, -150, -107, 300, 177, 9);
    note(role, 0, -67, 282, gold, 32);
    wordsOnBoard(name, 0, 6, 271, 96, 1);
    line(wood, 9, 0, 69, 0, 135 - 13 * (1 - p));
    back();
  }

  // stage
  const plain = (s) => s.replace(/\{[a-z]+:/g, '').replaceAll('}', '');
  const tr = at,
    pop = back;
  let spokenLast;
  function caption(l, t) {
    if (!l || document.documentElement.classList.contains('bare')) return; // in a step the sentence stands beside the picture
    let cue = l.caps.findLast((x) => x[0] <= t) || l.caps[0];
    if (!cue.cache) {
      const [, s, translation, mark] = cue;
      cue.cache = {
        s,
        translation,
        slip: l.slip,
        words: s.split(/\s+/).map((text, j) => ({ text, emphasis: mark[j] === '1' })),
      };
    }
    if (spokenLast !== cue) {
      $('spoken').textContent = [isActor(l) ? rigs[l.who][3] : captions.c6cb7dad532, cue[1], cue[2]]
        .filter(Boolean)
        .join(' · ');
      spokenLast = cue;
    }
    paintSubtitle(cue.cache);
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

  const colors = {
    v: cream,
    t: mint,
    a: '#93cff6',
    d: '#f8cb70',
    e: gold,
    n: sky,
    g: violet,
    de: gold,
    strike: coral,
    correct: mint,
    retry: coral,
  };
  function parseBoard(s) {
    const stack = [],
      parts = [];
    for (let w of s.match(/\{[a-z]+:|\}|[^{}\s]+|\s+/g) || []) {
      if (w[0] === '{') stack.push(w.slice(1, -1));
      else if (w === '}') stack.pop();
      else parts.push({ w, color: colors[stack.at(-1)] });
    }
    return parts;
  }
  const set = new Map(); // how each row of a board is broken into lines
  function wordsOnBoard(s, x, y, w, h, k) {
    const parts = parseBoard(s.replace(/~~([^~]+)~~/g, captions.ce2c06020d6));
    const size = 39;
    c.font = '600 ' + size + captions.cb58f0f953d;
    let ww = parts.map((p) => c.measureText(p.w).width);
    const key = s + w + '×' + h;
    if (!set.has(key)) set.set(key, boardRows(parts.map((p) => p.w), ww, w, h));
    const { rows, scale } = set.get(key);
    at(x, y, scale);
    c.font = captions.ce4350c8bb6;
    c.textAlign = 'left';
    c.textBaseline = 'middle';
    for (let [j, [lo, hi, len]] of rows.entries()) {
      let xx = -len / 2,
        yy = (j - (rows.length - 1) * 0.5) * 55;
      for (let i = lo; i < hi; i++) {
        const part = parts[i],
          col = part.color;
        if (col && part.w.trim()) {
          let progress = ease(k, 0.04, 0.83);
          box(col, xx - 3, yy - 23, (ww[i] + 6) * progress, 47, 6);
        }
        c.fillStyle = part.w === '✗' ? '#ff977e' : col && k > 0.43 ? ink : chalk;
        c.fillText(part.w, xx, yy + 2);
        if (col === coral && s.includes('~~') && part.w.trim()) line(red, 5, xx, yy, xx + ww[i], yy);
        xx += ww[i];
      }
    }
    back();
  }
  // In a still picture the board shows the whole sentence it stands for, not just the words of that moment.
  let whole = '';
  function heading(s) {
    return s
      .replace(/^Step (one|two|three|four|five): /, '')
      .replace(/^Opening: /, '')
      .replace(/^Eselsbrücke/, captions.c392e6c476a)
      .replace(/^Keep practising/, captions.c01381a0e78);
  }
  function formerCommaRule(l, t) {
    return (
      film.id === 487 &&
      !film.revised &&
      (['e19', 'e20', 'e30'].includes(l.id) || (l.id === 'e31' && t >= 16.4 && t < 27))
    );
  }
  function teach(l, t, g) {
    room(g);
    if (hall) {
      box('#0a162666', 29, 27, 1230, 583, 12);
      box('#e8ebe9', 33, 22, 1214, 574, 6);
      box(grad(30, 590, '#1f4565', '#17324d', '#122a41'), 41, 30, 1198, 558, 3);
      box('#57b7cf', 41, 30, 1198, 8, 2);
    } else {
      box('#27151266', 29, 31, 1230, 579, 23);
      box('#6b3625', 24, 20, 1232, 576, 20);
      box(grad(22, 590, '#e9b578', wood, '#bf7940'), 29, 25, 1222, 566, 18);
      box('#372c23', 43, 39, 1194, 540, 10);
      box(grad(44, 575, '#284d42', deep, '#152d2d'), 49, 45, 1182, 528, 7);
      for (let x of [36, 1244]) for (let y of [32, 584]) screw(x, y, 5);
    }
    const erratum = formerCommaRule(l, t);
    label(
      erratum ? captions.cc32b8342a7 : heading(film.sections[l.act]),
      640,
      88,
      erratum ? 40 : 45,
      erratum ? gold : chalk,
      680,
      1050,
      'Fraunces',
    );
    line('#f3ce9277', 2, 92, 130, 1188, 130);
    const visible = l.rows.filter((r) => r[0] <= t);
    let [stamp, current] = visible.at(-1) || [0, ''];
    if (whole && current.replace(/\{\w+:|[{}]/g, '').length < 8) [stamp, current] = [0, whole];
    at(640, 258);
    const art = drawConcept(l, t, g);
    back();
    const motion = ease(t, stamp, stamp + 0.43);

    if (art) {
      line('#f8dfaa62', 2, 106, 389, 1174, 389);
      if (current) {
        at(0, 7 * (1 - motion));
        wordsOnBoard(current, 640, 467, 1064, 137, motion);
        back();
      }
    } else {
      const prior = visible.at(-2)?.[1];
      if (prior) {
        wordsOnBoard(prior, 640, 221, 1044, 151, 1);
        line('#f5dca358', 2, 98, 317, 1182, 317);
        oval(hall ? '#1b3b57' : deep, 640, 317, 33);
        arrow(640, 300, 640, 334, gold, 4);
      }
      if (current) {
        at(0, 17 * (1 - motion));
        wordsOnBoard(current, 640, prior ? 437 : 329, 1044, prior ? 182 : 341, motion);
        back();
      }
    }
    if (l.rows.length > 1)
      for (let [j] of l.rows.entries())
        oval(j === visible.length - 1 ? gold : '#ffffff48', 640 + 20 * (j - (l.rows.length - 1) / 2), 550, 5);
    if (hall) {
      label(place, 76, 563, 19, '#9fb9c6', 600, 300, 'Inter', 'left');
      label(String(l.act + 1), 1204, 563, 19, '#9fb9c6', 600, 60, 'Inter', 'right');
      return;
    }
    box('#ebd595', 1011, 556, 96, 15, 5);
    box(chalk, 903, 556, 72, 15, 5);
    shelf(864, 567, 284);
  }
  function children(l, t, g, settled) {
    let stringEnd;
    const a = l?.id === captions.ca55defad17 ? 1 : settled || l?.id === 'o08' ? ease(t, 0.46, 1.29) : 0;
    for (let j of [-1, 1]) {
      let key = j < 0 ? 'liv' : 'max',
        x = 640 + j * (114 + (1 - a) * 71 * sin(2.9 * g)),
        y = 573 + 8 * sin(pi * a);
      oval('#00000038', 640 + j * 114, y, 76, 11);
      chair(640 + j * 114, y, 1.06);
      if (a <= 0.5 && j > 0) {
        actor('max', x, y, 201, {
          left: true,
          walk: true,
          speed: 1.42,
          talk: l?.who === 'max' && l.mouth[Math.floor(t * 20)] === '1',
          r: [x - 71, y - 155 + 10 * sin(g * 5), -16],
        });
        const hand = stage.handAt('max', 'r');
        if (hand) stringEnd = [x + hand.x * 201, y - hand.y * 201];
      } else if (a <= 0.5) perform(key, x, y, 201, g, j > 0, '', l, t, a < 0.47);
      else
        actor(key, x, y, 201, {
          left: j > 0,
          sit: true,
          talk: l?.who === key && l.mouth[Math.floor(t * 20)] === '1',
        });
    }
    const released = l?.id === captions.ca55defad17 ? 1 : settled || l?.id === 'o08' ? ease(t, 0.68, 2.7) : 0;
    const x = 677 + 36 * sin(g * 1.5) + 100 * released,
      y = 234 - 476 * released + 9 * sin(g);
    if (stringEnd) line(white, 2, x, y + 39, ...stringEnd);
    else line(white, 2, x, y + 39, x - 25, y + 157);
    oval(red, x, y, 42, 52);
    oval('#ffffff8a', x - 17, y - 22, 8, 15, 0.42);
  }

  const focusForms = {
    418: /^(es|wird|wurde|sich|ge.+t|ge.+en)$/,
    419: /^(werden|wird|wurde|wurden|gratuliert|abgeholt)$/,
    426: /^(zufolge|laut|gemäß|entsprechend|nach|hinsichtlich|bezüglich|ist|bekommt)$/,
    427: /^(um|willen|der|des|ihrer|seiner|einer|meiner|deiner|\w+willen)$/,
    428: /^(anhand|mittels|mithilfe|zuliebe|zugunsten|ungeachtet|entgegen|zwecks|anstelle|anstatt|seitens)$/,
    429: /^(in|an|über|auf|unter|vor|darauf|daran|darüber)$/,
    430: /^(nach|zu|zum|zur|von|vom|bei|mit|aus|um|seit)$/,
    431: /^(einen|den|mich|dich|ihn|lena|vokabeln|euch|helden|anton|zauberer)$/,
    432: /^(des|der|eines|diebstahls|tat|betrugs|verdächtigt|beschuldigt)$/,
    437: /^(hat|hätte|hätten|habe|haben|werden|müssen|sollen|lassen|sehen|hören|dürfen|können)$/,
    440: /^(werde|wird|geimpft|ist|war|haben|sein|worden|hatte|hätte|gemacht)$/,
    441: /^(will|soll|muss|darf|kann|nicht)$/,
    443: /^(muss|müsste|kann|dürfte|könnte|worden|haben|sein)$/,
    445: /^(be|ent|zer|er|ver|miss).+/,
    446: /^(an|um|über|durch|wider|wieder|zu).+/,
    449: /^(\S+wegen|deren|dessen|derer|meiner|deiner|seiner|ihrer)$/,
    453: /^(man|einem|einen|jemand|jeder|jede|niemand|alle|er|sie|ihr.*|sein.*)$/,
    456: /^(alle|jeder|mehrere|einige|viele|dies.*|solche|wenige|sämtliche|manche|etliche.*)$/,
    457: /^(älter|nächst|best|höchst|meist).+/,
    461: /^(möge|solle|soll|sollen|dürfe|müsse|will|wolle|sein|haben)$/,
    463: /^(zumal|wobei|obwohl|selbst|wenn|ungeachtet|obgleich|obschon)$/,
    464: /^(weswegen|weshalb|deshalb|sodass|so|zu|als|dass|jemand)$/,
    465: /^(ist|sollte|wäre|während|wohingegen|sofern|wenn|vorausgesetzt|gesetzt|leuchtet|landen)$/,
    466: /^(wodurch|indem|dadurch|rollt|losrollt|dass)$/,
    467: /^(ist|haben|hat|gegangen|geblieben|hören|sehen|lassen|können|zu|sein|worden)$/,
    468: /^(ihr|ihm|sie|sich|dass|daran|darauf|davor|zu|\S+zu\S+)$/,
    471: /^(deren|derer|dessen)$/,
    472: /^(wer|wem|wen|wessen|der|den|dem|dessen|was|das)$/,
    473: /^(ein|eine|einen|je|desto|umso|nicht|nur|sondern|auch)$/,
    475: /^irgend.*/,
    479: /^(gerät|in|bringt|kommt|steht|auf|ist|nimmt|übt|zur|verfügung|geschlossen)$/,
    483: /^(sich|den|die|das|deren|dessen|\S+end\S*|\S+te[nr]?|\S+zu\S+)$/,
    484: /^(als|wenn|seitdem|seit|vor|bevor|nach|nachdem|während|davor|danach|bis)$/,
    485: /^(wegen|weil|denn|obwohl|trotz|trotzdem|deshalb|deswegen|nämlich|wohingegen|während)$/,
    486: /^(wenn|falls|sofern|sonst|um|zu|damit|ohne|anstatt|indem|dadurch|dass)$/,
    488: /^(hast|du|ich|habe|mache|von|der|woher|darauf|davon|weil|bin)$/,
  };
  function recast(answer, sentence, emphasis, ok) {
    if (film.id === 487 && answer.includes(',')) return answer.replace(/,/g, emphasis(','));
    const key = (v) => v.toLocaleLowerCase('de').replace(/[^a-zäöüß]/g, '');
    const a = answer.split(/\s+/);
    const source = new Set(sentence.split(/\s+/).map(key));
    const changed = a.map((v) => !source.has(key(v)));
    const forms = a.map((v) => !!focusForms[film.id]?.test(key(v)));
    const sparse = changed.filter(Boolean).length <= Math.ceil(a.length * 0.55);
    const focus = ok && forms.some(Boolean) && (!sparse || !changed.some(Boolean)) ? forms : changed;
    if (focus.every(Boolean) || !focus.some(Boolean)) return answer;
    return a.map((v, i) => (focus[i] ? emphasis(v) : v)).join(' ');
  }

  function responseBoard(round, state, choice, t) {
    const clean = (v) =>
      v
        .replace(/[{}]/g, '')
        .replace(/\[Bild:[^\]]*\]\s*/g, '')
        .trim();
    const prompt = clean(round.prompt);
    const quotes = [...prompt.matchAll(/„([^“]+)“/g)].map((m) => m[1]);
    const target = prompt.split('→').at(-1).trim();
    const sentence =
      quotes.find((x) => x.includes('___')) || (target.includes('___') ? target : quotes.at(-1)) || prompt;
    const ask = state === 'ask',
      ok = state === 'good';
    let answer = clean(choice || '');
    const color = ok ? 'correct' : 'retry';
    const emphasis = (x) => '{' + color + ':' + x + '}';
    let copy = sentence,
      sub = '';
    if (ask && round.kind === 'order' && placed.length) {
      copy = placed
        .map((j) => round.options[j])
        .join(' ')
        .replace(/\s+,/g, ',');
    } else if (!ask) {
      const comma = answer === captions.c5e9b28a4a8 || answer === captions.c8e1360ce7f;
      const slots = (sentence.match(/___/g) || []).length;
      const parts = answer.split(/\s*(?:…|\.\.\.)\s*/);
      if (slots === 2 && parts.length === 1 && answer.split(/\s+/).length === 2)
        parts.splice(0, 1, ...answer.split(/\s+/));
      if (slots && parts.length === slots && !answer.includes('___')) {
        let i = 0;
        copy = comma
          ? sentence.replace(/\s*___/, answer === captions.c5e9b28a4a8 ? emphasis(',') : '')
          : sentence.replace(/___/g, () => emphasis(parts[i++]));
        if (comma) sub = emphasis(answer);
      } else if (answer.length < 35 && sentence.length < 99 && round.kind === 'choice' && quotes.length < 2) {
        sub = emphasis(answer);
      } else {
        copy = recast(answer, sentence, emphasis, ok);
      }
    }

    if (copy.length > 244) copy = (ask ? sentence : answer).slice(0, 188) + '…';
    if (!hall) {
      box(brown, -308, -177, 616, 278, 15);
      box(deep, -299, -168, 598, 260, 10);
    }
    wordsOnBoard(copy, 0, sub ? -77 : -39, 550, sub ? 154 : 225, ask ? 1 : ease(t, 0, 0.55));
    if (sub) {
      line('#e7ddd977', 2, -258, 10, 258, 10);
      wordsOnBoard(sub, 0, 52, 516, 65, ease(t, 0, 0.68));
    }
  }
  // what somebody is saying, with its important words marked
  function spoken(l, t) {
    const current = l.caps.findLast((a) => a[0] <= t) || l.caps[0];
    const a = l.caps.indexOf(current);
    const from = l.caps.slice(0, a).reduce((s, v) => s + v[1].split(/\s+/).length, 0);
    const mark = (cue, all) =>
      cue[1].split(/\s+/).map((word, j) => (cue[3][j] === '1' && (all || t >= (l.words[from + j] || 0)) ? captions.ce6dca403bf + word + '}' : word));
    const terms = whole ? l.caps.flatMap((cue) => mark(cue, true)) : mark(current);
    return (l.slip ? '✗ ' : '') + terms.join(' ');
  }
  function storyScene(l, t, g, state = '', choice = '', round = null, voiceTime = t, focus = false) {
    room(g);
    if (film.id === 446 && !state && l.act === 0) return drivingLesson(l, t, g);
    const quest = !!state;
    placard(
      quest
        ? state === 'good'
          ? captions.cad8bad8fb7
          : state === 'bad'
            ? captions.c130ba1e256
            : device
        : place,
      g,
      74,
      quest ? 557 : 484,
    );
    const castNow = leads.slice(),
      third = isActor(l) && !leads.includes(l.who);
    const kids =
      film.id === 418 &&
      (round?.id === 'p08' ||
        [captions.c398db372d5, captions.cb3da826cb3, 'o08', captions.ca55defad17].includes(l?.id));
    if (third && !kids) castNow[1] = l.who;
    const intro = l?.id === 'e01' && !quest;
    const time = quest ? g : t;
    const outside = ['alps', 'camp', 'field', 'gate', 'sky', 'lake', 'shed', 'port', 'cinema'].includes(
      setName,
    );
    const held = gear.slice();
    if (hall) {
      held[0] = 'remote';
      meeting(l, t, g, state, choice, round);
    }
    if (third && !kids)
      held[1] = {
        anton: 'hammer',
        lena: 'book',
        berger: 'report',
        huber: 'cup',
        adler: 'paper',
        opa: 'flask',
        max: '',
        liv: '',
      }[l.who];
    for (let i of [0, 1]) {
      const key = castNow[i],
        f = rigs[key],
        z = key === 'max' || key === 'liv' ? 232 : Math.min(251, 467 / f[1]);
      if (focus && key !== l.who) continue;
      let x = i ? 1056 : 218,
        y = 599;
      const entry = intro ? 1 - ease(time, 0.06, 1.92) : 0;
      if (i === 0) x -= entry * 162;
      const slip = l?.slip && l.who === key;
      const startled = film.id === 427 && round?.kind === 'act' && state === 'good' && key === 'lena';
      const jump = startled ? flight(ease(time, 0.21, 1.13), 58) : 0;
      oval('#22162647', x, y + 2, 99, 16);
      oval('#130d2033', x, y + 2, 64, 9);
      perform(key, x, y - jump, z, g, !!i, held[i], l, voiceTime, !i && entry > 0.004 && entry < 0.995);
    }
    if (kids) {
      children(l, t, g, state === 'good');
      return;
    }
    if (!quest && l?.rows?.length) {
      const rows = l.rows.filter((r) => r[0] <= t).slice(-2);
      const h = rows.length === 2 ? 288 : 213;
      for (let x of [466, 814]) {
        line(brown, 13, x, 400, x, 581);
        oval('#28181440', x, 586, 44, 9);
      }
      box(brown, 335, 338 - h / 2, 610, h, 12);
      box(wood, 339, 342 - h / 2, 602, h - 8, 10);
      box(deep, 348, 351 - h / 2, 584, h - 26, 6);
      for (let [i, [a, s]] of rows.entries()) {
        let f = a === 0 ? 1 : ease(t, a, a + 0.26);
        wordsOnBoard(s, 640, 338 + (i - (rows.length - 1) / 2) * 126, 553, rows.length > 1 ? 108 : 170, f);
      }
      return;
    }
    if (hall) {
      if (!focus || isActor(l)) hall.audience(g);
      return;
    }
    if (film.id === 432 && l?.act === 0) {
      const hand = stage.handAt('huber', 'r');
      if (hand) {
        const x = 218 + hand.x * 251,
          y = 599 - hand.y * 251 + 35;
        path(brown, captions.c08f271887c + x + ' ' + y + captions.c26d0f83a0c, 4);
      }
    }

    const grounded = [419, 432, 441, 446, 465, 475, 485].includes(film.id) || outside;
    const bottom = grounded ? 559 : 491;
    if (!grounded) {
      for (let x of [445, 812]) {
        oval('#28181438', x + 9, 591, 43, 8);
        box(brown, x, 488, 20, 103, 4);
        box(wood, x, 487, 8, 102);
      }
      box('#673a26', 437, 501, 392, 33, 5);
      shelf(386, 490, 503);
    }
    if (grounded) oval('#2c201434', 640, 555, 248, 23);
    at(640, bottom - 91, 0.87);
    if (quest && state !== 'end' && round?.kind !== 'act') {
      responseBoard(round, state, choice, t);
    } else if (state === 'end') {
      badge(score + ' / 10', 0, 6, 338, 133, cream, teal, 77);
    } else if (!quest && film.id === 483 && l?.id === 'b03') {
      auctionClock(t, g);
    } else if (!quest && l?.act > 0 && isActor(l)) {
      box(brown, -291, -121, 582, 217, 10);
      box(deep, -283, -113, 566, 201, 8);
      wordsOnBoard(spoken(l, t), 0, -8, 527, 165, 1);
    } else demonstrate(l, t, g, state, choice, round);
    back();
    if (quest && choice && round?.kind === 'act') {
      const copy = choice.length > 74 ? choice.slice(0, 71) + '…' : choice;
      badge(
        copy,
        640,
        158,
        Math.max(156, Math.min(675, copy.length * 16 + 84)),
        54,
        state === 'good' ? mint : '#ffd2b7',
        ink,
        28,
      );
    }
  }
  function filmScene(l, t, g) {
    if (!Number.isFinite(g)) g = t;
    stage.S.t = g;
    if (l.who === 'narrator' && (l.rows?.length || noCardDemo(l))) {
      teach(l, t, g);
    } else {
      const childrenInShot =
        film.id === 418 &&
        [captions.c398db372d5, captions.cb3da826cb3, 'o08', captions.ca55defad17].includes(l.id);
      const cabin = film.id === 446 && l.act === 0;
      if (!cabin && !childrenInShot && l.act > 0 && l.dur > 2.6) {
        let slide = ease(t, 0, l.dur * 0.91);
        let model = l.who === 'narrator';
        let zoom = (model ? 1.56 : 1.31) + slide * 0.074;
        let offset = model ? 640 - 640 / zoom : l.who === leads[0] ? 36 : 1244 - 1280 / zoom;
        c.save();
        if (hall && model) {
          zoom = 1.72 + slide * 0.03;
          offset = 640 - 640 / zoom;
        }
        c.scale(zoom, zoom);
        c.translate(-offset, model ? (hall ? -114 : -177) : hall ? -106 : -130);
        storyScene(l, t, g, '', '', null, t, true);
        back();
      } else storyScene(l, t, g);
    }
  }

  function noCardDemo(l) {
    return {
      419: ['e05', 'e06', 'e17', 'e23', 'e25', 'e27', 'e29'],
      468: ['e17'],
      431: ['e05', 'e10'],
      487: ['e06'],
      465: ['e10', 'e13', 'e25'],
      457: ['e14', 'e25'],
      463: ['e05'],
      418: ['e26'],
    }[film.id]?.includes(l.id);
  }

  // control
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
  let seq, beginning, duration, viewed, cover;
  // the whole film, or only one of its sections (the guided lesson changes the section in place)
  function choose(part) {
    film.part = part;
    seq = Object.values(L).filter((l) => l.start !== undefined && (part == null || l.act === part));
    beginning = seq[0].start;
    duration = part == null ? film.duration : seq.at(-1).end;
    viewed = viewingTime(seq, seq);
    // the picture before a section starts: its first finished board instead of an empty one
    const full = part != null && seq[0].rows.length ? seq.find((l) => l.rows.length) : null;
    cover = full ? [full, Math.min(full.dur - 0.05, full.rows.at(-1)[0] + 1.1)] : [seq[0], 2.35];
  }
  choose(film.part);
  // the recording leads and the picture follows it (voice.js)
  const sound = createVoice({
      refused: (e) => {
        if (e.name === 'NotAllowedError') $('notice').textContent = 'Tap Play to enable sound.';
      },
    }),
    voice = sound.element,
    stop = sound.stop;
  // the learner's speed, and the ideas the film stops after (tempo.js)
  const tempo = createTempo({
    apply: (rate) => {
      voice.defaultPlaybackRate = voice.playbackRate = rate;
    },
    tell: (k, state) => window.frameElement?.dkClip?.idea?.(k, state),
  });
  let rested = ''; // the line of the whole film that has had its breath
  let pos = beginning,
    run = false,
    poster = true,
    until = null, // the end of a single sentence
    mode = 'film',
    last = performance.now();
  const find = (t) => seq.find((l) => l.end > t) || seq.at(-1);
  const startOf = (s) => seq.find((l) => l.act === s).start;
  function playButton() {
    $('play').innerHTML = svg(run ? 'pause' : 'play');
    $('play').ariaLabel = run ? 'Pause' : 'Play';
    $('splash').hidden = run || (!poster && pos < duration);
    $('splash').innerHTML = svg('play') + (poster ? (film.part == null ? 'Play film' : 'Play clip') : 'Replay');
  }
  function drawAt(time) {
    let l = find(time),
      t = time - l.start;
    if (poster) filmScene(cover[0], cover[1], cover[0].start + cover[1]);
    else {
      filmScene(l, t, time);
      if (time < duration) caption(l, t);
      if (run) sound.say(l, t);
      else if (sound.current) stop();
    }
    $('time').textContent = fmt(viewed(time)) + ' / ' + fmt(viewed(duration));
    $('scrub').value = time;
    $('section').value = l.act;
    $('next').disabled = l.act === film.sections.length - 1;
    $('prev').disabled = time < 0.4;
    $('board').hidden = poster || !l.rows.length;
    if (!poster && l.rows.length) {
      const rows = l.rows.filter(([a]) => a <= t);
      if ($('board').dataset.key !== l.id + '-' + rows.length) {
        $('board').dataset.key = l.id + '-' + rows.length;
        $('transcript').replaceChildren(
          ...rows.map(([, v]) => {
            const el = document.createElement('p');
            const [before, removed, after] = plain(v).split('~~');
            el.textContent = before;
            if (removed) {
              const del = document.createElement('del');
              del.textContent = removed;
              el.append(del, after || '');
            }
            return el;
          }),
        );
        if (film.id === 487 && !film.revised && ['e19', 'e20', 'e30', 'e31'].includes(l.id)) {
          const update = document.createElement('p');
          update.textContent = captions.c4ec92855a5;
          $('transcript').prepend(update);
        }
      }
    }
  }
  function seek(t, playing = run) {
    stop();
    whole = '';
    release(false);
    poster = false;
    tempo.setSlow(false);
    tempo.jump();
    rested = '';
    pos = Math.max(beginning, Math.min(duration, t));
    run = playing;
    last = performance.now();
    if (run) $('board').open = false;
    playButton();
    drawAt(pos);
  }
  function toggle() {
    if (mode === 'film') seek(pos === duration ? 0 : pos, !run);
  }
  const games = film.games;
  let n = 0,
    tries = 0,
    state = 'ask',
    results = [],
    score = 0,
    chosen = '',
    placed = [],
    timeGame = 0,
    since = 0,
    heard = null;
  function drawGame() {
    let t = timeGame - since,
      rt = t,
      l = null;
    if (state === 'bad')
      for (const id of games[n].react) {
        if (rt < L[id].dur + 0.27) {
          l = L[id];
          break;
        }
        rt -= L[id].dur + 0.27;
      }
    heard = l && { l, t: rt };
    stage.S.t = timeGame;
    storyScene(l, t, timeGame, state, chosen, games[n], rt);
    if (l) {
      sound.say(l, rt);
      caption(l, rt);
    } else {
      if (sound.current) stop();
      if (spokenLast) {
        spokenLast = null;
        $('spoken').textContent = '';
      }
    }
  }
  function normalized(s) {
    return s
      .normalize('NFC')
      .trim()
      .replace(/[„“”"«»]/g, '')
      .replaceAll('...', '…')
      .replace(/^…\s*,?\s*/, '')
      .replace(/[.!?]+$/, '')
      .replace(/\s*([,;:])\s*/g, '$1 ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function grade(q, value) {
    if (q.kind === 'choice' || q.kind === 'act') return q.answers.includes(value) ? 'ok' : 'bad';
    const raw = normalized(value),
      match = q.answers.map(normalized);
    if (match.includes(raw)) return 'ok';
    if (q.kind === 'type' && match.some((x) => x.toLocaleLowerCase('de') === raw.toLocaleLowerCase('de')))
      return 'case';
    return 'bad';
  }
  function btn(s, fn) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = s;
    b.onclick = fn;
    return b;
  }
  function mixBank(opts) {
    const a = opts.map((s, i) => i);
    let seed = film.id * 83 + n * 331 + tries;
    for (let j = a.length - 1; j > 0; j--) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      let i = seed % (j + 1);
      [a[j], a[i]] = [a[i], a[j]];
    }
    if (a.length > 1 && a.every((v, j) => v === j)) a.reverse();
    return a;
  }
  function dots() {
    $('round').textContent = n < 10 ? 'Round ' + (n + 1) + ' of 10' : 'Complete';
    $('marks').replaceChildren(
      ...games.map((q, j) => {
        let el = document.createElement('i');
        el.className = results[j] || (n === j ? 'now' : '');
        return el;
      }),
    );
  }
  let dragTile = null;
  function tiles() {
    dragTile = null;
    const q = games[n];
    const row = $('row'),
      bank = $('bank');
    function moveTo(index, to) {
      if (state !== 'ask' || q !== games[n]) return;
      const at = placed.indexOf(index);
      if (at !== -1) placed.splice(at, 1);
      if (to !== null) placed.splice(to, 0, index);
      tiles();
    }
    const tile = (index, slot) => {
      const b = btn(q.options[index], () => moveTo(index, slot === null ? placed.length : null));
      b.draggable = true;
      b.ondragstart = (e) => {
        if (state !== 'ask') {
          e.preventDefault();
          return;
        }
        dragTile = index;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', q.options[index]);
      };
      b.ondragend = () => {
        dragTile = null;
      };
      b.onkeydown = (e) => {
        if (slot === null || state !== 'ask' || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
        e.preventDefault();
        const to = Math.min(placed.length - 1, Math.max(0, slot + (e.key === 'ArrowLeft' ? -1 : 1)));
        moveTo(index, to);
        row.children[to].focus();
      };
      return b;
    };
    row.replaceChildren(...placed.map(tile));
    bank.replaceChildren(
      ...mixBank(q.options)
        .filter((i) => !placed.includes(i))
        .map((i) => tile(i, null)),
    );
    for (const area of [row, bank]) {
      area.ondragover = (e) => {
        if (dragTile !== null && state === 'ask') {
          e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
        }
      };
      area.ondrop = (e) => {
        if (dragTile === null || state !== 'ask') return;
        e.preventDefault();
        let to = null;
        if (area === row) {
          const other = e.target.closest('button');
          to = placed.length;
          if (other) {
            const bounds = other.getBoundingClientRect();
            to =
              Array.from(row.children).indexOf(other) + (e.clientX > bounds.left + bounds.width / 2 ? 1 : 0);
            if (placed.indexOf(dragTile) >= 0 && placed.indexOf(dragTile) < to) to--;
          }
        }
        moveTo(dragTile, to);
      };
    }
  }
  function round() {
    stop();
    placed = [];
    chosen = '';
    state = 'ask';
    since = timeGame;
    dots();
    const q = games[n],
      type = q.kind === 'type',
      order = q.kind === 'order';
    $('again').hidden = $('go').hidden = true;
    $('message').replaceChildren();
    $('choices').replaceChildren();
    $('entry').hidden = !(type || order);
    $('typing').hidden = !type;
    $('row').hidden = $('bank').hidden = !order;
    $('check').disabled = $('value').disabled = false;
    $('value').value = '';
    $('question').textContent = q.prompt.replace(/\[Bild:[^\]]*\]\s*/g, '');
    if (order) tiles();
    else if (!type)
      for (let [i, j] of mixBank(q.options).entries()) {
        const answer = q.options[j],
          b = btn(answer, () => submit(answer)),
          letter = document.createElement('b');
        letter.textContent = String.fromCharCode(65 + i);
        b.prepend(letter);
        b.dataset.answer = answer;
        b.lang = 'de';
        if (q.prompt.includes('[Bild:')) {
          const gloss = captions.gloss[answer];
          if (gloss) b.append(' · ' + gloss);
        }
        $('choices').append(b);
      }
    drawGame();
  }
  function message(s, tag = 'p', parent = $('message')) {
    let e = document.createElement(tag);
    e.textContent = s;
    parent.append(e);
    return e;
  }
  function submit(answer) {
    if (state !== 'ask') return;
    let q = games[n],
      result = grade(q, answer);
    $('message').replaceChildren();
    if (!answer.trim()) {
      message(q.kind === 'order' ? 'Choose tiles first.' : 'Write your answer first.');
      return;
    }
    if (result === 'case') {
      message('Check the capital letters. Your words are correct.', 'strong');
      return;
    }
    stop();
    since = timeGame;
    tries++;
    chosen = answer;
    const ok = result === 'ok';
    state = ok ? 'good' : 'bad';
    $('check').disabled = $('value').disabled = true;
    for (let b of document.querySelectorAll('#bank button,#row button,#choices button')) {
      b.disabled = true;
      if (b.dataset.answer === answer) b.className = ok ? 'ok' : 'bad';
      if (tries >= 3 && q.answers.includes(b.dataset.answer)) b.className = 'ok';
    }
    if (ok) {
      if (tries === 1) score++;
      message('Correct!', 'b');
      if (q.answers.length > 1 && q.kind === 'type') {
        const alt = message('', 'details');
        message('Other accepted answers', 'summary', alt);
        for (let a of q.answers) if (normalized(a) !== normalized(answer)) message(a, 'p', alt);
      }
    } else {
      message('Not quite.', 'strong');
      if (q.hint) message(q.hint);
      if (q.react.length) {
        const why = message('', 'details');
        message('Read the explanation', 'summary', why);
        for (let i of q.react) message(plain(L[i].text) + (L[i].gloss ? '  ' + L[i].gloss : ''), 'p', why);
      }
      if (tries >= 3) message('Model answer · ' + q.answers[0]);
    }
    if (ok || tries === 3) {
      results[n] = ok ? 'ok' : 'help';
      dots();
      $('go').textContent = n === 9 ? 'Finish' : 'Next →';
      $('go').hidden = false;
    } else $('again').hidden = false;
    drawGame();
  }
  function playAlong() {
    run = false;
    poster = false;
    stop();
    mode = 'game';
    n = 0;
    score = tries = timeGame = 0;
    results = [];
    document.body.classList.add('game');
    $('transport').hidden = $('hit').hidden = true;
    $('quiz').hidden = false;
    round();
    window.scrollTo(0, 0);
  }
  function next() {
    if (state === 'end') return playAlong();
    if (state === 'ask' || (state === 'bad' && tries < 3)) return;
    if (++n < 10) {
      tries = 0;
      round();
      return;
    }
    stop();
    state = 'end';
    chosen = '';
    since = timeGame;
    dots();
    $('choices').replaceChildren();
    $('entry').hidden = true;
    $('question').textContent = 'All ten rounds complete';
    $('message').replaceChildren();
    message(score + ' of 10 correct on the first try.', 'b');
    $('go').textContent = 'Play again';
    try {
      localStorage.setItem('dk-c1-' + film.id, JSON.stringify({ score }));
    } catch {}
    drawGame();
  }
  function showFilm() {
    stop();
    mode = 'film';
    $('transport').hidden = $('hit').hidden = false;
    $('quiz').hidden = true;
    document.body.classList.remove('game');
    seek(pos >= duration ? 0 : pos, false);
  }
  function audioIcon() {
    for (let id of ['sound', 'qsound']) {
      $(id).innerHTML = svg(voice.muted ? 'muted' : 'sound');
      $(id).ariaLabel = voice.muted ? 'Unmute' : 'Mute';
    }
  }
  function wire() {
    document.title = story + ' · Deutschklinik C1';
    $('chapter').textContent = 'C1 · Grammatik · ' + film.no;
    $('title').textContent = film.title;
    for (let id of ['prev', 'next', 'wide']) $(id).innerHTML = svg(id);
    $('scrub').min = beginning;
    $('scrub').max = duration;
    for (let [i, section] of film.sections.entries())
      $('section').add(new Option(i + 1 + ' · ' + heading(section), String(i)));
    $('section').onchange = () => seek(startOf(+$('section').value), true);
    $('prev').onclick = () => {
      const k = find(pos).act;
      seek(startOf(Math.max(0, k - (pos - startOf(k) < 2 ? 1 : 0))), true);
    };
    $('next').onclick = () => seek(startOf(Math.min(film.sections.length - 1, find(pos).act + 1)), true);
    $('scrub').oninput = () => {
      seek(+$('scrub').value);
      if (film.part != null) tempo.follow(pos);
    };
    $('hit').onclick = $('play').onclick = toggle;
    speedButton(tempo, $('wide'));
    full = fullScreen($('wide'));
    $('sound').onclick = $('qsound').onclick = () => {
      voice.muted = !voice.muted;
      audioIcon();
    };
    audioIcon();
    $('cc').onclick = $('qcc').onclick = () => {
      showCC = !showCC;
      for (let b of ['cc', 'qcc']) $(b).setAttribute('aria-pressed', String(showCC));
      if (mode === 'game') drawGame();
      else drawAt(pos);
    };
    $('board').ontoggle = () => {
      if ($('board').open && run) toggle();
    };
    $('practice').onclick = playAlong;
    $('watch').onclick = showFilm;
    $('again').onclick = () => {
      const v = $('value').value;
      round();
      $('value').value = v;
      if (v) $('value').focus();
    };
    $('go').onclick = next;
    for (let a of captions.cddf6d68a0d)
      $('letters').append(
        btn(a, () => {
          const v = $('value');
          if (v.disabled) return;
          v.setRangeText(a, v.selectionStart, v.selectionEnd, 'end');
          v.focus();
        }),
      );
    $('entry').onsubmit = (e) => {
      e.preventDefault();
      submit(
        games[n].kind === 'order'
          ? placed
              .map((j) => games[n].options[j])
              .join(' ')
              .replace(/\s+,/g, ',')
          : $('value').value,
      );
    };
    $('value').onkeydown = (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        $('entry').requestSubmit();
      }
    };
    document.addEventListener('keydown', (e) => {
      if (e.target.matches('textarea,input,select') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'KeyC' && !e.repeat) $('cc').click();
      if (mode !== 'film') return;
      if (e.code === 'Space' && !e.target.matches('button')) {
        e.preventDefault();
        toggle();
      }
      if (e.key === 'ArrowLeft') seek(pos - 5);
      if (e.key === 'ArrowRight') seek(pos + 5);
    });
    document.addEventListener('visibilitychange', () => {
      last = performance.now();
      if (document.hidden) {
        run = false;
        stop();
        playButton();
      }
    });
  }
  function loop(now) {
    requestAnimationFrame(loop);
    if (suspended || document.hidden || now - last < 1000 / 33) return;
    const delta = Math.max(0, (now - last) / 1000);
    last = now;
    clockDt = Math.min(0.13, delta);
    if (mode === 'game') {
      if (sound.interrupted) sound.giveUp();
      const step = Math.min(delta, 0.22);
      timeGame += heard ? sound.step(heard.l, heard.t, step * tempo.rate) - heard.t : step;
      drawGame();
      return;
    }
    if (!run) return;
    if (sound.interrupted) {
      // a call or unplugged headphones: the film waits for the viewer
      run = false;
      stop();
      playButton();
      return;
    }
    if (tempo.resting(delta)) return;
    const l = find(pos),
      before = pos;
    pos = Math.min(l.start + sound.step(l, pos - l.start, delta * tempo.rate), duration);
    if (until && pos >= until.at) {
      pos = until.at;
      run = false;
      stop();
      playButton();
      drawAt(pos);
      release(true);
      return;
    }
    if (!until && film.part != null) {
      const k = tempo.reached(before, pos);
      if (k >= 0 && !tempo.through) {
        pos = tempo.ideas[k].to;
        run = false;
        stop();
        playButton();
        drawAt(pos);
        tempo.ended(k);
        return;
      }
      // a film that goes on by itself rests between two lines, never inside a recording
      if (k >= 0 && pos - l.start >= l.dur) tempo.breathe();
      tempo.follow(pos);
    } else if (film.part == null && l.who === 'narrator' && pos - l.start >= l.dur && rested !== l.id) {
      rested = l.id;
      tempo.breathe();
    }
    if (pos >= duration) {
      window.frameElement?.dkClip?.done();
      if (film.part != null) full.leave();
      run = false;
      stop();
      playButton();
    }
    drawAt(pos);
  }
  async function init() {
    wire();
    await warmup();
    for (let j = 0; j < 4; j++) {
      await new Promise(requestAnimationFrame);
      drawAt(beginning);
    }
    playButton();
    $('transport').hidden = false;
    window.ready = true;
    last = performance.now();
    requestAnimationFrame(loop);
  }

  function release(whole) {
    const u = until;
    until = null;
    u?.ok(whole);
  }
  let suspended = false;
  listen((paused) => {
    suspended = paused;
    if (paused) {
      run = false;
      stop();
      release(false);
      playButton();
    }
  });
  await init();
  // What the guided lesson asks of a film (guide.js). Sentences are [line, from, to] in seconds of the line.
  const moment = (id, t) => L[id].start + Math.max(0, Math.min(t ?? L[id].dur, L[id].dur - 0.02));
  // just after a line, while its picture still stands
  const settled = (l) => l.start + l.dur + Math.min(0.3, (l.end - l.start - l.dur) * 0.6);
  return {
    // the ideas of the open section, as beats.js gives them
    ideas(list) {
      tempo.setIdeas(
        list.map(({ from, to }) => ({
          from: L[from[0]].start + from[1],
          to: to[1] == null ? settled(L[to[0]]) : L[to[0]].start + to[1],
        })),
      );
    },
    idea(k, slow) {
      suspended = false;
      mode = 'film';
      seek(tempo.ideas[k]?.from ?? beginning, false);
      tempo.jump(k);
      tempo.setSlow(slow);
      run = true;
      last = performance.now();
      playButton();
      drawAt(pos); // the sound has to begin within the learner's tap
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
      playButton();
      drawAt(pos);
    },
    play() {
      suspended = false;
      mode = 'film';
      seek(pos >= duration ? beginning : pos, true);
    },
    still([id, , to, sentence]) {
      mode = 'film';
      seek(moment(id, to), false);
      whole = sentence || '';
      drawAt(pos);
    },
    line([id, from, to], slow) {
      suspended = false;
      mode = 'film';
      seek(moment(id, from || 0), false);
      tempo.setSlow(slow);
      return new Promise((ok) => {
        until = { at: moment(id, to), ok };
        run = true;
        last = performance.now();
        playButton();
        drawAt(pos); // the sound has to begin within the learner's tap
      });
    },
    async round(k) {
      await film.loadLines(games[k].react).catch(() => {});
      seek(pos, false);
      mode = 'game';
      n = k;
      tries = 0;
      placed = [];
      chosen = '';
      state = 'ask';
      since = timeGame;
      drawGame();
    },
    answer(ok, value, order) {
      suspended = false;
      stop();
      placed = order || [];
      chosen = value;
      state = ok ? 'good' : 'bad';
      since = timeGame;
      drawGame();
    },
    again() {
      stop();
      placed = [];
      chosen = '';
      state = 'ask';
      since = timeGame;
      drawGame();
    },
    pause() {
      run = false;
      stop();
      release(false);
      playButton();
    },
  };
}
