import * as T from 'three';
import {enemyStats,enemyLevel} from '../scaling.js';
import {lacquer as p} from '../data/larkglass.js';
import {OLD_LOOKS} from '../data/enemies.js';
import {NEW,NEW_BOSS,NEW_GUARD} from '../data/newLooks.js';

// The original type keeps soul and egg rewards working. Named foes have their
// own stats and palette, and never roll a second elite or rare modifier.
export function localStats(types,spec,heroLevel){
  const look=spec.look==='guard'?NEW.castleGuards&&NEW_GUARD[spec.base]:NEW[spec.look]&&NEW_BOSS[spec.look];   // NEW LOOKS: its own model, painted, so no color tint
  const base=look?types[spec.base]:OLD_LOOKS[spec.base]||types[spec.base],level=spec.level??enemyLevel(heroLevel,'bellwake');
  const def={...base,named:true,hp:spec.hp??base.hp,dmg:spec.dmg??base.dmg,xp:spec.xp??base.xp};
  return {...def,...enemyStats(def,level,'normal',3),name:spec.name,size:spec.size??base.size,
    kbMul:spec.size?0:base.kbMul,tint:{color:spec.color,glow:{color:spec.color,strength:.58,pulse:.5,lo:.6,hi:1,rim:.38}},...(look||{})};
}
export function named(env,spec,at=spec.at){
  const def=localStats(env.types,spec,env.st.lvl);
  const e=env.local(spec.base,...at,def);
  if(spec.scale&&!def.sculpt){
    e.mdl?.body.scale.setScalar(spec.scale);
    for(const m of e.g.children)if(m.isSprite)m.position.y*=spec.scale;
  }
  const cv=document.createElement('canvas');cv.width=512;cv.height=64;
  const g=cv.getContext('2d'),name=(spec.level?'Lv '+def.level+'  ·  ':'')+spec.name;
  g.fillStyle=p.ink;g.beginPath();g.roundRect(2,2,508,60,22);g.fill();
  g.font='bold 38px Georgia';g.textAlign='center';g.fillStyle=spec.level?p.sun:p.ivory;g.fillText(name,256,45,478);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const tag=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,depthWrite:false,toneMapped:false}));
  const width=spec.level?5.85:spec.size?6.7:4.5;
  tag.scale.set(width,width/8,1);tag.renderOrder=14;tag.position.y=e.fg.position.y+.69;tag.userData.half=Math.min(478,g.measureText(name).width)/1024*width;/* MARKS: half as wide as the name (meters) */e.g.add(tag);e.nameTag=tag;
  e.g.addEventListener('removed',()=>{map.dispose();tag.material.dispose();});
  return e;
}
export function retire(e){if(e&&!e.dead)e.dead=.001;}
