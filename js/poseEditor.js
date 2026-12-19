// POSE EDITOR (?pose): fixed bone corrections for the hero and the pets, laid on top of every animation.
// Pick who to edit, pick a bone, then nod / turn / tilt it with the sliders. The pet or hero keeps animating,
// so you see the correction while it idles or walks. Save keeps the edits in this browser (they apply in the
// game right away); "Copy for Claude" gives the text to paste to Claude so they become the default for everyone.
// Numbers live in js/data/poses.js (POSES), which js/heroModel.js and js/pets/meshyPets.js read every frame.
import * as THREE from 'three';
import { MESHY_PETS } from './data/meshyPets.js';
import { PETS } from './data/pets.js';
import { POSES, poseEdits, savePoses, resetPoses } from './data/poses.js';
import { createMeshyPet } from './pets/meshyPets.js';

// Bone groups by name, so long skeletons are easy to scan (Mixamo names for the hero, Meshy "Bone_..." for pets).
const GROUPS = [
  ['Head and neck', /head|neck|jaw|ear|eye/i], ['Tail', /tail/i], ['Spine and hips', /spine|hip|pelvis|chest|root/i],
  ['Arms and wings', /shoulder|arm|wing|clav/i], ['Hands', /hand|thumb|index|middle|ring|pinky/i], ['Legs and feet', /leg|foot|toe|knee|thigh/i],
];
const groupOf = n => GROUPS.find(([, re]) => re.test(n))?.[0] || 'Other bones';
const tidy = n => n.replace(/^mixamorig/, '').replace(/_/g, ' ');

export function startPoseEditor({ scene, camera, dom, player, heroModel, toast }) {
  const link = document.createElement('link'); link.rel = 'stylesheet';
  link.href = new URL('../css/gripEditor.css', import.meta.url).href; document.head.append(link);
  document.body.classList.add('gripMode');

  const S = { who: 'hero', bone: '', walking: false };
  let pet = null, ticket = 0;
  const table = () => S.who === 'hero' ? POSES.hero : (POSES.pets[S.who] ??= {});
  const model = () => S.who === 'hero' ? heroModel.body : pet?.root;
  const boneList = () => { const out = []; model()?.traverse(o => { if (o.isBone) out.push(o.name); }); return out; };

  // ---- camera: circles the picked bone (or the whole model) ----
  const cam = { yaw: player.rotation.y + .5, pitch: .25, dist: 2.4, focus: new THREE.Vector3() };
  let drag = null;
  dom.addEventListener('pointerdown', e => { if (e.button === 0) drag = { x: e.clientX, y: e.clientY }; });
  addEventListener('pointermove', e => {
    if (!drag) return;
    cam.yaw -= (e.clientX - drag.x) * .008; cam.pitch = THREE.MathUtils.clamp(cam.pitch + (e.clientY - drag.y) * .006, -1.2, 1.3);
    drag.x = e.clientX; drag.y = e.clientY;
  });
  addEventListener('pointerup', () => { drag = null; });
  dom.addEventListener('wheel', e => { e.preventDefault(); e.stopImmediatePropagation(); cam.dist = THREE.MathUtils.clamp(cam.dist * (1 + e.deltaY * .0012), .3, 8); }, { passive: false, capture: true });

  // a small glowing dot on the picked bone
  const dot = new THREE.Mesh(new THREE.SphereGeometry(.025, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffd27a', depthTest: false }));
  dot.renderOrder = 999; scene.add(dot);

  // ---- panel ----
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const panel = el('div'); panel.id = 'gripEd'; document.body.append(panel);
  panel.append(el('h2', null, 'Pose Editor'));
  panel.append(el('p', 'ge-hint', 'Pick the hero or a pet, then a bone. Nod, turn and tilt it with the sliders; the change rides on top of every animation. Drag empty space to circle the camera, scroll to zoom.'));

  const pick = (label, opts, value, onChange) => {
    const w = el('div', 'ge-pick'); w.append(el('label', null, label));
    const s = el('select'); for (const [v, t] of opts) { const o = el('option', null, t); o.value = v; s.append(o); }
    s.value = value; s.onchange = () => onChange(s.value); w.append(s); panel.append(w); return s;
  };
  pick('Edit', [['hero', 'Hero'], ...Object.keys(MESHY_PETS).map(k => [k, 'Pet: ' + (PETS[k]?.name || k)])], 'hero', v => { S.who = v; S.bone = ''; loadPet(); });
  const boneSel = pick('Bone', [], '', v => { S.bone = v; rebuild(); });

  const bar = el('div', 'ge-bar');
  const bWalk = el('button', null, 'Pet: show walking');
  bWalk.onclick = () => { S.walking = !S.walking; bWalk.classList.toggle('ge-on', S.walking); };
  const bView = el('button', null, 'View: whole body');
  let close = false;
  bView.onclick = () => { close = !close; cam.dist = close ? .8 : 2.4; bView.textContent = close ? 'View: close on the bone' : 'View: whole body'; };
  bar.append(bWalk, bView); panel.append(bar);

  const body = el('div'); panel.append(body);
  const rows = [];

  function fillBones() {
    const names = boneList();
    boneSel.textContent = '';
    const groups = {};
    for (const n of names) (groups[groupOf(n)] ??= []).push(n);
    for (const [g] of [...GROUPS, ['Other bones']]) {
      if (!groups[g]) continue;
      const og = el('optgroup'); og.label = g;
      for (const n of groups[g]) { const o = el('option', null, tidy(n) + (table()[n]?.some(x => x) ? '  •' : '')); o.value = n; og.append(o); }
      boneSel.append(og);
    }
    if (!S.bone || !names.includes(S.bone)) S.bone = names.find(n => /head/i.test(n)) || names[0] || '';
    boneSel.value = S.bone;
  }

  function row(parent, label, i) {
    const r = el('div', 'ge-row'); r.append(el('label', null, label));
    const range = el('input'); range.type = 'range'; range.min = -90; range.max = 90; range.step = 1;
    const num = el('input'); num.type = 'number'; num.step = 1;
    const get = () => table()[S.bone]?.[i] ?? 0;
    const put = val => {
      val = +val; if (!Number.isFinite(val)) return;
      const t = table(); const v = t[S.bone] || (t[S.bone] = [0, 0, 0]); v[i] = val;
      if (v.every(n => !n)) delete t[S.bone];
      range.value = num.value = val;
    };
    range.oninput = () => put(range.value); num.onchange = () => put(num.value);
    range.value = num.value = get(); r.append(range, num); parent.append(r); rows.push({ range, num, get });
  }

  function rebuild() {
    body.textContent = ''; rows.length = 0;
    if (!S.bone) { body.append(el('p', 'ge-hint', model() ? 'This model has no bones to pose.' : 'Loading...')); return; }
    const d = el('details'); d.open = true; d.append(el('summary', null, tidy(S.bone))); body.append(d);
    row(d, 'Nod (up/down)', 0); row(d, 'Turn (left/right)', 1); row(d, 'Tilt (side)', 2);
    const b = el('div', 'ge-bar'), bReset = el('button', null, 'Reset this bone');
    bReset.onclick = () => { delete table()[S.bone]; rebuild(); fillBones(); };
    b.append(bReset); d.append(b);

    const s = el('details'); s.open = true; s.append(el('summary', null, 'Save and share')); body.append(s);
    const b2 = el('div', 'ge-bar');
    const bSave = el('button', 'ge-go', 'Save'), bCopy = el('button', null, 'Copy for Claude'), bAll = el('button', null, 'Reset everything'), bBack = el('button', null, 'Back to game');
    const out = el('textarea'); out.readOnly = true; out.hidden = true;
    bSave.onclick = () => { toast(savePoses() ? 'Poses saved in this browser' : 'Could not save (browser storage is blocked)'); fillBones(); };
    bCopy.onclick = () => {
      savePoses();
      const text = 'Tidefall pose edits for js/data/poses.js:\n' + JSON.stringify(poseEdits(), null, 1);
      out.value = text; out.hidden = false; out.select();
      navigator.clipboard?.writeText(text).then(() => toast('Copied. Paste it to Claude.'), () => toast('Select the text below and copy it'));
    };
    bAll.onclick = () => { if (!confirm('Reset every pose correction (hero and all pets)?')) return; resetPoses(); rebuild(); fillBones(); toast('Back to the defaults'); };
    bBack.onclick = () => { location.href = location.pathname + '?play&zone=applebellGreen'; };
    b2.append(bSave, bCopy, bAll, bBack); s.append(b2, out);
  }

  // the pet stands beside the hero, facing the same way
  async function loadPet() {
    const my = ++ticket;
    pet?.dispose(); pet = null;
    if (S.who !== 'hero') {
      try {
        const p = await createMeshyPet(S.who);
        if (my !== ticket) { p.dispose(); return; }
        pet = p; scene.add(pet.root);
      } catch (err) { console.warn('Pose Editor pet', err); toast('That pet failed to load'); }
    }
    fillBones(); rebuild();
  }

  loadPet();
  const want = new THREE.Vector3(), tmp = new THREE.Vector3();
  let wait = .5;
  return function tick(dt) {
    if (S.who === 'hero' && !boneSel.options.length && (wait -= dt) < 0) { wait = .5; fillBones(); rebuild(); }   // the hero model loads a moment after start
    if (pet) {
      pet.root.position.set(player.position.x + 1.4, player.position.y, player.position.z);
      pet.root.rotation.y = player.rotation.y;
      pet.update(dt, S.walking);
    }
    const m = model(), b = m && S.bone ? m.getObjectByName(S.bone) : null;
    if (b) { b.getWorldPosition(dot.position); dot.visible = true; } else dot.visible = false;
    if (close && b) want.copy(dot.position);
    else if (m) { m.getWorldPosition(want); want.y += S.who === 'hero' ? 1 : .45; }
    cam.focus.lerp(want, 1 - Math.exp(-dt * 10));
    tmp.set(Math.sin(cam.yaw) * Math.cos(cam.pitch), Math.sin(cam.pitch), Math.cos(cam.yaw) * Math.cos(cam.pitch)).multiplyScalar(cam.dist).add(cam.focus);
    camera.position.copy(tmp); camera.lookAt(cam.focus);
    if (camera.near > .02) { camera.near = .02; camera.updateProjectionMatrix(); }
    for (const r of rows) { const v = r.get(); r.range.value = v; if (document.activeElement !== r.num) r.num.value = v; }
  };
}
