// THE HONEST THIEF: a small imp takes some gold and leaves a neat receipt. Much later he finds you and pays back double.
// Never gear, never more than a tenth. Saved on the hero: story.thief = { owed, at (play time), square }.
import * as T from 'three';
import {carve} from '../bellwake/carve.js';
import {paint as p,firm} from '../zones/bellwake.js';
import {onlookers} from '../bellwake/visibility.js';
import {needModel,spawnModel} from '../models.js';
import {THINGS} from '../data/strangeThings.js';
const S=THINGS.honestThief,skin=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1,emissive:'#20404a',emissiveIntensity:.35});
// One of the snowglobe imps from the Ice Caverns, a long way from home. He keeps the gold in his snow globe.
needModel('snowglobeImp');
const scroll=()=>carve(o=>{o('box',p.paper,0,.05,0,.5,.03,.66);for(const s of [-1,1])o('rod',p.cut,0,.08,.34*s,.05,.6,.05,0,0,Math.PI/2);for(let i=0;i<4;i++)o('box',p.ink,-.02,.07,-.2+i*.13,.34-.06*(i%2),.01,.03);o('bud',p.rose,.15,.08,.22,.055);});
export const able=env=>{
  const hero=env.hero(),th=hero?.story?.thief;if(!hero)return false;
  return th?.owed?(hero.playTime||0)-th.at>=S.after:env.gold()>=S.least;
};
export function start(env,{random,test}){
  const hero=env.hero(),{scene,player}=env,story=(hero.story??={}),th=story.thief;
  const paying=!!th?.owed&&(test||(hero.playTime||0)-th.at>=S.after),waving=!paying&&!!th?.square&&random()<S.waves;
  const root=new T.Group(),m=new T.Group(),body=spawnModel('snowglobeImp'),note=new T.Mesh(scroll(),skin);if(body)m.add(body.body);note.visible=false;root.name='honestThief';root.add(m,note);onlookers.push({g:m});scene.add(root);
  const a=random()*6.283,[sx,sz]=firm(player.position.x+Math.sin(a)*12,player.position.z+Math.cos(a)*10,player.position.x,player.position.z);
  m.position.set(sx,0,sz);m.scale.setScalar(.01);
  let clip=null;
  const play=(name,speed,dt)=>{                                         // his own running and idle clips
    if(!body?.mixer)return;
    const next=body.acts?.[name]||body.acts?.idle;
    if(next&&next!==clip){clip?.fadeOut(.12);next.reset().fadeIn(.12).play();clip=next;}
    if(clip)clip.timeScale=speed;body.mixer.update(dt);
  };
  let t=0,mode='come',wait=0,sum=0,away=[0,0],open=false;
  const run=(x,z,v,dt)=>{const dx=x-m.position.x,dz=z-m.position.z,l=Math.hypot(dx,dz)||1,s=Math.min(l,v*dt);m.position.x+=dx/l*s;m.position.z+=dz/l*s;m.rotation.y=Math.atan2(dx,dz);play('running',v/3.4,dt);return l-s;};
  const face=()=>{m.rotation.y=Math.atan2(player.position.x-m.position.x,player.position.z-m.position.z);m.rotation.z=0;m.position.y=0;};
  function leave(){const dx=m.position.x-player.position.x,dz=m.position.z-player.position.z,l=Math.hypot(dx,dz)||1;away=firm(m.position.x+dx/l*15,m.position.z+dz/l*15,m.position.x,m.position.z);mode='flee';wait=0;}
  return {
    update(dt){
      t+=dt;
      if(mode!=='gone')m.scale.setScalar(Math.min(1.15,m.scale.x+dt*4));
      if(mode==='come'){
        const l=run(player.position.x,player.position.z,8.2,dt);
        if(waving&&l<5.5){mode='wave';wait=2.8;env.toast(S.again);env.sfx('sparkles');}
        else if(l<1.25){
          if(paying){sum=th.owed*S.pays;env.gold(sum);story.thief={square:true,times:(th.times||0)+1};env.sfx('lootRare');}
          else{sum=Math.max(1,Math.min(Math.floor(env.gold()*S.share),500));env.gold(-sum);story.thief={...th,owed:sum,at:hero.playTime||0};env.sfx('coin');env.toast('Hey!');}
          env.save();
          note.position.set(m.position.x,.02,m.position.z);note.rotation.y=.4;note.visible=true;
          if(paying){mode='wave';wait=2.2;}else leave();
        }
        return t<S.seconds;
      }
      if(mode==='wave'){face();play('idle',1.6,dt);m.rotation.z=.12*Math.sin(t*9);m.position.y=.22*Math.abs(Math.sin(t*6));if((wait-=dt)<=0)leave();}
      else if(mode==='flee'){wait+=dt;if(run(...away,9.4,dt)<.4||wait>2.6){mode='gone';env.puff(m.position.x,m.position.z);m.visible=false;wait=0;if(waving)return false;}}
      // the receipt lies there until you have read it
      if(note.visible){
        const near=Math.hypot(note.position.x-player.position.x,note.position.z-player.position.z)<3;
        if(near&&!open){open=true;const L=paying?S.back(sum):S.note(sum);env.read([paying?'An envelope':'A receipt',L.join(' '),[['Keep it','keep']]],()=>{note.visible=false;env.read(null);});}
        else if(!near&&open){open=false;env.read(null);}
      }
      return mode!=='gone'||(note.visible&&t<S.seconds+25);
    },
    stop(){onlookers.length=0;env.read(null);body?.mixer?.stopAllAction();note.geometry.dispose();root.removeFromParent();}
  };
}
