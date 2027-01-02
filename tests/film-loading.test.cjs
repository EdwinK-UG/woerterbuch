const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const engine = fs.readFileSync("grammatik/grammatik.js", "utf8");
const warmSource = engine.slice(engine.indexOf("function warmFilm(n) {"), engine.indexOf("async function openLiv(n=1) {"));
const page = '<link rel="preload" href="../../x/rive.js" as="script" crossorigin><link rel="modulepreload" href="../buehne/stage.js?v=1"><link rel="stylesheet" href="../buehne/stage.css?v=2"><link rel="icon" href="no.svg">';
function warm(over = {}) {
  const asked = [], lists = [];
  const context = vm.createContext({
    URL, document: { baseURI: "https://fixture.invalid/" }, navigator: { connection: null }, window: { APP_CONFIG: { openAccess: true } },
    chLevel: () => "A1", isV: () => false, englishFilm: () => "a1", acct: () => null, allowed: () => true, openingOf: () => null,
    WERKSTATT: {}, c1Films: new Set(), filmAudio: (n, edition) => lists.push([n, edition]),
    fetch: async url => { asked.push(String(url)); return { ok: true, text: async () => page }; }, ...over,
  });
  vm.runInContext(warmSource, context);
  return { asked, lists, context, go: async n => { context.warmFilm(n); await new Promise(r => setTimeout(r, 5)); } };
}

test("a chapter with a film fetches the recordings list and the film's files together with the lesson", async () => {
  const a1 = warm(); await a1.go(2);
  assert.deepEqual(a1.lists, [[2, "a1"]]);
  assert.match(a1.asked[0], /grammatik\/a1\/index\.html\?v=6&chapter=2$/);
  assert.deepEqual(a1.asked.slice(1), ["https://fixture.invalid/x/rive.js", "https://fixture.invalid/grammatik/buehne/stage.js?v=1", "https://fixture.invalid/grammatik/buehne/stage.css?v=2"]);
  const c1 = warm({ englishFilm: () => "", c1Films: new Set([417, 426]) }); await c1.go(417);
  assert.match(c1.asked[0], /grammatik\/c1\/repair\.html/);
});

test("nothing is fetched early without a film, without access, signed out, or beyond what a saving phone wants", async () => {
  for (const over of [{ englishFilm: () => "" }, { isV: () => true }, { allowed: () => false }, { window: { APP_CONFIG: { openAccess: false } } }]) {
    const run = warm(over); await run.go(2);
    assert.deepEqual([run.asked, run.lists], [[], []]);
  }
  for (const over of [{ navigator: { connection: { saveData: true } } }, { openingOf: () => ({ page: "x" }) }]) {
    const run = warm(over); await run.go(2);
    assert.equal(run.lists.length, 1); assert.deepEqual(run.asked, []);
  }
});

test("the list of chapters brings the player's files ahead once, never on a slow or saving connection", async () => {
  const now = fn => fn(), run = warm({ setTimeout: now, isGram: () => true });
  run.context.warmPlayer(); run.context.warmPlayer(); await new Promise(r => setTimeout(r, 5));
  assert.equal(run.asked.filter(a => /a1\/index\.html/.test(a)).length, 1); assert.equal(run.asked.length, 4);
  for (const connection of [{ saveData: true }, { effectiveType: "2g" }]) {
    const off = warm({ setTimeout: now, isGram: () => true, navigator: { connection } });
    off.context.warmPlayer(); assert.deepEqual(off.asked, []);
  }
});

// The service worker keeps film files as long as their folder has not changed.
function worker(versions, kept = new Map()) {
  const scope = "https://fixture.invalid/site/", on = {}, downloads = [];
  const cache = {
    match: async key => kept.get(key.url || key)?.clone(), put: async (key, r) => { kept.set(key, r); },
    keys: async () => [...kept.keys()].map(url => ({ url })), delete: async key => kept.delete(key.url || key),
  };
  vm.runInNewContext(fs.readFileSync("sw.js", "utf8"), {
    URL, Response, setTimeout, clearTimeout, SHELL_RELEASE: "fixture", SHELL_ASSETS: [], PART_VERSIONS: versions, importScripts() {},
    self: { location: new URL("sw.js", scope), registration: { scope }, clients: { claim: async () => {} }, addEventListener(name, fn) { on[name] = fn; } },
    caches: { open: async () => cache, keys: async () => [], delete: async () => true },
    fetch: async (url, options) => { downloads.push([url, options?.cache]); return new Response("file", { headers: { "Content-Type": "text/javascript", "Cache-Control": "max-age=600" } }); },
  });
  const ask = async (file, extra = {}) => {
    let response; const work = [];
    on.fetch({ request: { url: scope + file, method: "GET", mode: "cors", headers: new Headers(), ...extra }, respondWith: p => { response = p; }, waitUntil: p => work.push(p) });
    const r = await response; if (!r) return null;
    const text = await r.text(); await Promise.all(work); return text;
  };
  return { ask, downloads, kept, activate: async () => { let p; on.activate({ waitUntil: x => { p = x; } }); await p; } };
}
const V1 = { "grammatik/buehne": "aaaa1111", "assets/scene": "bbbb1111" };

test("a film file is downloaded once, also when page and film ask at the same moment, and then kept", async () => {
  const sw = worker(V1);
  assert.deepEqual(await Promise.all([sw.ask("grammatik/buehne/stage.js?v=7"), sw.ask("grammatik/buehne/stage.js?v=7")]), ["file", "file"]);
  assert.equal(await sw.ask("grammatik/buehne/stage.js?v=7"), "file");
  assert.equal(sw.downloads.length, 1);
  assert.match(sw.downloads[0][0], /stage\.js\?v=7&part=aaaa1111$/);
});

test("a changed folder loads afresh and its old copies go; an unchanged one stays", async () => {
  const first = worker(V1);
  await first.ask("grammatik/buehne/stage.js?v=7"); await first.ask("assets/scene/sets/haus/a.webp");
  const second = worker({ ...V1, "grammatik/buehne": "aaaa2222" }, first.kept);
  await second.activate();
  assert.deepEqual([...second.kept.keys()].map(k => k.replace(/.*part=/, "")), ["bbbb1111"]);
  await second.ask("grammatik/buehne/stage.js?v=7"); await second.ask("assets/scene/sets/haus/a.webp");
  assert.equal(second.downloads.length, 1);
});

test("an address made from the file itself is asked for as it is and outlives other changes in its folder", async () => {
  const first = worker(V1);
  await first.ask("grammatik/buehne/stage.js?v=3149145693"); await first.ask("grammatik/buehne/szene.js?v=3149145693");
  assert.deepEqual(first.downloads.map(d => d[0].split("/").pop()), ["stage.js?v=3149145693", "szene.js?v=3149145693"]);
  const second = worker({ ...V1, "grammatik/buehne": "aaaa2222" }, first.kept);
  await second.ask("grammatik/buehne/stage.js?v=1234567890");            // this one changed
  await second.activate();
  assert.deepEqual([...second.kept.keys()].map(k => k.split("/").pop()).sort(), ["stage.js?v=1234567890", "szene.js?v=3149145693"]);
  await second.ask("grammatik/buehne/szene.js?v=3149145693");
  assert.equal(second.downloads.length, 1);
});

test("a retry goes past the kept copy; unknown folders, sound ranges and pages are left to the browser", async () => {
  const sw = worker(V1);
  await sw.ask("grammatik/buehne/stage.js"); await sw.ask("grammatik/buehne/stage.js", { cache: "reload" });
  assert.deepEqual(sw.downloads.map(d => d[1]), ["default", "reload"]);
  assert.equal(await sw.ask("grammatik/fremd/x.js"), null);
  assert.equal(await sw.ask("grammatik/buehne/stage.js", { headers: new Headers({ Range: "bytes=0-9" }) }), null);
  assert.equal(await sw.ask("grammatik/buehne/stage.js", { mode: "navigate" }), null);
});

test("every part of a film has one address, and the page names all of them in its head", () => {
  const head = fs.readFileSync("grammatik/a1/index.html", "utf8");
  const named = [...head.matchAll(/<link rel="modulepreload" href="([^"]+)"/g)].map(m => m[1]);
  assert.ok(named.length > 10);
  const files = named.map(a => a.split("?")[0]);
  assert.equal(new Set(files).size, files.length);
  assert.match(head, /rel="preload" href="[^"]*rive\.js[^"]*" as="script" crossorigin/);
  assert.match(head, /rel="preload" href="[^"]*rive\.wasm[^"]*" as="fetch"/);
});

test("an icon only the lessons use comes from our own small file; the full library is the last way out", () => {
  const { JSDOM } = require("jsdom"), { window: w } = new JSDOM('<body><i data-lucide="house"></i><i data-lucide="thermometer"></i></body>', { runScripts: "outside-only" });
  Object.defineProperty(w.document, "currentScript", { value: { dataset: { lessons: "js/icons-lessons.js?v=1" } } });
  const asked = () => [...w.document.querySelectorAll("head script")].map(s => s.src);
  w.eval(fs.readFileSync("js/icons.js", "utf8"));
  w.lucide.createIcons(); w.lucide.createIcons();
  assert.deepEqual(asked(), ["js/icons-lessons.js?v=1"]);
  w.eval(fs.readFileSync("js/icons-lessons.js", "utf8")); w.document.querySelector("head script").onload();
  assert.equal(w.document.querySelectorAll("svg.lucide").length, 2); assert.equal(asked().length, 1);
  w.document.body.insertAdjacentHTML("beforeend", '<i data-lucide="no-such-icon-yet"></i>'); w.lucide.createIcons(); w.lucide.createIcons();
  assert.equal(asked().length, 2); assert.match(asked()[1], /unpkg\.com\/lucide/);
});
