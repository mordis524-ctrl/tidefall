import { attacks, enemyTypes, RULES, readSettings, saveSettings } from './data/creatorStats.js';
import { TIERS } from './data/scaling.js';   // SCALING: the Hard tier's numbers

export function openStatsEditor(zone, toast, saveLevel) {
  const config = readSettings();
  const dialog = document.createElement('dialog');
  dialog.style.cssText = 'width:min(940px,92vw);max-height:85vh;overflow:auto;padding:24px;font:20px Nunito,sans-serif;color:#382c21;background:#fff4d9';
  document.body.append(dialog);
  const form = document.createElement('form');
  dialog.append(form);
  const add = (parent, tag, text) => {
    const el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  };
  const readRows = [];
  function row(name) {
    const box = add(form, 'fieldset', '');
    box.style.cssText = 'display:flex;align-items:end;gap:10px;flex-wrap:wrap;margin-bottom:8px';
    add(box, 'legend', name);
    return box;
  }
  function number(box, label, value, min, step) {
    const field = add(add(box, 'label', label), 'input', '');
    Object.assign(field, { type:'number', value, min, step, required:true });
    field.style.cssText = 'display:block;width:7em;font:inherit';
    return field;
  }
  function button(parent, label, action) {
    const btn = add(parent, 'button', label);
    btn.type = 'button';
    btn.onclick = action;
  }
  function numericRow(group, id, name, fields) {
    const box = row(name), saved = config[group]?.[id];
    const controls = fields.map(([key,label,def,min,step]) =>
      number(box,label,group === 'attacks' ? (saved ?? def) : (saved?.[key] ?? def),min,step));
    button(box,'Reset to default',() => controls.forEach((input,i) => input.value = fields[i][2]));
    readRows.push(() => {
      const values = controls.map(input => input.valueAsNumber);
      const target = config[group] ??= {};
      if (group === 'enemies' && values[2] > values[3]) throw Error(name + ': maximum speed must be at least minimum speed.');
      if (values.every((v,i) => v === fields[i][2])) delete target[id];
      else target[id] = group === 'attacks' ? values[0] : Object.fromEntries(fields.map(([key],i) => [key, values[i]]));
    });
  }
  add(form,'h2','Stats Editor');
  add(form,'h3','Player attacks · all levels');
  add(form,'p','100% deals the hero’s weapon damage. Skill ranks and bonuses still apply.');
  for (const [id,a] of Object.entries(attacks)) {
    numericRow('attacks',id,a.name, [['percent',id === 'spinAttack' ? 'Damage per hit (%)' : 'Damage (%)',Math.round(a.multiplier*100),0,'any']]);
  }
  for (const boss of [false,true]) {
    add(form,'h3',boss ? 'Bosses · all levels' : 'Mobs · all levels');
    for (const [id,e] of Object.entries(enemyTypes).filter(([,e]) => !!e.boss === boss)) {
      numericRow('enemies',id,e.name,[['hp','Base health',e.hp,1,1],['dmg','Base damage',e.dmg,0,'any'],
        ['min','Min speed',e.spd[0],0,'any'],['max','Max speed',e.spd[1],0,'any'],['level','Level',RULES.level,1,1]]);
    }
  }
  add(form,'p','Enemies follow the hero\'s level (never below the zone\'s floor, js/data/scaling.js). A row Level above 1 pins that enemy to it; the zone row below can fix every mob\'s level instead.');
  add(form,'p',`Hard mode gives enemies ${Math.round((TIERS.hard.hp-1)*100)}% more health and ${Math.round((TIERS.hard.dmg-1)*100)}% more damage (and ${Math.round((TIERS.hard.xp-1)*100)}% more XP and gold). Legendary chance on random gear rises from ${RULES.legendaryChance*100}% to ${(RULES.legendaryChance+RULES.hardLegendaryBonus)*100}%.`);
  const zoneRow = row(zone.name), rule = config.zones?.[zone.id] || {};
  const mode = add(add(zoneRow,'label','Mob level '),'select','');
  for (const [key,label] of [['enemy','Follow the hero (default)'],['party','Scales with party'],['fixed','Fixed level']]) add(mode,'option',label).value = key;
  const offset = number(zoneRow,'Party level offset',rule.offset ?? RULES.offset,-999,1);
  const fixed = number(zoneRow,'Fixed level',rule.fixed ?? RULES.level,1,1);
  const hard = add(add(zoneRow,'label','Hard mode '),'input','');
  hard.type = 'checkbox';
  hard.checked = !!rule.hard;
  mode.value = rule.mode || 'enemy';
  mode.onchange = () => { offset.disabled = mode.value !== 'party'; fixed.disabled = mode.value !== 'fixed'; };
  mode.onchange();
  button(zoneRow,'Reset to default',() => {
    mode.value = 'enemy'; offset.value = RULES.offset; fixed.value = RULES.level; hard.checked = false; mode.onchange();
  });
  const status = add(form,'p','');
  status.setAttribute('role','status');
  add(form,'button','Save stats').type = 'submit';
  button(form,'Cancel',() => dialog.close());
  form.onsubmit = event => {
    event.preventDefault();
    try {
      readRows.forEach(read => read());
      (config.zones ??= {})[zone.id] = {mode:mode.value, offset:offset.valueAsNumber, fixed:fixed.valueAsNumber, hard:hard.checked};
      if (!saveLevel()) throw Error('The level could not be saved.');
      saveSettings(config);
      dialog.close();
      toast('Stats saved');
    } catch (error) { status.textContent = 'Could not save. ' + error.message; }
  };
  dialog.onkeydown = event => event.stopPropagation();
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
}
