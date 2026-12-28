// SOULS: the Soul Altar / Spirit Medium screen and the Soul Codex (opened from the pause menu: Souls).
// Screens only; the rules are in soulState.js. Swapping, ranking and trading happen in town; the Codex works anywhere.
// hooks: getHero(), inTown(), changed() (re-apply altar stats), save(), toast(text)
import { SOULS, SOUL_ORDER, SOUL_RARITY, soulText } from '../data/souls.js';
import { ENEMIES } from '../data/enemies.js';
import { soulState, owns, rankOf, place, rankUp, rankCost, release, releaseValue, forSale, buy, onAltar } from './soulState.js';
import { sfx } from '../audio.js';
import { icon } from '../ui/icons.js';   // ICONS: soul orb glyphs, essence and boss-token marks

import { NEW } from '../data/newLooks.js';
import { hasFlame } from './soulFlame.js';   // SOUL FLAMES: still pictures of the glass flames, nothing moves or is drawn in 3D here (tools/soul-pictures.mjs)

const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
const SAYINGS = [
  'The veil is thin tonight. Who would you speak with?',
  'Every foe leaves something behind. Most never notice.',
  'Bring me echoes, and I will make them sing louder.',
  'The candles lean toward you. The spirits are curious.',
  'Some souls are never sold. Some are never even spoken of.',
];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function createSoulUi(hooks) {
  const $ = id => document.getElementById(id);
  let tab = 'altar', slot = 'boss', saying = 0;

  function orb(id, { dark = false, big = false, unknown = false } = {}) {
    const d = SOULS[id], c = SOUL_RARITY[d.rarity].color;
    if (NEW.soulFlames && hasFlame(id) && !unknown) return `<span class="soulFlame${dark ? ' dark' : ''}${big ? ' big' : ''}" style="--c:${c}" aria-hidden="true"><img src="assets/art/souls/${id}.webp" alt="" draggable="false"></span>`;
    return `<span class="soulOrb${dark ? ' dark' : ''}${big ? ' big' : ''}" style="--c:${c}" aria-hidden="true"><i>${unknown ? '?' : icon(d.icon)}</i></span>`;
  }
  const nameOf = id => SOULS[id].name;
  const rar = id => SOUL_RARITY[SOULS[id].rarity];

  function render() {
    const h = hooks.getHero(), box = $('soulsBody'); if (!h || !box) return;
    const s = soulState(h), town = hooks.inTown();
    const tabs = [['altar', 'Soul Altar'], ['medium', 'Ranks'], ['trade', 'Trade'], ['codex', 'Soul Codex']];
    box.innerHTML = `
      <header class="medium">
        <div class="ball" aria-hidden="true"><b></b></div>
        <div><h2>${town ? 'The Spirit Medium' : 'Soul Altar'}</h2>
        <p class="say">${town ? '“' + SAYINGS[saying % SAYINGS.length] + '”' : 'The altar travels with you. Visit the Spirit Medium in Applebell Green to swap, rank or trade souls.'}</p></div>
        <div class="purse"><span title="Spirit essence: release souls you don't need">${icon('essence')}${s.essence} essence</span><span title="Boss tokens: one for every boss you defeat">${icon('token')}${s.tokens} boss tokens</span></div>
      </header>
      <nav class="soulTabs" role="tablist">${tabs.map(([id, n]) => `<button type="button" role="tab" data-tab="${id}" aria-selected="${tab === id}" class="cl${tab === id ? ' on' : ''}">${n}</button>`).join('')}</nav>
      <section class="soulPane">${tab === 'altar' ? altar(h, s, town) : tab === 'medium' ? medium(h, s, town) : tab === 'trade' ? trade(h, s, town) : codex(h, s)}</section>`;
    box.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; render(); });
    box.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => { slot = b.dataset.slot === 'boss' ? 'boss' : +b.dataset.slot; render(); });
    box.querySelectorAll('[data-put]').forEach(b => b.onclick = () => act(place(h, slot, b.dataset.put || null), b.dataset.put ? 'soulPlace' : 'ribbon'));
    box.querySelectorAll('[data-rank]').forEach(b => b.onclick = () => act(rankUp(h, b.dataset.rank), 'soulRank', `${nameOf(b.dataset.rank)} rose to rank ${ROMAN[rankOf(h, b.dataset.rank)]}`));
    box.querySelectorAll('[data-free]').forEach(b => b.onclick = () => act(release(h, b.dataset.free), 'soulRelease', `Released · +${releaseValue(b.dataset.free)} essence`));
    box.querySelectorAll('[data-buy]').forEach(b => b.onclick = () => act(buy(h, b.dataset.buy), 'soulFirst', `${nameOf(b.dataset.buy)} joins you`));
  }
  function act(err, sound, ok) {
    if (err) { hooks.toast(err); sfx('uiNo|block'); return; }
    sfx(sound); if (ok) hooks.toast(ok);
    saying++; hooks.changed(); hooks.save(); render();
  }

  // ---------- altar: boss soul in the center, 5 minion souls around it ----------
  function altar(h, s, town) {
    const a = s.altar;
    const cell = (key, id, i) => {
      const lab = key === 'boss' ? 'Boss soul' : 'Minion soul';
      const pos = key === 'boss' ? '' : `style="--a:${-90 + i * 72}deg"`;
      return `<button type="button" class="altarSlot ${key === 'boss' ? 'center' : 'ring'}${slot === (key === 'boss' ? 'boss' : i) ? ' sel' : ''}${id ? '' : ' empty'}" data-slot="${key === 'boss' ? 'boss' : i}" ${pos}
        aria-label="${lab}${id ? ': ' + esc(nameOf(id)) : ' (empty)'}">${id ? orb(id, { big: key === 'boss' }) + `<em>${ROMAN[rankOf(h, id)]}</em>` : '<span class="soulOrb hollow"><i>＋</i></span>'}</button>`;
    };
    const picked = slot === 'boss' ? a.boss : a.minions[slot];
    const fits = SOUL_ORDER.filter(id => owns(h, id) && (SOULS[id].kind === 'boss') === (slot === 'boss'));
    const list = !town ? `<p class="soulNote">Swapping souls needs the Spirit Medium's candles. Return to town to change your altar.</p>`
      : fits.length ? `<div class="soulPick">${fits.map(id => `<button type="button" class="soulRow${id === picked ? ' on' : ''}" data-put="${id}" ${id === picked ? 'disabled' : ''}>
          ${orb(id)}<span><b>${esc(nameOf(id))} · ${ROMAN[rankOf(h, id)]}</b><small>${esc(soulText(id, rankOf(h, id)))}</small></span>${onAltar(h, id) && id !== picked ? '<em>on altar</em>' : ''}</button>`).join('')}
          ${picked ? '<button type="button" class="soulRow clearSlot" data-put="">Leave this slot empty</button>' : ''}</div>`
        : `<p class="soulNote">${slot === 'boss' ? 'No boss souls yet. Great foes sometimes leave theirs behind.' : 'No minion souls yet. Defeat enemies, and keep an eye out for glowing orbs.'}</p>`;
    return `<div class="altarWrap"><div class="altar">${cell('boss', a.boss)}${a.minions.map((id, i) => cell('m', id, i)).join('')}</div>
      <div class="altarSide"><h3>${slot === 'boss' ? 'Center · boss soul' : 'Outer slot ' + (slot + 1) + ' · minion soul'}</h3>
      ${picked ? `<p class="soulNow">${orb(picked)}<span><b>${esc(nameOf(picked))}</b><small>${esc(soulText(picked, rankOf(h, picked)))}</small></span></p>` : ''}
      ${list}</div></div>`;
  }

  // ---------- ranks: duplicates + essence; release for essence ----------
  function medium(h, s, town) {
    if (!town) return '<p class="soulNote big">The Spirit Medium waits in Applebell Green. Bring your souls to her to rank them up or release them.</p>';
    const have = SOUL_ORDER.filter(id => owns(h, id));
    if (!have.length) return '<p class="soulNote big">You carry no souls yet. Come back when the spirits have chosen you.</p>';
    return `<p class="soulNote">Ranking a soul uses its duplicate copies plus spirit essence (you always keep one copy). Release copies you don't need for essence.</p>
      <div class="soulCards">${have.map(id => {
        const r = rankOf(h, id), c = rankCost(h, id), n = s.owned[id], val = releaseValue(id);
        const can = c && n - 1 >= c.copies && s.essence >= c.essence;
        return `<article class="soulCard" style="--c:${rar(id).color}">${orb(id)}<div><b>${esc(nameOf(id))}</b>
          <span class="rk">Rank ${ROMAN[r]} · ${n} held${onAltar(h, id) ? ' · on altar' : ''}</span>
          <small>${esc(soulText(id, r))}</small>
          ${c ? `<small class="next">Next rank: ${esc(soulText(id, r + 1))}</small>` : '<small class="next">Fully awakened</small>'}</div>
          <div class="acts">${c ? `<button type="button" data-rank="${id}" ${can ? '' : 'disabled'} title="${c.copies} extra cop${c.copies === 1 ? 'y' : 'ies'} + ${c.essence} essence">Rank up · ${c.copies} + <span class="icTxt">${icon('essence', { cls: 'inherit' })}${c.essence}</span></button>` : ''}
          ${val ? `<button type="button" class="alt" data-free="${id}" ${n === 1 && onAltar(h, id) ? 'disabled' : ''}>Release · +<span class="icTxt">${icon('essence', { cls: 'inherit' })}${val}</span></button>` : ''}</div></article>`;
      }).join('')}</div>`;
  }

  // ---------- trade: some souls for boss tokens ----------
  function trade(h, s, town) {
    if (!town) return '<p class="soulNote big">Only the Spirit Medium trades in souls. Find her in Applebell Green.</p>';
    const ids = SOUL_ORDER.filter(forSale);
    return `<p class="soulNote">Every boss you defeat gives a boss token. The Medium trades the souls of spirits you have met. Some souls are never for sale.</p>
      <div class="soulCards">${ids.map(id => {
        const d = SOULS[id], met = s.seen.includes(d.enemy);
        if (!met) return `<article class="soulCard unknown">${orb(id, { dark: true, unknown: true })}<div><b>???</b><small>A spirit you have not met yet.</small></div></article>`;
        return `<article class="soulCard" style="--c:${rar(id).color}">${orb(id)}<div><b>${esc(d.name)}</b><span class="rk">${rar(id).name} · ${owns(h, id) ? s.owned[id] + ' held' : 'not owned'}</span>
          <small>${esc(soulText(id, 1))}</small></div>
          <div class="acts"><button type="button" data-buy="${id}" ${s.tokens >= d.price ? '' : 'disabled'}>Trade · <span class="icTxt">${icon('token', { cls: 'inherit' })}${d.price}</span></button></div></article>`;
      }).join('')}</div>`;
  }

  // ---------- codex: every soul; unmet ones are dark silhouettes ----------
  function codex(h, s) {
    const open = SOUL_ORDER.filter(id => !SOULS[id].secret), found = open.filter(id => s.found.includes(id)).length;
    const secrets = SOUL_ORDER.filter(id => SOULS[id].secret && s.found.includes(id)).length;
    return `<p class="soulNote">Souls found: <b>${found}</b> of ${open.length}${secrets ? ` · secret souls: <b>${secrets}</b>` : ' (and perhaps more…)'}</p>
      <div class="codex">${SOUL_ORDER.map(id => {
        const d = SOULS[id], got = s.found.includes(id), met = d.enemy && s.seen.includes(d.enemy);
        if (got) return `<article class="codexCard found" style="--c:${rar(id).color}">${orb(id, { big: true })}<b>${esc(d.name)}</b>
          <span class="rk">${rar(id).name} · ${d.kind === 'boss' ? 'Boss soul' : 'Minion soul'}</span><small>${esc(soulText(id, rankOf(h, id)))}</small></article>`;
        if (met) return `<article class="codexCard">${orb(id, { big: true, dark: true })}<b>${esc(ENEMIES[d.enemy]?.name || '???')}</b>
          <span class="rk">${d.kind === 'boss' ? 'Boss soul' : 'Minion soul'} · not found</span><small>Its soul has not chosen you yet.</small></article>`;
        return `<article class="codexCard">${orb(id, { big: true, dark: true, unknown: true })}<b>???</b><span class="rk">${d.secret ? 'A whisper' : 'Unknown spirit'}</span>
          <small>${d.secret ? 'Rumor says the greatest foes sometimes leave something brighter behind.' : 'Meet this spirit to learn its name.'}</small></article>`;
      }).join('')}</div>`;
  }

  function open(which) { if (which) tab = which; if (hooks.inTown()) saying = Math.floor(Math.random() * SAYINGS.length); render(); }
  return { render, open };
}
