// The pet that walks (or flies) beside the hero. One pet at a time.
//   const pets = createPetFollow({scene, getPlayer, groundY});
//   pets.setPet('pip');  pets.update(dt);  pets.cycle();
// Looks only for now: no attacks, healing or passives yet (those wait for the balance pass).
// Models come from js/pets/meshyPets.js; the choice is saved on the hero as hero.pets.active.
import {MESHY_PETS} from '../data/meshyPets.js';
import {createMeshyPet} from './meshyPets.js';
import {PETS} from '../data/pets.js';

const GAP = 1.9;       // how close it stays to the hero (metres)
const SPEED = 7.5;     // top follow speed (metres per second)
const LEASH = 14;      // farther than this and it catches up instantly
export const PET_CHOICES = [null, ...Object.keys(MESHY_PETS)];
const NAMES = {pip: 'Bonfire Fox', kip: 'Reef Prince', scoop: 'Diamond Digger', folio: 'Atlas Owl', raven: 'Raven'};
export const petName = id => id ? (NAMES[id] || PETS[id]?.name || id) : 'None';

export function createPetFollow({scene, getPlayer, groundY = () => 0}) {
  let id = null, pet = null, token = 0, x = 0, z = 0, yaw = 0, moving = false, still = 0;

  function clear() {
    if (pet) { pet.dispose(); pet = null; }
  }
  let currentForm;
  async function setPet(next,form) {
    currentForm=form;pet?.form(form);
    next = next && MESHY_PETS[next] ? next : null;
    if (next === id && (pet || !next)) return;
    id = next; const mine = ++token;
    clear();
    if (!next) return;
    try {
      const p = await createMeshyPet(next);
      if (mine !== token) { p.dispose(); return; }   // the choice changed while it loaded
      const o = getPlayer().position;
      x = o.x - GAP; z = o.z; yaw = 0; moving = false;
      pet = p; pet.form(currentForm); pet.root.position.set(x, groundY(x, z), z); pet.root.userData.company = true; scene.add(pet.root);
    } catch (err) { console.warn('Pet failed to load', next, err); id = null; }
  }
  function update(dt, active = true) {
    if (!pet) return;
    pet.root.visible = active;
    if (!active) return;
    const o = getPlayer().position, dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz);
    let step = 0;
    if (d > LEASH) { x = o.x - GAP; z = o.z; }
    else if (d > GAP) {
      step = Math.min(d - GAP, SPEED * Math.min(1, .5 + d / 6) * dt);
      x += dx / d * step; z += dz / d * step;
    }
    // Stay "moving" a moment after stopping so the walk does not flicker.
    still = step > dt * .8 ? 0 : still + dt;
    moving = still < .18;
    const want = step > 0 ? Math.atan2(dx, dz) : (d > .01 ? Math.atan2(dx, dz) : yaw);
    let diff = ((want - yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    yaw += diff * Math.min(1, dt * (moving ? 9 : 4));
    pet.root.position.set(x, groundY(x, z), z);
    pet.root.rotation.y = yaw;
    pet.update(dt, moving);
  }
  function cycle() {
    const next = PET_CHOICES[(PET_CHOICES.indexOf(id) + 1) % PET_CHOICES.length];
    setPet(next);
    return next;
  }
  return {happy:()=>pet?.happy(),setPet, update, cycle, current: () => id};
}
