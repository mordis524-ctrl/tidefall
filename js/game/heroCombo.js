// The moment a close-up basic attack lands: damage, sparks, and the big hit of a combo (Gladiator, Champion).
import { attackScale } from '../data/creatorStats.js';
import { formOf } from '../data/classLines.js';
import { comboFor, landed, nextHit, tickStreak } from '../comboRules.js';
import { heldPivot } from '../stones/weaponLooks.js';
import { sfx } from '../audio.js';
import * as THREE from 'three';
import { groundY } from '../world.js';
import { strikes } from '../dualRules.js';   // DUAL
import { G, burst, damageEnemy, heroModel, marks, player, ringFx, st, visuals, warSwing } from './index.js';

// COMBO: rules in js/comboRules.js, numbers and colors in js/data/combos.js, drawing in js/fx/comboFx.js.
const heroCombo=()=>comboFor(formOf(G.hero).id);
export const hasCombo=()=>!!heroCombo();
export const bigNext=()=>!!nextHit(st.streak,heroCombo()).big;   // TWO HANDS: the big hit of a combo is always the overhead swing
export const tickCombo=dt=>tickStreak(st.streak,heroCombo(),dt);

// TWO HANDS: a two-handed weapon draws its own slash along its real path (js/fx/heavyTrail.js)
const slash=(pp,at)=>{if(!heroModel.two?.ready)visuals.strike(pp,at,1+Math.min(3,Math.floor(st.lvl/10)),warSwing());};

// The overhead swing comes down: a ring and sparks where the head of the weapon meets the ground, for the hero and for a friend's hero.
export function heavyLanding(at,color){const y=groundY(at.x,at.z);ringFx(at.x,at.z,.25,1.35,color,.32,y+.07);ringFx(at.x,at.z,.1,.8,'#fff6dc',.2,y+.09);burst(at.x,y+.15,at.z,new THREE.Color(color).multiplyScalar(1.3),9);}
heroModel.onLand=heavyLanding;

// One basic attack reaches enemy e. A hit that does no damage (a Warded elite's shield) neither counts nor uses up the big one.
// hand (DUAL) = 'right', 'left' or 'both': the first blow counts as the basic strike for Tidemarks, a second blade only cuts.
export function basicHit(e,hand){
  const combo=heroCombo(),hit=nextHit(st.streak,combo),pp=player.position,at=e.g.position;
  if(!hit.big)slash(pp,at);
  const blows=st.two&&hand?strikes(hand,st,hit.big):[{damage:st.dmg*(st.basicMul||1)}];
  const did=marks.strike(()=>damageEnemy(e,blows[0].damage*attackScale('basic')*hit.multiplier,pp,1.5,0,false,hit.big?combo.number:null,hit.big||hand==='both'?'heavy':'light'));   // TIDEMARKS: a basic strike
  if(blows[1]&&!e.dead)damageEnemy(e,blows[1].damage*attackScale('basic')*hit.multiplier,pp,.4,0,false,null,'light');   // DUAL: the left blade, at the same moment
  burst(at.x,1,at.z,new THREE.Color(1.6,2,2.6),5);
  if(did&&landed(st.streak,combo).ready){visuals.play('comboGlint',{origin:pp,actor:weaponTip,overrides:combo.glint});sfx('comboReady');}
  if(!hit.big)return;
  if(did){visuals.play('comboFinisher',{origin:pp,facing:Math.atan2(at.x-pp.x,at.z-pp.z),overrides:{...combo.look,target:{x:at.x,z:at.z}}});sfx('comboFinisher');}
  else slash(pp,at);
}

// COMBO: where the tip of the held weapon is right now (the twinkle rides on it).
const tip=new THREE.Vector3(),box=new THREE.Box3(),part=new THREE.Box3(),toPivot=new THREE.Matrix4(),inverse=new THREE.Matrix4();
// how high up its own axis the blade reaches
export function tipHeight(pivot){
  if(pivot.userData.comboTip===undefined){   // measured once per weapon model: the blade points up in its own space
    pivot.updateWorldMatrix(true,true);inverse.copy(pivot.matrixWorld).invert();box.makeEmpty();
    pivot.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;o.geometry.computeBoundingBox();
      box.union(part.copy(o.geometry.boundingBox).applyMatrix4(toPivot.multiplyMatrices(inverse,o.matrixWorld)));});
    pivot.userData.comboTip=box.isEmpty()?0:box.max.y*.85;}
  return pivot.userData.comboTip;}
const weaponTip={get position(){
  const pivot=heldPivot(heroModel.body);
  if(!pivot)return tip.copy(player.position).setY(player.position.y+1.6);
  return pivot.localToWorld(tip.set(0,tipHeight(pivot),0));}};
