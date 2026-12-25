'use strict';
// The opening film of a chapter (grammatik/grammatik.js, openingHTML and mountOpening): a short video in a section of its
// own above the hero scene. Its recording and its words come with the chapter's private cues, never from this repository.
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), src = fs.readFileSync(path.join(ROOT, 'grammatik', 'grammatik.js'), 'utf8');
const entries = [...src.matchAll(/^ {2}(\d+): \{(?:(?!^ {2}\d+: \{)[\s\S])*?opening: (\{[^}]*\})/gm)].map((m) => ({ n: +m[1], o: Function('return ' + m[2])(), text: m[0] }));

test('every opening film has a poster, a length and its words in every page language', () => {
  assert.ok(entries.length > 0);
  const window = {}; Function('window', fs.readFileSync(path.join(ROOT, 'js', 'lesson-help.js'), 'utf8')).call(window, window);
  const help = Object.values(window).find((x) => x && x.UI), fixed = ['Zuerst ansehen', 'Danach: Animation mit Übungen', 'Film ansehen', 'Lädt …', 'Weiter zur Animation', 'Weiter zum Kapitel', 'Noch einmal', 'Der Film lädt gerade nicht. Tippe, um es noch einmal zu versuchen.'];
  for (const { n, o, text } of entries) {
    // it leads into a hero scene and names it, or stands alone before a chapter that has no scene yet
    assert.equal(/hero: true/.test(text), !!(o.next && o.nextText), n + ': next and nextText go with a hero scene');
    if (!o.next) assert.ok(!/btn:|card:/.test(text), n + ': no scene, so no button that opens one');
    assert.ok(fs.existsSync(path.join(ROOT, o.poster)), n + ': ' + o.poster); assert.ok(o.seconds > 0 && o.seconds < 90, n + ': seconds');
    for (const lang of ['en', 'fr', 'sw']) for (const k of [...fixed, o.title, o.text, ...(o.next ? [o.next, o.nextText] : [])]) assert.ok(help.UI[lang][k], `${n}: ${lang}: ${k}`);
  }
});
const walk = (d, at = '') => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name), at + e.name + '/') : [at + e.name]));
test('it comes before the scene, plays inline, and no voice or film lies in the repository', () => {
  assert.ok(src.indexOf('${openingHTML(c)}${heroOf(c) ? `<div class="gr-scene" data-werk-hero') > 0);
  assert.match(src, /<video [^>]*playsinline/);
  // (since k415 a film may have figures in its own clothes, .riv, and small sounds without a voice in snd/; the next test
  // allows only those its manifest names)
  assert.deepEqual(walk(path.join(ROOT, 'assets', 'film')).filter((f) => !/\.(webp|json|riv)$|(^|\/)snd\/[a-z]+\.mp3$/.test(f)), []);
});
test("a film's own art: every file its manifest names is there, and nothing else", () => {
  const dir = path.join(ROOT, 'assets', 'film');
  for (const base of fs.readdirSync(dir)) {
    if (!fs.existsSync(path.join(dir, base, 'art.json'))) { assert.deepEqual(fs.readdirSync(path.join(dir, base)), ['opening.webp'], base); continue; }   // an opening film alone
    const a = JSON.parse(fs.readFileSync(path.join(dir, base, 'art.json'), 'utf8')), named = [...Object.values(a.pictures), ...Object.values(a.things), ...Object.values(a.sets).flatMap((s) => Object.values(s.items))].flatMap((e) => [e.file, e.wheels && e.wheels.file]).concat(Object.values(a.clothes || {}), Object.values(a.sounds || {})).filter(Boolean);
    assert.deepEqual(walk(path.join(dir, base)).filter((f) => !['art.json', 'opening.webp'].includes(f)).sort(), [...new Set(named)].sort(), base);
  }
});

// The opening's own code with stand-ins for the page: what the phone's sound is held by, and when it is let go.
test('the opening lets go of the phone\'s sound at its end and, inside the same tap, when the lesson starts', async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), a = src.indexOf('function mountOpening(c) {'), code = src.slice(a, src.indexOf('let heroCleanup', a));
  const el = () => { const on = {}; return { hidden: false, textContent: 'Film ansehen', innerHTML: '', classList: { add() {}, remove() {}, toggle() {} }, addEventListener(k, f, o) { (on[k] = on[k] || []).push([f, o]); }, fire(k, e = {}) { for (const x of [...(on[k] || [])]) { if (x[1] && x[1].once) on[k].splice(on[k].indexOf(x), 1); x[0](e); } } }; };
  const video = Object.assign(el(), { attr: null, currentTime: 0, paused: true, ended: false, controls: false, loads: 0, getAttribute() { return this.attr; }, removeAttribute() { this.attr = null; }, load() { this.loads++; this.currentTime = 0; this.ended = false; },
    play() { this.paused = this.ended = false; return Promise.resolve(); }, pause() { this.paused = true; } });
  Object.defineProperty(video, 'src', { set(v) { this.attr = v; }, get() { return this.attr || ''; } });
  const start = el(), end = Object.assign(el(), { hidden: true }), cap = el(), label = el(), again = el(), next = el(), told = []; start.querySelector = () => label;
  const parts = { video, '[data-open-play]': start, '.gr-open-end': end, '.gr-open-cap': cap, '[data-open-again]': again, '[data-open-next]': next }, box = { querySelector: (q) => parts[q] };
  const document = { querySelector: (q) => (q.startsWith('[data-opening') ? box : q === 'iframe[data-hero]' ? { contentWindow: { postMessage: (m) => told.push(m.type) } } : null) };
  const off = Function('document', 'filmAudio', 'fetch', 'URL', 'Blob', 'U', 'H', 'location', 'navigator', code + ';return mountOpening({ n: 408 })')(document,
    async () => ({ 'k408-opening|film|-': { url: 'x' }, 'k408-opening|data|-': { say: '{"lines":[]}' } }), async () => ({ ok: true, headers: { get: () => 0 }, body: new Blob(['x']).stream() }), { createObjectURL: () => 'blob:film', revokeObjectURL() {} }, Blob, (s) => s, (s) => s, { origin: 'o' }, {});
  await sleep(30); assert.equal(video.attr, 'blob:film', 'loaded with the page');
  start.onclick(); await sleep(0); assert.equal(video.paused, false); assert.deepEqual(told, ['werkstatt-pause'], 'a lesson that plays stands still: one film at a time'); assert.equal(start.hidden, true);
  // stopped halfway by the lesson: let go at once; the next start goes on from there
  video.currentTime = 7; box.pauseOpening(); assert.equal(video.attr, null); assert.equal(video.loads, 1); assert.equal(video.paused, true); assert.equal(start.hidden, false, 'its button is back');
  start.onclick(); assert.equal(video.attr, 'blob:film'); video.fire('loadedmetadata'); assert.equal(video.currentTime, 7);
  // its end: let go without the lesson's help; "Noch einmal" starts at the beginning
  video.currentTime = 19; video.ended = video.paused = true; video.fire('ended'); assert.equal(end.hidden, false); await sleep(700); assert.equal(video.attr, null); assert.equal(start.hidden, true);
  again.onclick(); assert.equal(video.attr, 'blob:film'); video.fire('loadedmetadata'); assert.equal(video.currentTime, 0); assert.equal(end.hidden, true);
  video.ended = true; video.fire('ended'); again.onclick(); await sleep(700); assert.equal(video.attr, 'blob:film', 'a quick second start is not cut off'); off();
  const stage = fs.readFileSync(path.join(ROOT, 'grammatik', 'buehne', 'stage.js'), 'utf8');
  assert.match(stage, /parent\.document\.querySelector\('\[data-opening\]'\)\?\.pauseOpening\?\.\(\)/); assert.match(stage, /closest\('#goWatch, #goTry[^']*'\)\) quiet\(\);.*\}, true\);/, 'before the lesson\'s own handler');
});
