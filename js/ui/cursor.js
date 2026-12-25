// THE CURSOR (switch smallFixes): big, bright inside, dark around, bright again outside, so it stands out on grass, blossoms, snow and lava alike.
// The very tip of every shape is the exact spot of the click. Five pictures, all drawn here:
//   arrow  the ground and everything else       ui    buttons and all that can be clicked in a window (gold)
//   foe    an enemy under the mouse (a sword)   talk  somebody to talk to
// The browser moves it itself, so it never lags and costs no pictures. Size and colors: LOOK.
//   startCursor({ canvas, over })   over() = 'foe' | 'talk' | null, asked ten times a second while the mouse is over the world
const LOOK = { share: 1 / 27, least: 34, most: 60, ink: '#0a1230', rim: '#ffffff', arrow: ['#ffffff', '#7ff3ff'], ui: ['#fffbe0', '#ffb930'], talk: ['#ffffff', '#8dffb4'], foe: ['#fff4ec', '#ff5a4a'] };
const TIP = 5, BOX = 40;   // the tip of the shape lies at TIP, TIP in a picture of BOX x BOX
const ARROW = 'M5 5L5 28.4L10.9 22.9L15.2 32.8L20.3 30.6L16 20.9L24 20.4Z', BLADE = 'M5 5L13.4 7.6L25.2 19.4L19.4 25.2L7.6 13.4Z', HILT = 'M28.4 17.2L17.2 28.4M23.6 23.6L32.6 32.6', BUBBLE = 'M27 24.5C32.5 24.5 36 26.8 36 30.2C36 33.6 32.5 36 27.6 36L23.4 38.4L24 35.2C21 34.2 19.4 32.5 19.4 30.2C19.4 26.8 22.6 24.5 27 24.5Z';
const drawn = (d, fill, more = '') => `<path d='${d}' fill='none' stroke='${LOOK.rim}' stroke-width='6.4'/><path d='${d}' fill='none' stroke='${LOOK.ink}' stroke-width='3.8'/>${more}<path d='${d}' fill='${fill}'/>`;
function picture(kind, size) {
  const [a, b] = LOOK[kind], grad = `<linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='.15' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient>`;
  let s;
  if (kind === 'foe') s = `<path d='${HILT}' fill='none' stroke='${LOOK.rim}' stroke-width='9'/>` + `<path d='${BLADE}' fill='none' stroke='${LOOK.rim}' stroke-width='6.4'/><path d='${HILT}' fill='none' stroke='${LOOK.ink}' stroke-width='6.6'/><path d='${BLADE}' fill='none' stroke='${LOOK.ink}' stroke-width='3.8'/><path d='${HILT}' fill='none' stroke='#ffc64a' stroke-width='3.2'/><path d='${BLADE}' fill='url(#g)'/><path d='M7.5 7.5L22 22' fill='none' stroke='${LOOK.ink}' stroke-opacity='.35' stroke-width='1.2'/>`;
  else s = drawn(ARROW, 'url(#g)') + (kind === 'talk' ? `<path d='${BUBBLE}' fill='none' stroke='${LOOK.rim}' stroke-width='5'/><path d='${BUBBLE}' fill='#fff' stroke='${LOOK.ink}' stroke-width='2.2'/><path d='M24 30.2h.01M27.8 30.2h.01M31.6 30.2h.01' stroke='${LOOK.ink}' stroke-width='2.6'/>` : '');
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}' viewBox='0 0 ${BOX} ${BOX}' stroke-linejoin='round' stroke-linecap='round'><defs>${grad}</defs>${s}</svg>`, at = Math.round(TIP / BOX * size);
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${at} ${at}`;
}
export function startCursor({ canvas, over }) {
  if (!matchMedia('(any-pointer:fine)').matches) return;
  const root = document.documentElement, css = document.createElement('style'); document.head.append(css); let now = 0;
  function size() {
    const n = Math.round(Math.min(LOOK.most, Math.max(LOOK.least, innerHeight * LOOK.share))); if (n === now) return; now = n;
    root.style.setProperty('--curArrow', picture('arrow', n) + ',default'); root.style.setProperty('--curUi', picture('ui', n) + ',pointer');
    root.style.setProperty('--curFoe', picture('foe', n) + ',crosshair'); root.style.setProperty('--curTalk', picture('talk', n) + ',pointer');
  }
  css.textContent = 'html{cursor:var(--curArrow)}:is(button,a[href],select,summary,label,[role=button],[role=tab],input:not([type=text])):not(:disabled){cursor:var(--curUi)}';
  // the little hands and arrows the style sheets ask for become ours
  const seen = new WeakSet();
  function dress() {
    const walk = rules => { for (const r of rules) { if (r.cssRules?.length) walk(r.cssRules); const c = r.style?.cursor; if (c === 'pointer') r.style.setProperty('cursor', 'var(--curUi)', r.style.getPropertyPriority('cursor')); else if (c === 'default') r.style.setProperty('cursor', 'var(--curArrow)', r.style.getPropertyPriority('cursor')); } };
    for (const s of document.styleSheets) { if (seen.has(s)) continue; try { walk(s.cssRules); seen.add(s); } catch { /* somebody else's sheet */ } }
  }
  size(); dress(); addEventListener('resize', size); for (const s of [1, 4, 10, 25]) setTimeout(dress, s * 1000);
  let on = false, was = '';
  addEventListener('pointerover', e => { on = e.target === canvas; }, true);
  setInterval(() => {
    const kind = on && !document.hidden ? over() : null, want = kind === 'foe' ? 'var(--curFoe)' : kind === 'talk' ? 'var(--curTalk)' : '';
    if (want !== was) { was = want; canvas.style.cursor = want; }
  }, 100);
}
