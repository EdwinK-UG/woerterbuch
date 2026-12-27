// Willkommen in Seedorf (Wortschatz A1, Thema 1 "Person"): a street where the topic's 50 words are acted out, and ten
// games. The code and the pictures are here and in assets/seedorf/. The words, sentences, voices and the people's Rive
// files are the topic's private files: the app page asks the Worker for them (film-audio route, the lesson's own rule)
// and hands this frame a list of signed links, name -> { url }. welt.js starts once the texts are here.
const ORT = new URL('../../assets/seedorf/', import.meta.url).href, LAGER = 'wb-seedorf';
const eigen = window.parent === window, los = document.getElementById('los');
if (eigen) location.replace('../../index.html#/v/201');
document.getElementById('zurueck').onclick = () => window.parent.postMessage({ type: 'werkstatt-close' }, location.origin);
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !document.querySelector('#zeige:not([hidden]),#blatt:not([hidden]),#dorfplan:not([hidden])')) document.getElementById('zurueck').click(); });
let liste = null, warten = null;
addEventListener('message', (e) => { if (e.source !== window.parent || e.origin !== location.origin || e.data?.type !== 'werkstatt-audio') return; if (e.data.audio) liste = e.data.audio; warten?.(!!e.data.audio); });
const fragen = () => new Promise((ok) => { const t = setTimeout(() => ok(false), 15000); warten = (gut) => { clearTimeout(t); warten = null; ok(gut); }; window.parent.postMessage({ type: 'werkstatt-ready' }, location.origin); });
// A file is named by its content, so a phone that has it keeps it: the next visit loads almost nothing.
const kiste = window.caches ? caches.open(LAGER).catch(() => null) : Promise.resolve(null);
const schluessel = (url) => new URL('seedorf/' + (new URL(url).searchParams.get('k') || url).replace(/^.*\//, ''), location.href).href;
async function holen(name) {
  const q = liste?.['seedorf|' + name]; if (!q) throw Error('seedorf: ' + name + ' is not in the list');
  const c = await kiste, k = schluessel(q.url), da = c && await c.match(k).catch(() => null); if (da) return da.arrayBuffer();
  for (let n = 0; ; n++) {
    try { const r = await fetch(q.url); if (!r.ok) throw Error(name + ' ' + r.status); const b = await r.arrayBuffer(); if (c) c.put(k, new Response(b.slice(0))).catch(() => {}); return b; }
    catch (e) { if (n > 1) throw e; await new Promise((r) => setTimeout(r, 700 * (n + 1))); }
  }
}
const json = async (name) => JSON.parse(new TextDecoder().decode(await holen(name)));
async function aufraeumen() { const c = await kiste; if (!c) return; const gut = new Set(Object.entries(liste).filter(([n]) => n.startsWith('seedorf|')).map(([, q]) => schluessel(q.url))); for (const k of await c.keys()) if (!gut.has(k.url)) c.delete(k); }
async function beginnen() {
  los.disabled = true; los.textContent = 'Das Dorf wird geladen …';
  try {
    for (let n = 0; !liste && !(await fragen()); n++) { if (n > 2) throw Error('no list'); await new Promise((r) => setTimeout(r, 900)); }
    const { ORTE, WORT, TX } = await json('worte.json'); window.SEEDORF = { ORT, ORTE, WORT, TX, holen, json };
    await import('./welt.js?4029b2b2'); setTimeout(() => aufraeumen().catch(() => {}), 20000);
  } catch (e) {
    console.warn('seedorf', e);
    if (!document.createElement('canvas').getContext('webgl2')) {      // no try will help: say so, and lead back to the list
      const [de, en] = document.querySelectorAll('#start p'); de.textContent = 'Dieser Browser kann das Dorf leider nicht zeichnen. Die Wortliste und die Übungen funktionieren trotzdem.'; en.textContent = 'This browser cannot draw the village (it needs WebGL 2). The word list and the exercises still work.';
      los.disabled = false; los.textContent = 'Zurück zum Kapitel'; los.onclick = () => document.getElementById('zurueck').click(); return;
    }
    los.disabled = false; los.textContent = 'Noch einmal versuchen'; los.onclick = () => (window.SEEDORF ? location.reload() : beginnen());
  }
}
if (!eigen) beginnen();
