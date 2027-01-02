// Chapter 26, the public meeting at the town hall: Herr Berger presents the new indoor pool on a big screen.
// Only the pictures are here. Every word on a slide is taken from the private lesson (film.lines, film.labels).
export function townHall(film, kit) {
  const { at, back, box, oval, line, path, ring, label, grad, arrow, ease, words, canvas } = kit;
  const { sin, cos, PI } = Math, L = film.lines, name = film.labels;
  const paper = '#fbfbf7', navy = '#17324d', blue = '#2f6f9f', aqua = '#57b7cf', pale = '#dcecf1', mist = '#eef3f2',
    sand = '#efc074', coral = '#df6a4c', leaf = '#4f9d78', grey = '#8a9aa3', soft = '#c9d5d8', ink = '#1b2e3c';
  // the screen in the room, and the slide on it in its own measures
  const X = 340, Y = 128, W = 600, H = 364;
  const word = (id, i) => (L[id]?.caps || []).map((cap) => cap[1]).join(' ').split(/\s+/)[i]?.replace(/[.,:;?!]+$/, '') || '';
  const clip = (x, y, w, h, r) => { const c = canvas(); c.save(); c.beginPath(); c.roundRect(x, y, w, h, r); c.clip(); };
  const fade = (f) => { canvas().globalAlpha *= Math.max(0, Math.min(1, f)); };
  const card = (x, y, w, h, fill = '#fff') => { box('#17324d1c', x, y + 4, w, h, 12); box(fill, x, y, w, h, 12); };
  const text = (s, x, y, size, col = navy, max = 300, align = 'center', weight = 680) => label(s, x, y, size, col, weight, max, 'Inter', align);

  // ---------- small things
  const tick = (x, y, r, f = 1) => {
    if (f <= 0) return;
    at(x, y, r * f);
    oval(leaf, 0, 0, 1);
    line('#fff', 0.22, -0.42, 0.02, -0.1, 0.34, 0.46, -0.34);
    back();
  };
  const tree = (x, y, s, col = leaf) => {
    at(x, y, s);
    box('#8d6b4f', -3, -26, 6, 26, 2);
    oval(col, 0, -44, 19, 24);
    oval('#ffffff1f', -6, -51, 8, 11);
    back();
  };
  const person = (x, y, s, col = blue) => {
    at(x, y, s);
    oval(col, 0, -41, 9);
    path(col, 'M-14 0V-15Q-14 -29 0 -29T14 -15V0Z');
    back();
  };
  const sun = (x, y, r) => {
    for (let i = 0; i < 8; i++) line(sand, 4, x + cos(i * PI / 4) * r * 1.4, y + sin(i * PI / 4) * r * 1.4, x + cos(i * PI / 4) * r * 1.8, y + sin(i * PI / 4) * r * 1.8);
    oval(sand, x, y, r);
  };
  // the new pool: a glass hall under a curved roof
  const pool = (x, y, s, g = 0) => {
    at(x, y, s);
    oval('#17324d18', 0, 4, 176, 8);
    box(grad(-78, 0, '#cfe9f1', '#8ccbdc'), -142, -78, 284, 78, 3);
    for (let i = 0; i < 9; i++) box(i % 2 ? '#ffffff38' : '#ffffff10', -140 + i * 31.4, -76, 29, 48);
    path('#3f9fbd', `M-142 -25Q-95 ${-31 + 3 * sin(g * 1.6)} -48 -25T47 -25T142 -25V0H-142Z`);
    for (const [u, v] of [[-90, -14], [12, -9], [92, -15]]) line('#d8f4fa', 2.5, u - 13 + 5 * sin(g + u), v, u + 13 + 5 * sin(g + u), v);
    for (let i = 0; i <= 9; i++) line('#f5f9f8', 2.5, -141 + i * 31.4, -79, -141 + i * 31.4, 0);
    box('#f3f0e6', 142, -61, 48, 61, 2);
    box(navy, 155, -37, 22, 37, 2);
    box('#f3f0e6', -190, -61, 48, 61, 2);
    for (const v of [-47, -27]) box('#9fcbd8', -181, v, 30, 11, 1);
    path(navy, 'M-202 -62Q-196 -71 -182 -74Q0 -136 182 -74Q196 -71 202 -62Q0 -116 -202 -62Z');
    path('#ffffff30', 'M-176 -76Q0 -130 176 -76Q0 -121 -176 -76Z');
    back();
  };
  const ground = (y) => { box('#dbe7d6', -300, y, 600, 120); box('#c6d9c3', -300, y, 600, 4); };
  const car = (x, y, s, col) => {
    at(x, y, s);
    box(col, -13, -25, 26, 50, 9);
    box('#e3f1f5', -9, -13, 18, 9, 3);
    box('#e3f1f5', -9, 10, 18, 7, 3);
    back();
  };
  // a roof, seen from the side, with its beams
  const roof = (y = 0) => {
    line(navy, 9, -176, 32 + y, 0, -52 + y, 176, 32 + y);
    line(blue, 6, -148, 27 + y, 148, 27 + y);
    for (const x of [-90, 0, 90]) line(blue, 5, x, 27 + y, x, (x ? -8 : -46) + y);
    line(blue, 4, -90, 27 + y, 0, -44 + y, 90, 27 + y);
    for (const x of [-132, 132]) box('#e9e4d5', x - 9, 30 + y, 18, 62 - y, 2);
  };
  const wave = (x, y, n, col, w = 4) => path(col, 'M' + x + ' ' + y + ('q9 -9 18 0t18 0').repeat(n), w);

  // ---------- the pictures: each about 480 × 176 around its middle; p runs from 0 to 1 while the line begins
  const art = {
    title(p, g) {
      sun(168, -58, 15);
      ground(62);
      for (const [x, s] of [[-226, 1.05], [-256, 0.8], [226, 1.1], [254, 0.75]]) tree(x, 66, s);
      pool(0, 66 + 10 * (1 - p), 0.98, g);
    },
    report(p, g) { // the building is safe and saves energy
      card(-238, -84, 222, 168);
      card(16, -84, 222, 168);
      pool(-127, 44, 0.43, g);
      path(leaf, 'M-127 -72L-98 -62V-41Q-98 -19 -127 -9Q-156 -19 -156 -41V-62Z');
      line('#fff', 6, -140, -42, -130, -31, -112, -53);
      const q = ease(p, 0.25, 1);
      line(soft, 2, 38, 58, 216, 58);
      for (const [i, h] of [108, 92, 46, 30].entries()) box(i < 2 ? soft : leaf, 48 + i * 42, 58 - h * (i < 2 ? 1 : q), 28, h * (i < 2 ? 1 : q), 4);
      if (q > 0.3) { fade(q); arrow(146, -66, 198, -12, coral, 5); canvas().globalAlpha = 1; }
    },
    costs(p) {
      card(-238, -84, 476, 168);
      line(soft, 2, -214, 56, 214, 56);
      for (const [i, h] of [44, 84, 118, 66, 32].entries()) {
        const f = ease(p, i * 0.1, 0.55 + i * 0.1);
        box(i === 2 ? coral : i % 2 ? blue : aqua, -196 + i * 62, 56 - h * f, 38, h * f, 5);
      }
      for (let i = 0; i < 4; i++) { oval('#cd9a45', 164, 46 - i * 15, 35, 11); oval(sand, 164, 41 - i * 15, 35, 11); }
      text('€', 164, -44, 38);
    },
    half(p) { // the state pays half
      card(-238, -84, 476, 168);
      ring(soft, 34, -128, 0, 52);
      ring(blue, 34, -128, 0, 52, -PI / 2, -PI / 2 + PI * ease(p, 0.15, 0.9));
      text('½', -128, 2, 46);
      for (const [i, col] of [blue, soft].entries()) {
        box(col, -22, -44 + i * 54, 24, 24, 6);
        if (!i) text(word('b02', 5), 18, -31, 27, navy, 200, 'left');
        else { at(33, 28, 0.62); path(navy, 'M-22 14V-12L0 -28 22 -12V14Z'); box(paper, -5, -4, 10, 18); back(); text(word('h06', 11), 60, 23, 27, navy, 165, 'left'); }
      }
    },
    hours(p) { // the opening hours follow the visitors
      card(-238, -84, 476, 168);
      const crowd = [26, 40, 62, 88, 104, 84, 50];
      for (const [i, h] of crowd.entries()) {
        const f = ease(p, 0.25 + i * 0.05, 0.7 + i * 0.05), x = -206 + i * 46;
        box(mist, x, -56, 30, 112, 6);
        box(i === 4 ? coral : aqua, x, 56 - (44 + (h - 44) * f), 30, 44 + (h - 44) * f, 6);
      }
      at(176, -14);
      oval(navy, 0, 0, 43); oval('#fff', 0, 0, 36);
      line(navy, 5, 0, 0, 0, -24);
      line(coral, 4, 0, 0, 23 * cos(p * 5 - 1), 23 * sin(p * 5 - 1));
      back();
      for (const x of [151, 176, 201]) person(x, 68, 0.52, x === 176 ? coral : blue);
    },
    words(p, g, t, l) { // one report, four small words
      card(-238, -84, 138, 168);
      box(aqua, -222, -68, 106, 7, 3);
      text(name.c2c17da9344, -169, -42, 21, navy, 112);
      for (let i = 0; i < 5; i++) box(soft, -222, -20 + i * 15, i % 2 ? 78 : 106, 5, 2);
      oval(coral, -130, 62, 13); oval('#ffffff55', -130, 62, 8);
      const list = [name.c0919faa4bf, name.c00077d2735, name.cd941a36dbe, L.b03.caps[0][1].split(' ')[0].toLowerCase()];
      for (const [i, w] of list.entries()) {
        const f = ease(t, 0.9 + i * 0.5, 1.5 + i * 0.5), a = -62 + i * 41;
        canvas().save(); fade(f);
        line(soft, 4, -98, 0, -54, a);
        box([sand, '#a8dcc0', '#a9d5ec', '#d5c2ec'][i], -50 + 14 * (1 - f), a - 17, 122, 34, 9);
        text(w, 11 + 14 * (1 - f), a + 1, 23, ink, 112);
        canvas().restore();
      }
      // where they stand: in front of the noun, or behind it
      const f = ease(t, l.dur - 3.6, l.dur - 2.4);
      for (const [i, a] of [-62, -21, 20, 61].entries()) {
        canvas().save(); fade(ease(t, 2.9 + i * 0.1, 3.5 + i * 0.1));
        line(soft, 3, 92, a + 17, 238, a + 17);
        box(mist, 138, a - 13, 54, 27, 6);
        for (const [x, on] of [[109, i !== 1], [221, i !== 0]]) if (on) { oval([sand, '#7fc9a2', '#7fbfe0', '#b69bdb'][i], x, a, 10 * (0.55 + 0.45 * f)); }
        canvas().restore();
      }
    },
    rules(p) { // checked every year
      card(-238, -84, 218, 168);
      box(navy, -222, -68, 46, 46, 8);
      text('§', -199, -44, 34, '#fff');
      for (let i = 0; i < 2; i++) box(soft, -164, -60 + i * 18, 122 - i * 40, 7, 3);
      for (let i = 0; i < 3; i++) { box(soft, -192, 2 + i * 27, 140 - i * 22, 7, 3); tick(-212, 5 + i * 27, 10, ease(p, 0.25 + i * 0.2, 0.5 + i * 0.2)); }
      card(20, -84, 218, 168);
      box(coral, 20, -84, 218, 36, 12); box(coral, 20, -62, 218, 14);
      for (const x of [70, 188]) box(navy, x - 4, -96, 8, 24, 4);
      for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) box(r === 1 && k === 3 ? '#cfe6da' : mist, 36 + k * 38, -34 + r * 37, 31, 29, 5);
      tick(166, 18, 19, ease(p, 0.6, 0.95));
    },
    guests(p) {
      card(-238, -84, 476, 168);
      text(String(Math.round(500 * ease(p, 0, 0.8))), -128, -12, 84, blue, 190);
      text(word('b04', 5) + ' ' + word('b04', 6), -128, 50, 25, grey, 190);
      for (let i = 0; i < 15; i++) { canvas().save(); fade(ease(p, i * 0.04, 0.3 + i * 0.04)); person(20 + (i % 5) * 46, -24 + Math.floor(i / 5) * 48, 0.84, i % 4 === 1 ? coral : i % 3 ? blue : aqua); canvas().restore(); }
    },
    parking(p, g, t, l, ask = true) { // the plan of the site, from above
      card(-238, -84, 476, 168, '#dfead9');
      clip(-238, -84, 476, 168, 12);
      box('#b9c3c5', -238, 46, 476, 38);
      for (let i = 0; i < 12; i++) box('#fff', -230 + i * 42, 63, 22, 4);
      box('#b9c3c5', 62, -60, 156, 112, 6);
      back();
      for (let i = 0; i <= 5; i++) { line('#fff', 3, 74 + i * 26, -54, 74 + i * 26, -14); }
      for (const [i, col] of [[0, coral], [1, '#f4f4ee'], [3, blue], [4, sand]]) car(87 + i * 26, -33, 0.68, col);
      box('#f7f5ec', -212, -62, 212, 86, 8); box(navy, -212, -62, 212, 86, 8); box('#284e70', -206, -56, 200, 74, 5);
      box(aqua, -190, -42, 122, 46, 5);
      for (let i = 1; i < 4; i++) line('#d8f4fa', 2, -188, -42 + i * 11.5, -70, -42 + i * 11.5);
      box(aqua, -54, -42, 32, 46, 14);
      for (const [x, y] of [[24, -56], [30, -12], [22, 26], [-222, 34], [-140, 34]]) { oval(leaf, x, y, 12); oval('#ffffff22', x - 3, y - 3, 6); }
      box(blue, 168, 8, 38, 38, 8);
      text('P', 187, 28, 29, '#fff');
      if (ask) { oval(coral, 122, 20, 20 + 2 * sin(g * 3)); text('?', 122, 21, 29, '#fff'); }
    },
    spot(p, g, t, l) { // one aspect, picked out like with a spotlight
      art.parking(p, g, t, l, false);
      const f = ease(t, 1.9, 4.3), c = canvas(), x = -150 + 290 * f, y = -20 + 16 * f, r = 84;
      c.save();
      c.beginPath(); c.roundRect(-238, -84, 476, 168, 12); c.arc(x, y, r, 0, 2 * PI, true);
      c.clip('evenodd');
      box('rgba(13,29,45,.72)', -240, -86, 480, 172, 12);
      c.restore();
      clip(-238, -84, 476, 168, 12); ring('#ffe29a', 4, x, y, r); back();
    },
    roof(p) { // wait with the roof, because of the costs
      card(-238, -84, 476, 168);
      at(-62, 4, 0.86); roof(); back();
      at(158, -30);
      oval(navy, 0, 0, 37); oval('#fff', 0, 0, 31);
      line(navy, 4, 0, 0, 0, -20); line(coral, 4, 0, 0, 17 * cos(p * 4), 17 * sin(p * 4));
      back();
      for (let i = 0; i < 3; i++) { oval('#cd9a45', 158, 62 - i * 11, 28, 9); oval(sand, 158, 58 - i * 11, 28, 9); }
      text('€', 158, 36, 14, '#8a5c1d');
    },
    stairs(p, g, t) {
      card(-238, -84, 476, 168);
      for (let i = 0; i < 5; i++) box(i % 2 ? '#c6d2d5' : soft, -20 + i * 40, 50 - i * 21, 240 - i * 40, 18 + i * 21, 2);
      box('#9fcbd8', 166, -76, 46, 42, 3);
      const x = -96 + 26 * p; // an old lady with her stick
      at(x, 66, 1.32); person(0, 0, 1, coral); line('#8d6b4f', 4, 17, 0, 17, -19, 24, -22); back();
      text('?', x + 2, -40, 40 + 2 * sin(g * 3), coral);
    },
    access(p) { // a ramp and a lift
      card(-238, -84, 286, 168);
      path(soft, 'M-214 60L20 60V8Z');
      line(blue, 5, -214, 58, 20, 6);
      const f = ease(p, 0, 0.9), x = -180 + 130 * f, y = 51 - 130 * f * 0.222;
      at(x, y, 1, -0.22);
      ring(navy, 5, 0, -18, 16); oval(coral, 2, -66, 9);
      line(navy, 7, 2, -54, 3, -31, 22, -30, 29, -10); line(navy, 5, 3, -46, 21, -42);
      back();
      card(68, -84, 170, 168);
      box(navy, 108, -60, 90, 126, 5);
      const o = 34 * ease(p, 0.45, 1);
      box(pale, 114, -38, 78, 104, 2);
      person(153, 64, 1.25, blue);
      box('#9fb4bd', 114, -38, 39 - o, 104); box('#9fb4bd', 153 + o, -38, 39 - o, 104);
      path('#fff', 'M139 -45L146 -54 153 -45Z'); path(sand, 'M155 -54L162 -45 169 -54Z');
    },
    seasons(p, g, t, l, fit = true) { // the water follows the season
      const warm = fit ? [88, 52, 74, 104] : [60, 60, 60, 60];
      for (let i = 0; i < 4; i++) {
        const x = -238 + i * 122;
        card(x, -84, 110, 168, ['#e4f1de', '#fdf0cf', '#f8e2cd', '#e0ebf4'][i]);
        if (i === 0) { for (let k = 0; k < 5; k++) oval('#f0a3b5', x + 34 + 11 * cos(k * 1.257), -48 + 11 * sin(k * 1.257), 8); oval(sand, x + 34, -48, 6); }
        if (i === 1) sun(x + 34, -48, 12);
        if (i === 2) { at(x + 34, -48, 1, 0.5); path(coral, 'M0 -21Q18 -4 0 19Q-18 -4 0 -21Z'); line('#a34631', 2.5, 0, -12, 0, 25); back(); }
        if (i === 3) for (let k = 0; k < 3; k++) { const a = k * PI / 3; line(blue, 3.5, x + 34 - 17 * cos(a), -48 - 17 * sin(a), x + 34 + 17 * cos(a), -48 + 17 * sin(a)); }
        box('#fff', x + 68, -68, 22, 124, 11);
        const h = warm[i] * ease(p, i * 0.14, 0.45 + i * 0.14);
        box(fit ? coral : grey, x + 73, 51 - h, 12, h, 6); oval(fit ? coral : grey, x + 79, 54, 15);
        wave(x + 14, 46, 1, aqua, 5); wave(x + 14, 62, 1, aqua, 5);
      }
    },
    wishes(p) { // what people want goes into the timetable
      for (const [i, [x, y, col]] of [[-196, -46, aqua], [-120, -8, sand], [-196, 32, '#a8dcc0']].entries()) {
        const f = ease(p, i * 0.12, 0.35 + i * 0.12);
        at(x, y, f || 0.001);
        box(col, -42, -25, 84, 46, 14); path(col, 'M-18 16L-26 33 0 18Z');
        if (i === 0) wave(-18, 0, 1, '#fff', 6);
        if (i === 1) { oval('#fff', 0, -12, 6); line('#fff', 6, -16, 8, 0, 0, 16, 8); }
        if (i === 2) { path('#fff', 'M0 12Q-24 -6 -11 -14Q-3 -17 0 -7Q3 -17 11 -14Q24 -6 0 12Z'); }
        back();
      }
      arrow(-66, -4, -24, -4, coral, 6);
      card(0, -84, 238, 168);
      box(navy, 0, -84, 238, 30, 12); box(navy, 0, -66, 238, 12);
      for (let k = 0; k < 5; k++) { oval('#ffffffa0', 30 + k * 44.5, -69, 5); for (let r = 0; r < 3; r++) box(mist, 11 + k * 44.5, -46 + r * 41, 38, 35, 6); }
      for (const [i, [k, r, col]] of [[1, 0, aqua], [3, 1, sand], [0, 2, '#a8dcc0'], [4, 0, aqua], [2, 2, sand]].entries()) { const f = ease(p, 0.35 + i * 0.1, 0.6 + i * 0.1); canvas().save(); fade(f); box(col, 11 + k * 44.5, -46 + r * 41 - 12 * (1 - f), 38, 35, 6); canvas().restore(); }
    },
    stable(p) {
      card(-238, -84, 476, 168);
      at(0, 12, 0.94); roof(); back();
      for (const x of [-96, 0, 96]) arrow(x, (x ? -76 : -84) + 6 * p, x, (x ? -44 : -62) + 6 * p, coral, 5);
    },
    calendar(p, g) {
      card(-238, -84, 262, 168); pool(-107, 50, 0.58, g);
      card(54, -84, 184, 168);
      box(coral, 54, -84, 184, 48, 12); box(coral, 54, -58, 184, 22);
      text(word('h05', 9), 146, -58, 30, '#fff');
      for (let r = 0; r < 3; r++) for (let k = 0; k < 5; k++) box(r === 2 && k === 3 ? leaf : mist, 68 + k * 32, -22 + r * 32, 26, 25, 5);
    },
    noise(p, g) {
      card(-238, -84, 476, 168);
      pool(-122, 52, 0.5, g);
      for (let i = 0; i < 3; i++) { canvas().save(); fade(1 - i * 0.28); ring(coral, 5, -6, 14, 24 + i * 19 + 3 * sin(g * 4 - i), -0.62, 0.62); canvas().restore(); }
      for (let i = 0; i < 2; i++) { const x = 130 + i * 62; path(i ? coral : blue, `M${x - 30} 6L${x} -22 ${x + 30} 6Z`); box('#f1e7cf', x - 23, 6, 46, 46, 2); box(blue, x - 7, 24, 14, 28, 2); }
      box(leaf, 72, -2, 10, 54, 4); // a hedge keeps it quiet
    },
    size(p, g) { // a very big pool for a small town
      ground(56);
      pool(-58, 60, 0.94, g);
      for (let i = 0; i < 4; i++) { const x = 168 + i * 27, y = 62 - (i % 2) * 3; path([coral, blue, '#b35a48', leaf][i], `M${x - 13} ${y - 17}L${x} ${y - 30} ${x + 13} ${y - 17}Z`); box('#f6efdf', x - 10, y - 17, 20, 17, 1); box(blue, x - 3, y - 10, 6, 10); }
    },
  };
  const pictures = { e01: 'title', b01: 'report', h01: 'costs', b02: 'half', h02: 'hours', e05: 'words', b03: 'rules', b04: 'guests', h03: 'parking', e15: 'spot', b05: 'roof', h04: 'stairs', b06: 'access', e20: 'seasons', b07: 'seasons', b08: 'wishes', b09: 'stable', h05: 'calendar', b10: 'noise', h06: 'size' };
  const carPark = () => name.c20dde25555.split(' ').pop();
  const titles = { e05: () => name.c0378894a52, h03: carPark, e15: carPark, e01: () => film.direction[1], b01: () => word('b01', 1), h01: () => word('h01', 4), b02: () => word('h01', 4), h02: () => word('b02', 10), b03: () => word('b03', 2), b04: () => word('b04', 3), b05: () => word('b05', 4), h04: () => word('b06', 4), b06: () => word('b06', 4), b07: () => word('b07', 1), e20: () => word('b07', 1), b08: () => word('b08', 2), b09: () => word('b09', 4), b10: () => word('b10', 2) };

  // ---------- the slide. sentence: the words of the line on a dark band below the picture
  function slide({ id, picture, t, g, l, sentence, board, sign }) {
    at(X, Y);
    clip(0, 0, W, H, 4);
    box(grad(0, H, '#ffffff', '#f1f5f3'), 0, 0, W, H);
    if (board) {
      box(grad(0, H, '#1f4565', navy), 0, 0, W, H);
      box(aqua, 0, 0, W, 6);
      board();
    } else {
      const title = titles[id]?.() || film.direction[1];
      box(aqua, 24, 17, 6, 30, 3);
      text(title, 42, 33, 27, navy, 400, 'left', 720);
      // the town's small crest
      path(navy, 'M548 16H576V34Q576 46 562 51Q548 46 548 34Z'); wave(551, 32, 0.999, aqua, 3); line('#fff', 3, 553, 24, 571, 24); line(aqua, 3, 553, 33, 571, 33); line(aqua, 3, 556, 40, 568, 40);
      const p = ease(t, 0, Math.min(2.6, (l?.dur || 4) * 0.7));
      if (sentence) at(300, 146, 0.97); else at(300, 196, 1.12);
      art[picture](p, g, t, l);
      back();
      if (sentence) {
        box(grad(246, H, '#1f4565', navy), 0, 246, W, H - 246);
        box(sign === false ? coral : aqua, 0, 246, W, 5);
        words(sentence, 300, 308, 556, 96);
      } else {
        box(soft, 24, 334, 552, 1.5);
        text(place(), 24, 349, 13, grey, 300, 'left', 600);
        text(String(Object.keys(pictures).indexOf(id) + 1), 576, 349, 13, grey, 60, 'right', 600);
      }
    }
    back();
    back();
  }
  const place = () => film.direction[0];

  function screen(draw) {
    box('#0a16264d', X - 6, Y + 2, W + 16, H + 18, 6);
    oval('#bfe3ef1c', 640, 310, 390, 235);
    box('#e8ebe9', X - 9, Y - 7, W + 18, H + 14, 4);
    draw();
    box(grad(Y - 20, Y - 4, '#4a5560', '#242d36'), X - 20, Y - 20, W + 40, 16, 7);
    box(grad(Y + H + 4, Y + H + 13, '#4a5560', '#242d36'), X - 12, Y + H + 4, W + 24, 9, 4);
  }
  // the people in the front row, seen from behind
  function audience(g) {
    for (const [i, [x, s, col, hair]] of [[412, 1, '#274a60', '#3b2a24'], [512, 0.93, '#6a3f4c', '#b98a4e'], [606, 1.03, '#2f5a50', '#22242b'], [704, 0.95, '#3b4268', '#8c4a2c'], [800, 1, '#5b4a3a', '#d3d3cf']].entries()) {
      at(x, 640, s, 0.012 * sin(g * 0.9 + i * 1.7));
      box('#4a2c20', -43, -38, 86, 130, 9); box('#6d432f', -38, -33, 76, 130, 7);
      path(col, 'M-38 90V-24Q-37 -47 -14 -50H14Q37 -47 38 -24V90Z');
      box('#d9a07b', -8, -62, 16, 16, 5);
      oval(hair, 0, -77, 20, 23);
      if (i % 2) { oval(hair, 0, -58, 18, 13); } else { oval('#d9a07b', -20, -74, 4, 6); oval('#d9a07b', 20, -74, 4, 6); }
      oval('#ffffff14', -6, -87, 9, 7);
      back();
    }
  }
  function remote() {
    box('#131b22', -7, -38, 15, 46, 6); box('#33424e', -5, -36, 11, 42, 5);
    oval(coral, 0.5, -28, 3); oval('#9fb4bd', 0.5, -19, 2.4); oval('#9fb4bd', 0.5, -11, 2.4);
  }
  // the red dot of his pointer wanders slowly over the picture while he speaks
  function pointer(t, g) {
    const x = 640 + 150 * sin(t * 0.9 - 0.9), y = 262 + 34 * sin(t * 1.7);
    oval('#ff4b3a40', x, y, 11); oval('#ff4b3a', x, y, 4.5 + 0.5 * sin(g * 9));
  }
  return { slide, screen, audience, remote, pointer, pictures, X, Y, W, H };
}
