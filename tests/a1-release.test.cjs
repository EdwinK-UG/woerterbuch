const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const root = join(__dirname, '..');

test('the A1 English film edition covers the full app order with distinct revision IDs', async () => {
  const {A1_FILMS} = await import('../grammatik/a1/catalog.js');
  const films = Object.values(A1_FILMS).sort((a,b)=>a.chapter-b.chapter);
  assert.deepEqual(films.map(f=>Number(f.scene.slice(1))),[1,2,3,4,10,11,12,14,49,15,16,47,17,18,19,20,21,5,6,7,8,48,9,32,33,34,35,25,26,44]);
  assert.equal(new Set(films.map(f=>f.animation)).size,30);
  assert.equal(films.reduce((n,f)=>n+f.rounds,0),282);
  for(const film of films){
    const path = join(root,'.local/scenes',film.tag,'lines.json');
    if (!existsSync(path)) continue;
    const scene = JSON.parse(readFileSync(path,'utf8'));
    assert.equal(scene.animationId,film.animation);
    assert.equal(scene.practice.length,film.rounds);
    assert.deepEqual(scene.cast,film.cast);
    for(const line of Object.values(scene.lines)) assert.ok(existsSync(join(path,'..',line.audio)));
  }
});

test('the revision document keeps feedback under its exact animation and quotes viewer submissions', async () => {
  const {feedbackMarkdown} = await import('../js/film-feedback-inbox.mjs');
  const first = {id:1,scene:'k17',version:'en-long',animation:'first-build',created:'2026-12-26',act:2,line:'e05',pictures:'# A heading\nMake the arrow slower.',screenshots:['png','webp']};
  const second = {id:2,scene:'k17',version:'en-long',animation:'second-build',created:'2026-12-27',practice:'Put the example before the exercise.'};
  const text=feedbackMarkdown([first,second],[{...first,chapter:13,title:'Who drew whom?'}]);
  assert.match(text,/## A1 Chapter 13 · Who drew whom\?/);
  assert.match(text,/Animation ID: first-build/);
  assert.match(text,/Act 2 · Line e05/);
  assert.match(text,/> # A heading\n> Make the arrow slower\./);
  assert.match(text,/Screenshot 1\]\(screenshots\/feedback-1-1\.png\)/);
  assert.match(text,/Screenshot 2\]\(screenshots\/feedback-1-2\.webp\)/);
  assert.match(text,/Animation ID: second-build/);
});
