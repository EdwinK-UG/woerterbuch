const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { JSDOM } = require('jsdom');

const valid = {
  id: 'k2-blender|film|-',
  url: 'https://media.test/film-audio/clip?k=k2%2F' + '0'.repeat(64) + '.mp3',
  seconds: 12,
  say: JSON.stringify({ v: 1, parts: [[0, 128], [6, 128]] }),
};
const tick = () => new Promise(resolve => setImmediate(resolve));

async function mount(t, cues) {
  const dom = new JSDOM('<main id="view"></main>', {
    url: 'https://app.test/', runScripts: 'outside-only', pretendToBeVisual: true,
  });
  t.after(() => dom.window.close());
  const w = dom.window, calls = [];
  w.V = () => w.document.getElementById('view');
  w.matchMedia = () => ({ matches: false });
  w.ResizeObserver = class { observe() {} disconnect() {} };
  w.HTMLMediaElement.prototype.pause = () => {};
  w.APP_CONFIG = { openAccess: true, workerUrl: 'https://media.test', lessonsUrl: '/lessons' };
  w.fetch = async url => {
    if (url.startsWith('/lessons?')) return { ok: true, text: async () => '' };
    calls.push(url);
    return { ok: true, json: async () => ({ cues }) };
  };
  for (const file of ['illustrations', 'grammatik']) w.eval(readFileSync('grammatik/' + file + '.js', 'utf8'));
  w.location.hash = '#/g/2';
  w.GRAM.add({ n: 2, title: 'A1', level: 'A1', group: 'A1', kicker: '', intro: '', hero: '',
    scene: { kind: 'bridge', bubble: '' }, understand: ['A'], examples: [], exercises: [] });
  w.GRAM.view('2', 'g');
  await tick();
  const frame = w.document.querySelector('iframe[data-hero]');
  assert.equal(frame.dataset.filmEdition, 'a1');
  const ready = async (origin = w.location.origin) => {
    w.dispatchEvent(new w.MessageEvent('message', { source: frame.contentWindow, origin, data: { type: 'werkstatt-ready' } }));
    await tick();
  };
  return { w, frame, ready, calls, button: () => w.document.querySelector('[data-extra-film]') };
}

test('A1 keeps its lesson and archive, reuses the audio request and defers all preview downloads', async t => {
  const { w, frame, ready, calls, button } = await mount(t, [valid]);
  const original = frame.src, archive = w.document.querySelector('.gr-film-archive');
  assert.ok(archive);
  await ready('https://outside.test');
  assert.equal(button(), null);
  assert.equal(calls.length, 1);      // asked for with the lesson itself, not by the foreign page
  await ready();
  await ready();
  assert.equal(w.document.querySelectorAll('[data-extra-film]').length, 1);
  assert.equal(button().previousElementSibling, frame);
  assert.equal(frame.src, original);
  assert.equal(w.document.querySelector('.gr-film-archive'), archive);
  assert.equal(w.document.querySelector('dialog, video'), null);
  assert.deepEqual(calls, ['https://media.test/film-audio?chapter=2&edition=a1']);
});

test('A1 shows no preview for absent, malformed, foreign or mismatched media', async t => {
  for (const cues of [[], [{ ...valid, say: 'bad' }], [{ ...valid, seconds: 5 }],
    [{ ...valid, say: '{"v":1,"parts":[[0,10],[0,10]]}' }],
    [{ ...valid, url: valid.url.replace('media.test', 'external.test') }],
    [{ ...valid, url: valid.url.replace('k2', 'k1') }], [{ ...valid, id: 'k1-blender|film|-' }]]) {
    const { ready, button, calls, frame } = await mount(t, cues);
    await ready();
    assert.equal(button(), null);
    assert.ok(frame.isConnected);
    assert.equal(calls.length, 1);
  }
});
