// The voice of a C1 film leads, the picture follows. The recording plays from its first word to its
// last without being moved: on a phone every move inside a running recording is heard as a gap, a
// repeated word or a skipped one. Only the viewer's own jump starts a line somewhere in the middle.
import { ahead, clipTime, sceneTime } from './pace.js?v=1819208732';

export const LIMITS = { start: 3, still: 1.5, near: 0.06, far: 0.6 }; // seconds

export function createVoice({ refused = () => {}, make = () => new Audio() } = {}) {
  const voice = make();
  let current = '', // the line that is playing
    starting = false,
    lost = false, // this line goes on without its voice
    waited = 0,
    still = 0,
    heardAt = -1;

  function stop() {
    voice.pause();
    current = '';
    starting = lost = false;
  }
  // starts a line's recording; called for every frame, it does nothing while that line is on
  function say(line, t) {
    if (!line || t < 0 || t >= line.dur) {
      if (current) stop();
      return;
    }
    if (current === line.id) return;
    const at = clipTime(line, t);
    const id = (current = line.id);
    voice.src = line.sound;
    if (at > 0.25) voice.currentTime = at; // a jump; a line reached by watching starts with its first sound
    starting = true;
    lost = false;
    waited = still = 0;
    heardAt = -1;
    voice.play().then(
      () => {
        if (current === id) starting = false;
      },
      (e) => {
        if (current !== id) return;
        starting = false;
        lost = true;
        refused(e);
      },
    );
  }
  // where the picture of the line stands `delta` seconds later
  function step(line, t, delta) {
    if (!line || current !== line.id || lost) return ahead(line, t, delta);
    if (starting) {
      if ((waited += delta) < LIMITS.start) return t;
      lost = true; // the phone holds the sound back: the film goes on, the next line tries again
      voice.pause();
      return t;
    }
    if (voice.ended) return ahead(line, t, delta);
    still = voice.currentTime === heardAt ? still + delta : 0;
    heardAt = voice.currentTime;
    if (still > LIMITS.still) {
      lost = true;
      voice.pause();
      return t;
    }
    const next = ahead(line, t, delta),
      target = sceneTime(line, heardAt),
      late = target - next;
    let to = next;
    if (Math.abs(late) > LIMITS.far) to = target;
    else if (Math.abs(late) > LIMITS.near) to = Math.max(t, next + late / 4);
    return Math.min(to, line.dur - 0.001); // the line ends when its recording has ended
  }
  return {
    element: voice,
    say,
    stop,
    step,
    get current() {
      return current;
    },
    // a call, unplugged headphones or another film stopped the sound
    get interrupted() {
      return !!current && !starting && !lost && voice.paused && !voice.ended;
    },
    // without a way to pause (practice), the line goes on silently
    giveUp() {
      lost = true;
    },
  };
}
