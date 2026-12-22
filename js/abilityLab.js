// ABILITY LAB PANEL (?lab): pick an ability, cast it at the training dummies, and tune its numbers and its looks
// per level, live. Edits change the in-memory data right away; "Save" keeps them (js/data/abilityOverrides.js).
// Level 1 = the ability as learned; levels 2-4 = after rank 1-3. A number set on a level carries on to higher levels
// unless a higher level sets it again (same rule as the rank patches in abilityUpgrades.js).
import * as THREE from 'three';
import { keyLabel } from './controls/scheme.js';   // WASD: the key names of the chosen mode
import { ABILITIES } from './data/abilityUpgrades.js';
import { ANIMATIONS } from './data/animations.js';
import { CLASSES } from './data/classes.js';
import { DEFAULTS, readLab, saveLab } from './data/abilityOverrides.js';
import { formOf } from './data/classLines.js';   // MINIONS: branch forms bring their own kit (Necromancer)
import { NECRO_EFFECTS } from './minions/necroKit.js';   // MINIONS:

const BUILT = ['arcDamage', 'movingPulseDamage', 'leapImpact', 'rallyImpact', 'dodge',
  'arcMultiHit', 'projectileSplash', 'lineProjectile', 'radialDamageSlow', 'blinkImpact', 'groundPulseDamage', ...NECRO_EFFECTS];   // MINIONS
const KEYS = ['Q', 'W', 'E', 'R'];
// Plain names for common numbers; anything else is spelled out from its code name.
const NAMES = {
  cooldownSeconds: 'Cooldown (s)', damageMultiplier: 'Damage (x hero damage)', damageMultiplierPerTick: 'Damage per hit (x)',
  rangeM: 'Range (m)', radiusM: 'Area radius (m)', splashRadiusM: 'Splash radius (m)', splashDamageMultiplier: 'Splash damage (x)',
  speedMps: 'Speed (m/s)', hitRadiusM: 'Hit size (m)', widthM: 'Width (m)', maxTargets: 'Max targets', knockback: 'Knockback',
  stunSeconds: 'Stun (s)', slowFraction: 'Slow (0.3 = 30%)', slowSeconds: 'Slow time (s)', durationSeconds: 'Duration (s)',
  tickSeconds: 'Time between hits (s)', castRangeM: 'Cast range (m)', burnDamageMultiplierPerTick: 'Burn damage per tick (x)',
  burnSeconds: 'Burn time (s)', burnTickSeconds: 'Time between burn ticks (s)', arcDegrees: 'Swing width (degrees)',
  size: 'Size', glow: 'Glow', count: 'Count', thickness: 'Thickness', length: 'Length', duration: 'Duration (s)',
  radius: 'Radius', height: 'Height', flashSize: 'Flash size', lift: 'Lift', spin: 'Spin', delay: 'Delay (s)',
};
const nice = k => NAMES[k] ?? k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
const isColor = v => Array.isArray(v) && v.length === 3 && v.every(n => typeof n === 'number');
const clone = o => JSON.parse(JSON.stringify(o));
const LOOK_NAMES = { travel: 'Flying part', impact: 'On each hit', cast: 'At the caster', ring: 'Ring', arrive: 'On arrival', area: 'Area marker', tick: 'Each strike' };

// Effective numbers of an ability at a level (1-4): base, then rank patches in order.
function numbersAt(a, level) {
  const out = { ...a.base };
  for (const p of (a.ranks || []).slice(0, level - 1)) Object.assign(out, p.set);
  return out;
}
function settingsAt(anim, level) {
  const out = { ...anim.settings };
  for (let l = 2; l <= level; l++) Object.assign(out, anim.levels?.[l]);
  return out;
}
function colorToHex(v) { const m = Math.max(v[0], v[1], v[2], 1e-6); return '#' + new THREE.Color().setRGB(v[0] / m, v[1] / m, v[2] / m).getHexString(); }
function hexToColor(hex, old) { const m = Math.max(old[0], old[1], old[2], 1e-6), c = new THREE.Color(hex); return [c.r * m, c.g * m, c.b * m].map(n => +n.toFixed(3)); }
function rangeFor(def) { const a = Math.abs(def); return { min: 0, max: a ? Math.max(1, +(a * 3).toPrecision(2)) : 5, step: a >= 10 ? 1 : a >= 1 ? .05 : .01 }; }

export function openAbilityLab({ hero, kit, refresh, cast, dummies, toast }) {
  const link = document.createElement('link'); link.rel = 'stylesheet';
  link.href = new URL('../css/abilityLab.css', import.meta.url).href; document.head.append(link);
  const box = document.createElement('aside'); box.id = 'abilityLab'; document.body.append(box);
  for (const ev of ['keydown', 'pointerdown', 'pointermove', 'wheel', 'contextmenu']) box.addEventListener(ev, e => {
    if (ev !== 'keydown' || ['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) e.stopPropagation();
  });
  const changed = { abilities: new Set(), animations: new Set(), loadout: false };
  const cls = () => hero().cls || 'warrior';
  // MINIONS: the hero's real keys (class loadout + its form's kit). Loadout edits still go to the class loadout.
  const keyOf = () => ({ ...CLASSES[cls()].loadout, ...(formOf(hero()).kit || {}) });
  let current = keyOf().Q, level = 1;

  function setRankFor(id) {
    const p = hero().classProgress; p.ranks ??= {};
    for (const k of Object.keys(p.ranks)) p.ranks[k] = 0;   // only the ability being tuned is ranked, so points never run short
    p.ranks[id] = level - 1; refresh();
  }
  function touchAbility(id) { changed.abilities.add(id); refresh(); }
  function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function numberRow(label, value, def, onSet) {
    const row = el('label', 'labRow'); row.append(el('span', '', label));
    const r = rangeFor(def ?? value), slider = el('input'), box = el('input');
    Object.assign(slider, { type: 'range', min: r.min, max: Math.max(r.max, value), step: r.step, value });
    Object.assign(box, { type: 'number', step: r.step, value });
    slider.oninput = () => { box.value = slider.value; onSet(+slider.value); };
    box.onchange = () => { if (Number.isFinite(box.valueAsNumber)) { slider.value = box.value; onSet(box.valueAsNumber); } };
    row.append(slider, box); return row;
  }

  function draw() {
    const a = ABILITIES[current]; box.innerHTML = '';
    const head = el('header'); head.append(el('h2', '', 'Ability Lab'));
    const close = el('button', 'labSmall', 'Hide'); close.onclick = () => box.classList.toggle('hidden'); head.append(close);
    box.append(head);

    // class + keys
    const top = el('div', 'labBar');
    const clsSel = el('select');
    const form = formOf(hero()), formId = form.id !== cls() ? form.id : null;   // MINIONS: e.g. Necromancer (?cls=necromancer)
    for (const [id, c] of Object.entries(CLASSES)) clsSel.add(new Option(c.name, id, false, !formId && id === cls()));
    for (const id of ['necromancer']) clsSel.add(new Option('Necromancer (Summoner branch)', id, false, formId === id));
    clsSel.onchange = () => { const u = new URL(location.href); u.searchParams.set('cls', clsSel.value); location.href = u.href; };
    top.append(el('span', '', 'Class'), clsSel); box.append(top);
    const keys = el('div', 'labKeys');
    for (const k of KEYS) {
      const id = keyOf()[k], b = el('button', id === current ? 'on' : '', keyLabel(k) + ' · ' + ABILITIES[id].name);
      b.onclick = () => { current = id; level = 1; setRankFor(id); draw(); }; keys.append(b);
    }
    box.append(keys);
    const other = el('select'); other.add(new Option('Any ability…', ''));
    for (const [id, x] of Object.entries(ABILITIES)) if (x.effect !== 'dodge') other.add(new Option(`${x.name} (${x.owner})${BUILT.includes(x.effect) ? '' : ' · not built yet'}`, id));
    other.onchange = () => { if (other.value) { current = other.value; level = 1; setRankFor(current); draw(); } };
    box.append(other);

    // the chosen ability
    const card = el('section', 'labCard');
    const nameIn = el('input'); nameIn.value = a.name; nameIn.onchange = () => { a.name = nameIn.value.trim() || a.name; touchAbility(current); draw(); };
    card.append(nameIn, el('small', '', `${a.effect}${BUILT.includes(a.effect) ? '' : ' · not built yet (numbers save, but it cannot be cast)'}`));
    const onKey = KEYS.find(k => keyOf()[k] === current);
    const row = el('div', 'labBar');
    if (onKey) {
      const go = el('button', 'labGo', `Cast at dummy (${keyLabel(onKey)})`); go.onclick = () => cast(onKey); row.append(go);
    } else {
      const put = el('select'); put.add(new Option('Put on key…', ''));
      for (const k of KEYS) put.add(new Option(keyLabel(k) + ' (replaces ' + ABILITIES[CLASSES[cls()].loadout[k]].name + ')', k));
      put.onchange = () => { if (!put.value) return; CLASSES[cls()].loadout[put.value] = current; changed.loadout = true; setRankFor(current); draw(); };
      row.append(put);
    }
    for (const n of [1, 3]) { const b = el('button', 'labSmall', n + ' dummy' + (n > 1 ? 's' : '')); b.onclick = () => dummies(n); row.append(b); }
    card.append(row);

    const tabs = el('div', 'labTabs');
    for (let l = 1; l <= 1 + (a.ranks?.length || 0); l++) {
      const t = el('button', l === level ? 'on' : '', 'Level ' + l); t.onclick = () => { level = l; setRankFor(current); draw(); }; tabs.append(t);
    }
    card.append(tabs);

    // numbers
    card.append(el('h3', '', 'Numbers'));
    const now = numbersAt(a, level), base = DEFAULTS.abilities[current]?.base || a.base;
    for (const [k, v] of Object.entries(now)) if (typeof v === 'number') card.append(numberRow(nice(k), v, base[k], val => {
      if (level === 1) a.base[k] = val; else { a.ranks ??= []; while (a.ranks.length < level - 1) a.ranks.push({ set: {} }); a.ranks[level - 2].set[k] = val; }
      touchAbility(current);
    }));

    // looks
    card.append(el('h3', '', 'Looks'));
    for (const [slot, animId] of Object.entries(a.look || {})) {
      if (['sound', 'impactSound', 'tickSound'].includes(slot)) continue;
      const lr = el('label', 'labRow'); lr.append(el('span', '', LOOK_NAMES[slot] || nice(slot)));
      const pick = el('select'); pick.add(new Option('None', ''));
      for (const x of ANIMATIONS) pick.add(new Option(x.name, x.id, false, x.id === animId));
      pick.onchange = () => { a.look[slot] = pick.value || null; touchAbility(current); draw(); };
      lr.append(pick); card.append(lr);
      const anim = ANIMATIONS.find(x => x.id === animId); if (!anim) continue;
      const users = Object.values(ABILITIES).filter(x => Object.values(x.look || {}).includes(animId)).map(x => x.name);
      const own = el('button', 'labSmall', 'Make its own copy');
      own.title = 'Edits to this look change every ability that uses it. A copy belongs to this ability only.';
      own.onclick = () => {
        let id = animId + '_' + current, n = 2; while (ANIMATIONS.some(x => x.id === id)) id = animId + '_' + current + n++;
        ANIMATIONS.push({ ...clone(anim), id, name: anim.name + ' (' + a.name + ')' });
        a.look[slot] = id; changed.animations.add(id); touchAbility(current); draw();
      };
      const note = el('small', 'labNote', users.length > 1 ? 'Shared by: ' + users.join(', ') + '. ' : '');
      note.append(own); card.append(note);
      const s = settingsAt(anim, level), defS = DEFAULTS.animations[anim.id]?.settings || anim.settings;
      const setLook = (k, val) => {
        if (level === 1) anim.settings[k] = val; else { anim.levels ??= {}; (anim.levels[level] ??= {})[k] = val; }
        changed.animations.add(anim.id);
      };
      for (const [k, v] of Object.entries(s)) {
        if (isColor(v)) {
          const cr = el('label', 'labRow'); cr.append(el('span', '', nice(k) + ' color'));
          const c = el('input'); c.type = 'color'; c.value = colorToHex(v); c.oninput = () => setLook(k, hexToColor(c.value, v));
          cr.append(c); card.append(cr);
        } else if (typeof v === 'number') card.append(numberRow(nice(k), v, defS[k], val => setLook(k, val)));
      }
    }

    // save / copy / reset
    const foot = el('div', 'labBar labFoot');
    const save = el('button', 'labGo', 'Save'); save.onclick = () => {
      const lab = readLab(); lab.abilities ??= {}; lab.animations ??= {}; lab.loadouts ??= {};
      for (const id of changed.abilities) lab.abilities[id] = clone(ABILITIES[id]);
      for (const id of changed.animations) { const x = ANIMATIONS.find(y => y.id === id); if (x) lab.animations[id] = clone(x); }
      if (changed.loadout) lab.loadouts[cls()] = { ...CLASSES[cls()].loadout };
      try { saveLab(lab); toast('Ability Lab saved'); } catch { toast('Could not save (browser storage is full or blocked)'); }
    };
    const copy = el('button', '', 'Copy as new ability'); copy.onclick = () => {
      const name = prompt('Name for the new ability', 'Poison Bolt'); if (!name) return;
      let id = name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'ability', n = 2; while (ABILITIES[id]) id = id.replace(/\d*$/, '') + n++;
      const copyA = { ...clone(a), name, owner: cls(), look: { ...a.look } };
      for (const [slot, animId] of Object.entries(copyA.look)) {   // the copy gets its own looks, so recoloring it leaves the original alone
        const anim = ANIMATIONS.find(x => x.id === animId); if (!anim || ['sound', 'impactSound', 'tickSound'].includes(slot)) continue;
        const nid = animId + '_' + id; ANIMATIONS.push({ ...clone(anim), id: nid, name: anim.name + ' (' + name + ')' }); copyA.look[slot] = nid; changed.animations.add(nid);
      }
      ABILITIES[id] = copyA; changed.abilities.add(id); current = id; level = 1; draw();
      toast(name + ' made. Put it on a key to cast it, then Save.');
    };
    const reset = el('button', '', 'Reset this ability'); reset.onclick = () => {
      if (!confirm('Reset ' + a.name + ' and its own looks to the default and reload?')) return;
      const lab = readLab(); delete lab.abilities?.[current];
      for (const id of Object.values(a.look || {})) if (id && id.includes('_' + current)) delete lab.animations?.[id];
      for (const [c, lo] of Object.entries(lab.loadouts || {})) for (const k of KEYS) if (lo[k] === current && DEFAULTS.abilities[current] === undefined) lo[k] = DEFAULTS.loadouts[c][k];
      saveLab(lab); location.reload();
    };
    const resetAll = el('button', 'labSmall', 'Reset everything'); resetAll.onclick = () => {
      if (!confirm('Remove every Ability Lab change and reload?')) return; saveLab({}); location.reload();
    };
    foot.append(save, copy, reset, resetAll); card.append(foot);
    card.append(el('small', 'labNote', 'Changes play right away. Save keeps them for the real game in this browser. ' + KEYS.map(keyLabel).join(' ') + ' also cast.'));
    box.append(card);
  }
  setRankFor(current); draw();
}
