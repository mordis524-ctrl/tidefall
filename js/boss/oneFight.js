// ONE FIGHT, THEN IT'S OVER: the rules of boss-fight.html, on top of the untouched game. A hero who is ready for him, no way out into
// the rest of the game, and an end card after the chest. Nothing here is loaded by the game itself.
const HERO = { damage: 28, potions: 5 };   // what his weapon gives (about a legendary at level 6); potions also after every fall
while (!globalThis.tfStats) await new Promise(r => setTimeout(r, 100));   // js/game/boot.js: the hero stands there
const game = await import('../game/index.js'), { RETRY } = await import('../data/bossEntrances.js');
const { G, st, travel, bossChest, recalc, updPots } = game;
RETRY.potions = HERO.potions; st.pots = HERO.potions; updPots();
if (st.eq.weapon) st.eq.weapon.stats.dmg = HERO.damage;
recalc(); st.hp = st.maxHp;
travel.addArena = () => {};   // no portal: this is all there is
if (G.hero) G.hero.name = { warrior: 'Warrior', mage: 'Mage', ranger: 'Ranger' }[G.hero.cls] || 'Hero';
document.head.append(Object.assign(document.createElement('style'), { textContent: '#treasure [data-town],#runPips,#wave{display:none!important}' }));   // no way to town either
setTimeout(() => game.toast('Walk through the big door when you are ready'), 1500);

let falls = 0, down = false, began = 0, took = 0, calm = 0, wait = 0, page = null, last = performance.now();
const busy = () => !!document.querySelector('dialog[open]') || document.getElementById('hatch')?.classList.contains('on');
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function theEnd() {
  game.toggleInv(false);   // the treasure window opens the Bag
  G.paused = true; G.running = false; page = document.createElement('section'); page.id = 'fightEnd'; page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', 'The end');
  page.innerHTML = `<style>#fightEnd{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;padding:20px;background:#050d22b8;color:#eafcff;font:700 20px/1.45 Nunito,system-ui,sans-serif;animation:feIn .6s}
@keyframes feIn{from{opacity:0}}#fightEnd>div{width:min(520px,100%);padding:34px;text-align:center;border-radius:26px;background:#0a1f3cf2;border:2px solid #7fe0cf;box-shadow:0 0 0 5px #07122e,0 20px 60px #040a1acc}
#fightEnd h2{margin:0;font:700 46px/1.05 Fraunces,Georgia,serif;color:#ffd98a}#fightEnd p{margin:14px 0 22px}#fightEnd button{display:block;width:100%;margin-top:12px;padding:14px;border-radius:16px;border:2px solid #ffd98a;background:#173a63;color:#fff;font:700 21px Fraunces,Georgia,serif;cursor:pointer}
#fightEnd button:hover,#fightEnd button:focus-visible{background:#24588f;outline:none;box-shadow:0 0 0 4px #ffd98a66}</style>
<div><h2>You beat him!</h2><p>The winning fight took ${clock(took)}.<br>${falls ? 'You fell ' + falls + (falls === 1 ? ' time' : ' times') + ' first.' : 'You never fell once.'}</p><p>That’s the end of this demo. Thanks for playing!</p>
<button data-go="again">Fight him again</button><button data-go="pick">Pick another hero</button></div>`;
  for (const ev of ['pointerdown', 'mousedown']) page.addEventListener(ev, e => e.stopPropagation());
  page.addEventListener('click', e => { e.stopPropagation(); const go = e.target.dataset?.go; if (go === 'again') location.reload(); if (go === 'pick') location.href = location.pathname; });
  document.body.append(page); page.querySelector('button').focus({ preventScroll: true });
}
setInterval(() => {
  const now = performance.now(), dt = Math.min(1, (now - last) / 1000); last = now; if (page) return;
  if (st.dead && !down) falls++; down = st.dead;
  if (G.boss && !G.boss.entering && !G.boss.dying) began ||= now; else if (!G.boss && !G.bossBeaten) began = 0;
  if (G.boss?.dying && began && !took) took = (now - began) / 1000;
  if (!G.bossBeaten) return;
  took ||= began ? (now - began) / 1000 : 0; wait += dt;
  const opened = G.hero?.treasure?.seen && !bossChest.waiting; calm = opened && !busy() ? calm + dt : 0;
  if (calm > .8 || wait > 60 && !busy()) theEnd();   // the chest was opened and put away, or nobody wants it
}, 200);
