// The ideas of a section, one after the other. A C1 film tells a whole section in one go, often two minutes of it. In the
// lesson it stops after every idea, so that the learner can read it, hear it again and go on when it is clear.
//   C1Beats.split(n, film, line) → for every section a list of ideas {from, to, lines, seconds}
// from and to are [line, seconds, take]; to has null for the seconds when the idea ends with its line. lines are the words
// of the idea, as in the film: {who, text, gloss}. Nothing of a film is kept here.
(() => {
'use strict';

const LONG = 15, GOOD = 10.5, SHORT = 4, TALK = 12, LEAD = 0.12;   // seconds
const plain = s => s.replace(/\{\w+:([^}]*)\}/g, '$1');

// the words of a text with its marks, and after which of them a sentence ends (never inside a mark)
function words(text) {
  const out = []; let depth = 0;
  for (const m of text.matchAll(/\S+/g)) {
    const open = depth, raw = m[0];
    for (const ch of raw) { if (ch === '{') depth++; else if (ch === '}') depth--; }
    out.push({ at: m.index, end: m.index + raw.length, raw, open, inside: depth > 0 });
  }
  out.forEach((w, i) => {
    const next = out[i + 1]; if (!next || w.inside) return;
    const bare = w.raw.replace(/\{\w+:/g, '').replace(/[}"“”„‘’)]+/g, ''), after = next.raw.replace(/^(\{\w+:)?["“”„‘’(]*/, '');
    w.stop = /[.!?…]$/.test(bare) && !/^(\p{L}|\d+|e\.g|i\.e|etc|vs|Mr|Mrs|Dr|Nr|Str|usw|bzw|ca)\.$/u.test(bare) && !/^\p{Ll}/u.test(after);
    // a German example and what is said about it stay together
    w.german = /^\s*[„“"]?\{de:[^}]*\}["”“]?[.!?…]*$/.test(text.slice(out.slice(0, i).findLast(x => x.stop)?.end ?? 0, w.end));
  });
  return out;
}

// a long line in parts of about ten seconds, at the ends of its sentences. time(i) is when the word i is said, or null
function parts(text, seconds, time) {
  const all = words(text), cuts = [{ k: 0, t: 0 }];
  if (seconds > LONG) all.forEach((w, i) => { const t = w.stop ? time(i + 1, all) : null; if (t != null) cuts.push({ k: i + 1, t, cost: w.german ? 6 : 0 }); });
  cuts.push({ k: all.length, t: seconds, cost: 0 });
  const best = cuts.map((_, i) => i ? [Infinity, 0] : [0, 0]);
  for (let i = 1; i < cuts.length; i++) for (let j = 0; j < i; j++) {
    const d = cuts[i].t - cuts[j].t, sum = best[j][0] + (d - GOOD) ** 2 / GOOD + (d < SHORT ? 12 : 0) + cuts[i].cost;
    if (sum < best[i][0]) best[i] = [sum, j];
  }
  const list = []; for (let i = cuts.length - 1; i; i = best[i][1]) list.unshift([cuts[best[i][1]], cuts[i]]);
  return list.map(([a, b]) => ({ text: text.slice(all[a.k]?.at ?? 0, all[b.k - 1]?.end), from: a.t, to: b.k === all.length ? null : b.t, seconds: b.t - a.t }));
}

// short lines that belong together are one idea: a question with its answer, a sentence with what is said about it
function join(units) {
  const out = [];
  for (const u of units) {
    const last = out.at(-1), sum = last ? last.seconds + u.seconds : 0;
    const talk = last && u.talk && last.talk && sum <= TALK && last.lines.length < 4;
    const brief = last && sum <= LONG && (last.seconds < SHORT || u.seconds < SHORT);
    if (talk || brief) { last.to = u.to; last.lines.push(...u.lines); last.seconds = sum; last.talk = last.talk && u.talk; }
    else out.push({ ...u });
  }
  return out.map(({ talk, ...beat }) => beat);
}

function split(n, film, line) {
  const unit = (id, take, l, seconds, time) => parts(l.text, seconds, time).map(p => ({
    from: [id, p.from, take], to: [id, p.to, take], seconds: p.seconds, talk: l.who !== 'narrator',
    lines: [{ who: l.who, text: p.text, gloss: p.from || p.to != null ? '' : l.gloss || '' }]
  }));
  if (film.film?.caps) {                                            // the 3D film: one clock for the whole chapter
    const { sect, caps } = film.film;
    return sect.map((s, i) => join(caps.map((c, k) => [c, k]).filter(([c]) => c.a >= s.at - 0.05 && c.a < (sect[i + 1]?.at ?? Infinity) - 0.05).map(([c, k]) => ({
      from: [k, c.a], to: [k, c.b], seconds: c.b - c.a, talk: c.who !== 'narrator', lines: [{ who: c.who, text: c.h, gloss: c.g || '' }]
    }))));
  }
  if (film.acts) return film.acts.map(act => {                      // a character scene: its lines, with the pauses of the recordings
    const takes = new Map(), units = [];
    for (const step of act.beats.flat()) {
      const say = step.say ?? step.line, id = typeof say === 'string' ? say : say?.id, l = id && line(id); if (!l) continue;
      const take = (takes.get(id) || 0) + 1, seconds = Number(l.seconds) || Math.max(1.2, l.text.length * 0.068 + 0.5); takes.set(id, take);
      const size = plain(l.text).length, pauses = film.timing?.[id] || [];
      units.push(...unit(id, take, l, seconds, (i, all) => {
        const share = plain(l.text.slice(0, all[i].at)).trimEnd().length / size, near = pauses.find(p => Math.abs(p[0] - share) < 0.02);
        return near ? Math.max(0, near[1] * seconds - LEAD) : null;
      }));
    }
    return join(units);
  });
  const acts = [];                                                  // a board film: every word has its time
  const titles = film.sections || film.titleList || [];
  for (const [id, l] of Object.entries(film.lines || {})) {
    const act = film.titleList ? l.act - 1 : l.act;
    if (act >= titles.length || (!film.titleList && l.start === undefined)) continue;
    (acts[act] ??= []).push([id, l]);
  }
  return acts.map(list => join(list.sort((a, b) => (a[1].start ?? 0) - (b[1].start ?? 0)).flatMap(([id, l]) => {
    const said = line(id); if (!said) return [];
    return unit(id, 1, said, l.dur, i => l.words[i] == null ? null : Math.max(0, l.words[i] - LEAD));
  })));
}
window.C1Beats = { split };
})();
