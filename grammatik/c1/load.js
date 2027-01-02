import { createJob, loadEngine } from '../buehne/figuren.js?v=3214535082';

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

// The character engine: the same copy as in the other films, so a phone keeps it once. It starts with the page.
const engine = new Promise((resolve, reject) => {
  const job = createJob((n, moving) => loadEngine(0, moving), () => {
    if (job.stuck) reject(Error('The engine could not load'));
  }, { slow: 30000 });
  job.ready.then(resolve);
  job.run();
});
engine.catch(() => {});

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
  // All timing and drawing data is there at once. The guided lesson fetches only the voices of the section that is open
  // (film.load) and of a round's explanation (film.loadLines). The chapter's whole film starts when its first section is
  // here; the other voices follow in the film's order, much faster than it plays, and until then a line plays from its link.
  const lines = Object.entries(film.lines);
  const inPart = (line, part) =>
    chapter === 417 ? line.act === part + 1 : line.start !== undefined && line.act === part;
  const address = (cue) => {
    if (!cue?.url || typeof cue.say !== 'string') throw Error('Missing line');
    const url = new URL(cue.url, location.href);
    if (url.protocol !== 'https:' && url.origin !== location.origin) throw Error('Invalid audio URL');
    return url.href;
  };
  for (const [id, line] of lines) {
    const cue = cues[prefix + id + '|' + line.who];
    line.text = cue?.say || '';
    if (film.part == null) line.sound = address(cue);
  }
  if (film.part != null) {
    film.load = (part) => fetchLines(lines.filter(([, line]) => inPart(line, part)));
    film.loadLines = (ids) => fetchLines((ids || []).map((id) => [id, film.lines[id]]).filter(([, line]) => line));
  }
  const fetchLines = (queue) => {
    queue = queue.filter(([, line]) => !line.kept);
    const all = { total: queue.length, done: 0 };
    return Promise.all(Array.from({ length: 5 }, () => next(queue, all)));
  };
  async function next(queue, all) {
    while (queue.length) {
      const [id, line] = queue.shift();
      const cue = cues[prefix + id + '|' + line.who];
      const res = await download(address(cue));
      const blob = await res.blob();
      if (!blob.size || !blob.type.startsWith('audio/')) throw Error('Missing audio');
      line.text = cue.say;
      line.sound = URL.createObjectURL(blob);
      line.kept = true;
      all.done++;
      if (!status.hidden) status.textContent = 'Loading film… ' + Math.round((all.done / all.total) * 100) + '%';
    }
  }
  if (film.part != null) return film.load(film.part);
  const order = [...lines].sort(([, a], [, b]) => (a.act ?? 999) - (b.act ?? 999) || (a.start ?? 1e6) - (b.start ?? 1e6));
  const opening = order.filter(([, line]) => inPart(line, 0));
  await fetchLines(opening.length ? [...opening] : order.slice(0, 8));
  film.rest = () => fetchLines(order).catch(() => {}); // a line that failed still plays from its link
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
  const part = window.frameElement?.dkClip?.index;
  if (Number.isInteger(part) && part >= 0 && part < (film.sections || film.titleList).length) {
    film.part = part;
    document.documentElement.classList.add('guided'); // only the picture and its timeline
    for (const id of ['prev','next','section','chapters','practice','playAlong']) {
      const node = document.getElementById(id);
      if (node && node.tagName !== 'SECTION') node.hidden = true;
    }
  }
  const [{ mount }] = await Promise.all([
    chapter === 417 ? import('./repair.js?v=3642072148') : import('./stage.js?v=1975186120'),
    cast(film),
    loadRecordings(film, audio),
    engine,
  ]);
  const player = await mount(film, listen);
  film.rest?.();
  status.hidden = true;
  wrap.hidden = false;
  post('werkstatt-playable');
  const clip = window.frameElement?.dkClip;
  if (clip && player) {
    player.bare = (on) => document.documentElement.classList.toggle('bare', on);
    player.ahead = (i) => film.load(i).catch(() => {});
    clip.player = player;
    clip.ready(player);
  }
  // On a portrait phone the lesson should start just below the controls. Let the
  // frame grow again for the answer form, feedback and expanded board.
  const fit = () => {
    if (document.documentElement.classList.contains('max')) return;
    const h = film.part != null || innerWidth <= 670 ? Math.ceil(wrap.getBoundingClientRect().height) : 0;
    parent.postMessage({ type: 'werkstatt-height', h }, location.origin);
  };
  new ResizeObserver(fit).observe(wrap);
  new MutationObserver(fit).observe(document.documentElement, { attributeFilter: ['class'] });
}

start().catch(() => {
  loading.abort();
  window.frameElement?.dkClip?.failed();
  status.textContent = 'The film couldn’t load. You can still use the lesson below. ';
  const retry = document.createElement('button');
  retry.textContent = 'Try again';
  retry.onclick = () => location.reload();
  status.append(retry);
});
