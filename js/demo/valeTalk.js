// DEMO: the people and papers of Bellwake that were there before (Twicewelcome, the Honest Thief, the castle's clues, memorials) speak in the one talk
// window (js/quests/talk.js), not in the small box at the bottom left. js/bellwake/vale.js hands over what they say (`demo.told`).
// Click somebody to walk up and talk. A gold star over Pella, Wick, Nim and Else as long as their story goes on.
import * as THREE from 'three';
import {createTalk} from '../quests/talk.js';
import {personLight} from '../quests/lights.js';
import {folk,letters} from '../bellwake/story.js';
import {VOICES} from '../data/voices.js';
export function createValeTalk(env){
  const {scene,player,camera,sfx,G,st}=env,talk=createTalk({sfx}),lights=folk.map(()=>personLight(scene)),v=new THREE.Vector3(),tag=document.createElement('button');
  tag.id='demoLook';tag.type='button';tag.hidden=true;document.body.append(tag);for(const t of ['pointerdown','mousedown'])tag.addEventListener(t,e=>e.stopPropagation());
  let want=null,key='',k=0,at=null,open=false,closing=0;
  const told=()=>G.vale?.demo?.told,state=()=>G.vale?.demo?.kit.trip.state,all=[...folk,...letters],dist=a=>Math.hypot(player.position.x-a[0],player.position.z-a[1]);
  const screen=(x,y,z)=>{v.set(x,y,z).project(camera);return [(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];};
  const near=()=>all.filter(n=>dist(n.at)<2.65).sort((a,b)=>dist(a.at)-dist(b.at))[0]||null;
  function show(view){
    const [title,line,acts,voice]=view,n=near();at=n&&folk.includes(n)?n.at:null;const name=title.split(' · ')[0],job=title.split(' · ')[1];
    const say={id:null,lines:[{who:at?'them':null,text:line.replace(/^“|”$/g,''),voice:at?voice:undefined}],choices:acts.filter(a=>a[1]!=='close').map((a,i)=>({i,text:a[0],open:true,ask:null,counts:!!a[2],id:a[1]}))};
    if(say.choices.length)say.choices.push({i:9,text:'Not now.',open:true,ask:null,id:'close'});
    const person={id:'them',name,job,color:'#d6426b',voice:VOICES[voice]?voice:'anyone',spot:()=>at?screen(at[0],1.5,at[1]):null};
    talk.open({look:'tide',side:at&&screen(player.position.x,1,player.position.z)[0]-screen(at[0],1,at[1])[0]>innerHeight*.07?'left':'right',scene:say,who:id=>id==='them'?person:{name:at?'':name,voice:'letter',spot:()=>null},
      onLeave:leave,onOver:leave,onChoose(i,c){const id=c.id;key='';told().act(id);if(id==='close')done();else after();}});open=true;
  }
  function after(){const l=told()?.lines();if(l&&l[1]&&l[1].length)show(l);else done();}
  function leave(){key='';told()?.act('close');done();}
  function done(){talk.close();open=false;closing=.4;}
  return {
    get talking(){return talk.on;},get focus(){return k>.02;},
    meet(){want=null;},
    // over the head: a star while their story goes on
    lightOf(i){const s=state()?.story;if(!s||s.pack)return null;if(s.ending)return null;if(s.free)return i===2?'step':null;const ready=s.met.size===3&&s.read.size>=2;return ready?(i===2?'step':null):s.met.has(folk[i])?null:'gold';},
    clickAt(p,e,walkTo){
      if(talk.on)return true;want=null;const hit=[...all].find(n=>{if(Math.hypot(n.at[0]-p.x,n.at[1]-p.z)<1.25)return true;if(!e)return false;const a=screen(n.at[0],.1,n.at[1]),b=screen(n.at[0],2.5,n.at[1]);return Math.abs(e.clientX-a[0])<Math.max(18,(a[1]-b[1])*.3)&&e.clientY<a[1]&&e.clientY>b[1];});
      if(!hit||dist(hit.at)>45)return false;if(dist(hit.at)<2.5){want=hit;return true;}
      want=hit;const dx=player.position.x-hit.at[0],dz=player.position.z-hit.at[1],l=Math.hypot(dx,dz)||1;walkTo(hit.at[0]+dx/l*1.7,hit.at[1]+dz/l*1.7);return true;
    },
    update(dt){
      if(!G.vale?.demo)return;const T=told(),lines=T?.lines(),k0=lines?lines[0]+'|'+(lines[1]||'')+'|'+lines[2].map(a=>a[1]).join():'';closing-=dt;
      folk.forEach((n,i)=>{const d=dist(n.at);lights[i].show(d<40?this.lightOf(i):null);lights[i].update(dt,[n.at[0],0,n.at[1]],Math.min(1,Math.max(0,(26-d)/6)),talk.on,1);});
      if(!talk.on){
        const ask=lines&&!lines[1]&&lines[2].length===1;                              // "Talk" or "Inspect": waits for a click
        if(ask&&want&&near()===want&&!G.moving){want=null;T.act('talk');after();}
        else if(lines&&lines[1]&&k0!==key&&closing<=0){key=k0;show(lines);}              // something speaks up by itself (the thief, a clue)
        if(!lines)key='';
        const n=ask?near():null;tag.hidden=!n;if(n){const s=screen(n.at[0],folk.includes(n)?2.35:2.2,n.at[1]);tag.textContent=(folk.includes(n)?'Talk to ':'Look at ')+lines[0].split(' · ')[0].replace(/^(A|An|The) /,m=>m.toLowerCase());tag.style.transform=`translate(${s[0].toFixed(0)}px,${s[1].toFixed(0)}px) translate(-50%,-100%)`;tag.onclick=()=>{want=null;T.act('talk');after();};}
      }else tag.hidden=true;
      talk.update(dt);const to=talk.on&&at?1:0;k+=(to-k)*(1-Math.exp(-dt*3.4));
    },
    camera(cam){if(k<.02||!at)return;const e=k*k*(3-2*k),mx=(at[0]+player.position.x)/2,mz=(at[1]+player.position.z)/2,off=v.copy(cam.position).sub(player.position);cam.position.set(cam.position.x+(mx+off.x*.6-cam.position.x)*e,cam.position.y+(off.y*.52-cam.position.y)*e,cam.position.z+(mz+off.z*.62-cam.position.z)*e);cam.lookAt(mx,1.1+(1-e)*0,mz);}
  };
}
