// THE FILM BODY: a copy of the hero as he looks right now (his colors, his build), with a face that moves, that plays one written-down movement from beginning to end. In play he stays who he is; in a film
// he is hidden and this one stands in his place. Movements: assets/films/*.json, made in Blender by tools/films/. Hair and collar swing by themselves as always (js/looks/flow.js).
//   const f = createFilmBody({ player, heroModel });   f.ready(name)   f.begin(name)   f.at(seconds)   f.end()
//   f.track('rod')  -> [x, y, z, qx, qy, qz, qw] of a thing in his hands at that moment, in the hero's own space (x = his left, z = ahead)      f.point('RightHand', vector)
import * as THREE from 'three';
import { spawnModel } from '../models.js';
import { faceReady, filmFace } from './filmFace.js';
import { FACE } from '../data/films/nolanFace.js';
import { NEW } from '../data/newLooks.js';

const FACES = NEW.newNolan ? {} : { heroNolan: FACE }, clips = new Map(), LOOK = ['x', 'y', 'lid', 'low', 'open', 'smile', 'brow', 'frown', 'round'], a = new THREE.Quaternion(), b = new THREE.Quaternion();
const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
function load(name) { if (!clips.has(name)) { const e = { clip: null }; clips.set(name, e); fetch(new URL(`../../assets/films/${name}.json`, import.meta.url)).then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(j => { e.clip = { ...j, q: new Int16Array(raw(j.q)), hips: new Float32Array(raw(j.hips)), face: new Float32Array(raw(j.face)), things: Object.fromEntries(Object.entries(j.things || {}).map(([k, v]) => [k, new Float32Array(raw(v))])) }; }).catch(x => console.warn('film', name, x.message)); } return clips.get(name).clip; }
export function createFilmBody({ player, heroModel }) {
  let body = null, of = null, look = null, face = null, bones = null, all = null, now = null, t = 0, on = false, pic = false; faceReady(FACE).then(() => { pic = true; });
  // the copy, made anew when he has changed his colors
  function make() {
    const his = heroModel.body, F = FACES[heroModel.modelKey]; if (!his || !F || !pic) return false; let skin = null; his.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol) skin ??= o; }); if (!skin) return false; if (body && of === his && look === skin.material) return true;
    const mdl = spawnModel(heroModel.modelKey); if (!mdl) return false; if (body) player.remove(body); of = his; look = skin.material; body = mdl.body; body.name = 'film:body'; body.visible = on; all = {};
    body.traverse(o => { if (o.isBone) all[o.name.replace('mixamorig', '')] = o; if (o.isSkinnedMesh) { o.material = look; o.frustumCulled = false; o.castShadow = true; face = filmFace(o, F); } }); player.add(body); bones = null; return true;
  }
  const put = (L, i, k, f, out) => { a.fromArray(L, (i * bones.length + k) * 4).normalize(); b.fromArray(L, (Math.min(now.n - 1, i + 1) * bones.length + k) * 4).normalize(); return out.copy(a).slerp(b, f); };
  const me = {
    get on() { return on; }, get nobody() { return !!heroModel.body && !FACES[heroModel.modelKey]; }/* this hero has no film face: no film */, get body() { return body; }, get face() { return face; }, get bones() { return all; }, ready: name => (load(name), make() && !!load(name)), get long() { return now ? (now.n - 1) / now.fps : 0; }, clip: load, forget(n) { clips.delete(n); },
    begin(name) { if (!me.ready(name)) return false; now = load(name); bones = now.bones.map(n => all[n]); on = true; body.visible = true; me.at(0); return true; },
    // he is hidden as long as the film runs. Every picture, because the game shows him again
    at(s) {
      if (!on) return; t = Math.max(0, Math.min(me.long, s)); of.visible = false; const f = t * now.fps, i = Math.min(now.n - 1, Math.floor(f)), k = f - i; bones.forEach((o, n) => { if (o) put(now.q, i, n, k, o.quaternion); });
      const j = Math.min(now.n - 1, i + 1), mix = (L, w, c) => L[i * w + c] + (L[j * w + c] - L[i * w + c]) * k; all.Hips.position.set(mix(now.hips, 3, 0), mix(now.hips, 3, 1), mix(now.hips, 3, 2)); const g = {}; LOOK.forEach((n, c) => { g[n] = mix(now.face, LOOK.length, c); }); face.set(g);
    },
    track(name, out = []) { const L = now?.things[name]; if (!L) return null; const f = t * now.fps, i = Math.min(now.n - 1, Math.floor(f)), j = Math.min(now.n - 1, i + 1), k = f - i; for (let c = 0; c < 3; c++) out[c] = L[i * 7 + c] + (L[j * 7 + c] - L[i * 7 + c]) * k; a.fromArray(L, i * 7 + 3).slerp(b.fromArray(L, j * 7 + 3), k).toArray(out, 3); return out; },
    point(n, out) { return all[n].getWorldPosition(out); },
    end() { if (!on) return; on = false; now = null; body.visible = false; of.visible = true; },
  };
  return me;
}
