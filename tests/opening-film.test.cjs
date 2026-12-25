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
test('it comes before the scene, plays inline, and no recording lies in the repository', () => {
  assert.ok(src.indexOf('${openingHTML(c)}${heroOf(c) ? `<div class="gr-scene" data-werk-hero') > 0);
  assert.match(src, /<video [^>]*playsinline/);
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [e.name]));
  assert.deepEqual(walk(path.join(ROOT, 'assets', 'film')).filter((f) => !/\.(webp|json)$/.test(f)), []);
});
test("a film's own art: every file its manifest names is there, and nothing else", () => {
  const dir = path.join(ROOT, 'assets', 'film');
  for (const base of fs.readdirSync(dir)) {
    if (!fs.existsSync(path.join(dir, base, 'art.json'))) { assert.deepEqual(fs.readdirSync(path.join(dir, base)), ['opening.webp'], base); continue; }   // an opening film alone
    const a = JSON.parse(fs.readFileSync(path.join(dir, base, 'art.json'), 'utf8')), named = [...Object.values(a.pictures), ...Object.values(a.things), ...Object.values(a.sets).flatMap((s) => Object.values(s.items))].map((e) => e.file).filter(Boolean);
    assert.deepEqual(fs.readdirSync(path.join(dir, base)).filter((f) => !['art.json', 'opening.webp'].includes(f)).sort(), [...new Set(named)].sort(), base);
  }
});
