import { mulberry32, hemi, sun, toonOf } from '../core.js';
import { part } from './pieces.js';
import * as T from 'three';
import { workshopPieces } from '../zones/scenery.js';
import {lamps,moving} from './accents.js';

// ExtrudeGeometry's cap UVs are in world units. Paint the bevels and
// hairline seams into one repeating tile so the entire shelf stays flat.
function basalt(){
  const canvas=document.createElement('canvas'),r=mulberry32(534);
  canvas.width=canvas.height=1024;
  const c=canvas.getContext('2d');
  c.fillStyle='#45293b';
  c.fillRect(0,0,1024,1024);
  const palette=['#dc8057','#ce7050','#bc624b','#a65549','#795060','#db8b65'];
  for(let j=-1;j<=12;j++)for(let i=-1;i<=10;i++){
    const x=(i+.5*(j&1))*102.4,y=j*1024/12;
    function hex(size,dy,color){
      c.beginPath();
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3;
        c.lineTo(x+59.12*size*Math.sin(a),y+dy+56.89*size*Math.cos(a));
      }
      c.closePath();
      c.fillStyle=color;c.fill();
    }
    hex(.973,0,r()<.23?'#ff923c':'#713740');
    hex(.923,2,'#f29a66');
    hex(.894,-1,palette[Math.floor(r()*palette.length)]);
    for(let k=0;k<15;k++){
      c.fillStyle=k%2?'#ffdc8922':'#52213724';
      c.fillRect(x+r()*62-31,y+r()*54-27,2+r()*8,r()*4);
    }
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(1/15,1/15);
  return map;
}

const metal='#473650',gold='#f79d36';

// Tileable currents. Two offset layers drift at different rates without
// rebuilding vertices, sampling the framebuffer or adding point lights.
function currents(rand){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const c=canvas.getContext('2d');
  c.fillStyle='#dc3219';
  c.fillRect(0,0,512,512);
  for(let i=0;i<400;i++){
    const x=rand()*512,y=rand()*512,r=4+rand()*37;
    c.fillStyle=['#ff6417','#ffac24','#912039','#ffdb49'][i%4];
    for(const u of [-512,0,512])for(const v of [-512,0,512]){
      c.beginPath();
      c.ellipse(x+u,y+v,r,r*.36,.53*Math.sin(y*Math.PI/128),0,Math.PI*2);
      c.fill();
    }
  }
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(14,14);
  map.colorSpace=T.SRGBColorSpace;
  return map;
}

export const FIRE_KIT={
  // Read pre-split Creator saves. New maps only store individual props.
  workshop(ctx){ for(const p of workshopPieces) FIRE_KIT[p.type](ctx,p); },
  brazier(ctx,{x,z,phase=0}){ lamps(ctx,[[x,z]],'fire',phase); },
  mineCart(ctx,{x,z,track=true}){
    if(track) FIRE_KIT.mineRail(ctx,{x,z});
    const y=ctx.heightAt(x,z);
    for(const s of [-1,1])for(const a of [-.68,.68])
      part(ctx,'wheels','disc',metal,x+a,y+.47,z+s*.71,.44,.19,.44,'edged',0,0,Math.PI/2);
    part(ctx,'wood','block','#914349',x,y+1.08,z,2.35,1.08,1.34,'edged');
    for(const h of [.69,1.58])part(ctx,'metal','block',gold,x,y+h,z,2.51,.14,1.44,'edged');
    for(let i=-3;i<=3;i++)part(ctx,'ore','shard',i%2?'#ff6e26':'#ffce57',x+i*.3,y+1.62,z+.22*Math.sin(i),.28,.77+.24*Math.cos(i*2),.3,'light',0,-i*.16);
    ctx.boxes.push({x0:x-1.22,x1:x+1.22,z0:z-.86,z1:z+.86});
  },
  mineRail(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(const s of [-1,1])part(ctx,'rails','block',metal,x,y+.12,z+s*.55,5,.13,.14);
    for(let i=-3;i<=3;i++)part(ctx,'ties','block','#8f4942',x+i*.73,y+.05,z,.28,.1,1.75);
  },
  anvil(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    part(ctx,'wood','pillar','#94472f',x,y+.43,z,.69,.86,.69,'edged');
    for(const [h,w,d] of [[.94,1.36,.22],[1.19,.72,.4],[1.51,1.66,.34]])
      part(ctx,'metal','block',metal,x,y+h,z,w,d,.76,'edged');
    part(ctx,'metal','cone','#797697',x-.99,y+1.53,z,.36,.98,.36,'edged',0,Math.PI/2);
    ctx.circles.push({x,z,r:.84});
  },
  steamVent(ctx,{x,z,phase=0}){
    const y=ctx.heightAt(x,z);
    part(ctx,'metal','disc',metal,x,y+.04,z,.62,.08,.62);
    for(let i=-2;i<=2;i++)part(ctx,'vents','block','#ff9b31',x+i*.18,y+.09,z,.081,.02,1-i*i*.06,'light');
    moving(ctx,'halo','halo',Array(5).fill('#697393'),(o,j,t)=>{
      const i=j*4+phase,f=(i*.31+t*.51)%1;
      o.position.set(x+.48*f*Math.sin(t+i),y+.2+2.4*f,z);
      o.scale.setScalar(2.1*Math.sin(f*Math.PI));
    },'steam','steam');
  },
  emberMushrooms(ctx,{x,z}){
    for(let i=0;i<9;i++){
      const u=x+Math.sin(i*2.4)*i*.15,v=z+.47*Math.cos(i*2.4);
      if(ctx.heightAt(u,v)<0)continue;
      const h=.31+i%3*.15;
      part(ctx,'stems','pillar','#ffbc51',u,h/2,v,.081,h,.081);
      part(ctx,'caps','lump',i%2?'#ff4541':'#ff9429',u,h,v,.3,.21,.3,'edged');
      part(ctx,'glow','ball','#ffe355',u,h+.16,v,.09,.06,.09,'light');
    }
    part(ctx,'glow','halo','#fa3c14',x,.43,z,3,2,1,'halo');
  },
  lavaStone(ctx,{x,z,submerged=false}){
    const y=submerged?0:ctx.heightAt(x,z)+.28;
    part(ctx,'basalt','pillar','#4d3548',x,y-.46,z,1,.56,.96,'edged');
    part(ctx,'crust','pillar','#99463e',x,y-.17,z,.75,.035,.7);
  },
  basaltPillar(ctx,{x,z,height=3.8,radius=1.3,angle=0,far=false,dark=true}){
    const base=far?-1:ctx.heightAt(x,z);
    part(ctx,'stone','pillar',dark?'#352340':'#502e55',x,height/2+base,z,radius,height,radius,'stone',angle);
    part(ctx,'seams','pillar','#ff6227',x,height*.62+base,z,radius*.94,.13,radius*.94,'light',angle);
    if(!far)ctx.circles.push({x,z,r:radius});
  },
  caldera(ctx){
    const r=mulberry32(851),k=ctx.scale||1;
    const bank=(ctx.walk||[[-18,-18],[18,-18],[18,18],[-18,18]]).map(([x,z])=>[x*k,z*k]);
    const shape=new T.Shape(bank.map(([x,z])=>new T.Vector2(x,-z)));
    const geo=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});
    geo.rotateX(-Math.PI/2);
    geo.translate(0,-1,0);
    const floor=new T.Mesh(geo,toonOf(new T.MeshStandardMaterial({map:basalt(),roughness:.93})));
    floor.userData.part='basalt';
    floor.receiveShadow=true;
    ctx.scene.add(floor);
    hemi.color.set('#ffc69c');
    hemi.groundColor.set('#8557bb');
    sun.color.set('#ffd099');
    if(ctx.scene.fog)ctx.scene.fog.color.set('#bd5666');
    const map=currents(r),foam=map.clone();
    foam.repeat.set(23,23);
    const plane=new T.PlaneGeometry(200*k,200*k).rotateX(-Math.PI/2);
    for(const layer of [0,1]){
      const m=new T.Mesh(plane,new T.MeshBasicMaterial({
        map:layer?foam:map,color:new T.Color(1.55,1.08,.85),
        transparent:!!layer,opacity:layer?.32:1,depthWrite:!layer
      }));
      m.userData.part='lava';
      m.position.y=-.34+layer*.02;
      ctx.scene.add(m);
    }
    // Broken hexagonal crust and a thin luminous line around the actual drop.
    bank.forEach(([x,z],i)=>{
      const [a,b]=bank[(i+1)%bank.length],len=Math.hypot(a-x,b-z);
      part(ctx,'seams','block','#ffb54a',(x+a)/2,.005,(z+b)/2,len,.028,.12,'light',Math.atan2(z-b,a-x));
      for(let j=0;j<len;j++){
        const u=x+(a-x)*j/len,v=z+(b-z)*j/len;
        part(ctx,'stone','pillar',j%2?'#392440':'#723553',u,-.27,v,.6,.56,.58,'stone',r());
        part(ctx,'seams','halo','#d43408',u,.11,v,2.8,2.8,1,'halo',0,0,-Math.PI/2);
      }
    });
    // Two rings of columns, low in the foreground to preserve sight lines.
    for(let i=0;i<154;i++){
      const a=i*2.4,d=(26+9*r())*k,x=Math.sin(a)*d,z=Math.cos(a)*d;
      const h=(z>10?.9:3.5)+r()*(z>10?1.7:10),w=1+r()*1.7;
      FIRE_KIT.basaltPillar(ctx,{x,z,height:h,radius:w,angle:a,far:true,dark:i%3!==0});
    }
    const data=new T.BufferAttribute(new Float32Array(360*3),3);
    for(let i=0;i<data.count;i++)data.setXYZ(i,r()*42-21,r()*9,r()*42-21);
    const ash=new T.Points(new T.BufferGeometry().setAttribute('position',data),
      new T.PointsMaterial({size:.065,color:'#ffe0be',transparent:true,opacity:.68,depthWrite:false}));
    ash.userData.part='embers';
    ash.frustumCulled=false;
    ctx.scene.add(ash);
    ctx.handles['heat'+ash.id]=t=>{
      map.offset.set(.012*t,.021*t);
      foam.offset.set(-.017*t,.032*t);
      for(let i=0;i<data.count;i++)data.setY(i,(9+i*.729+t*(.4+i%4*.15))%9);
      data.needsUpdate=true;
    };
  },
  foundrySeal(ctx,{x,z}){
    // Flush, muted brass inlay. Keep hot orange reserved for the banks.
    const y=ctx.heightAt(x,z);
    for(const [j,r] of [4.35,4.2,3.92,3.85,1.36,1.24].entries()){
      part(ctx,'rings','disc',['#392b48','#90605c','#b57e54','#53435c','#ba8052','#433349'][j],
        x,y+.01+j*.002,z,r,.002,r);
    }
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,s=Math.sin(a),c=Math.cos(a);
      part(ctx,'ticks','block',i%4?'#4e3452':'#ffb65a',x+4.07*s,y+.021,z+4.07*c,.09,.004,.31,'stone',a);
      if(i%4===0){
        part(ctx,'spokes','point','#a06b5a',x+2.56*s,y+.022,z+2.56*c,.33,.004,1.06,'stone',a);
        part(ctx,'spokes','point','#e6a35a',x+2.83*s,y+.028,z+2.83*c,.12,.002,.48,'stone',a);
      }
    }
    for(const [u,v,w,d] of [[0,-.37,1.15,.38],[0,.02,.48,.45],[0,.38,.95,.26],[.61,-.46,.47,.2]])
      part(ctx,'emblem','block','#cf8e56',x+u,y+.026,z+v,w,.004,d);
  },
  slagFall(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(let i=-3;i<=3;i++){
      const h=10-Math.abs(i)*.9;
      part(ctx,'stone','pillar','#462345',x+i*1.18,y+h*.5,z,1.16,h,1.18,'stone');
      part(ctx,'lava','pillar','#d44315',x+i*1.18,y+h,z,.95,.16,.98,'light');
      for(let j=0;j<3;j++){
        const u=x+i*1.18+(j-1)*.31;
        part(ctx,'lava','block',['#e44a1e','#ffac20','#ff6418'][j],u,y+h*.5,z+1.12,.32,h,.32,'light');
        part(ctx,'lava','halo','#cf3706',u,y+1.2,z+1.5,3.8,2.7,1,'halo');
      }
    }
    ctx.boxes.push({x0:x-4.55,x1:x+4.55,z0:z-1,z1:z+1.25});
  },
  obsidianFan(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(let i=-2;i<=2;i++){
      const h=3.5-Math.abs(i)*.99;
      part(ctx,'obsidian','shard','#342443',x+i*.37,y-.1,z,.51,h,.51,'edged',0,-i*.27);
      part(ctx,'crystals','shard','#cf70fe',x+i*.37,y,z+.35,.15,h*.91,.13,'light',0,-i*.27);
    }
    part(ctx,'glow','halo','#813fb4',x,y+.14,z,5,5,1,'halo',0,0,-Math.PI/2);
    ctx.circles.push({x,z,r:1.24});
  },
  forgeArch(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    part(ctx,'flame','block','#ff6521',x,y+1.74,z,6,3.48,.14,'light');
    for(let i=-7;i<=7;i++){
      const h=2.5-.22*Math.abs(i)+.3*Math.sin(i*7);
      part(ctx,'flame','shard','#ffcb39',x+i*.39,y,z+.13,.41,h,.16,'light');
    }
    part(ctx,'flame','halo','#ff8a17',x,y+1.7,z+.33,10,7,1,'halo');
    ctx.boxes.push({x0:x-3.1,x1:x+3.1,z0:z-.12,z1:z+.12});
    for(const s of [-1,1]){
      const u=x+4*s;
      for(let i=0;i<4;i++){
        part(ctx,'stone','block',i%2?'#763d53':'#52334c',u,y+.46+i*.88,z,1.77,.87,1.8,'edged');
        part(ctx,'runes','block','#ff9129',u,y+.46+i*.88,z+.92,.17,.72,.06,'light');
      }
      for(const h of [.26,3.43])part(ctx,'trim','block','#da8741',u,y+h,z,2.2,.38,2,'edged');
      for(let j=0;j<7;j++)part(ctx,'chains','ring','#473650',x+s*2.32,y+3.51-j*.235,z+.59,.14,.22,.14,'edged',j%2*1.22);
      part(ctx,'runes','point','#ffbf34',u,y+4.16,z,.51,.72,.51,'light');
      ctx.boxes.push({x0:u-1.1,x1:u+1.1,z0:z-1,z1:z+1});
    }
    part(ctx,'stone','block','#442743',x,y+3.79,z,9.91,.61,1.77,'edged');
    part(ctx,'runes','point','#ffbf34',x,y+3.82,z+.88,.66,.67,.31,'light');
  },
  cinderSeam(ctx,{x,z}){
    const y=ctx.heightAt(x,z)+.024,r=mulberry32(Math.floor(x*281+z*27));
    let u=x-2,v=z;
    for(let i=0;i<10;i++){
      const d=r()-.5,w=.46;
      part(ctx,'crack','block','#ff7734',u+w/2,y,v+d/2,Math.hypot(w,d)+.03,.01,.045,'light',Math.atan2(-d,w));
      part(ctx,'glow','halo','#802008',u,y+.01,v,1.14,1.14,1,'halo',0,0,-Math.PI/2);
      u+=w;v+=d;
    }
  }
};
