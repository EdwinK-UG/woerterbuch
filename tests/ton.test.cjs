'use strict';
// The voices of the animated scenes (grammatik/buehne/ton.js): an iPhone may refuse a line's sound, hold it back or stop
// it. The film then stops and offers to turn the sound on; it never plays on silently. No real sound and no browser:
// the players, the box and the film's pause are stand-ins.
const { test: run } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const test = (name, fn) => run(name, { timeout: 5000 }, fn);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const LIMITS = { stuck: 60, slow: 200, still: 60, off: 20, again: 5, idle: 30, wait: 60 };
class Jump extends Error {}

// phone(pl, tap): what play() does: '' plays, 'hang' never answers, else the name of the error. tap: inside a tap
function setup({ fetch, phone = () => '', session = { type: 'auto' }, micPage = false } = {}) {
  const t = { S: { paused: false, muted: false, gen: 0 }, tap: false, log: [], box: null, types: [] };
  class Player {
    constructor() { this.src = ''; this.currentTime = 0; this.paused = true; this.ended = false; this.error = null; this.readyState = 4; this.unlocked = false; }
    play() {
      const r = phone(this, t.tap, t); t.log.push([this.src, r || 'plays', t.tap]);
      if (t.tap) this.unlocked = true;
      if (!r) { this.paused = this.ended = false; return Promise.resolve(); }
      if (r === 'later') { this.paused = false; return new Promise((ok) => { this.yes = ok; }); }
      if (r === 'hang') { this.paused = false; return new Promise((_, no) => { this.no = no; }); }
      return Promise.reject(Object.assign(Error(r), { name: r }));
    }
    pause() { this.paused = true; if (this.no) { this.no(Object.assign(Error('paused'), { name: 'AbortError' })); this.no = null; } }
    says() { this.currentTime += 0.1; }
    ends() { this.ended = this.paused = true; }
  }
  const node = () => ({ textContent: '', onclick: null });
  const document = { createElement: () => { const p = node(), b = [node(), node()]; return { id: '', innerHTML: '', querySelector: () => p, querySelectorAll: () => b, p, b, remove() { t.box = null; } }; } };
  const nav = session ? { audioSession: { get type() { return session.type; }, set type(v) { t.types.push(v); session.type = v; } } } : {};
  t.revoked = [];
  const context = vm.createContext({ document, navigator: nav, Audio: Player, fetch, AbortController,
    URL: { createObjectURL: blob => blob.url || 'silence', revokeObjectURL: url => t.revoked.push(url) }, Blob: class {}, performance, setTimeout, clearTimeout, Date, addEventListener: (k, f) => { t['on' + k] = f; } });
  const { createTon, recordingOrder } = vm.runInContext(read('grammatik/buehne/ton.js').replace(/export /g, '') + ';({ createTon, recordingOrder })', context);
  t.recordingOrder = recordingOrder;
  const setPaused = (p) => { t.S.paused = p; t.ton.toggle(p); };
  t.setPaused = setPaused;
  t.born = []; const make = () => { t.born.push(t.tap); return new Player(); };
  t.ton = createTon({ make, box: { appendChild(el) { t.box = el; } }, text: { msg: 'no sound', on: 'on', without: 'without' }, limits: LIMITS, session: !micPage,
    paused: () => t.S.paused, setPaused, muted: () => t.S.muted, mute: () => { t.S.muted = true; t.ton.stop(); } });
  t.press = (f) => { t.tap = true; try { f(); } finally { t.tap = false; } };
  // one line, as the stage's say(): starts the clips, then asks every frame whether the line is over
  t.say = async (...urls) => {
    const gen = t.S.gen, t0 = Date.now(), live = () => { if (gen !== t.S.gen) throw new Jump(); if (Date.now() - t0 > 3000) throw Error('the line never ends'); };
    const heard = await t.ton.play(urls, { live, resumed: async () => { while (t.S.paused) { await sleep(2); live(); } } });
    if (!heard.length) return 'read';
    while (t.S.paused || !t.ton.over()) { await sleep(5); live(); }
    t.ton.done(); return 'heard';
  };
  t.jump = () => { t.S.gen++; t.ton.stop(); };
  t.start = () => t.press(() => t.ton.unlock());
  return t;
}
// an iPhone: a player that never played inside a tap may not start
const iphone = (pl, tap) => (tap || pl.unlocked ? '' : 'NotAllowedError');
const settled = async (p) => { let r = 'open'; p.then((v) => { r = v; }, (e) => { r = e; }); await sleep(0); return r; };

test('the start tap wakes both players, and every line is heard without a box', async () => {
  const t = setup({ phone: iphone }); t.start();
  assert.deepEqual(t.log, [['silence', 'plays', true], ['silence', 'plays', true]]);
  assert.deepEqual(t.born, [false, false, true, true], 'made afresh inside the tap'); t.start(); assert.equal(t.born.length, 4, 'once'); t.log.length = 0;
  for (const u of ['a.mp3', 'b.mp3']) { const line = t.say(u); await sleep(15); assert.equal(t.ton.playing[0].src, u); assert.equal(t.box, null); t.ton.playing[0].ends(); assert.equal(await line, 'heard'); }
  const two = t.say('c.mp3', 'd.mp3'); await sleep(15); assert.equal(t.ton.playing.length, 2, 'two voices at once'); t.ton.playing.forEach((p) => p.ends()); assert.equal(await two, 'heard');
});

test('the first line waits until the silent start is through', async () => {
  const t = setup({ phone: (pl) => (pl.src === 'silence' ? 'later' : '') });
  t.start(); const line = t.say('a.mp3'); await sleep(20);
  assert.ok(t.log.every((x) => x[0] === 'silence'), 'the line has not replaced it');
  t.ton.players.forEach((p) => p.yes()); await sleep(10); assert.equal(t.ton.players[0].src, 'a.mp3'); t.ton.players[0].ends(); assert.equal(await line, 'heard');
});

test('a voice resumes at the stored offset and the next cue starts at zero', async () => {
  const t = setup(); t.start();
  const playback = { live() {}, resumed: async () => {} };
  const [clip] = await t.ton.play(['marked-line.mp3'], { ...playback, offset: 1.237 });
  assert.equal(clip.currentTime, 1.237);
  const [next] = await t.ton.play(['next-line.mp3'], playback);
  assert.equal(next.currentTime, 0);
  t.ton.stop();
});

test('a refused line stops the film with a button; the tap brings the same line back', async () => {
  let no = true; const t = setup({ phone: (pl, tap) => (pl.src === 'silence' ? '' : no && !tap ? 'NotAllowedError' : '') }); t.start();
  const line = t.say('a.mp3'); await sleep(30);
  assert.ok(t.box, 'the box'); assert.equal(t.box.p.textContent, 'no sound'); assert.equal(t.S.paused, true, 'the film stands still'); assert.equal(await settled(line), 'open', 'it does not go on silently');
  no = false; t.press(() => t.box.b[0].onclick());
  assert.deepEqual(t.log.filter((x) => x[2] && x[0] === 'a.mp3'), [['a.mp3', 'plays', true]], 'the line itself starts inside the tap');
  await sleep(15); assert.equal(t.box, null); assert.equal(t.S.paused, false); assert.equal(t.ton.playing[0].src, 'a.mp3');
  t.ton.playing[0].ends(); assert.equal(await line, 'heard');
});

test('the play button works like the box, and a phone that still refuses is asked again', async () => {
  let no = true; const t = setup({ phone: (pl) => (pl.src !== 'silence' && no ? 'NotAllowedError' : '') }); t.start();
  const line = t.say('a.mp3'); await sleep(30); t.press(() => t.setPaused(false)); await sleep(30);
  assert.ok(t.box, 'asked again'); no = false; t.press(() => t.setPaused(false)); await sleep(15); assert.equal(t.box, null); t.ton.playing[0].ends(); assert.equal(await line, 'heard');
});

test('"without sound" and the mute button go on with reading time', async () => {
  const t = setup({ phone: (pl) => (pl.src === 'silence' ? '' : 'NotAllowedError') }); t.start();
  const line = t.say('a.mp3'); await sleep(30); t.press(() => t.box.b[1].onclick());
  assert.equal(await line, 'read'); assert.equal(t.S.muted, true); assert.equal(t.S.paused, false); assert.equal(t.box, null);
});

test('muting in the middle of a line ends it, as before', async () => {
  const t = setup(); t.start(); const line = t.say('a.mp3'); await sleep(15);
  t.S.muted = true; t.ton.stop(); assert.equal(await line, 'heard'); assert.equal(t.S.paused, false);
});

test('a start that never answers: with the sound here the box comes, a slow download first gets its time', async () => {
  let hang = true; const t = setup({ phone: (pl) => (pl.src !== 'silence' && hang ? 'hang' : '') }); t.start();
  let line = t.say('a.mp3'); await sleep(140); assert.ok(t.box, 'the phone holds the sound back'); hang = false; t.press(() => t.box.b[0].onclick()); await sleep(15); t.ton.playing[0].ends(); assert.equal(await line, 'heard');
  hang = true; t.ton.players.forEach((p) => { p.readyState = 0; }); line = t.say('b.mp3'); await sleep(140); assert.equal(t.box, null, 'still loading'); await sleep(160); assert.ok(t.box);
  t.jump(); await assert.rejects(line, Jump); assert.equal(t.box, null, 'a jump takes the box away'); assert.equal(t.S.paused, false);
});

test('a broken download is tried again, then offered once, then read; later lines are heard', async () => {
  const bad = new Set(['a.mp3', 'b.mp3']), t = setup({ phone: (pl) => (bad.has(pl.src) ? 'NotSupportedError' : '') }); t.start();
  const a = t.say('a.mp3'); await sleep(60); assert.equal(t.log.filter((x) => x[0] === 'a.mp3').length, 2); assert.ok(t.box);
  t.press(() => t.box.b[0].onclick()); assert.equal(await a, 'read'); assert.equal(t.box, null);
  assert.equal(await t.say('b.mp3'), 'read', 'the next missing one does not stop the film again');
  const c = t.say('c.mp3'); await sleep(15); t.ton.playing[0].ends(); assert.equal(await c, 'heard');
});

test('one of two voices missing: after one offer the other is heard', async () => {
  const t = setup({ phone: (pl) => (pl.src === 'a.mp3' ? 'NotSupportedError' : '') }); t.start();
  const line = t.say('a.mp3', 'b.mp3'); await sleep(60); t.press(() => t.box.b[0].onclick()); await sleep(30);
  assert.equal(t.ton.playing.map((p) => p.src).join(), 'b.mp3'); t.ton.playing[0].ends(); assert.equal(await line, 'heard');
});

test('a voice that stops on its own (a call, another film) stops the film and goes on from the same place', async () => {
  const t = setup(); t.start(); const line = t.say('a.mp3'); await sleep(15); const pl = t.ton.playing[0]; pl.says(); await sleep(10);
  pl.paused = true; await sleep(80); assert.ok(t.box); assert.equal(t.S.paused, true); assert.equal(await settled(line), 'open');
  t.press(() => t.box.b[0].onclick()); await sleep(10); assert.equal(pl.currentTime, 0.1, 'not from the start'); assert.equal(pl.paused, false); pl.ends(); assert.equal(await line, 'heard');
});

test('a voice that says it plays but never moves is started afresh', async () => {
  const t = setup(); t.start(); const line = t.say('a.mp3'); await sleep(200); assert.ok(t.box);
  const pl = t.ton.playing[0]; pl.src = ''; t.press(() => t.box.b[0].onclick()); assert.equal(pl.src, 'a.mp3', 'loaded again'); pl.ends(); assert.equal(await line, 'heard');
});

test('pausing and going on: while a line loads it is not lost, and a line that was over is not said twice', async () => {
  let hang = true; const t = setup({ phone: (pl) => (pl.src !== 'silence' && hang ? 'hang' : '') }); t.start();
  const line = t.say('a.mp3'); await sleep(15); t.setPaused(true); await sleep(20); assert.equal(t.box, null, 'the learner paused: no message'); assert.equal(await settled(line), 'open');
  hang = false; t.press(() => t.setPaused(false)); await sleep(15); const pl = t.ton.playing[0]; assert.equal(pl.paused, false);
  pl.ends(); t.setPaused(true); const n = t.log.length; t.setPaused(false); assert.equal(t.log.length, n); assert.equal(await line, 'heard');
});

test('the phone is told that a film plays, and gets its own choice back when no line is due', async () => {
  const t = setup(); t.start(); const line = t.say('a.mp3'); await sleep(50); assert.equal(t.types.at(-1), 'playback', 'all through a line');
  t.ton.playing[0].ends(); await line; await sleep(60); assert.equal(t.types.at(-1), 'auto');
  const m = setup({ micPage: true }); m.start(); assert.deepEqual(m.types, [], 'a page with the microphone keeps the phone’s choice');
  const old = setup({ session: null }); old.start(); const l = old.say('a.mp3'); await sleep(10); old.ton.playing[0].ends(); assert.equal(await l, 'heard');
});

test('every scene page loads this player: the stage and the village use it, and no line swallows a refusal', () => {
  for (const f of ['grammatik/buehne/stage.js', 'grammatik/dorf/main.js']) {
    const s = read(f); assert.match(s, /createTon\(/); assert.match(s, /await until\(ton\.over, gen\)/); assert.match(s, /ton\.unlock\(\); \$\('start'\)/); assert.match(s, /ton\.toggle\(p\)/);
    assert.doesNotMatch(s, /new Audio\(/); assert.doesNotMatch(s, /pl\.play\(\)/);
  }
  assert.match(read('grammatik/sprechen/main.js'), /tag: 'speak'/); assert.match(read('grammatik/buehne/stage.js'), /session: tag !== 'speak'/);
  // a changed stage reaches phones only under a new address: every page and module asks for the same one
  const pages = fs.readdirSync(path.join(ROOT, 'grammatik')).map((d) => `grammatik/${d}/index.html`).filter((f) => fs.existsSync(path.join(ROOT, f)) && read(f).includes('buehne/stage.js'));
  const v = new Set([...pages, 'grammatik/buehne/szene.js', 'grammatik/sprechen/main.js'].flatMap((f) => [...read(f).matchAll(/stage\.js\?v=(\d+)/g)].map((m) => m[1])));
  assert.equal(v.size, 1, 'one version of the stage: ' + [...v]);
});


test('preparation follows spoken lines, including bubble dialogue, ignoring cues without audio', () => {
  const { recordingOrder } = setup();
  const audio = new Map([['b', 'two'], ['a', 'one'], ['c', 'three']]);
  const acts = [
    { beats: [[{ wait: 1 }, { say: 'intro' }], [{ say: { id: 'a' } }]] },
    { beats: [[{ line: { id: 'b' } }], [{ say: 'c' }], [{ say: 'a' }]] },
  ];
  assert.deepEqual(Array.from(recordingOrder(acts, audio)), ['a', 'b', 'c', 'a']);
});

test('a prepared voice plays from its bytes once, and a jump releases its URL', async () => {
  const requests = [];
  const t = setup({ phone: iphone, fetch: async url => {
    requests.push(url);
    return { ok: true, blob: async () => ({ size: 4, url: 'blob:' + url }) };
  } });
  await t.ton.prepare('a.mp3');
  t.start();
  await t.ton.prepare('a.mp3');
  const line = t.say('a.mp3');
  await sleep(20);
  assert.deepEqual(requests, ['a.mp3']);
  assert.equal(t.ton.playing[0].src, 'blob:a.mp3');
  assert.deepEqual(t.revoked, []);
  t.jump();
  await assert.rejects(line, Jump);
  assert.deepEqual(t.revoked, ['blob:a.mp3']);
});

test('a hanging prefetch holds up play only for a moment, and a rejected blob retries the original URL', async () => {
  let pending;
  const t = setup({
    phone: pl => pl.src === 'blob:bad' ? 'NotSupportedError' : '',
    fetch: async (url, { signal }) => {
      if (url === 'slow') { pending = signal; return new Promise(() => {}); }
      return { ok: true, blob: async () => ({ size: 4, url: 'blob:bad' }) };
    },
  });
  t.ton.prepare('slow');
  t.start();
  const options = { live() {}, resumed() {} };
  const [first] = await t.ton.play(['slow'], options);
  assert.equal(first.src, 'slow');
  assert.ok(pending.aborted);
  await t.ton.prepare('retry');
  const [next] = await t.ton.play(['retry'], options);
  assert.equal(next.src, 'retry');
  assert.deepEqual(t.revoked, ['blob:bad']);
  t.ton.stop();
});

test('a line that is nearly here is waited for, not downloaded a second time; the next ones stay ready', async () => {
  const asked = [], open = new Map();
  const t = setup({ phone: iphone, fetch: (url, { signal }) => {
    asked.push(url); signal.addEventListener('abort', () => asked.push('no ' + url));
    return new Promise((ok) => open.set(url, () => ok({ ok: true, blob: async () => ({ size: 4, url: 'blob:' + url }) })));
  } });
  const ready = t.ton.prepare(['a', 'b', 'c']); open.get('b')(); t.start();
  const line = t.say('a'); await sleep(15); assert.equal(t.ton.playing[0].src, 'silence', 'not played half loaded');
  open.get('a')(); await sleep(10); assert.equal(t.ton.playing[0].src, 'blob:a');
  t.ton.prepare(['b', 'c', 'd']); assert.deepEqual(asked.slice(0, 3), ['a', 'b', 'c']); assert.equal(asked.filter((x) => x === 'b').length, 1, 'once');
  t.ton.playing[0].ends(); assert.equal(await line, 'heard');
  const next = t.say('b'); await sleep(10); assert.equal(t.ton.playing[0].src, 'blob:b'); t.ton.playing[0].ends(); assert.equal(await next, 'heard');
  t.ton.prepare(['x']); assert.ok(asked.includes('no c') && asked.includes('no d'), 'a jump lets go of the others');
  open.get('c')(); open.get('x')(); await ready;
});

test('a first line that is still on its way: refused on an iPhone unless the start tap itself woke the players', async () => {
  for (const woken of [false, true]) {
    let here; const t = setup({ phone: iphone, fetch: () => new Promise((ok) => { here = () => ok({ ok: true, blob: async () => ({ size: 4, url: 'blob:a' }) }); }) });
    t.ton.prepare('a'); if (woken) t.press(() => t.ton.unlock());
    const line = t.say('a'); line.catch(() => {}); await sleep(20); here(); await sleep(20);
    assert.equal(!!t.box, !woken, woken ? 'it plays' : 'the box "Turn the sound on"');
    if (woken) { t.ton.playing[0].ends(); assert.equal(await line, 'heard'); } else t.jump();
  }
});

test('the C1 lesson’s own start button wakes the players first, and every clip gets its own voices ahead', () => {
  const film = read('grammatik/c1/film.js'), play = film.slice(film.indexOf('    play() {'), film.indexOf('    still('));
  assert.ok(play.indexOf('B.unlock()') > 0 && play.indexOf('B.unlock()') < play.indexOf('B.watch('), 'inside the tap, before anything that waits');
  assert.match(film, /B\.voicesOf\(i\);[\s\S]*?classList\.add\('poster'\)/);
  for (const m of film.matchAll(/S\.scenes = \[all\[k\]\];(.{12})/g)) assert.equal(m[1], ' S.act0 = k;');
  assert.match(read('grammatik/buehne/stage.js'), /recordingOrder\(S\.lines\.acts\?\.slice\(from \+ \(S\.act0 \|\| 0\)\)/);
});
