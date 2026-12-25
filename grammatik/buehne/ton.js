/* Der Ton: a film with a voice never plays on without it. Shared by the stage (stage.js) and "Im Dorf".

   Two <audio> players (two voices can speak at once). iPhones only let a page play sound from an element that first
   played inside a tap, so both are started silently in the Start tap (unlock) and then reused for every line; the first
   line waits until that silent start is through. When the browser still doesn't play a line (it refuses, the phone
   holds the sound back, a call or another film stops it, or the recording doesn't arrive), the film pauses and a small
   box offers to turn the sound on. That tap starts the same line's recording inside the tap, the way iPhones want it.
   A recording that fails even then is read silently, like a line that has none. The mute button works as before, and
   muting also closes the box. */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const LIMITS = { stuck: 4000, slow: 20000, still: 8000, off: 400, again: 500, idle: 4000 };   // milliseconds
// a twentieth of a second of silence (WAV)
function silence() {
  const n = 800, b = new DataView(new ArrayBuffer(44 + n * 2)), s = (o, x) => [...x].forEach((c, i) => b.setUint8(o + i, c.charCodeAt(0)));
  s(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 16000, true); b.setUint32(28, 32000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); s(36, 'data'); b.setUint32(40, n * 2, true);
  return URL.createObjectURL(new Blob([b.buffer], { type: 'audio/wav' }));
}

/* box: the element the message opens in (the picture); text: { msg, on, without }
   paused(), setPaused(p): the film's pause (setPaused must call toggle(p)); muted(), mute(): the mute button
   session: tell the phone that this is a film (iOS 17+), so neither its silent switch nor the scenes' small sounds
   (sfx.js) take the voice away; not for pages that use the microphone, which needs the phone's own choice */
export function createTon({ box, text, paused, setPaused, muted, mute, session = true, limits = LIMITS, make = () => new Audio() }) {
  const players = [make(), make()];
  let playing = [], urls = [], startAt = 0, ready = Promise.resolve(), silent = null, el = null, reload = false, told = false, timer = 0;
  let seen; const watchFrom = () => { seen = { at: performance.now(), t: -1, still: 0, off: 0 }; }; watchFrom();

  const kind = (k) => { try { if (session && navigator.audioSession && navigator.audioSession.type !== k) navigator.audioSession.type = k; } catch (e) { /* not on this phone */ } };
  const hold = () => { clearTimeout(timer); kind('playback'); };
  const rest = () => { clearTimeout(timer); timer = setTimeout(() => kind('auto'), limits.idle); };      // a pause between lines is not the end

  // in a tap: every player that has no line of its own starts silently
  function unlock() {
    hold();
    // the first tap makes new ones: a player as old as the page may have been cut off with another film on it
    if (!silent) { silent = silence(); players.forEach((_, i) => { players[i] = make(); }); }
    const free = players.filter((pl) => !playing.includes(pl)); for (const pl of free) pl.src = silent;
    ready = Promise.race([Promise.all(free.map((pl) => pl.play().catch(() => {}))), sleep(1000)]); rest();
  }
  const load = () => playing.forEach((pl, i) => { pl.src = urls[i]; pl.currentTime = startAt; });
  // starts one player: '' when it plays, else why not. A start that never answers counts too: with the sound already
  // here the phone holds it back; without it, the download hangs
  function begin(pl) {
    let done = false;
    const answer = pl.play().then(() => '', (e) => (e && e.name) || 'Error').then((r) => { done = true; return r; });
    const watch = (async () => { for (const t0 = Date.now(); !done;) { await sleep(50); const t = Date.now() - t0; if (t > limits.slow || (t > limits.stuck && pl.readyState > 2)) return 'Stuck'; } return ''; })();
    return Promise.race([answer, watch]);
  }

  // plays a line's recordings together; resolves with the players that play ([]: the line is read silently).
  // live() throws once the learner has jumped elsewhere; resumed() waits until the film is no longer paused
  async function play(list, { live, resumed, offset = 0 }) {
    stop(); await ready; live(); hold();
    startAt = offset;
    urls = list.slice(0, players.length); const mine = playing = players.slice(0, urls.length); load();
    for (let tries = 0; ; tries++) {
      const res = await Promise.all(mine.map(begin)); live();
      if (playing !== mine) return [];                         // muted meanwhile
      if (res.every((r) => !r)) { told = false; watchFrom(); return mine; }
      if (!paused()) {
        const refused = res.some((r) => r === 'NotAllowedError' || r === 'Stuck');
        if (!refused && !tries) { await sleep(limits.again); live(); if (playing !== mine) return []; load(); continue; }
        if (!refused && told) { playing = mine.filter((_, i) => !res[i]); watchFrom(); return playing; }      // the learner tried again: it isn't there
        if (!refused) told = true;
        ask(!refused);
      }
      await resumed(); if (playing !== mine) return [];
    }
  }
  // asked every frame while a line plays: is it over? A voice that stops on its own stops the film
  function over() {
    if (playing.every((pl) => pl.ended || pl.error)) return true;
    const now = performance.now(), dt = Math.min(250, now - seen.at), t = playing.reduce((n, pl) => n + pl.currentTime, 0);
    seen.still = t === seen.t ? seen.still + dt : 0; seen.off = playing.some((pl) => pl.paused && !pl.ended && !pl.error) ? seen.off + dt : 0; seen.at = now; seen.t = t;
    if (seen.off > limits.off) ask(false); else if (seen.still > limits.still) ask(true);
    return false;
  }
  function done() { playing = playing.filter((pl) => !pl.ended); rest(); }
  function stop() {
    for (const pl of playing) pl.pause(); playing = []; rest();
    if (el) { close(); setPaused(false); }
  }
  function toggle(p) {                                          // the film pauses or goes on
    if (p) { for (const pl of playing) pl.pause(); rest(); return; }
    if (el) { close(); if (reload) load(); unlock(); }
    if (playing.length) hold(); watchFrom();
    for (const pl of playing) if (!pl.ended) pl.play().catch(() => {});
  }

  function close() { el.remove(); el = null; }
  function ask(again) {
    reload = again; setPaused(true); if (el) return;
    el = document.createElement('div'); el.id = 'noton';
    el.innerHTML = '<div class="box"><p role="alert"></p><div class="row"><button type="button" class="main"></button><button type="button"></button></div></div>';
    const [on, without] = el.querySelectorAll('button');
    el.querySelector('p').textContent = text.msg; on.textContent = text.on; without.textContent = text.without;
    on.onclick = () => setPaused(false); without.onclick = () => { if (!muted()) mute(); };
    box.appendChild(el);
  }
  addEventListener('pagehide', () => { clearTimeout(timer); kind('auto'); });
  return { players, unlock, play, over, done, stop, toggle, get playing() { return playing; } };
}
