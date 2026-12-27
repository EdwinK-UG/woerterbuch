'use strict';
// Willkommen in Seedorf (grammatik/seedorf/): the walk-in world of the vocabulary topic "Person" (201).
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), DIR = path.join(ROOT, 'grammatik', 'seedorf'), read = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');
const app = fs.readFileSync(path.join(ROOT, 'grammatik', 'grammatik.js'), 'utf8'), code = fs.readdirSync(DIR).filter((f) => f.endsWith('.js'));

test('the topic opens the world from a card, in a frame that the ✕, Escape and the browser\'s back close', () => {
  const block = /const WELTEN = \{[\s\S]*?\n\};/.exec(app)[0], W = Function(block + ' return WELTEN;')();
  for (const [n, w] of Object.entries(W)) {
    assert.ok(new RegExp(`\\[${n}, '`).test(app), n + ' is a topic'); assert.ok(fs.existsSync(path.join(ROOT, w.src.split('?')[0]))); assert.ok(fs.existsSync(path.join(ROOT, w.bild)));
    for (const k of ['text', 'btn', 'note']) assert.equal(w[k].filter(Boolean).length, 2, k + ' in German and English');
  }
  assert.match(app, /\$\{weltCard\(c\)\}/); assert.match(app, /closest\('\[data-welt\]'\)/); assert.match(app, /addEventListener\('hashchange', close\)/);
  assert.match(read('start.js'), /werkstatt-close/); assert.match(read('index.html'), /id="zurueck"/);
});
test('one version for the whole world: a page never mixes old and new files', () => {
  const v = /seedorf\/index\.html\?v=(\w+)/.exec(app)[1], seen = new Set([v]);
  for (const f of [...code, 'index.html']) for (const m of read(f).matchAll(/\.(?:js|css)\?(\w+)["']/g)) seen.add(m[1]);
  assert.deepEqual([...seen], [v]); assert.match(read('welt.js'), new RegExp(`const V = '${v}'`));
});
test('every picture, font and player it names is there', () => {
  const A = path.join(ROOT, 'assets', 'seedorf');
  for (const f of ['lib/rive.js', 'lib/three.min.js', 'schrift/fraunces.woff2', 'schrift/inter.woff2', 'schrift/caveat.woff2', 'karte.webp']) assert.ok(fs.existsSync(path.join(A, f)), f);
  const named = new Set(); for (const f of code) for (const m of read(f).matchAll(/\$\{ORT\}((?:bild|spiel)\/\w+\.\w+)/g)) named.add(m[1]);
  for (const f of code) for (const m of read(f).matchAll(/ORT \+ '((?:bild|spiel)\/\w+\.\w+)'/g)) named.add(m[1]);
  for (const f of code) assert.doesNotMatch(read(f), /(?<!ORT \+ )['"](?:bild|spiel|klang|leute|lib|schrift)\/\w+\.(?:webp|png|woff2)/, f + ': a picture without its folder');
  assert.ok(named.size > 1); for (const f of named) assert.ok(fs.existsSync(path.join(A, f)), f);
});
test('no sentence, voice or person of the topic lies in the repository', () => {
  const start = read('start.js'); assert.match(start, /worte\.json/); assert.ok(!fs.existsSync(path.join(DIR, 'woerter.js')));
  for (const f of code) assert.doesNotMatch(read(f), /„|"riv"|base64,/, f);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [e.name]));
  assert.deepEqual(walk(path.join(ROOT, 'assets', 'seedorf')).filter((f) => !/\.(webp|png|woff2|js)$/.test(f)), []);
});
