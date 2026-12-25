'use strict';
// Loading the characters (grammatik/buehne/figuren.js): failed downloads are tried again, a film waits for its
// characters, and the learner sees a message with a retry button instead of an empty film. No network: the engine,
// fetch and the drawing are stand-ins. The same cases in a real browser: tools/figuren-check.cjs.
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const { JSDOM } = require('jsdom');
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TEXT = { msg: 'not loading', again: 'try again', loading: 'loading' };

function setup({ fetch = async () => ({ ok: true, arrayBuffer: async () => new ArrayBuffer(8) }), engine = async () => ({ lib: true }), pauses = [5, 5], slow = 1000 } = {}) {
  const dom = new JSDOM('<div id="stage"></div>'), w = dom.window, calls = [];
  const context = vm.createContext({ window: w, document: w.document, addEventListener: w.addEventListener.bind(w), console: { warn() {} }, setTimeout, clearTimeout,
    fetch: (src, o) => { calls.push({ src, o }); return fetch(src, calls.length, o); } });
  const M = vm.runInContext(read('grammatik/buehne/figuren.js').replace(/export /g, '') + ';({ createJob, createFiguren, loadEngine, makeRive, HOSTS })', context);
  const box = w.document.getElementById('stage');
  return { M, w, calls, box, F: M.createFiguren({ box, text: TEXT, engine, pauses, slow }), note: () => box.querySelector('#nofig'), button: () => box.querySelector('#nofig button') };
}

test('a normal load: one try each, no message', async () => {
  let engines = 0; const t = setup({ engine: async () => { engines++; return 'lib'; } }), made = [];
  for (const k of ['liv', 'max']) t.F.add(k, k + '.riv', async (lib, buffer) => { made.push([k, lib, buffer.byteLength]); return k; });
  await t.F.wait(['liv', 'max']);
  assert.equal(engines, 1, 'the figures share one engine'); assert.equal(t.calls.length, 2);
  assert.ok(t.calls.every((c) => !c.o.cache), 'the browser cache is used as before');
  assert.deepEqual(made, [['liv', 'lib', 8], ['max', 'lib', 8]]); assert.equal(t.note(), null);
});

test('a failed engine is not remembered: it is tried again and the film starts without a message', async () => {
  const tries = [], t = setup({ engine: async (n) => { tries.push(n); if (n < 2) throw Error('offline'); return 'lib'; } });
  t.F.add('liv', 'liv.riv', async () => 'liv');
  await t.F.wait(['liv']);
  assert.deepEqual(tries, [0, 1, 2]); assert.equal(t.note(), null);
});

test('a lasting failure: the wait goes on, the message and its button show, and trying again continues the film', async () => {
  let up = false, n = 0; const t = setup({ engine: async () => { n++; if (!up) throw Error('offline'); return 'lib'; } });
  t.F.add('liv', 'liv.riv', async () => 'liv');
  let ready = false; const w = t.F.wait(['liv']).then(() => { ready = true; });
  await sleep(80);
  assert.equal(n, 3, 'a few tries, then no more'); assert.equal(ready, false, 'no film without its characters');
  assert.equal(t.note().querySelector('[role="alert"]').textContent, TEXT.msg);
  assert.equal(t.button().textContent, TEXT.again); assert.equal(t.button().disabled, false);
  t.button().click(); assert.equal(t.button().disabled, true); assert.equal(t.button().textContent, TEXT.loading);
  await sleep(80); assert.equal(n, 6); assert.equal(t.button().disabled, false, 'still down: the button is back'); assert.equal(ready, false);
  up = true; t.button().click(); await w;
  assert.equal(ready, true); assert.equal(t.note(), null, 'the message is gone');
});

test('when the connection comes back, the film goes on without a tap', async () => {
  let up = false; const t = setup({ engine: async () => { if (!up) throw Error('offline'); return 'lib'; } });
  t.F.add('liv', 'liv.riv', async () => 'liv'); const w = t.F.wait(['liv']);
  await sleep(80); assert.ok(t.note());
  up = true; t.w.dispatchEvent(new t.w.Event('online')); await w; assert.equal(t.note(), null);
});

test('a hanging download gets the message; whichever try finishes first counts', async () => {
  const open = [], t = setup({ slow: 30, engine: () => new Promise((ok) => open.push(ok)) }), libs = [];
  t.F.add('liv', 'liv.riv', async (lib) => { libs.push(lib); return 'liv'; }); const w = t.F.wait(['liv']);
  await sleep(60); assert.equal(open.length, 1); assert.equal(t.button().disabled, false, 'a hang is noticed');
  t.button().click(); await sleep(5); assert.equal(open.length, 2, 'the new try does not wait for the old one');
  open[0]('first'); await w; assert.equal(t.note(), null, 'the slow download was not thrown away');
  open[1]('second'); await sleep(10); assert.deepEqual(libs, ['first'], 'the figure is drawn once, by one engine');
});

test('a missing or damaged figure file is fetched again, past the browser cache', async () => {
  const t = setup({ fetch: async (src, k) => (k === 1 ? { ok: false, status: 503 } : { ok: true, arrayBuffer: async () => new ArrayBuffer(k) }) });
  t.F.add('liv', 'liv.riv', async (lib, b) => { if (b.byteLength === 2) throw Error('damaged'); return b.byteLength; });
  await t.F.wait(['liv']);
  assert.equal(t.calls.length, 3); assert.deepEqual(t.calls.slice(1).map((c) => c.o.cache), ['reload', 'reload']);
});

test('only a figure the film waits for brings the message; it is tried again when its act begins', async () => {
  let up = false; const t = setup({ fetch: async (src) => (up || src === 'liv.riv' ? { ok: true, arrayBuffer: async () => new ArrayBuffer(8) } : { ok: false, status: 503 }) });
  t.F.add('liv', 'liv.riv', async () => 'liv'); t.F.add('max', 'max.riv', async () => 'max');
  await t.F.wait(['liv']); await sleep(80); assert.equal(t.note(), null, 'Max is not needed yet');
  const n = t.calls.length, w = t.F.wait(['liv', 'max']); await sleep(80);
  assert.ok(t.calls.length > n, 'tried again at once'); assert.ok(t.note());
  up = true; t.button().click(); await w; assert.equal(t.note(), null);
});

test('jumping elsewhere stops the wait and takes its message away', async () => {
  let gone = false; const t = setup({ engine: async () => { throw Error('offline'); } });
  t.F.add('liv', 'liv.riv', async () => 'liv');
  const w = t.F.wait(['liv'], () => { if (gone) throw Error('jump'); }); await sleep(80); assert.ok(t.note());
  gone = true; await assert.rejects(w, /jump/); assert.equal(t.note(), null);
});

test('the engine: each try is a fresh copy, the servers take turns, and wasm failures count', async () => {
  const t = setup(), wasm = [], results = [(ok) => ok(), (ok, bad) => bad(Error('wasm'))], doc = t.w.document;
  const run = async (n, event, answer) => {
    const p = t.M.loadEngine(n), s = doc.head.querySelector('script:last-of-type'), src = s.src;
    t.w.rive = { n, RuntimeLoader: { setWasmUrl: (u) => wasm.push(u), awaitInstance: () => new Promise(answer || results[0]) } };
    s.dispatchEvent(new t.w.Event(event)); return { src, p };
  };
  const a = await run(0, 'load'); assert.equal((await a.p).n, 0); assert.equal(a.src, t.M.HOSTS[0] + 'rive.js'); assert.deepEqual(wasm, [], 'the first try is Rive\'s own');
  const b = await run(1, 'load'); assert.equal((await b.p).n, 1); assert.equal(b.src, t.M.HOSTS[1] + 'rive.js'); assert.deepEqual(wasm, [t.M.HOSTS[0] + 'rive.wasm']);
  await assert.rejects((await run(2, 'error')).p); await assert.rejects((await run(2, 'load', results[1])).p, /wasm/);
  assert.ok(t.M.HOSTS.every((h) => h.endsWith('/@rive-app/canvas@2.49.0/')), 'both servers: the pinned version');
});

test('a figure that cannot be drawn is cleaned up and reported, never taken as loaded', async () => {
  const t = setup(); let cleaned = 0, loaded = 0;
  const lib = (good) => ({ Rive: class { constructor(o) { this.o = o; setTimeout(() => (good ? o.onLoad() : o.onLoadError({ data: 'no artboard' })), 1); } cleanup() { cleaned++; } } });
  await assert.rejects(t.M.makeRive(lib(false), { artboard: 'C01 3q' }, () => loaded++), /no artboard/); assert.deepEqual([cleaned, loaded], [1, 0]);
  const r = await t.M.makeRive(lib(true), { artboard: 'C01 3q' }, () => loaded++); assert.equal(r.o.stateMachines, 'Character'); assert.deepEqual([cleaned, loaded], [1, 1]);
});

test('both players use the shared loader, wait for it, and the pages preload the first server\'s engine', () => {
  const stage = read('grammatik/buehne/stage.js'), dorf = read('grammatik/dorf/main.js');
  for (const [f, src] of [['stage.js', stage], ['dorf/main.js', dorf]]) {
    assert.match(src, /figuren\.add\(key, (?:clothes\[key\] \|\| )?RIV_DIR/, f); assert.match(src, /await figuren\.wait\(/, f);
    assert.doesNotMatch(src, /createElement\('script'\)|riveReady|window\.rive/, f + ': no loader of its own');
  }
  assert.match(stage, /await figuren\.wait\(\[keys\[0\]\]\);\n\s*\$\('goWatch'\)\.disabled = false/, 'the start buttons wait too');
  assert.match(stage, /await figuren\.wait\(ks, check\); while \(ks\.some\(\(k\) => !A\[k\]\.clean\)\)/);
  const { HOSTS } = setup().M;
  for (const p of ['klammer', 'jagd', 'angaben', 'sprechen', 'dorf']) assert.ok(read(`grammatik/${p}/index.html`).includes(`href="${HOSTS[0]}rive.js" as="script" crossorigin`), p);
});
