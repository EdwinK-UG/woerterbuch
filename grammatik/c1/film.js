// The film of a guided C1 lesson: one frame for the whole chapter. Every kind of film answers the same few wishes, so that
// the lesson (guide.js) never has to know which one it shows:
//   part(i)            the section i is ready to start        ahead(i)   fetch that section already
//   play()             plays the section from its start        pause()
//   still(span)        the picture of a sentence              line(span, slow)   plays just this sentence
//   round(k)           the picture of the film's exercise k   answer(ok, text, order, index) · again()
//   bare(on)           only the picture, without the film's own controls
//   ideas(list)        where the section's ideas begin and end (beats.js): the film stops after each one and says so (onIdea)
//   idea(k, slow)      plays the idea k                   pace({speed, through})   through: the film doesn't stop
// A span is [line, from, to] in seconds. The board films and the 3D film bring these functions themselves (stage.js,
// repair.js, uhrwerkstatt/main.js); for the character scenes (grammatik/buehne/) they are made here.
(() => {
'use strict';

const GUIDED = `html.guided,html.guided body{background:transparent;margin:0}
html.guided #app{max-width:none}html.guided #stage{border-radius:0}
html.guided :is(#try,#prev,#next,#dots,#score,#start h2,#start p,#load,#goTry,#meta){display:none!important}
html.guided #panel{visibility:visible!important;flex-direction:row;align-items:center;gap:12px}
html.guided #ctl{order:-1;flex:none}html.guided #clip-track{flex:1;min-width:0}
#clip-track{display:flex;align-items:center;gap:12px;color:var(--mut);font:600 13px system-ui;font-variant-numeric:tabular-nums}
#clip-track input{min-width:0;flex:1;cursor:pointer;accent-color:#207659;margin:0;height:32px}
#clip-track output{min-width:4ch;text-align:end}
html.guided #start{background:none}html.guided #start .box{background:none;box-shadow:none;padding:0;border:0}
html.guided #goWatch{border:0;border-radius:30px;min-height:48px;padding:0 24px;font-size:16px;font-weight:650;background:#204b3e;color:#fff;box-shadow:0 3px 14px #0004;cursor:pointer}
html.guided:is(.bare,.poster) #cap{visibility:hidden!important}
html.guided.bare :is(#panel,#start,#corner){display:none!important}html.guided.bare #stage{flex:1 1 100%}`;
const wait = ms => new Promise(r => setTimeout(r, ms));

// ---------- a character scene
function scenePlayer(win, sound, done, texts, tell) {
  const { B, S, A, D, bubble } = win.__szene, root = win.document.documentElement, all = [...S.scenes];
  const style = win.document.createElement('style'); style.textContent = GUIDED; win.document.head.append(style); root.classList.add('guided');
  B.$('goWatch').textContent = texts.play; B.$('goWatch').disabled = false;
  const box = B.$('start'), voice = new Audio(); let turn = 0, k = 0, end = null;
  // the learner's speed; the ideas of the section, the one that is on and the one the scene waits in front of
  let speed = 1, slower = false, through = false, ideas = [], on = 0, halted = -1;
  voice.preservesPitch = true;
  const hush = () => { voice.pause(); end?.(false); };
  // in a still picture only the one who speaks moves
  const talk = a => { for (const x of Object.values(A)) if (x.r) { B.setB(x, 'talking', x === a); if (S.paused) x === a ? x.r.play() : setTimeout(() => { if (S.paused && !x.talks) x.r.pause(); }, 350); x.talks = x === a; } };
  const calm = () => { turn++; hush(); B.abortAll(); talk(null); };
  const quiet = steps => (steps || []).filter(s => !('say' in s) && !('wait' in s && s.wait > 1.5));
  const clear = () => { for (const h of B.resetHooks) h('scene'); };
  const safe = async f => { try { await f(); } catch (e) { if (!(e instanceof B.Abort)) console.warn('scene', e); } };
  // one sentence: the recording plays here, in the learner's own tap, and the speaker moves the lips in the picture
  function speak(id, from, to, slow) {
    const q = sound(id); if (!q?.url) return Promise.resolve(false);
    hush(); const who = A[q.who];
    return new Promise(ok => {
      let timer = 0;
      const look = () => { if (voice.ended || (to && voice.currentTime >= to)) end?.(true); };
      end = whole => { end = null; clearInterval(timer); voice.pause(); voice.onended = voice.onerror = null; talk(null); ok(whole); };
      if (voice.dataset.url !== q.url) { voice.dataset.url = q.url; voice.src = q.url; }
      voice.playbackRate = voice.defaultPlaybackRate = speed * (slow ? 0.8 : 1);
      try { voice.currentTime = from || 0; } catch { /* not loaded yet */ }
      voice.onloadedmetadata = () => { if (from && Math.abs(voice.currentTime - from) > 0.2) voice.currentTime = from; };
      voice.onended = look; voice.onerror = () => end?.(false); timer = setInterval(look, 40);
      if (who) talk(who);
      voice.play().catch(() => end?.(false));
    });
  }
  // the picture of a moment: the section runs silently and fast until then, and stops
  let shown = '';
  async function moment(where) {
    const name = win.innerWidth + '/' + k + JSON.stringify(where); if (shown === name) return true;
    calm(); shown = ''; const me = turn; S.scenes = [all[k]]; S.act0 = k; S.scene = 0; S.onEnd = null;
    B.watch(0, { part: 'watch', index: 1, take: 1, ...where });
    const late = Date.now() + 15000; while (me === turn && S.feedbackSeeking && Date.now() < late) await wait(50);
    if (me !== turn) return false;
    if (S.feedbackSeeking) { B.abortAll(); return false; }
    shown = name; if (!S.paused) B.setPaused(true);
    return true;
  }
  // The stage is animated live. Its clock includes pauses for downloading voices.
  // Anchor the slider to the recorded lines (including repeated takes), as in a feedback jump.
  const track = win.document.createElement('div');
  track.id = 'clip-track';
  track.innerHTML = '<input type="range" min="0" max="1000" value="0"><output aria-live="off">0%</output>';
  const slider = track.firstChild, label = track.lastChild, play = B.$('play');
  slider.setAttribute('aria-label', texts.seek);
  B.$('panel').prepend(track);
  let cues = [], total = 0, dragging = false, seeking = false, resume = false, finished = false;
  function progress(fraction) {
    const value = Math.round(fraction * 1000);
    if (value !== slider.valueAsNumber) slider.value = value;
    const percent = Math.round(value / 10) + '%';
    if (label.textContent !== percent || !slider.hasAttribute('aria-valuetext')) {
      label.textContent = percent; slider.setAttribute('aria-valuetext', percent);
    }
  }
  function timeline(i) {
    const takes = new Map();
    total = 0; cues = []; dragging = seeking = resume = finished = false; play.disabled = false;
    for (const step of S.lines.acts[i].beats.flat()) {
      const line = step.say ?? step.line, id = typeof line === 'string' ? line : line?.id;
      const l = S.lines.lines[id]; if (!l) continue;
      const take = (takes.get(id) || 0) + 1; takes.set(id, take);
      const length = Number(l.seconds || sound(id)?.seconds) || Math.max(1.2, l.text.length * .068 + .5);
      cues.push({ id, take, start: total, length }); total += length;
    }
    track.style.display = total ? '' : 'none'; progress(0);
  }
  function ended() {
    S.onEnd = null; progress(1); finished = true; play.textContent = '▶'; play.setAttribute('aria-label', texts.again.replace('▶ ', '')); done();
  }
  B.onFrame.push((now, dt) => {
    const runs = !S.paused && S.mode === 'watch' && !S.feedbackSeeking, rate = runs ? speed * (slower ? 0.8 : 1) : 1;
    for (const p of B.players) if (p.defaultPlaybackRate !== rate) p.defaultPlaybackRate = p.playbackRate = rate;
    if (runs) S.t -= dt * (1 - rate);              // the stage's clock keeps to the voices
    if (!total || dragging || seeking || !runs || root.matches('.bare,.poster')) return;
    const pos = B.feedbackPosition(), at = pos?.cue ? cues.findIndex(c => c.id === pos.cue && c.take === pos.take) : -1; if (at < 0) return;
    const line = cues[at], t = pos.cueMs / 1000; progress((line.start + Math.min(line.length, t)) / total);
    const k = idea(at, t); if (k === on || k < 0) return;
    if (k > on && !through) { tell(on, 'end'); on = halted = k; slower = false; B.setPaused(true); return; }
    on = k; tell(k, 'play');
  });
  // the idea that is on when the line `at` has been heard for t seconds
  const idea = (at, t) => ideas.findIndex(x => at < x.last || (at === x.last && t < (x.to[1] ?? cues[at].length + 0.08)));
  slider.oninput = () => { dragging = true; progress(slider.valueAsNumber / 1000); };
  slider.onpointercancel = () => { dragging = false; };
  slider.onchange = async () => {
    dragging = false;
    if (!total) return;
    const dest = total * slider.valueAsNumber / 1000;
    const line = cues.findLast(c => c.start <= dest);
    if (!seeking) resume = S.mode === 'watch' && !S.paused && !root.classList.contains('poster');
    seeking = true; play.disabled = true; label.textContent = texts.seeking;
    root.classList.remove('poster'); box.style.display = 'none'; shown = '';
    const offset = Math.max(0, Math.min(dest - line.start, line.length - .05));
    const pending = moment({ cue: line.id, take: line.take, cueMs: Math.round(1000 * offset) });
    const me = turn;
    const reached = await pending;
    if (me !== turn) return;
    seeking = false; play.disabled = false;
    if (!reached) { await player.part(k); return; }
    shown = ''; S.onEnd = ended; finished = false; progress(dest / total);
    on = Math.max(0, idea(cues.indexOf(line), offset)); halted = -1; tell(on, 'play');
    if (resume) play.click();
  };
  const player = {
    bare(on) { root.classList.toggle('bare', on); },
    async part(i) {
      k = i; timeline(i); B.$('goWatch').textContent = texts.play;
      const pending = moment({ ms: 3200 }); // everyone is on stage by then
      const me = turn; await pending;
      if (me !== turn) return;
      B.voicesOf(i);                               // its first voices are here before the tap
      root.classList.add('poster'); box.hidden = false; box.style.display = '';
    },
    ahead() {},                                    // (the next section's voices would push out the ones this section needs)
    play() {
      calm(); B.unlock(); shown = '';              // in the learner's tap: the first voice may come seconds later
      root.classList.remove('bare', 'poster'); box.style.display = 'none'; S.scenes = [all[k]]; S.act0 = k; S.scene = 0;
      progress(0); S.onEnd = ended; finished = false; on = 0; halted = -1; slower = false; tell(0, 'play');
      B.watch(0);
    },
    ideas(list) { ideas = list.map(x => ({ ...x, last: cues.findIndex(c => c.id === x.to[0] && c.take === x.to[2]) })); on = 0; halted = -1; },
    async idea(n, slow) {
      const x = ideas[n];
      if (!x || !n) { player.play(); slower = !!slow; return; }
      if (halted === n && S.mode === 'watch' && S.paused) { halted = -1; slower = !!slow; tell(n, 'play'); toggle.call(play); return; }
      root.classList.remove('bare', 'poster'); box.style.display = 'none';
      B.unlock();                                  // in the learner's tap, before the way to the picture
      const pending = moment({ cue: x.from[0], take: x.from[2], cueMs: Math.round(1000 * x.from[1]) }), me = turn;
      if (!await pending || me !== turn) return;
      shown = ''; S.onEnd = ended; finished = false; on = n; halted = -1; slower = !!slow; tell(n, 'play'); toggle.call(play);
    },
    pace(p) { if (p.speed) speed = p.speed; if (p.through !== undefined) through = p.through; },
    still([id, , to]) { box.style.display = 'none'; const s = Number(sound(id)?.seconds) || 0; return moment({ cue: id, cueMs: Math.round(1000 * Math.max(0.1, (to || s || 1) - 0.12)) }); },
    line([id, from, to], slow) { box.style.display = 'none'; if (!S.paused) calm(); return speak(id, from, to, slow); },
    async round(n) {
      calm(); shown = ''; B.setPaused(false); box.style.display = 'none'; const me = turn, P = B.data('practiceStage') || {}, item = (B.data('practice') || [])[n]; if (!item) return;
      await safe(async () => {
        const cast = (P.cast || []).filter(x => A[x]); clear(); await B.need(...cast); if (me !== turn) return;
        B.cast(...cast); await D.now(quiet(P.start)); if (me !== turn) return;
        await D.now(quiet(P.parts?.[item.part]?.start)); if (me !== turn) return;
        await D.now(quiet(item.stage?.start));
      });
      player.item = item;
    },
    async answer(ok, text, order, index) {
      const item = player.item, me = ++turn, P = B.data('practiceStage') || {}; if (!item) return;
      const say = async ids => { for (const id of ids) { if (me !== turn) return; await speak(id); } };
      const lines = ok ? [] : [].concat(item.react || []);
      if (lines.length) say(lines);                // at once, within the learner's tap
      await safe(async () => {
        if (!ok) { const m = item.stage?.miss; await D.now(quiet(m && (m[String(index)] || m['*']))); return; }
        await D.now(quiet(item.stage?.right)); if (me !== turn) return;
        const R = P.right?.[item.part] || P.right?.['*'] || {};
        for (const x of R.laugh || []) if (A[x]) B.face(A[x], 'laugh');
        if (item.pic || item.icon) bubble.show({ who: (R.laugh || [])[0], kind: 'say', pic: item.pic, icon: item.icon });
        await wait(2600); if (me !== turn) return; bubble.hide(); for (const x of R.laugh || []) if (A[x]) B.face(A[x], 'happy');
      });
    },
    again() { hush(); turn++; bubble.hide(); },
    // on its silent way to a picture the scene goes on: it stops there by itself
    pause() { resume = false; hush(); if (S.mode === 'watch' && !S.paused && !S.feedbackSeeking) B.setPaused(true); }
  };
  const toggle = play.onclick;
  play.onclick = () => {
    if (finished || root.classList.contains('poster') || S.mode === 'idle') player.play();
    else if (halted >= 0 && S.paused) player.idea(halted);
    else toggle.call(play);
  };
  B.$('goWatch').onclick = () => player.play();
  return player;
}

// ---------- the frame
// o = {holder, src, title, signal, index, audio(), sound(id), onDone, onTouch, onSize(height), texts}
// gives a promise of the player; it fails when the film cannot be shown
function open(o) {
  const frame = document.createElement('iframe'); let scene = false;
  frame.title = o.title; frame.allow = 'fullscreen; autoplay'; frame.referrerPolicy = 'no-referrer';
  frame.src = o.src + (o.src.includes('?') ? '&' : '?') + 'hero=1&lang=en';
  const mine = e => e.source === frame.contentWindow && e.origin === location.origin && frame.isConnected && !o.signal.aborted;
  const promise = new Promise((resolve, reject) => {
    const late = setTimeout(() => reject(Error('film timed out')), 50000), ok = p => { clearTimeout(late); resolve(p); }, no = e => { clearTimeout(late); reject(e || Error('film unavailable')); };
    frame.dkClip = { index: o.index, ready: ok, failed: no, done: () => { if (!o.signal.aborted) o.onDone(); }, idea: (k, state) => { if (!o.signal.aborted) o.onIdea?.(k, state); } };
    addEventListener('message', async e => {
      if (!mine(e)) return; const m = e.data;
      if (m?.type === 'werkstatt-max') { frame.classList.toggle('werk-max', !!m.on); document.documentElement.style.overflow = m.on ? 'hidden' : ''; }
      if (m?.type === 'werkstatt-height' && m.h > 100 && !scene) frame.style.height = Math.min(1250, Math.ceil(m.h)) + 'px';
      if (m?.type !== 'werkstatt-ready') return;
      try {
        const audio = await o.audio(); if (!audio) throw Error('no film'); if (!mine(e)) return;
        frame.contentWindow.postMessage({ type: 'werkstatt-audio', audio }, location.origin);
        const api = frame.contentWindow.__szene; if (!api) return;
        scene = true; if (!await api.ready) throw Error('no scene'); if (o.signal.aborted) return;
        const p = scenePlayer(frame.contentWindow, o.sound, () => o.onDone(), o.texts, (k, state) => { if (!o.signal.aborted) o.onIdea?.(k, state); }); await p.part(o.index); ok(p);
      } catch (err) { no(err); }
    }, { signal: o.signal });
    o.signal.addEventListener('abort', () => no(Error('left')), { once: true });
  });
  promise.then(() => { for (const n of ['pointerdown', 'keydown']) frame.contentDocument?.addEventListener(n, o.onTouch, { capture: true, signal: o.signal }); frame.contentDocument?.addEventListener('click', () => o.onClick?.(), { signal: o.signal }); }, () => {});
  // a scene fills whatever height it gets: the picture is 16:9 (taller on a phone), with room for its caption while it plays
  // Its words need about a phone's width: in a smaller place (next to Liv's window) the whole picture is scaled down instead.
  const size = bare => {
    if (!scene) return;
    const room = o.holder.clientWidth, w = bare ? Math.max(room, Math.min(innerWidth, 420)) : room, k = room / w, pic = w < 520 ? w * 0.72 : w * 9 / 16;
    const whole = Math.round(pic + (bare ? 0 : w < 520 ? 143 : 111)), h = !bare && innerHeight < 480 ? Math.min(whole, Math.max(300, innerHeight)) : whole, small = k < 1;
    Object.assign(frame.style, { height: h + 'px', width: small ? w + 'px' : '', transform: small ? `scale(${k})` : '', transformOrigin: small ? '0 0' : '' });
    o.holder.style.height = small ? Math.round(h * k) + 'px' : '';
  };
  o.signal.addEventListener('abort', () => { if (frame.classList.contains('werk-max')) document.documentElement.style.overflow = ''; frame.remove(); }, { once: true });
  o.holder.append(frame);
  return { frame, ready: promise, size };
}
window.C1Film = { open };
})();
