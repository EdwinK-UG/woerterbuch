// The host owns enrolment and signs the audio links. No narration or script is bundled with this player.
const chapter = Number(new URLSearchParams(location.search).get('chapter'));
const prefix = 'k' + chapter + '-en-long|';
const status = document.getElementById('status');
const wrap = document.querySelector('.wrap');
const rigs = {
  opa: 'k94b',
  anton: 'k94b',
  adler: 'k94b',
  lena: 'k109b',
  huber: 'k109b',
  berger: 'k109b',
  liv: 'k137b',
  max: 'k137b',
};
const post = (type) => parent.postMessage({ type }, location.origin);
const fromHost = (e) => e.source === parent && e.origin === location.origin;
const loading = new AbortController();

function requestLesson() {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(Error('Lesson timed out')), 16000);
    function receive(e) {
      if (!fromHost(e) || e.data?.type !== 'werkstatt-audio') return;
      window.removeEventListener('message', receive);
      clearTimeout(timeout);
      resolve(e.data.audio);
    }
    window.addEventListener('message', receive, { signal: loading.signal });
    post('werkstatt-ready');
  });
}

async function download(url) {
  const response = await fetch(url, {
    signal: AbortSignal.any([loading.signal, AbortSignal.timeout(30000)]),
  });
  if (!response.ok) throw Error('Asset unavailable');
  return response;
}

async function cast(film) {
  film.people = Object.fromEntries(
    await Promise.all(
      film.cast.map(async (key) => {
        if (!Object.hasOwn(rigs, key)) throw Error('Unknown actor');
        const res = await download('../../assets/film/' + rigs[key] + '/' + key + '.riv');
        return [key, new Uint8Array(await res.arrayBuffer())];
      }),
    ),
  );
}

// Stage the small, individually signed clips so that seeking, replay and exercise feedback
// do not depend on network round trips. Object URLs are released with the iframe.
async function loadRecordings(film, cues) {
  const queue = Object.entries(film.lines);
  const total = queue.length;
  let done = 0;
  async function next() {
    while (queue.length) {
      const [id, line] = queue.pop();
      const cue = cues[prefix + id + '|' + line.who];
      if (!cue?.url || typeof cue.say !== 'string') throw Error('Missing line');
      const url = new URL(cue.url, location.href);
      if (url.protocol !== 'https:' && url.origin !== location.origin) throw Error('Invalid audio URL');
      const res = await download(url.href);
      const blob = await res.blob();
      if (!blob.size || !blob.type.startsWith('audio/')) throw Error('Missing audio');
      line.text = cue.say;
      line.sound = URL.createObjectURL(blob);
      status.textContent = 'Loading film… ' + Math.round((++done / total) * 100) + '%';
    }
  }
  await Promise.all(Array.from({ length: 5 }, next));
}

function listen(suspend) {
  let paused = false;
  window.addEventListener('message', (e) => {
    if (fromHost(e) && e.data?.type === 'werkstatt-pause') {
      paused = true;
      suspend(true);
    }
  });
  function focus() {
    if (paused) suspend(false);
    paused = false;
    post('werkstatt-focus');
  }
  document.addEventListener('pointerdown', focus, true);
  document.addEventListener('keydown', focus, true);
}

async function start() {
  if (parent === window) throw Error('Open the lesson first');
  const audio = await requestLesson();
  const film = JSON.parse(audio?.[prefix + 'data|-']?.say || 'null');
  if (film?.id !== chapter || film.format !== 'c1-rive-v1') throw Error('Wrong lesson');
  const [{ mount }] = await Promise.all([
    chapter === 417 ? import('./repair.js?v=1') : import('./stage.js?v=1'),
    cast(film),
    loadRecordings(film, audio),
  ]);
  await mount(film, listen);
  status.hidden = true;
  wrap.hidden = false;
  // On a portrait phone the lesson should start just below the controls. Let the
  // frame grow again for the answer form, feedback and expanded board.
  const fit = () => {
    if (document.fullscreenElement) return;
    const h = innerWidth <= 670 ? Math.ceil(wrap.getBoundingClientRect().height) : 0;
    parent.postMessage({ type: 'werkstatt-height', h }, location.origin);
  };
  new ResizeObserver(fit).observe(wrap);
  document.addEventListener('fullscreenchange', fit);
}

start().catch(() => {
  loading.abort();
  status.textContent = 'The film couldn’t load. You can still use the lesson below. ';
  const retry = document.createElement('button');
  retry.textContent = 'Try again';
  retry.onclick = () => location.reload();
  status.append(retry);
});
