// STATS PANEL in the Bag (key I): the hero's total stats and what each source adds (class and level, weapon,
// Tidestones, souls, pet), plus a green/red preview of how a weapon in the Bag would change them before you swap.
// Reads the real numbers from the last recalc in js/main.js (st, st.base, st.gb, st.as, st.dr) through info() = main.js statsInfo() (`// STATS:`);
// it never rebuilds the hero's stats its own way. Only the weapon preview recomputes gear, with the same gearStats.
//   const panel = createStatsPanel(info)
//   panel.totals(el)        the compact totals box (#stats) at the top of the Bag page
//   panel.table(el)         the Stats tab: every stat with its sources
//   panel.preview(item)     show what equipping `item` would change (null = clear)
import { DUAL } from '../data/dualWield.js';   // DUAL
import { gearStats } from '../equip.js';
import { stoneStats } from '../stones/stoneRules.js';
import { GLASS } from '../hud/glassTide.js';
import { statCell } from '../hud/glassBag.js';
import { icon } from '../ui/icons.js';   // ICONS: up/down change arrows
import { NEW } from '../data/newLooks.js';   // noStones

const CRIT_MULT = 1.8;   // fallback only: the real crit multiplier is st.critMul (class, js/data/classStats.js)
const SOURCES = [['cls', 'Class', 'Your class and level'], ['weapon', 'Weapon', 'The weapon itself'], ['stones', 'Stones', 'Tidestones set in your weapon'],
  ['souls', 'Souls', 'Souls on your Soul Altar'], ['pet', 'Pet', 'Your active pet']];
const r3 = v => Math.round(v * 1000) / 1000;
const pct = (v, sign) => (sign && v > 0 ? '+' : v < 0 ? '−' : '') + (Math.round(Math.abs(v) * 1000) / 10).toString().replace(/\.0$/, '') + '%';
const num = (v, sign) => (sign && v > 0 ? '+' : v < 0 ? '−' : '') + Math.round(Math.abs(v));
const cdrOf = v => 1 - 1 / (1 + v);   // cooldown speed -> real cooldown reduction (stones: cooldowns tick 1 + cdr times faster)

// Copy of `it` holding the stones the hero would carry over (js/equip.js equipWeapon: they fill empty sockets in order).
function withMovedStones(it, from) {
  const stones = Array.from({ length: it.sockets || 0 }, (_, i) => it.stones?.[i] || null);
  for (const key of (from?.stones || []).filter(Boolean)) { const i = stones.findIndex(s => !s); if (i >= 0) stones[i] = key; }
  return { ...it, stones };
}

// Every stat as { key, label, kind: 'num'|'pct'|'regen', sign, total, parts{source: value}, note }.
// POLISH: one convention: bonuses on top of a base (attack speed, move speed, healing, gold, pet damage) have sign: true and
// show as +X%; plain amounts (crit chance, defense, crit damage, life steal, cooldown reduction) show without a sign.
// The class part is st.base (js/heroStats.js heroBase, set by recalcStats in js/main.js); st.gb is gear + souls, and
// info.gear is gear alone (same gearStats), so souls = st.gb - gear. g = a preview weapon's gear stats (else the equipped one).
function breakdown(info, g = null) {
  const { st, pet, soul } = info, gb = st.gb || {}, cur = info.gear, b = st.base || {}, w = g ? g.weapon : st.eq.weapon;
  g = g ? g.stats : cur;
  const diff = k => (g[k] || 0) - (cur[k] || 0);   // what the preview weapon changes compared with the equipped one
  const fromSouls = k => r3((gb[k] || 0) - (cur[k] || 0));
  const leech = stoneStats(w).leech || 0, dr = st.dr || 0, critMul = st.critMul || CRIT_MULT, petMul = st.petMul || 1;
  const rows = [
    { key: 'dmg', label: 'Damage', kind: 'num', parts: { cls: b.dmg, weapon: g.dmg, souls: fromSouls('dmg') }, total: Math.round(st.dmg * (st.basicMul || 1)) + diff('dmg'), note: st.two ? DUAL.words.trade.replace('{ability}', Math.round((1 - DUAL.ability) * 100)) : '' },   // DUAL
    { key: 'hp', label: 'Health', kind: 'num', parts: { cls: b.maxHp, stones: g.hp, souls: fromSouls('hp') }, total: st.maxHp + diff('hp') },
    { key: 'as', label: 'Attack speed', kind: 'pct', sign: true, parts: { cls: b.as, weapon: g.as }, total: (st.as ?? gb.as ?? 0) + diff('as'), note: 'Faster basic attacks' },
    { key: 'def', label: 'Defense', kind: 'pct', parts: { cls: dr, stones: g.def }, total: 1 - (1 - dr) * (1 - (g.def || 0)),
      note: 'Less damage taken (class armor' + (NEW.noStones ? ')' : ' and Bulwark stones)') },
    { key: 'crit', label: 'Crit chance', kind: 'pct', parts: { cls: b.crit, stones: g.crit, souls: fromSouls('crit'), pet: pet('critChance') },
      total: st.crit + diff('crit') + pet('critChance') },
    { key: 'critDmg', label: 'Crit damage', kind: 'pct', parts: { cls: critMul }, total: critMul, note: 'A crit hit deals this much' },
    { key: 'ms', label: 'Move speed', kind: 'pct', sign: true, parts: { cls: b.ms, stones: g.ms, souls: fromSouls('ms'), pet: pet('moveSpeed') },
      total: st.ms + diff('ms') + pet('moveSpeed'), note: 'Faster than normal walking speed' },
    { key: 'regen', label: 'Health regen', kind: 'regen', parts: { cls: b.regen, souls: fromSouls('regen') }, total: st.regen + diff('regen') },
    { key: 'cdr', label: 'Cooldown reduction', kind: 'pct', extra: true, parts: { stones: cdrOf(g.cdr || 0) }, total: cdrOf(g.cdr || 0), note: 'Abilities come back sooner' },
    { key: 'heal', label: 'Healing', kind: 'pct', sign: true, extra: true, parts: { cls: st.healBonus, stones: g.heal, souls: soul('healing'), pet: pet('healingReceived') },
      total: (st.healBonus || 0) + (g.heal || 0) + soul('healing') + pet('healingReceived'), note: 'More from potions and regen' },
    { key: 'gold', label: 'Gold find', kind: 'pct', sign: true, extra: true, parts: { stones: g.gold, souls: soul('gold'), pet: pet('goldGain') },
      total: (g.gold || 0) + soul('gold') + pet('goldGain') },
    { key: 'leech', label: 'Life steal', kind: 'pct', extra: true, parts: { stones: leech }, total: leech, note: 'Heals a part of the damage you deal' },
    { key: 'pet', label: 'Pet damage', kind: 'pct', sign: true, extra: true, parts: { cls: petMul - 1 }, total: petMul - 1, note: 'How much harder your pets and summons hit' },
  ].filter(r => r.key !== 'pet' || petMul !== 1);   // pet damage only for classes that change it (Summoner)
  for (const r of rows) for (const k in r.parts) if (!r.parts[k] || Math.abs(r.parts[k]) < 1e-6) delete r.parts[k];
  return rows;
}
const show = (r, v = r.total, sign = r.sign) => r.kind === 'num' ? num(v, sign) : r.kind === 'regen' ? (Math.round(v * 10) / 10) + '/s' : pct(v, sign);
const showDelta = (r, d) => r.kind === 'num' ? Math.round(Math.abs(d)) : r.kind === 'regen' ? Math.round(Math.abs(d) * 10) / 10 + '/s' : (Math.round(Math.abs(d) * 1000) / 10) + '%';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function createStatsPanel(info) {
  let box = null, previewing = null;

  function totals(el) {
    box = el; const i = info(); if (!i.hero) { el.innerHTML = ''; return; }
    const now = breakdown(i), next = previewing && previewing !== i.st.eq.weapon ? breakdown(i, { weapon: previewing, stats: gearStats(i.hero, { ...i.st.eq, weapon: previewing }) }) : null;
    let html = '';
    now.forEach((r, n) => {
      if (r.extra && !(Math.abs(r.total) > 1e-6)) return;   // the Stats tab always lists these; the box only when you have them
      const d = next ? next[n].total - r.total : 0, big = Math.abs(d) > (r.kind === 'num' ? .5 : r.kind === 'regen' ? .05 : .0005);
      const delta = big ? `<em class="${d > 0 ? 'up' : 'dn'}">${icon(d > 0 ? 'up' : 'down')}${showDelta(r, d)}</em>` : '';
      html += GLASS ? statCell(r.key, r.label, esc(r.note || ''), show(r), delta) : `<span title="${esc(r.note || '')}">${r.label}</span><b>${show(r)}${delta}</b>`;
    });
    el.innerHTML = html;
    el.classList.toggle('previewing', !!next);
  }

  function table(el) {
    const i = info(); if (!i.hero) { el.innerHTML = ''; return; }
    const rows = breakdown(i), cols = SOURCES.filter(([k]) => (k !== 'stones' || !NEW.noStones) && (k !== 'pet' || rows.some(r => 'pet' in r.parts)));   // Pet column only with a pet bonus
    const head = cols.map(([k, n, t]) => `<th scope="col" title="${t}">${n}</th>`).join('');
    const body = rows.map(r => `<tr${r.total || r.key === 'as' || r.key === 'ms' ? '' : ' class="zero"'}><th scope="row" title="${esc(r.note || '')}">${r.label}</th>${
      cols.map(([k]) => k in r.parts ? `<td>${show(r, r.parts[k], k !== 'cls' || r.sign)}</td>` : '<td class="none">·</td>').join('')
    }<td class="tot">${show(r)}</td></tr>`).join('');
    el.innerHTML = `<p class="statsIntro">Where each stat comes from. Hover a weapon in the Bag tab to preview a swap.</p>
      <table class="statsTable"><thead><tr><th></th>${head}<th scope="col" class="tot">Total</th></tr></thead><tbody>${body}</tbody></table>`;
  }

  return {
    totals, table,
    // the preview weapon, as equipping it would leave it (your stones move into its sockets)
    preview(it) {
      const i = info(), next = it && it.slot === 'weapon' ? withMovedStones(it, i.st.eq.weapon) : null;
      if (!next && !previewing) return;
      previewing = next; if (box) totals(box);
    },
  };
}
