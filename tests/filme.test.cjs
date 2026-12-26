'use strict';
// grammatik/filme/: one page for the B2 films that need nothing but the shared stage, named in filme.js and in WERKSTATT.
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const table = async () => (await import('../grammatik/filme/filme.js')).FILME;
const g = src('grammatik/grammatik.js'), block = g.slice(g.indexOf('/* B2 films on the shared page */'), g.indexOf('/* end of the B2 films */'));

test('every film on the shared page has a chapter that opens it, under the same title', async () => {
  const films = await table(), named = Object.fromEntries([...block.matchAll(/^ {2}\[(\d+), '((?:[^'\\]|\\.)*)'\],$/gm)].map((m) => [m[1], m[2].replace(/\\'/g, "'")]));
  assert.deepEqual(named, Object.fromEntries(Object.entries(films).map(([n, f]) => [n, f[2]])));
  const sets = [...src('grammatik/buehne/szene.js').split('const SETS = {')[1].split('};')[0].matchAll(/(\w+):/g)].map((m) => m[1]), cast = [...src('grammatik/buehne/stage.js').split('export const CAST')[1].split('};')[0].matchAll(/^ {2}([a-z]+):/gm)].map((m) => m[1]);
  for (const [n, [set, who, title, story, more = {}]] of Object.entries(films)) {
    const dir = path.join(ROOT, 'assets/film', more.base || 'none'), art = more.art ? JSON.parse(fs.readFileSync(path.join(dir, 'art.json'), 'utf8')) : {}, places = [...sets, ...Object.keys(art.sets || {})];
    if (more.base) assert.match(more.base, new RegExp('^k' + n + '[a-z]$'), n + ': base');
    for (const s of [set, ...(more.sets || [])]) assert.ok(places.includes(s), n + ': set ' + s);
    for (const e of [...Object.values(art.pictures || {}), ...Object.values(art.things || {}), ...Object.values(art.sets || {}).flatMap((s) => Object.values(s.items))]) if (e.file) assert.ok(fs.existsSync(path.join(dir, e.file)), n + ': ' + e.file);
    for (const c of more.clothes || []) assert.ok(fs.existsSync(path.join(dir, c + '.riv')), n + ': ' + c + '.riv'); for (const w of who.split(' ')) assert.ok(cast.includes(w), n + ': ' + w); assert.ok(title && /[.?!]$/.test(story), n); }
});
test('a chapter that had a scene before its film keeps the button to it', () => {
  const W = new Function("const WERKSTATT = { 94: { wand: ['w', 'x'], exercises: true, vrm: true, btn: ['wand', 'wand-sparkles', 'Zauberstab'], card: ['a', 'b', []] } };" + block + 'return WERKSTATT;')();
  for (const [n, w] of Object.entries(W)) { if (!w.film) continue; assert.equal(w.btn[0], 'film', n); assert.match(w.film[0], new RegExp(`^grammatik/filme/index\\.html\\?v=\\w+&film=${n}$`)); assert.ok(w.hero && w.audio && w.inline, n); assert.equal(!!w.extra, n === '94', n); }
  assert.deepEqual(W[94].wand, ['w', 'x']); if (W[94].film) assert.deepEqual(W[94].extra, ['wand', 'wand-sparkles', 'Zauberstab']);
  assert.match(g, /b = w && \(w\.hero \? w\.extra : w\.btn\)/);
});
test('the private scene of each film names the same place and people', async (t) => {
  const films = await table(), dir = path.join(ROOT, '.local', 'scenes'); let n = 0;
  for (const [k, [set, who]] of Object.entries(films)) { const f = path.join(dir, `k${k}-en-long`, 'lines.json'); if (!fs.existsSync(f)) continue; const d = JSON.parse(fs.readFileSync(f, 'utf8')); n++; assert.equal(d.set, set, k); assert.deepEqual(d.cast, who.split(' '), k); }
  if (!n) t.skip('no private scene files on this machine');
});
