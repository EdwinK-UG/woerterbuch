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
    '0011_scene_feedback_screenshots.sql','0012_scene_feedback_position.sql',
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
  assert.deepEqual(rows[0].screenshots,[]);
  assert.equal(rows[0].position,null);
  assert.equal(rows[0].opened_at,null);
  assert.equal(Object.hasOwn(rows[0],'actor'),false);
  await sceneFeedbackOwner(owner('',{scene:film.scene,version:'en-long',animation:film.animation,through:rows[0].id}),env,{},authorized);
  summary=await (await sceneFeedbackOwner(owner(),env,{},authorized)).json();
  assert.equal(summary.groups.find(group=>group.animation===film.animation).unread,0);
  assert.equal(summary.groups.find(group=>group.animation==='').unread,1);
});

test('multiple screenshots stay with one feedback response and only the owner can retrieve them', async () => {
  const stored = new Map();
  const env = { DB: database(), FILM_AUDIO: {
    async put(key, data) { stored.set(key, { body: data }); },
    async get(key) { return stored.get(key); },
    async delete(key) { stored.delete(key); },
  } };
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAIAAAD91JpzAAAAFklEQVR4nGP8z8DAwMDAxMDAwMDAAAANHQEDasKb6QAAAABJRU5ErkJggg==', 'base64');
  const webp = Buffer.from('UklGRjwAAABXRUJQVlA4IDAAAADQAQCdASoCAAIAAUAmJaACdLoB+AADsAD+8ut//NgVzXPv9//S4P0uD9Lg/9KQAAA=', 'base64');
  const files = [new Blob([png], { type: 'image/png' }), new Blob([webp], { type: 'image/webp' })];
  const film = A1_FILMS[17];
  const position = { part: 'watch', index: 2, ms: 15_724, cue: 'e05', take: 1, cueMs: 1_124, muted: false };
  const openedAt = '2026-12-25T11:20:56.719Z';
  const submit = (images) => {
    const body = new FormData();
    body.append('feedback', JSON.stringify({ scene: film.scene, animation: film.animation, version: 'en-long', line: 'e05', position, openedAt }));
    images.forEach((file, i) => body.append('screenshot', file, 'original-'+i));
    return sceneFeedback(new Request('https://worker.example/scene-feedback', { method: 'POST', body }), env, {});
  };
  assert.equal((await submit([files[0], new Blob(['<svg/>'], { type: 'image/png' })])).status, 415);
  assert.equal((await submit(Array(6).fill(files[0]))).status, 400);
  assert.equal((await submit([new Blob([Buffer.alloc(4 * 1024 * 1024 + 1)])])).status, 413);
  assert.equal(stored.size, 0);
  const put = env.FILM_AUDIO.put;
  env.FILM_AUDIO.put = async (key, data) => {
    if (key.endsWith('/2.webp')) throw new Error('storage unavailable');
    await put(key, data);
  };
  await assert.rejects(submit(files), /storage unavailable/);
  assert.equal(stored.size, 0);
  env.FILM_AUDIO.put = put;
  assert.equal((await submit(files)).status, 202);
  const { rows: [row] } = await (await sceneFeedbackOwner(owner('?rows'), env, {}, authorized)).json();
  assert.equal(row.animation, film.animation);
  assert.equal(row.line, 'e05');
  assert.deepEqual(row.position, position);
  assert.equal(row.opened_at, openedAt);
  assert.deepEqual(row.screenshots, ['png', 'webp']);
  assert.equal(Object.hasOwn(row, 'screenshot_keys'), false);
  assert.equal(stored.size, 2);
  const url = (position) => owner(`?screenshot=${row.id}&position=${position}`);
  assert.equal((await sceneFeedbackOwner(url(1), env, {})).status, 401);
  assert.equal((await sceneFeedbackOwner(url(1), env, {}, { ...authorized, isFounder: async () => false })).status, 403);
  assert.equal((await sceneFeedbackOwner(url(3), env, {}, authorized)).status, 404);
  for (const [index, extension, expected] of [[1, 'png', png], [2, 'webp', webp]]) {
    const image = await sceneFeedbackOwner(url(index), env, {}, authorized);
    assert.equal(image.status, 200);
    assert.equal(image.headers.get('Content-Type'), 'image/'+extension);
    assert.equal(image.headers.get('Cache-Control'), 'private, no-store');
    assert.deepEqual(Buffer.from(await image.arrayBuffer()), expected);
  }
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
