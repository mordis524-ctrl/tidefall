import * as T from 'three';
import {toonOf,outline,mulberry32,glowTex} from '../core.js';

const snow='#effaff',rock='#5574b2',blue='#289df1',violet='#ad89ff',mint='#79faff';
const shapes={
  block:new T.BoxGeometry(),cone:new T.ConeGeometry(1,1,8),
  lump:new T.DodecahedronGeometry(),point:new T.OctahedronGeometry(),
  disc:new T.CylinderGeometry(1,1,1,48),
  shard:new T.LatheGeometry([[0,0],[.84,0],[1,.68],[0,1]].map(([x,y])=>new T.Vector2(x,y)),6)
};
shapes.shard=shapes.shard.toNonIndexed();
shapes.shard.computeVertexNormals();
const paints={
  stone:toonOf(new T.MeshStandardMaterial()),
  shine:toonOf(new T.MeshStandardMaterial({emissive:'#145588',emissiveIntensity:.6})),
  light:new T.MeshBasicMaterial({toneMapped:false}),
  lake:new T.MeshStandardMaterial({roughness:.14,metalness:.24,emissive:'#08385a'})
};
const batches=new WeakMap(),o=new T.Object3D();
// One growing instance buffer per context, primitive and finish.
function put(ctx,key,color,x,y,z,w,h,d,finish='stone',yaw=0,lean=0){
  if(!batches.has(ctx)) batches.set(ctx,new Map());
  const pool=batches.get(ctx),id=key+finish;
  let m=pool.get(id);
  if(!m||m.count===m.instanceMatrix.count){
    const old=m;
    m=new T.InstancedMesh(shapes[key],paints[finish],old?old.count*2:32);
    m.count=old?.count||0;
    m.castShadow=finish==='stone'||key==='shard';
    m.receiveShadow=finish!=='light';
    ctx.scene.add(m);
    pool.set(id,m);
    if(old){
      m.instanceMatrix.array.set(old.instanceMatrix.array);
      m.setColorAt(0,new T.Color());
      m.instanceColor.array.set(old.instanceColor.array);
      ctx.scene.remove(old);
      old.dispose();
    }
  }
  o.position.set(x,y,z);
  o.scale.set(w,h,d);
  o.rotation.set(0,yaw,lean,'YXZ');
  o.updateMatrix();
  m.setMatrixAt(m.count,o.matrix);
  m.setColorAt(m.count++,new T.Color(color));
  m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
  m.boundingSphere=null;
}
function collider(ctx,x,z,w,d){
  ctx.boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
}
function lamp(ctx,x,y,z){
  put(ctx,'block','#522d59',x,y+.8,z,.15,1.6,.15);
  put(ctx,'block','#ffae32',x,y+1.74,z,.5,.68,.5,'light',.78);
  for(const h of [1.36,2.14]) put(ctx,'cone','#723856',x,y+h,z,.55,.33,.55);
  put(ctx,'cone',snow,x,y+2.25,z,.41,.26,.41);
  const light=new T.PointLight('#ff8936',18,6);
  light.position.set(x,y+1.75,z);
  ctx.scene.add(light);
  ctx.circles.push({x,z,r:.28});
}

export const ICE_KIT={
  iceTerrain(ctx,{seed=42}){
    const g=new T.PlaneGeometry(144,144,144,144).rotateX(-Math.PI/2);
    const p=g.attributes.position,colors=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      p.setY(i,ctx.heightAt(x,z));
      const c=new T.Color('#77a7ec').lerp(new T.Color(snow),.5+.28*Math.cos(x*.5+z*.31)+.2*Math.sin(z*.94));
      colors.push(c.r,c.g,c.b);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const mat=toonOf(new T.MeshStandardMaterial());
    mat.vertexColors=true;
    const floor=new T.Mesh(g,mat);
    floor.receiveShadow=true;
    ctx.scene.add(floor);
    const rand=mulberry32(seed);
    for(let i=0;i<84;i++){
      const t=i*Math.PI/42,r=(ctx.size+7+rand()*4)/Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t)));
      const x=r*Math.cos(t),z=r*Math.sin(t),h=3+rand()*7;
      put(ctx,'lump',i%2?rock:'#7563ac',x,0,z,4,h,4,'stone',t);
      put(ctx,'lump',snow,x,h*.82,z,2.8,h*.26,2.8,'stone',t);
      ctx.circles.push({x,z,r:3.65});
    }
    for(let i=0;i<340;i++){
      const x=(rand()-.5)*36,z=(rand()-.5)*36;
      put(ctx,'lump',i%3?snow:'#a6dfff',x,.005,z,.04+rand()*.14,.022,.08);
    }
  },

  iceWallRun(ctx,{axis='x',at,from,to,height=3,gaps=[]}){
    const along=axis==='x',n=Math.ceil((to-from)/2.4),len=(to-from)/n;
    for(let i=0;i<n;i++){
      const mid=from+(i+.5)*len;
      if(gaps.some(([lo,hi])=>mid>=lo&&mid<=hi)) continue;
      const x=along?mid:at,z=along?at:mid,h=height*(.95+.07*Math.cos(i*3));
      const w=along?len:1.3,d=along?1.3:len;
      collider(ctx,x,z,w,d);
      for(let j=0;j<3;j++) put(ctx,'block',(j+i)%2?rock:'#749dda',x,h*(j+.5)/3,z,w-.035,h/3-.025,d-.035);
      put(ctx,'block',snow,x,h,z,w+.22,.31,d+.22);
      if(i%3===0) put(ctx,'block','#a3caff',x,h+.34,z,1,.55,1);
      ICE_KIT.icicles(ctx,{x:along?x:x-Math.sign(x)*.68,z:along?z-Math.sign(z)*.68:z,y:h,axis,hanging:true,count:5,length:len});
    }
  },

  iceArch(ctx,{x,z,width=8,height=4}){
    for(const s of [-1,1]){
      const cx=x+s*width/2;
      collider(ctx,cx,z,1.7,2);
      put(ctx,'block',rock,cx,height/2,z,1.7,height,2);
      for(const y of [.32,height-.23]) put(ctx,'block','#abbffe',cx,y,z,2,.6,2.35);
      put(ctx,'point',mint,cx,height*.53,z+1,.45,1,.22,'light');
      lamp(ctx,cx,0,z+1.84);
    }
    for(let i=0;i<=12;i++){
      const t=(i-6)*Math.PI/12;
      put(ctx,'block',i%2?'#8cafff':rock,x+width*.5*Math.sin(t),height+width*.5*Math.cos(t),z,width*.136,1.35,1.9,'stone',0,-t);
      put(ctx,'lump',snow,x+(width*.5+.67)*Math.sin(t),height+(width*.5+.67)*Math.cos(t),z,.91,.29,1.14,'stone',0,-t);
    }
    const crest=new T.Mesh(shapes.point,paints.shine);
    crest.position.set(x,height+width*.5,z+1);
    crest.scale.set(.78,1.44,.65);
    outline(crest,.06);
    ctx.scene.add(crest);
    for(const s of [-1,1]) ICE_KIT.icicles(ctx,{x:x+s*2,z:z+.9,y:height+width*.39,hanging:true,length:2});
  },

  crystalCluster(ctx,{x,z,size=1}){
    const y=ctx.heightAt(x,z);
    for(let i=0;i<7;i++){
      const t=i*2.4,h=size*(i?1.3+i*.32:4.6),r=i?size*.65:0;
      const cx=x+Math.cos(t)*r,cz=z-Math.sin(t)*r;
      put(ctx,'shard',[blue,mint,violet,snow][i%4],cx,y,cz,h*.174,h,h*.174,'shine',t,i?-.53:0);
      put(ctx,'point','#cdffff',cx+Math.cos(t)*h*(i?.38:.17),y+h*.58,cz-Math.sin(t)*h*(i?.38:.17),.07,h*.25,.07,'light',t,i?-.53:0);
    }
    ctx.circles.push({x,z,r:size*1.18});
  },

  icicles(ctx,{x,z,y=ctx.heightAt(x,z),count=7,length=2,axis='x',hanging=false}){
    for(let i=0;i<count;i++){
      const off=((i+.5)/count-.5)*length,h=.44+.83*Math.abs(Math.sin(i*4+x));
      const cx=x+(axis==='x'?off:0),cz=z+(axis==='z'?off:0);
      put(ctx,'cone',i%2?mint:snow,cx,y+(hanging?-1:1)*h*.5,cz,.155,h,.155,'shine',0,hanging?Math.PI:0);
    }
    if(!hanging) collider(ctx,x,z,axis==='x'?length:.34,axis==='z'?length:.34);
  },

  frozenLake(ctx,{x,z,r=5,depth=r,sigil=false}){
    const y=ctx.heightAt(x,z);
    put(ctx,'disc','#86f4ff',x,y+.014,z,r+.22,.02,depth+.22,'shine');
    put(ctx,'disc','#2ea9ee',x,y+.032,z,r,.024,depth,'lake');
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6;
      put(ctx,'block','#a2f6ff',x+r*.8*Math.cos(t),y+.05,z+depth*.8*Math.sin(t),r*.23,.01,.052,'shine',-t+.72);
    }
    if(!sigil)return;
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3;
      const bar=(u,v,length,angle)=>put(ctx,'block','#adfaff',x+u*Math.cos(t)-v*Math.sin(t),y+.064,z+u*Math.sin(t)+v*Math.cos(t),length,.014,.13,'light',-t-angle);
      bar(r*.35,0,r*.7,0);
      for(const s of [-1,1]) bar(r*.52,r*.09*s,r*.25,s*.8);
    }
  },

  snowDrift(ctx,{x,z,size=1}){
    put(ctx,'lump',snow,x,ctx.heightAt(x,z),z,size,.49*size,size*.74);
    ctx.circles.push({x,z,r:size*.78});
  },

  frostPine(ctx,{x,z,size=1}){
    const y=ctx.heightAt(x,z);
    put(ctx,'block','#623956',x,y+size,z,.48*size,2*size,.48*size);
    for(let i=0;i<4;i++){
      const r=size*(1.85-i*.34),cy=y+size*(2+i*.97);
      put(ctx,'cone',i%2?'#15628f':'#1c83a1',x,cy,z,r,2.52*size,r);
      put(ctx,'cone',snow,x,cy+size*.37,z,r*.89,2.18*size,r*.89);
    }
    ctx.circles.push({x,z,r:size*.78});
  },

  glowingFrostFlowers(ctx,{x,z,count=7}){
    for(let i=0;i<count;i++){
      const cx=x+.53*Math.sqrt(i)*Math.cos(i*2.4),cz=z+.53*Math.sqrt(i)*Math.sin(i*2.4),y=ctx.heightAt(cx,cz);
      put(ctx,'block','#147585',cx,y+.21,cz,.05,.42,.05);
      for(let j=0;j<5;j++){
        const t=j*Math.PI*.4;
        put(ctx,'point',i%2?'#e789ff':mint,cx+.16*Math.cos(t),y+.45,cz-.16*Math.sin(t),.22,.14,.12,'shine',t,.47);
      }
      put(ctx,'lump','#fff799',cx,y+.51,cz,.11,.13,.11,'light');
    }
  },

  snowfall(ctx,{count=1600,seed=76}){
    const rand=mulberry32(seed),g=new T.BufferGeometry();
    const pos=new T.BufferAttribute(new Float32Array(count*3),3);
    for(let i=0;i<count;i++)pos.setXYZ(i,54*rand()-27,14*rand(),54*rand()-27);
    g.setAttribute('position',pos);
    const flakes=new T.Points(g,new T.PointsMaterial({map:glowTex,size:.4,transparent:true,depthWrite:false,toneMapped:false}));
    ctx.scene.add(flakes);
    const start=pos.array.slice();
    ctx.handles.driftSnow=t=>{
      for(let i=0;i<count;i++){
        pos.setX(i,start[i*3]+Math.sin(i+t*.7)*.8);
        pos.setY(i,14-(start[i*3+1]+t*(.67+(i%7)*.14))%14);
      }
      pos.needsUpdate=true;
    };
  }
};
