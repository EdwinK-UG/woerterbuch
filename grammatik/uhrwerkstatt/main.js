/* C1 chapter 6 as a film in 3D: Opa Sepp's grandfather clock in Meister Anton's workshop, then ten practice rounds.
   Everything of the lesson (words, boards, film parts, pictures, voices) is private: it comes with the chapter's signed
   cues from the page around this frame. The film was drawn in Blender; the boards and subtitles are laid over it here. */
import { createFilm } from './film.js?v=2991599447';
import { mk, buildBoards, capHTML } from './tafel.js?v=1140479732';
import * as klang from './klang.js?v=3682862334';
import { createTempo, speedButton } from '../c1/tempo.js?v=733580097';

const TAG = 'k413-film|', HERE = parent === window ? null : parent, $ = (s) => document.querySelector(s), root = document.documentElement;
const post = (m) => HERE?.postMessage(m, location.origin), fromHost = (e) => e.source === HERE && e.origin === location.origin;
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
const small = matchMedia('(max-width:700px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');

// ---------- the frame: as tall as its content; the film and its controls fit the room the page really has
function room() {
  let h = innerHeight, bars = 0;
  try { const w = HERE, d = w.document, top = d.querySelector('header'), nav = d.querySelector('nav.tabs'), fixed = (x) => x && /^(sticky|fixed)$/.test(w.getComputedStyle(x).position); h = w.visualViewport ? w.visualViewport.height : w.innerHeight; if (fixed(top)) bars += Math.max(0, top.getBoundingClientRect().height); if (fixed(nav) && nav.getBoundingClientRect().top > h / 2) bars += nav.getBoundingClientRect().height; } catch { /* alone or elsewhere */ }
  return Math.max(320, h - bars - 14);
}
function fit() { root.style.setProperty('--room', room() + 'px'); }
// scrolls the page around the frame until e stands under its header
function bring(e, ms = 90) {
  setTimeout(() => {
    const behavior = calm.matches ? 'instant' : 'smooth';
    try { const w = HERE, top = window.frameElement.getBoundingClientRect().top + e.getBoundingClientRect().top, head = w.document.querySelector('header'), bar = head && /^(sticky|fixed)$/.test(w.getComputedStyle(head).position) ? head.getBoundingClientRect().height : 0; w.scrollTo({ top: w.scrollY + top - bar - 10, behavior }); }
    catch { e.scrollIntoView({ behavior, block: 'start' }); }
  }, ms);
}
const tell = () => post({ type: 'werkstatt-height', h: Math.ceil($('#app').getBoundingClientRect().height) });
if (HERE) root.classList.add('framed');
fit(); new ResizeObserver(tell).observe($('#app'));
let width = innerWidth; try { HERE?.addEventListener('resize', () => { const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || ''); if (!typing || innerWidth !== width) { width = innerWidth; fit(); } }); } catch { /* another origin */ }

function cues() {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Error('no answer from the page')), 16000);
    addEventListener('message', function got(e) { if (!fromHost(e) || e.data?.type !== 'werkstatt-audio') return; removeEventListener('message', got); clearTimeout(timer); resolve(e.data.audio); });
    post({ type: 'werkstatt-ready' });
  });
}

// ---------- the private files, each fetched once and kept in memory
const TYPES = { mp4: 'video/mp4', jpg: 'image/jpeg', webp: 'image/webp', mp3: 'audio/mpeg' }, kept = {}, links = {}, share = {}; let list = null;
function bytes(name) {
  return kept[name] || (kept[name] = (async () => {
    const c = list[TAG + name + '|-']; if (!c?.url) throw Error('missing: ' + name);
    const r = await fetch(c.url); if (!r.ok) throw Error(name + ' ' + r.status);
    const total = +r.headers.get('Content-Length') || 0, chunks = []; let got = 0;
    for (const reader = r.body.getReader(); ;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; if (total) { share[name] = got / total; seen(name); } }
    if (!got || (total && got < total)) throw Error('incomplete: ' + name);
    return new Blob(chunks, { type: TYPES[name.split('.').pop()] });
  })().catch((e) => { delete kept[name]; throw e; }));
}
const link = (name) => links[name] || (links[name] = bytes(name).then((b) => URL.createObjectURL(b)).catch((e) => { delete links[name]; throw e; }));
const raw = (name) => bytes(name).then((b) => b.arrayBuffer());
let watching = null; const seen = (name) => { if (watching?.name === name) watching.show(share[name]); };

function failed(text) { const s = $('#load'); $('#start').hidden = false; $('#start').classList.remove('busy'); s.textContent = text; }

async function begin() {
  list = await cues(); const D = JSON.parse(list?.[TAG + 'data|-']?.say || 'null'); if (D?.format !== 'film-3d-v1' || D.id !== 413) throw Error('no film');
  lesson(D);
}
begin().catch(() => { failed('The film can’t load right now. Tap to try again.'); $('#start').onclick = () => location.reload(); });

function lesson(D) {
  const F = D.film, R = D.rounds, LN = D.lines, stage = $('#stage'), cap = $('#cap>div'), pan = $('#pan'), start = $('#start'), label = $('#load'), idle = label.textContent, T = F.n / F.fps;
  const mm = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  const waiting = (on, i) => {      // a part is on its way: on the start button before the film, else over the picture
    const w = $('#wait'); if (!on) { watching = null; w.hidden = true; start.classList.remove('busy'); label.textContent = idle; return; }
    const show = (x) => { const t = 'Loading … ' + Math.round(100 * (x || 0)) + ' %'; if (start.hidden) { w.hidden = false; w.textContent = t; } else label.textContent = t; };
    watching = { name: F.parts[i].file, show }; show(share[F.parts[i].file]);
  };
  const clip = window.frameElement?.dkClip;
  const v = createFilm({ parts: F.parts, duration: T, get: (i) => link(F.parts[i].file), stage, before: start, poster: '../../assets/film/k413/opening.webp', wait: waiting, at: clip ? F.sect[clip.index]?.at ?? 0 : 0, limit: clip ? () => to : null });

  // ---------- the film with its boards and lines
  const B = buildBoards(F, stage); for (const { b, d } of B) { d.style.left = b.x * 100 + '%'; d.style.top = b.y * 100 + '%'; d.style.width = b.w * 100 + '%'; }
  const B2 = buildBoards(F, pan), tt = $('#pan .tt'), secs = F.sect, parts = $('#parts');
  // a full board on a narrow phone gets smaller letters rather than a cut last line
  function fitBoards() { if (!small.matches) return; for (const { d, its } of B2) { const was = its.map((e) => e.className); its.forEach((e) => { e.className = e.className.replace(/ ?\b(on|off)\b/g, '') + ' on'; }); d.style.fontSize = ''; let s = 1; while (s > 0.7 && d.scrollHeight > d.clientHeight + 1) { s -= 0.04; d.style.fontSize = s + 'em'; } its.forEach((e, i) => { e.className = was[i]; }); } }
  secs.forEach((s) => { const b = el('button', '', s.t); b.type = 'button'; b.onclick = () => go(s.at + 0.02); parts.append(b); s.el = b; });
  // the guided lesson shows one section at a time, or a single sentence of it
  let from = secs[clip?.index]?.at ?? 0, to = clip ? (secs[clip.index+1]?.at ?? T) : T, until = null;
  if (clip) { root.classList.add('guided'); parts.style.display = 'none'; $('#play').style.display = 'none'; }
  const go = (t) => { v.currentTime = t; show(true); if (!start.hidden) start.click(); else v.play(); };
  // the learner's speed, and the ideas the lesson stops after (grammatik/c1/tempo.js)
  const tempo = createTempo({ apply: (rate) => { for (const e of v.elements) e.defaultPlaybackRate = e.playbackRate = rate; }, tell: (k, state) => clip?.idea?.(k, state) }); let was = 0;
  if (!clip) speedButton(tempo, $('#tm'));
  let lc = null, ls = -1, lseg = null, dragging = false, frame = 0;
  function put(L, t) { let any = false; for (const { b, d, its } of L) { const on = t >= b.a && t < b.b; let some = false; its.forEach((e, i) => { const o = on && t >= b.items[i].at; if (o) some = true; e.classList.toggle('on', o); e.classList.toggle('off', !o); }); d.style.opacity = on && some ? 1 : 0; d.style.visibility = on && some ? '' : 'hidden'; if (on && some) any = true; } return any; }
  // a narrow stage shows a part of the wide picture: the important point goes to its middle
  const pos = (x) => { const a = stage.clientWidth / Math.max(1, stage.clientHeight), s = Math.min(1, a / (16 / 9)); return s > 0.995 ? 0.5 : Math.min(1, Math.max(0, (x - s / 2) / (1 - s))); };
  function show(force) {
    const t = Math.max(from, Math.min(v.currentTime, to)); if (small.matches) { put(B, -1); tt.hidden = put(B2, t); } else put(B, t);
    const q = F.caps.find((c) => t >= c.a && t < c.b); if (q !== lc || force) { lc = q; cap.innerHTML = q ? `<span class="cap">${capHTML(q)}</span>` : ''; }
    let k = 0; secs.forEach((s, i) => { if (t >= s.at - 0.01) k = i; }); if (k !== ls) { ls = k; secs.forEach((s, i) => s.el.setAttribute('aria-current', i === k)); tt.textContent = secs[k].t; const e = secs[k].el; parts.scrollTo({ left: e.offsetLeft - parts.offsetLeft - 20, behavior: calm.matches ? 'instant' : 'smooth' }); }
    const f = t * F.fps, g = F.seg.find((s) => f >= s.at && f < s.at + s.n) || F.seg[F.seg.length - 1]; if (g !== lseg || force) { lseg = g; v.place(100 * pos(g.fx ?? 0.5) + '% 50%'); stage.classList.toggle('full', Boolean(g.full)); }
    if (!dragging) $('#seek').value = 1000 * (t-from) / (to-from); $('#tm').textContent = mm(t-from) + ' / ' + mm(to-from);
  }
  const seek = $('#seek'); seek.oninput = () => { dragging = true; v.currentTime = from + seek.value / 1000 * (to-from); show(true); if (clip) { tempo.jump(); tempo.follow(v.currentTime); } }; seek.onchange = () => { dragging = false; };
  const pb = $('#pp'), lab = () => { pb.textContent = v.paused ? 'Play' : 'Pause'; };
  pb.onclick = () => { if (!start.hidden) return start.click(); if (v.paused) play(); else v.pause(); };
  function play() { tempo.setSlow(false); tempo.jump(); if (clip && v.currentTime >= to - 0.12) v.currentTime = from; klang.hush(); ++run; post({ type: 'werkstatt-focus' }); v.play(); lab(); tick(); }
  start.onclick = () => { start.hidden = true; play(); };
  $('#bk').onclick = () => { v.currentTime = Math.max(from, v.currentTime - 5); show(true); };
  const release = (whole) => { const u = until; until = null; u?.ok(whole); };
  function tick() {
    cancelAnimationFrame(frame); const t = v.currentTime, k = clip && !until && !v.paused && !tempo.through && t - was < 1 ? tempo.reached(was, t) : -1; was = t;
    if (until && t >= until.at) { v.pause(); release(true); } else if (k >= 0) { v.pause(); tempo.ended(k); } else if (clip && !until && t >= to - 0.04) { v.pause(); clip.done(); } else if (clip && !until && !v.paused) tempo.follow(t);
    show(); if (!v.paused) frame = requestAnimationFrame(tick);
  }
  v.addEventListener('tap', () => pb.click()); v.addEventListener('play', () => { lab(); tick(); }); v.addEventListener('pause', () => { lab(); show(); }); v.addEventListener('seeked', () => show(true));
  v.addEventListener('ended', () => clip ? clip.done() : bring($('#play')));
  v.addEventListener('blocked', () => { start.hidden = false; }); v.addEventListener('failed', () => failed('The film can’t load right now. Tap to try again.'));
  addEventListener('message', (e) => { if (fromHost(e) && e.data?.type === 'werkstatt-pause') { v.pause(); klang.hush(); release(false); } });
  new ResizeObserver(() => { fitBoards(); lseg = null; show(true); }).observe(stage); fitBoards(); show(true); document.fonts?.ready.then(fitBoards);

  // ---------- the ten rounds
  let run = 0, at = 0, res = [], played = false; const P = $('#rounds'), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const sfx = (n, vol = 1) => { const me = run; klang.play(n, () => raw(n + '.mp3'), { vol, fx: true, still: () => me === run }); };
  async function voice(id, box, me) {
    klang.hush((h) => h.fx); const l = LN[id]; box.hidden = false; box.innerHTML = l.who === 'narrator' ? mk(l.text) : `<b>${l.who === 'opa' ? 'Opa Sepp' : 'Meister Anton'}:</b> <span lang="de">${l.text}</span><span class="g2l">${l.gloss}</span>`;
    const t0 = performance.now(), read = 1200 + l.text.length * 55, h = await Promise.race([klang.play(id, () => raw(id + '.mp3'), { still: () => me === run }), wait(6000)]);
    if (h) await Promise.race([h.over, wait(h.seconds * 1000 + 1500)]); if (me === run && (!h || performance.now() - t0 < 300)) await wait(read); await wait(150);
  }
  const names = (r) => { const S = D.scenes[r.id]; return [S.f, S.o, S.g, S.r, S.broke, S.clip].filter(Boolean); };
  const sounds = (r) => ['freeze', 'rewind', 'ghost', 'right', D.scenes[r.id].snd || 'catch', ...(r.kind === 'act' ? ['wobble', 'break'] : []), ...r.react].map((n) => n + '.mp3');
  const fetchRound = (r) => { if (!r) return Promise.resolve(); const pics = Promise.all(names(r).map(link)); sounds(r).forEach((n) => bytes(n).catch(() => {})); return pics; };
  const im = (c, s) => { const i = el('img', c); i.alt = ''; i.ready = link(s).then((u) => { i.src = u; return i.decode ? i.decode() : 0; }).catch(() => {}); return i; };
  function scene(r) {
    const S = D.scenes[r.id], p = el('div', 'pic' + (S.flat ? ' flat' : '')), w = el('div', 'w'), need = []; const add = (box, i) => { box.append(i); need.push(i.ready); return i; };
    p.setAttribute('role', 'img'); p.setAttribute('aria-label', S.alt); add(w, im('f', S.f)); if (S.o) { p.o = add(w, im('o', S.o)); p.o.style.transformOrigin = S.c[0] * 100 + '% ' + S.c[1] * 100 + '%'; }
    p.append(w); if (S.g) add(p, im('g', S.g)); if (S.broke) { p.b = add(p, im('b', S.broke)); p.b.style.opacity = 0; }
    if (S.clip) { const c = el('video', 'r'); c.playsInline = true; c.muted = true; c.setAttribute('muted', ''); c.preload = 'auto'; link(S.clip).then((u) => { c.src = u; }).catch(() => {}); p.append(c); p.c = c; } else add(p, im('r', S.r));
    p.append(el('div', 'rw'), el('div', 'fl')); p.say = el('div', 'say'); p.say.hidden = true; p.append(p.say); p.S = S; p.ready = Promise.race([Promise.all(need), wait(12000)]); return p;
  }
  const mv = (p, back) => { const S = p.S; if (!p.o) return Promise.resolve(); const A = { transform: `translate(${S.d[0]}%,${S.d[1]}%) rotate(${S.d[2]}deg)` }, Z = { transform: 'none' }; return p.o.animate(back ? [Z, A] : [A, Z], { duration: back ? 420 : 520, easing: back ? 'ease-out' : 'cubic-bezier(.5,0,1,.6)', fill: 'both' }).finished.catch(() => {}); };
  async function enter(p, snd) { p.classList.remove('froz', 'wrong', 'rew'); await mv(p, false); p.classList.add('froz'); if (snd) sfx('freeze', 0.8); }
  async function rewind(p) { if (p.b) p.b.style.opacity = 0; p.classList.remove('froz', 'wrong'); p.classList.add('rew'); sfx('rewind', 0.7); await mv(p, true); await wait(p.o ? 120 : 500); p.classList.remove('rew'); }
  const norm = (s) => s.normalize('NFC').replace(/[„“”"»«]/g, '').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').trim().replace(/[.!…]+$/, '').trim();
  const uml = (s) => s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue');
  function check(r, x) {
    const s = norm(x), L = norm(r.lead).replace(/,$/, ''), all = []; r.ok.forEach((o) => { const n = norm(o), t = n.startsWith(L) ? norm(n.slice(L.length).replace(/^,/, '')) : n; all.push(t, L + (t === n && !/,/.test(r.lead) ? ' ' : ', ') + t); if (!n.startsWith(L)) all.push(L + ' ' + t); });
    const eq = (f) => all.some((a) => f(a) === f(s)), low = (a) => a.toLowerCase(), nc = (a) => a.replace(/,/g, ''), first = (a) => a.charAt(0).toLowerCase() + a.slice(1);
    if (eq(first) || eq((a) => uml(first(a)))) return 'ok'; if (eq((a) => uml(low(a)))) return 'caps'; if (eq((a) => uml(low(nc(a))))) return 'comma'; return 'no';
  }
  const task = { choice: 'Tap the right answer.', act: 'What nearly happened? Tap the sentence that saves the day.', type: 'Write it in German.', order: 'Tap the pieces in the right order.' };
  function round() {
    const me = ++run, r = R[at]; klang.hush(); P.textContent = ''; const dots = el('div', 'dots'); R.forEach((_, i) => dots.append(el('i', res[i] ? 'f' : i === at ? 'c' : ''))); dots.setAttribute('aria-hidden', 'true');
    const box = el('div', 'round'), p = scene(r), q = el('div', 'q'); box.append(p, q); P.append(dots, box); q.append(el('p', 'n', `Round ${at + 1} of ${R.length} · ${task[r.kind]}`), el('p', 'cue', r.cue));
    const body = el('div'), why = el('div', 'why'), act = el('div', 'act'); why.hidden = true; why.setAttribute('aria-live', 'polite'); q.append(body, why, act); let miss = 0, busy = false;
    const say = (h, g) => { why.hidden = false; why.className = 'why' + (g ? ' good' : ''); why.innerHTML = h; };
    const next = el('button', 'btn go', at < R.length - 1 ? 'Next round' : 'Finish'); next.type = 'button'; next.onclick = () => { klang.wake(); at++; if (at < R.length) round(); else finish(); };
    const sol = () => (r.kind === 'order' ? r.tiles.join(' ') + '.' : r.kind === 'type' ? (r.ok[0].startsWith(r.lead) ? r.ok[0] : r.lead + ' ' + r.ok[0]) + '.' : r.opts[r.right]);
    let lock = () => {}, ready = () => {};
    async function right(shown) {
      busy = true; res[at] = shown ? 's' : 'r'; p.say.hidden = true; klang.hush(); if (me !== run) return;
      say(shown ? `The answer: <i lang="de">${sol()}</i>` : `Right! <i lang="de">${r.kind === 'choice' ? r.cue.replace(/^[A-Z]+: /, '').replace('___', sol()) : sol()}</i>`, !shown); act.replaceChildren(next); next.scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth', block: 'nearest' });
      await rewind(p); if (me !== run) return; p.classList.add('done'); sfx(p.S.snd || 'catch', 0.9); setTimeout(() => { if (me === run) sfx('right', 0.6); }, 350); if (p.c) { p.c.currentTime = 0; p.c.play().catch(() => {}); }
    }
    async function wrong(i) {
      busy = true; miss++; klang.hush(); p.classList.add('wrong');
      if (r.kind === 'act' && i === 2) { p.b.style.opacity = 1; p.o.style.visibility = 'hidden'; p.classList.remove('froz'); sfx('break', 0.9); } else if (r.kind === 'act') { p.classList.add('wob'); sfx('wobble', 0.8); } else sfx('ghost', 0.8);
      await wait(1750); for (const id of r.react) { if (me !== run) return; await voice(id, p.say, me); } if (me !== run) return; p.say.hidden = true;
      say(mk(LN[r.react[r.react.length - 1]].text) + ' <b>Try again.</b>'); await rewind(p); if (me !== run) return; p.classList.remove('wob'); if (p.o) p.o.style.visibility = ''; await enter(p, true); busy = false;
      if (miss > 1 && !act.querySelector('.s')) { const b = el('button', 'btn s', 'Show the answer'); b.type = 'button'; b.onclick = () => { if (!busy) { lock(); right(true); } }; act.append(b); } ready();
    }
    if (r.opts) {
      const o = el('div', 'opts'), ord = r.opts.map((_, i) => i).sort((a, b) => ((a * 7 + at * 3 + 1) % 5) - ((b * 7 + at * 3 + 1) % 5));
      const bs = ord.map((i) => { const b = el('button', '', r.opts[i]); b.type = 'button'; b.lang = 'de'; b.onclick = () => { if (busy) return; klang.wake(); if (i === r.right) { b.className = 'ok'; lock(); right(); } else { b.className = 'no'; b.disabled = true; wrong(i); } }; o.append(b); b.i = i; return b; });
      lock = () => bs.forEach((b) => { b.disabled = true; if (b.i === r.right) b.className = 'ok'; }); body.append(o);
    }
    if (r.kind === 'type') {
      const f = el('form'), i = el('input'), k = el('div', 'act'); i.lang = 'de'; i.autocapitalize = 'none'; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('aria-label', 'Your answer in German'); i.placeholder = '…'; f.append(i); body.append(f);
      for (const c of ['ä', 'ö', 'ü', 'ß']) { const b = el('button', 'btn', c); b.type = 'button'; b.onclick = () => { i.setRangeText(c, i.selectionStart, i.selectionEnd, 'end'); i.focus(); }; k.append(b); } const g = el('button', 'btn go', 'Check'); g.type = 'submit'; k.append(g); f.append(k);
      f.onsubmit = (e) => { e.preventDefault(); if (busy || !i.value.trim()) return; klang.wake(); const c = check(r, i.value); if (c === 'ok') { i.className = 'ok'; lock(); right(); } else if (c === 'caps') say('Almost! Check the capital and small letters.'); else if (c === 'comma') say('Almost! ' + (r.comma || 'Check the comma.')); else wrong(); }; lock = () => { i.disabled = true; k.remove(); };
    }
    if (r.kind === 'order') {
      const line = el('div', 'tiles line'), pool = el('div', 'tiles'), g = el('button', 'btn go', 'Check'); let pick = []; g.type = 'button'; g.disabled = true;
      const bs = r.mix.map((i) => { const b = el('button', '', r.tiles[i]); b.type = 'button'; b.lang = 'de'; b.onclick = () => { if (busy) return; if (b.parentNode === pool) { line.append(b); pick.push(b); } else { pool.append(b); pick = pick.filter((x) => x !== b); } g.disabled = pick.length < r.tiles.length; }; pool.append(b); return b; });
      g.onclick = () => { if (busy) return; klang.wake(); if (pick.map((b) => b.textContent).join(' ') === r.tiles.join(' ')) { lock(); right(); } else wrong(); }; body.append(line, pool); act.append(g);
      lock = () => { bs.forEach((b) => { b.disabled = true; }); g.remove(); }; ready = () => { pick.forEach((b) => pool.append(b)); pick = []; g.disabled = true; };
    }
    bring(dots);
    Promise.all([p.ready, wait(250)]).then(() => { p.classList.add('in'); fetchRound(R[at + 1]).catch(() => {}); if (me === run) enter(p, true); });
  }
  function finish() {
    const me = ++run, n = res.filter((x) => x === 'r').length, box = el('div', 'round'), p = el('div', 'pic in'), q = el('div', 'q'), s = el('div', 'say'), b = el('button', 'btn', 'Play again'); klang.hush(); P.textContent = ''; p.append(im('f', D.fin)); s.hidden = true; p.append(s);
    q.append(el('p', 'cue', `<b>${n} of ${R.length} saved.</b> Everything stands safely in its place again.`)); b.type = 'button'; b.onclick = () => { klang.wake(); at = 0; res = []; round(); }; q.append(b); box.append(p, q); P.append(box); sfx('six', 0.6); setTimeout(() => { if (me === run) voice('fin', s, me); }, 6700);
  }
  // ---------- what the guided lesson asks of a film (grammatik/c1/guide.js), the same as in grammatik/c1/stage.js.
  // A sentence is a span [_, from, to] in seconds of the film.
  if (clip) {
    let pic = null; const bare = (on) => root.classList.toggle('bare', on), still = () => tempo.setSlow(false);
    const leave = () => { if (!pic) return; ++run; klang.hush(); pic.remove(); pic = null; $('#film').style.display = ''; };
    const settled = () => new Promise((ok, no) => { const late = setTimeout(() => end(no), 45000), bad = () => end(no), look = setInterval(() => { if (v.settled) end(ok); }, 60), end = (f) => { clearTimeout(late); clearInterval(look); f(); }; v.addEventListener('failed', bad); });
    clip.player = {
      bare,
      async part(i) { leave(); v.pause(); release(false); still(); from = secs[i].at; to = secs[i + 1]?.at ?? T; v.currentTime = from + 0.02; start.hidden = false; show(true); await settled(); show(true); },
      ahead(i) { const s = secs[i]; if (!s) return; let k = F.parts.length - 1; while (k && s.at < F.parts[k].at) k--; return link(F.parts[k].file).catch(() => {}); },
      play() { leave(); still(); start.hidden = true; play(); },
      ideas(list) { tempo.setIdeas(list.map(({ from: a, to: b }) => { const end = b[1], next = F.caps[b[0] + 1]?.a ?? T; return { from: a[1], to: end + Math.min(0.25, Math.max(0, next - end) * 0.6) }; })); },
      idea(k, slow) { leave(); release(false); start.hidden = true; klang.hush(); was = v.currentTime = Math.max(from + 0.02, tempo.ideas[k]?.from ?? from); tempo.jump(k); tempo.setSlow(slow); ++run; v.play(); lab(); tick(); },
      pace({ speed, through }) { if (speed) tempo.setSpeed(speed); if (through !== undefined) tempo.setThrough(through); },
      still([, a, b]) { leave(); v.pause(); release(false); start.hidden = true; v.currentTime = Math.max(a, b - 0.1); show(true); },
      line([, a, b], slow) { leave(); release(false); start.hidden = true; klang.hush(); v.currentTime = a; tempo.setSlow(slow); return new Promise((ok) => { until = { at: b, ok: (w) => { still(); ok(w); } }; ++run; v.play(); lab(); tick(); }); },
      async round(k) { leave(); v.pause(); release(false); const r = R[k], me = ++run, p = pic = scene(r); p.r = r; $('#film').style.display = 'none'; $('#app').prepend(p); await Promise.all([fetchRound(r), p.ready]); if (pic !== p) return; p.classList.add('in'); if (me === run) await enter(p, false); },   // the picture also comes when somebody has answered already
      async answer(ok, value, order, i) {
        const p = pic, r = p?.r, me = ++run; if (!p) return; klang.wake();
        if (ok) { p.say.hidden = true; await rewind(p); if (me !== run) return; p.classList.add('done'); sfx(p.S.snd || 'catch', 0.9); if (p.c) { p.c.currentTime = 0; p.c.play().catch(() => {}); } return; }
        p.classList.add('wrong'); if (r.kind === 'act' && i === 2) { p.b.style.opacity = 1; p.o.style.visibility = 'hidden'; p.classList.remove('froz'); sfx('break', 0.9); } else if (r.kind === 'act') { p.classList.add('wob'); sfx('wobble', 0.8); } else sfx('ghost', 0.8);
        await wait(1500); for (const id of r.react) { if (me !== run) return; await voice(id, p.say, me); } if (me === run) p.say.hidden = true;
      },
      async again() { const p = pic, me = ++run; if (!p) return; klang.hush(); p.say.hidden = true; await rewind(p); if (me !== run) return; p.classList.remove('wob'); if (p.o) p.o.style.visibility = ''; await enter(p, false); },
      pause() { v.pause(); release(false); klang.hush(); },
      check: (k, x) => check(R[k], x),
    };
    settled().then(() => clip.ready(clip.player), () => clip.failed());
  }
  const first = () => { if (!played) { played = true; document.body.classList.add('playing'); $('#go').parentNode.remove(); } round(); };
  $('#go').onclick = () => { v.rest(); klang.wake(); first(); };
  new IntersectionObserver((s, o) => { if (s.some((x) => x.isIntersecting)) { o.disconnect(); fetchRound(R[at]).catch(() => {}); } }, { rootMargin: '200px' }).observe($('#play'));
  window.__uhrwerkstatt = { v, R, check, state: () => ({ at, res: [...res] }), jump: (i) => { at = i; first(); } };
}
