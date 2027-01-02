/* Drawings below the picture (since the B2 films of 25 December 2026): while a line is said that has an entry in the
   film's `visualCues`, a small card opens over the ground and shows the idea of the rule moving, in step with the voice
   (detailbilder.js). For films whose page says `details: true`; every other film stays as it is. In these films
     - the figures stand a little smaller, so that the card and the board have room of their own (the page's z0),
     - the board stands in the middle at the top and ends above the heads: when a new entry would not fit, the oldest go,
     - the narrator's board closes with the first line that has none,
     - a long sentence takes a second line in its bubble before its words get small (satzband.js). */
import { REDUCED } from './stage.js?v=2248705470';
import { paint } from './detailbilder.js?v=2904476540';

export function createDetails(B, { tafel, root = document.getElementById('stage') }) {
  const { S } = B, data = (k) => (S.lines && S.lines[k]) || {};
  document.documentElement.classList.add('details');
  const canvas = document.createElement('canvas'); canvas.id = 'detail'; canvas.width = 1080; canvas.height = 324; canvas.hidden = true; canvas.setAttribute('aria-hidden', 'true');
  root.append(canvas);
  const c = canvas.getContext('2d'), board = root.querySelector('.tafel');
  let last = '', height = 0;

  function fitBoard() {
    if (!board || !board.classList.contains('on')) return;
    const H = root.clientHeight, W = root.clientWidth, top = 52;          // below the buttons in the corner
    const head = Math.min(...Object.values(B.A).filter((a) => a.show).map((a) => B.bodyRect(a).y), H * 0.6), space = Math.max(80, head - top - 12);
    const nodes = [...board.querySelectorAll('tr,.tf-chip:not(.tf-tl-note),.tf-card,.tf-mo')], shown = nodes.filter((n) => !n.classList.contains('wait'));
    const turn = (data('boards')[tafel.open] || {}).turn;                  // a board in two parts: its first `turn` entries go when the next one comes
    const key = [tafel.open, W, H, Math.round(space), shown.length].join('/');
    if (last !== key) {
      last = key; for (const e of nodes) e.classList.remove('past');
      if (turn && shown.length > turn) shown.slice(0, turn).forEach((e) => e.classList.add('past'));
      for (let j = 0; j < shown.length - 1 && board.offsetHeight > space; j++) shown[j].classList.add('past');       // the newest entry always stays
      height = board.offsetHeight;
    }
    const s = Math.min(1, space / Math.max(1, height), (W - 18) / Math.max(1, board.scrollWidth, board.offsetWidth));
    board.style.transform = `translate(${((W - board.offsetWidth * s) / 2).toFixed(1)}px, ${top}px) scale(${s.toFixed(3)})`;
  }

  B.resetHooks.push(() => { last = ''; canvas.hidden = true; });
  B.sayHooks.push((who, id) => { last = ''; if (!data('boards')[id] && tafel.open) tafel.hide(); });
  B.onFrame.push(() => {
    if (S.mode !== 'watch' || !S.line) { canvas.hidden = true; return; }
    const { id, text } = S.line, p = B.progress(), kind = data('visualCues')[id];
    fitBoard();
    canvas.hidden = !kind; if (!kind) return;
    canvas.dataset.cue = kind;
    c.save(); c.setTransform(3, 0, 0, 3, 0, 0); c.clearRect(0, 0, 360, 108);
    if (!paint(c, kind, id, REDUCED ? 1 : p, text, data('visualTexts')[kind])) canvas.hidden = true;
    c.restore();
  });
  return { canvas };
}
