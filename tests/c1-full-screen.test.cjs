'use strict';
// Full screen of the board films (grammatik/c1/full.js). An iPhone has none for pages: there the lesson page enlarges the frame.
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync(path.join(__dirname, '../grammatik/c1/full.js'), 'utf8').replace('export function', 'function');

function film(enabled) {
  const { window } = new JSDOM('<button id="wide" hidden></button><button id="playAlong"></button>', { url: 'https://deutschklinik.com/', runScripts: 'outside-only' });
  const { document } = window, asked = [], button = document.getElementById('wide');
  let element = null; const change = (e) => { element = e; document.dispatchEvent(new window.Event('fullscreenchange')); };
  Object.defineProperty(document, 'fullscreenEnabled', { value: enabled });
  Object.defineProperty(document, 'fullscreenElement', { get: () => element });
  if (enabled) { document.documentElement.requestFullscreen = async () => change(document.documentElement); document.exitFullscreen = async () => change(null); }
  window.parent.postMessage = (message) => asked.push(message.on);
  window.eval(source + ';window.fullScreen = fullScreen');
  return { full: window.fullScreen(button), button, document, asked, window, max: () => document.documentElement.classList.contains('max') };
}

test('without the browser\'s full screen the lesson page enlarges the film', () => {
  const f = film(false);
  assert.equal(f.button.hidden, false);
  f.button.click(); assert.ok(f.max()); assert.equal(f.button.getAttribute('aria-pressed'), 'true');
  f.button.click(); assert.ok(!f.max());
  f.full.leave(); // already small: nothing to ask for
  assert.deepEqual(f.asked, [true, false]);
  f.button.click(); f.document.getElementById('playAlong').click(); assert.ok(!f.max());
  f.button.click(); f.document.dispatchEvent(new f.window.KeyboardEvent('keydown', { key: 'Escape' })); assert.ok(!f.max());
});

test('where the browser has full screen, it is used and followed', () => {
  const f = film(true);
  f.button.click(); assert.ok(f.max()); assert.equal(f.document.fullscreenElement, f.document.documentElement);
  f.document.exitFullscreen(); assert.ok(!f.max()); // left with Escape or the browser's own button
  f.button.click(); f.full.leave(); assert.ok(!f.max());
  assert.deepEqual(f.asked, []);
});
