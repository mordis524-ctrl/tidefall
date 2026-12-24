// FIGHTS THAT A STORY ASKS FOR: one against one with somebody who has a name, or a few nameless ones.
//   const duels=createDuels(env,{folk,know});
//   duels.fight(spec) -> Promise<true|false|null>    true = won, false = he went down, null = he walked away (it can start again)
//   duels.fall()  -> true if the fall belongs to a fight here: he drops to one knee at 1 health, nobody dies (js/game/combat.js asks)
// spec: "A FIGHT" in js/quests/rules.js, plus who = the person he fights. Then the person's own body does the fighting.
import * as THREE from 'three';
import {ENEMIES} from '../data/enemies.js';
import {enemyStats} from '../scaling.js';
import {createHitch} from '../boss/hitch.js';
import {HITCH_COURT} from '../data/land/hitch.js';

// How a named one fights: seconds and meters. gives = the health share they hold back to; ends = after so many seconds one blow nobody dodges.
export const STYLES={
  oswin:{speed:3.1,reach:1.9,wind:.62,rest:1.25,hurt:.55,sorry:true},
  constance:{speed:3.4,reach:2.7,wind:.7,rest:1.05,hurt:1.5,heavy:3,ends:40},
  any:{speed:3.2,reach:2,wind:.6,rest:1.1,hurt:1}
};
export function createDuels(env,{folk}){
  const {scene,player,st,enemies}=env;let now=null;
  const ring=new THREE.Mesh(new THREE.RingGeometry(.93,1,64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ff5a3c',transparent:true,opacity:0,depthWrite:false,toneMapped:false}));
  const fill=new THREE.Mesh(new THREE.CircleGeometry(1,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:'#ff5a3c',transparent:true,opacity:0,depthWrite:false}));
  ring.position.y=fill.position.y=.07;ring.visible=fill.visible=false;scene.add(ring,fill);
  const warn=(x,z,r,k)=>{const on=k>0;ring.visible=fill.visible=on;if(!on)return;ring.position.set(x,.07,z);fill.position.set(x,.065,z);ring.scale.setScalar(r);fill.scale.setScalar(r*Math.min(1,k));ring.material.opacity=.9;fill.material.opacity=.32;};

  function fight(spec){
    now?.end(null);now?.dispose?.();
    if(spec.body==='hitch')return new Promise(done=>{now=createHitch(env,{...HITCH_COURT,done:won=>{if(won!==true)now=null;done(won);}});});
    return new Promise(done=>{
      const base=ENEMIES[spec.foe]||ENEMIES.sailor,level=Math.max(base.level||1,st.lvl),stats=enemyStats(base,level),man=spec.who?folk.fighter(spec.who):null,style=STYLES[spec.who]||STYLES.any;
      const duel=now={spec,time:0,foes:[],man,over:false,end};
      const n=man?1:spec.n||1;
      for(let i=0;i<n;i++){
        const at=man?[man.root.position.x,man.root.position.z]:[(spec.at||[player.position.x])[0]+Math.sin(i*2.4)*1.8*(i?1:0),(spec.at||[0,player.position.z])[1]-1+Math.cos(i*2.4)*1.8*(i?1:0)];
        const def={...base,...stats,name:spec.name||base.name,hp:Math.round(stats.hp*(spec.hp||1)),boss:false,ranged:man?false:base.ranged,yields:e=>gives(e)};
        const e=env.local(spec.foe,...at,def);e.story=true;e.spawn=man?1:0;if(man){e.g.scale.setScalar(1);if(e.mdl)e.mdl.body.visible=false;e.g.traverse(o=>{if(o.isMesh&&!o.isSprite)o.visible=false;});e.valeThink=(p,dt)=>think(e,p,dt);e.def.steady=true;}
        duel.foes.push(e);
      }
      if(spec.boss)env.bar(duel.foes[0],duel.foes[0].def.name);
      function gives(e){                                        // his health is gone
        if(duel.over)return true;
        if(!man){duel.foes=duel.foes.filter(x=>x!==e);if(!duel.foes.length)setTimeout(()=>end(true),600);return false;}   // a nameless one dies the usual way
        e.hp=1;man.run(false);if(spec.until==='knee'){man.as('kneel');env.sfx('soulChime');}else{man.as('floor');env.sfx('slam');env.shake(.3);}
        end(true,1500);return true;
      }
      function end(won,wait=0){
        if(duel.over)return;duel.over=true;warn(0,0,1,0);env.bar(null);if(st.target&&duel.foes.includes(st.target))st.target=null;
        for(const e of duel.foes){e.valeThink=()=>false;if(man){const at=enemies.indexOf(e);if(at>=0){enemies.splice(at,1);scene.remove(e.g);}}else if(won!==true)e.dead=.001;}
        man?.run(false);setTimeout(()=>{if(now===duel)now=null;man?.as(null);done(won);},wait);
      }
      let rest=.9,wind=0,big=false,count=0,last=false;
      function think(e,p,dt){
        const P=player.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz)||1;duel.time+=dt;let moves=false;
        if(style.ends&&duel.time>style.ends&&!last&&wind<=0){last=true;big=true;wind=1.5;env.toast('She stops playing');}
        if(e.stun>0&&!last){man.run(false);}
        else if(wind>0){
          const reach=big?style.reach*1.9:style.reach,long=big?(last?1.5:1.15):style.wind;wind-=dt;warn(p.x,p.z,last?26:reach,1-wind/long);man.run(false);
          if(wind<=.22&&!e.struck){e.struck=true;man.swing(.62);env.sfx('swing');}
          if(wind<=0){e.struck=false;warn(0,0,1,0);if(big){env.sfx('slam');env.shake(.45);env.puff(p.x,p.z);}
            if(last){if(!fall())end(false);return false;}
            if(d<reach+.35&&!st.jump&&!st.dodge)env.hurt(stats.dmg*style.hurt*(big?2:1));rest=style.rest*(big?1.5:1);}
        }else{
          rest-=dt;if(d>style.reach*.82){const s=style.speed*(rest>0&&d<4?.45:1);p.x+=dx/d*s*dt;p.z+=dz/d*s*dt;moves=true;man.run(true,s);}else{man.run(false);if(rest<=0){count++;big=!!style.heavy&&count%style.heavy===0;wind=big?1.15:style.wind;}}
        }
        man.root.position.set(p.x,0,p.z);const turn=Math.atan2(dx,dz)-man.root.rotation.y;if(wind<=.3||wind>style.wind-.2)man.root.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*9);
        if(d>30)end(null);
        return moves;
      }
    });
  }
  // He left the game between the fight and the last loop: the Hitch still lies there when he comes back.
  function lay(){if(now)return;now=createHitch(env,{...HITCH_COURT,done(){}});now.finish();}
  function fall(){
    if(!now||now.over)return false;st.hp=1;st.target=null;env.game.G.moving=env.game.G.held=false;st.jump=st.dodge=null;env.sfx('land');env.shake(.5);
    down.t=2.6;now.end(false,1700);return true;
  }
  const down={t:0};
  return {fight,fall,lay,get boss(){return now?.frameScale?now:null;},get on(){return !!now&&!now.over;},get kneeling(){return down.t>0;},get man(){return now?.man?.me.id||null;},
    update(dt){now?.update?.(dt);if(down.t>0){down.t-=dt;st.frozen=Math.max(st.frozen,.1);st.invuln=Math.max(st.invuln||0,.4);if(down.t<=0&&st.hp<st.maxHp*.6)st.hp=st.maxHp*.6;}
      if(now&&!now.over&&!now.man&&Math.hypot((now.spec.at||[player.position.x])[0]-player.position.x,(now.spec.at||[0,player.position.z])[1]-player.position.z)>34)now.end(null);},
    stop(){now?.end(null);now?.dispose?.();now=null;down.t=0;}};
}
