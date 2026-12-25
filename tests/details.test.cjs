'use strict';
// The small drawings under the picture (grammatik/buehne/details.js, detailbilder.js) and long sentences on a phone (satzband.js).
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const art = read('grammatik/buehne/detailbilder.js'), kinds = [...art.matchAll(/^ {4}case '([a-z]+)':/gm)].map((m) => m[1]);
const paint = vm.runInNewContext(art.replace(/export /g, '') + ';paint');
// a drawing surface that only keeps the books: every number is a number, every save has its restore
function surface() {
  const t = { depth: 0, words: [], bad: [] };
  const num = (k, a) => { for (const x of a) if (typeof x === 'number' && !Number.isFinite(x)) t.bad.push(k); };
  t.c = new Proxy({}, { get: (o, k) => k in o ? o[k] : (...a) => { num(k, a); if (k === 'save') t.depth++; if (k === 'restore') t.depth--; if (k === 'fillText') t.words.push(String(a[0])); }, set: (o, k, v) => { o[k] = v; return true; } });
  return t;
}

test('every drawing draws at every moment of a line, with and without its words', () => {
  assert.ok(kinds.length > 50); assert.equal(new Set(kinds).size, kinds.length);
  for (const kind of kinds) for (const id of ['e01', 'e05', 'e16', 'h02', 'l02']) for (const p of [0, 0.2, 0.5, 0.8, 1]) for (const words of [undefined, Array.from({ length: 12 }, (_, i) => 'W' + i)]) {
    const t = surface(); assert.equal(paint(t.c, kind, id, p, 'obwohl, weil und ueberall', words), true, kind); assert.equal(t.depth, 0, kind); assert.deepEqual(t.bad, [], kind);
    assert.ok(!t.words.includes('undefined'), kind);
  }
});

test('a drawing this player does not know leaves the film alone', () => { assert.equal(paint(surface().c, 'later', 'e01', 0.5, ''), false); });

test('the words of the drawings come from the private film, not from this file', () => {
  const drawings = art.slice(art.indexOf('switch (kind)')).replace(/case '[a-z]+'/g, '').replace(/[!=]== '\w+'/g, '').replace(/has\(\/[^\n]*?\/i?\)/g, '');
  const shown = [...drawings.matchAll(/'([^'\n]*)'/g)].map((m) => m[1]).filter((w) => /\p{L}{2}/u.test(w) && !/^#|^rgba/.test(w));
  assert.deepEqual(shown, []);
});

test('only a page that asks for drawings gets them: no other film changes its look', () => {
  assert.match(read('grammatik/buehne/szene.js'), /if \(details\) createDetails\(/);
  const css = read('grammatik/buehne/stage.css').split('the films with small drawings')[1].split('\n').slice(1).filter(Boolean);
  for (const l of css) assert.match(l, /^\.details |^#stage > #detail/, l);
});

/* ---------- a long sentence ---------- */
function strip(have, need, readable) {
  // the row is `need(k)` px wide in one line at the size k; in a second line it always fits
  const cls = new Set(), row = { k: 1, classList: { add: (x) => cls.add(x), remove: (x) => cls.delete(x), contains: (x) => cls.has(x) }, style: { setProperty: (n, v) => { row.k = +v; } }, parentElement: { clientWidth: have + 6 }, get scrollWidth() { return cls.has('wrap') ? have : Math.max(have, need * row.k); } };
  const src = read('grammatik/buehne/satzband.js'), body = src.slice(src.indexOf('  function fit() {'), src.indexOf('  function flip('));
  vm.runInNewContext(`(function (root, row, readable) { ${body} fit(); })`)({ id: '' }, row, readable); return { k: row.k, wrap: cls.has('wrap') };
}
test('a sentence keeps one line while it fits, and takes a second one instead of running out of the picture', () => {
  assert.deepEqual(strip(330, 300, 0), { k: 1, wrap: false });
  const small = strip(330, 480, 0); assert.equal(small.wrap, false); assert.ok(small.k < 0.7);     // films that are out: as before while it fits
  assert.deepEqual(strip(330, 700, 0), { k: 1, wrap: true });
  assert.deepEqual(strip(330, 480, 0.8), { k: 1, wrap: true });                                    // films with drawings: before the words get small
  assert.equal(strip(330, 380, 0.8).wrap, false);
});
