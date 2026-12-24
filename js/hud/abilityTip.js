// ABILITY TIP: point at a button on the ability bar and a small bubble tells what it does, with this hero's own numbers.
// Words and times: js/data/abilityTips.js. Look: css/abilityTip.css (one family with the bubble of js/hud/statusRow.js). Switch: `abilityTips`.
//   describe(slot, now)                    -> what the bubble says, no drawing (now: see below)
//   createAbilityTips({ now, blocked })    ties the bubble to the bar (js/game/hud.js)
//     now()     { hero, kit, st, quick: what cooldowns are multiplied with, heal: what a potion gives }
//     blocked() true while something else is on the screen (a menu, the loading screen)
// It works only while it is open: a clock, four times a second. Nothing is ever clicked through it: no pointer events.
import { ABILITIES, ABILITY_RANK_RULES as R } from '../data/abilityUpgrades.js';
import { ABILITY_TIPS, TIP_WORDS as W, TIP_TIMES as T } from '../data/abilityTips.js';
import { AWAKENINGS, TREE_RULES } from '../data/skillTree.js';
import { MINIONS } from '../data/minions.js';
import { LINE_RULES } from '../data/classLines.js';
import { nodeState, tree } from '../skillTree.js';
import { minionStats } from '../minions/minionRules.js';
import { slotsFor } from '../skills.js';
import { isOpen, opensAt } from '../abilityUnlocks.js';
import { keyLabel } from '../controls/scheme.js';

const SLOT_OF = { aQ: 'Q', aW: 'W', aE: 'E', aR: 'R', aS: 'S', aP: 'P' };
const short = n => String(+(+n).toFixed(1));
/** The sentence for an ability, its numbers filled in from `a` (the live kit entry or the plain numbers). */
export const tipText = (id, a) => (ABILITY_TIPS[id] || '').replace(/\{([QWERS])\}/g, (_, s) => keyLabel(s)).replace(/\{(\w+)\}/g, (_, f) => short(a?.[f] ?? 0));

function numbers(a, { hero, kit, st }) {
  const rows = [], boost = st.buff > 0 ? (st.buffA || kit.R).selfDamageMultiplier ?? 1 : 1, dmg = m => Math.max(1, Math.round(st.dmg * m * boost));   // War Cry counts while it lasts
  const cap = Math.round(st.maxHp * LINE_RULES.shieldCap), shield = (n, s) => n >= 1 && rows.push([W.shield, W.forSeconds(Math.min(cap, Math.round(n)), short(s))]);
  const m = a.tree || {}, own = (a.damageMultiplier || 0);   // MAGE SPLITS: these picks change how the damage comes (shares of the ability's own damage)
  if (m.fanBolts) rows.push([W.perHit, W.hits(dmg(own * m.fanDamage), m.fanBolts)]);
  else if (m.fuseDamage) rows.push([W.blast, W.about(dmg(own * m.fuseDamage))], [W.splash, W.about(dmg(own * m.fuseOthers))]);
  else if (m.winterSeconds) rows.push([W.first, W.about(dmg(own * m.firstHit))], [W.after, W.hits(dmg(own * m.winterDamagePerTick), Math.round(m.winterSeconds / m.winterTickSeconds))]);
  else if (m.backSeconds) rows.push([W.landing, W.about(dmg(own * m.backArrive))], [W.back, W.about(dmg(own * m.backDamage))]);
  else if (m.chainCount) rows.push([W.landing, W.about(dmg(own))], [W.leap, W.about(dmg(own * m.chainDamage))]);
  else if (a.damageMultiplierPerHit) rows.push([W.damage, W.times(dmg(a.damageMultiplierPerHit), a.hits)]);
  else if (a.damageMultiplierPerTick) rows.push([W.perHit, W.hits(dmg(a.damageMultiplierPerTick), Math.ceil(a.durationSeconds / a.tickSeconds - 1e-6))]);
  else if (a.damageMultiplier && a.effect !== 'commandMinions') rows.push([W.damage, W.about(dmg(a.damageMultiplier))]);
  if (a.splashDamageMultiplier && a.splashRadiusM && !m.fanBolts && !m.fuseDamage) rows.push([W.splash, W.about(dmg(a.splashDamageMultiplier))]);
  if (a.riseDamageMultiplier) rows.push([W.rising, W.about(Math.max(1, Math.round(st.dmg * a.riseDamageMultiplier * (st.petMul || 1))))]);
  // skeletons: what one of them hits for (js/minions/minionRules.js); a rush makes the raised ones hit harder
  const from = a.minion ? a : a.effect === 'commandMinions' ? Object.values(kit).find(x => x.effect === 'raiseMinions') : null;
  if (from) { const s = minionStats(MINIONS[from.minion], { lvl: st.lvl || 1, rank: from.rank, petMul: st.petMul || 1, heroDmg: st.dmg });
    if (a.maxMinions) rows.push([W.helpers, W.most(a.maxMinions)]);
    rows.push([W.helperHit, W.about(Math.max(1, Math.round(s.dmg * (st.petMul || 1) * (a.effect === 'commandMinions' ? a.damageMultiplier : 1))))]); }
  if (a.selfHealDamageMultiplier > 0) rows.push([W.heal, String(Math.round(st.dmg * a.selfHealDamageMultiplier))]);
  if (a.effect === 'boneArmor') shield(st.maxHp * a.shieldMaxHpFraction, a.shieldSeconds);
  else if (a.selfShieldDamageMultiplier > 0) shield(st.dmg * a.selfShieldDamageMultiplier, a.shieldSeconds);
  return rows;
}
function awakening(slot, a, hero) {
  const two = AWAKENINGS[a.id]; if (!two?.length) return null;
  const t = tree(hero), got = two[t.aw[a.id]];
  if (got) return { name: got.name, text: got.text, apex: t.apex[a.id] && got.apex ? got.apex : null };
  if (two.length < 2) return null;
  const names = [two[0].name, two[1].name], at = TREE_RULES.awakenLevel[slot]; if (at == null) return null;
  if ((hero.lvl || 1) < at) return { hint: W.choose(at, ...names) };
  if (nodeState(hero, slotsFor(hero), { kind: 'awaken', id: a.id, j: 0 }).canBuy) return { hint: W.now(...names), now: true };
  return { hint: (hero.classProgress?.ranks?.[a.id] || 0) < 1 ? W.rankFirst(...names) : W.noPoint(...names) };
}
export function describe(slot, now) {
  const { hero, kit, st, quick = 1, heal = 0 } = now;
  if (slot === 'P') return { name: W.potion, text: ABILITY_TIPS.potion, rows: [[W.heal, String(heal)], [W.left, String(st.pots)]] };
  const a = kit?.[slot]; if (!a) return null;
  const name = ABILITIES[a.id]?.name || a.name, key = keyLabel(slot);
  if (!isOpen(hero, slot)) return { name, key: '', text: W.locked(opensAt(hero.cls, slot)), rows: [], asleep: true };
  return { name, key, text: tipText(a.id, a), rows: [...numbers(a, now), [W.cooldown, W.seconds(short(a.cooldownSeconds * quick))]], more: awakening(slot, a, hero) };
}

const row = ([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`;
const html = d => `<h4>${d.name}${d.key ? `<kbd>${d.key}</kbd>` : ''}</h4><p>${d.text}</p>${d.rows.length ? `<dl>${d.rows.map(row).join('')}</dl>` : ''}`
  + (!d.more ? '' : d.more.hint ? `<div class="abAw${d.more.now ? ' now' : ''}"><p>${d.more.hint}</p></div>`
    : `<div class="abAw got"><h5>${d.more.name}</h5><p>${d.more.text}</p>${d.more.apex ? `<h5>${W.apex}${d.more.apex.name}</h5><p>${d.more.apex.text}</p>` : ''}</div>`);

export function createAbilityTips({ now, blocked }) {
  const bar = document.getElementById('abil'), tip = document.createElement('div'); tip.className = 'abTip'; tip.hidden = true; document.body.append(tip);
  document.documentElement.classList.add('abilityTips');
  let at = null, said = '', clock = 0, soon = 0, closed = -1e9, pressed = false, finger = null;
  const buttonAt = e => { const b = e.target.closest?.('.ab'); return b && SLOT_OF[b.id] ? b : null; };
  function close() { clearTimeout(soon); clearInterval(clock); soon = clock = 0; if (at) closed = performance.now(); at = null; said = ''; tip.hidden = true; }
  function draw() {
    if (!at?.isConnected || blocked() || !at.checkVisibility({ checkVisibilityCSS: true })) return close();
    const slot = SLOT_OF[at.id], d = describe(slot, now()); if (!d) return close();
    if (slot === 'P') d.key = at.querySelector('small').textContent;
    const t = html(d); if (t !== said) { said = t; tip.innerHTML = t; tip.classList.toggle('asleep', !!d.asleep); }
    at.removeAttribute('title');   // the browser's own little label would sit on top of this one
    tip.hidden = false;
    const r = at.getBoundingClientRect(), tops = [...bar.querySelectorAll('.ab,.ab small,.abLock b')].map(q => q.getBoundingClientRect()).filter(q => q.height).map(q => q.top), mid = r.left + r.width / 2;
    const w = tip.offsetWidth, x = Math.min(innerWidth - w - 8, Math.max(8, mid - w / 2));
    tip.style.left = x + 'px'; tip.style.top = Math.max(8, Math.min(...tops) - 16 - tip.offsetHeight) + 'px'; tip.style.setProperty('--at', mid - x + 'px');
  }
  function open(b) { clearTimeout(soon); clearInterval(clock); at = b; draw(); if (at) clock = setInterval(draw, T.fresh * 1000); }
  // the mouse
  bar.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = buttonAt(e); if (!b || b === at) return;
    clearTimeout(soon); soon = setTimeout(() => open(b), at || performance.now() - closed < 200 ? 0 : T.over * 1000); });
  bar.addEventListener('pointerout', e => { if (e.pointerType === 'mouse' && buttonAt(e) !== e.relatedTarget?.closest?.('.ab')) close(); });
  // a finger: held = the bubble instead of the ability, a tap = the ability as always
  bar.addEventListener('pointerdown', e => { pressed = false; if (e.pointerType === 'mouse') return; close(); const b = buttonAt(e); if (!b) return; finger = e.pointerId; soon = setTimeout(() => { pressed = true; open(b); }, T.press * 1000); });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, e => { if (e.pointerId !== finger) return; finger = null; clearTimeout(soon); if (at) soon = setTimeout(close, T.stay * 1000); });
  addEventListener('pointerdown', e => { if (at && e.pointerType !== 'mouse' && !bar.contains(e.target)) close(); }, true);
  bar.addEventListener('click', e => { if (pressed) { pressed = false; e.preventDefault(); e.stopPropagation(); } }, true);
  bar.addEventListener('contextmenu', e => { if (e.pointerType !== 'mouse') e.preventDefault(); });
  addEventListener('blur', close); addEventListener('resize', close);
  return { close, tip };
}
