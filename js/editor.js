// CREATOR MODE (the builder): place, move, rotate, recolor and delete kit pieces, draw walls,
// set spawn points, then save, play-test or download the zone. Opened with ?edit (see js/world.js).
// Every change edits the zone data (the same format as js/zones/*.js) and rebuilds only the piece that changed.
import { openStatsEditor } from './statsEditor.js';
import * as THREE from 'three';
import { buildPiece, anchorOf, shiftPiece, newZoneContext } from './kit.js';
import { PALETTE, PARTS, labelOf } from './kitInfo.js';
import { saveZone, listZones, downloadZone, readZoneFile, PRESET_NAMES, LEVEL_SIZES, newLevel } from './zoneStore.js';
import { toonOf } from './core.js';
import { installAnimationPicker } from './animationPicker.js';
import { icon } from './ui/icons.js';   // ICONS: turn / reset / remove / play buttons

const $ = id => document.getElementById(id);
const SNAP = .5, snap = v => Math.round(v / SNAP) * SNAP;
const SKIP = new Set(['type', 'rot', 'scale', 'tint', 'hue', 'huePart', 'colors', 'x', 'z', 'skipRng']);
// Color swatches offered for every part (plus a full color picker for any exact color).
const SWATCHES = ['#141018', '#5a1020', '#e0283a', '#f08a2a', '#f2c94c', '#3fae5a', '#2bb5b0', '#3a6fd8', '#8a3fd0', '#ff77b2', '#f4f0ea', '#7a7486'];   // options not shown as plain fields

export function startEditor({ scene, camera, dom, BASE, ZONE, player, toast }) {
  const zone = ZONE;
  zone.enemySpawns = zone.enemySpawns || [];
  const root = new THREE.Group(); scene.add(root);
  let entries = [];                 // { piece, outer, ctx } or { marker, index, outer }
  let selected = null, mode = 'select', drag = null, wallStart = null, undo = [], dirty = false;
  const cam = { x: zone.playerStart[0], z: zone.playerStart[1] - 4, zoom: 1.8 };
  const keys = new Set();
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
  player.visible = false;
  document.body.classList.add('editing');
  $('editor').classList.add('on');
  $('edStats').onclick = () => openStatsEditor(zone, toast, () => save(true));
  $('edName').value = zone.name || 'My zone';

  // ---------- building ----------
  function toonify(obj, ctx) {
    obj.traverse(o => { if (o.isMesh && o !== ctx.handles.water && !o.userData.ol && o.material && o.material.isMeshStandardMaterial) o.material = toonOf(o.material); });
  }
  function buildEntry(piece) {
    const ctx = newZoneContext(zone, { ...BASE, scene: root });
    const outer = buildPiece(ctx, piece, true);
    if (!outer) return null;
    toonify(outer, ctx);
    const e = { piece, outer, ctx, whole: !anchorOf(piece) };
    outer.userData.entry = e; return e;
  }
  const MARK = { player: ['#58e07a', 'Player start'], boss: ['#ff4a5a', 'Boss'], enemy: ['#ffa040', 'Enemy spawn'] };
  function buildMarker(kind, index) {
    const [col] = MARK[kind]; const [x, z] = kind === 'player' ? zone.playerStart : kind === 'boss' ? zone.bossSpawn : zone.enemySpawns[index];
    const g = new THREE.Group(); g.position.set(x, BASE.heightAt(x, z), z);
    const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .85, toneMapped: false });
    const s = kind === 'boss' ? 1.6 : 1;
    const ring = new THREE.Mesh(new THREE.RingGeometry(.7 * s, .95 * s, 32).rotateX(-Math.PI / 2), mat); ring.position.y = .08; g.add(ring);
    const pin = new THREE.Mesh(new THREE.ConeGeometry(.35 * s, 1.4 * s, 12).rotateX(Math.PI), mat); pin.position.y = 1.9 * s; g.add(pin);
    root.add(g); const e = { marker: kind, index, outer: g }; g.userData.entry = e; return e;
  }
  function removeEntry(e) { root.remove(e.outer); e.outer.traverse(o => { if (o.isInstancedMesh || o.isPoints) o.geometry?.dispose?.(); }); }
  function rebuildAll() {
    for (const e of entries) removeEntry(e);
    entries = [];
    for (const p of zone.pieces) { const e = buildEntry(p); if (e) entries.push(e); }
    entries.push(buildMarker('player')); entries.push(buildMarker('boss'));
    zone.enemySpawns.forEach((_, i) => entries.push(buildMarker('enemy', i)));
    select(null); renderWhole();
  }
  function rebuildEntry(e) {
    const i = entries.indexOf(e); removeEntry(e);
    const n = e.marker ? buildMarker(e.marker, e.index) : buildEntry(e.piece);
    entries[i] = n; if (selected === e) select(n); return n;
  }

  // ---------- undo + saving ----------
  const snapshot = () => JSON.stringify({ pieces: zone.pieces, playerStart: zone.playerStart, bossSpawn: zone.bossSpawn, enemySpawns: zone.enemySpawns });
  function change() { undo.push(snapshot()); if (undo.length > 60) undo.shift(); }
  function changed() { dirty = true; save(true); }
  function doUndo() {
    if (!undo.length) { toast('Nothing to undo'); return; }
    Object.assign(zone, JSON.parse(undo.pop())); rebuildAll(); changed(); toast('Undone');
  }
  function save(quiet) {
    zone.name = $('edName').value.trim() || 'My zone';
    if (saveZone(zone)) { dirty = false; history.replaceState(null, '', '?edit=' + zone.id); if (!quiet) toast('Saved "' + zone.name + '"'); return true; }
    else toast('Could not save (browser storage is full or blocked)');
  }

  // ---------- selection + properties ----------
  const box = new THREE.BoxHelper(undefined, 0xffd84a); box.visible = false; scene.add(box);
  function select(e) {
    selected = e; box.visible = !!e;
    if (e) box.setFromObject(e.outer);
    renderProps();
  }
  function renderProps() {
    const p = $('edProps');
    if (!selected) { p.innerHTML = '<p class="hint">Click a piece to select it.<br>Drag to move it.</p>'; return; }
    const e = selected;
    if (e.marker) {
      p.innerHTML = `<h4>${MARK[e.marker][1]}</h4><p class="hint">Drag to move.</p>` + (e.marker === 'enemy' ? '<button type="button" id="edDel" class="danger">Delete</button>' : '');
      if (e.marker === 'enemy') $('edDel').onclick = deleteSelected; return;
    }
    const pc = e.piece;
    let h = `<h4>${labelOf(pc.type)}</h4>`;
    for (const [k, v] of Object.entries(pc)) {
      if (SKIP.has(k)) continue;
      if (typeof v === 'number') h += `<label>${nice(k)}<input data-k="${k}" type="number" step="0.1" value="${v}"></label>`;
      else if (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) h += `<label>${nice(k)}<input data-k="${k}" type="color" value="${v}"></label>`;
      else if (typeof v === 'boolean') h += `<label>${nice(k)}<input data-k="${k}" type="checkbox" ${v ? 'checked' : ''}></label>`;
      else if (typeof v === 'string') h += `<label>${nice(k)}<input data-k="${k}" type="text" value="${v}"></label>`;
      else if (Array.isArray(v) && v.every(n => typeof n === 'number')) h += `<label>${nice(k)}<input data-k="${k}" data-arr="1" type="text" value="${v.join(', ')}"></label>`;
    }
    if (!e.whole) {
      h += `<label>Turn<span class="row2"><button type="button" id="edRotL">${icon('rotL')} 45°</button><button type="button" id="edRotR">45° ${icon('rotR')}</button></span></label>`;
      h += `<label>Size <b id="edScV">${(pc.scale || 1).toFixed(2)}</b><input id="edSc" type="range" min="0.25" max="3" step="0.05" value="${pc.scale || 1}"></label>`;
    }
    // one color row per part (or one for the whole piece): swatches, a full picker, and reset
    for (const part of PARTS[pc.type] || ['all']) {
      const cur = pc.colors?.[part];
      h += `<div class="edColor" data-part="${part}"><span class="edColorName">${part === 'all' ? 'Color' : nice(part)}</span>
        <div class="edSw">${SWATCHES.map(c => `<button type="button" class="sw${cur === c ? ' on' : ''}" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}
        <input type="color" value="${cur || '#ffffff'}" title="Pick any color"><button type="button" class="reset" title="Back to the original colors" aria-label="Reset colors">${icon('close')}</button></div></div>`;
    }
    if (pc.hue) h += `<button type="button" id="edHueX">Remove old color shift</button>`;
    if (pc.tint) h += `<button type="button" id="edTintX">Remove old tint</button>`;
    h += `<div class="row2"><button type="button" id="edDup">Copy</button><button type="button" id="edDel" class="danger">Delete</button></div>`;
    p.innerHTML = h;
    p.querySelectorAll('input[data-k]').forEach(inp => inp.addEventListener('change', () => {
      const k = inp.dataset.k; change();
      if (inp.type === 'checkbox') pc[k] = inp.checked;
      else if (inp.type === 'number') pc[k] = parseFloat(inp.value) || 0;
      else if (inp.dataset.arr) pc[k] = inp.value.split(',').map(s => parseFloat(s)).filter(n => !isNaN(n));
      else pc[k] = inp.value;
      rebuildEntry(e); changed();
    }));
    if (!e.whole) {
      $('edRotL').onclick = () => rotate(-45); $('edRotR').onclick = () => rotate(45);
      $('edSc').oninput = ev => { $('edScV').textContent = (+ev.target.value).toFixed(2); e.outer.scale.setScalar(+ev.target.value); box.setFromObject(e.outer); };
      $('edSc').onchange = ev => { change(); pc.scale = +ev.target.value; if (pc.scale === 1) delete pc.scale; rebuildEntry(e); changed(); };
    }
    const setColor = (part, hex) => {
      change(); pc.colors = { ...(pc.colors || {}) };
      if (hex) pc.colors[part] = hex; else delete pc.colors[part];
      if (!Object.keys(pc.colors).length) delete pc.colors;
      rebuildEntry(e); changed(); renderProps();
    };
    p.querySelectorAll('.edColor').forEach(row => {
      const part = row.dataset.part;
      row.querySelectorAll('.sw').forEach(b => b.onclick = () => setColor(part, b.dataset.c));
      row.querySelector('input[type=color]').onchange = ev => setColor(part, ev.target.value);
      row.querySelector('.reset').onclick = () => setColor(part, null);
    });
    if ($('edHueX')) $('edHueX').onclick = () => { change(); delete pc.hue; delete pc.huePart; rebuildEntry(e); changed(); renderProps(); };
    if ($('edTintX')) $('edTintX').onclick = () => { change(); delete pc.tint; rebuildEntry(e); changed(); };
    $('edDup').onclick = duplicate; $('edDel').onclick = deleteSelected;
  }
  const nice = k => k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
  function rotate(deg) {
    const e = selected; if (!e || !e.piece || e.whole) return;
    change(); e.piece.rot = (((e.piece.rot || 0) + deg) % 360 + 360) % 360; if (!e.piece.rot) delete e.piece.rot;
    rebuildEntry(e); changed();
  }
  function deleteSelected() {
    const e = selected; if (!e) return;
    if (e.marker && e.marker !== 'enemy') { toast('The player start and boss spot can be moved but not deleted'); return; }
    change();
    if (e.marker) { zone.enemySpawns.splice(e.index, 1); rebuildAll(); }
    else { zone.pieces.splice(zone.pieces.indexOf(e.piece), 1); removeEntry(e); entries.splice(entries.indexOf(e), 1); select(null); renderWhole(); }
    changed();
  }
  function duplicate() {
    const e = selected; if (!e || !e.piece) return;
    change(); const p = JSON.parse(JSON.stringify(e.piece));
    if (anchorOf(p)) shiftPiece(p, 2, 2);
    zone.pieces.push(p); const n = buildEntry(p); if (n) { entries.push(n); select(n); }
    changed();
  }

  // ---------- whole-zone pieces list ----------
  function renderWhole() {
    const list = $('edWhole'); list.innerHTML = '';
    for (const e of entries) {
      if (!e.whole) continue;
      const row = document.createElement('div'); row.className = 'wrow';
      row.innerHTML = `<span>${labelOf(e.piece.type)}</span><button type="button" title="Remove" aria-label="Remove">${icon('close')}</button>`;
      row.querySelector('span').onclick = () => select(e);
      row.querySelector('button').onclick = () => { select(e); deleteSelected(); };
      list.appendChild(row);
    }
  }

  // ---------- palette ----------
  const pal = $('edPal'); pal.innerHTML = '';
  installAnimationPicker(pal, toast);
  for (const g of PALETTE) {
    const sec = document.createElement('details'); sec.open = g.group === 'Walls and towers' || g.group === 'Nature';
    sec.innerHTML = `<summary>${g.group}</summary>`;
    const grid = document.createElement('div'); grid.className = 'pgrid';
    for (const it of g.items) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = it.label;
      b.onclick = () => pickTool(it, b);
      grid.appendChild(b);
    }
    sec.appendChild(grid); pal.appendChild(sec);
  }
  function pickTool(it, btn) {
    cancelTool();
    if (it.draw) { mode = 'wall'; wallStart = null; drag = { tool: it }; btn.classList.add('on'); cursor.visible = true; setHint('Click where the wall starts, then where it ends. Esc to stop.'); return; }
    if (it.whole) { change(); const p = JSON.parse(JSON.stringify(it.whole)); zone.pieces.push(p); const e = buildEntry(p); if (e) { entries.push(e); select(e); } renderWhole(); changed(); toast(it.label + ' added to the whole zone'); return; }
    const [x, z] = lastGround;
    if (it.marker) { change(); zone.enemySpawns.push([snap(x), snap(z)]); const e = buildMarker('enemy', zone.enemySpawns.length - 1); entries.push(e); select(e); changed(); return; }
    // the piece stays picked: click to place, hold and drag to paint a row, Esc or right-click to stop
    mode = 'stamp'; stamp = { it, rot: 0, stroke: null }; btn.classList.add('on'); cursor.visible = true;
    setHint('Click to place ' + it.label + ' · hold and drag to paint a row · Q / E turn · Esc or right-click to stop');
  }
  function placeStamp(x, z) {
    const p = { ...JSON.parse(JSON.stringify(stamp.it.piece)), x: snap(x), z: snap(z) };
    if (stamp.rot) p.rot = stamp.rot;
    zone.pieces.push(p); const e = buildEntry(p); if (!e) return null; entries.push(e);
    if (!stamp.spacing) { const sz = new THREE.Box3().setFromObject(e.outer).getSize(new THREE.Vector3()); stamp.spacing = Math.min(8, Math.max(1, Math.max(sz.x, sz.z) * .9)); }
    return e;
  }
  function cancelTool() {
    pal.querySelectorAll('button.on').forEach(b => b.classList.remove('on'));
    if (preview) { scene.remove(preview); preview = null; }
    if (stamp && stamp.stroke) changed();
    mode = 'select'; drag = null; wallStart = null; stamp = null; cursor.visible = false; setHint();
  }
  const HELP = 'Pick a piece, then click or drag to place it · Click a piece to select · Drag to move · Q / E turn · Delete removes · Ctrl+Z undo · Ctrl+D copy · WASD or right-drag moves the view · Wheel zooms';
  function setHint(t) { $('edHint').textContent = t || HELP; }
  setHint();

  // ---------- mouse ----------
  let lastGround = [cam.x, cam.z + 4], panDrag = null, preview = null, stamp = null;
  const cursor = new THREE.Mesh(new THREE.RingGeometry(.45, .6, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: .9, toneMapped: false, depthTest: false }));
  cursor.renderOrder = 10; cursor.visible = false; scene.add(cursor);
  function groundAt(ev) {
    const r = dom.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera); return ray.ray.intersectPlane(plane, hit) ? [hit.x, hit.z] : null;
  }
  function pickAt(ev) {
    const r = dom.getBoundingClientRect(); ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const targets = entries.filter(e => !e.whole).map(e => e.outer);
    const hits = ray.intersectObjects(targets, true);
    for (const h of hits) { let o = h.object; while (o && !o.userData.entry) o = o.parent; if (o) return o.userData.entry; }
    return null;
  }
  function moveVisual(e, dx, dz) {
    const [ax, az] = e.marker ? (e.marker === 'player' ? zone.playerStart : e.marker === 'boss' ? zone.bossSpawn : zone.enemySpawns[e.index]) : anchorOf(e.piece);
    e.outer.position.x = ax + dx; e.outer.position.z = az + dz; box.setFromObject(e.outer);
  }
  function finishMove(e, dx, dz) {
    if (!dx && !dz) { moveVisual(e, 0, 0); return; }
    if (e.marker) {
      const arr = e.marker === 'player' ? zone.playerStart : e.marker === 'boss' ? zone.bossSpawn : zone.enemySpawns[e.index];
      arr[0] = snap(arr[0] + dx); arr[1] = snap(arr[1] + dz); rebuildEntry(e);
    } else { shiftPiece(e.piece, dx, dz); rebuildEntry(e); }
    changed();
  }
  dom.addEventListener('contextmenu', ev => ev.preventDefault());
  dom.addEventListener('pointerdown', ev => {
    if (ev.button === 2 || ev.button === 1) { panDrag = { x: ev.clientX, y: ev.clientY, cx: cam.x, cz: cam.z, right: ev.button === 2, moved: 0 }; return; }
    if (ev.button !== 0) return;
    const g = groundAt(ev); if (!g) return; lastGround = g;
    if (mode === 'stamp') {
      change(); const e = placeStamp(g[0], g[1]); if (e) select(e);
      stamp.stroke = { last: [snap(g[0]), snap(g[1])] }; return;
    }
    if (mode === 'wall') {
      const pt = [snap(g[0]), snap(g[1])];
      if (!wallStart) { wallStart = pt; setHint('Now click where the wall ends. Esc to stop.'); return; }
      const p = drag.tool.make(wallStart, pt);
      if (p.to - p.from < 1.2) { toast('That wall is too short'); return; }
      change(); zone.pieces.push(p); const e = buildEntry(p); if (e) entries.push(e);
      changed(); wallStart = pt; setHint('Wall placed. Click again to keep drawing from here, or press Esc to stop.'); return;
    }
    const e = pickAt(ev); select(e);
    if (e) { change(); drag = { e, gx: g[0], gz: g[1], moved: false }; }
  });
  addEventListener('pointermove', ev => {
    if (panDrag) { const k = .03 * cam.zoom; panDrag.moved = Math.hypot(ev.clientX - panDrag.x, ev.clientY - panDrag.y); cam.x = panDrag.cx - (ev.clientX - panDrag.x) * k; cam.z = panDrag.cz - (ev.clientY - panDrag.y) * k; return; }
    const g = groundAt(ev); if (!g) return; lastGround = g;
    if (cursor.visible) cursor.position.set(snap(g[0]), BASE.heightAt(g[0], g[1]) + .06, snap(g[1]));
    if (mode === 'stamp' && stamp.stroke) {   // painting: drop another copy every "spacing" along the drag
      let [lx, lz] = stamp.stroke.last; let dx = g[0] - lx, dz = g[1] - lz, d = Math.hypot(dx, dz);
      while (d >= stamp.spacing) { lx += dx / d * stamp.spacing; lz += dz / d * stamp.spacing; const e = placeStamp(lx, lz); if (e) select(e); dx = g[0] - lx; dz = g[1] - lz; d = Math.hypot(dx, dz); }
      stamp.stroke.last = [lx, lz]; return;
    }
    if (mode === 'wall' && wallStart) showWallPreview(wallStart, [snap(g[0]), snap(g[1])]);
    else if (drag && drag.e) { drag.moved = true; moveVisual(drag.e, snap(g[0] - drag.gx), snap(g[1] - drag.gz)); }
  });
  addEventListener('pointerup', ev => {
    if (panDrag) { const pd = panDrag; panDrag = null; if (pd.right && pd.moved < 5 && mode !== 'select') cancelTool(); return; }
    if (mode === 'stamp' && stamp && stamp.stroke) { stamp.stroke = null; changed(); return; }
    if (mode === 'select' && drag && drag.e) {
      const d = drag; drag = null; const g = groundAt(ev) || [d.gx, d.gz];
      if (d.moved) finishMove(d.e, snap(g[0] - d.gx), snap(g[1] - d.gz)); else undo.pop();   // a plain click changes nothing
    }
  });
  function showWallPreview(a, b) {
    const dx = b[0] - a[0], dz = b[1] - a[1]; const alongX = Math.abs(dx) >= Math.abs(dz);
    const len = Math.max(.3, alongX ? Math.abs(dx) : Math.abs(dz));
    if (!preview) { preview = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: .55, toneMapped: false })); scene.add(preview); }
    preview.scale.set(alongX ? len : 1.4, 2.5, alongX ? 1.4 : len);
    preview.position.set(alongX ? a[0] + dx / 2 : a[0], 1.25 + BASE.heightAt(a[0], a[1]), alongX ? a[1] : a[1] + dz / 2);
  }
  dom.addEventListener('wheel', ev => { ev.preventDefault(); cam.zoom = Math.min(5, Math.max(.45, cam.zoom * (1 + ev.deltaY * .0012))); }, { passive: false });

  // ---------- keys ----------
  addEventListener('keydown', ev => {
    if (ev.target.closest && ev.target.closest('input,select,textarea')) return;
    const k = ev.key.toLowerCase();
    if (ev.ctrlKey || ev.metaKey) {
      if (k === 'z') { ev.preventDefault(); doUndo(); } else if (k === 'd') { ev.preventDefault(); duplicate(); } else if (k === 's') { ev.preventDefault(); save(); }
      return;
    }
    if (k === 'escape') { if (mode !== 'select') cancelTool(); else select(null); ev.stopImmediatePropagation(); return; }
    if (k === 'delete' || k === 'backspace') { deleteSelected(); return; }
    if ((k === 'q' || k === 'e') && mode === 'stamp') { stamp.rot = ((stamp.rot + (k === 'q' ? -45 : 45)) % 360 + 360) % 360; toast('New pieces turned ' + stamp.rot + '°'); return; }
    if (k === 'q') { rotate(-45); return; } if (k === 'e') { rotate(45); return; }
    keys.add(k);
  }, true);
  addEventListener('keyup', ev => keys.delete(ev.key.toLowerCase()));

  // ---------- top bar ----------
  $('edUndo').onclick = doUndo;
  $('edSave').onclick = () => save();
  $('edPlay').insertAdjacentHTML('afterbegin', icon('play') + ' ');
  $('edPlay').onclick = () => { save(true); location.href = '?zone=custom:' + zone.id + '&play'; };
  $('edDown').onclick = () => { save(true); downloadZone(zone); };
  $('edLoad').onclick = () => $('edFile').click();
  $('edFile').onchange = async ev => {
    const f = ev.target.files[0]; if (!f) return;
    try { const z = await readZoneFile(f); saveZone(z); location.href = '?edit=' + z.id; } catch (err) { toast('That file is not a Tidefall zone'); }
  };
  $('edExit').onclick = () => { save(true); location.href = location.pathname; };
  $('edName').onchange = () => save(true);
  const from = $('edFrom');
  from.innerHTML = '<option value="">Start from…</option>' +
    Object.entries(PRESET_NAMES).map(([k, n]) => `<option value="p:${k}">New: copy of ${n}</option>`).join('') +
    listZones().filter(z => z.id !== zone.id).map(z => `<option value="z:${z.id}">Open: ${z.name.replace(/</g, '')}</option>`).join('');
  from.onchange = () => {
    const v = from.value; if (!v) return; save(true);
    location.href = v.startsWith('p:') ? '?edit&zone=' + v.slice(2) : '?edit=' + v.slice(2);
  };
  addEventListener('beforeunload', () => { if (dirty) save(true); });

  // ---------- New level window: name, starting point, combat or town, size ----------
  const START_OPTS = [['emptyCoast', 'Empty courtyard'], ['emptyIce', 'Empty ice field'], ['emptyTown', 'Empty town meadow'],
    ['drownedKeep', 'Copy of the Keep'], ['iceCaverns', 'Copy of Ice Caverns'], ['applebellGreen', 'Copy of Applebell']];
  const pickRow = (boxId, opts, get, set) => {
    const box = $(boxId); box.innerHTML = '';
    for (const [id, label, note] of opts) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'cl' + (get() === id ? ' on' : '');
      b.innerHTML = label + (note ? `<small>${note}</small>` : '');
      b.onclick = () => { set(id); for (const x of box.children) x.classList.toggle('on', x === b); noteNL(); };
      box.appendChild(b);
    }
  };
  const nl = { start: 'emptyCoast', kind: 'combat', size: 1 };
  function noteNL() {
    $('nlNote').textContent = (nl.start.startsWith('empty') ? 'Starts with ground, a player start, a boss spot and four enemy spawns.' : 'A full copy you can remix. The original stays as it is.') +
      (nl.size !== 1 ? ' Everything spreads out to fit the new size; pieces keep their own size.' : '');
  }
  function openNewLevel() {
    $('nlName').value = '';
    pickRow('nlStart', START_OPTS, () => nl.start, v => nl.start = v);
    pickRow('nlKind', [['combat', 'Combat', 'Waves and a boss'], ['town', 'Town', 'Safe, no enemies']], () => nl.kind, v => nl.kind = v);
    pickRow('nlSize', LEVEL_SIZES.map(o => [o.id, o.name, o.id === 1 ? 'Like the Keep' : o.id + '×']), () => nl.size, v => nl.size = v);
    noteNL(); $('edNewDlg').classList.add('on'); setTimeout(() => $('nlName').focus(), 50);
  }
  const closeNL = () => $('edNewDlg').classList.remove('on');
  $('edNew').onclick = openNewLevel;
  $('nlCancel').onclick = closeNL;
  $('nlName').addEventListener('keydown', ev => { ev.stopPropagation(); if (ev.key === 'Enter') $('nlGo').click(); if (ev.key === 'Escape') closeNL(); });
  $('nlGo').onclick = () => {
    save(true);
    const z = newLevel({ name: $('nlName').value.trim() || 'My level', ...nl });
    location.href = '?edit=' + z.id;
  };
  if (new URLSearchParams(location.search).has('new')) openNewLevel();

  rebuildAll();
  save(true);

  // ---------- per-frame (called by the game loop) ----------
  return function tick(dt, t) {
    const sp = 18 * dt * cam.zoom;
    if (keys.has('w') || keys.has('arrowup')) cam.z -= sp; if (keys.has('s') || keys.has('arrowdown')) cam.z += sp;
    if (keys.has('a') || keys.has('arrowleft')) cam.x -= sp; if (keys.has('d') || keys.has('arrowright')) cam.x += sp;
    camera.position.set(cam.x, 12.5 * cam.zoom, cam.z + 9.5 * cam.zoom); camera.lookAt(cam.x, 1, cam.z);
    player.position.set(cam.x, 0, cam.z);   // the sun's shadow area follows the player, so keep it under the view
    for (const e of entries) if (e.ctx) for (const [k, f] of Object.entries(e.ctx.handles)) if (typeof f === 'function') f(t);
    if (selected) box.setFromObject(selected.outer);
  };
}
