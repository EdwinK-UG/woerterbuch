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
// (`cast`: the drawn movements of a film with the 3D cast, since k417r)
test("a film's own art: every file its manifest names is there, and nothing else", () => {
  const dir = path.join(ROOT, 'assets', 'film');
  for (const base of fs.readdirSync(dir)) {
    if (!fs.existsSync(path.join(dir, base, 'art.json'))) { assert.deepEqual(fs.readdirSync(path.join(dir, base)), ['opening.webp'], base); continue; }   // an opening film alone
    const a = JSON.parse(fs.readFileSync(path.join(dir, base, 'art.json'), 'utf8')), named = [...Object.values(a.pictures), ...Object.values(a.things), ...Object.values(a.sets).flatMap((s) => Object.values(s.items))].flatMap((e) => [e.file, e.wheels && e.wheels.file]).concat(Object.values(a.clothes || {}), Object.values(a.sounds || {}), Object.values(a.cast || {})).filter(Boolean);
    assert.deepEqual(walk(path.join(dir, base)).filter((f) => !['art.json', 'opening.webp'].includes(f)).sort(), [...new Set(named)].sort(), base);
  }
});

// The safety net: a browser that could not play the film while it loads gets the complete file (`now`: it is here already).
const complete = (code, now) => {
  const a = 'direct = true;', b = 'box.loaded = info()'; assert.ok(code.includes(a) && code.includes(b));
  code = code.replace(a, 'direct = false;'); return now ? code.replace(b, 'box.loaded = load()') : code;
};

// The opening's own code with stand-ins for the page: what the phone's sound is held by, and when it is let go.
test('the opening lets go of the phone\'s sound at its end and, inside the same tap, when the lesson starts', { timeout: 10000 }, async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), a = src.indexOf('function mountOpening(c) {'), code = complete(src.slice(a, src.indexOf('let heroCleanup', a)), true);
  const el = () => { const on = {}; return { removeEventListener() {}, hidden: false, textContent: 'Film ansehen', innerHTML: '', classList: { add() {}, remove() {}, toggle() {} }, addEventListener(k, f, o) { (on[k] = on[k] || []).push([f, o]); }, fire(k, e = {}) { for (const x of [...(on[k] || [])]) { if (x[1] && x[1].once) on[k].splice(on[k].indexOf(x), 1); x[0](e); } } }; };
  const video = Object.assign(el(), { attr: null, currentTime: 0, paused: true, ended: false, controls: false, loads: 0, hasAttribute() { return this.attr !== null; }, removeAttribute() { this.attr = null; }, load() { this.loads++; this.currentTime = 0; this.ended = false; },
    play() { this.paused = this.ended = false; this.currentTime += 0.1; return Promise.resolve(); }, pause() { this.paused = true; } });
  let markLoaded;
  const loaded = new Promise(resolve => { markLoaded = resolve; });
  Object.defineProperty(video, 'src', { set(v) { this.attr = v; markLoaded(); }, get() { return this.attr || ''; } });
  const start = el(), end = Object.assign(el(), { hidden: true }), cap = el(), label = el(), again = el(), next = el(), told = []; start.querySelector = () => label;
  const parts = { video, '[data-open-play]': start, '.gr-open-end': end, '.gr-open-cap': cap, '[data-open-again]': again, '[data-open-next]': next }, box = { querySelector: (q) => parts[q] };
  const document = { querySelector: (q) => (q.startsWith('[data-opening') ? box : q === 'iframe[data-hero]' ? { contentWindow: { postMessage: (m) => told.push(m.type) } } : null) };
  const off = Function('document', 'filmAudio', 'fetch', 'URL', 'Blob', 'U', 'H', 'location', 'navigator', code + ';return mountOpening({ n: 408 })')(document,
    async () => ({ 'k408-opening|film|-': { url: 'x' }, 'k408-opening|data|-': { say: '{"lines":[]}' } }), async () => ({ ok: true, headers: { get: () => 0 }, body: new Blob(['x']).stream() }), { createObjectURL: () => 'blob:film', revokeObjectURL() {} }, Blob, (s) => s, (s) => s, { origin: 'o' }, {});
  await loaded; assert.equal(video.attr, 'blob:film', 'loaded with the page');
  start.onclick(); await sleep(0); assert.equal(video.paused, false); assert.deepEqual(told, ['werkstatt-pause'], 'a lesson that plays stands still: one film at a time'); assert.equal(start.hidden, true);
  // stopped halfway by the lesson: let go at once; the next start goes on from there
  video.currentTime = 7; box.pauseOpening(); assert.equal(video.attr, null); assert.equal(video.loads, 1); assert.equal(video.paused, true); assert.equal(start.hidden, false, 'its button is back');
  start.onclick(); assert.equal(video.attr, 'blob:film'); video.fire('loadedmetadata'); assert.equal(video.currentTime, 7);
  // its end: let go without the lesson's help; "Noch einmal" starts at the beginning
  video.currentTime = 19; video.ended = video.paused = true; video.fire('ended'); assert.equal(end.hidden, false); await sleep(700); assert.equal(video.attr, null); assert.equal(start.hidden, true);
  again.onclick(); assert.equal(video.attr, 'blob:film'); video.fire('loadedmetadata'); assert.equal(video.currentTime, 0.1); assert.equal(end.hidden, true);
  video.ended = true; video.fire('ended'); again.onclick(); await sleep(700); assert.equal(video.attr, 'blob:film', 'a quick second start is not cut off'); off();
  const stage = fs.readFileSync(path.join(ROOT, 'grammatik', 'buehne', 'stage.js'), 'utf8');
  assert.match(stage, /parent\.document\.querySelector\('\[data-opening\]'\)\?\.pauseOpening\?\.\(\)/); assert.match(stage, /closest\('#goWatch, #goTry[^']*'\)\) quiet\(\);.*\}, true\);/, 'before the lesson\'s own handler');
});

// Exercise mobile startup independently of the machine's codecs or private recordings.
async function openingPlayer(t, options = {}) {
  const { JSDOM } = require('jsdom');
  const { window: w } = new JSDOM(`<section data-opening="439">
    <video playsinline></video><p class="gr-open-cap"></p>
    <button data-open-play><span class="gr-open-label">Film ansehen</span></button>
    <div class="gr-open-end" hidden><button data-open-again></button><button data-open-next></button></div>
  </section>`);
  const box = w.document.querySelector('section'), video = box.querySelector('video'), button = box.querySelector('[data-open-play]');
  const cap = box.querySelector('p'), bytes = Uint8Array.of(0, 1, 255, 127, 128), revoked = [], requests = [];
  const cues = { 'k439-opening|film|-': { url: 'test' }, 'k439-opening|data|-': { say: '{"lines":[{"at":0,"to":2,"text":"Hallo!"}]}' } };
  const fetch = async url => {
    requests.push(url);
    if (options.download) await options.download;
    return new Response(bytes);
  };
  const urls = { createObjectURL: () => 'blob:opening', revokeObjectURL: url => revoked.push(url) };
  video.pause = video.load = () => {};
  Object.defineProperty(video, 'paused', { value: false });
  const advance = () => { video.currentTime += 0.2; video.dispatchEvent(new w.Event('timeupdate')); };
  const k = src.indexOf('function mountOpening(c) {'), part = src.slice(k, src.indexOf('let heroCleanup', k)), code = options.direct ? part : complete(part, !options.saveData);
  const off = Function('document', 'filmAudio', 'fetch', 'URL', 'Blob', 'U', 'H', 'location', 'navigator', 'FileReader', code + ';return mountOpening({n:439})')(
    w.document, async () => cues, fetch, urls, w.Blob, x => x, x => x, w.location, { connection: { saveData: !!options.saveData } }, options.reader || w.FileReader);
  t.after(() => { off(); w.close(); });
  await new Promise(resolve => setImmediate(resolve));
  return { video, button, box, cap, bytes, revoked, requests, advance, fire: type => video.dispatchEvent(new w.Event(type)) };
}

test('a failed blob starts once from the same MP4 bytes, with captions and no second download', async t => {
  const { video, button, cap, bytes, revoked, requests, advance, fire } = await openingPlayer(t);
  let plays = 0;
  video.play = () => {
    if (++plays === 1) {
      fire('error'); // WebKit may report both failures for the same start.
      return Promise.reject(new DOMException('Cannot play', 'NotSupportedError'));
    }
    fire('playing'); advance();
    return Promise.resolve();
  };
  const starting = button.onclick();
  button.click();
  await starting;
  assert.equal(plays, 2);
  assert.equal(video.src, 'data:video/mp4;base64,' + Buffer.from(bytes).toString('base64'));
  assert.deepEqual(requests, ['test']);
  assert.deepEqual(revoked, ['blob:opening']);
  assert.equal(button.hidden, true);
  video.currentTime = 1; fire('timeupdate');
  assert.equal(cap.textContent, 'Hallo!');
  assert.ok(cap.classList.contains('on'));
  fire('pause'); assert.ok(!cap.classList.contains('on'));
  fire('playing'); assert.ok(cap.classList.contains('on'));
});

test('a Safari gesture restriction leaves play available for a direct tap', async t => {
  const { video, button, requests, advance } = await openingPlayer(t);
  let plays = 0;
  video.play = async () => { if (++plays === 1) throw new DOMException('Tap again', 'NotAllowedError'); advance(); };
  await button.onclick();
  assert.equal(plays, 1);
  assert.equal(button.hidden, false);
  assert.ok(!button.classList.contains('busy'));
  assert.equal(video.src, 'blob:opening');
  const retry = button.onclick();
  assert.equal(plays, 2, 'play is called within the gesture');
  await retry;
  assert.equal(button.hidden, true);
  assert.equal(requests.length, 1);
});

test('moving to the animation cancels a pending opening recovery', async t => {
  let reader, plays = 0;
  class PendingReader {
    readAsDataURL() { reader = this; }
    abort() { this.onabort(); }
  }
  const { video, button, box } = await openingPlayer(t, { reader: PendingReader });
  video.play = async () => { plays++; throw new Error('unsupported'); };
  const pending = button.onclick();
  await new Promise(resolve => setImmediate(resolve));
  assert.ok(reader);
  box.pauseOpening();
  await pending;
  assert.equal(plays, 1);
  assert.ok(!video.hasAttribute('src'));
  assert.equal(button.textContent, 'Film ansehen');
  assert.equal(button.hidden, false);
});

test('a stalled start retries once, then offers a manual retry if neither source works', async t => {
  const { video, button, requests, advance } = await openingPlayer(t);
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let plays = 0;
  video.play = () => ++plays === 1 ? new Promise(() => {}) : Promise.reject(new Error('unsupported'));
  const pending = button.onclick();
  t.mock.timers.tick(8000);
  await pending;
  assert.equal(plays, 2);
  assert.equal(requests.length, 1);
  assert.equal(button.hidden, false);
  assert.match(button.textContent, /noch einmal/);
  assert.ok(!video.hasAttribute('src'));
  const next = Promise.withResolvers();
  video.play = () => next.promise;
  const retry = button.onclick();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(requests.length, 2);
  advance(); next.resolve(); await retry;
  assert.ok(button.hidden);
});

test('one tap starts the same unmuted player after a slow download, even after the gesture expires', async t => {
  const download = Promise.withResolvers(), start = Promise.withResolvers();
  const { video, button, requests, advance } = await openingPlayer(t, { download: download.promise });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  let tapping = true, plays = 0;
  video.play = () => {
    plays++;
    if (!tapping) throw new DOMException('Gesture expired', 'NotAllowedError');
    return start.promise;
  };
  const playing = button.onclick();
  tapping = false;
  assert.equal(plays, 1, 'the actual playback request runs inside the tap');
  assert.equal(video.muted, false);
  assert.equal(video.preload, 'auto');
  button.click();
  t.mock.timers.tick(15000);
  assert.ok(button.classList.contains('busy'), 'network time does not count against the decoder timeout');
  assert.equal(video.querySelector('source'), null);
  download.resolve();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(video.querySelector('source').src, 'blob:opening');
  assert.ok(!video.hasAttribute('src'), 'assigning src directly would cancel the original play request');
  advance(); start.resolve(); await playing;
  assert.equal(plays, 1);
  assert.equal(requests.length, 1);
  assert.ok(button.hidden);
});

test('the animation cancels an early tap in data saving mode without any later playback', async t => {
  const { video, button, box, requests, advance } = await openingPlayer(t, { saveData: true });
  const pending = Promise.withResolvers();
  let plays = 0, pauses = 0;
  video.play = () => { plays++; return pending.promise; };
  video.pause = () => { pauses++; pending.reject(new DOMException('Cancelled', 'AbortError')); };
  assert.equal(requests.length, 0);
  const first = button.onclick(); button.click(); box.pauseOpening();
  await first;
  assert.equal(requests.length, 1);
  assert.equal(plays, 1);
  assert.equal(pauses, 1);
  assert.ok(!video.hasAttribute('src') && !video.querySelector('source'));
  video.play = async () => { plays++; advance(); };
  await button.onclick();
  assert.equal(plays, 2);
  assert.equal(requests.length, 1);
  assert.equal(video.src, 'blob:opening');
});

test('a failed source after an early tap recovers on the same element and detaches on handoff', async t => {
  const { video, button, box, requests, advance } = await openingPlayer(t, { saveData: true });
  const pending = Promise.withResolvers();
  let plays = 0;
  video.play = () => {
    if (++plays === 1) return pending.promise;
    advance(); return Promise.resolve();
  };
  const playing = button.onclick();
  await new Promise(resolve => setImmediate(resolve));
  video.querySelector('source').dispatchEvent(new video.ownerDocument.defaultView.Event('error'));
  pending.reject(new DOMException('Source rejected', 'NotSupportedError'));
  await playing;
  assert.equal(plays, 2);
  assert.equal(requests.length, 1);
  assert.ok(video.src.startsWith('data:video/mp4;'));
  assert.ok(!video.querySelector('source'));
  assert.ok(button.hidden);
  box.pauseOpening();
  assert.ok(!video.hasAttribute('src'));
});

test('a decode error at time zero still recovers after WebKit reported playing', async t => {
  const { video, button, advance, fire } = await openingPlayer(t);
  let plays = 0;
  video.play = async () => {
    fire('playing');
    if (++plays === 2) advance();
  };
  const pending = button.onclick();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(video.currentTime, 0);
  fire('error');
  await pending;
  assert.equal(plays, 2);
  assert.ok(button.hidden);
});

test('a decoder failing just after startup switches sources without losing the position', async t => {
  const { video, button, advance, requests, fire } = await openingPlayer(t);
  let plays = 0;
  video.play = async () => {
    if (++plays === 2) {
      video.currentTime = 0;
      fire('loadedmetadata');
    }
    advance();
  };
  await button.onclick();
  const position = video.currentTime;
  assert.ok(position > 0);
  await video.onerror();
  assert.ok(video.currentTime > position);
  assert.equal(plays, 2);
  assert.equal(requests.length, 1);
  assert.ok(button.hidden);
});

test('the film plays from its address while it loads: nothing is downloaded before the tap, or twice', async t => {
  const { video, button, cap, requests, advance, box, fire } = await openingPlayer(t, { direct: true });
  const start = Promise.withResolvers(); let plays = 0;
  assert.ok(!video.hasAttribute('src') && !video.querySelector('source'), 'the page alone loads no film');
  video.play = () => { plays++; return start.promise; };
  const playing = button.onclick();
  assert.equal(plays, 1, 'asked for inside the tap');
  await new Promise(resolve => setImmediate(resolve));
  assert.match(video.querySelector('source').src, /test$/);
  assert.equal(video.querySelector('source').type, 'video/mp4');
  advance(); start.resolve(); await playing;
  assert.ok(button.hidden); assert.deepEqual(requests, []);
  video.currentTime = 1; fire('timeupdate'); assert.equal(cap.textContent, 'Hallo!');
  // stopped by the lesson, then on from the same place
  box.pauseOpening(); assert.ok(!video.querySelector('source')); assert.equal(button.hidden, false);
  video.play = async () => { plays++; advance(); };
  const again = button.onclick(); await new Promise(resolve => setImmediate(resolve));
  video.currentTime = 0; fire('loadedmetadata'); assert.equal(video.currentTime, 1);
  advance(); await again; assert.equal(plays >= 2, true); assert.deepEqual(requests, []);
});

test('a browser that cannot play it while it loads gets the complete file once, on the same tap', async t => {
  const { video, button, requests, advance } = await openingPlayer(t, { direct: true });
  const pending = Promise.withResolvers(); let plays = 0;
  video.play = () => { if (++plays === 1) return pending.promise; advance(); return Promise.resolve(); };
  const playing = button.onclick(); await new Promise(resolve => setImmediate(resolve));
  video.querySelector('source').dispatchEvent(new video.ownerDocument.defaultView.Event('error'));
  pending.reject(new DOMException('no', 'NotSupportedError')); await playing;
  assert.deepEqual(requests, ['test']); assert.equal(video.src, 'blob:opening');
  assert.ok(!video.querySelector('source')); assert.ok(button.hidden);
});
