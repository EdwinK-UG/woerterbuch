#!/usr/bin/env node
"use strict";
/* Checks in a real Chrome that a film never plays without its characters (grammatik/buehne/figuren.js): its downloads
   are made to fail, hang and come back. The film is a tiny made-up one (no lesson text, no recordings, no sound), put
   in place of the private lines file, on the real pages. Needs the internet and a local server for this folder.

     node tools/figuren-check.cjs [--base http://127.0.0.1:8798] [--out <folder for the pictures>] [--only <text>]

   Exits 1 if a case fails. */
const { spawn } = require("node:child_process"), fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const opt = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const BASE = opt("base", "http://127.0.0.1:8798"), OUT = opt("out", fs.mkdtempSync(path.join(os.tmpdir(), "figuren-"))), ONLY = opt("only", "");
const CHROME = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
fs.mkdirSync(OUT, { recursive: true });

const say = (who, text) => ({ who, text });
const FILM = { title: "Test", start: { title: "Test", text: "Test" }, lines: { a1: say("anton", "Eins."), a2: say("lena", "Zwei.") }, practice: [], practiceStage: { cast: ["anton"] }, parts: {},
  acts: [{ name: "Eins", cast: ["anton"], beats: [[{ place: { anton: { x: 0 } } }], [{ say: "a1" }]] }, { name: "Zwei", cast: ["lena"], beats: [[{ place: { lena: { x: 0 } } }], [{ say: "a2" }], [{ wait: 60 }]] }] };
const DORF = { lines: { e01: say("elisa", "Eins."), l01: say("liv", "Zwei."), e02: say("elisa", "Drei.") }, practice: [] };
const FILMPAGE = "/grammatik/klammer/index.html?local&debug", EN = FILMPAGE + "&lang=en", DORFPAGE = "/grammatik/dorf/index.html?local";

(async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "figuren-chrome-")), port = 9300 + Math.floor(Math.random() * 400);
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--mute-audio", "--disable-audio-output",
    "--autoplay-policy=no-user-gesture-required", "--disable-background-timer-throttling", "--disable-renderer-backgrounding", "about:blank"], { stdio: "ignore" });
  const bad = [];
  try {
    let list; for (let i = 0; i < 150 && !(list && list.some((t) => t.type === "page")); i++) { await sleep(200); try { list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); } catch (e) { /* starting */ } }
    const ws = new WebSocket(list.find((t) => t.type === "page").webSocketDebuggerUrl); await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
    let id = 0, rule = () => "ok", seen = []; const wait = new Map();
    const cmd = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); return; }
      if (m.method !== "Fetch.requestPaused") return;
      const url = m.params.request.url, requestId = m.params.requestId;
      if (url.includes("/.local/") && url.includes("lines.json")) {
        const body = Buffer.from(JSON.stringify(url.includes("a1k1") ? DORF : FILM)).toString("base64");
        cmd("Fetch.fulfillRequest", { requestId, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: "application/json" }], body }); return;
      }
      const what = /rive\.js|\.wasm|\.riv(\?|$)/.test(url) ? rule(url, seen.filter((u) => u === url).length) : "ok";
      if (/rive\.js|\.wasm|\.riv(\?|$)/.test(url)) seen.push(url);
      if (what === "fail") cmd("Fetch.failRequest", { requestId, errorReason: "InternetDisconnected" });
      else if (what !== "hang") cmd("Fetch.continueRequest", { requestId });
    };
    const ev = async (expression) => { const r = await cmd("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); return r.result && r.result.result && r.result.result.value; };
    const until = async (what, expression, sec = 30) => { for (let i = 0; i < sec * 5; i++) { if (await ev(expression)) return true; await sleep(200); } throw Error("never happened: " + what); };
    const check = (what, ok) => { if (!ok) throw Error(what); };
    const size = (w, h) => cmd("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 900 });
    const shot = async (name) => { await sleep(500); const r = await cmd("Page.captureScreenshot", { format: "jpeg", quality: 80 }); fs.writeFileSync(path.join(OUT, name + ".jpg"), Buffer.from(r.result.data, "base64")); };
    const open = async (page, r) => { await cmd("Page.navigate", { url: "about:blank" }); await sleep(300); seen = []; rule = r; await cmd("Page.navigate", { url: BASE + page }); };
    const count = (re) => seen.filter((u) => re.test(u)).length;
    const READY = "!!document.getElementById('goWatch') && !document.getElementById('goWatch').disabled", BOX = "!!document.getElementById('nofig')";
    const CAN = BOX + " && !document.querySelector('#nofig button').disabled", AGAIN = "document.querySelector('#nofig button').click(), true";
    const WATCH = "document.getElementById('goWatch').click(), true", on = (k) => `__stage.A.${k}.cv.classList.contains('on')`, line = (l) => `!!__stage.S.line && __stage.S.line.id === '${l}'`;
    const plays = async () => { await ev(WATCH); await until("act 1 with Anton", line("a1") + " && " + on("anton")); await until("act 2 with Lena", line("a2") + " && " + on("lena")); };
    await cmd("Page.enable"); await cmd("Runtime.enable"); await cmd("Network.enable"); await cmd("Network.setCacheDisabled", { cacheDisabled: true });
    await cmd("Fetch.enable", { patterns: [{ urlPattern: "*" }] }); await size(390, 844);

    const CASES = {
      "a normal load": async () => {
        await open(FILMPAGE, () => "ok"); await until("ready", READY); check("no box", !(await ev(BOX))); await plays();
        check("one engine, one wasm, one file per figure: " + seen.join(" "), count(/rive\.js/) <= 2 && count(/\.wasm/) === 1 && count(/\.riv/) === 3);
        check("Rive's own servers", seen.every((u) => !/unpkg.*rive\.js|jsdelivr.*wasm/.test(u))); await shot("normal");
      },
      "rive.js fails once, then loads by itself": async () => {
        await open(FILMPAGE, (u) => (/jsdelivr.*rive\.js/.test(u) ? "fail" : "ok")); await until("ready", READY);
        check("from the other server", count(/unpkg.*rive\.js/) === 1); check("no box", !(await ev(BOX))); await plays();
      },
      "rive.js keeps failing: the message, then the retry button": async () => {
        let down = true; await open(FILMPAGE, (u) => (down && /rive\.js/.test(u) ? "fail" : "ok")); await until("the box", CAN);
        check("the film cannot start", !(await ev(READY))); check("the start box is hidden", await ev("getComputedStyle(document.getElementById('start')).visibility === 'hidden'"));
        check("German", await ev("/^Die Figuren laden gerade nicht/.test(document.querySelector('#nofig p').textContent)"));
        await shot("message-de-390x844"); await size(844, 390); await shot("message-de-844x390"); await size(320, 640); await shot("message-de-320x640"); await size(1280, 800); await shot("message-de-1280x800"); await size(390, 844);
        check("still down: the film still cannot start", !(await ev(READY)));
        await ev(AGAIN); check("the button waits", await ev("document.querySelector('#nofig button').disabled")); await until("the button again", CAN);
        down = false; await ev(AGAIN); await until("ready", READY); check("no box", !(await ev(BOX))); await plays();
      },
      "the wasm keeps failing; the connection comes back": async () => {
        let down = true; await open(EN, (u) => (down && /\.wasm/.test(u) ? "fail" : "ok")); await until("the box", CAN); check("the film cannot start", !(await ev(READY)));
        check("English", await ev("/^The characters aren/.test(document.querySelector('#nofig p').textContent)")); await shot("message-en-390x844");
        down = false; await ev("dispatchEvent(new Event('online')), true"); await until("ready without a tap", READY); check("no box", !(await ev(BOX))); await plays();
      },
      "the wasm hangs: the message after 40 seconds, then the retry button": async () => {
        await open(FILMPAGE, (u, n) => (/unpkg.*wasm/.test(u) && n === 0 ? "hang" : "ok")); await sleep(15000); check("not yet", !(await ev(BOX)));
        await until("the box", CAN, 40); check("the film cannot start", !(await ev(READY)));
        await ev(AGAIN); await until("ready", READY); check("from the other server", count(/jsdelivr.*rive\.wasm/) === 1); await plays();
      },
      "a figure's file hangs": async () => {
        await open(FILMPAGE, (u, n) => (/a02\.riv/.test(u) && n === 0 ? "hang" : "ok")); await until("the box", CAN, 60); check("the film cannot start", !(await ev(READY)));
        await ev(AGAIN); await until("ready", READY, 60); await plays();
      },
      "a later figure fails: the film waits before her act, then goes on": async () => {
        let down = true; await open(FILMPAGE, (u) => (down && /a03\.riv/.test(u) ? "fail" : "ok")); await until("ready", READY); check("no box before she is needed", !(await ev(BOX)));
        await ev(WATCH); await until("act 1 with Anton", line("a1") + " && " + on("anton")); await until("the box", CAN); check("act 2 has not begun", !(await ev(line("a2")))); await shot("message-in-film");
        await ev("document.getElementById('prev').click(), true"); await until("back in act 1: no box", "!(" + BOX + ") && __stage.S.scene === 0"); await until("the box again", CAN);
        down = false; await ev(AGAIN); await until("act 2 with Lena", line("a2") + " && " + on("lena")); check("no box", !(await ev(BOX)));
      },
      "Im Dorf: rive.js fails, the film waits for Liv": async () => {
        let down = true; await open(DORFPAGE, (u) => (down && /rive\.js/.test(u) ? "fail" : "ok")); await until("ready", READY); await ev(WATCH);
        await until("the box before Liv's scene", CAN + " && __dorf.S.scene === 1", 40); check("no Liv yet", !(await ev("__dorf.A.liv.show && !!__dorf.A.liv.r"))); await shot("dorf-message");
        down = false; await ev(AGAIN); const all = "['liv','opa','huber'].every((k) => __dorf.A[k].cv.classList.contains('on'))"; await until("Liv, Opa and Frau Huber", all); check("no box", !(await ev(BOX))); await shot("dorf-after");
      },
      "Im Dorf: a normal load": async () => {
        await open(DORFPAGE, () => "ok"); await until("ready", READY); await ev(WATCH); await until("Liv", "__dorf.S.scene === 1 && __dorf.A.liv.cv.classList.contains('on')", 40); check("no box", !(await ev(BOX)));
      },
    };
    for (const [name, run] of Object.entries(CASES)) {
      if (!name.includes(ONLY)) continue;
      const t = Date.now();
      try { await run(); console.log("ok   ", name, `(${((Date.now() - t) / 1000).toFixed(0)} s)`); }
      catch (e) { bad.push(name); console.log("FAILED", name, "–", e.message, "\n       asked for:", seen.map((u) => u.replace(/^.*?\/\/([^/]+).*\//, "$1/")).join(" ")); await shot("failed-" + bad.length); }
    }
    console.log(`pictures: ${OUT}`);
  } finally { chrome.kill(); await sleep(500); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); }
  if (bad.length) { console.error(`${bad.length} failed`); process.exit(1); }
})().catch((e) => { console.error(e.message || e); process.exit(1); });
