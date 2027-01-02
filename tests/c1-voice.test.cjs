const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

// A phone in small: the recording starts late, its clock is coarse, and every move inside a running recording is counted.
function phone({ late = 0, tick = 0.05, refuse = '', freeze = Infinity } = {}) {
  const p = { jumps: 0, src: '', paused: true, ended: false, duration: 0, real: 0, wait: 0, played: [] };
  Object.defineProperty(p, 'currentTime', {
    get: () => Math.floor(p.real / tick) * tick,
    set: (t) => { p.jumps++; p.real = t; },
  });
  p.play = () => {
    p.paused = false; p.ended = false; p.real = 0; p.wait = late; p.played.push(p.src);
    return refuse ? Promise.reject(Object.assign(Error(refuse), { name: refuse })) : new Promise((ok) => { p.ok = ok; if (!late) ok(); });
  };
  p.pause = () => { p.paused = true; };
  p.run = (dt) => {
    if (p.paused || p.ended) return;
    if (p.wait > 0) { p.wait -= dt; if (p.wait <= 0) p.ok(); return; }
    p.real = Math.min(p.real + dt, p.duration, freeze); if (p.real >= p.duration) p.ended = p.paused = true;
  };
  return p;
}
async function load() {
  const pace = 'data:text/javascript,' + encodeURIComponent(fs.readFileSync('grammatik/c1/pace.js', 'utf8'));
  return import('data:text/javascript,' + encodeURIComponent(fs.readFileSync('grammatik/c1/voice.js', 'utf8').replace(/'\.\/pace\.js(?:\?v=\d+)?'/, JSON.stringify(pace))));
}
// plays one line as the film's loop does; returns where the picture was while each part was heard
async function play(sound, audio, line, { from = 0, step = 0.04, max = 2000 } = {}) {
  let t = from; const seen = [];
  sound.say(line, t); audio.duration = line.clip;
  for (let i = 0; i < max && t < line.dur; i++) {
    audio.run(step); await null; await null;
    const to = sound.step(line, t, step); seen.push([audio.real, to, audio.wait > 0]); t = to; sound.say(line, t);
  }
  return { t, seen };
}

test('a late start and a coarse clock never move the recording', async () => {
  const { createVoice } = await load();
  for (const late of [0, 0.5, 1.8]) for (const tick of [0.01, 0.25]) {
    const audio = phone({ late, tick }), sound = createVoice({ make: () => audio });
    const line = { id: 'e01', sound: 'a', dur: 6, clip: 5, pace: [[0, 0], [2, 3], [5, 6]] };
    const { t, seen } = await play(sound, audio, line);
    assert.equal(audio.jumps, 0, 'not moved'); assert.deepEqual(audio.played, ['a'], 'started once');
    assert.ok(t >= 6); assert.ok(audio.real >= 5, 'heard to its end');
    for (const [clip, scene, waiting] of seen) if (!waiting && clip < 4.9) {
      const want = clip < 2 ? clip * 1.5 : 3 + (clip - 2);
      assert.ok(Math.abs(scene - want) < 0.6, `the picture keeps to the voice: ${scene} for ${want}`);
    }
    for (let i = 1; i < seen.length; i++) assert.ok(seen[i][1] >= seen[i - 1][1] - 1e-9 || tick > 0.1, 'never backwards');
  }
});

test('a busy phone that skips pictures keeps the voice whole', async () => {
  const { createVoice } = await load();
  const audio = phone(), sound = createVoice({ make: () => audio });
  await play(sound, audio, { id: 'e02', sound: 'b', dur: 5, clip: 5 }, { step: 0.7 });
  assert.equal(audio.jumps, 0); assert.deepEqual(audio.played, ['b']); assert.ok(audio.real >= 5);
});

test('only a jump of the viewer starts a line in the middle', async () => {
  const { createVoice } = await load();
  const audio = phone(), sound = createVoice({ make: () => audio });
  audio.play = () => { audio.paused = false; return Promise.resolve(); };
  sound.say({ id: 'e03', sound: 'c', dur: 5 }, 3); assert.equal(audio.jumps, 1); assert.equal(Math.round(audio.real), 3);
});

test('a refused, stuck or missing voice does not stop the film', async () => {
  const { createVoice } = await load();
  let told = '';
  for (const [options, line] of [[{ refuse: 'NotAllowedError' }], [{ late: 99 }], [{ freeze: 1 }]].map(([o]) => [o, { id: 'e04', sound: 'd', dur: 4, clip: 4 }])) {
    const audio = phone(options), sound = createVoice({ make: () => audio, refused: (e) => { told = e.name; } });
    const { t } = await play(sound, audio, line, { max: 400 }); assert.ok(t >= 4, JSON.stringify(options)); assert.equal(audio.jumps, 0);
  }
  assert.equal(told, 'NotAllowedError');
});

test('a call is noticed, the normal end of a line is not', async () => {
  const { createVoice } = await load();
  const audio = phone(), sound = createVoice({ make: () => audio }), line = { id: 'e05', sound: 'e', dur: 4, clip: 2 };
  sound.say(line, 0); audio.duration = 2; await null; await null; audio.run(0.5); assert.equal(sound.interrupted, false);
  audio.paused = true; assert.equal(sound.interrupted, true); audio.paused = false; for (let i = 0; i < 5; i++) audio.run(0.5); assert.equal(audio.ended, true); assert.equal(sound.interrupted, false);
});
