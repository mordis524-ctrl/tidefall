// "BOSS STORIES" in the pause menu: every story this hero has heard, to read (and later hear) again. The button is only there once there is one,
// and nothing says how many are missing. js/menus.js adds it when the switch `bossStories` is on.
import { BOSS_STORIES as ALL } from '../data/bossStories.js';
import { recorded } from '../quests/recorded.js';
import { toldStories } from './bossStories.js';

const CSS = `#bossStories .panel{width:min(860px,92vw)}#bossStories .bsBody{display:grid;grid-template-columns:minmax(210px,1fr) 2fr;gap:22px;margin:14px 0 18px;text-align:left;min-height:230px}
#bossStories .bsList{display:flex;flex-direction:column;gap:8px}#bossStories .bsList button{margin:0;width:100%;text-align:left}#bossStories .bsList button[aria-pressed=true]{outline:3px solid #ffda81}
#bossStories article{padding:18px 24px;border-radius:18px;background:#070d2299;border:1px solid #c6fff633}#bossStories article h3{margin:0 0 10px;font:600 24px Fraunces,Georgia,serif;color:#ffda81}
#bossStories article p{margin:0 0 .55em;font:500 21px/1.5 Fraunces,Georgia,serif;color:#fff3d4}@media (max-width:700px){#bossStories .bsBody{grid-template-columns:1fr}}`;
export function addStoryScreen({ screens, show, hero }) {
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  const page = document.createElement('div'); page.id = 'bossStories'; page.className = 'screen dim';
  page.innerHTML = '<div class="panel wide"><h2>Boss stories</h2><div class="bsBody"><div class="bsList"></div><article aria-live="polite"></article></div><button type="button" class="bsBack">Back</button></div>';
  document.getElementById('pause').after(page); screens.push('bossStories');
  const list = page.querySelector('.bsList'), text = page.querySelector('article'); let voice = null, turn = 0;
  const quiet = () => { turn++; voice?.stop(); voice = null; };
  function open(id) {
    quiet(); const mine = turn; for (const b of list.children) b.setAttribute('aria-pressed', String(b.dataset.id === id));
    text.replaceChildren(Object.assign(document.createElement('h3'), { textContent: ALL[id].name }), ...ALL[id].parts.map(t => Object.assign(document.createElement('p'), { textContent: t })));
    Promise.resolve(recorded.find('bossStories', id, 0)).then(s => { if (s && mine === turn && page.classList.contains('on')) voice = recorded.play(s, ALL[id].parts.join(' ')); }).catch(() => {});
  }
  function draw() {
    const ids = toldStories(hero()); list.replaceChildren(...ids.map(id => { const b = document.createElement('button'); b.type = 'button'; b.className = 'alt'; b.dataset.id = id; b.textContent = ALL[id].name; b.addEventListener('click', () => open(id)); return b; }));
    if (ids.length) open(ids.at(-1));
  }
  const btn = Object.assign(document.createElement('button'), { id: 'pStories', type: 'button', className: 'alt', textContent: 'Boss stories', hidden: true }); document.getElementById('pSouls').after(btn);
  btn.addEventListener('click', () => { show('bossStories'); draw(); }); page.querySelector('.bsBack').addEventListener('click', () => show('pause'));
  new MutationObserver(() => { if (!page.classList.contains('on')) quiet(); }).observe(page, { attributes: true, attributeFilter: ['class'] });
  return { refresh() { btn.hidden = !toldStories(hero()).length; } };
}
