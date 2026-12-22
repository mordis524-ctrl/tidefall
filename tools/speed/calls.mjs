import {open} from './harness.mjs';const [,,dir,q,x,z]=process.argv;
const g=await open(dir,q);await g.load();await g.step(30,false);
const r=await g.p.evaluate(([x,z])=>{if(x)tfRares.player.position.set(+x,0,+z);__draw=false;for(let i=0;i<40;i++)__pump();const m={};const R=C.renderer;
 const o=R.renderBufferDirect;R.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){const a=R.info.render.triangles;o.call(R,cam,sc,geo,mat,obj,grp);const t=R.info.render.triangles-a;
  let n=0,nm='';for(let p=obj;p&&p!==C.scene;p=p.parent){nm=(p.name||p.userData.part||p.type)+'/'+nm;n++;}
  const k=(mat.isMeshDepthMaterial?'S':obj.userData.ol?'O':'M')+' '+nm+' '+geo.type+(obj.isInstancedMesh?' INST':'')+' cast'+obj.castShadow;const e=m[k]??=[0,0];e[0]+=t;e[1]++;};
 R.info.reset();__draw=true;__pump();return Object.entries(m).sort((a,b)=>b[1][1]-a[1][1]);},[x,z]);
let t=[0,0];for(const [k,v] of r){t[0]+=v[0];t[1]+=v[1];}console.log(q,x,z,'tris,calls',t);
for(const [k,v] of r.slice(0,14))console.log(v[1],v[0],k.slice(0,130));await g.close();
