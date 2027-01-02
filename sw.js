importScripts('release.js');
// Offline cache for the Wörterbuch.
// - core.bin / defs.bin ?v=… (the dictionary): kept after the first visit, so later visits do not download it
//   again. A new version has a new ?v=, so updates arrive automatically and the old copy is removed.
// - pictures from the picture service: kept on the device, so a picture seen once opens at once next time.
//   "latest" pictures are refreshed in the background at most once a day; numbered ones never change.
// - films and lessons (scripts, figures, drawn places): kept after the first time, so the next film starts at once.
//   release.js holds a version for every folder; only the files of a changed folder are fetched again.
// - the page itself: always asked from the network first (so changes show at once), the saved copy is used
//   only when the network is slow (over 4 s) or offline.
const DATA = 'wb-data', PICS = 'wb-pics-1', PIC_HOST = 'woerterbuch-bilder.edwin1kitaka.workers.dev', MAXPICS = 1500;

// Cache Storage does not enforce HTTP cache directives. Keep it for public resources only.
const cacheable = response => response.ok &&
  !/(?:^|,)\s*(?:private|no-store)\s*(?:=|,|$)/i.test(response.headers.get('Cache-Control') || '');
const SCOPE = self.registration.scope;
const SHELL = 'wb-shell-' + new URL(SCOPE).pathname + '-' + SHELL_RELEASE;
const PARTS = 'wb-films-' + new URL(SCOPE).pathname, MAXPARTS = 1500;
// The version of the folder a file lives in; '' for a file that is not kept.
function partVersion(pathname) {
  const start = new URL(SCOPE).pathname;
  if (!pathname.startsWith(start) || !/\.(?:m?js|css|svg|webp|woff2|json|riv|wasm)$/.test(pathname)) return '';
  const dirs = pathname.slice(start.length).split('/').slice(0, -1), known = folder => Object.hasOwn(PART_VERSIONS, folder) ? PART_VERSIONS[folder] : '';
  return dirs.length < 2 ? '' : known(dirs.slice(0, 3).join('/')) || known(dirs.slice(0, 2).join('/'));
}
// An address whose version was made from the file itself (npm run assets) never changes its content: it is kept as it is,
// and a download the page has begun already is used. Any other file is stored under its address plus its folder's
// version. The server sees that address, too: an old copy somewhere on the way can then never pass for the new one.
const lasting = url => /[?&]v=(?:\d{6,}|\d+\.\d+\.\d+|[0-9a-f]{12})(?:&|$)/.test(url.search);
function partKey(url) {
  const version = partVersion(url.pathname); if (!version) return '';
  if (lasting(url)) return url.href;
  return url.origin + url.pathname + (url.search ? url.search + '&' : '?') + 'part=' + version;
}
self.addEventListener('install', event => event.waitUntil((async()=>{
  const cache=await caches.open(SHELL);
  const assets = await Promise.all(SHELL_ASSETS.map(async file => {
    const url = new URL(file, SCOPE).href;
    const response = await fetch(url, { credentials: 'omit' });
    if (!cacheable(response)) throw Error('Offline shell requires public assets');
    return [url, response];
  }));
  await Promise.all(assets.map(([url, response]) => cache.put(url, response)));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async()=>{
  const prefix='wb-shell-'+new URL(SCOPE).pathname+'-';
  const releases=(await caches.keys()).filter(name=>name.startsWith(prefix));
  for(const name of releases.slice(0,-2))if(name!==SHELL)await caches.delete(name);
  for(const name of await caches.keys())if(name.startsWith('wb-lessons-')||name.startsWith('wb-parts-'+new URL(SCOPE).pathname+'-'))await caches.delete(name);
  await tidyParts().catch(()=>{});
  await self.clients.claim();
})()));

// Hand the response stream to the page immediately. The worker stays alive for
// the offline copy, but a full disk must not cause a second download.
function saveInBackground(event, work) {
  event.waitUntil(work.catch(() => {}));
}

async function cacheFirst(event, name, replaceOlder = false) {
  const req = event.request;
  const cache = await caches.open(name).catch(() => null);
  if (!cache) return fetch(req);
  const hit = await cache.match(req).catch(() => null);
  if (hit) return hit;
  const response = await fetch(req);
  if (cacheable(response)) {
    saveInBackground(event, cache.put(req, response.clone()).then(async () => {
      if (!replaceOlder) return;
      // A dictionary download can include 256 shards. Only look up versions of this path.
      const path = new URL(req.url).pathname;
      const versions = await cache.keys(req, { ignoreSearch: true });
      const old = versions.filter(k => k.url !== req.url && new URL(k.url).pathname === path);
      await Promise.all(old.map(k => cache.delete(k)));
      if (/\/(core|defs)\.bin$/.test(path)) {
        await cache.delete(new URL('data.bin', SCOPE).href, { ignoreSearch: true });
      }
    }));
  }
  return response;
}

// Files of an older version go; of the others, the oldest when there are very many.
async function tidyParts() {
  const cache = await caches.open(PARTS), keys = await cache.keys(), keep = [], seen = new Set();
  for (const key of keys.reverse()) {                       // the newest first
    const url = new URL(key.url), version = partVersion(url.pathname);
    const good = version && (lasting(url) ? !seen.has(url.pathname) : url.searchParams.get('part') === version);
    if (good) { seen.add(url.pathname); keep.unshift(key); } else await cache.delete(key);
  }
  for (const key of keep.slice(0, Math.max(0, keep.length - MAXPARTS))) await cache.delete(key);
}

// A page and the film inside it often ask for the same file at the same time: that is one download.
const coming = new Map();
let stored = 0;
async function part(event, key) {
  const cache = await caches.open(PARTS).catch(() => null), fresh = event.request.cache === 'reload';
  const hit = !fresh && await cache?.match(key).catch(() => null);
  if (hit) return hit;
  let download = coming.get(key);
  if (!download || fresh) {
    // (a response without an address of its own: the page then sees the address it asked for)
    download = fetch(key, { credentials: 'same-origin', cache: fresh ? 'reload' : 'default' }).then(r => r.ok && r.body
      ? new Response(r.body, { headers: ['Content-Type', 'Cache-Control'].filter(h => r.headers.has(h)).map(h => [h, r.headers.get(h)]) }) : r);
    coming.set(key, download);
    const done = () => { if (coming.get(key) === download) coming.delete(key); };
    saveInBackground(event, download.then(async r => {
      if (cache && cacheable(r)) { await cache.put(key, r.clone()); if (++stored % 100 === 0) await tidyParts(); }
    }).finally(done));
  }
  return (await download).clone();
}

async function trimPics(c) {
  const keys = await c.keys();
  for (let i = 0; i < keys.length - MAXPICS; i++) await c.delete(keys[i]);   // oldest first
}

async function picture(e, u) {
  const c = await caches.open(PICS).catch(() => null), key = u.href;
  const hit = c && await c.match(key).catch(() => null);
  const refresh = () => fetch(key, { mode: 'cors', credentials: 'omit' }).then(r => {
    if (c && cacheable(r) && /^image\//.test(r.headers.get('content-type') || '')) {
      const copy = new Response(hit ? r.body : r.clone().body, { headers: { 'Content-Type': r.headers.get('content-type'), 'X-Saved': String(Date.now()) } });
      saveInBackground(e, c.put(key, copy).then(() => trimPics(c)));
    }
    return r;
  });
  if (hit) {
    const age = Date.now() - (+hit.headers.get('X-Saved') || 0);
    if (u.searchParams.get('seed') === 'latest' && age > 864e5) e.waitUntil(refresh().catch(() => {}));
    return hit;
  }
  try { return await refresh(); } catch (err) { return fetch(e.request); }
}

self.addEventListener('fetch', e => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== 'GET') return;
  if (req.headers.has('Authorization') || req.headers.has('apikey') || req.cache === 'no-store') return;

  if (u.host === PIC_HOST && u.pathname === '/pic') { e.respondWith(picture(e, u)); return; }
  if (u.origin !== self.location.origin || !u.pathname.startsWith(new URL(SCOPE).pathname)) return;
  // Retire public lesson URLs and remove their legacy offline copies on activation.
  if (/\/grammatik\/k\d+\.js$/.test(u.pathname)) { e.respondWith(Promise.resolve(new Response('Lesson access requires enrolment.', {status:410,headers:{'Cache-Control':'no-store'}}))); return; }

  if (/\/(core|defs|data)\.bin$/.test(u.pathname) || /\/content\/english\/[0-9a-f]{2}\.json$/.test(u.pathname)) {
    e.respondWith(cacheFirst(e, DATA, true));
    return;
  }

  if (/\/(?:konto\.js|js\/[^/]+\.js|content\/dictionary-english\.json|grammatik\/liv-topics\.json|grammatik\/[^/]+\.js|icon-[^/]+\.png|favicon\.(?:ico|svg)|site\.webmanifest|assets\/brand\/[^/]+\.(?:css|svg))$/.test(u.pathname)) {
    e.respondWith(cacheFirst(e, SHELL));
    return;
  }

  const key = !req.headers.has('Range') && req.mode !== 'navigate' && partKey(u);
  if (key) { e.respondWith(part(e, key)); return; }

  // Only the app's own start page is the offline shell; other pages (such as the course pages in
  // lernen/) load normally and must never replace the saved shell.
  const start = new URL(SCOPE).pathname;
  if (req.mode === 'navigate' && (u.pathname === start || u.pathname === start + 'index.html')) {
    // Start the network request without waiting for storage. A slow-network fallback
    // can win the race before the download finishes, so register the cache work now.
    const net = fetch(req);
    const cache = caches.open(SHELL).catch(() => null);
    saveInBackground(e, net.then(r => {
      if (u.search || !cacheable(r)) return;
      const copy = r.clone();
      return cache.then(c => c?.put(SCOPE, copy));
    }));
    e.respondWith((async () => {
      const saved = async () => (await cache)?.match(SCOPE).catch(() => null);
      let timer;
      const slow = new Promise(resolve => { timer = setTimeout(() => resolve(saved()), 4000); });
      try {
        const r = await Promise.race([net, slow]);
        return r || await net;
      } catch (err) {
        return (await saved()) || Response.error();
      } finally {
        clearTimeout(timer);
      }
    })());
  }
});
