// DRAG (owner, Dec 20): drag a thing (a weapon, a Tidestone) onto a drop spot. Works with a mouse and a finger.
// A press that doesn't move stays a plain click; once the pointer moves a few pixels it becomes a drag, a copy of the
// picture follows the pointer, and the click that would follow is swallowed.
//   draggable(el, { kind, picture() , onDrop(dropEl, e) })   kind = 'weapon' | 'stone' | ...
//   dropSpot(el, accepts)                                     accepts = list of kinds this spot takes
// onDrop gets the drop spot under the pointer (or null if it was let go anywhere else).
const START_PX = 7;
let live = null, droppedAt = -1e9;   // the drag in progress; when the last one ended
addEventListener('click', e => { if (performance.now() - droppedAt < 80) { e.stopPropagation(); e.preventDefault(); } }, true);

export function dropSpot(el, accepts) { el.dataset.drop = accepts.join(' '); }

function spotUnder(x, y, kind) {
  for (const e of document.elementsFromPoint(x, y)) {
    const s = e.closest?.('[data-drop]');
    if (s && s.dataset.drop.split(' ').includes(kind)) return s;
  }
  return null;
}
function highlight(spot) {
  if (live.over === spot) return;
  live.over?.classList.remove('dropOver'); live.over = spot; spot?.classList.add('dropOver');
}
function end(e, drop) {
  const d = live; live = null;
  removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', cancel);
  if (!d.dragging) return;
  d.ghost.remove(); d.over?.classList.remove('dropOver'); document.body.classList.remove('dragging');
  for (const s of document.querySelectorAll('[data-drop]')) s.classList.remove('dropCan');
  droppedAt = performance.now();   // the click event that follows a drag is not a click
  if (drop) d.opts.onDrop(spotUnder(e.clientX, e.clientY, d.opts.kind), e);
}
function move(e) {
  if (!live) return;
  if (!live.dragging) {
    if (Math.hypot(e.clientX - live.x, e.clientY - live.y) < START_PX) return;
    live.dragging = true; live.opts.onStart?.();
    const g = live.ghost = document.createElement('div'); g.className = 'dragGhost';
    g.append(live.opts.picture ? live.opts.picture() : live.el.cloneNode(true));
    document.body.append(g); document.body.classList.add('dragging');
    for (const s of document.querySelectorAll('[data-drop]')) if (s.dataset.drop.split(' ').includes(live.opts.kind)) s.classList.add('dropCan');
  }
  live.ghost.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
  highlight(spotUnder(e.clientX, e.clientY, live.opts.kind));
}
function up(e) { if (live) end(e, true); }
function cancel(e) { if (live) end(e, false); }

export function draggable(el, opts) {
  el.style.touchAction = 'none';
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0 || live) return;
    live = { el, opts, x: e.clientX, y: e.clientY, dragging: false, over: null, ghost: null };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', cancel);
  });
}
