/* Die Figuren laden: a film never plays without its characters. Shared by the stage (stage.js) and "Im Dorf".

   Two things are downloaded: the Rive engine (rive.js, which fetches rive.wasm itself) and one .riv file per figure.
   A failed download is never remembered: it is tried again after short pauses. If it still fails, or takes very long
   (a download that hangs reports nothing), and the film is waiting for it, a small box says so and offers to try again.
   A slow download is never thrown away: whichever try finishes first counts, and then the film goes on by itself.

   Use the site's existing Rive JS + WASM pair first. On failure, load a fresh copy from one of the two
   mirrors of the original player version. Never mix a script with another version's WASM.

   A download that is slow but moving is left alone: on mobile data a second copy of the engine (1 MB) would only make
   both slower. The mirror and the message come when nothing at all has arrived for a while. */

const VERSION = '@rive-app/canvas@2.49.0/';
const ENGINE = '3196984717';                              // made from rive.js and rive.wasm (npm run assets): a phone keeps them until they change
export const HOSTS = ['../interaktive-fotos/', 'https://cdn.jsdelivr.net/npm/' + VERSION, 'https://unpkg.com/' + VERSION];
export const PAUSES = [1000, 2500, 5000];        // before the 2nd, 3rd and 4th try (milliseconds)
export const SLOW = 15000;                       // nothing arrived for this long: say so (the download goes on)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The whole file, telling moving() about every piece that arrives.
export async function bytes(response, moving = () => {}) {
  moving();
  const reader = response.body?.getReader?.(); if (!reader) return response.arrayBuffer();
  const parts = []; let size = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); size += value.length; moving(); }
  const all = new Uint8Array(size); let at = 0; for (const part of parts) { all.set(part, at); at += part.length; }
  return all.buffer;
}

// One thing to load. attempt(n, moving) makes the n-th try. ready resolves once, when a try succeeds, and never rejects.
export function createJob(attempt, changed = () => {}, { pauses = PAUSES, slow = SLOW, fallbackAfter = 0 } = {}) {
  let round = 0, n = 0, ok;
  const job = { done: false, stuck: false, told: false, value: null, ready: new Promise((r) => { ok = r; }), run };
  const stuck = () => { job.stuck = job.told = true; changed(); };
  async function run() {
    if (job.done) return;
    const mine = ++round, current = () => !job.done && mine === round;
    job.stuck = false; changed();
    let timer, fallback; const first = n === 0;
    const moving = () => {                       // something arrived: both clocks start again
      if (!current()) return;
      clearTimeout(timer); clearTimeout(fallback); if (job.stuck) { job.stuck = false; changed(); }
      timer = setTimeout(() => { if (current()) stuck(); }, slow);
      // If the first server never answers, try the mirror too. A late success still wins.
      fallback = fallbackAfter && first && setTimeout(() => { if (current() && n === 1) run(); }, fallbackAfter);
    };
    moving();
    for (let i = 0; current(); i++) {
      let failed = false;                        // (the rest of a failed try may still be arriving: that is no progress)
      try {
        const v = await attempt(n++, () => { if (!failed) moving(); });
        if (!job.done) { job.done = true; job.stuck = false; job.value = v; ok(v); changed(); }
      } catch (e) {
        failed = true;
        if (!current()) break;
        console.warn('could not load:', (e && e.message) || e);
        if (i >= pauses.length) { stuck(); break; }
        await sleep(pauses[i]);
      }
    }
    clearTimeout(timer); clearTimeout(fallback);
  }
  return job;
}

// the n-th try at the engine: rive.js and its wasm, side by side; resolves with this copy of the library
export function loadEngine(n, moving = () => {}) {
  return new Promise((ok, bad) => {
    const host = HOSTS[n % HOSTS.length];
    const s = document.createElement('script'); s.src = host + 'rive.js?v=' + ENGINE; s.crossOrigin = 'anonymous';
    // (the page's preload has started it already; Rive gets these very bytes, so nothing is fetched twice)
    const wasm = fetch(new URL('rive.wasm?v=' + ENGINE, s.src).href).then((r) => { if (!r.ok) throw Error('rive.wasm ' + r.status); return bytes(r, moving); });
    wasm.catch(() => {});
    s.onload = async () => {
      const lib = window.rive; if (!lib || !lib.RuntimeLoader) { s.remove(); bad(Error('rive.js is incomplete')); return; }
      let url; moving();
      try {
        url = URL.createObjectURL(new Blob([await wasm], { type: 'application/wasm' }));
        lib.RuntimeLoader.setWasmUrl(url);
        await lib.RuntimeLoader.awaitInstance();
        ok(lib);
      } catch (e) { s.remove(); bad(e); } finally { if (url) URL.revokeObjectURL(url); }
    };
    s.onerror = () => { s.remove(); bad(Error('rive.js')); };
    document.head.appendChild(s);
  });
}

/* The figures of one page.
   text: { msg, again, loading }; box: the element the message opens in (the picture)
   add(key, src, make): starts loading a figure; make(lib, buffer) draws it (a promise); returns a promise for it
   wait(keys, check): resolves when the engine and these figures are there; check() may throw to stop waiting */
export function createFiguren({ box, text, engine = loadEngine, pauses = PAUSES, slow = SLOW }) {
  const opt = { pauses, slow }, figs = new Map(), waiting = new Set();
  const core = createJob(engine, draw, { ...opt, fallbackAfter: 8000 });
  let el = null, started = false;

  function add(key, src, make) {
    let making = null;                           // two tries may both bring the file: the figure is made only once
    const job = createJob(async (n, moving) => {
      const r = await fetch(src, n ? { cache: 'reload' } : {}); if (!r.ok) throw Error(src + ' ' + r.status);
      const buffer = await bytes(r, moving);
      const lib = await core.ready;
      making = making || make(lib, buffer).catch((e) => { making = null; throw e; });
      return making;
    }, draw, opt);
    job.usesRive = true;
    figs.set(key, job);
    if (!started) { started = true; core.run(); }
    job.run();   // Fetch the cast in parallel with the engine. Only drawing needs the runtime.
    return job.ready;
  }
  function addSprite(key, load) {
    const job = createJob(load, draw, opt);
    figs.set(key, job);
    job.run();
    return job.ready;
  }
  const needed = () => [...new Set([...waiting].flat())].filter((j) => !j.done);
  const again = () => { for (const j of needed()) if (j.stuck) j.run(); };

  function draw() {
    const open = needed(), show = open.some((j) => j.told), can = open.some((j) => j.stuck);
    if (!show) { if (el) { el.remove(); el = null; } return; }
    if (!el) {
      el = document.createElement('div'); el.id = 'nofig';
      el.innerHTML = '<div class="box"><p role="alert"></p><button type="button" class="main"></button></div>';
      el.querySelector('p').textContent = text.msg; el.querySelector('button').onclick = again;
      box.appendChild(el);
    }
    const b = el.querySelector('button'); b.disabled = !can; b.textContent = can ? text.again : text.loading;
  }
  addEventListener('online', again);             // the connection is back: no tap needed

  async function wait(keys, check = () => {}) {
    const jobs = keys.map((key) => figs.get(key)).filter(Boolean);
    if (jobs.some((job) => job.usesRive)) jobs.unshift(core);
    const all = Promise.all(jobs.map((job) => job.ready));
    waiting.add(jobs);
    for (const j of jobs) if (j.stuck) j.run();  // it failed earlier, unnoticed: try again now that it is needed
    draw();
    try { while (jobs.some((j) => !j.done)) { await Promise.race([all, sleep(80)]); check(); } } finally { waiting.delete(jobs); draw(); }
  }
  return { add, addSprite, wait };
}

// Draws one figure from its file: resolves with the Rive instance once it has loaded (onLoad runs first).
export function makeRive(lib, options, onLoad) {
  return new Promise((ok, bad) => {
    const r = new lib.Rive({ ...options, stateMachines: 'Character', autoplay: true, autoBind: true,
      onLoad: () => { onLoad(r); ok(r); },
      onLoadError: (e) => { try { r.cleanup(); } catch (err) { /* it never started */ } bad(Error(options.artboard + ': ' + ((e && e.data) || 'not drawn'))); } });
  });
}
