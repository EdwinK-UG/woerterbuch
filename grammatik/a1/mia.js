const MIA = { folder: 'mia-a1', extension: 'webp', offset: .056 };
export function makeMiaSprites(actor, stage) {
  return makeSprites(actor, stage, MIA);
}
export function makeSprites(actor, stage, { folder, extension, offset, sit = true }) {
  const frameNames = ['idle','blink','talk-a','talk-e','step-a','step-b','point','wave','wave-talk','think','cheer','laugh'];
  if (sit) frameNames.push('sit');
  const frames = Object.fromEntries(frameNames.map(name => [name, new Image()]));
  const settings = new Map();
  let gesture = null;
  let expression = 'happy';
  let previous = '';

  function frame() {
    if (!frames.idle.complete || !frames.idle.naturalWidth) return;
    const time = stage.t;
    const isTalking = settings.get('talking')?.value;
    const speakingFrame = Math.floor(time * 9) % 5;
    let key = 'idle';
    if (sit && settings.get('sitting')?.value) {
      key = 'sit';
    } else if (settings.get('walking')?.value || settings.get('running')?.value) {
      key = Math.floor(time * 7) % 2 ? 'step-a' : 'step-b';
    } else if (gesture && time < gesture.until) {
      key = gesture.pose;
      if (key === 'wave' && isTalking && speakingFrame >= 2) key = 'wave-talk';
    } else if (isTalking) {
      key = ['idle', 'talk-e', 'talk-a', 'talk-e', 'idle'][speakingFrame];
    } else if (expression === 'laugh') {
      key = 'laugh';
    } else if (time % 3.1 > 2.99) {
      key = 'blink';
    }
    const left = Boolean(settings.get('facingLeft')?.value);
    const signature = `${key}:${left}`;
    if (previous === signature) return;
    const canvas = actor.cv;
    const c = canvas.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    if (left) { c.translate(canvas.width, 0); c.scale(-1, 1); }
    c.drawImage(frames[key], 0, Math.round(canvas.height * offset), canvas.width, canvas.height);
    previous = signature;
  }

  actor.r = { play() {}, pause() {}, resizeDrawingSurfaceToCanvas() {} };
  actor.vm = {
    boolean(name) {
      if (!settings.has(name)) settings.set(name, { value: false });
      return settings.get(name);
    },
    trigger(name) {
      return { trigger() {
        gesture = { pose: ['point', 'wave', 'cheer', 'think'].includes(name) ? name : 'point', until: stage.t + 1.4 };
      } };
    },
    enum() { return { set value(value) { expression = value; } }; },
  };
  actor.drawSprite = frame;
  return Promise.all(frameNames.map(name => {
    frames[name].src = new URL(`../../assets/scene/cast/${folder}/${name}.${extension}`,import.meta.url).href;
    return frames[name].decode();
  })).then(() => {
    actor.clean = true;
    frame();
    return actor;
  });
}
