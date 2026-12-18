import * as THREE from 'three';
import { glowTex } from './core.js';
import { combatFx } from './combatFx.js';
import { ANIMATIONS, SLOTS, readAnimations, saveAnimations } from './data/animations.js';

// Render one sample on demand. The preview owns its own clock and never invokes a game action.
function createPreview(canvas) {
  const renderer = new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setSize(720,320,false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-2.25,2.25,1,-1,.1,80);
  camera.position.set(0,16,15);
  const effects = [];
  const preview = combatFx((mesh,life,update) => {
    scene.add(mesh);
    effects.push({mesh,life,time:0,update});
  },glowTex);
  let frame;
  function remove(index) {
    const [{mesh}] = effects.splice(index,1);
    scene.remove(mesh);
    mesh.traverse(part => {
      if (part.isInstancedMesh) part.dispose();
      if (!part.isSprite) part.geometry?.dispose();
      part.material?.dispose();
    });
  }
  function stop() {
    cancelAnimationFrame(frame);
    while (effects.length) remove(effects.length-1);
    renderer.clear();
  }
  function play(animation) {
    stop();
    const s = animation.settings;
    const extent = Math.max(3.5,(s.radius || 0)*.91,(s.height || 0)*.65,(s.length || 0)*.64);
    camera.zoom = 1/extent;
    camera.lookAt(0,Math.max(.6,(s.height || 0)*.36,(s.length || 0)*.3),0);
    camera.updateProjectionMatrix();
    const origin = new THREE.Vector3();
    preview.play(animation.id,{origin,facing:Math.PI*.25});
    let last = performance.now();
    function tick(now) {
      const dt = Math.min(.05,(now-last)/1000);
      last = now;
      for (let i=effects.length-1; i>=0; i--) {
        const effect = effects[i];
        effect.time += dt;
        effect.update(effect,Math.min(1,effect.time/effect.life),dt);
        if (effect.time>=effect.life) remove(i);
      }
      preview.render(camera,dt,()=>renderer.render(scene,camera));
      if (effects.length) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  return {play,stop};
}

export function installAnimationPicker(palette, toast) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('../css/animationPicker.css',import.meta.url).href;
  document.head.append(link);
  const open = document.createElement('button');
  open.id = 'animationPickerButton';
  open.textContent = 'Animations';
  palette.append(open);
  const dialog = document.createElement('dialog');
  dialog.id = 'animationPicker';
  dialog.setAttribute('aria-labelledby','animationTitle');
  dialog.innerHTML = `
    <header><h2 id="animationTitle">Animation Library</h2><button type="button" class="cancel">Cancel</button></header>
    <div class="apColumns">
      <section><h3>Choose an effect</h3><div class="apChoices"></div></section>
      <section><h3 class="apName">Preview</h3><canvas aria-label="Effect preview"></canvas>
        <div class="apList"></div></section>
    </div>
    <footer><span role="status"></span><button type="button" class="save">Save choices</button></footer>`;
  document.body.append(dialog);
  const find = selector => dialog.querySelector(selector);
  const picks = new Map();
  let preview;
  function sample(animation) {
    find('.apName').textContent = animation.name;
    try {
      preview ??= createPreview(find('canvas'));
      preview.play(animation);
    } catch (error) {
      find('[role=status]').textContent = 'Preview unavailable. You can still save choices.';
      console.warn('Animation preview',error);
    }
  }
  for (const [slot,name,defaultId] of SLOTS) {
    const label = document.createElement('label');
    label.textContent = (slot === 'basic' ? '' : slot+' · ')+name;
    const select = document.createElement('select');
    const original = ANIMATIONS.find(a=>a.id===defaultId);
    select.add(new Option('Default · '+original.name,''));
    for (const animation of ANIMATIONS) {
      if (animation!==original) select.add(new Option(animation.name,animation.id));
    }
    select.onchange = () => sample(ANIMATIONS.find(a=>a.id===select.value) ?? original);
    label.append(select);
    find('.apChoices').append(label);
    picks.set(slot,select);
  }
  for (const animation of ANIMATIONS) {
    const row = document.createElement('div');
    row.textContent = animation.name;
    const button = document.createElement('button');
    button.textContent = 'Preview';
    button.setAttribute('aria-label','Preview '+animation.name);
    button.onclick = () => sample(animation);
    row.append(button);
    find('.apList').append(row);
  }
  open.onclick = () => {
    const saved = readAnimations();
    for (const [slot,select] of picks) {
      select.value = saved[slot] || '';
      if (select.selectedIndex<0) select.selectedIndex = 0;
    }
    find('[role=status]').textContent = 'Choices apply to all heroes in this browser.';
    dialog.showModal();
    sample(ANIMATIONS.find(a=>a.id==='warCry'));
  };
  find('.cancel').onclick = () => dialog.close();
  dialog.onclose = () => preview?.stop();
  dialog.onkeydown = event => event.stopPropagation();
  dialog.onpointermove = event => event.stopPropagation();
  find('.save').onclick = () => {
    const choices = {};
    for (const [slot,select] of picks) if (select.value) choices[slot] = select.value;
    try { saveAnimations(choices); }
    catch {
      find('[role=status]').textContent = 'Could not save. Check browser storage and try again.';
      return;
    }
    dialog.close();
    toast('Animation choices saved');
  };
}
