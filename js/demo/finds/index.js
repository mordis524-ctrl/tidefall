// DEMO: things to find in the Vale (data: js/data/demo/finds.js, one file per find in this folder).
// A find file exports  make(env,site) -> {
//   root            its body, already standing at site.at (the engine puts it in the scene once, hidden, so it is drawn behind the loading screen)
//   update(t,dt,{found,d,x,z}) -> true the moment it is found.  d = meters to the hero, x,z = the hero as seen from site.at
//   settle()        it was found on an earlier visit: stand in the found state right away
//   solid           [{x,z,r}] what the hero cannot walk through (world meters), may be left out
//   click(p) -> true   he clicked the ground point p and the find takes the click, may be left out
//   prop {x,z,r,hit()}   something a bolt or an ability can hit (js/abilityEngine.js).  over(x,z) -> true   a shot may cross this spot
//   frame(cam), restore(cam)   the camera for a moment, may be left out }
// env = the kit of js/demo/vale.js and: bits, say, sound, hit(fn(flies)) (he struck; flies = a bolt or an ability is on its way and will hit `prop` by itself), still() (seconds he has been standing still), local(x,z)
import {NEW} from '../../data/newLooks.js';
import {FINDS} from '../../data/demo/finds.js';
import {DYES} from '../../data/dyes.js';
import {unlockDye} from '../../looks/heroLooks.js';
import {owns,petState} from '../../pets/eggs.js';
import {demoSfx} from '../../audio/demoSounds.js';
import * as T from 'three';
import {glowTex,toonOf} from '../../core.js';
import {bitPool,voices} from './tools.js';
import {findCard} from './card.js';
import {make as door} from './door.js';
import {make as cat} from './cat.js';
import {make as egg} from './egg.js';
import {make as race} from './race.js';
import {make as wedding} from './wedding.js';
import {make as rod} from './rod.js';
import {make as bell} from './bell.js';
import {make as hat} from './hat.js';
import {make as frog} from './frog.js';
import {make as well} from './well.js';

const MAKERS={door,cat,egg,race,wedding,rod,bell,hat,frog,well};
let game=null;import('../../game/index.js').then(m=>{game=m;});     // the hero's own attack; the game is still being built when this file loads
const FLY=new Set(['projectileSplash','lineProjectile','groundPulseDamage']);   // these reach `prop` by themselves; every other ability counts like a swing
const NEAR=45,card=findCard();
// The one moment for everything that is found in the demo. site = {name, line, got?, letter?}
export function showFound(site){card.show(site);}

export function createFinds(kit){
  const {scene,player,circles,st}=kit,bits=bitPool(scene),talk=voices(),struck=new Set();
  let still=0,lx=0,lz=0,wasSwing=0,wasSpin=0,cds={},tick=0;
  const env={...kit,bits,say:talk.say.bind(talk),hush:()=>talk.hush(),get talking(){return talk.busy;},sound:demoSfx,
    hit(f){struck.add(f);},
    danger:(r=13)=>kit.enemies.some(e=>!e.dead&&!e.calm&&Math.hypot(e.g.position.x-player.position.x,e.g.position.z-player.position.z)<r),   // somebody near is fighting
    still:()=>still,
    solid(c){if(!circles.includes(c))circles.push(c);},open(c){const i=circles.indexOf(c);if(i>=0)circles.splice(i,1);},
    // swing at something that is not an enemy
    // swing at something that is not an enemy; the classes that shoot, shoot
    shoots:()=>!!game?.basicAttack().bolt,
    swing(x,z){
      if(st.atkCd>0)return;const B=game?.basicAttack();player.rotation.y=Math.atan2(x-player.position.x,z-player.position.z);st.swing=.25;if(B)st.atkCd=B.intervalSeconds;
      if(B?.bolt)game.engine.cast({effect:'projectileSplash',basic:true,...B.bolt,rangeM:B.hitRangeM+2,damageMultiplier:B.damageMultiplier},{x:player.position.x,z:player.position.z,dmg:st.dmg,level:1},{x,z});else kit.sfx('swing');
    },
    stop(){kit.game.G.moving=kit.game.G.held=false;st.target=null;}};
  const live=[];
  for(const site of FINDS){
    if(!MAKERS[site.id])continue;
    let part;try{part=MAKERS[site.id](env,site);}catch(e){console.error('find',site.id,e);continue;}
    part.root.visible=false;scene.add(part.root);for(const c of part.solid||[])circles.push(c);live.push({site,part,known:false});
  }
  const has=s=>kit.has(s.id);
  // the gift: what is in site.gift falls out of the treasure code, the rest is given here. `got` = the line that says what it was
  function give(site){
    const h=kit.hero(),{x,z}=player.position;let got=site.got||'';
    if(site.egg){const fresh=h&&!owns(h,site.egg);if(fresh)petState(h).eggs.push(site.egg);else{kit.reward({gold:[20,30],coins:5,stones:1},x,z);got=site.gotElse||'';}}
    if(site.dye){const fresh=h&&unlockDye(h,site.dye);if(fresh)got='New dye: '+DYES[site.dye].name;else{kit.reward({gold:[20,30],coins:5,stones:1},x,z);got=NEW.noStones?'Some coins':'A Tidestone';}}
    if(site.weapon)kit.weapon(site.weapon,Math.max(1,st.lvl),x+(site.weaponAt?.[0]??0),z+(site.weaponAt?.[1]??1.4));
    kit.save();return got;
  }
  // somebody struck: a swing, a spin, or any ability that starts to cool down
  function watchHands(){
    const swung=st.swing>wasSwing+.05;let hit=swung||st.spin>0&&!wasSpin,flies=swung&&env.shoots();
    for(const k of ['Q','W','E','R']){const v=st.cd?.[k]||0;if(v>(cds[k]||0)+.2){hit=true;flies=FLY.has(game?.G.kit?.[k]?.effect);}cds[k]=v;}
    wasSwing=st.swing;wasSpin=st.spin>0;if(hit)for(const f of struck)f(flies);
  }
  function update(t,dt){
    const {x,z}=player.position;tick++;
    still=Math.hypot(x-lx,z-lz)>.02||st.dodge||st.jump||st.swing>0||st.spin>0?0:still+dt;lx=x;lz=z;
    watchHands();
    for(const l of live){
      const {site,part}=l,dx=x-site.at[0],dz=z-site.at[1],d=Math.hypot(dx,dz),near=d<(site.near||NEAR);
      if(part.root.visible!==near)part.root.visible=near;
      if(!near)continue;
      const found=has(site);
      if(found&&!l.known){l.known=true;part.settle?.();}
      if(!found&&l.known){l.known=false;}
      const won=part.update(t,dt,{found,d,x:dx,z:dz});   // true, or {line} when it went differently
      if(won&&!found){
        l.known=true;const got=give(site);kit.found(site);showFound({...site,...(won===true?{}:won),got});demoSfx('found');
      }
    }
    bits.update(dt);talk.update(dt);card.update(dt);
  }
  globalThis.tfFinds={live,show:showFound,env};
  // Drawn once behind the loading screen (js/game/warmFight.js): many of one thing, then one thing with a picture on it, both throwing a shadow.
  // three.js picks the paint for shadows again only when the kind of thing changes, so this pair is what the hero's own weapon needs later.
  function warm(){
    const g=new T.BoxGeometry(),many=new T.InstancedMesh(g,toonOf(new T.MeshStandardMaterial()),1);many.setMatrixAt(0,new T.Matrix4());
    const one=new T.Mesh(g,toonOf(new T.MeshStandardMaterial({map:glowTex,side:T.DoubleSide})));many.castShadow=one.castShadow=true;if(!NEW.demoFix)return [many,one];
    // and the same pair seen from its front only: the shadow of Lookout Hill
    const more=many.clone(),front=new T.Mesh(g,toonOf(new T.MeshStandardMaterial({map:glowTex})));more.castShadow=front.castShadow=true;return [many,one,more,front];
  }
  return {
    warm,update,reset(){bits.clear();talk.hush();for(const l of live)l.part.reset?.();},
    props:()=>live.filter(l=>l.part.prop&&l.part.root.visible).map(({part:{prop:q}})=>({ref:q,x:q.x,z:q.z,r:q.r})),over:(x,z)=>live.some(l=>l.part.root.visible&&l.part.over?.(x,z)),
    clickAt:p=>!!p&&!st.dead&&!kit.enemies.some(e=>!e.dead&&Math.hypot(e.g.position.x-p.x,e.g.position.z-p.z)<1.7)&&live.some(l=>l.part.root.visible&&l.part.click?.(p)),
    frame(c){for(const l of live)if(l.part.root.visible)l.part.frame?.(c);},restore(c){for(const l of live)l.part.restore?.(c);},
    pins:()=>FINDS.filter(has).map(({at,name,pin})=>({at:pin||at,name}))
  };
}
