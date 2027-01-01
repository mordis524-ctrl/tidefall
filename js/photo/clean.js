// A CLEAN PICTURE: takes everything that is a sign for the player out of the 3D scene, and puts it back after.
//   const back = clean({ scene, enemies, player }); draw(); back();
// What it finds: things marked with uiOnly() or userData.ui (js/photo/ui.js), names and bars over enemies, rings under elites and the colored rim around them, the warnings on the ground,
// aim lines, and the trick that lets the hero show through things in front of him. Attacks, shots, sparks and smoke stay.
import * as THREE from 'three';
import { LIVE_MARKS } from '../fx/giantFx.js';
import { notInPictures, plainInk } from './ui.js';

const off = [];
const hide = o => { if (o && o.visible) { o.visible = false; off.push(o); } };
const inks = [];          // the colored rim around an elite looks like something is selected: the ordinary ink line instead
const back = () => { for (const o of off) o.visible = true; off.length = 0; for (let i = 0; i < inks.length; i += 2) inks[i].material = inks[i + 1]; inks.length = 0; };
// the glow behind an elite is light and adds up; a name or a bar is painted over the picture
const sign = o => o.isSprite && o.material.blending !== THREE.AdditiveBlending;
export function clean({ scene, enemies, player }) {
  back();
  for (const o of notInPictures) hide(o);
  for (const o of scene.children) { if (o.userData.ui) hide(o); for (const c of o.children) if (c.userData.ui) hide(c); }
  for (const e of enemies) { for (const c of e.g.children) if (sign(c)) hide(c); hide(e.elite?.ring); hide(e.aimM); if (e.elite || e.rare) e.g.traverse(o => { const ink = plainInk.get(o); if (ink && ink !== o.material) { inks.push(o, o.material); o.material = ink; } }); }
  for (const list of LIVE_MARKS) for (const m of list) hide(m.mesh);
  player.traverse(o => { if (o.userData.heroMark) hide(o); });
  return back;
}
