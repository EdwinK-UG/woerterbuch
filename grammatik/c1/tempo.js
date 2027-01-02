// How fast a C1 film runs, and where it waits. Both belong to the learner: the speed is remembered on the device, and in
// the lesson the film stops after every idea (beats.js) until the learner goes on.
export const SPEEDS = [0.75, 0.9, 1]; // slow, calm, as recorded
export const CALM = 0.9;
export const BREATH = 0.8; // seconds of rest after an idea when the film goes on by itself
const KEY = 'dk-c1-speed';

export function savedSpeed(store = globalThis.localStorage) {
  try {
    const v = Number(store.getItem(KEY));
    return SPEEDS.includes(v) ? v : CALM;
  } catch {
    return CALM; // private mode
  }
}
export function saveSpeed(v, store = globalThis.localStorage) {
  try {
    store.setItem(KEY, String(v));
  } catch {
    /* private mode: it holds until the page closes */
  }
}

// apply(rate) sets the recordings, tell(k, state) says which idea is on ('play') or has just ended ('end')
export function createTempo({ apply = () => {}, tell = () => {}, speed = savedSpeed() } = {}) {
  let base = speed,
    slow = false,
    through = false,
    ideas = [], // [{ from, to }] in seconds of the film
    on = -1,
    first = 0, // the idea the learner chose: a seek may land a hair before it, which is not the idea before
    rest = 0;
  const rate = () => Math.round(base * (slow ? 0.8 : 1) * 100) / 100;
  const set = () => apply(rate());
  const at = (pos) => {
    const k = ideas.findIndex((x) => pos < x.to - 0.001);
    return Math.max(first, k < 0 ? ideas.length - 1 : k);
  };
  set();
  return {
    get rate() {
      return rate();
    },
    get speed() {
      return base;
    },
    get through() {
      return through;
    },
    get ideas() {
      return ideas;
    },
    setSpeed(v) {
      base = v;
      set();
    },
    setThrough(v) {
      through = !!v;
    },
    // one idea or sentence a little slower; the next jump ends it
    setSlow(v) {
      if (slow !== !!v) {
        slow = !!v;
        set();
      }
    },
    setIdeas(list) {
      ideas = list;
      on = -1;
      first = rest = 0;
    },
    at,
    // the film runs at this place: says so once per idea
    follow(pos) {
      const k = at(pos);
      if (k !== on && k >= 0) tell((on = k), 'play');
    },
    // the learner jumped, perhaps to the idea k
    jump(k = 0) {
      on = -1;
      first = k;
      rest = 0;
    },
    // did the film just come to the end of an idea? Gives its number; the last one ends with the section itself
    reached(before, pos) {
      return ideas.findIndex((x, k) => k >= first && k < ideas.length - 1 && before < x.to && pos >= x.to);
    },
    ended(k) {
      on = -1;
      tell(k, 'end');
    },
    breathe(seconds = BREATH) {
      rest = seconds;
    },
    // true while the film rests
    resting(delta) {
      if (rest <= 0) return false;
      rest -= delta;
      return true;
    },
  };
}

// the speed on the control bar of a film: one button that goes round slow, calm and normal
export function speedButton(tempo, next) {
  const names = ['Slow', 'Calm', 'Normal'],
    b = document.createElement('button');
  const show = () => {
    const name = names[SPEEDS.indexOf(tempo.speed)];
    b.textContent = tempo.speed + '×';
    b.title = 'Speed: ' + name.toLowerCase();
    b.setAttribute('aria-label', 'Speed: ' + name + '. Tap to change.');
  };
  b.type = 'button';
  b.id = 'speed';
  b.onclick = () => {
    tempo.setSpeed(SPEEDS[(SPEEDS.indexOf(tempo.speed) + 1) % SPEEDS.length]);
    saveSpeed(tempo.speed);
    show();
  };
  show();
  next.before(b);
  return b;
}

// The whole film of a character scene, on the chapter's page (grammatik.js). The stage (grammatik/buehne/) is shared with
// the other levels and stays as it is: its clock slows down with the voices, and the button joins its other controls.
export function sceneSpeed(win) {
  const { B, S } = win.__szene,
    cc = win.document.getElementById('cc'),
    tempo = createTempo();
  if (!cc || win.document.getElementById('speed')) return;
  const b = speedButton(tempo, cc);
  b.style.cssText = 'width:auto;min-width:40px;padding:0 9px;border-radius:999px;font-size:13px;font-weight:700';
  B.onFrame.push((now, dt) => {
    const runs = !S.paused && S.mode === 'watch' && !S.feedbackSeeking,
      rate = runs ? tempo.rate : 1;
    for (const p of B.players) if (p.defaultPlaybackRate !== rate) p.defaultPlaybackRate = p.playbackRate = rate;
    if (runs) S.t -= dt * (1 - rate);
  });
}
