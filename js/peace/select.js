// THE FIRST CLICK ONLY PICKS HIM: a peaceful creature under the cursor gets a soft ring and its name, and nothing else happens. The second click on
// the same one is an attack. Clicking anywhere else, walking away or waiting lets go. js/game/input.js and wasd.js ask first(e) before they set a target.
import { uiOnly } from '../photo/ui.js';   // PHOTO: never in a saved picture
import * as THREE from 'three';
import { PEACE } from '../data/wanderers.js';
import { raise } from '../land/lift.js';

const CSS = `#picked{position:fixed;left:0;top:0;z-index:7;pointer-events:none;text-align:center;transform:translate(-50%,-100%);opacity:0;transition:opacity .2s;font:800 max(16px,min(1.15vw,2vh))/1.2 Nunito,sans-serif;color:#fff6da;-webkit-text-stroke:5px #0a1030;paint-order:stroke fill}
#picked.on{opacity:1}#picked small{display:block;font-size:.82em;font-weight:700;color:#a8f0e0}body.inMenu #picked{visibility:hidden}`;
export function createSelect({ scene, camera, player, groundY, sfx }) {
  document.head.append(Object.assign(document.createElement('style'), { textContent: CSS }));
  const tag = Object.assign(document.createElement('div'), { id: 'picked' }), name = document.createElement('span'), hint = Object.assign(document.createElement('small'), { textContent: PEACE.select.words }); tag.append(name, hint); document.body.append(tag);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.88, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#8ff5dc', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); ring.renderOrder = 2; ring.userData.painted = true; scene.add(uiOnly(ring));
  const v = new THREE.Vector3(); let now = null, left = 0, t = 0;
  const drop = () => { now = null; };
  return {
    get now() { return now; }, drop,
    // True = that click only picked it. False = go on: nobody peaceful, or the second click
    first(e) {
      if (!e?.peace) { drop(); return false; } if (now === e) { drop(); return false; }
      now = e; left = PEACE.select.seconds; t = 0; name.textContent = e.def.name; sfx('ribbon'); return true;
    },
    update(dt) {
      if (now && (now.dead || !now.peace || (left -= dt) <= 0 || Math.hypot(now.g.position.x - player.position.x, now.g.position.z - player.position.z) > PEACE.select.far)) drop();
      tag.classList.toggle('on', !!now); ring.material.opacity += ((now ? .85 : 0) - ring.material.opacity) * (1 - Math.exp(-dt * 12)); ring.visible = ring.material.opacity > .02; if (!now) return;
      t += dt; const p = now.g.position, r = .62 * (now.def.size || 1) + .35; ring.position.set(p.x, groundY(p.x, p.z) + .08, p.z); ring.scale.setScalar(r * (1 + .5 * Math.exp(-t * 9) + .03 * Math.sin(t * 4)));
      v.set(p.x, p.y + raise(p.x, p.z) + (now.def.tall || 2) + .35, p.z).project(camera); tag.style.left = (v.x + 1) / 2 * innerWidth + 'px'; tag.style.top = Math.max(90, (1 - v.y) / 2 * innerHeight) + 'px';
    },
  };
}
