#!/usr/bin/env node
/* Records German audio for dictionary headwords and example sentences with Azure Speech (voice Seraphina)
   or, with --provider polly, Amazon Polly (voice Vicki, neural engine).

   node tools/dictionary-audio.cjs --dry                 count what is left and what it would cost
   node tools/dictionary-audio.cjs --limit 100           record the next 100 clips
   node tools/dictionary-audio.cjs                       record everything that is missing
   options: --core (★ core entries only), --concurrency 6, --budget 3000000 (characters, across all runs),
            --online (count a clip as done when media.deutschklinik.com already serves it, so nothing that is
            already live is paid for twice; use it when this computer does not hold every recording),
            --provider azure|polly (default azure)

   Each clip is named after sha256(VOICE + "\n" + text), so the page can find a clip from the text alone,
   with no manifest. The page tries Seraphina first, then Vicki; a text counts as done when either exists,
   so Polly only fills what Azure did not record. Existing files are skipped, so the run can stop and resume at any point.
   Core entries go first, so a partial run covers the most useful words.
   Single words still prefer Wikimedia Commons recordings on the page; these clips fill the gaps.
   Azure's key is read from .env.azure (AZURE_SPEECH_KEY, AZURE_SPEECH_REGION). Polly's from .env.aws
   (AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, optional AWS_SESSION_TOKEN, AWS_REGION; default eu-central-1),
   or else from the same AWS_* environment variables. Keys are never printed. */
"use strict";
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const crypto = require("node:crypto");

const root = path.resolve(__dirname, "..");
require(path.join(root, "js/dictionary-english.js"));
const argv = process.argv.slice(2);
const flag = (n, d) => { const i = argv.indexOf("--" + n); return i < 0 ? d : argv[i + 1]; };
const has = n => argv.includes("--" + n);
const die = m => { console.error("\n" + m + "\n"); process.exit(1); };

// The page looks for a clip under each voice in this order (VOICES in index.html must match).
const PROVIDERS = {
  azure: { voice: "de-DE-SeraphinaMultilingualNeural", usage: "usage.json", price: 15, concurrency: 6 },   // USD per million characters (price list, 2026-11-22)
  polly: { voice: "polly-de-DE-Vicki-neural", usage: "usage-polly.json", price: 16, concurrency: 4 },      // neural engine (price list, 2026-12-17)
};
const VOICES = [PROVIDERS.azure.voice, PROVIDERS.polly.voice];
const provider = flag("provider", "azure");
if (!PROVIDERS[provider]) die("--provider must be azure or polly.");
const { voice: VOICE, price: PRICE_PER_MILLION } = PROVIDERS[provider];
const OUT = process.env.DICTIONARY_AUDIO_DIR || path.join(root, ".local/dictionary-audio");
const CLIPS = path.join(OUT, "v1");
const USAGE = path.join(OUT, PROVIDERS[provider].usage);
const limit = Number(flag("limit", Infinity)), concurrency = Number(flag("concurrency", PROVIDERS[provider].concurrency));
const budget = Number(flag("budget", 3000000));

// Same cleanup as plainW() in index.html, so page and tool agree on the text.
const plainW = w => w.replace(/[¹²³⁴⁵⁶⁷⁸⁹]/g, "").replace(/^-|-$/g, "").trim();
const MEDIA = "https://media.deutschklinik.com/audio/v1/";
const clipName = (text, voice = VOICE) => crypto.createHash("sha256").update(voice + "\n" + text).digest("hex").slice(0, 32) + ".mp3";
const haveLocal = text => VOICES.some(v => fs.existsSync(path.join(CLIPS, clipName(text, v))));
const xml = s => s.replace(/[<>&'"]/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" }[c]));

function texts() {
  const read = n => JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(root, n))));
  const core = read("core.bin"), defs = read("defs.bin");
  if (core.e.length !== defs.length) die("Dictionary files do not match.");
  const first = [], rest = [], seen = new Set();
  core.e.forEach((row, i) => {
    const isCore = /class="core"/.test(defs[i][0]);
    if (has("core") && !isCore) return;
    const list = isCore ? first : rest;
    const add = (kind, text) => { if (text && !seen.has(text)) { seen.add(text); list.push({ kind, text }); } };
    add("word", plainW(row[0]));
    for (const item of DictionaryEnglish.source(row[0], defs[i][0])) if (item.kind === "example") add("example", item.text);
  });
  return first.concat(rest);
}

const readEnv = name => {
  const file = path.join(root, name);
  return fs.existsSync(file) ? Object.fromEntries(fs.readFileSync(file, "utf8").split("\n").filter(l => l.includes("=")).map(l => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()])) : null;
};
function env() {
  if (provider === "polly") {
    const vars = Object.assign({}, ...["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY", "AWS_SESSION_TOKEN", "AWS_REGION"].filter(k => process.env[k]).map(k => ({ [k]: process.env[k] })), readEnv(".env.aws") || {});
    vars.AWS_REGION = vars.AWS_REGION || "eu-central-1";
    if (!/^(AKIA|ASIA)[A-Z0-9]{12,}$/.test(vars.AWS_ACCESS_KEY_ID || "")) die("No valid AWS_ACCESS_KEY_ID in .env.aws or the environment.");
    if (!/^\S{30,}$/.test(vars.AWS_SECRET_ACCESS_KEY || "")) die("No valid AWS_SECRET_ACCESS_KEY in .env.aws or the environment.");
    if (!/^[a-z]{2}(-[a-z]+)+-\d$/.test(vars.AWS_REGION)) die("AWS_REGION looks wrong: " + vars.AWS_REGION);
    return vars;
  }
  const vars = readEnv(".env.azure");
  if (!vars) die("No .env.azure. Save the Azure Speech key there first.");
  if (!/^[A-Za-z0-9]{20,}$/.test(vars.AZURE_SPEECH_KEY || "")) die(".env.azure has no valid AZURE_SPEECH_KEY.");
  if (!/^[a-z0-9]+$/.test(vars.AZURE_SPEECH_REGION || "")) die(".env.azure has no valid AZURE_SPEECH_REGION.");
  return vars;
}

// AWS Signature Version 4, for one request (https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_sigv-create-signed-request.html)
function signV4({ method, host, path: p, query = "", headers, body, region, service, key, secret, token, now = new Date() }) {
  const sha = d => crypto.createHash("sha256").update(d).digest("hex"), hmac = (k, d) => crypto.createHmac("sha256", k).update(d).digest();
  const amzDate = now.toISOString().replace(/[-:]|\.\d{3}/g, ""), day = amzDate.slice(0, 8);
  const h = Object.assign({}, headers, { host, "x-amz-date": amzDate }, token ? { "x-amz-security-token": token } : {});
  const names = Object.keys(h).map(n => n.toLowerCase()).sort(), lower = Object.fromEntries(Object.entries(h).map(([k, v]) => [k.toLowerCase(), String(v).trim().replace(/\s+/g, " ")]));
  const signed = names.join(";"), canonical = [method, p, query, names.map(n => n + ":" + lower[n] + "\n").join(""), signed, sha(body)].join("\n");
  const scope = `${day}/${region}/${service}/aws4_request`, toSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha(canonical)].join("\n");
  const kSign = hmac(hmac(hmac(hmac("AWS4" + secret, day), region), service), "aws4_request");
  const signature = crypto.createHmac("sha256", kSign).update(toSign).digest("hex");
  delete h.host;
  return Object.assign(h, { Authorization: `AWS4-HMAC-SHA256 Credential=${key}/${scope}, SignedHeaders=${signed}, Signature=${signature}` });
}

async function recordPolly(text, { AWS_ACCESS_KEY_ID: key, AWS_SECRET_ACCESS_KEY: secret, AWS_SESSION_TOKEN: token, AWS_REGION: region }) {
  const host = `polly.${region}.amazonaws.com`, body = JSON.stringify({ Engine: "neural", LanguageCode: "de-DE", OutputFormat: "mp3", SampleRate: "24000", Text: text, TextType: "text", VoiceId: "Vicki" });
  for (let attempt = 0; ; attempt++) {
    const headers = signV4({ method: "POST", host, path: "/v1/speech", headers: { "content-type": "application/json" }, body, region, service: "polly", key, secret, token });
    const res = await fetch(`https://${host}/v1/speech`, { method: "POST", body, headers, signal: AbortSignal.timeout(60000) }).catch(error => ({ ok: false, status: 0, error }));
    if (res.ok) {
      const bytes = Buffer.from(await res.arrayBuffer());
      if (bytes.length < 1000) throw Error("Suspiciously short audio for: " + text);
      return bytes;
    }
    const detail = res.text ? (await res.text().catch(() => "")).slice(0, 200) : "";
    if (res.status === 401 || res.status === 403) die("AWS refused the request (HTTP " + res.status + "): " + detail.replace(/AKIA\w+|ASIA\w+/g, "[key]"));
    if (res.status === 400 && !/Throttl/i.test(detail)) throw Error("Polly rejected the text (HTTP 400): " + text + " " + detail);
    if (attempt >= 6) throw Error("Gave up after retries (HTTP " + res.status + "): " + text);
    await new Promise(r => setTimeout(r, 1000 * 2 ** attempt));
  }
}

async function recordAzure(text, { AZURE_SPEECH_KEY: key, AZURE_SPEECH_REGION: region }) {
  const ssml = `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='de-DE'><voice name='${VOICE}'><lang xml:lang='de-DE'>${xml(text)}</lang></voice></speak>`;
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`, {
      method: "POST", body: ssml, signal: AbortSignal.timeout(60000),
      headers: { "Ocp-Apim-Subscription-Key": key, "Content-Type": "application/ssml+xml", "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3", "User-Agent": "dictionary-audio" },
    }).catch(error => ({ ok: false, status: 0, error }));
    if (res.ok) {
      const bytes = Buffer.from(await res.arrayBuffer());
      if (bytes.length < 1000) throw Error("Suspiciously short audio for: " + text);
      return bytes;
    }
    if (res.status === 401 || res.status === 403) die("Azure refused the key (HTTP " + res.status + ").");
    if (res.status === 400) throw Error("Azure rejected the text (HTTP 400): " + text);
    if (attempt >= 5) throw Error("Gave up after retries (HTTP " + res.status + "): " + text);
    await new Promise(r => setTimeout(r, 1000 * 2 ** attempt));
  }
}

// Keeps only the texts whose clip the media server does not serve yet (HEAD requests, 404 = missing).
async function notOnline(list) {
  const keep = new Array(list.length).fill(true); let next = 0, checked = 0;
  async function worker() {
    while (next < list.length) {
      const i = next++;
      for (const v of VOICES) {   // done if the page can already play it in any voice
        let status = 0;
        for (let attempt = 0; attempt < 5 && !status; attempt++) {
          const res = await fetch(MEDIA + clipName(list[i].text, v), { method: "HEAD", signal: AbortSignal.timeout(20000) }).catch(() => null);
          if (res && (res.status === 200 || res.status === 404)) status = res.status; else await new Promise(r => setTimeout(r, 500 * 2 ** attempt));
        }
        if (status === 200) { keep[i] = false; break; }   // unknown after 5 tries: keep it, a recording is safer than a gap
      }
      if (++checked % 5000 === 0) console.log(`checked ${checked}/${list.length} online …`);
    }
  }
  await Promise.all(Array.from({ length: 32 }, worker));
  return list.filter((_, i) => keep[i]);
}

if (require.main !== module) { module.exports = { signV4, clipName, VOICES }; return; }   // for tests

(async () => {
  fs.mkdirSync(CLIPS, { recursive: true });
  const all = texts();
  let todo = all.filter(t => !haveLocal(t.text));
  if (has("online")) todo = await notOnline(todo);
  const batch = todo.slice(0, limit);
  const chars = batch.reduce((n, t) => n + t.text.length, 0);
  const usage = fs.existsSync(USAGE) ? JSON.parse(fs.readFileSync(USAGE, "utf8")) : { characters: 0 };
  console.log(`Voice ${VOICE}. ${all.length} clips in total, ${all.length - todo.length} already recorded, ${todo.length} missing.`);
  console.log(`This run: ${batch.length} clips, ${chars} characters, about $${(chars / 1e6 * PRICE_PER_MILLION).toFixed(2)}. Used so far: ${usage.characters} characters.`);
  if (has("dry") || !batch.length) return;
  if (usage.characters + chars > budget) die(`That would pass the ${budget}-character budget. Raise it with --budget if intended.`);
  const vars = env();
  let next = 0, done = 0, failed = 0, spent = 0;
  const save = () => fs.writeFileSync(USAGE, JSON.stringify({ characters: usage.characters + spent, voice: VOICE, updated: new Date().toISOString() }, null, 2) + "\n");
  const record = provider === "polly" ? recordPolly : recordAzure;
  async function worker() {
    while (next < batch.length) {
      const t = batch[next++];
      try {
        const bytes = await record(t.text, vars);
        const file = path.join(CLIPS, clipName(t.text));
        fs.writeFileSync(file + ".part", bytes); fs.renameSync(file + ".part", file);
        done++;
      } catch (error) { failed++; console.warn(error.message); }
      spent += t.text.length; // Azure bills characters sent, even for a failed clip.
      if ((done + failed) % 200 === 0) { save(); console.log(`${done + failed}/${batch.length} …`); }
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker));
  save();
  console.log(`Recorded ${done} clips${failed ? `, ${failed} failed (run again to retry)` : ""}. Files in ${path.relative(root, CLIPS)}/`);
})();
