// Mouse and keyboard: click to move, hold to attack, zoom, ability keys, menu keys.
import { uiOnly } from '../photo/ui.js';   // PHOTO: never in a saved picture
import { SCHEMES } from '../data/controls.js';
import { isWasd } from '../controls/scheme.js';
import { graphicsKey } from '../graphics/preferences.js';
import { menuOpen, openPause } from '../menus.js';
import { $, camera, renderer, scene } from '../core.js';
import { MODELS } from '../models.js';
import { cycleVolume } from '../audio.js';
import { startCursor } from '../ui/cursor.js';
import { NEW } from '../data/newLooks.js';
import * as THREE from 'three';
import { pick, raise } from '../land/lift.js';   // LAND: the mouse on hills
import { ZONE, groundY } from '../world.js';
import { coop } from '../coop/state.js';   // CO-OP
import { EDITING, G, HUB_KEYS, bossChest, butterfly, cast, drink, enemies, hubKey, inv, looks, player, sndLabel, st, toast, 
  folk, toggleInv, wasdKey, wasdPress } from './index.js';

// ================= input =================
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),gplane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();
export const moveTo=new THREE.Vector3().copy(player.position);
export let steer=null;
export const dropSteer=()=>{steer=null;};   // WASD: switching modes
export const aim=new THREE.Vector3();
export let hasAim=false;
export function ground(e){ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const high=pick(ray.ray,hit);if(high!==undefined)return high;/* LAND: hills */
  gplane.constant=0;if(!ray.ray.intersectPlane(gplane,hit))return null;
  if(ZONE.relief)for(let i=0;i<5;i++){gplane.constant=-groundY(hit.x,hit.z);if(!ray.ray.intersectPlane(gplane,hit))return null;}   // ISLAND: hills and a low beach, so find the spot the cursor is really on
  return hit;}
export const marker=uiOnly(new THREE.Mesh(new THREE.RingGeometry(.3,.42,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#bff0ff',transparent:true,opacity:0,depthWrite:false})));
marker.position.y=.06;
scene.add(marker);
export function nearestTo(p,r){let best=null,bd=r;for(const e of enemies){if(e.dead||e.spawn<1||e.peace/* PEACE */)continue;const d=Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z);if(d<bd){bd=d;best=e;}}return best;}
export function pickEnemy(p){let best=null,bd=1.4;for(const e of enemies){if(e.dead||e.peace)continue;const d=Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z);if(d<bd){bd=d;best=e;}}return best||pickCalm();}
// PEACE: only if nobody hostile is there. Anywhere on its body, because it is tall and slow
function pickCalm(){let best=null,bd=1;for(const e of enemies){if(e.dead||!e.peace)continue;const {x,z}=e.g.position,y=e.g.position.y+raise(x,z),h=e.def.tall||2,w=.3+.42*(e.def.size||1);const k=ray.ray.distanceSqToSegment(foot.set(x,y+.3,z),crown.set(x,y+h*.8,z))/(w*w);if(k<bd){bd=k;best=e;}}return best;}
// NEW LOOKS: the tall bosses can be clicked anywhere on the body, not only at their feet
const foot=new THREE.Vector3(),crown=new THREE.Vector3();
function pickTall(){let best=null,bd=1;for(const e of enemies){if(e.dead||!e.def?.sculpt)continue;const h=e.def.sculpt.tall/* OPENING */||MODELS[e.def.model]?.height||4,{x,z}=e.g.position,y=e.g.position.y+raise(x,z)/* LAND: */;
  const k=ray.ray.distanceSqToSegment(foot.set(x,y+.5,z),crown.set(x,y+h*.8,z))/(e.def.sculpt.wide||h*.26)**2;if(k<bd){bd=k;best=e;}}return best;}
function press(e,first){if(!G.running)return;const p=ground(e);if(!p)return;aim.copy(p);hasAim=true;
  if(first)steer=null;   // STEER: set below, only when this press is about walking or fighting (not a chest or an NPC)
  if(first&&G.opening?.clickAt(ray.ray,e))return;   // OPENING
  if(first&&G.boatTrip?.clickAt(ray.ray))return;   // ISLAND: click Wendell's boat = walk over and talk to him
  if(first&&coop.on&&coop.clickAt(p))return;   // CO-OP: click a friend who is down = walk over and raise them
  if(first&&butterfly?.hitAt(e.clientX,e.clientY,camera))return;   // BUTTERFLY: a click on it only startles it
  if(first){const c=bossChest.clickAt(p);if(c){st.target=null;moveTo.set(c.x,0,c.z);G.moving=true;return;}}   // BOSSCHEST: click the chest = walk up and open it
  if(first&&G.demo?.clickAt(p,e))return;   // DEMO: people first
  if(first&&G.vale?.clickAt?.(p,e))return;   // LAND: click a person = walk over and talk
  if(first){if(looks.clickAt?.(e.clientX,e.clientY,camera,p)){const n=looks.npcSpot();st.target=null;moveTo.set(n.x,0,n.z);G.moving=true;return;}looks.cancelTalk?.();const shop=folk?.clickAt(e.clientX,e.clientY,camera,p);if(shop){st.target=null;moveTo.set(shop.x,0,shop.z);G.moving=true;return;}/* SHOPS */}   // LOOKS: click the Class Master = walk over and talk (bumping him does nothing)
  if(isWasd()){if(first)wasdPress(p);return;}   // WASD: a click fights or walks to a chest or villager, never to bare ground
  if(first){const en=pickEnemy(p)||pickTall();if(G.select?.first(en)){G.held=false;return;}/* PEACE: the first click only picks it */if(en){st.target=en;G.moving=false;steer={clientX:e.clientX,clientY:e.clientY};return;}}
  if(st.target&&!first)return;
  st.target=null;moveTo.copy(p);G.moving=true;steer={clientX:e.clientX,clientY:e.clientY};if(first){marker.position.x=p.x;marker.position.z=p.z;if(ZONE.relief)marker.position.y=groundY(p.x,p.z)+.06;marker.material.opacity=.9;marker.scale.setScalar(1);}}
const cv=renderer.domElement;
// WASD: the hero moves under a still mouse, so the aim point is worked out again from where the cursor is on screen.
let cursor=null;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse')cursor={clientX:e.clientX,clientY:e.clientY};},true);
export function refreshAim(){if(G.pad?.aim(aim))return;/* CONTROLLER */const p=cursor&&ground(cursor);if(p)aim.copy(p);}
export let zoom=1;
try{zoom=+localStorage.getItem('tf_zoom')||1;}catch(e){}
const setZoom=z=>{zoom=Math.min(1.7,Math.max(.55,z));try{localStorage.setItem('tf_zoom',zoom);}catch(e){}};
cv.addEventListener('wheel',e=>{e.preventDefault();if(EDITING)return;setZoom(zoom*(1+e.deltaY*.0012));},{passive:false});
// CURSOR (switch smallFixes): big and bright, a sword over an enemy, a bubble over somebody to talk to (js/ui/cursor.js)
if(NEW.smallFixes&&!EDITING)startCursor({canvas:cv,over(){if(!cursor||!G.running||!G.hero||st.dead)return null;const p=ground(cursor);if(!p)return null;
  if(G.demo?.quests?.under?.({x:p.x,z:p.z,sx:cursor.clientX,sy:cursor.clientY}))return 'talk';const e=pickEnemy(p)||pickTall();return e&&!(e.spawn<.5)?'foe':null;}});
const touches=new Map();
let pinchD=0;
cv.addEventListener('pointerdown',e=>{if(EDITING)return;touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){const [a,b]=[...touches.values()];pinchD=Math.hypot(a[0]-b[0],a[1]-b[1]);G.held=false;G.moving=false;return;}if(e.button===1&&coop.pointAt){e.preventDefault();coop.pointAt();return;}/* CO-OP: the middle button points at something */if(st.dead||(isWasd()&&e.button))return;/* WASD: left button only */G.held=true;cv.setPointerCapture(e.pointerId);press(e,true);});
cv.addEventListener('pointermove',e=>{if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY]);if(touches.size===2){const [a,b]=[...touches.values()];const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinchD>0)setZoom(zoom*pinchD/d);pinchD=d;return;}const p=ground(e);if(p){aim.copy(p);hasAim=e.pointerType==='mouse'||G.held;}if(steer&&G.held)steer={clientX:e.clientX,clientY:e.clientY};if(G.held&&!st.target)press(e,false);});
for(const ev of ['pointerup','pointercancel'])cv.addEventListener(ev,e=>{touches.delete(e.pointerId);if(touches.size<2)pinchD=0;G.held=false;});
const keyMap=SCHEMES.click.abilities;
addEventListener('keydown',e=>{if(EDITING||menuOpen()||$('treasure').open)return;const kl=e.key.toLowerCase();if(kl==='escape'){if(inv.classList.contains('open'))toggleInv(false);else if(G.running&&(!st.dead||coop.on))openPause();return;}if(G.running&&wasdKey(e))return;/* WASD */const hk=HUB_KEYS[kl];if(hk&&(G.running||inv.classList.contains('open'))){hubKey(hk);return;}if(!G.running)return;if(G.favors?.key(e))return;/* FAVORS: call someone, pick who comes */graphicsKey(e,toast);
  if(kl==='n'){cycleVolume();sndLabel();return;} // MAP: M opens the map
  if(e.key==='2'){drink();return;}const k=!isWasd()&&keyMap[e.key.toLowerCase()];if(k){e.preventDefault();cast(k);}});
for(const k of ['Q','W','E','R','S'])$('a'+k).addEventListener('click',()=>cast(k));
$('aP').addEventListener('click',()=>drink());
