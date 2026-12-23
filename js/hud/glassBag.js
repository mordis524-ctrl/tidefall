// GLASS TIDE: what the Bag draws differently: who the hero is, his gold, his numbers with a drawn sign each.
// The Bag itself (dragging, cards, tabs) is js/stones/bagUi.js; places and looks are css/glassTide-bag.css.
import { formOf } from '../data/classLines.js';
import { icon } from '../ui/icons.js';
import { el, put } from './glassTide.js';

export const TAB_ICONS = { bag: 'chest', skills: 'bolt', souls: 'essence', pets: 'egg', minions: 'skull', looks: 'sparkle' };
// stat key (js/stats/statsPanel.js) -> sign and a short name
export const STAT_SIGNS = { dmg: ['sword', 'Damage'], hp: ['heart', 'Health'], as: ['daggers', 'Attack speed'], def: ['shield', 'Defense'], crit: ['claws', 'Crit chance'], critDmg: ['bolt', 'Crit damage'],
  ms: ['wing', 'Move speed'], regen: ['drop', 'Regen'], cdr: ['echo', 'Cooldowns'], heal: ['flower', 'Healing'], gold: ['coin', 'Gold find'], leech: ['fangHeart', 'Life steal'], pet: ['egg', 'Pet damage'] };
export const statCell = (key, label, note, value, delta) => { const [sign, name] = STAT_SIGNS[key] || ['star', label]; return `<div class="gtStat" title="${note || label}">${icon(sign)}<b>${value}${delta}</b><span>${name}</span></div>`; };

let who = null, gold = null;
export function drawWho(hero, st) {
  if (!who) {
    who = el('div', 'gtWho', '<b></b><span></span>'); gold = el('div', 'gtPurse', icon('coin') + '<b></b>');
    document.querySelector('#inv .sheet').append(who, gold);
  }
  if (!hero) return;
  put(who.children[0], hero.name || ''); put(who.children[1], `Level ${st.lvl} ${formOf(hero).title || formOf(hero).name || ''}`); put(gold.lastChild, st.gold.toLocaleString('en-US'));
}
// Where a weapon's hover card stands: beside the group it belongs to, over the hero, so it never hides what you compare.
export function cardSpot(target, w, gap) {
  const box = ids => ids.map(id => document.getElementById(id)?.getBoundingClientRect()).filter(r => r?.width);
  const left = target?.closest?.('#weaponCard'), own = box(left ? ['weaponCard'] : ['bag', 'pouch', 'packTabs']); if (!own.length) return null;
  return left ? Math.max(...own.map(r => r.right)) + gap : Math.max(8, Math.min(...own.map(r => r.left)) - gap - w);
}
// Cut-out pictures of pets and raised minions (tools/glass-tide/creature-pictures.mjs draws them from the models).
export const creature = id => `assets/art/glassTide/creatures/${id}.webp`;
// The Minions tab: one pad for each skeleton he can have, an outline where one is missing, then the Army of the Dead.
export function minionPads(up, max) {
  const own = up.filter(m => m.group === 'q'), rest = up.filter(m => m.group !== 'q'), id = m => m.group === 'q' ? 'skeletonWarrior' : 'armySkeleton';
  const pad = m => `<li${m ? '' : ' class="none"'}><img src="${creature(m ? id(m) : 'skeletonWarrior')}" alt="">` + (m
    ? `<b>${m.def.name}</b><span class="mnBar"><span style="width:${Math.round(100 * m.hp / m.max)}%"></span></span><small>${Math.ceil(m.hp)} / ${Math.round(m.max)}${m.life != null ? `, ${Math.ceil(m.life)} s left` : ''}</small>`
    : '<b>Not raised</b>') + '</li>';
  return `<ul class="gtMinions">${[...own, ...Array(Math.max(0, max - own.length)).fill(null), ...rest].map(pad).join('')}</ul>`;
}
