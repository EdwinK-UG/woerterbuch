import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { A1_FILMS } from '../../grammatik/a1/catalog.js';
import { sceneFeedback } from '../src/scene-feedback.js';
import { sceneFeedbackOwner } from '../src/scene-feedback-owner.js';
import { filmAudioList } from '../src/film-audio.js';

function database() {
  const db = new DatabaseSync(':memory:');
  for (const name of [
    '0006_scene_feedback.sql','0007_scene_feedback_sections.sql','0008_scene_feedback_sw_fr.sql','0010_scene_feedback_inbox.sql',
  ]) db.exec(readFileSync(new URL('../migrations/'+name,import.meta.url),'utf8'));
  const bind = (sql, args) => {
    const statement = db.prepare(sql);
    const named = Object.fromEntries(args.map((value,i) => [String(i+1),value]));
    const call = (method) => args.length ? statement[method](named) : statement[method]();
    return { first: async () => call('get'), all: async () => ({results:call('all')}), run: async () => call('run') };
  };
  return {prepare(sql) { return {...bind(sql,[]),bind(...args) { return bind(sql,args); }}; }};
}
const form = (body) => new Request('https://worker.example/scene-feedback', {
  method:'POST', body:JSON.stringify(body), headers:{'CF-Connecting-IP':'203.0.113.5'},
});
const owner = (query='', body) => new Request('https://worker.example/scene-feedback/owner'+query,
  body ? {method:'POST',body:JSON.stringify(body)} : {});
const authorized = { authenticate: async () => ({id:'site-owner'}), isFounder: async () => true };

test('new and legacy film feedback keep distinct identities and the owner reads and clears only the selected film', async () => {
  const env = { DB: database() };
  const film = A1_FILMS[17];
  const payload = {scene:film.scene, animation:film.animation, version:'en-long', act:2, line:'e05', pictures:'Pause on the portrait.'};
  assert.equal((await sceneFeedback(form(payload),env,{})).status,202);
  assert.equal((await sceneFeedback(form({scene:'k17',version:'en-long',free:'The old scene.'}),env,{})).status,202);
  assert.equal((await sceneFeedback(form({...payload, version:'de-long'}),env,{})).status,400);
  assert.equal((await sceneFeedback(form({...payload, animation:A1_FILMS[5].animation}),env,{})).status,400);
  const rejected = await sceneFeedbackOwner(owner('?rows'),env,{}, {...authorized,isFounder:async()=>false});
  assert.equal(rejected.status,403);
  let summary = await (await sceneFeedbackOwner(owner(),env,{},authorized)).json();
  assert.equal(summary.groups.length,2);
  const current = summary.groups.find(group=>group.animation===film.animation);
  assert.equal(current.chapter,13);
  assert.equal(current.unread,1);
  const filter = '?'+new URLSearchParams({rows:'1',scene:film.scene,version:'en-long',animation:film.animation});
  const {rows} = await (await sceneFeedbackOwner(owner(filter),env,{},authorized)).json();
  assert.equal(rows.length,1);
  assert.equal(rows[0].line,'e05');
  assert.equal(rows[0].pictures,'Pause on the portrait.');
  assert.equal(Object.hasOwn(rows[0],'actor'),false);
  await sceneFeedbackOwner(owner('',{scene:film.scene,version:'en-long',animation:film.animation,through:rows[0].id}),env,{},authorized);
  summary=await (await sceneFeedbackOwner(owner(),env,{},authorized)).json();
  assert.equal(summary.groups.find(group=>group.animation===film.animation).unread,0);
  assert.equal(summary.groups.find(group=>group.animation==='').unread,1);
});

test('A1 and earlier film manifests are separate on the existing audio API', async () => {
  const calls=[];
  const env={FILM_AUDIO_SIGNING_KEY:'test-only-key-with-a-length-of-more-than-32-characters',FILM_AUDIO:{async get(key){
    calls.push(key); return {async json() {return {level:'A1',cues:[]};}};
  }}};
  assert.equal((await filmAudioList(new Request('https://worker.example/film-audio?chapter=1&edition=a1'),env,{})).status,200);
  assert.equal((await filmAudioList(new Request('https://worker.example/film-audio?chapter=1'),env,{})).status,200);
  assert.equal((await filmAudioList(new Request('https://worker.example/film-audio?chapter=86&edition=a1'),env,{})).status,404);
  assert.deepEqual(calls,['k1/a1-manifest.json','k1/manifest.json']);
});
