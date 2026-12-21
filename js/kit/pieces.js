import * as T from 'three';
import {toonOf,OUTLINE_COL,glowTex} from '../core.js';

export const shapes={
  pillar:new T.CylinderGeometry(.87,1,1,7),
  ball:new T.SphereGeometry(1,12,8),
  ring:new T.TorusGeometry(1,.085,6,36),
  halo:new T.PlaneGeometry(),
  block:new T.BoxGeometry(),cone:new T.ConeGeometry(1,1,8),
  lump:new T.DodecahedronGeometry(),point:new T.OctahedronGeometry(),
  dome:new T.SphereGeometry(1,12,8),   // smooth round shape (town: bigger leaves, canopies, cushions)
  disc:new T.CylinderGeometry(1,1,1,48),
  shard:new T.LatheGeometry([[0,0],[.84,0],[1,.68],[0,1]].map(([x,y])=>new T.Vector2(x,y)),6)
};
shapes.shard=shapes.shard.toNonIndexed();
shapes.shard.computeVertexNormals();
export const paints={
  ink:new T.MeshBasicMaterial({color:OUTLINE_COL,side:T.BackSide}),
  halo:new T.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),
  glass:new T.MeshBasicMaterial({transparent:true,opacity:.42,depthWrite:false}),
  stone:toonOf(new T.MeshStandardMaterial()),
  shine:toonOf(new T.MeshStandardMaterial({emissive:'#145588',emissiveIntensity:.6})),
  light:new T.MeshBasicMaterial({toneMapped:false}),
  lake:new T.MeshStandardMaterial({roughness:.14,metalness:.24,emissive:'#08385a'})
};
const batches=new WeakMap(),o=new T.Object3D();
// One growing instance buffer per context, primitive and finish.
export function put(ctx,key,color,x,y,z,w,h,d,finish='stone',yaw=0,lean=0,pitch=0,part=''){
  // Core outline skips instances. Expand only the selected silhouettes in a shared back-face batch.
  if(finish==='edged'){
    put(ctx,key,0xffffff,x,y,z,w+.045,h+.055,d+.045,'ink',yaw,lean,pitch,part);
    finish='stone';
  }
  if(!batches.has(ctx)) batches.set(ctx,new Map());
  // GRAPHICS: a single batch must share one surface response.
  const surface = ctx.look || ctx.paint ? (finish==='lake' ? 'sea' : finish==='greenLeaves' ? 'leaf'
    : /^(ice|veins|crystals|snow|frost)$/.test(part) ? 'ice' : ctx.surface || '') : '';
  const pool=batches.get(ctx),id=key+finish+':'+part+':'+surface;
  let m=pool.get(id);
  if(!m||m.count===m.instanceMatrix.count){
    const old=m;
    m=new T.InstancedMesh(shapes[key],paints[finish],old?old.count*2:32);
    if(part && m.material.isMeshStandardMaterial)m.material=toonOf(m.material);
    m.count=old?.count||0;
    m.castShadow=finish==='stone'||(key==='shard'&&finish==='shine')||['greenBark','greenMass','greenLeaves'].includes(finish)
      ||!!paints[finish].userData.castShadow;   // LOOKSTD: a paint can opt in to shadows (js/kit/groveTree.js)
    if(part)m.userData.part=part;
    if(surface)m.userData.finish=surface;
    if(finish==='ink'&&part)m.userData.ol=true;
    m.receiveShadow=m.castShadow;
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
  o.rotation.set(pitch,yaw,lean,'YXZ');
  o.updateMatrix();
  m.setMatrixAt(m.count,o.matrix);
  m.setColorAt(m.count++,new T.Color(color));
  m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
  m.boundingSphere=null;
  return {pool,id,i:m.count-1};   // LOOKSTD: lets a piece move its own instances later (lantern swing, js/kit/townLook.js)
}

// Creator and customized placements get separate batches for each paintable
// part. Untouched scenery goes straight to the world scene, where combining
// identical finishes preserves the original draw order and instance count.
export function part(ctx,name,key,color,x,y,z,w,h,d,finish,yaw,lean,pitch){
  put(ctx,key,color,x,y,z,w,h,d,finish,yaw,lean,pitch,ctx.scene.isScene && !(ctx.look && /^(leaves|flowers|cloth|kelp|ice|snow|frost|crystals|veins)$/.test(name))?'':name);
}
