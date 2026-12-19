import * as T from 'three';
import { put } from './pieces.js';
import { mulberry32, hemi, sun } from '../core.js';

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
  caldera(ctx){
    const r=mulberry32(851),k=ctx.scale||1;
    const bank=(ctx.walk||[[-18,-18],[18,-18],[18,18],[-18,18]]).map(([x,z])=>[x*k,z*k]);
    const shape=new T.Shape(bank.map(([x,z])=>new T.Vector2(x,-z)));
    const geo=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false});
    geo.rotateX(-Math.PI/2);
    geo.translate(0,-1,0);
    const floor=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#60455e',roughness:.93}));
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
      m.position.y=-.34+layer*.02;
      ctx.scene.add(m);
    }
    // Broken hexagonal crust and a thin luminous line around the actual drop.
    bank.forEach(([x,z],i)=>{
      const [a,b]=bank[(i+1)%bank.length],len=Math.hypot(a-x,b-z);
      put(ctx,'block','#ffb54a',(x+a)/2,.005,(z+b)/2,len,.028,.12,'light',Math.atan2(z-b,a-x));
      for(let j=0;j<len;j++){
        const u=x+(a-x)*j/len,v=z+(b-z)*j/len;
        put(ctx,'pillar',j%2?'#392440':'#723553',u,-.27,v,.6,.56,.58,'stone',r());
        put(ctx,'halo','#d43408',u,.11,v,2.8,2.8,1,'halo',0,0,-Math.PI/2);
      }
    });
    for(let i=0;i<760;i++){
      const x=(r()-.5)*39*k,z=(r()-.5)*38*k;
      if(ctx.heightAt(x,z)<0)continue;
      const s=.08+r()**3*.72;
      put(ctx,'pillar',['#694f64','#563f5b','#624760'][i%3],x,.002+r()*.003,z,s,.006,.61*s,'stone',r()*3);
    }
    // Two rings of columns, low in the foreground to preserve sight lines.
    for(let i=0;i<154;i++){
      const a=i*2.4,d=(26+9*r())*k,x=Math.sin(a)*d,z=Math.cos(a)*d;
      const h=(z>10?.9:3.5)+r()*(z>10?1.7:10),w=1+r()*1.7;
      put(ctx,'pillar',i%3?'#352340':'#502e55',x,h/2-1,z,w,h,w,'stone',a);
      put(ctx,'pillar','#ff6227',x,h*.62-1,z,w*.94,.13,w*.94,'light',a);
    }
    const data=new T.BufferAttribute(new Float32Array(360*3),3);
    for(let i=0;i<data.count;i++)data.setXYZ(i,r()*42-21,r()*9,r()*42-21);
    const ash=new T.Points(new T.BufferGeometry().setAttribute('position',data),
      new T.PointsMaterial({size:.065,color:'#ffe0be',transparent:true,opacity:.68,depthWrite:false}));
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
      put(ctx,'disc',['#392b48','#90605c','#b57e54','#53435c','#ba8052','#433349'][j],
        x,y+.01+j*.002,z,r,.002,r);
    }
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16,s=Math.sin(a),c=Math.cos(a);
      put(ctx,'block',i%4?'#4e3452':'#ffb65a',x+4.07*s,y+.021,z+4.07*c,.09,.004,.31,'stone',a);
      if(i%4===0){
        put(ctx,'point','#a06b5a',x+2.56*s,y+.022,z+2.56*c,.33,.004,1.06,'stone',a);
        put(ctx,'point','#e6a35a',x+2.83*s,y+.028,z+2.83*c,.12,.002,.48,'stone',a);
      }
    }
    for(const [u,v,w,d] of [[0,-.37,1.15,.38],[0,.02,.48,.45],[0,.38,.95,.26],[.61,-.46,.47,.2]])
      put(ctx,'block','#cf8e56',x+u,y+.026,z+v,w,.004,d);
  },
  slagFall(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(let i=-3;i<=3;i++){
      const h=10-Math.abs(i)*.9;
      put(ctx,'pillar','#462345',x+i*1.18,y+h*.5,z,1.16,h,1.18,'stone');
      put(ctx,'pillar','#d44315',x+i*1.18,y+h,z,.95,.16,.98,'light');
      for(let j=0;j<3;j++){
        const u=x+i*1.18+(j-1)*.31;
        put(ctx,'block',['#e44a1e','#ffac20','#ff6418'][j],u,y+h*.5,z+1.12,.32,h,.32,'light');
        put(ctx,'halo','#cf3706',u,y+1.2,z+1.5,3.8,2.7,1,'halo');
      }
    }
    ctx.boxes.push({x0:x-4.55,x1:x+4.55,z0:z-1,z1:z+1.25});
  },
  obsidianFan(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(let i=-2;i<=2;i++){
      const h=3.5-Math.abs(i)*.99;
      put(ctx,'shard','#342443',x+i*.37,y-.1,z,.51,h,.51,'edged',0,-i*.27);
      put(ctx,'shard','#cf70fe',x+i*.37,y,z+.35,.15,h*.91,.13,'light',0,-i*.27);
    }
    put(ctx,'halo','#813fb4',x,y+.14,z,5,5,1,'halo',0,0,-Math.PI/2);
    ctx.circles.push({x,z,r:1.24});
  },
  forgeArch(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(const s of [-1,1]){
      const u=x+4*s;
      for(let i=0;i<6;i++){
        put(ctx,'block',i%2?'#763d53':'#52334c',u,y+.5+i,z,1.77,.98,1.8,'edged');
        put(ctx,'block','#ff9129',u,y+.5+i,z+.92,.17,.82,.06,'light');
      }
      for(const h of [.36,4.8,6])put(ctx,'block','#ba7442',u,y+h,z,2.2,.38,2,'edged');
      put(ctx,'block','#442743',x+s*2.88,y+6.56,z,4.25,.81,1.77,'edged');
      put(ctx,'point','#ffbf34',u,y+7.8,z,.61,1.15,.61,'light');
      ctx.boxes.push({x0:u-1.1,x1:u+1.1,z0:z-1,z1:z+1});
    }
  },
  cinderSeam(ctx,{x,z}){
    const y=ctx.heightAt(x,z)+.024,r=mulberry32(Math.floor(x*281+z*27));
    let u=x-2,v=z;
    for(let i=0;i<10;i++){
      const d=r()-.5,w=.46;
      put(ctx,'block','#ff7734',u+w/2,y,v+d/2,Math.hypot(w,d)+.03,.01,.045,'light',Math.atan2(-d,w));
      put(ctx,'halo','#802008',u,y+.01,v,1.14,1.14,1,'halo',0,0,-Math.PI/2);
      u+=w;v+=d;
    }
  }
};
