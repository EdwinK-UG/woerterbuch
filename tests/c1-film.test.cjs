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

async function open(w, n, state, more = []) {
  const prefix = 'k' + n + '-en-long|';
  const data = {
    format: 'c1-rive-v1',
    id: state === 'unrelated' ? 0 : n,
    lines: { a: { who: 'voice' } },
    labels: {},
  };
  const cues = [{ id: prefix + 'data|-', say: state === 'legacy' ? 'invalid' : JSON.stringify(data) }];
  cues.push(...more);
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
  assert.match((await open(w, 413, 'ready')).src, /grammatik\/uhrwerkstatt\/index\.html\?.*lang=en/);   // the lesson drawn in 3D as one film
  assert.match((await open(w, 414, 'ready')).src, /grammatik\/dorfwelle\/index\.html\?.*lang=en/);      // its own film with the 3D cast
  assert.match((await open(w, 415, 'ready')).src, /grammatik\/gartenbahn\//);
  assert.match((await open(w, 417, 'ready')).src, /grammatik\/c1\/repair\.html\?/);
  assert.match((await open(w, 488, 'ready')).src, /grammatik\/c1\/index\.html\?/);
});

test('C1 chapter 9 shows its 3D film above the other one, and starting one stops the other', async (t) => {
  const w = setup(t);
  const other = await open(w, 417, 'ready', [{ id: 'k417r-en-long|data|-', say: '{}' }]);
  const frames = () => [...w.document.querySelectorAll('iframe[data-hero]')];
  assert.match(other.src, /grammatik\/reparaturcafe\/index\.html\?.*lang=en/);
  assert.equal(frames().length, 2);
  assert.match(frames()[1].src, /grammatik\/c1\/repair\.html\?/);
  assert.equal(frames()[1].loading, 'lazy');
  assert.equal(w.document.querySelectorAll('.gr-parthead').length, 2);
  const told = [[], []];
  frames().forEach((f, i) => { f.contentWindow.postMessage = (m) => told[i].push(m.type); });
  const start = (i) => w.dispatchEvent(new w.MessageEvent('message', { data: { type: 'werkstatt-focus' }, origin: w.location.origin, source: frames()[i].contentWindow }));
  start(0);
  assert.deepEqual(told, [[], ['werkstatt-pause']]);
  start(1);
  assert.deepEqual(told, [['werkstatt-pause'], ['werkstatt-pause']]);
  await open(w, 418, 'ready');
  assert.equal(frames().length, 1);
});

test('a guided character film seeks within a clip before playback, while playing and across repeated lines', async t => {
  const w = setup(t);
  w.eval(fs.readFileSync('grammatik/c1/film.js', 'utf8'));
  const controller = new w.AbortController();
  t.after(() => controller.abort());
  const film = w.C1Film.open({
    holder:w.V(), src:'/scene', title:'A scene', index:0, signal:controller.signal,
    audio:async()=>({}), sound:()=>null, onTouch(){}, onDone(){},
    texts:{play:'Play clip', again:'Replay', seek:'Seek in clip', seeking:'Seeking'}
  });
  const win = film.frame.contentWindow;
  win.document.write('<div id="start"><button id="goWatch"></button></div><div id="panel"><button id="play"></button></div>');
  const $ = id=>win.document.getElementById(id);
  const S = {
    scenes:[{},{}], mode:'idle',
    lines:{
      lines:{a:{seconds:2}, b:{seconds:4}},
      acts:[{beats:[[{say:'a'},{say:{id:'b'}}],[{say:'a'}]]},{beats:[[{say:'b'}]]}]
    }
  };
  let target, finish;
  const B = {
    $, onFrame:[], unlock() {}, voicesOf() {}, abortAll(){ S.feedbackSeeking=false; },
    watch(i,where){ target=where; S.mode='watch'; S.paused=!!where; S.feedbackSeeking=!!finish; },
    setPaused(paused){ S.paused=paused; }, feedbackPosition:()=>target
  };
  $('play').onclick=()=>B.setPaused(!S.paused);
  win.__szene={B,S,A:{},ready:Promise.resolve(true)};
  w.dispatchEvent(new w.MessageEvent('message',{source:win,origin:w.location.origin,data:{type:'werkstatt-ready'}}));
  const player=await film.ready;
  const slider=win.document.querySelector('#clip-track input');
  const seek=value=>{slider.value=value;slider.oninput();return slider.onchange();};
  assert.equal(slider.getAttribute('aria-label'),'Seek in clip');
  await seek(875);
  assert.deepEqual([target.cue,target.take,target.cueMs],['a',2,1000]);
  assert.equal(S.paused,true);
  $('play').click();
  await seek(375);
  assert.deepEqual([target.cue,target.take,target.cueMs],['b',1,1000]);
  assert.equal(S.paused,false);
  // Opening the section menu during a pending seek must prevent it from resuming behind the menu.
  finish=true;
  const pending=seek(250);
  player.pause();
  S.feedbackSeeking=finish=false;
  await pending;
  assert.equal(S.paused,true);
  await player.part(1);
  assert.equal(slider.value,'0');
  await seek(500);
  assert.deepEqual([target.cue,target.take,target.cueMs],['b',1,2000]);
});

test('a guided character film wakes the sound in the tap, and its own button goes on after the stop of an idea', async t => {
  const w = setup(t);
  w.eval(fs.readFileSync('grammatik/c1/film.js', 'utf8'));
  const controller = new w.AbortController();
  t.after(() => controller.abort());
  const log = [], told = [];
  const film = w.C1Film.open({
    holder:w.V(), src:'/scene', title:'A scene', index:0, signal:controller.signal,
    audio:async()=>({}), sound:()=>null, onTouch(){}, onDone(){}, onIdea:(k,state)=>told.push(k+' '+state),
    texts:{play:'Play clip', again:'Replay', seek:'Seek in clip', seeking:'Seeking'}
  });
  const win = film.frame.contentWindow;
  win.document.write('<div id="start"><button id="goWatch"></button></div><div id="panel"><button id="play"></button></div>');
  const $ = id=>win.document.getElementById(id);
  const S = { scenes:[{}], mode:'idle', t:0, lines:{ lines:{a:{seconds:2}, b:{seconds:4}}, acts:[{beats:[[{say:'a'},{say:'b'}]]}] } };
  let at;
  const B = {
    $, players:[], onFrame:[], voicesOf() {}, unlock(){ log.push('unlock'); }, abortAll(){ S.feedbackSeeking=false; },
    watch(i,where){ log.push('watch'); at=where; S.mode='watch'; S.paused=!!where; },
    setPaused(paused){ S.paused=paused; }, feedbackPosition:()=>at
  };
  $('play').onclick=()=>B.setPaused(!S.paused);
  win.__szene={B,S,A:{},ready:Promise.resolve(true)};
  w.dispatchEvent(new w.MessageEvent('message',{source:win,origin:w.location.origin,data:{type:'werkstatt-ready'}}));
  const player=await film.ready, frame=()=>{ for (const f of B.onFrame) f(S.t,0.03); };
  player.ideas([{from:['a',0,1],to:['a',null,1]},{from:['b',0,1],to:['b',null,1]}]);

  // the learner opens the second idea first: an iPhone allows the sound only when it is woken before anything is awaited
  log.length=0;
  const second=player.idea(1);
  assert.deepEqual(log,['unlock','watch']);
  await second;
  assert.deepEqual([at.cue,S.paused],['b',false]);

  // from the start the film stops after the first idea
  player.play(); told.length=0;
  at={cue:'a',take:1,cueMs:1000}; frame();
  assert.equal(S.paused,false);
  at={cue:'b',take:1,cueMs:30}; frame();
  assert.deepEqual([S.paused,...told],[true,'0 end']);
  // in full screen there is only the film's own button: it goes on, and the lesson hears which idea is on
  $('play').click();
  assert.deepEqual([S.paused,...told],[false,'0 end','1 play']);
  frame();
  assert.equal(S.paused,false,'it does not stop in front of the same idea again');
});

test('on a phone, starting a clip moves the page just enough to show its buttons above Back and Next', () => {
  const guide = fs.readFileSync('grammatik/c1/guide.js', 'utf8'), code = guide.match(/function reveal\(\)\{[\s\S]*?\n  \}/)[0];
  const run = (kind, max, film, nav, high = 664) => { let by = 0; new Function('main', 'film', 'filmBox', '$', 'matchMedia', 'innerHeight', 'scrollBy', code + ';reveal();')(
    { dataset: { kind } }, { frame: { classList: { contains: () => max } } }, { getBoundingClientRect: () => film }, () => ({ getBoundingClientRect: () => nav }), () => ({ matches: false }), high, o => { by = o.top; }); return by; };
  assert.equal(run('watch', false, { top: 226, bottom: 650 }, { top: 598 }), 52);
  assert.equal(run('watch', false, { top: 206, bottom: 508 }, { top: 535 }), 0, 'nothing is covered');
  assert.equal(run('watch', false, { top: 100, bottom: 900 }, { top: 500 }), 100, 'never past the top of the film');
  assert.equal(run('watch', false, { top: 226, bottom: 616 }, { top: 680 }, 390), 226, 'sideways: down to the edge of the screen');
  assert.equal(run('watch', true, { top: 0, bottom: 664 }, { top: 598 }), 0, 'full screen');
  assert.equal(run('say', false, { top: 226, bottom: 650 }, { top: 598 }), 0);
});
