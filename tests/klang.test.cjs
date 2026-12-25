'use strict';
// A film's own sounds (grammatik/buehne/klang.js): they never touch the phone's sound before the learner starts the film,
// and nothing plays while the film stands still, whatever stopped it. No real sound and no browser: stand-ins.
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const settle = () => new Promise((r) => setTimeout(r, 5));

function setup() {
  const on = {}, doc = {}, t = { on, doc, asked: 0, sources: [], sfx: { muted: false }, small: [] };
  const audio = { currentTime: 0, destination: {}, createGain: () => ({ gain: { value: 1 }, connect() {} }), decodeAudioData: (b, ok) => ok({ duration: 8, name: b.name }),
    createBufferSource: () => { const s = { on: false, connect(g) { s.g = g; }, start() { s.on = true; }, stop() { s.on = false; if (s.onended) s.onended(); } }; t.sources.push(s); return s; } };
  const document = { hidden: false, addEventListener: (k, f) => { doc[k] = f; } }; t.document = document;
  const context = vm.createContext({ document, URL, location: { origin: 'here' }, addEventListener: (k, f) => { on[k] = f; }, sfx: t.sfx, play: { pop: () => t.small.push('pop') }, audioContext: () => { t.asked++; return audio; }, fetch: () => { throw Error('the test brings its own files'); } });
  const code = read('grammatik/buehne/klang.js').replace(/^import .*$/m, '').replace('import.meta.url', "'https://x.test/grammatik/buehne/klang.js'").replace(/export /g, '');
  t.S = { mode: 'idle', paused: false, muted: false, gen: 0, line: null, lines: { sounds: { voegel: 'snd/voegel.mp3', pfiff: 'snd/pfiff.mp3' } } }; t.B = { S: t.S, onFrame: [] };
  t.klang = vm.runInContext(code + ';({ createKlang })', context).createKlang(t.B, 'k1', { load: async (f) => ({ name: f, slice() { return this; } }) });
  let now = 0; t.frames = async (n) => { for (let i = 0; i < n; i++) { if (!document.hidden) t.B.onFrame.forEach((f) => f(now += 0.016, t.S.paused ? 0 : 0.016)); if (i % 20 === 0) await settle(); } await settle(); };
  t.playing = () => t.sources.filter((s) => s.on);
  t.go = async () => { t.S.mode = 'watch'; t.klang.amb({ voegel: 0.6 }); await t.frames(2); await t.frames(200); };
  return t;
}

test('before the start tap nothing touches the sound of the phone', async () => {
  const t = setup(); t.klang.preload(); t.klang.amb({ voegel: 0.6 }); t.klang.sfx('pfiff'); await t.frames(30);
  assert.equal(t.asked, 0); assert.equal(t.sources.length, 0);
  t.S.mode = 'watch'; await t.frames(200); assert.equal(t.playing().length, 1, 'the bed set for the first picture starts with the film');
});

test('a bed goes on under the scene, softer under a voice, and ends with its step', async () => {
  const t = setup(); await t.go(); const [bed] = t.playing(); assert.equal(bed.loop, true); assert.ok(Math.abs(bed.g.gain.value - 0.6) < 0.05);
  t.S.line = { id: 'a' }; await t.frames(200); assert.ok(Math.abs(bed.g.gain.value - 0.3) < 0.05);
  t.klang.amb({ voegel: 0 }); await t.frames(300); assert.equal(t.playing().length, 0);
});

for (const [what, stop, go] of [
  ['pause, also the box that offers the sound', (t) => { t.S.paused = true; }, (t) => { t.S.paused = false; }],
  ['mute', (t) => { t.S.muted = true; }, (t) => { t.S.muted = false; }],
  ['the end of the film', (t) => { t.S.mode = 'idle'; }, (t) => { t.S.mode = 'watch'; }],
  ['another tab', (t) => { t.document.hidden = true; t.doc.visibilitychange(); }, (t) => { t.document.hidden = false; t.doc.visibilitychange(); }],
  ['the opening film', (t) => t.on.message({ origin: 'here', data: { type: 'werkstatt-pause' } }), (t) => t.doc.click()]]) {
  test(`nothing sounds during ${what}, and the bed comes back`, async () => {
    const t = setup(); await t.go(); t.klang.sfx('pfiff'); await settle(); assert.equal(t.playing().length, 2);
    stop(t); await t.frames(60); assert.equal(t.playing().length, 0); t.klang.sfx('pfiff'); await t.frames(60); assert.equal(t.playing().length, 0);
    go(t); await t.frames(200); assert.equal(t.playing().length, 1);
  });
}

test('a new scene ends the sounds of the last one', async () => {
  const t = setup(); await t.go(); t.klang.sfx('pfiff:0.5'); await settle(); t.S.gen++; t.klang.stop(); await t.frames(300); assert.equal(t.playing().length, 0);
});

test('other names are the small sounds every scene has', () => { const t = setup(); t.S.mode = 'watch'; t.klang.sfx('pop'); assert.deepEqual(t.small, ['pop']); });
