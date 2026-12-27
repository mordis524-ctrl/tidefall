// The hero in the world: the stand-in body, the real model, class looks, the close-up stage and weapon looks.
import { GLASS } from '../hud/glassTide.js';
import { createPond } from '../hud/pondStage.js';
import { createHero } from '../heroModel.js';
import { openClassMaster } from '../menus.js';
import { createHeroStage } from '../heroStage.js';
import { createWeaponLooks } from '../stones/weaponLooks.js';
import { camera, glowMat, glowTex, outline, renderer, scene } from '../core.js';
import { sfx } from '../audio.js';
import * as THREE from 'three';
import { ZONE, circles, groundY } from '../world.js';
import { createLooksGame } from '../looks/looksGame.js';
import { toast } from './index.js';

// ================= player =================
export const player=new THREE.Group();
scene.add(player);
const steel=new THREE.MeshStandardMaterial({color:'#9fb0c8',metalness:.7,roughness:.3});
const gold=new THREE.MeshStandardMaterial({color:'#e0a83a',metalness:.8,roughness:.3});
export const P={};
{const body=new THREE.Mesh(new THREE.CapsuleGeometry(.36,.6,6,14),steel);body.position.y=1.05;player.add(body);P.body=body;
  const belt=new THREE.Mesh(new THREE.TorusGeometry(.37,.06,6,18),gold);belt.rotation.x=Math.PI/2;belt.position.y=.82;player.add(belt);P.belt=belt;
  const head=new THREE.Mesh(new THREE.SphereGeometry(.27,16,12),steel);head.position.y=1.76;player.add(head);
  const crest=new THREE.Mesh(new THREE.BoxGeometry(.06,.25,.45),new THREE.MeshStandardMaterial({color:'#d43a4a'}));crest.position.y=2.02;player.add(crest);P.crest=crest;
  const visor=new THREE.Mesh(new THREE.BoxGeometry(.3,.05,.1),glowMat(.6,1.9,2.5));visor.position.set(0,1.77,.24);player.add(visor);
  for(const s of [-1,1]){const pad=new THREE.Mesh(new THREE.SphereGeometry(.24,12,8),gold);pad.scale.set(1.2,.8,1.1);pad.position.set(.42*s,1.47,0);player.add(pad);}
  const cape=new THREE.Mesh(new THREE.PlaneGeometry(.85,1.25,4,6).translate(0,-.62,0),new THREE.MeshStandardMaterial({color:'#c0304a',roughness:.8,side:THREE.DoubleSide}));cape.position.set(0,1.55,-.32);player.add(cape);P.cape=cape;
  for(const s of [-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.11,.09,.6,8),new THREE.MeshStandardMaterial({color:'#2d3a5a'}));leg.geometry.translate(0,-.3,0);leg.position.set(.15*s,.62,0);player.add(leg);P[s<0?'legL':'legR']=leg;}
  const arm=new THREE.Group();arm.position.set(.5,1.25,.05);player.add(arm);P.arm=arm;
  const sword=new THREE.Group();const blade=new THREE.Mesh(new THREE.BoxGeometry(.1,1.3,.03),glowMat(.7,1.9,2.6));blade.position.y=.7;sword.add(blade);
  sword.add(new THREE.Mesh(new THREE.BoxGeometry(.36,.06,.08),gold));sword.rotation.set(.9,0,-.2);sword.position.set(0,-.25,.1);arm.add(sword);
  player.traverse(o=>{if(o.isMesh)o.castShadow=true;});outline(player,.06);
  const ring=new THREE.Mesh(new THREE.RingGeometry(.58,.7,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#6fe0ff',transparent:true,opacity:.6,depthWrite:false}));ring.position.y=.04;ring.userData.keep=true;ring.name='footRing';if(!ZONE.deep)player.add(ring);/* NEWKEEP: alone he needs no circle, it hung down over the steps (the owner, Dec 26). That Keep is always played alone */
  const pl=new THREE.PointLight('#7fdcff',3,4,2);pl.position.set(.5,1.4,.4);player.add(pl);}
// The Meshy hero model (hides the code-built hero above once it has loaded).
export const heroModel=createHero(player);
export const looks=createLooksGame({scene,texture:glowTex,player,heroModel,sfx,toast:m=>toast(m),zone:ZONE,groundY,circles,talk:()=>openClassMaster()});   // LOOKS:
export const stuck={t:0,want:0,x:0,z:0};   // STUCK: see the hero movement update
// Close-up hero view for character creation (and later the inventory): see js/heroStage.js.
const pond=GLASS?createPond():null;   // GLASS TIDE: the Bag's hero stands on a lily pad in a night pond
export const stage=createHeroStage({scene,camera,target:player,renderer,scenery:pond});
if(pond)setTimeout(pond.fetchArt,6000);
export const weaponLooks=createWeaponLooks({scene,heroModel,player,sfx});
globalThis.tfWeaponLooks=weaponLooks;   // STONEFX: stoneword looks on the held weapon (js/stones/weaponLooks.js)
