import {R} from '../core.js';
import { put } from './pieces.js';
import {moving, lamps, cask} from './accents.js';

export const TIDE_KIT={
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
      const y=ctx.heightAt(x,z);
      put(ctx,'lump','#58506d',x,y+.25*s,z,w,h,d,'edged',yaw);
      placed.push({x,z,r});
      if(y+h+.25*s>-.35)ctx.circles.push({x,z,r});
    }
  },
  reefGarden(ctx,{x,z}){
    const y=ctx.heightAt(x,z),colors=['#20edcf','#ff5279','#ffbe26'];
    const blades=[];
    for(let i=0;i<15;i++){
      const a=i*2.4,r=.25+i*.097,u=x+r*Math.cos(a),v=z+.55*r*Math.sin(a);
      const h=.48+i%4*.23;
      put(ctx,'lump',i%2?'#465477':'#387982',u,y+.08,v,.39,.2,.33);
      for(const s of [-1,0,1])blades.push([u,y+.12,v,h*(s?.7:1),s*.52,colors[i%3]]);
      if(i%3===0)put(ctx,'ball','#ffeaa3',u,y+.26,v+.21,.12,.12,.12,'light');
    }
    put(ctx,'halo','#168c95',x,y+.34,z,5,3,1,'halo',0,0,-Math.PI/2);
    ctx.boxes.push({x0:x-1.65,x1:x+1.65,z0:z-.87,z1:z+.87});
    moving(ctx,'shard','stone',blades.map(b=>b[5]),(o,i,t)=>{
      const [x,y,z,h,a]=blades[i];
      o.position.set(x,y,z);
      o.rotation.z=a+.14*Math.sin(t*1.8+x+z);
      o.scale.set(.145,h,.14);
    });
  },
  harbor(ctx){
    lamps(ctx,[[-8,5],[8,5],[-6,-7],[6,-7],[-7,12],[7,12]],'harbor');
    // Tide pools, scallops and low ribbons of kelp.
    for(const [x,z] of [[-11,4],[10.5,9],[-5,11],[5,13],[10,-4],[-5,-11],[5,-12],[-10,11.5],[-13,-2],[13,2]]){
      for(let i=0;i<3;i++){
        const u=x+i*.83-.83,v=z+.29*Math.sin(i+x);
        put(ctx,'disc','#378893',u,.055+i*.004,v,1.1,.012,.72,'lake',x);
        put(ctx,'ball','#a0fdf2',u,.082,v,.43,.012,.046,'light',.2);
      }
      for(let i=0;i<15;i++){
        const u=x+Math.sin(i*2.4)*1.93,v=z+Math.cos(i*2.4)*1.08;
        put(ctx,'lump',i%2?'#388767':'#569a53',u,.072,v,.46,.09,.23,'stone',i);
        if(i%3)put(ctx,'shard','#26b98c',u,.09,v,.1,.35+i%4*.1,.11,'stone',i,.48);
        else for(let j=-2;j<=2;j++)put(ctx,'ball',j%2?'#ff9a85':'#ffe2ac',u+j*.066,.17,v,.064,.09,.2,'stone',j*.28);
      }
    }
    for(const [x,z,h] of [[-15,-10,2.4],[14,-12,1.63],[12.7,5,2.2]]){
      for(const [a,r,b,c] of [[.19,1,.38,'#414264'],[.47,.87,.21,'#b5a6a3'],[.54+h/2,.66,h,'#9089a0']])
        put(ctx,'pillar',c,x,a,z,r,b,r,'edged');
      for(let i=0;i<7;i++)put(ctx,'lump','#768d86',x+.4*Math.cos(i*.9),h+.5,z+.4*Math.sin(i*.9),.29,.14+i%3*.14,.26);
      ctx.circles.push({x,z,r:1});
    }
    // A split pennant trailing from a fallen yardarm.
    put(ctx,'block','#773e41',8.8,.14,-11.2,3.3,.23,.23,'edged');
    for(let i=-4;i<=4;i++){
      const d=1.42-.15*(i%3);
      put(ctx,'block',Math.abs(i)===4?'#ffbf45':'#bd305c',8.6+i*.27,.08,-11.1+d/2,.28,.04,d);
    }
    ctx.boxes.push({x0:7.15,x1:10.45,z0:-11.34,z1:-11.07});
    for(const [x,z] of [[-11,7],[11,15]]){
      for(const s of [-1,1])cask(ctx,x+s*.66,z);
      for(let i=-4;i<=4;i++)for(const s of [-1,1])
        put(ctx,'block','#ffcb88',x+i*.23,1.46,z,.038,.04,1.19,'stone',s*.54);
    }
    // Flukes and stock of a beached anchor.
    put(ctx,'ring','#403450',-14,.2,1,.35,.35,.35,'edged',0,0,Math.PI/2);
    for(const [u,v,w,a] of [[0,2,.22,0],[0,1.51,1.65,0],[-.46,2.8,1.17,-.55],[.46,2.8,1.17,.55]])
      put(ctx,'block','#425372',-14+u,.18,v,w,.24,w<.3?1.72:.24,'edged',a);
    ctx.boxes.push({x0:-15,x1:-13,z0:.64,z1:3.2});
    // Planked skiff on the dry strip east of the jetty.
    for(let i=-5;i<=5;i++){
      const d=2.1-i*i*.062;
      put(ctx,'block','#ba6a39',6+i*.37,.19,20,.38,.41,d);
      for(const s of [-1,1])put(ctx,'block','#6c3945',6+i*.37,.52,20+s*d*.46,.43,.56,.18,'edged');
      if(i%3===0)put(ctx,'block','#f3b755',6+i*.37,.62,20,.36,.11,d*.9);
    }
    ctx.boxes.push({x0:3.94,x1:8.06,z0:18.9,z1:21.1});
    moving(ctx,'lump','light',Array(12).fill('#fff4db'),(o,i,t)=>{
      const a=t*.38+(i>>1)*2.4,s=i%2?1:-1;
      o.position.set(10*Math.sin(a)+s*.28,4+.45*Math.cos(a*3),16+5*Math.cos(a));
      o.rotation.z=s*(.23+.38*Math.sin(5*t+i-(i%2)));
      o.scale.set(.34,.057,.14);
    });
    moving(ctx,'ball','light',Array(72).fill('#ccffff'),(o,i,t)=>{
      const f=(t*.85+i*.618)%1,x=15*Math.sin(i*7);
      o.position.set(x,-.32+3.7*f*(1-f),ctx.shoreZ(x)-2-f);
      o.scale.setScalar(.088*(1-f));
    });
  },
  watchSpire(ctx,{x,z,height=8}){
    const base=ctx.heightAt(x,z),top=base+height;
    for(let i=0;i<9;i++){
      const a=i*2.4,h=height*(.28+i%3*.09);
      put(ctx,'pillar',i%2?'#34416b':'#535980',x+Math.sin(a)*2,base+h/2-.4,z+Math.cos(a)*2,1.24,h+1,1.24);
    }
    put(ctx,'pillar','#82768b',x,base+height/2,z,1.74,height,1.74,'edged');
    for(const h of [-2.1,0,1.52])put(ctx,'pillar','#42365b',x,top+h,z,1.93,.38,1.93);
    put(ctx,'pillar','#ffba55',x,top+.75,z,1.24,1.35,1.24,'light');
    for(let i=0;i<8;i++)put(ctx,'block','#403453',x+1.3*Math.cos(i*.785),top+.75,z+1.3*Math.sin(i*.785),.17,1.5,.17);
    put(ctx,'cone','#238996',x,top+3,z,2.19,3,2.19,'edged');
    put(ctx,'halo','#ff9034',x,top+.8,z+1.4,6,5,1,'halo');
    ctx.circles.push({x,z,r:3});
  }
};
