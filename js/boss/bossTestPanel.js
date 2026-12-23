// BOSS TEST MODE panel (?bossTest=iceTroll): jump to a phase, fire one attack, turn the boss brain off, god mode.
// Hooks come from main.js: test (the boss's test helpers), god(on), respawn(), name.
export function openBossTestPanel({ name, kit, test, god, respawn, scene }) {
  const box = document.createElement('div');
  box.id = 'bossTest';
  box.style.cssText = 'position:fixed;left:12px;top:96px;z-index:40;width:212px;padding:10px 12px;border-radius:12px;' +
    'background:rgba(16,22,44,.86);border:2px solid #8fd2ff;color:#e8f6ff;font:600 13px system-ui,sans-serif;box-shadow:0 6px 20px #0008';
  const row = (label, items) => `<div style="margin:6px 0 2px;opacity:.75;font-size:11px;letter-spacing:.06em;text-transform:uppercase">${label}</div>
    <div style="display:flex;flex-wrap:wrap;gap:4px">${items}</div>`;
  const btn = (id, text, title = '') => `<button data-b="${id}" title="${title}" style="flex:1 0 auto;min-width:36px;padding:5px 7px;border-radius:7px;border:1px solid #5aa7d8;background:#1e3358;color:#fff;font:600 12px system-ui;cursor:pointer">${text}</button>`;
  const moves = ['Q', 'W', 'E', 'R'].map(k => btn('fire:' + k, k, kit[k].name)).join('') + (kit.extraMoves || []).map(m => btn('fire:' + m.key, m.name)).join('');
  box.innerHTML = `<div style="font:700 15px Cinzel,serif;color:#bfe6ff">Boss test · ${name}</div>
    ${row('Phase', btn('phase:1', '1') + btn('phase:2', '2 (66%)') + btn('phase:3', '3 (33%)'))}
    ${row('Fire one attack', moves)}
    <div id="btNames" style="font-size:11px;opacity:.7;margin-top:3px">${['Q', 'W', 'E', 'R'].map(k => k + ' ' + kit[k].name).join(' · ')}</div>
    ${row('Settings', btn('ai', 'Boss AI: on') + btn('god', 'God mode: off'))}
    ${scene ? row('Scenes', btn('scene:first', 'Entrance') + btn('scene:later', 'Short') + btn('scene:door', 'Door') + btn('scene:die', 'Death')) : ''}
    ${row('Reset', btn('heal', 'Heal boss') + btn('respawn', 'Respawn boss'))}
    <div style="font-size:11px;opacity:.65;margin-top:6px">God mode keeps your health full; hits still show.</div>`;
  document.body.appendChild(box);
  let godOn = false;
  box.addEventListener('pointerdown', ev => ev.stopPropagation());
  box.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return; ev.stopPropagation(); b.blur();
    const [what, arg] = b.dataset.b.split(':');
    if (what === 'phase') test().setPhase(+arg);
    else if (what === 'fire') test().fire(arg);
    else if (what === 'ai') { const t = test(); t.setAi(!t.ai); b.textContent = 'Boss AI: ' + (t.ai ? 'on' : 'off'); }
    else if (what === 'god') { godOn = !godOn; god(godOn); b.textContent = 'God mode: ' + (godOn ? 'on' : 'off'); }
    else if (what === 'heal') test().heal();
    else if (what === 'respawn') respawn();
    else if (what === 'scene') scene(arg);
  });
  return box;
}
