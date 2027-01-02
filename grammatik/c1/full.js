// Full screen for the board films. An iPhone gives full screen only to videos, not to a page: there the film's frame is
// laid over the whole page instead (the page does that when it gets "werkstatt-max", as for the character scenes).
export function fullScreen(button) {
  const root = document.documentElement, real = document.fullscreenEnabled;
  let on = false;
  const show = (now) => {
    on = now;
    root.classList.toggle('max', on);
    button.setAttribute('aria-pressed', String(on));
    button.title = button.ariaLabel = on ? 'Leave full screen' : 'Full screen';
  };
  const set = (now) => {
    if (now === on) return;
    if (real) {
      const turn = now ? root.requestFullscreen() : document.exitFullscreen();
      turn?.catch(() => {}); // the picture changes with fullscreenchange
      return;
    }
    show(now);
    parent.postMessage({ type: 'werkstatt-max', on }, location.origin);
  };
  button.hidden = false;
  show(false);
  button.onclick = () => set(!on);
  if (real) document.addEventListener('fullscreenchange', () => show(document.fullscreenElement === root));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  // the exercises need the page around them again
  for (const id of ['practice', 'playAlong']) document.querySelector('button#' + id)?.addEventListener('click', () => set(false));
  return { leave: () => set(false) };
}
