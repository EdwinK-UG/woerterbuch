/* The drawings of the B2 films (details.js): one small moving picture per idea, on a surface of 360 × 108.
   kind: the drawing's name; id: the line that is being said; p: how far it is (0 … 1), so a pause, a jump and the reading
   clock all show the same moment; words: the line's text; texts: the words in the drawing, from the film's private file
   (visualTexts). None of a lesson's words stand here. Drawn by Codex for the films, made part of the player on
   25 December 2026. */
export function paint(c, kind, id, p, words, texts = []) {
  const w = (i) => texts[i] ?? '';
  const ink = '#173c43',
    gold = '#ffcc58',
    teal = '#15766f',
    sky = '#bbdfec',
    red = '#b63d36',
    cream = '#fff9e8',
    pale = '#d8eee1',
    bark = '#a45834';
  const clamp = (x) => Math.min(1, Math.max(0, x)),
    ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
  const phase = (a = 0, b = 1) => ease((p - a) / (b - a)),
    u = phase(0.1, 0.72),
    x = phase(0.35, 0.8),
    t = p * Math.PI;
  const has = (r) => r.test(words);
  const box = (a, b, w, h, col = ink, r = 7) => {
    c.fillStyle = col;
    c.beginPath();
    c.roundRect(a, b, w, h, r);
    c.fill();
  };
  const dot = (a, b, r, col = ink) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(a, b, r, 0, Math.PI * 2);
    c.fill();
  };
  const line = (a, b, d, e, col = ink, w = 3) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.beginPath();
    c.moveTo(a, b);
    c.lineTo(d, e);
    c.stroke();
  };
  function shape(col, ...pts) {
    c.fillStyle = col;
    c.beginPath();
    for (let j = 0; j < pts.length; j += 2) c.lineTo(pts[j], pts[j + 1]);
    c.closePath();
    c.fill();
  }
  function txt(s, a, b, n = 15, col = ink, w = 340) {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = col;
    c.font = 'bold ' + n + 'px system-ui';
    c.fillText(s, a, b, w);
  }
  function tag(s, a, b, w = 105, col = ink, fg = cream) {
    box(a - w / 2, b - 15, w, 30, col);
    txt(s, a, b, 15, fg, w - 9);
  }
  function arrow(a, b, d, e, col = teal) {
    const z = Math.atan2(e - b, d - a);
    line(a, b, d, e, col);
    shape(
      col,
      d,
      e,
      d - 10 * Math.cos(z - 0.55),
      e - 10 * Math.sin(z - 0.55),
      d - 10 * Math.cos(z + 0.55),
      e - 10 * Math.sin(z + 0.55),
    );
  }
  function pose(a, b, r, draw) {
    c.save();
    c.translate(a, b);
    c.rotate(r);
    draw();
    c.restore();
  }
  function floor(y = 88) {
    box(0, y, 360, 108 - y, '#e9c692', 0);
    line(0, y, 360, y, bark);
  }
  function person(a, b, col = teal, s = 1, step = 0) {
    pose(a, b, 0, () => {
      c.scale(s, s);
      line(-4, -15, -5 - step, 0, ink, 5);
      line(4, -15, 5 + step, 0, ink, 5);
      box(-10, -37, 20, 24, col, 6);
      dot(0, -45, 10, '#d69564');
      dot(4, -46, 1.6);
      line(-7, -52, 5, -54, ink, 5);
      line(6, -30, 14 + step, -21, col, 5);
    });
  }
  function cup(a, b, r = 0) {
    pose(a, b, r, () => {
      dot(18, -15, 11, red);
      dot(18, -15, 6, cream);
      box(-17, -29, 37, 29, red, 6);
      box(-17, -30, 37, 5, '#eb8b58');
      dot(1, -14, 6, cream);
    });
  }
  function pet(a, b, dog = false) {
    line(a - 16, b - 10, a - 27, b - 24, bark, 5);
    box(a - 20, b - 23, 38, 19, bark, 10);
    for (const j of [-12, 10]) box(a + j, b - 8, 6, 8, ink, 2);
    shape(bark, a + 5, b - 23, a + 3, b - 40, a + 14, b - 32, a + 25, b - 40, a + 26, b - 23);
    dot(a + 16, b - 24, 13, bark);
    dot(a + 21, b - 26, 2);
    dot(a + 27, b - 20, 3, ink);
    if (dog) box(a + 2, b - 34, 10, 22, ink);
  }
  function cart(a, b, name, w = 100, col = teal) {
    tag(name, a, b, w, col);
    for (const off of [-0.3, 0.3]) {
      dot(a + w * off, b + 18, 6);
      dot(a + w * off, b + 18, 2, cream);
    }
  }
  function wheel(a, b, r) {
    dot(a, b, r, ink);
    dot(a, b, r - 3, cream);
    line(
      a - r * Math.sin(9 * t),
      b - r * Math.cos(9 * t),
      a + r * Math.sin(9 * t),
      b + r * Math.cos(9 * t),
      teal,
      2,
    );
  }
  function tree(a, b) {
    line(a, b, a, b - 26, bark, 6);
    dot(a, b - 35, 16, teal);
    dot(a - 9, b - 27, 12, '#5fa179');
  }
  function home(a, b) {
    box(a - 25, b - 42, 50, 42, '#e1a660', 1);
    shape(red, a - 32, b - 41, a, b - 64, a + 32, b - 41);
    box(a - 9, b - 26, 18, 26, ink, 1);
  }
  function road() {
    floor();
    line(0, 98, 360, 98, cream, 2);
  }
  function lamp(a, b, w = 24) {
    shape('#ffdc766e', a - 5, 6, a + 5, 6, a + w, b, a - w, b);
    dot(a, 9, 7, gold);
  }
  function phone(a, b) {
    box(a - 40, b - 15, 80, 15, ink);
    box(a - 34, b - 13, 57, 6, sky);
    dot(a + 31, b - 8, 4, '#75df98');
    for (let j = 0; j < 5; j++)
      line(a - 24 + j * 12, b - 21, a - 24 + j * 12, b - 30 - 14 * Math.abs(Math.sin(8 * t + j)), teal, 4);
  }
  function eye(a, b, open) {
    dot(a, b, 13, ink);
    dot(a, b, 11, cream);
    dot(a + 3, b, 5);
    box(a - 14, b - 15, 28, Math.max(1, 16 * (1 - open)), gold);
    box(a - 14, b + 15 - 16 * (1 - open), 28, Math.max(1, 16 * (1 - open)), gold);
    if (open < 0.15) line(a - 9, b, a + 10, b);
  }
  function lion(a, sleep) {
    dot(a, 43, 38, bark);
    dot(a, 43, 30, gold);
    eye(a - 13, 38, 1 - sleep);
    eye(a + 13, 38, 1 - sleep);
    shape(ink, a - 6, 56, a + 6, 56, a, 62);
  }
  c.lineJoin = c.lineCap = 'round';
  box(0, 0, 360, 108, cream, 12);
  switch (kind) {
    case 'paper':
    case 'letter': {
      floor(90);
      const mail = kind === 'letter' || id === 'e22';
      box(45, 14, 270, 76, '#ecd7ad');
      box(49, 10, 262, 79, '#fffef5');
      txt(mail ? (id === 'e22' ? w(0) : w(1)) : w(2), 180, 27, 17);
      line(69, 40, 290, 40, bark, 1);
      txt(mail ? (id === 'e22' ? w(3) : w(4)) : w(5), 180, 57, 15);
      line(70, 75, 70 + 215 * u, 75, teal, 4);
      break;
    }
    case 'bus': {
      road();
      const a = 57 + 85 * u;
      txt('1', 56, 18);
      txt('2', 142, 18);
      txt(w(0), 292, 18);
      if (u > 0.54) tag(w(1), 56, 62, 55);
      tag(w(2), 290, 62, 83);
      box(a - 46, 37, 92, 43, gold);
      box(a - 39, 41, 76, 12, sky);
      txt(w(3), a, 66, 16);
      dot(a - 30, 82, 6);
      dot(a + 30, 82, 6);
      break;
    }
    case 'tracks': {
      const motion = has(/wäre|gefahren|gehen/) && id !== 'e05';
      [w(0), w(1), w(2)].forEach((v, j) => {
        const h = 21 + j * 33;
        line(120, h, 243, 54, teal, 2);
        tag(v, 75, h, 140);
        const q = phase(0.06 + j * 0.15, 0.49 + j * 0.15);
        dot(148 + 91 * q, h + (54 - h) * q, 7, gold);
      });
      tag(motion ? w(3) : w(4), 296, 54, 116, teal);
      break;
    }
    case 'dial': {
      floor();
      cup(309, 87);
      const deg = Math.floor(3.99 * u);
      for (let j = 0; j < 4; j++) {
        const z = (j * Math.PI) / 3;
        dot(76 - 51 * Math.cos(z), 76 - 51 * Math.sin(z), 10, j === deg ? gold : sky);
        txt(j + 1, 76 - 51 * Math.cos(z), 76 - 51 * Math.sin(z), 12);
      }
      arrow(76, 76, 76 - 37 * Math.cos((deg * Math.PI) / 3), 76 - 37 * Math.sin((deg * Math.PI) / 3));
      dot(76, 76, 7);
      txt(w(0), 229, 21, 15);
      tag([w(1), w(2), w(3), w(4)][deg], 214, 58, 173);
      break;
    }
    case 'illustration': {
      box(12, 8, 336, 92, sky);
      box(17, 13, 326, 82, cream);
      txt(w(0), 103, 36, 18);
      for (let j = 0; j < 3; j++) line(36, 55 + j * 12, 170, 55 + j * 12, teal, 2);
      person(265, 86);
      shape(gold, 245, 26, 243, 9, 255, 18, 265, 6, 276, 18, 285, 8, 282, 26);
      txt(u < 0.6 ? w(1) : w(2), 213, 62);
      break;
    }
    case 'ghost': {
      floor();
      person(75, 87);
      txt(w(0), 75, 16);
      c.save();
      c.globalAlpha = 0.2 + 0.8 * Math.sin(t);
      box(147, 7, 201, 90, sky);
      person(243, 88);
      shape(gold, 222, 29, 217, 9, 234, 18, 243, 6, 254, 18, 268, 8, 263, 29);
      c.restore();
      txt(w(1), 183, 47);
      break;
    }
    case 'gate': {
      road();
      const pass = id === 'b04' || id === 'l02' || (!has(/darf nicht/i) && u > 0.55) || (id === 'e21' && u > 0.52);
      person(pass ? 80 + 185 * x : 65 + 70 * u, 87, teal, 1, Math.sin(10 * t) * 3);
      box(161, 55, 10, 33, ink);
      pose(166, 55, pass ? -1.4 : 0, () => box(0, -4, 87, 8, pass ? teal : red));
      txt(pass ? w(0) : w(1), 264, 18, 15, pass ? teal : red);
      break;
    }
    case 'suitcase':
    case 'luggage': {
      floor();
      box(60, 38, 103, 50, bark);
      box(95, 27, 34, 12, ink);
      box(101, 31, 22, 7, cream, 2);
      if (kind === 'luggage') {
        line(111, 28, 111 + 135 * u, 28, teal);
        tag(w(0), 267, 28, 123);
        txt(w(1), 243, 69, 18);
      } else {
        pose(61, 38, -0.32 * (1 - u), () => box(0, -8, 103, 10, ink));
        box(105, 34, 15, 16, gold);
        txt(w(2), 255, 33);
        txt(w(3), 255, 61, 19, teal);
      }
      break;
    }
    case 'tea':
      floor();
      cup(113, 88);
      box(109, 8 + 52 * u, 12, 12, sky, 2);
      if (u > 0.86) cup(113, 88);
      tag(w(0), 239, 51, 116);
      break;
    case 'cat': {
      floor(96);
      box(197, 38, 141, 58, teal, 13);
      box(195, 55, 145, 19, '#69ab98');
      box(195, 74, 145, 8, ink);
      const q = phase(0.08, 0.49);
      pet(54 + 180 * q + 64 * x, 96 - 41 * q - 48 * 4 * q * (1 - q) - Math.abs(Math.sin(2 * Math.PI * x)) * 12);
      if (q < 1) arrow(101, 66, 176, 38);
      else dot(230 + 64 * x, 61, 4, gold);
      txt(q < 1 ? w(0) : w(1), 100, 14, 15);
      break;
    }
    case 'catalogue': {
      const q = phase(0.13, 0.5),
        a = 62 + 192 * q,
        b = 70 - 27 * Math.sin(q * Math.PI);
      floor(70);
      box(a - 46, b - 13, 92, 13, red);
      box(a - 40, b - 10, 82, 6, cream);
      const hand = a - 28 - 260 * phase(0.51, 0.72);
      box(hand - 255, b - 32, 217, 20, teal);
      box(hand - 55, b - 32, 58, 20, '#d79960');
      for (let j = 0; j < 3; j++) box(hand + j * 7, b - 31, 7, 22, '#e4a374', 4);
      txt(q < 1 ? w(0) : w(1), 180, 14, 16);
      txt(w(2), 254, 88);
      break;
    }
    case 'doorway': {
      road();
      box(235, 12, 104, 76, '#e0aa76');
      box(251, 24, 65, 64, ink);
      person(44 + 151 * phase(0.02, 0.39) + 91 * phase(0.56, 0.9), 87, teal, 0.95, Math.sin(t * 10) * 3);
      tag(p < 0.55 ? w(0) : w(1), 109, 17, 162);
      break;
    }
    case 'canal': {
      box(0, 42, 360, 66, sky, 0);
      for (let a = 24; a < 355; a += 65) tree(a, 41);
      const y = 62 + 27 * x;
      line(216, 37, 216, 106, red, 2);
      pose(27 + 286 * u, y, 0, () => {
        shape(bark, -26, -7, 26, -7, 14, 6, -16, 6);
        shape(cream, 0, -9, 0, -35, 20, -9);
      });
      tag(u < 0.65 ? w(0) : w(1), 102, 19, 100);
      break;
    }
    case 'clock': {
      dot(69, 54, 45, teal);
      dot(69, 54, 40, cream);
      for (let j = 0; j < 12; j++)
        dot(69 + 35 * Math.sin((j * Math.PI) / 6), 54 - 35 * Math.cos((j * Math.PI) / 6), 2);
      const a = (u * 7 * Math.PI) / 6;
      line(69, 54, 69 + 21 * Math.sin(a), 54 - 21 * Math.cos(a));
      line(69, 54, 69, 24);
      dot(69, 54, 4, red);
      if (id === 'e16') {
        arrow(318, 66, 151, 66);
        txt(w(0), 230, 31);
      } else {
        txt(w(1), 230, 29);
        tag(w(2), 230, 68, 125);
      }
      break;
    }
    case 'phone':
    case 'south':
    case 'studio': {
      floor();
      phone(70, 88);
      if (kind === 'studio') {
        const a = has(/wen|Bauleiter|Person/) ? w(0) : id === 'l02' || id === 'e07' ? w(1) : w(2);
        tag(a === w(0) ? w(3) : a, 170, 57, 61);
        tag(a === w(0) ? a : u > 0.7 ? w(4) : w(3), 291 - 57 * u, 57, 70, teal);
        txt(a === w(0) ? w(5) : u > 0.9 ? a + w(4) : w(6), 227, 19);
      } else {
        txt(kind === 'south' ? w(7) : w(8), 230, 23);
        tag(kind === 'south' ? w(9) : w(10), 229, 59, 150);
      }
      break;
    }
    case 'books': {
      floor();
      for (let j = 0; j < 7; j++) {
        const a = 50 + j * 39;
        box(a, 31, 33, 57, j === 6 && u > 0.88 ? gold : j % 2 ? teal : ink, 3);
        txt([w(0), w(1), w(2), w(3), w(4), w(5), w(6)][j], a + 16, 57, 14, j === 6 && u > 0.88 ? ink : cream);
      }
      box(7 + 32 * u, 22, 9, 66, bark);
      box(344 - 25 * u, 22, 9, 66, bark);
      txt(w(7), 180, 14);
      break;
    }
    case 'switch': {
      floor();
      const tremble = id === 'e06' || (id !== 'e05' && u > 0.65);
      person(107 + (tremble ? 4 * Math.sin(24 * t) : 0), 87);
      box(141, 25, 48, 54, sky);
      dot(165, 51, 18, ink);
      line(165, 51, 154 + 22 * phase(0.1, 0.35), 37, gold, 6);
      if (!tremble) line(119, 61, 132 + 30 * phase(0.04, 0.2), 48, bark, 6);
      tag(tremble ? w(0) : w(1), 273, 50, 140);
      break;
    }
    case 'carriage': {
      const back = u > 0.6;
      line(15, 94, 345, 94);
      cart(180, 69, back ? w(0) : w(1), 129);
      tag(w(2), 65 + 230 * u, 26, 86, teal);
      arrow(65 + 230 * u, 43, 65 + 230 * u, 60);
      break;
    }
    case 'radio':
    case 'memory': {
      floor();
      box(16, 29, 119, 59, bark);
      dot(50, 59, 23, ink);
      for (let j = -2; j <= 2; j++) line(35, 59 + j * 6, 65, 59 + j * 6, sky, 2);
      box(83, 42, 42, 12, cream);
      line(88 + 32 * u, 42, 88 + 32 * u, 53, red);
      dot(114, 70, 9, ink);
      if (kind === 'memory') {
        box(164, 10, 175, 75, '#f3dfb7');
        person(210 + 38 * u, 81, bark, 0.73);
        tree(300, 81);
        txt(w(0), 252, 24);
      } else {
        const n = id === 'e10' ? 1 : id === 'o03' || id === 'e13' ? 2 : 3;
        txt(id === 'e13' ? w(1) : ['', w(2), w(3), w(4)][n], 239, 18, 17);
        for (let j = 0; j < n; j++) {
          const a = 239 + 62 * (j - (n - 1) / 2),
            q = phase(0.08 + j * 0.19, 0.36 + j * 0.19);
          dot(a, 66, 13);
          dot(a, 66, 8, cream);
          dot(a, 39 + 27 * q, 9, q > 0.98 ? teal : gold);
          txt((n === 3 ? [w(5), w(6), w(7)] : [w(5), id === 'e13' ? w(6) : w(7)])[j], a, 94, 13);
        }
      }
      break;
    }
    case 'magnet': {
      const think = has(/denk|Finale|Gedanke/);
      tag(think ? w(0) : w(1), 63 + 39 * x, 53, 93);
      tag(think ? w(2) : w(3), 211 - 72 * u + 39 * x, 53, 53, teal);
      tag(think ? w(4) : w(5), 284, 53, 111, gold, ink);
      if (u > 0.97) line(63 + 39 * x, 76, 139 + 39 * x, 76, red, 3);
      break;
    }
    case 'bakery': {
      floor();
      person(36, 87);
      person(112, 87, red);
      arrow(51, 48, 91, 48);
      arrow(91, 58, 51, 58);
      box(216, 79, 111, 9, ink);
      box(225, 64, 94, 15, bark);
      for (let j = 0; j < 4; j++) line(241 + 20 * j, 55, 245 + 20 * j + 4 * Math.sin(10 * t), 39, red);
      txt(w(0), 79, 14);
      txt(w(1), 270, 14);
      break;
    }
    case 'cup': {
      floor(100);
      box(0, 48, 152, 11, bark);
      box(124, 58, 13, 42, bark, 1);
      const q = phase(0.12, 0.41),
        v = clamp((p - 0.41) / 0.33);
      if (v < 1) {
        box(21 + 49 * q, 27, 66, 12, '#d89a67');
        cup(109 + 65 * q + 46 * v, 48 + 44 * v * v, 1.62 * v);
      } else
        for (let j = 0; j < 4; j++) shape(red, 182 + j * 23, 98, 200 + j * 23, 98, 190 + j * 23, 83 + (j % 2) * 6);
      txt(v === 1 ? w(0) : w(1), 263, 20);
      break;
    }
    case 'photo': {
      const s = 0.58 + 0.42 * Math.sin(t);
      pose(180, 54, 0, () => {
        c.scale(s, s);
        box(-165, -51, 330, 102, bark);
        box(-158, -44, 316, 88, sky);
        box(-158, 23, 316, 21, '#9fc094');
        home(-88, 26);
        tree(100, 28);
        person(-27 + 99 * u, 25, teal, 0.8, 4 * Math.sin(10 * t));
      });
      txt(p < 0.18 || p > 0.86 ? w(0) : w(1), 180, 94);
      break;
    }
    case 'balloon': {
      floor(94);
      tree(31, 93);
      tree(317, 93);
      const q = phase(0.02, 0.38) + phase(0.51, 0.89),
        v = q > 1 ? q - 1 : q;
      box(149, 83, 64, 9, bark);
      line(165, 85, 165, 55, bark);
      line(195, 85, 195, 55, bark);
      pose(90 + 38 * v, 26 + 36 * v, 0, () => {
        line(-13, 10, -6, 24);
        line(13, 10, 6, 24);
        box(-8, 23, 16, 10, bark, 2);
        dot(0, 0, 20, red);
        box(-6, -19, 12, 37, gold);
      });
      const report = p > 0.49;
      box(162, 9, 184, 52, report ? sky : pale, report ? 4 : 20);
      txt(report ? w(0) : w(1), 254, 22, 13);
      txt(report ? w(2) : w(3), 254, 44, 16);
      break;
    }
    case 'forecast': {
      dot(82, 49, 42, teal);
      dot(82, 49, 37, sky);
      dot(82, 49, 15, gold);
      box(48, 87, 68, 10, ink);
      for (let j = 0; j < 3; j++)
        dot(62 + 17 * j + 105 * u, 50 + 8 * Math.cos(j), 15, 'rgba(255,255,255,' + (1 - u) + ')');
      txt(w(0), 247, 31, 15);
      tag(u < 0.65 ? w(1) : w(2), 245, 73, 178);
      break;
    }
    case 'bowl': {
      floor(91);
      pet(33 + 88 * u, 91);
      shape(red, 147, 69, 207, 69, 198, 91, 155, 91);
      box(145, 66, 64, 7, ink);
      box(245, 18, 93, 73, bark);
      box(253, 27, 77, 56, cream);
      line(254, 56, 327, 56, bark);
      box(248, 23, 83 * (1 - u) + 1, 63, '#d3a77a', 1);
      txt(id === 'a03' ? w(0) : w(1), 126, 16);
      break;
    }
    case 'scale': {
      line(55, 12, 55, 94);
      for (let j = 0; j < 4; j++) {
        const y = 16 + 25 * j;
        line(47, y, 63, y);
        txt(
          [w(0), w(1), w(2), w(3)][j],
          210,
          y,
          15,
          ink,
          274,
        );
      }
      arrow(10, 16 + 25 * Math.floor(3.99 * u), 44, 16 + 25 * Math.floor(3.99 * u), red);
      break;
    }
    case 'knife': {
      const n = id === 'e05' ? 0 : id === 'e09' ? 1 : id === 'l04' ? 2 : id === 'o05' ? 3 : Math.floor(3.99 * u);
      pose(86, 76, -1.28 * u, () => {
        box(0, -9, 108, 18, sky);
        shape(teal, 91, -9, 119, 0, 91, 9);
      });
      box(57, 66, 134, 28, red);
      dot(85, 80, 8, gold);
      txt(w(0), 143, 80, 16, cream);
      tag(n + 1 + ' · ' + [w(1), w(2), w(3), w(4)][n], 245, 31, 188);
      break;
    }
    case 'prefix': {
      tag(w(0), 176, 28, 86);
      tag(w(1), 101 + 174 * u, 28 + 18 * Math.sin(t * 2), 57, gold, ink);
      tag(w(2), 111 + 8 * Math.sin(t), 81, 46, teal);
      tag(w(3), 177 + 8 * Math.sin(t), 81, 86, teal);
      txt(w(4), 273, 80);
      break;
    }
    case 'market': {
      floor();
      [w(0), w(1), w(2)].forEach((v, j) => {
        const a = 65 + j * 115;
        box(a - 43, 39, 86, 49, [sky, '#ffd2ce', pale][j]);
        shape([ink, red, teal][j], a - 51, 39, a - 39, 16, a + 39, 16, a + 51, 39);
        txt(v, a, 28, 15, cream);
        txt([w(3), w(4), w(5)][j], a, 54);
      });
      tag(w(6), 180 + 115 * u, 78, 85, gold, ink);
      break;
    }
    case 'dragon': {
      floor(94);
      function dragon(a, col) {
        box(a - 25, 52, 51, 39, col, 18);
        shape(col, a - 17, 63, a - 48, 37, a - 48, 74);
        shape(gold, a - 12, 32, a - 21, 13, a - 2, 28);
        dot(a, 43, 21, col);
        box(a + 2, 37, 32, 19, col);
        dot(a + 9, 37, 4, cream);
        dot(a + 10, 37, 2);
        for (const j of [-15, 8]) box(a + j, 83, 12, 11, ink);
      }
      dragon(82, teal);
      if (id === 'e06' || (u > 0.7 && id !== 'o01')) dragon(413 - 157 * x, bark);
      txt(id === 'o02' || id === 'lv01' ? w(0) : u < 0.45 ? w(1) : w(2), 210, 26, 15);
      if (u > 0.5) arrow(173, 50, 122, 52);
      break;
    }
    case 'xray': {
      floor();
      box(30, 51, 71, 36, bark, 17);
      dot(90, 48, 18, bark);
      box(72, 6, 9, 37, bark);
      box(89, 5, 10, 36, bark);
      dot(96, 45, 3);
      dot(28, 67, 9, sky);
      box(21 + 82 * u, 4, 39, 83, '#65cce477', 3);
      txt(w(0), 241, 25, 17);
      tag(u > 0.57 ? w(1) : w(0), 242, 67, 130);
      if (u > 0.57) line(274, 79, 285, 79, gold);
      break;
    }
    case 'train': {
      line(8, 85, 352, 85);
      [w(0), w(1), w(2)].forEach((v, j) => {
        const a = 64 + 116 * j;
        const chosen = j === Math.floor(2.999 * u);
        cart(a, 59, v + (chosen && j ? w(3) : ''), 110, chosen ? teal : ink);
        txt(chosen ? [w(4), w(5), w(5)][j] : [w(4), w(6), w(6)][j], a, 23);
      });
      break;
    }
    case 'ending': {
      tag(w(0), 65, 55, 60);
      c.save();
      c.globalAlpha = 1 - u;
      tag(w(1), 189, 55, 109);
      c.restore();
      tag(w(2), 300 - 180 * u, 55, 48, gold, ink);
      txt(w(3), 181, 91);
      break;
    }
    case 'queue': {
      floor();
      for (let j = 0; j < 5; j++) person(57 + 62 * j, 87, j % 2 ? ink : teal, 0.88);
      if (p < 0.36) {
        c.strokeStyle = teal;
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(180, 61, 165, 42, 0, 0, 2 * Math.PI);
        c.stroke();
      } else lamp(57 + 62 * Math.floor(4.99 * phase(0.35, 1)), 92);
      txt(p < 0.36 ? w(0) : w(1), 180, 12);
      break;
    }
    case 'parcel': {
      floor(93);
      person(37, 92);
      person(81, 92, red);
      cup(157 + 39 * u, 82);
      cup(307 - 46 * u, 82);
      if (u > 0.8) {
        box(171, 62, 118, 31, bark);
        box(225, 62, 10, 31, gold);
        box(169, 60, 122, 6, gold);
      }
      txt(w(0), 60, 22);
      txt(u > 0.8 ? w(1) : w(2), 233, 22);
      break;
    }
    case 'light': {
      const move = phase(0.26, 0.61);
      lamp(56 + 99 * move, 91, 50);
      txt(move > 0.55 ? w(0) : w(1), 55, 64, 20);
      txt(move > 0.55 ? w(2) : w(3), 155, 64, 20);
      txt(w(4), 266, 64, 20);
      line(58 + 107 * move, 80, 76 + 112 * move, 80, red, 4);
      break;
    }
    case 'steps': {
      [w(0), w(1), w(2)].forEach((v, j) => {
        const a = 6 + 116 * j,
          h = 75 - j * 22;
        box(a, h, 114, 108 - h, j === Math.floor(2.999 * u) ? teal : ink, 3);
        txt(v, a + 57, h + 15, 14, cream, 112);
      });
      dot(63 + 232 * u, 65 - 22 * Math.floor(2.999 * u) - 8 * Math.abs(Math.sin(t * 3)), 8, red);
      break;
    }
    case 'lion': {
      pose(89, 43, 0, () => {
        c.scale(1, 1 + 0.045 * Math.sin(10 * t));
        c.translate(0, -43);
        lion(0, 1);
      });
      lion(271, phase(0.12, 0.47));
      txt(w(0), 89, 94);
      txt(w(1), 272, 94);
      break;
    }
    case 'departure': {
      line(0, 90, 360, 90);
      const a = 59 + 395 * phase(0.13, 0.86);
      cart(a, 65, w(0), 82);
      cart(a - 97, 65, '', 95);
      txt(u > 0.9 ? w(1) : w(2), 180, 18, 17);
      box(297, 37, 8, 51, ink);
      box(287, 23, 29, 36, ink);
      dot(301, 36, 7, teal);
      break;
    }
    case 'quote': {
      box(14, 21, 332, 71, pale);
      txt(w(0), 80, 61);
      tag(u < 0.54 ? w(1) : w(2), 178, 61, 79, teal);
      txt(w(3), 281, 61);
      box(35 + 100 * u, 10, 16, 36, gold);
      dot(43 + 100 * u, 20, 4, bark);
      break;
    }
    case 'scratch': {
      road();
      const q = phase(0, 0.43) + phase(0.52, 0.95);
      const a = 239 - 134 * (q > 1 ? q - 1 : q);
      box(a - 49, 56, 105, 23, teal);
      box(a - 27, 36, 58, 25, sky);
      for (const j of [-29, 35]) dot(a + j, 80, 9, ink);
      box(8, 47, 48, 40, bark);
      if (Math.abs(a - 105) < 6) line(55, 63, 67, 58, gold, 3);
      txt(p < 0.5 ? w(0) : w(1), 180, 16);
      break;
    }
    case 'bicycle': {
      road();
      const against = has(/obwohl/i) && (!has(/weil/i) || p > 0.45),
        a = 48 + 249 * (against ? u * 0.65 : u);
      for (let j = 0; j < 3; j++) {
        const d = 100 * j;
        arrow(d + (against ? 90 : 21), 30, d + (against ? 21 : 90), 30, against ? red : teal);
      }
      for (const j of [-24, 24]) wheel(a + j, 73, 15);
      line(a - 24, 73, a, 55);
      line(a, 55, a + 24, 73);
      line(a, 55, a + 5, 43, bark, 6);
      dot(a + 6, 40, 6);
      txt(against ? w(0) : w(1), 180, 12);
      break;
    }
    case 'coupling': {
      line(8, 88, 352, 88);
      cart(56 + 51 * u + 58 * x, 63, w(0), 110, '#285e9b');
      cart(231 + 58 * x, 63, w(1), 124);
      if (u > 0.9) line(160 + 58 * x, 66, 174 + 58 * x, 66);
      txt(w(2), 180, 20);
      break;
    }
    case 'tents': {
      floor();
      for (const a of [55, 302]) {
        shape(teal, a - 44, 87, a, 33, a + 45, 87);
        shape(ink, a - 14, 87, a, 56, a + 15, 87);
        person(a < 100 ? 105 : 254, 86, bark, 0.76);
      }
      line(180, 36, 180, 87, bark, 6);
      pose(180, 32, Math.PI * u, () => {
        line(-57, 0, 57, 0);
        shape(red, 57, -14, 80, 0, 57, 14);
      });
      txt(u < 0.5 ? w(0) : w(1), 180, 11);
      break;
    }
    case 'crank': {
      box(197, 12, 119, 85, bark);
      box(205, 19, 104, 70, ink);
      box(202, 16, 110 * (1 - 0.92 * x), 77, '#d4945b');
      wheel(90, 50, 35);
      line(90, 50, 90 + 29 * Math.sin(6 * t), 50 + 29 * Math.cos(6 * t), red, 6);
      dot(90 + 29 * Math.sin(6 * t), 50 + 29 * Math.cos(6 * t), 7);
      if (x > 0.75) txt(w(0), 261, 54, 17, cream);
      txt(w(1), 90, 97);
      break;
    }
    case 'dance': {
      const q = phase(0.49, 0.81);
      tag(w(0), 68 + 44 * q, 72, 64);
      tag(w(1), 284 - 54 * q, 72, 101);
      tag(w(2), 158, 19 + 53 * u, 57, gold, ink);
      break;
    }
    case 'shadow':
    case 'circus': {
      const same = kind === 'circus' ? w(0) : w(1),
        two = has(/different|another|dass|damit/) && u > 0.6;
      floor();
      person(72, 87);
      if (two) person(284, 87, red);
      if (kind === 'shadow') shape('#11364d45', 69, 87, 88, 87, 255 - 130 * x, 64, 224 - 130 * x, 62);
      lamp(72, 96, 49);
      if (two) lamp(284, 96, 48);
      txt(same, 72, 17);
      tag(
        two ? (kind === 'circus' ? w(2) : w(3)) : kind === 'circus' ? w(4) : w(5),
        177,
        55,
        108,
      );
      break;
    }
    case 'relative': {
      tag(w(0), 67, 53, 99);
      tag(w(1), 294, 53, 96);
      if (u < 0.55) arrow(166, 53, 126, 53);
      else arrow(202, 53, 238, 53);
      tag(u > 0.85 ? w(2) : w(3), 180, 53, 51, gold, ink);
      txt(w(4), 67, 89);
      txt(w(5), 291, 89);
      break;
    }
    case 'leash':
    case 'parrot': {
      floor(94);
      const bird = kind === 'parrot';
      if (bird) {
        box(204, 74, 104, 7, bark);
        line(256, 76, 256, 94, bark);
        box(238, 32, 38, 42, teal, 18);
        dot(264, 32, 16, red);
        dot(268, 28, 3);
        shape(gold, 279, 30, 296, 38 + 6 * Math.sin(7 * t), 275, 42);
        arrow(236, 49, 160, 49);
        tag(w(0), 86, 48, 129);
        txt(w(1), 86, 79);
      } else {
        person(47, 92);
        person(311, 92, red);
        pet(175, 94, true);
        const side = id === 'e05' || id === 'd01' || id === 'o01' ? 0 : u;
        line(61 + 263 * side, 71, 189, 79, bark, 3);
        tag(side < 0.85 ? w(2) : w(3), 180, 22, 177);
      }
      break;
    }
    case 'rope': {
      box(15, 27, 331, 58, pale);
      txt(w(0), 95, 53);
      txt(w(1), 206, 53);
      txt(w(2), 295, 53);
      c.strokeStyle = bark;
      c.lineWidth = 3;
      c.beginPath();
      c.ellipse(180 + 26 * u, 53, 161 - 111 * u, 35 - 13 * u, 0, 0, 2 * Math.PI);
      c.stroke();
      line(341 - 85 * u, 53, 350, 100, bark, 3);
      txt(u < 0.67 ? w(3) : w(4), 180, 95);
      break;
    }
    case 'pair': {
      const pair = has(/entweder/i)
        ? [w(0), w(1)]
        : has(/teils/i)
          ? [w(2), w(2)]
          : has(/je …|desto/i)
            ? [w(3), w(4)]
            : [w(5), w(6)];
      tag(pair[0], 76, 53, 120);
      line(135, 53, 223, 53, teal);
      box(220, 35, 128, 36, gold);
      if (p < 0.48) box(224, 39, 120, 28, cream);
      else tag(pair[1], 284, 53, 120);
      break;
    }
    case 'advert': {
      home(54, 98);
      for (let j = 0; j < 25; j++) {
        let a = (j * 23) % 107,
          b = (j * 33 + p * 200) % 90;
        line(a, b, a - 3, b + 8, '#5c99bd', 2);
      }
      const loc = has(/überall|nirgends/);
      tag(p < 0.48 ? w(0) : w(1), 230, 20, 136, p < 0.48 ? teal : red);
      txt(loc ? w(2) : w(3), loc ? 170 : 282, 66);
      pose(loc ? 282 : 160, 66, 0, () => {
        c.scale(1, Math.max(0.03, Math.abs(Math.cos(t))));
        tag(loc ? (p < 0.5 ? w(4) : w(5)) : p < 0.5 ? w(6) : w(7), 0, 0, 98);
      });
      break;
    }
    case 'fog': {
      floor();
      cup(67, 88);
      const reveal = id === 'l11' || id === 'e24';
      box(228, 48, 60, 40, bark, 20);
      dot(257, 41, 28, bark);
      for (const j of [-11, 11]) dot(257 + j, 36, 3);
      dot(257, 49, 10, '#ffe1b8');
      dot(257, 45, 4);
      c.save();
      c.globalAlpha = reveal ? 1 - u : 1;
      for (let j = 0; j < 6; j++) dot(205 + 19 * j, 50 + 10 * Math.sin(t * 2 + j), 37, '#b9d9e1');
      c.restore();
      tag(reveal && u > 0.7 ? w(0) : w(1), 137, 30, 92);
      break;
    }
    case 'bee': {
      const ahead = id === 'e15' || id === 'e18';
      tag(ahead ? w(0) : w(1), 75, 76, 119);
      tag(ahead ? w(2) : w(3), 264, 76, 163);
      const a = 247 + (ahead ? 0 : -170 * u);
      if (!ahead || u < 0.92) {
        dot(a - 9, 17, 11, sky);
        dot(a + 9, 17, 11, sky);
        tag(w(3), a, 33, 41, gold, ink);
        arrow(a, 48, a, 61);
      }
      break;
    }
    case 'noun': {
      const neg = id === 'e20';
      tag(neg ? w(0) : w(1), 124, 54, 181, gold, ink);
      pose(276, 54, 0, () => {
        c.scale(1, Math.max(0.03, Math.abs(Math.cos(t))));
        tag(neg ? w(2) : p < 0.5 ? w(3) : w(4), 0, 0, 97);
      });
      if (neg) txt(w(5), 124, 20, 15, red);
      break;
    }
    case 'beam': {
      box(0, 83, 360, 25, sky);
      shape(cream, 28, 85, 39, 24, 62, 24, 74, 85);
      box(37, 35, 29, 50, red, 2);
      box(30, 20, 42, 16, ink);
      shape(red, 28, 20, 51, 4, 74, 20);
      dot(52, 28, 6, gold);
      const a = 89 - 32 * u;
      shape('#f2bd3b88', 54, 28, 306, a - 24, 306, a + 13);
      tag(id === 'e11' ? w(0) : id === 'a01' ? w(1) : w(2), 135, 23, 76);
      tag(id === 'e11' ? w(3) : w(4), 266, 57, 151, teal);
      break;
    }
    case 'voice': {
      const warm = id === 'h02' || /doch|ja schon/.test(words);
      dot(22, 19, 7, red);
      txt(w(0), 57, 19, 12, red);
      dot(84, 62, 34, warm ? gold : sky);
      dot(73, 53, 3);
      dot(95, 53, 3);
      c.beginPath();
      c.moveTo(69, 70);
      c.quadraticCurveTo(84, warm ? 88 : 70, 99, 70);
      c.strokeStyle = ink;
      c.lineWidth = 3;
      c.stroke();
      for (let j = 0; j < 17; j++) {
        let h = 5 + (warm ? 16 : 6) * Math.abs(Math.sin(12 * t + j * 0.71));
        line(142 + 12 * j, 42 - h, 142 + 12 * j, 42 + h, warm ? teal : ink, 6);
      }
      txt(warm ? w(1) : w(2), 235, 87, 17);
      break;
    }
    case 'comma': {
      box(9, 8, 342, 92, '#f3e1b8');
      box(302, 14, 38, 28, cream, 2);
      dot(321, 28, 9, teal);
      const q =
        id === 'e01' || id === 'a01' || id === 'h01' ? 0 : id === 'h02' ? phase(0.05, 0.39) : phase(0.32, 0.66);
      txt(q < 0.5 ? w(0) : w(1), 158, 25, 15, teal);
      txt(w(2), 44, 58);
      txt(w(3), 102, 58);
      txt(w(4), 176, 58);
      txt(w(5), 284, 58, 15, ink, 115);
      txt(',', 123 - 51 * q, 58 - 21 * Math.sin(Math.PI * q), 26, red);
      if (q > 0.5) txt(',', 224, 58, 26, red);
      line(21 + 111 * q, 79, 67 + 152 * q, 79, teal, 4);
      break;
    }
    default:
      return false;             // a drawing this player does not know: the film goes on without it
  }
  return true;
}
