// Camera, screen shake, post effects, resize.
import { graphics } from '../graphics/preferences.js';
import { lookFor } from '../data/zoneLooks.js';
import { OL_FULL, OL_WIDTH, R, camera, renderer, scene, sky } from '../core.js';
import * as THREE from 'three';
import { gamePost } from '../graphics/post.js';
import { ZONE } from '../world.js';
import { GLASS } from '../hud/glassTide.js';
import { BOSS_VIEW } from '../data/glassTide.js';
import { lookout } from '../island/lookout.js';   // ISLAND
import { G, bossScene, dungeon, editorTick, player, stage, zoom } from './index.js';

// ================= post =================
export const composer=gamePost(renderer,scene,camera,lookFor(ZONE));   // GRAPHICS
function onResize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);composer.setSize(innerWidth,innerHeight);}
addEventListener('resize',onResize);
export const camOff=new THREE.Vector3(),camPos=new THREE.Vector3(),dir=new THREE.Vector3();
// GLASS TIDE: while a boss stands up the screen, the camera steps back and looks a little further his way, so his face stays clear of the boss bar.
let room=0;
const bossView=()=>G.boss?.def.view?{...BOSS_VIEW,...G.boss.def.view}:BOSS_VIEW;   // a very tall boss brings his own numbers (def.view)
function bossRoom(dt){const b=G.boss,far=b&&!b.dead?player.position.z-b.g.position.z:0,V=bossView(),[a,z]=V.from,k=Math.min(1,Math.max(0,(far-a)/(z-a)));
  room+=(k*k*(3-2*k)-room)*(1-Math.exp(-dt*V.ease));return room;}
// Where the game's own camera wants to be right now: the boss scenes ease back to it (js/boss/entrance.js)
const camLook=new THREE.Vector3();
export function gameCam(){const own=G.open?.spot?.(camPos,camLook);if(own)return own;/* OPENCAM: a boss scene eases back behind the hero */const tall=innerHeight>innerWidth,p=player.position;camPos.set(p.x,(tall?18:12.5)*zoom,p.z+(tall?12.5:9.5)*zoom);return{pos:camPos,look:camLook.set(p.x,1,p.z)};}
// The follow camera (or an editor / close-up stage), screen shake, and outline width by distance.
export function updateCamera(dt){
  if(editorTick){editorTick(dt,G.t);}
  else if(G.opening?.camera(dt)){/* OPENING: through the hero's eyes */}
  else if(stage.update(dt)){/* hero creation close-up: the stage moves the camera and turns the hero */}
  else if(bossScene.camera(dt)){/* BOSS SCENES: the door, an entrance, a death */}
  else if(G.open?.camera(dt)){/* OPENCAM: behind the hero */}
  else{
  const portrait=innerHeight>innerWidth;camOff.set(0,(portrait?18:12.5)*zoom,(portrait?12.5:9.5)*zoom);
  if(G.vale)camOff.multiplyScalar(G.vale.frameScale(zoom)); // OPENWORLD: keep Orison and the safe bell in view
  if(G.demo?.closer)camOff.multiplyScalar(G.demo.closer(dt,camOff.length()/(15.7*zoom)));   // DEMO: closer while nobody is around to fight
  camPos.set(player.position.x,0,player.position.z).add(camOff);
  if(G.vale)camPos.z-=G.vale.lookout(); // OPENWORLD: see the crown from the approach road
  G.vale?.sway?.(camPos,camOff); // LAND: inside a room the camera leans toward its middle
  if(GLASS){const k=bossRoom(dt),V=bossView();if(k>.001){camPos.addScaledVector(camOff,(V.back-1)*k);camPos.z-=V.up*k;camOff.multiplyScalar(1+(V.back-1)*k);}}
  dungeon?.leanCamera?.(camPos,dt);   // DUNGEON MAPS: a look-out stone
  lookout(player,camPos,camOff,dt);   // ISLAND: the lighthouse against the sky
  if(!(Math.abs(camera.position.x+camera.position.y+camera.position.z)<1e6))camera.position.copy(camPos);   // a broken camera spot would stay broken forever (black world, working bars)
  camera.position.lerp(camPos,1-Math.exp(-dt*6));
  camera.lookAt(camera.position.x,camera.position.y-camOff.y+1,camera.position.z-camOff.z);}if(G.shake>0){camera.position.x+=R(-1,1)*G.shake*(graphics.reduceShake?0:.5);camera.position.y+=R(-1,1)*G.shake*(graphics.reduceShake?0:.5);G.shake=Math.max(0,G.shake-dt*1.5);}sky.position.copy(camera.position);
  // thinner hero outlines when the camera is close (gameplay distance keeps the full width)
  {const d=bossScene.focus?camera.position.distanceTo(bossScene.focus):camera.position.distanceTo(player.position);OL_WIDTH.value=OL_FULL*Math.min(1,Math.max(.5,(d-1.5)/7.5));}
}
