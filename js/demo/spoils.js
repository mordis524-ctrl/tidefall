// DEMO: the things from the supper table that the camps carried off (js/data/demo/spoils.js). `drop` = one jumps out of the grass when its camp falls,
// turns once so that you can see it, and flies to you. `onTable` = the ones he brought back, standing on the long table at home.
import * as THREE from 'three';
import {sculpt} from '../land/wear.js';
import {book} from './book.js';
import {SPOILS,ALL_SPOILS} from '../data/demo/spoils.js';
const W='#fff6e4',B='#2f78b8',G='#e8b84a',G2='#ffd98a',R='#c94a5a',N='#8a5230';
// all of them stand on y 0 and are about 0.4 m high
const LOOK={
  gravy:(put,line)=>{put('ball',W,[0,.16,0],[.24,.13,.14]);put('ball','#8a4b24',[0,.225,0],[.19,.06,.1]);put('cone',W,[-.25,.21,0],[.09,.17,.08],[0,0,1.05]);put('ring',W,[.27,.2,0],[.09,.1,.3]);put('rod',B,[0,.03,0],[.12,.05,.09]);put('rod',W,[0,.01,0],[.21,.02,.15]);line(B,[[-.2,.16,.1],[0,.13,.142],[.2,.16,.1]],.012);},
  candles:(put)=>{for(const [x,z,h] of [[-.14,.05,.34],[.12,-.06,.46]]){put('rod',G,[x,.02,z],[.11,.04,.11]);put('rod',G,[x,h*.3,z],[.028,h*.55,.028]);put('ball',G2,[x,h*.36,z],[.05,.04,.05]);put('rod',G,[x,h*.6,z],[.065,.04,.065]);put('rod',W,[x,h*.6+.12,z],[.035,.2,.035]);put('ball','+#ffcf6a',[x,h*.6+.28,z],[.032,.065,.032]);}},
  salt:(put,line)=>{put('rod',W,[0,.13,0],[.13,.26,.13]);put('rod',B,[0,.13,0],[.134,.06,.134]);put('ball',G,[0,.27,0],[.135,.1,.135]);for(const [x,z] of [[0,0],[.05,.03],[-.05,.03],[0,-.05]])put('ball','#5a3a24',[x,.362,z],[.014,.012,.014]);line(W,[[.12,.02,.1],[.2,.01,.16],[.26,.01,.12]],.018);},
  pie:(put,line)=>{put('rod','#c9d6e2',[0,.05,0],[.27,.08,.27]);put('rod','#e0a458',[0,.1,0],[.29,.05,.29]);put('ball','#d98f3f',[0,.115,0],[.25,.09,.25]);for(let i=-1;i<2;i++){line('#f4cf86',[[-.2,.16+(i?-.02:.03),i*.1],[0,.19-(i?.015:-.01),i*.1],[.2,.16+(i?-.02:.03),i*.1]],.02);line('#f4cf86',[[i*.1,.16+(i?-.02:.03),-.2],[i*.1,.2-(i?.015:-.01),0],[i*.1,.16+(i?-.02:.03),.2]],.02);}put('cone','#7a2f5e',[.2,.13,.2],[.13,.14,.05],[1.2,.78,0]);},
  napkins:(put)=>{for(const [x,z,c,s] of [[-.17,.05,'#e2574c',1],[.03,-.06,W,1.15],[.19,.08,'#2f8f96',.95]]){put('cone',c,[x,.15*s,z],[.13*s,.3*s,.07*s]);put('box',c,[x,.03,z],[.26*s,.06,.13*s]);put('ball',G,[x,.31*s,z],[.025,.025,.025]);}},
  teapot:(put,line)=>{put('ball','#e58f7c',[0,.19,0],[.21,.18,.21]);put('rod',W,[0,.17,0],[.214,.045,.214]);put('rod','#e58f7c',[0,.02,0],[.12,.04,.12]);put('ball','#f3b3a2',[0,.34,0],[.11,.045,.11]);put('ball',G,[0,.4,0],[.035,.035,.035]);line('#e58f7c',[[-.17,.15,0],[-.29,.2,0],[-.33,.33,0]],.04);put('ring','#e58f7c',[.24,.2,0],[.1,.12,.32]);},
  cheese:(put)=>{put('rod','#e9b13c',[0,.14,0],[.27,.26,.27]);put('rod','#fbe08a',[0,.275,0],[.25,.02,.25]);put('rod',R,[0,.14,0],[.274,.09,.274]);for(const [x,z,r] of [[.08,.09,.045],[-.1,.02,.055],[.03,-.12,.035]])put('ball','#d9992a',[x,.285,z],[r,.012,r]);},
  flowers:(put,line)=>{put('rod',B,[0,.12,0],[.1,.24,.1]);put('ball',B,[0,.09,0],[.13,.1,.13]);put('rod',W,[0,.24,0],[.115,.025,.115]);[[0,.52,0,'#ff8fb0'],[-.14,.43,.05,G2],[.14,.45,.04,'#b48cf0'],[.05,.4,.13,'#fff6e4'],[-.06,.42,-.12,'#ff8f6a']].forEach(([x,y,z,c])=>{line('#4c8f4a',[[0,.24,0],[x*.6,y*.75,z*.6],[x,y,z]],.014,false);for(let i=0;i<5;i++){const a=i/5*6.283;put('ball',c,[x+Math.cos(a)*.05,y,z+Math.sin(a)*.05],[.04,.03,.04]);}put('ball',G,[x,y+.02,z],[.03,.03,.03]);});}
};
export const spoil=id=>sculpt(LOOK[id],{ink:.012});
export const spoilsOf=h=>{const s=book(h).spoils||{};return ALL_SPOILS.filter(x=>s[x.id]);};
export function onTable(table,h,y=.93){const l=[];for(const s of spoilsOf(h)){const m=spoil(s.id);m.position.set(s.at[0],y,s.at[1]);m.scale.setScalar(1.25);table.add(m);l.push(m);}return l;}
export function createSpoils(env){
  // a round warm light behind it, always toward the camera
  let halo=null;const glow=()=>{if(!halo){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),f=g.createRadialGradient(64,64,4,64,64,62);f.addColorStop(0,'#fff3c488');f.addColorStop(.35,'#ffc85a48');f.addColorStop(1,'#ff9a3000');g.fillStyle=f;g.fillRect(0,0,128,128);const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;halo=new THREE.Sprite(new THREE.SpriteMaterial({map,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));halo.scale.setScalar(.95);halo.position.y=.2;halo.renderOrder=-1;}return halo;};
  const {scene,player,groundY,sfx,toast,G}=env;let fly=null;const to=new THREE.Vector3();
  const over=()=>{if(fly)scene.remove(fly.m);fly=null;};
  return {
    // c = a camp that was just beaten
    drop(c){const s=SPOILS[c.id],h=G.hero;if(!s||!h)return;const d=book(h);d.spoils??={};if(d.spoils[s.id])return;d.spoils[s.id]=1;env.saveNow?.();over();
      const p=player.position,a=Math.atan2(c.x-p.x,c.z-p.z),r=2.3,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;
      const m=spoil(s.id);m.position.set(x,groundY(x,z)||0,z);m.add(glow());scene.add(m);fly={m,s,t:0,x,z,y:groundY(x,z)||0,told:false};env.poof?.(x,z,.9);sfx('reveal3');},
    update(dt){if(!fly)return;const f=fly,m=f.m;f.t+=dt;const u=f.t;
      if(!f.told&&u>.35){f.told=true;toast(f.s.name+'. '+f.s.line);}
      if(u<2.1){const k=Math.min(1,u/.5),b=1-(1-k)**3;m.position.y=f.y+b*1.6+Math.sin(u*3)*.05;m.rotation.y=u*2.4;m.scale.setScalar(2.9*Math.min(1,b*1.15));return;}
      const k=Math.min(1,(u-2.1)/.45),e=k*k;to.copy(player.position);to.y+=1;m.position.set(f.x+(to.x-f.x)*e,f.y+1.6+(to.y-f.y-1.6)*e+Math.sin(k*Math.PI)*.5,f.z+(to.z-f.z)*e);m.scale.setScalar(2.9*(1-.85*e));m.rotation.y+=dt*9;
      if(k>=1){sfx('coinNew|coin');over();}},
    clear:over
  };
}
