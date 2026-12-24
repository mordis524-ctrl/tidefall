// APPLEBELL FOR TWO (coopTown): both friends stand in the same town. js/demo/coop.js hands over to this in a town (G.demo). Its people are there and
// have a word for each of them; the long story and Bellwake Vale stay for a hero on his own. The gate asks both: js/coop/gate.js.
import * as THREE from 'three';
import {createPeople} from '../land/people.js';
import {createTalk} from '../quests/talk.js';
import {personLight} from '../quests/lights.js';
import {LIGHTS} from '../data/questLook.js';
import {heard,know,lineFor,say} from '../story/facts.js';
import {BOOK} from '../data/demo/index.js';
import {LINES,WHO} from '../data/demo/coopTown.js';
import {createScenery} from './scenery.js';
import {book} from './book.js';

const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('../../css/quests.css',import.meta.url).href;document.head.append(css);
const REACH=2.3;
export function createCoopTown(g){
  const {scene,camera,player,G,st,circles,sfx,moveTo,groundY,saveNow,ZONE}=g,zone=ZONE.id,now=()=>({zone,coop:true,t:Date.now()});
  const people=BOOK.people.filter(p=>p.zone===zone&&WHO.includes(p.id)),dress=Object.fromEntries(people.map(p=>[p.id,{wear:p.wear||[],build:p.build,idle:p.idle,poses:p.poses,seat:p.seat}]));
  const folk=createPeople({scene,people,dress,know:()=>true}),talk=createTalk({sfx}),extra=createScenery({...g},zone),v=new THREE.Vector3();
  const lines=Object.entries(LINES).flatMap(([who,l])=>l.map((x,i)=>({who,id:who+'.two'+i,...x}))),lights=new Map(people.map(p=>[p.id,personLight(scene)]));
  let hero=null,going=null,still=0;
  for(const p of people){const m=folk.list.find(x=>x.id===p.id);m.root.position.set(p.at[0],groundY(...p.at)||0,p.at[1]);m.root.rotation.y=p.face||0;circles.push({x:p.at[0],z:p.at[1],r:.42});}
  const far=p=>Math.hypot(player.position.x-p.at[0],player.position.z-p.at[1]);
  const px=(p,up)=>{v.set(p.at[0],(groundY(...p.at)||0)+up*(p.look?.scale||1),p.at[1]).project(camera);return v.z<1?[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]:null;};
  // only this hero's own game waits while he listens; the friend's goes on
  const hold=on=>{G.moving=G.held=false;st.target=st.pick=null;G.heroWalk=false;G.paused=on;G.running=!on&&!!G.hero;};
  function greet(p){
    going=null;const l=lineFor(lines,hero,p.id,now());if(!l)return;heard(hero,l);saveNow();hold(true);const s=px(p,1.5),done=()=>{talk.close();hold(false);};
    talk.open({look:'tide',side:s&&s[0]>innerWidth/2?'left':'right',who:()=>({id:p.id,name:p.name,job:p.job,color:p.color,voice:p.voice,spot:()=>px(p,1.5)}),scene:{id:null,lines:[{who:p.id,text:say(l,hero)}],choices:[]},onChoose:done,onOver:done,onLeave:done});
  }
  const closing={on:false,update(){},close(){}};
  return {
    closing,quests:null,said:'',after:false,get hero(){return hero;},get talking(){return talk.on;},people,talk,
    hear(){},fresh(){},fall:()=>false,room:()=>undefined,guard:d=>d,damage(){},frame(){},restore(){},
    update(dt){
      if(!G.hero)return;if(G.hero!==hero){hero=G.hero;book(hero);hero.quests??={};extra.meet?.(hero,null);}
      const P=player.position,free=!talk.on&&G.running;
      if(going){still=G.moving?0:still+dt;if(far(going)<REACH){G.moving=false;greet(going);}else if(still>.25)going=null;}
      for(const p of people){const m=folk.list.find(x=>x.id===p.id),near=far(p)<6,w=near?Math.atan2(P.x-p.at[0],P.z-p.at[1]):p.face||0;let d=w-m.root.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));m.root.rotation.y+=Math.max(-1.3,Math.min(1.3,d))*(1-Math.exp(-dt*4));
        const L=lights.get(p.id),l=lineFor(lines,hero,p.id,now());L.show(l?.once?'gold':null);L.update(dt,[p.at[0],groundY(...p.at)||0,p.at[1]],Math.min(1,Math.max(0,(24-far(p))/6)),!free,p.look?.scale||1);}
      folk.update(dt,P.x,P.z);extra.update?.(dt);talk.update(dt);
    },
    clickAt(p,e){
      if(talk.on)return true;if(!e||!hero)return false;let best=null,b=innerHeight*.075;
      for(const q of people){const s=px(q,1);if(!s)continue;const d=Math.hypot((s[0]-e.clientX)*1.3,(s[1]-e.clientY)*.75);if(d<b){b=d;best=q;}}
      if(!best)return false;if(far(best)<REACH){greet(best);return true;}
      const a=Math.atan2(player.position.x-best.at[0],player.position.z-best.at[1]);going=best;still=0;st.target=null;moveTo.set(best.at[0]+Math.sin(a)*1.5,0,best.at[1]+Math.cos(a)*1.5);G.moving=true;return true;
    },
  };
}
