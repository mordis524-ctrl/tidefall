import * as T from 'three';
import {part, shapes, paints} from './pieces.js';

// Animate small groups together. Each callback sets a local transform on a
// reusable object, so neither geometry nor temporary matrices churn per frame.
const animated=new WeakMap();
export function moving(ctx,key,finish,colors,pose,partName,batch=''){
  // Pack identical effects in play. Creator needs independent transforms.
  if(!animated.has(ctx))animated.set(ctx,new Map());
  const pool=animated.get(ctx),id=batch+':'+key+':'+partName;
  const combine=batch && ctx.scene.isScene;
  let group=combine && pool.get(id);
  if(!group || group.mesh.count+colors.length>group.mesh.instanceMatrix.count){
    const m=new T.InstancedMesh(shapes[key],paints[finish],combine?128:colors.length);
    const o=new T.Object3D(),poses=[];
    m.count=0;
    m.userData.part=partName;
    m.frustumCulled=false;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage);
    ctx.scene.add(m);
    const tick=t=>{
      for(let j=0;j<poses.length;j++)for(let i=0;i<colors.length;i++){
        poses[j](o,i,t);
        o.updateMatrix();
        const index=batch==='steam'?i*poses.length+j:j*colors.length+i;
        m.setMatrixAt(index,o.matrix);
      }
      m.instanceMatrix.needsUpdate=true;
    };
    ctx.handles['accent'+m.id]=tick;
    group={mesh:m,poses,tick};
    if(combine)pool.set(id,group);
  }
  group.poses.push(pose);
  for(const color of colors)group.mesh.setColorAt(group.mesh.count++,new T.Color(color));
  group.tick(0);
}

export function lamps(ctx,sites,style,phase=0){
  const ice=style==='ice',fire=style==='fire',h=fire?1.18:2.02;
  const gold=ice?'#96dcff':'#ffae37',dark='#372948';
  const bases=sites.map(([x,z])=>[x,z,ctx.heightAt(x,z)]);
  for(const [x,z,y] of bases){
    const post=(color,a,r,b,finish='edged')=>part(ctx,fire?(a>=h-.15?'bowl':'legs'):(a>=h-.15?'cap':'post'),'pillar',color,x,y+a,z,r,b,r,finish);
    post(dark,.18,.48,.36);
    post(fire?'#ac5541':'#664055',h/2,.19,h);
    for(const a of [.36,h-.35])post(gold,a,.26,.1,'stone');
    post(dark,h-.15,fire?.64:.42,.3);
    post(gold,h,fire?.67:.44,.1);
    if(!fire){
      for(const s of [-1,1])part(ctx,'cap','block',dark,x+s*.31,y+h+.36,z,.07,.76,.08);
      part(ctx,'cap','cone',ice?'#83d6ff':'#187988',x,y+h+.95,z,.54,.52,.54,'edged');
      post(gold,h+1.2,.085,.2,'stone');
    }
    part(ctx,fire?'flame':'glow','halo',ice?'#318dff':'#fa6118',x,y+.08,z,4.6,4.6,1,'halo',0,0,-Math.PI/2);
    ctx.circles.push({x,z,r:fire?.62:.46});
  }
  moving(ctx,'point','light',bases.flatMap(()=>[ice?'#38cfff':'#ff7726','#fffca1']),(o,i,t)=>{
    const [x,z,y]=bases[i>>1];
    i+=phase*2;
    const f=Math.sin(t*7+i*.6)+.4*Math.sin(t*17+i);
    const r=(fire?.45:.29)*(i%2?.55:1),b=(fire?.7:.36)*(1+f*.12)*(i%2?.72:1);
    o.position.set(x,y+h+b*.83,z+(i%2?r:0));
    o.scale.set(r,b,r);
    o.rotation.z=.12*f;
  },fire?'flame':'glow',style);
  moving(ctx,'halo','halo',bases.map(()=>ice?'#439aff':'#ff7725'),(o,i,t)=>{
    const [x,z,y]=bases[i],r=3.9+.42*Math.sin(t*7+i+phase);
    o.position.set(x,y+h+.51,z+.37);
    o.rotation.x=-.65;
    o.scale.set(r,r,1);
  },fire?'flame':'glow',style);
}

export function cask(ctx,x,z,snow=false){
  const y=ctx.heightAt(x,z);
  part(ctx,'wood','pillar','#b85e32',x,y+.69,z,.58,1.38,.58,'edged');
  for(const h of [.16,1.17,1.37])part(ctx,'bands','pillar','#473750',x,y+h,z,.63-h*.044,.1,.63-h*.044);
  if(snow)part(ctx,'snow','ball','#e1faff',x,y+1.42,z,.62,.2,.62,'shine');
  ctx.circles.push({x,z,r:.6});
}
