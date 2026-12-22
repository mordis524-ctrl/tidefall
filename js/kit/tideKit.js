import { pierHelm, courtPearl } from './keepRelics.js';
import { tideRock } from './keepRocks.js';
import { harborPieces } from '../zones/scenery.js';
import {R} from '../core.js';
import * as T from 'three';
import { part, shapes } from './pieces.js';
import {moving, lamps, cask} from './accents.js';

// Seagull parts, seen from above: a swept wing that ends in a dark tip, and a small fan tail. z = forward, x = out along the wing.
const slab=pts=>{   // a thin plate with both faces, so a mirrored wing still shows
  const top=T.ShapeUtils.triangulateShape(pts.map(([x,z])=>new T.Vector2(x,z)),[]),p=[];
  for(const y of [.014,-.014])for(const f of top)for(const i of y>0?f:[...f].reverse())p.push(pts[i][0],y,pts[i][1]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));return g;
};
shapes.gullWing=slab([[0,.13],[.38,.23],[.72,.12],[.7,-.03],[.36,-.03],[0,-.15]]);
shapes.gullTip=slab([[.72,.12],[1.02,-.12],[1.06,-.24],[.7,-.03]]);
shapes.gullTail=slab([[-.05,.06],[.05,.06],[.13,-.2],[0,-.17],[-.13,-.2]]);

export const TIDE_KIT={
  // Read pre-split Creator saves. New maps only store individual props.
  harbor(ctx){ for(const p of harborPieces) TIDE_KIT[p.type](ctx,p); },
  tidalBoulder(ctx,{x,z,size=1.3,w=size,h=size*.8,d=size,yaw=0,barnacles=true}){
    const y=ctx.heightAt(x,z);
    if(ctx.seaSlate) tideRock(ctx,x,y+.25*size,z,w,h,d,yaw);
    else part(ctx,'rocks','lump','#58506d',x,y+.25*size,z,w,h,d,'edged',yaw);
    if(barnacles)for(let i=0;i<6;i++){
      const a=i*2.4;
      part(ctx,'shells','pillar',i%2?'#ffcd93':'#ff9e7b',x+.34*w*Math.cos(a),
        y+.25*size+.84*h,z+.34*d*Math.sin(a),.14,.22,.14,'stone',a);
    }
    if(y+h+.25*size>-.35)ctx.circles.push({x,z,r:Math.max(w,d)});
  },
  // Consume the same rolls as shoreRocks, but keep boulders off the
  // curtain wall, boat and jetty. Batch their silhouettes with the reef.
  tidalRocks(ctx,{count}){
    const placed=[];
    for(let i=0;i<count;i++){
      const x=R(-62,62);
      if(Math.abs(x+.5)<3)continue;
      const z=ctx.shoreZ(x)+R(-5,4),s=R(.8,2.6);
      const w=s*R(.8,1.4),h=s*R(.5,1),d=s*R(.8,1.4),yaw=R(0,3);
      R(0,3);R(0,3);
      const r=Math.max(w,d);
      if((Math.abs(x)<21+r&&z<21+r)||Math.abs(x)<9+r)continue;
      if(placed.some(p=>Math.hypot(p.x-x,p.z-z)<p.r+r))continue;
      TIDE_KIT.tidalBoulder(ctx,{x,z,size:s,w,h,d,yaw,barnacles:false});
      placed.push({x,z,r});
    }
  },
  reefGarden(ctx,{x,z}){
    const y=ctx.heightAt(x,z),colors=['#20edcf','#ff5279','#ffbe26'];
    const blades=[];
    for(let i=0;i<15;i++){
      const a=i*2.4,r=.25+i*.097,u=x+r*Math.cos(a),v=z+.55*r*Math.sin(a);
      const h=.48+i%4*.23;
      part(ctx,'coral','lump',i%2?'#465477':'#387982',u,y+.08,v,.39,.2,.33);
      for(const s of [-1,0,1])blades.push([u,y+.12,v,h*(s?.7:1),s*.52,colors[i%3]]);
      if(i%3===0)part(ctx,'shells','ball','#ffeaa3',u,y+.26,v+.21,.12,.12,.12,'light');
    }
    part(ctx,'glow','halo','#168c95',x,y+.34,z,5,3,1,'halo',0,0,-Math.PI/2);
    ctx.boxes.push({x0:x-1.65,x1:x+1.65,z0:z-.87,z1:z+.87});
    moving(ctx,'shard','stone',blades.map(b=>b[5]),(o,i,t)=>{
      const [x,y,z,h,a]=blades[i];
      o.position.set(x,y,z);
      o.rotation.z=a+.14*Math.sin(t*1.8+x+z);
      o.scale.set(.145,h,.14);
    },'fronds');
  },
  harborLantern(ctx,{x,z,phase=0}){ lamps(ctx,[[x,z]],'harbor',phase); },
  tidePool(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(let i=0;i<3;i++){
      const u=x+i*.83-.83,v=z+.29*Math.sin(i+x);
      part(ctx,'water','disc','#378893',u,y+.055+i*.004,v,1.1,.012,.72,'lake',x);
      part(ctx,'ripples','ball','#a0fdf2',u,y+.082,v,.43,.012,.046,'light',.2);
    }
    for(let i=0;i<15;i++){
      const u=x+Math.sin(i*2.4)*1.93,v=z+Math.cos(i*2.4)*1.08;
      part(ctx,'rocks','lump',i%2?'#388767':'#569a53',u,y+.072,v,.46,.09,.23,'stone',i);
      if(i%3)part(ctx,'kelp','shard','#26b98c',u,y+.09,v,.1,.35+i%4*.1,.11,'stone',i,.48);
      else for(let j=-2;j<=2;j++)part(ctx,'shells','ball',j%2?'#ff9a85':'#ffe2ac',u+j*.066,y+.17,v,.064,.09,.2,'stone',j*.28);
    }
  },
  brokenColumn(ctx,{x,z,height:h=2.4,pearl=false}){
    const y=ctx.heightAt(x,z);
    for(const [a,r,b,c] of [[.19,1,.38,'#414264'],[.47,.87,.21,'#b5a6a3'],[.54+h/2,.66,h,'#9089a0']])
      part(ctx,a===.47?'trim':'stone','pillar',c,x,y+a,z,r,b,r,'edged');
    if(pearl) courtPearl(ctx,x,y+h+.54,z);
    else for(let i=0;i<7;i++)part(ctx,'moss','lump','#768d86',x+.4*Math.cos(i*.9),y+h+.5,z+.4*Math.sin(i*.9),.29,.14+i%3*.14,.26);
    ctx.circles.push({x,z,r:1});
  },
  tornPennant(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    // A split pennant trailing from a fallen yardarm.
    part(ctx,'pole','block','#773e41',x,y+.14,z,3.3,.23,.23,'edged');
    for(let i=-4;i<=4;i++){
      const d=1.42-.15*(i%3);
      part(ctx,Math.abs(i)===4?'trim':'cloth','block',Math.abs(i)===4?'#ffbf45':'#bd305c',x-.2+i*.27,y+.08,z+.1+d/2,.28,.04,d);
    }
    ctx.boxes.push({x0:x-1.65,x1:x+1.65,z0:z-.14,z1:z+.13});
  },
  netBarrels(ctx,{x,z,helm=false}){
    if(helm) pierHelm(ctx,x,ctx.heightAt(x,z)+2.67,z);
    const y=ctx.heightAt(x,z);
    for(const s of [-1,1])cask(ctx,x+s*.66,z);
    for(let i=-4;i<=4;i++)for(const s of [-1,1])
      part(ctx,'net','block','#ffcb88',x+i*.23,y+1.46,z,.038,.04,1.19,'stone',s*.54);
  },
  beachedAnchor(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    // Flukes and stock of a beached anchor.
    part(ctx,'ring','ring','#403450',x,y+.2,z-1,.35,.35,.35,'edged',0,0,Math.PI/2);
    for(const [u,v,w,a] of [[0,2,.22,0],[0,1.51,1.65,0],[-.46,2.8,1.17,-.55],[.46,2.8,1.17,.55]])
      part(ctx,'iron','block','#425372',x+u,y+.18,z+v-2,w,.24,w<.3?1.72:.24,'edged',a);
    ctx.boxes.push({x0:x-1,x1:x+1,z0:z-1.36,z1:z+1.2});
  },
  rowboat(ctx,{x,z}){
    const y=Math.max(0,ctx.heightAt(x,z));
    // Planked skiff on the dry strip east of the jetty.
    for(let i=-5;i<=5;i++){
      const d=2.1-i*i*.062;
      part(ctx,'hull','block','#ba6a39',x+i*.37,y+.19,z,.38,.41,d);
      for(const s of [-1,1])part(ctx,'rim','block','#6c3945',x+i*.37,y+.52,z+s*d*.46,.43,.56,.18,'edged');
      if(i%3===0)part(ctx,'seats','block','#f3b755',x+i*.37,y+.62,z,.36,.11,d*.9);
    }
    ctx.boxes.push({x0:x-2.06,x1:x+2.06,z0:z-1.1,z1:z+1.1});
  },
  // Six seagulls gliding round (x, z): white bodies, grey wings with dark tips, orange beaks, all shaded like the rest.
  gulls(ctx,{x,z,count=6}){
    const base=new T.Matrix4(),local=new T.Matrix4(),at=new T.Vector3(),turn=new T.Quaternion(),e=new T.Euler(),one=new T.Vector3(1,1,1);
    const v=new T.Vector3(),q=new T.Quaternion(),k=new T.Vector3();
    // part of bird i at time t: [x right, y up, z forward] in the bird's own space, with its turn and size
    const place=(o,i,t,pos,rot,size)=>{
      const a=t*.38+i*2.4,bank=.2+.08*Math.sin(t*.9+i);
      at.set(x+10*Math.sin(a),4+.45*Math.cos(a*3),z+5*Math.cos(a));
      e.set(0,Math.atan2(10*Math.cos(a),-5*Math.sin(a)),-bank,'YXZ');base.compose(at,turn.setFromEuler(e),one);
      e.set(...rot);local.compose(v.set(...pos),q.setFromEuler(e),k.set(...size));
      base.multiply(local).decompose(o.position,o.quaternion,o.scale);
    };
    const flock=(key,colors,pose,name)=>moving(ctx,key,'stone',Array.from({length:count},()=>colors).flat(),(o,j,t)=>{
      const n=colors.length,i=Math.floor(j/n);place(o,i,t,...pose(j%n,i,t));
    },name);
    flock('ball',['#dcd8d2','#efebe4'],j=>j?[[0,.07,.36],[0,0,0],[.115,.11,.13]]:[[0,0,0],[0,0,0],[.15,.13,.38]],'body');
    flock('cone',['#f08a2c'],()=>[[0,.05,.52],[Math.PI/2,0,0],[.04,.13,.04]],'beak');
    flock('gullTail',['#cfccd0'],()=>[[0,.02,-.3],[0,0,0],[1,1,1]],'body');
    // flap: a few beats, then a glide
    const beat=(i,t)=>{const w=t*.55+i*1.7,f=Math.max(0,Math.sin(w));return .16+f*.5*Math.sin(t*7+i);};
    for(const s of [-1,1]){
      flock('gullWing',['#7f8aa3'],(j,i,t)=>[[s*.08,.06,.05],[0,0,s*beat(i,t)],[s,1,1]],s<0?'leftWing':'rightWing');
      flock('gullTip',['#23263a'],(j,i,t)=>[[s*.08,.062,.05],[0,0,s*beat(i,t)],[s,1,1]],s<0?'leftWing':'rightWing');
    }
  },
  seaSpray(ctx,{x,z,shoreline=false}){
    for(const layer of [0,1])moving(ctx,'ball','light',Array(36).fill('#ccffff'),(o,j,t)=>{
      const i=j*2+layer;
      const f=(t*.85+i*.618)%1,u=x+15*Math.sin(i*7);
      o.position.set(u,(shoreline?-.32:.05)+3.7*f*(1-f),z+(shoreline?ctx.shoreZ(u)-2:0)-f);
      o.scale.setScalar(.088*(1-f));
    },layer?'foam':'spray');
  },
  watchSpire(ctx,{x,z,height=8}){
    const base=ctx.heightAt(x,z),top=base+height;
    for(let i=0;i<9;i++){
      const a=i*2.4,h=height*(.28+i%3*.09);
      part(ctx,'stone','pillar',i%2?'#34416b':'#535980',x+Math.sin(a)*2,base+h/2-.4,z+Math.cos(a)*2,1.24,h+1,1.24);
    }
    part(ctx,'stone','pillar','#82768b',x,base+height/2,z,1.74,height,1.74,'edged');
    for(const h of [-2.1,0,1.52])part(ctx,'trim','pillar','#42365b',x,top+h,z,1.93,.38,1.93);
    part(ctx,'glow','pillar','#ffba55',x,top+.75,z,1.24,1.35,1.24,'light');
    for(let i=0;i<8;i++)part(ctx,'trim','block','#403453',x+1.3*Math.cos(i*.785),top+.75,z+1.3*Math.sin(i*.785),.17,1.5,.17);
    part(ctx,'roof','cone','#238996',x,top+3,z,2.19,3,2.19,'edged');
    part(ctx,'glow','halo','#ff9034',x,top+.8,z+1.4,6,5,1,'halo');
    ctx.circles.push({x,z,r:3});
  }
};
