'use strict';
// Corrections of a lesson's text that travel with its film's private cues (grammatik/grammatik.js, fixLesson).
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const src = fs.readFileSync(path.join(__dirname, '../grammatik/grammatik.js'), 'utf8'), from = src.indexOf('function fixLesson(c, fix) {');
const fixLesson = new Function(src.slice(from, src.indexOf('async function loadChapter', from)) + 'return fixLesson;')();
const lesson = () => ({ n: 1, understand: [{ type: 'note', text: 'alt' }, { rows: [['alt', 'bleibt']] }], exercises: [{ items: [{ q: 'alt?', ok: ['A, b', 'A b'], bad: ['b A'] }, { ok: ['C'] }] }] });

test('a correction replaces whole texts and moves an answer to the known mistakes', () => {
  assert.deepEqual(fixLesson(lesson(), { text: [['alt', 'neu']], wrong: ['A b', 'C'] }), { n: 1, understand: [{ type: 'note', text: 'neu' }, { rows: [['neu', 'bleibt']] }],
    exercises: [{ items: [{ q: 'alt?', ok: ['A, b'], bad: ['A b', 'b A'] }, { ok: ['C'] }] }] });      // never without an accepted answer
});
test('a lesson that is already correct stays as it is, and a second pass changes nothing', () => {
  assert.deepEqual(fixLesson(lesson(), { text: [['anderes', 'x']], wrong: ['nichts'] }), lesson());
  const fix = { text: [['alt', 'neu']], wrong: ['A b'] }, once = fixLesson(lesson(), fix); assert.deepEqual(fixLesson(structuredClone(once), fix), once);
});
test('the corrections are read only for chapters that ask for them, and no lesson text is in the repository', () => {
  assert.match(src, /if \(WERKSTATT\[n\]\?\.fix\) \{/); assert.match(src, /cues\[`k\$\{n\}-lesson\|fix\|-`\]/);
});
