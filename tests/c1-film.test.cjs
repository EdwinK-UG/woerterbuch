const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');

function lesson(n) {
  return {
    n,
    title: 'C1',
    level: 'C1',
    group: 'C1',
    kicker: '',
    intro: '',
    hero: '',
    scene: { kind: 'bridge', bubble: '' },
    understand: [],
    examples: [],
    exercises: [],
  };
}

function setup(t) {
  const dom = new JSDOM('<main id="view"></main>', {
    url: 'https://app.test/',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  t.after(() => dom.window.close());
  const w = dom.window;
  w.V = () => w.document.getElementById('view');
  w.matchMedia = () => ({ matches: false });
  w.HTMLMediaElement.prototype.pause = () => {};
  w.APP_CONFIG = { openAccess: true, workerUrl: 'https://media.test', lessonsUrl: '/lessons' };
  w.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  w.eval(fs.readFileSync('grammatik/illustrations.js', 'utf8'));
  w.eval(fs.readFileSync('grammatik/grammatik.js', 'utf8'));
  return w;
}

async function open(w, n, state) {
  const prefix = 'k' + n + '-en-long|';
  const data = {
    format: 'c1-rive-v1',
    id: state === 'unrelated' ? 0 : n,
    lines: { a: { who: 'voice' } },
    labels: {},
  };
  const cues = [{ id: prefix + 'data|-', say: state === 'legacy' ? 'invalid' : JSON.stringify(data) }];
  if (state !== 'incomplete') cues.push({ id: prefix + 'a|voice', url: 'https://media.test/clip', say: '' });
  w.fetch = async (url) =>
    url.startsWith('/lessons?')
      ? { ok: true, text: async () => '' }
      : { ok: state !== 'missing', json: async () => ({ cues }) };
  w.location.hash = '#/g/' + n;
  w.GRAM.add(lesson(n));
  w.GRAM.view(String(n), 'g');
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(w.document.querySelector('.gr-ch'));
  return w.document.querySelector('iframe[data-hero]');
}

test('C1 keeps the lesson available without a complete recording and retries a missing manifest', async (t) => {
  const w = setup(t);
  assert.equal(await open(w, 418, 'missing'), null);
  assert.ok(w.document.querySelector('.gr-art'));
  const film = await open(w, 418, 'ready');
  assert.ok(film);
  assert.match(film.src, /grammatik\/c1\/index\.html\?.*chapter=418&/);
  assert.equal(await open(w, 419, 'legacy'), null);
  assert.equal(await open(w, 426, 'unrelated'), null);
  assert.equal(await open(w, 427, 'incomplete'), null);
});

test('C1 loads both players and leaves existing or reserved lessons alone', async (t) => {
  const w = setup(t);
  for (const n of [413, 414]) assert.equal(await open(w, n, 'ready'), null);
  assert.match((await open(w, 415, 'ready')).src, /grammatik\/gartenbahn\//);
  assert.match((await open(w, 417, 'ready')).src, /grammatik\/c1\/repair\.html\?/);
  assert.match((await open(w, 488, 'ready')).src, /grammatik\/c1\/index\.html\?/);
});
