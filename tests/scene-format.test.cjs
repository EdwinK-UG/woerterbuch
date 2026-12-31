'use strict';
// Scene format v1 (docs/scene-format.md): every private scene file uses only the closed vocabulary that the web, iOS
// and Android players implement, every id it names exists, and each pilot page names the same set and cast as its file.
const { test } = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '..'), PRIV = path.join(ROOT, '.local', 'scenes');
const scenes = () => (fs.existsSync(PRIV) ? fs.readdirSync(PRIV).filter((d) => /-long$/.test(d) && fs.existsSync(path.join(PRIV, d, 'lines.json'))) : []);
const read = (s) => JSON.parse(fs.readFileSync(path.join(PRIV, s, 'lines.json'), 'utf8'));

const STEPS = new Set(['say', 'line', 'bubble', 'place', 'walk', 'run', 'turn', 'face', 'calm', 'trig', 'cam', 'wait', 'set', 'sfx',
  'card', 'wheel', 'lamps', 'lamp', 'ring', 'ringsOff', 'hop', 'mood', 'hold', 'birds', 'pack', 'chase', 'cues',
  'prop', 'move', 'morph', 'tape', 'dim', 'ghost', 'pop', 'ride', 'rain', 'tint', 'sit', 'sure', 'amb', 'hands', 'clip']);
const EDITION_TOP = new Set(['world', 'artText', 'appChapter', 'animationId']);
const STAGED_TOP = new Set(['lesson_id', 'topic', 'look', 'minW', 'direction']);
const CUSTOM_SETS = ['a2studio', 'laundry', 'b1press', 'b1series'];
const staged = d => d.set === 'a1' || CUSTOM_SETS.includes(d.set);
const TOP = new Set(['format', 'set', 'sets', 'cast', 'animals', 'cases', 'setStart', 'filmStart', 'camStart', 'acts', 'practiceStage', 'practice',
  'lines', 'strips', 'boards', 'cards', 'signs', 'wheels', 'lamps', 'names', 'why', 'parts', 'start', 'chapter', 'level', 'title', 'lang', 'glosses', 'timing', /* k415 */ 'sounds', 'clips', 'things', 'filmSet', /* the B2 films' small drawings */ 'visualCues', 'visualTexts']);
const DRAWINGS = new Set([...fs.readFileSync(path.join(ROOT, 'grammatik/buehne/detailbilder.js'), 'utf8').matchAll(/^ {4}case '([a-z]+)':/gm)].map((m) => m[1]));
const PARTS = { /* k87 */ bahnhof: new Set(['door', 'storm', 'morning', 'taxi', 'train']), werkstatt: new Set(['win', 'sign', 'signPic', 'signGlow', 'sweep']), dorf: new Set(['lambHop']), see: new Set(['sun', 'clock', 'door', 'bridge']), wohnung: new Set(['win', 'wet', 'eve', 'done', 'door']), redaktion: new Set(['clock', 'page', 'press', 'door']) };
PARTS.laundry = new Set(['call', 'developPrint', 'finale', 'focus', 'holdOpa', 'mode', 'motion', 'phase', 'printMask', 'prints', 'pulse', 'retry', 'reveal', 'round', 'shirt', 'windowOpen']);
PARTS.a2studio = new Set(['act', 'callStatus', 'calls', 'developPrint', 'finale', 'focus', 'mode', 'motion', 'printMask', 'prints', 'progress', 'pulse', 'retry', 'reveal', 'round', 'shot']);
PARTS.b1press = new Set(['act', 'developPrint', 'finale', 'focus', 'mode', 'motion', 'printMask', 'prints', 'progress', 'pulse', 'retry', 'reveal', 'round', 'shot']);
PARTS.b1series = new Set([...PARTS.b1press, 'remote', 'ringing']);
const FACES = new Set(['happy', 'smile', 'laugh', 'surprised', 'sad']), GESTURES = new Set(['wave', 'point', 'cheer', 'think', 'pull', 'clap']);
const SFX = new Set(['press-stamp', 'phone-ring', 'dryer', 'dryer-short', 'blower', 'knock', 'thud', 'purr', 'tin', 'drum', 'rain', 'whistle', 'switch', 'applause', 'bell', 'bounce', 'buzz', 'clack', 'howl', 'jingle', 'paper', 'patter', 'pencil', 'postdrop', 'rewind', 'roar', 'shutter', 'squeak', 'stamp', 'swoosh', 'click', 'roll', 'slip', 'pop', 'right', 'wrong', 'bark', 'tick', 'plopp', 'splash', 'creak']), CASES = new Set(['n', 'a', 'd', 'g']);
const src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const BILDER = new Set([...src('grammatik/buehne/bilder.js').split('export const ICONS')[0].split('export const BILDER')[1].matchAll(/^ {2}([a-zA-Z]+)\(c/gm)].map((m) => m[1]));
const ICONS = new Set([...src('grammatik/buehne/bilder.js').split('export const ICONS')[1].matchAll(/^ {2}([a-zA-Z]+)\(c/gm)].map((m) => m[1]));
const THINGS = new Set([...src('grammatik/buehne/tiere.js').split('export const THINGS')[1].matchAll(/^ {2}([a-zA-Z]+)\(c/gm)].map((m) => m[1]));
for (const kind of ['dkBeacon', 'dkRibbon', 'dkCafe', 'dkDetail', 'dkTrolley']) THINGS.add(kind);
const PROP_FIELDS = new Set(['thing', 'word', 'pic', 'x', 'y', 'd', 'rot', 's', 'alpha', 'glow', 'bob', 'tone', 'flip', 'look', 'on', 'show', 'w', 'labels', 'free']);
const MOVE_FIELDS = new Set(['x', 'y', 'd', 'rot', 's', 'alpha', 'glow', 'dur', 'ease', 'arc', 'w']);
const MORPH_FX = new Set(['shave', 'stamp', 'flip', 'grow', 'cork', 'fold']), TONES = new Set(['sepia', 'gray', 'ghost', 'wish', 'guess']), LOOKS = new Set(['wood', 'paper', 'stone', 'flag', 'slot', 'iron', 'magnet', /* k401: a picture without a bubble, or filling it */ 'photo', 'full', 'light', 'lens', 'bars', 'vase', 'cup', 'box', 'cat', 'lamp', 'cloth', 'thumb', 'drill', 'charger']);
const amount = (v) => typeof v === 'number' || (v && typeof v === 'object' && typeof (v.to ?? 1) === 'number');
const CAST = new Set([...src('grammatik/buehne/stage.js').split('export const CAST')[1].split('};')[0].matchAll(/^ {2}([a-z]+):/gm)].map((m) => m[1]));

// since k401: a film may bring pictures, things and places of its own, as images only (assets/film/<base>/art.json)
const DRAWN_SETS = Object.keys(PARTS).filter(set => !CUSTOM_SETS.includes(set)), FILM_ART = path.join(ROOT, 'assets', 'film');
for (const base of fs.existsSync(FILM_ART) ? fs.readdirSync(FILM_ART) : []) {
  if (!fs.existsSync(path.join(FILM_ART, base, 'art.json'))) continue;   // only an opening film's poster (k415)
  const art = JSON.parse(fs.readFileSync(path.join(FILM_ART, base, 'art.json'), 'utf8'));
  Object.keys(art.pictures || {}).forEach((x) => BILDER.add(x)); Object.keys(art.things || {}).forEach((x) => THINGS.add(x));
  for (const [name, set] of Object.entries(art.sets || {})) PARTS[name] = new Set(Object.keys(set.state || {}));
}

PARTS.a1 = new Set('button cable chair coin curtain detail developPrint dock finale flash focus highlight letTrain melt mode motion partyOpen phase photo pretend printMask prints pulse question retry reveal role round side token'.split(' '));

const PICS = new Set();                       // the ids of props that are picture bubbles (a morph flips them to another picture)
// since k439: a film may play in more than one set (an act's `set`); `set` steps name the parts of the act's set
function checkSteps(steps, d, where, problems, setName = d.set) {
  const who = new Set([...(d.cast || []), ...Object.keys(d.animals || {})]), lines = d.lines || {};
  const need = (ok, msg) => { if (!ok) problems.push(`${where}: ${msg}`); };
  assert.ok(Array.isArray(steps), where + ': a beat is a list of steps');
  for (const s of steps) {
    need(s && typeof s === 'object' && !Array.isArray(s) && Object.keys(s).length === 1, 'a step has exactly one key: ' + JSON.stringify(s));
    const [k, v] = Object.entries(s)[0];
    need(STEPS.has(k), 'unknown step ' + k);
    const ids = (o) => need(lines[typeof o === 'string' ? o : o.id], 'no line ' + JSON.stringify(o));
    if (k === 'say') ids(v);
    if (k === 'line') { ids(v); if (v.strip) need(d.strips[v.strip], 'no strip ' + v.strip); if (v.pic) need(BILDER.has(v.pic), 'no picture ' + v.pic); if (v.icon) need(ICONS.has(v.icon), 'no icon ' + v.icon); }
    if (k === 'bubble' && v && v !== 'pop') { if (v.strip) need(d.strips[v.strip], 'no strip ' + v.strip); if (v.pic) need(BILDER.has(v.pic), 'no picture ' + v.pic); }
    if (['place', 'walk', 'run', 'turn', 'ring', 'mood'].includes(k)) for (const w of Object.keys(v)) need(who.has(w), `${k}: ${w} is neither cast nor animal`);
    if (k === 'place') for (const p of Object.values(v)) need(typeof p.x === 'number' && Object.keys(p).every((f) => ['x', 'd', 'left', 'show'].includes(f)), 'place needs a number x and only d/left/show');
    if (k === 'walk' || k === 'run') for (const x of Object.values(v)) need(typeof x === 'number', k + ' needs a number');
    if (k === 'face') for (const f of Object.values(v)) need(FACES.has(f), 'unknown face ' + f);
    if (k === 'trig') for (const g of Object.values(v)) need(GESTURES.has(g), 'unknown gesture ' + g);
    if (k === 'ring') for (const c of Object.values(v)) need(CASES.has(c), 'unknown case ' + c);
    if (k === 'cam') need(Array.isArray(v) && (v.length === 3 || staged(d) && v.length === 4) && v.every((x) => typeof x === 'number'), 'cam is [x, k, seconds, optional height]');
    if (k === 'set') for (const part of Object.keys(v)) need(PARTS[setName].has(part), `the ${setName} has no part ${part}`);
    if (k === 'set' && v.sign) need(d.signs && d.signs[v.sign] != null, 'no sign ' + v.sign);
    // since k415: a film's own recordings (`sounds`), a step may add how loud ('pfeife:0.5'); amb sets its sound beds
    if (k === 'sfx') { const [n, x] = String(v).split(':'); need(SFX.has(v) || ((d.sounds || {})[n] && (x === undefined || (+x > 0 && +x <= 2))), 'unknown sound ' + v); }
    if (k === 'clip' && v) need((d.clips || {})[v.name] && [].concat(v.x ?? 0.5).every((x) => x >= 0 && x <= 1) && (v.rate ?? 1) > 0, 'clip ' + JSON.stringify(v));
    if (k === 'amb') for (const [n, x] of Object.entries(v)) need((d.sounds || {})[n] && typeof x === 'number' && x >= 0 && x <= 1, `amb: ${n} ${x}`);
    if (k === 'card' && v) need(d.cards && d.cards[v], 'no card ' + v);
    if (k === 'lamp') need(d.lamps && d.lamps[v], 'no lamp ' + v);
    if (k === 'hop') need(d.animals && d.animals[v], 'hop: no animal ' + v);
    if (k === 'chase') need(who.has(v.by) && who.has(v.after), 'chase: unknown ' + v.by + '/' + v.after);
    // props (grammatik/buehne/requisiten.js): a prop is a baked thing or a word; move/morph name a prop placed before
    if (k === 'prop') for (const [id, p] of Object.entries(v)) {
      if (p === null) { PICS.delete(id); continue; }
      if (p.pic != null) PICS.add(id); else if (p.word != null || p.thing != null) PICS.delete(id);
      need(Object.keys(p).every((f) => PROP_FIELDS.has(f)), `prop ${id}: unknown field in ${JSON.stringify(p)}`);
      if (p.thing != null) need(THINGS.has(p.thing) || (d.things || {})[p.thing], `prop ${id}: no thing ${p.thing}`);
      if (p.labels != null || ['dkRibbon', 'dkCafe'].includes(p.thing)) {
        need(Array.isArray(p.labels) && p.labels.length === 2 && p.labels.every(x => typeof x === 'string'), 'animated prop needs two labels');
      }
      if (p.tone != null) need(TONES.has(p.tone), `prop ${id}: unknown tone ${p.tone}`);
      if (p.on) need(who.has(p.on), `prop ${id}: on ${p.on} is not in the cast`);
      if (p.pic) need(BILDER.has(p.pic), `prop ${id}: no picture ${p.pic}`);
      if (p.look != null) need(LOOKS.has(p.look), `prop ${id}: unknown look ${p.look}`);
      need([p.thing, p.word, p.pic].filter((x) => x != null).length <= 1, `prop ${id}: a thing, a word or a picture, not two`);
      for (const f of ['x', 'y', 'd', 'rot', 's', 'alpha', 'glow', 'bob']) if (f in p) need(typeof p[f] === 'number', `prop ${id}: ${f} is a number`);
    }
    if (k === 'move') for (const [id, m] of Object.entries(v)) need(Object.keys(m).every((f) => MOVE_FIELDS.has(f)) && Object.entries(m).every(([f, x]) => f === 'ease' || typeof x === 'number'), `move ${id}: ${JSON.stringify(m)}`);
    if (k === 'morph') for (const [id, m] of Object.entries(v)) need(typeof m.to === 'string' && MORPH_FX.has(m.fx || 'flip'), `morph ${id}: ${JSON.stringify(m)}`);
    // (since k482) a picture bubble flips over to another picture: its `to` names a picture that exists
    if (k === 'morph') for (const [id, m] of Object.entries(v)) if (PICS.has(id)) need(BILDER.has(m.to) && (m.fx || 'flip') === 'flip', `morph ${id}: a picture flips to a picture: ${JSON.stringify(m)}`);
    const marksOk = (ms) => Array.isArray(ms) && ms.every((m) => typeof m.x === 'number' && typeof m.t === 'string' && Object.keys(m).every((f) => ['x', 't', 'flag'].includes(f)));
    const arcOk = (a) => a === null || (a && typeof a.from === 'number' && typeof a.to === 'number' && (a.t == null || typeof a.t === 'string'));
    if (k === 'tape') need(v === false || v === null || (typeof v.from === 'number' && typeof v.to === 'number' && marksOk(v.marks) && [undefined, 'tape', 'band'].includes(v.look) && (v.now == null || typeof v.now === 'number') && (!('arc' in v) || arcOk(v.arc)))
      || (v.from == null && Object.keys(v).length && Object.keys(v).every((f) => ['lit', 'marks', 'arc', 'now'].includes(f)) && (v.now == null || typeof v.now === 'number') && (!v.marks || marksOk(v.marks)) && (!('arc' in v) || arcOk(v.arc))), 'tape: ' + JSON.stringify(v));
    if (k === 'sure') need(Array.isArray(v) && v.every((x) => typeof x === 'string'), 'sure is a list of prop ids');
    if (k === 'dim') need(amount(v), 'dim is an amount or { to, dur }');
    if (k === 'ghost') for (const [w, x] of Object.entries(v)) { need(who.has(w), `ghost: ${w} is not in the cast`); need(amount(x), 'ghost: an amount or { to, dur }'); }
    // since k97: props burst, people ride props and sit, rain, the picture's tint, a bubble that bursts
    if (k === 'pop') need(Array.isArray(v) && v.every((x) => typeof x === 'string'), 'pop is a list of prop ids');
    if (k === 'ride') for (const [w, id] of Object.entries(v)) { need(who.has(w), `ride: ${w} is not in the cast`); need(id === null || typeof id === 'string', 'ride: a prop id or null'); }
    if (k === 'sit') for (const [w, on] of Object.entries(v)) { need(who.has(w), `sit: ${w} is not in the cast`); need(typeof on === 'boolean', 'sit: true or false'); }
    if (k === 'rain') need(amount(v) && (typeof v === 'number' || Object.keys(v).every((f) => ['to', 'dur', 'back'].includes(f))), 'rain is an amount or { to, dur, back }');
    if (k === 'tint') need(v && typeof v === 'object' && [null, 'none', 'sepia', 'wish', 'future'].includes(v.tone ?? null) && Object.keys(v).every((f) => ['tone', 'to', 'dur'].includes(f)), 'tint is { tone: sepia | wish | future | null, to, dur }');
    if (k === 'line' && v.kind) need(['say', 'think', 'wish'].includes(v.kind), 'unknown bubble kind ' + v.kind);
    if (k === 'cues') {
      // a word cue fires when the beat's next line says the word: that line must contain it (in every language)
      const said = steps.map((x) => x.say || x.line).filter(Boolean).map((x) => (typeof x === 'string' ? x : x.id))[0];
      const text = said && d.lines[said] ? d.lines[said].text.replace(/\{[a-z]+:([^}]*)\}/g, '$1') : '';
      let from = 0;
      for (const [t, s2] of v) {
        need(typeof t === 'number' || typeof t === 'string', 'cue time is seconds or a word');
        if (typeof t === 'string') { const i = text.indexOf(t, from); need(i >= 0, `cue word "${t}" is not in line ${said}`); if (i >= 0) from = i; }
        checkSteps([s2], d, where + ' cue', problems, setName);
      }
    }
  }
}

test('every scene file is format v1, in the closed vocabulary, and names only things that exist', (t) => {
  if (!scenes().length) { t.skip('no private scene files on this machine'); return; }
  for (const s of scenes()) {
    const d = read(s), problems = [];
    assert.equal(d.format, 1, s + ': format 1 (run tools/scene-compile.mjs)');
    for (const k of Object.keys(d)) assert.ok(TOP.has(k) || staged(d) && EDITION_TOP.has(k) || ['A2', 'B1'].includes(d.level) && staged(d) && STAGED_TOP.has(k), `${s}: unknown top-level key ${k}`);
    assert.ok(PARTS[d.set], s + ': unknown set ' + d.set);
    if (d.filmSet) assert.ok((d.sets || []).includes(d.filmSet), `${s}: filmSet ${d.filmSet} is not in sets`);
    for (const f of Object.values(d.sounds || {})) assert.ok(/^snd\/[a-z]+\.mp3$/.test(f) && fs.existsSync(path.join(FILM_ART, s.split('-')[0], f)), `${s}: no sound file ${f}`);
    if (d.sounds) assert.deepEqual(d.sounds, JSON.parse(fs.readFileSync(path.join(FILM_ART, s.split('-')[0], 'art.json'), 'utf8')).sounds, s + ': the sounds its art.json names');
    for (const c of d.cast) assert.ok(CAST.has(c), s + ': unknown cast ' + c);
    for (const kind of Object.values(d.animals || {})) assert.ok(['dog', 'cat', 'ball'].includes(kind), s + ': unknown animal ' + kind);
    for (const part of Object.keys(d.setStart || {})) assert.ok(PARTS[d.set].has(part), `${s}: setStart part ${part}`);
    checkSteps(d.filmStart || [], d, s + ' filmStart', problems, d.filmSet || d.set);
    for (const x of d.sets || []) assert.ok(PARTS[x] && x !== d.set, `${s}: unknown extra set ${x}`);
    d.acts.forEach((a, i) => {
      assert.ok(a.name && Array.isArray(a.cast), `${s} act ${i}`);
      if (a.set) assert.ok(a.set === d.set || (d.sets || []).includes(a.set), `${s} act ${i}: set ${a.set} is neither set nor in sets`);
      a.beats.forEach((b, j) => checkSteps(b, d, `${s} act ${i} beat ${j}`, problems, a.set || d.set));
    });
    for (const [id, b] of Object.entries(d.boards || {})) {
      if (b === null) continue;                    // since k401: this line clears the last board
      if (!d.lines[id]) { problems.push(`${s}: board for missing line ${id}`); continue; }
      const said = d.lines[id].text.replace(/\{[a-z]+:([^}]*)\}/g, '$1');
      // every word a board step waits for is said in its line (else the step fires at once)
      const word = (at, what) => { if (typeof at === 'string' && !said.includes(at)) problems.push(`${s}: board ${id} ${what}: "${at}" is not in the line`); };
      for (const it of b.items || []) {
        if (it.strip && !d.strips[it.strip]) problems.push(`${s}: board ${id} strip ${it.strip}`);
        if (it.morph) for (const m of it.morph) { word(m.at, 'morph'); word(m.toAt, 'morph to'); word(m.twinAt, 'morph twin'); if (!MORPH_FX.has(m.fx || 'flip')) problems.push(`${s}: board ${id} morph fx ${m.fx}`); }
        if (it.drawers) for (const dr of it.drawers) { word(dr.at, 'drawer'); word(dr.open, 'drawer open'); for (const x of dr.items || []) if (x && typeof x === 'object') word(x.at, 'drawer item'); }
        if (it.cards) for (const cd of it.cards) if (cd.pic && !BILDER.has(cd.pic)) problems.push(`${s}: board ${id} picture ${cd.pic}`);
        if (it.pic && !BILDER.has(it.pic)) problems.push(`${s}: board ${id} picture ${it.pic}`);
        if (it.timeline) { const tl = it.timeline; for (const x of [...(tl.marks || []), ...(tl.notes || [])]) { word(x.at, 'timeline'); if (!(x.x >= 0 && x.x <= 1)) problems.push(`${s}: board ${id} timeline x ${x.x}`); } for (const a of tl.arcs || []) word(a.at, 'timeline arc'); }
      }
    }
    for (const [id, kind] of Object.entries(d.visualCues || {})) {
      if (!d.lines[id]) problems.push(`${s}: a drawing for the missing line ${id}`);
      if (!DRAWINGS.has(kind)) problems.push(`${s}: unknown drawing ${kind}`); else if (!Array.isArray((d.visualTexts || {})[kind])) problems.push(`${s}: the drawing ${kind} has no words (visualTexts)`);
    }
    const P = d.practiceStage || {}, parts = new Set((d.practice || []).map((p) => p.part));
    checkSteps(P.start || [], d, s + ' practice start', problems); checkSteps(P.end || [], d, s + ' practice end', problems);
    for (const [part, ps] of Object.entries(P.parts || {})) { checkSteps(ps.start || [], d, `${s} practice ${part}`, problems); if (ps.intro && !d.lines[ps.intro]) problems.push(`${s}: intro ${ps.intro}`); }
    for (const p of parts) assert.ok((P.right || {})[p] || (P.right || {})['*'], `${s}: no reaction for part ${p}`);
    for (const r of [...Object.values(P.right || {}), ...Object.values(P.miss || {})]) for (const id of r.say || []) if (!d.lines[id]) problems.push(`${s}: reaction line ${id}`);
    for (const p of d.practice || []) {
      assert.ok(['order', 'choice', 'type', 'regie'].includes(p.kind), `${s}: practice kind ${p.kind}`);
      // an item's own staging (stage.start / right / miss[option index | '*']) and its reaction lines
      if (p.stage) {
        for (const k of Object.keys(p.stage)) assert.ok(['start', 'right', 'miss'].includes(k), `${s}: practice stage ${k}`);
        checkSteps(p.stage.start || [], d, `${s} practice ${p.src} start`, problems); checkSteps(p.stage.right || [], d, `${s} practice ${p.src} right`, problems);
        for (const [o, steps] of Object.entries(p.stage.miss || {})) { assert.ok(o === '*' || (p.options && p.options[+o] != null), `${s}: practice ${p.src} miss for option ${o}`); checkSteps(steps, d, `${s} practice ${p.src} miss ${o}`, problems); }
      }
      for (const id of [].concat(p.react || [])) if (!d.lines[id]) problems.push(`${s}: practice ${p.src} reaction ${id}`);
      if (p.kind === 'choice' && p.q.split('___').length > 2) for (const o of p.options) if (o.split(' … ').length !== p.q.split('___').length - 1) problems.push(`${s}: practice ${p.src}: option "${o}" fills every gap`);
      if (p.ask && !d.lines[p.ask]) problems.push(`${s}: ask ${p.ask}`);
      if (p.pic && !BILDER.has(p.pic)) problems.push(`${s}: practice picture ${p.pic}`);
    }
    assert.deepEqual(problems, [], s);
  }
});

test('each pilot page names the set and cast of its scene files', (t) => {
  if (!scenes().length) { t.skip('no private scene files on this machine'); return; }
  for (const [page, base, whole = base] of [/* k86 */ ['grammatik/satzklammer/main.js', 'k86'], /* k401 */ ['grammatik/huette/main.js', 'k401'], ['grammatik/dorffest/main.js', 'k407'], ['grammatik/wartezimmer/main.js', 'k408'], ['grammatik/stadtlauf/main.js', 'k410'], ['grammatik/grillfest/main.js', 'k412'], ['grammatik/tandem/main.js', 'k176'], ['grammatik/gartenbahn/main.js', 'k415'], ['grammatik/dorfwelle/main.js', 'k414'], ['grammatik/leuchtturm/main.js', 'k151'], ['grammatik/cafe/main.js', 'k165'], /* k88 */ ['grammatik/objekte/main.js', 'k88'], /* k87 */ ['grammatik/konnektoren/main.js', 'k87'], ['grammatik/klammer/main.js', 'k05'], ['grammatik/jagd/main.js', 'k17'], ['grammatik/passiv/main.js', 'k99'], ['grammatik/konjunktiv/main.js', 'k97'], ['grammatik/futur2/main.js', 'k439b', 'k439'], ['grammatik/nominalstil/main.js', 'k482b', 'k482'], ['grammatik/angaben/main.js', 'k89'], ['grammatik/begleiter/main.js', 'k90'], ['grammatik/negation/main.js', 'k91']]) {
    const m = /playScene\(\{ base: '(\w+)', set: '(\w+)', cast: \[([^\]]*)\]/.exec(src(page)); assert.ok(m, page);
    const cast = [...m[3].matchAll(/'(\w+)'/g)].map((x) => x[1]);
    for (const s of scenes().filter((x) => [whole, base].some((b) => x.startsWith(b + '-')))) {
      const d = read(s); assert.equal(m[1], base); assert.equal(m[2], d.set, `${s}: set`); assert.deepEqual(cast, d.cast, `${s}: cast`);
      const more = /sets: \[([^\]]*)\]/.exec(src(page)); assert.deepEqual(more ? [...more[1].matchAll(/'(\w+)'/g)].map((x) => x[1]) : [], d.sets || [], `${s}: sets`);
    }
  }
});

test('the compiler leaves a format-v1 file as it is', async () => {
  const { compileScene } = await import(path.join(ROOT, 'tools', 'scene-compile.mjs'));
  const d = { format: 1, acts: [] }; assert.equal(compileScene(d, 'k05'), d);
  const old = { lines: { e01: { who: 'elisa', text: 'x' } }, acts: [{ name: 'a', cast: ['anton'], beats: [{ saw: 2, say: 'e01', sayOpt: { frame: false } }] }] };
  const v1 = compileScene(old, 'k05');
  assert.deepEqual(v1.acts[0].beats[1], [{ cues: [[0, { trig: { anton: 'pull' } }], [1.6, { trig: { anton: 'pull' } }], [3.2, { wait: 0 }]] }, { say: { id: 'e01', frame: false } }]);
  assert.deepEqual(v1.acts[0].beats[0], [{ place: { anton: { x: 3.2, d: -0.5, left: true, show: true } } }]);
});

test('the web player, the compiler and this test know the same steps, sounds and set parts', async () => {
  const regie = src('grammatik/buehne/regie.js'), steps = JSON.parse(regie.split('export const STEPS = ')[1].split(';')[0].replace(/'/g, '"').replace(/\s+/g, ''));
  assert.deepEqual(new Set(steps), STEPS, 'regie.js STEPS');
  const { VOCAB } = await import(path.join(ROOT, 'tools', 'scene-compile.mjs'));
  assert.deepEqual(VOCAB, STEPS, 'scene-compile.mjs VOCAB');
  const sounds = new Set([...src('grammatik/buehne/sfx.js').split('export const play = {')[1].matchAll(/^ {2}"?([a-z-]+)"?\(/gm)].map((m) => m[1]));
  assert.deepEqual(sounds, SFX, 'sfx.js play');
  // the lake's parts are the ones its baked manifest names (when baked)
  const man = path.join(ROOT, 'assets', 'scene', 'sets', 'see.json');
  if (fs.existsSync(man)) assert.deepEqual(new Set(Object.keys(JSON.parse(fs.readFileSync(man, 'utf8')).state)), PARTS.see);
  const wm = path.join(ROOT, 'assets', 'scene', 'sets', 'wohnung.json');
  if (fs.existsSync(wm)) assert.deepEqual(new Set(Object.keys(JSON.parse(fs.readFileSync(wm, 'utf8')).state)), PARTS.wohnung);
  const rm = path.join(ROOT, 'assets', 'scene', 'sets', 'redaktion.json');
  if (fs.existsSync(rm)) assert.deepEqual(new Set(Object.keys(JSON.parse(fs.readFileSync(rm, 'utf8')).state)), PARTS.redaktion);
  // k87 · the station's baked states equal its declared parts
  const bm = path.join(ROOT, 'assets', 'scene', 'sets', 'bahnhof.json');
  if (fs.existsSync(bm)) assert.deepEqual(new Set(Object.keys(JSON.parse(fs.readFileSync(bm, 'utf8')).state)), PARTS.bahnhof);
  // a film's own art names files that are there, wheels and clothes included
  for (const base of fs.readdirSync(FILM_ART)) {
    const f = path.join(FILM_ART, base, 'art.json'); if (!fs.existsSync(f)) continue;
    for (const [, name] of fs.readFileSync(f, 'utf8').matchAll(/"file":\s*"([^"]+)"/g)) assert.ok(fs.existsSync(path.join(FILM_ART, base, name)), `${base}: no file ${name}`);
  }
  for (const page of fs.readdirSync(path.join(ROOT, 'grammatik'))) {
    const f = path.join(ROOT, 'grammatik', page, 'main.js'), m = fs.existsSync(f) && /playScene\(\{ base: '(\w+)'.*clothes: \[([^\]]*)\]/.exec(fs.readFileSync(f, 'utf8')); if (!m) continue;
    for (const [, who] of m[2].matchAll(/'(\w+)'/g)) { assert.ok(CAST.has(who), page + ': ' + who); assert.ok(fs.existsSync(path.join(FILM_ART, m[1], who + '.riv')), `${page}: no clothes for ${who}`); }
  }
  // every set the web player can draw is a set this test knows
  const szene = src('grammatik/buehne/szene.js'), sets = [...szene.split('const SETS = {')[1].split('}')[0].matchAll(/(\w+):/g)].map((m) => m[1]);
  assert.deepEqual(new Set(sets), new Set(DRAWN_SETS), 'szene.js SETS');
});
