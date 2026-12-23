// LOOKS IN THE GAME: one small bridge so js/main.js only needs a few marked lines (search "LOOKS:" there).
// Shows the hero's class form + hair + dye, wears the aura, runs the Class Master (town NPC, branch screen and the
// evolution screen) and the Wardrobe. Game rules stay in js/looks/heroLooks.js.
//   const looks = createLooksGame({ scene, texture, player, heroModel, sfx, toast, zone, groundY, circles, talk });
//   looks.apply(heroOrDraft)         show the right model/hair/dye/aura (hero creation drafts too)
//   looks.levelUp(hero, town)        after a level up: "visit the Class Master" hints at 20 and 40
//   looks.arrive(hero, town)         on entering a zone: reminder when a class step is waiting
//   looks.openMaster(hero, { box, town, committed, close })   draw the Class Master screen + side previews
//   looks.wardrobe(hero, box, onChange)   render the Wardrobe panel
//   looks.update(dt, visible, canTalk)    every frame (aura, Class Master NPC; a clicked Class Master opens when the hero reaches him)
//   looks.clickAt(x, y, camera, groundPoint) / npcSpot() / cancelTalk()   click-to-talk (main.js press)
import * as THREE from 'three';
import { raise } from '../land/lift.js';   // LAND: hills
import { lookOf, setDye, setAura, nextStep, stepReady, chooseBranch, evolve, formAfter } from './heroLooks.js';
import { lineOf, formOf } from '../data/classLines.js';
import { createAuraView } from './auras.js';
import { renderWardrobe } from './wardrobe.js';
import { createMasterNpc, renderClassMaster, sideForm } from './classMaster.js';
import { createPuppet } from './puppet.js';
import { playEvolution } from './evolution.js';
import { createClearView } from './occluders.js';
import { camera } from '../core.js';

const SIDE = 1.65;   // metres from the hero to each branch preview on the Class Master screen

export function createLooksGame({ scene, texture, player, heroModel, sfx, toast, zone, groundY, circles, talk }) {
  const aura = createAuraView({ scene, texture });
  const npc = zone?.kind === 'town' && Array.isArray(zone.classMaster) ? createMasterNpc({ scene, pos: zone.classMaster, groundY, circles }) : null;
  let hero = null, master = null, side = [], evo = null, asked = false;   // asked: the player clicked the Class Master and is walking over
  const clearView = createClearView({ scene, camera });   // hides props between the camera and the hero/previews while the screen is open
  const clearSides = () => { for (const p of side) p.dispose(); side = []; };

  const api = {
    aura,
    get npc() { return npc; },
    get evolving() { return !!evo; },
    apply(h) {
      if (h?.id) hero = h;
      heroModel.setLook(lookOf(h));
      aura.set(h?.cosmetics?.wardrobe?.aura || null);
    },
    levelUp(h, town) {
      const step = nextStep(h), where = town ? 'Talk to the Class Master' : 'Visit the Class Master in town';
      if (step === 'advance' && h.lvl === 20) toast(`Your ${lineOf(h.cls).name} can choose a path! ${where}`);
      if (step === 'evolve' && h.lvl === 40) toast(`Your ${formOf(h).title} is ready to evolve! ${where}`);
    },
    arrive(h, town) {
      if (town && stepReady(h)) setTimeout(() => toast(`The Class Master is waiting for you, ${formOf(h).title}`), 1200);
    },
    // CLASS MASTER SCREEN: box = the screen's content element; committed() lets the game sync gold and save.
    openMaster(h, opts) {
      master = { h, ...opts };
      const draw = () => {
        clearSides();
        renderClassMaster(opts.box, h, { town: opts.town, pick: id => start(id), evolve: () => start(null) });
        opts.box.querySelector('.cmClose').onclick = () => opts.close();
        // the two branch forms stand beside the hero (left = first branch, right = second)
        Object.keys(lineOf(h.cls).branches).forEach((id, i) => {
          const f = sideForm(h, id), p = createPuppet({ ...lookOf(h), model: f.model, weapon: heroModel.weaponId });
          p.root.userData.offset = i ? SIDE : -SIDE; p.root.rotation.y = i ? -.35 : .35;
          scene.add(p.root); side.push(p);
        });
      };
      // pick a branch (id) or evolve (null): the evolution screen plays; nothing changes unless it finishes
      const start = branch => {
        const from = formOf(h), to = formAfter(h, branch);
        clearSides();
        opts.box.classList.add('evolving');
        evo = playEvolution({ scene, texture, player, heroModel, toLook: { ...lookOf(h), model: to.model, weapon: heroModel.weaponId }, from, to,
          lineName: lineOf(h.cls).name, sfx,
          commit: () => {
            const ok = branch ? chooseBranch(h, branch, opts.town) : evolve(h, opts.town);
            if (ok) { api.apply(h); opts.committed?.(); }
          },
          done: () => { evo = null; opts.box.classList.remove('evolving'); opts.close(); },
          stopped: () => { evo = null; opts.box.classList.remove('evolving'); draw(); },
        });
      };
      draw();
    },
    wardrobe(h, box, onChange) {
      const draw = () => renderWardrobe(box, h, (kind, a, b) => {
        const ok = kind === 'dye' ? setDye(h, a, b) : setAura(h, a);
        if (!ok) return;
        api.apply(h); onChange(kind); draw();
      });
      draw();
    },
    update(dt, visible = true, canTalk = false) {
      aura.update(dt, player, visible);
      if (master && !evo && !master.box.closest('.screen')?.classList.contains('on')) { clearSides(); master = null; }
      for (const p of side) {
        p.root.position.set(player.position.x + p.root.userData.offset, player.position.y, player.position.z - .2);
        p.update(dt);
      }
      if (master || evo) clearView.update(dt, [player.position, ...(side.length ? side.map(p => p.root.position) : [-1.1, 1.1].map(o => player.position.clone().setX(player.position.x + o)))], [player, ...side.map(p => p.root), ...(npc ? [npc.root] : [])]);
      else if (clearView.count) clearView.restore();
      if (!npc) return;
      npc.root.visible = !master;   // while the Class Master screen is open the NPC steps aside (out of the close-up)
      npc.update(dt, !!hero && stepReady(hero));
      // CLICK TO TALK (Dec 20): bumping into the Class Master does nothing; clicking him walks the hero over and opens the screen on arrival
      if (asked && npc.near(player) && canTalk) { asked = false; talk?.(); }
    },
  };
  // clickAt(clientX, clientY, camera, groundPoint): true when the click is on the Class Master (his body on screen, or the ground at his feet).
  // The caller then walks the hero to npcSpot(); the screen opens when he gets there. cancelTalk(): any other click.
  const tmp = new THREE.Vector3();
  api.clickAt = (cx, cy, camera, p) => {
    if (!npc || !npc.root.visible) return false;
    const r = npc.root.position, el = document.querySelector('canvas'), b = el?.getBoundingClientRect();
    let hit = p && Math.hypot(p.x - r.x, p.z - r.z) < 1.3;
    if (!hit && b) for (const h of [.4, 1, 1.6]) {
      tmp.set(r.x, r.y + h + raise(r.x, r.z), r.z).project(camera);
      const sx = b.left + (tmp.x + 1) / 2 * b.width, sy = b.top + (1 - tmp.y) / 2 * b.height;
      if (Math.hypot(sx - cx, sy - cy) < b.height * .05) { hit = true; break; }
    }
    if (hit) asked = true;
    return hit;
  };
  api.npcSpot = () => npc?.root.position;
  api.cancelTalk = () => { asked = false; };
  api.clearView = clearView;
  globalThis.tfLooks = api;   // for automated checks
  return api;
}
