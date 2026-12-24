// GOING INSIDE: doors, the walk through them, and the rooms themselves (js/data/land/redmoonRooms.js; floors and walls: js/land/spaces.js).
// Each player goes in alone or with a friend: a room is a real place far from the land, so whoever stands in it is simply there.
// While somebody is inside, the land outside isn't drawn for them. A room's file is fetched when its door is near.
//   rooms.here                 the room the hero stands in, or null
//   rooms.go('snug') / go(null)     through the door, with the short dark in between
//   rooms.play('countHouse','gong') plays a clip of a room once · rooms.node('snug','drawer') a part of it (show, hide, move)
import * as THREE from 'three';
import { scene, sun, sunDir, hemi } from '../core.js';
import { loadPiece, nearLamps, stairLight } from '../kit/stairwater.js';
import { ROOM_LOOKS } from '../data/redmoonLook.js';
import { grayRoom } from '../dungeons/grayRoom.js';
import { ROOMS as CHECKROOM } from '../data/dungeons/checkroom.js';

const NEAR = 2.1, FETCH = 26;
const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = new URL('../../css/rooms.css', import.meta.url).href;
// what lies outside the walls: a dim glow of the room's own color that fades into the dark
function halo(color) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d'), g = c.createRadialGradient(128, 128, 20, 128, 128, 128), k = new THREE.Color(color);
  g.addColorStop(0, '#' + k.clone().multiplyScalar(1.5).getHexString()); g.addColorStop(.42, '#' + k.clone().multiplyScalar(1.05).getHexString()); g.addColorStop(1, '#' + k.getHexString()); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createRooms({ spaces, lift, player, st, G, env, outside, opens = () => true }) {
  document.head.append(css);
  const rooms = new Map(spaces.list.map(r => [r.id, { ...r, root: null, asked: null, mixer: null, clips: {}, inner: spaces.spot(r.id, 'door') }]));
  const shade = document.createElement('div'); shade.id = 'doorShade'; document.body.append(shade);
  const button = document.createElement('button'); button.id = 'doorAsk'; button.type = 'button'; button.innerHTML = '<b></b><i>Enter</i>'; button.hidden = true; document.body.append(button);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ fog: false, toneMapped: false })); floor.position.y = -.75; floor.visible = false;
  const world = new THREE.Group(); world.name = 'rooms'; world.visible = false; world.add(floor); lift.addLand(world);
  let here = null, near = null, moving = false, was = null, wait = 0, focus = null; const offers = [], extra = new Map();

  function fetchRoom(r) {
    return r.asked ||= (r.build ? r.build().then(p => ({ ...p, make: () => p.root })) : r.shape.gray ? Promise.resolve(grayRoom(CHECKROOM.find(q => q.id === r.dungeon))).then(p => ({ ...p, make: () => p.root })) : loadPiece(r.shape.file || r.piece)).then(p => {
      const root = p.make(), hidden = p.info.hidden || []; root.position.set(r.x, 0, r.z); root.traverse(o => { if (hidden.includes(o.name)) o.visible = false; o.matrixAutoUpdate = true; });
      r.mixer = new THREE.AnimationMixer(root);
      for (const c of p.clips) { const a = r.clips[c.name] = r.mixer.clipAction(c), info = p.info.clips?.[c.name]; if (info?.loop) a.play(); else { a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; } }
      r.lamps = (p.info.lights || []).map(([x, y, z]) => [x + r.x, y, z + r.z]); r.info = p.info; root.visible = false; r.root = root; world.add(root); return r;
    }).catch(e => { console.warn('room ' + r.id + ':', e.message); r.asked = null; throw e; });
  }
  // the dark outside the walls, and back
  function dress(r) {
    here = r; world.visible = !!r; floor.visible = !!r && !r.open_; for (const x of rooms.values()) if (x.root) x.root.visible = x === r;
    if (r) {
      const L = r.look || ROOM_LOOKS[r.shape.file || r.piece] || (r.dungeon ? ROOM_LOOKS.checkroom_1 : ROOM_LOOKS.mendery);
      was ||= { fog: scene.fog.color.clone(), density: scene.fog.density, sun: sun.color.clone(), strength: sun.intensity, dir: sunDir.clone(), sky: hemi.color.clone(), ground: hemi.groundColor.clone(), fill: hemi.intensity, lamp: stairLight.lamp.value };
      floor.position.x = r.x; floor.position.z = r.z; floor.material.map = r.halo ||= halo(L.fog.color); floor.material.needsUpdate = true;
      scene.fog.color.set(L.fog.color); scene.fog.density = L.fog.density; sun.color.set(L.sun.color); sun.intensity = L.sun.strength; sunDir.set(...L.from).normalize();
      hemi.color.set(L.fill.sky); hemi.groundColor.set(L.fill.ground); hemi.intensity = L.fill.strength; stairLight.lamp.value = L.lamp; nearLamps(r.lamps, r.x, r.z);
    } else if (was) {
      scene.fog.color.copy(was.fog); scene.fog.density = was.density; sun.color.copy(was.sun); sun.intensity = was.strength; sunDir.copy(was.dir);
      hemi.color.copy(was.sky); hemi.groundColor.copy(was.ground); hemi.intensity = was.fill; stairLight.lamp.value = was.lamp; was = null;
    }
    outside(!r); document.documentElement.classList.toggle('inside', !!r);
  }
  const pause = s => new Promise(ok => setTimeout(ok, s * 1000));
  async function go(id, { quick = false, at = null, sound = 'door' } = {}) {
    if (moving) return false; const to = id ? rooms.get(id) : null, from = here; if (id && !to || to === from) return false;
    moving = true; ask(null); G.moving = G.held = false; st.target = null; st.invuln = Math.max(st.invuln || 0, 1.5);
    try {
      if (!quick) { shade.classList.add('on'); sound && env.sfx?.(sound); await Promise.all([pause(.34), to && fetchRoom(to)]); } else if (to) await fetchRoom(to);
      const [x, z] = at || (to ? to.inner : from.out || from.door); env.travelTo(x, z); dress(to); wait = .8; onGo?.(to, from);
      if (!quick) { await pause(.16); shade.classList.remove('on'); }
    } catch { shade.classList.remove('on'); env.toast('The door is stuck. Try again in a moment.'); }
    moving = false; return true;
  }
  // the same room with other walls, paint and furniture: fn does the work in the dark (js/tower/tower.js)
  async function change(fn, { sound = 'door', hold = .16 } = {}) {
    if (moving || !here) return false; moving = true; ask(null); G.moving = G.held = false; st.target = null; st.invuln = Math.max(st.invuln || 0, 1.5);
    shade.classList.add('on'); sound && env.sfx?.(sound); await pause(.34); try { await fn(); } catch (e) { console.warn('floor:', e); } if (here) dress(here); wait = .8; await pause(hold); shade.classList.remove('on'); moving = false; return true;
  }
  let onGo = null, first = new URLSearchParams(location.search).get('room');      // test link: &room=local13, &room=check.small
  function ask(d) {
    if (near === d || (near?.run && d?.run && near.name === d.name)) { near = d; return; } near = d; button.hidden = !d;
    button.classList.toggle('shut', !!d && !(d.run && !d.door) && !!d.id && !d.open); if (d) button.firstChild.textContent = d.id || d.run ? (d.run && !d.door ? d.name : d.open ? 'Go in: ' + d.name : d.closed || 'The door is closed') : 'Go outside';
  }
  const use = () => { if (near?.run && !moving && (!near.door || near.open)) { const d = near; ask(null); G.moving = G.held = false; d.run(); return true; } if (near && !moving && (near.open || !near.id)) { go(near.id || null); return true; } return false; };
  button.onclick = e => { e.stopPropagation(); use(); }; button.onpointerdown = e => e.stopPropagation();
  addEventListener('keydown', e => { if (e.key !== 'Enter' || e.repeat || !near || !G.running || e.target.closest?.('input,textarea,button,[contenteditable]') || document.querySelector('dialog[open],#inv.open')) return; if (use()) e.preventDefault(); });

  return {
    list: rooms, spaces, go, change, redress() { if (here) dress(here); }, use, ask: fetchRoom,
    get here() { return here; }, get moving() { return moving; }, get near() { return near; },
    set onGo(f) { onGo = f; },
    room: id => rooms.get(id), node: (id, name) => rooms.get(id)?.root?.getObjectByName(name) || null,
    play(id, clip) { const a = rooms.get(id)?.clips[clip]; if (!a) return false; a.reset().play(); return true; },
    // a part of a room that is only there while somebody looks at it (the ceiling of the Count House): piece('countHouse','count_ceiling',true), piece(null) = away with all of them
    async piece(id, name, on) {
      if (!id) { for (const o of extra.values()) o.visible = false; return; } let o = extra.get(name);
      if (!o) { extra.set(name, o = new THREE.Group()); const r = rooms.get(id); o.position.set(r.x, 0, r.z); world.add(o); try { o.add((await loadPiece(name)).make()); } catch (e) { console.warn('room part ' + name + ':', e.message); } } o.visible = on; },
    // something to do in a room: { at: [x, z], name: 'Play Nine Lamps', run() }
    offer(room, o) { offers.push({ room, ...o }); }, set focus(f) { focus = f; }, get focus() { return focus; },
    frame(dt) { here?.mixer?.update(dt); const v = here?.info?.veil; if (v && here.root) { const on = player.position.z - here.z > v.north || Math.abs(player.position.x - here.x) > v.wide; for (const n of v.nodes) { const o = here.root.getObjectByName(n); if (o) o.visible = on && !here.gone?.has(n); } } },                 // every drawn frame, also while the game holds its breath
    // busy = a talk or a fight: nobody is asked about doors then
    update(dt, busy) {
      if (first && G.running && G.hero) { const id = first; first = null; if (rooms.get(id)?.start) { rooms.get(id).start(); return; } go(rooms.has(id) ? id : null); return; }
      const { x, z } = player.position; wait -= dt;
      const at = spaces.at(x, z); if (!moving && (at?.id || null) !== (here?.id || null)) { if (at) fetchRoom(rooms.get(at.id)).then(() => { if (spaces.at(player.position.x, player.position.z)?.id === at.id) dress(rooms.get(at.id)); }).catch(() => {}); else dress(null); }   // carried here by something else
      if (here) {
        const [a, b] = here.inner, d = Math.hypot(x - a, z - b); let o = d < 1.7 && here.door ? here.exit ||= { id: null } : null;
        if (!o) { let m = 9; for (const q of offers) if (q.room === here.id) { if (q.find) { const f = q.find(x, z); if (f && f.d < m) { m = f.d; o = f.offer; } continue; } const e = Math.hypot(x - q.at[0], z - q.at[1]); if (e < (q.r || 1.5) && e < m) { m = e; o = q; } } }
        ask(!busy && !moving && wait < 0 ? o : null); return;
      }
      let best = null, least = NEAR;
      for (const r of rooms.values()) { if (!r.door || r.below) continue; const d = Math.hypot(x - r.door[0], z - r.door[1]); if (d < FETCH && !r.asked) fetchRoom(r).catch(() => {}); if (d < least) { least = d; best = r; } }
      if (best) best.open = opens(best); ask(!busy && !moving && wait < 0 && best && (best.open || best.closed) ? best : null);
    },
    // the camera's spot, leaning toward the middle of the room so that nobody looks at the dark outside
    sway(p) {
      if (!here) return; const { x, z } = player.position;
      if (focus) { const k = focus.near; p.set(focus.x + (p.x - x) * k + (focus.side ?? 2.1), p.y * k, focus.z + (p.z - z) * k); return; }     // sitting at a table: closer, and to the left of the panel
      p.x += (here.x - x) * .5; p.z += Math.max(-2.4, (here.z + .6 - z) * (here.lean && z < here.z ? here.lean : .42)); },      // never so far that he stands behind his own skill bar
    // where to walk when the goal is on the other side of a door
    toward([gx, gz]) { const g = spaces.at(gx, gz), h = spaces.at(player.position.x, player.position.z); return g?.id === h?.id ? [gx, gz] : h?.dungeon ? [player.position.x, player.position.z] : h ? rooms.get(h.id).inner : g.door || rooms.get('check.counter').door; },
    reset() { shade.classList.remove('on'); moving = false; if (here) dress(null); ask(null); focus = null; },
  };
}
