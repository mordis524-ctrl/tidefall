// GOING INSIDE: doors, the walk through them, and the rooms themselves (js/data/land/redmoonRooms.js; floors and walls: js/land/spaces.js).
// Each player goes in alone or with a friend: a room is a real place far from the land, so whoever stands in it is simply there.
// While somebody is inside, the land outside isn't drawn for them. A room's file is fetched when its door is near.
//   rooms.here                 the room the hero stands in, or null
//   rooms.go('snug') / go(null)     through the door, with the short dark in between
//   rooms.play('countHouse','gong') plays a clip of a room once · rooms.node('snug','drawer') a part of it (show, hide, move)
import * as THREE from 'three';
import { scene, sky as oldSky } from '../core.js';
import { loadPiece, nearLamps } from '../kit/stairwater.js';

const DARK = '#140e28', NEAR = 2.1, FETCH = 26;
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/rooms.css', import.meta.url).href;
const smooth = k => k * k * (3 - 2 * k);

export function createRooms({ spaces, lift, player, st, G, env, outside, opens = () => true }) {
  document.head.append(css);
  const rooms = new Map(spaces.list.map(r => [r.id, { ...r, root: null, asked: null, mixer: null, clips: {}, inner: spaces.spot(r.id, 'door') }]));
  const shade = document.createElement('div'); shade.id = 'doorShade'; document.body.append(shade);
  const button = document.createElement('button'); button.id = 'doorAsk'; button.type = 'button'; button.innerHTML = '<b></b><i>Enter</i>'; button.hidden = true; document.body.append(button);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(70, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: DARK, fog: false })); floor.position.y = -.75; floor.visible = false;
  const world = new THREE.Group(); world.name = 'rooms'; world.visible = false; world.add(floor); lift.addLand(world);
  let here = null, near = null, moving = false, wants = null, was = null, wait = 0;

  function fetchRoom(r) {
    return r.asked ||= loadPiece(r.piece).then(p => {
      const root = p.make(), hidden = p.info.hidden || []; root.position.set(r.x, 0, r.z); root.traverse(o => { if (hidden.includes(o.name)) o.visible = false; o.matrixAutoUpdate = true; });
      r.mixer = new THREE.AnimationMixer(root);
      for (const c of p.clips) { const a = r.clips[c.name] = r.mixer.clipAction(c), info = p.info.clips?.[c.name]; if (info?.loop) a.play(); else { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } }
      r.lamps = (p.info.lights || []).map(([x, y, z]) => [x + r.x, y, z + r.z]); r.info = p.info; root.visible = false; r.root = root; world.add(root); return r;
    }).catch(e => { console.warn('room ' + r.id + ':', e.message); r.asked = null; throw e; });
  }
  // the dark outside the walls, and back
  function dress(r) {
    here = r; world.visible = !!r; floor.visible = !!r; for (const x of rooms.values()) if (x.root) x.root.visible = x === r;
    if (r) { floor.position.x = r.x; floor.position.z = r.z; was ||= { color: scene.fog.color.clone(), density: scene.fog.density }; scene.fog.color.set(DARK); scene.fog.density = .004; nearLamps(r.lamps, r.x, r.z); }
    else if (was) { scene.fog.color.copy(was.color); scene.fog.density = was.density; was = null; }
    outside(!r); document.documentElement.classList.toggle('inside', !!r);
  }
  const pause = s => new Promise(ok => setTimeout(ok, s * 1000));
  async function go(id, { quick = false } = {}) {
    if (moving) return false; const to = id ? rooms.get(id) : null, from = here; if (id && !to || to === from) return false;
    moving = true; near = null; ask(null); G.moving = G.held = false; st.target = null; st.invuln = Math.max(st.invuln || 0, 1.5);
    try {
      if (!quick) { shade.classList.add('on'); env.sfx?.('door'); await Promise.all([pause(.34), to && fetchRoom(to)]); } else if (to) await fetchRoom(to);
      const [x, z] = to ? to.inner : from.out || from.door; env.travelTo(x, z); dress(to); wait = .8; onGo?.(to, from);
      if (!quick) { await pause(.16); shade.classList.remove('on'); }
    } catch { shade.classList.remove('on'); env.toast('The door is stuck. Try again in a moment.'); }
    moving = false; return true;
  }
  let onGo = null;
  function ask(d) {
    if (near === d) return; near = d; button.hidden = !d; button.classList.toggle('shut', !!d && !d.open);
    if (d) button.firstChild.textContent = d.id ? (d.open ? 'Go in: ' + d.name : d.closed || 'The door is closed') : 'Go outside';
  }
  const use = () => { if (near && !moving && (near.open || !near.id)) { go(near.id || null); return true; } return false; };
  button.onclick = e => { e.stopPropagation(); use(); }; button.onpointerdown = e => e.stopPropagation();
  addEventListener('keydown', e => { if (e.key !== 'Enter' || e.repeat || !near || !G.running || e.target.closest?.('input,textarea,button,[contenteditable]') || document.querySelector('dialog[open],#inv.open')) return; if (use()) e.preventDefault(); });

  return {
    list: rooms, go, use, ask: fetchRoom,
    get here() { return here; }, get moving() { return moving; }, get near() { return near; },
    set onGo(f) { onGo = f; },
    room: id => rooms.get(id), node: (id, name) => rooms.get(id)?.root?.getObjectByName(name) || null,
    play(id, clip) { const a = rooms.get(id)?.clips[clip]; if (!a) return false; a.reset().play(); return true; },
    // busy = a talk or a fight: nobody is asked about doors then
    update(dt, busy) {
      const { x, z } = player.position; wait -= dt;
      const at = spaces.at(x, z); if (!moving && (at?.id || null) !== (here?.id || null)) { if (at) fetchRoom(rooms.get(at.id)).then(() => { if (spaces.at(player.position.x, player.position.z)?.id === at.id) dress(rooms.get(at.id)); }).catch(() => {}); else dress(null); }   // carried here by something else
      if (here) { here.mixer?.update(dt); const [a, b] = here.inner, d = Math.hypot(x - a, z - b); ask(!busy && !moving && wait < 0 && d < 1.7 ? here.exit ||= { id: null } : null); return; }
      let best = null, least = NEAR;
      for (const r of rooms.values()) { const d = Math.hypot(x - r.door[0], z - r.door[1]); if (d < FETCH && !r.asked) fetchRoom(r).catch(() => {}); if (d < least) { least = d; best = r; } }
      if (best) best.open = opens(best); ask(!busy && !moving && wait < 0 && best && (best.open || best.closed) ? best : null);
    },
    // where to walk when the goal is on the other side of a door
    toward([gx, gz]) { const g = spaces.at(gx, gz), h = spaces.at(player.position.x, player.position.z); return g?.id === h?.id ? [gx, gz] : h ? rooms.get(h.id).inner : g.door; },
    reset() { shade.classList.remove('on'); moving = false; if (here) dress(null); ask(null); wants = null; },
  };
}
