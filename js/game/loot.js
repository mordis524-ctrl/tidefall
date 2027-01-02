// Things on the ground: weapons, potions, coins, and drinking a potion.
import { $, glowTex, outline, scene, toonRamp } from '../core.js';
import { sfx } from '../audio.js';
import { bonus } from '../pets/petBonuses.js';
import { soulBonus } from '../souls/soulState.js';
import * as THREE from 'three';
import { groundY } from '../world.js';
import { RAR } from '../data/items.js';
import { TREASURE } from '../data/treasure.js';
import { NEW } from '../data/newLooks.js';   // KEEPDEMO
import { coop } from '../coop/state.js';   // CO-OP
import { G, hideTip, marks, moveTo, num, player, renderInv, showTip, st, stones, toast, visuals } from './index.js';
import { roundUp } from '../roundUp.js';

// gLoot loot
export const gLoot=[];
const lootL=$('lootL');
export function dropItem(it,x,z,quiet){if(!quiet)sfx(['rare','epic','legendary'].includes(it.rar)?'lootRare':'loot');/* RARES: quiet = the caller plays its own sound */const col=new THREE.Color(RAR[it.rar].c);const g=new THREE.Group();
  const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.22),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(1.8),toneMapped:false}));gem.position.y=.45;g.add(gem);
  const tall=it.rar==='common'?1.6:it.rar==='magic'?3:5.5;
  const beam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.3,tall,10,1,true),new THREE.MeshBasicMaterial({color:col.clone().multiplyScalar(1.5),transparent:true,opacity:.45,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide}));
  beam.position.y=tall/2;g.add(beam);g.position.set(x,groundY(x,z),z);scene.add(g);
  const l=document.createElement('div');l.className='loot';l.textContent=it.name;l.style.color=RAR[it.rar].c;l.style.borderColor=RAR[it.rar].c;lootL.appendChild(l);
  const gi={it,g,gem,beam,l};l.addEventListener('pointerdown',e=>{e.stopPropagation();if(st.dead)return;st.pick=gi;st.target=null;moveTo.set(g.position.x,0,g.position.z);G.moving=true;});
  l.addEventListener('pointerenter',e=>showTip(it,e,true));l.addEventListener('pointerleave',hideTip);gLoot.push(gi);return gi;}   // RARES: returns the ground item
export function removeGround(gi){scene.remove(gi.g);gi.g.traverse(o=>{o.geometry?.dispose();o.material?.dispose();});gi.l.remove();gLoot.splice(gLoot.indexOf(gi),1);}
export function pickUp(gi){if(gi.take)return gi.take();/* NEWKEEP: what a boss dropped (js/game/bossSpoils.js) */if(st.inv.length>=TREASURE.bagSize){toast('Bag is full');st.pick=null;return;}sfx('itemNew|pickup');if(!G.bossBeaten)G.run.items.push(gi.it);st.inv.push(gi.it);if(coop.on)coop.found(gi.it);removeGround(gi);st.pick=null;num(gi.it.name,player.position,'gold');renderInv();hideTip();}
// Gear no longer drops from enemies: every piece comes from the boss treasure at the end of the run.
export function maybeDropItem(){st.kills++;if(!G.bossBeaten)G.run.kills++;}
export const pots=[];
const potM=new THREE.MeshToonMaterial({color:'#e8364f',gradientMap:toonRamp,emissive:'#5a0010'}),corkM=new THREE.MeshToonMaterial({color:'#b88a5a',gradientMap:toonRamp});
const potG=new THREE.SphereGeometry(.22,14,10),neckG=new THREE.CylinderGeometry(.07,.09,.18,8),corkG=new THREE.CylinderGeometry(.08,.08,.08,8);
export function dropPotion(x,z){const g=new THREE.Group();const b=new THREE.Mesh(potG,potM);g.add(b);const n=new THREE.Mesh(neckG,potM);n.position.y=.24;g.add(n);const c=new THREE.Mesh(corkG,corkM);c.position.y=.36;g.add(c);
  outline(g,.03);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:'#ff4a6a',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(1.2,1.2,1);g.add(sp);
  g.position.set(x,.5,z);scene.add(g);pots.push({g,t:0});}
export const potionHeal=()=>roundUp(st.maxHp*.4*(1+bonus('healingReceived')+stones.stat('heal')+soulBonus('healing')+(st.healBonus||0)));   // STONES: Bloom · SOULS: healing · BALANCE: class healing · ABILITY TIP shows it too
export function drink(){if(st.dead||st.pots<=0||st.potCd>0||st.hp>=st.maxHp)return;sfx('potion');st.pots--;st.potCd=1;const h=potionHeal();
 st.hp=Math.min(st.maxHp,st.hp+h);
  marks.onDrink();G.run.drinks=(G.run.drinks||0)+1;num('+'+h,player.position,'heal');visuals.cast('2',player);updPots();}
export function updPots(){$('potN').textContent=st.pots;}
export const coins=[];
const coinG=new THREE.CylinderGeometry(.18,.18,.06,12),coinM=new THREE.MeshToonMaterial({color:'#ffc650',gradientMap:toonRamp,emissive:'#6a4500'});
export function dropGold(x,z,v){if(NEW.keepDemo)return;/* KEEPDEMO: nothing to buy there */const m=new THREE.Mesh(coinG,coinM);m.rotation.x=Math.PI/2;m.position.set(x,.5,z);scene.add(m);coins.push({m,v,t:0,vy:3});}
