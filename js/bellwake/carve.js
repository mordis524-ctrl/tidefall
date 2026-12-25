import * as T from 'three';
import {NEW} from '../data/newLooks.js';
import {paint as p,stream} from '../zones/bellwake.js';

// Bake a little sculpture once. All its parts share one vertex-colour draw per batch.
// A leading + on a swatch asks for luminous paint.
const primitives={
  bud:new T.IcosahedronGeometry(1), puff:new T.DodecahedronGeometry(1),
  rod:new T.CylinderGeometry(1,1,1,8), cap:new T.CylinderGeometry(.2,1,1,8),
  box:new T.BoxGeometry(),gem:new T.OctahedronGeometry(1),
  hoop:new T.TorusGeometry(1,.068,5,24), disc:new T.CircleGeometry(1,16).rotateX(-Math.PI/2)
};
export function carve(draw,seed=381){
  const xyz=[],rgb=[],idx=[],m=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),c=new T.Color(),rot=new T.Euler();
  function put(shape,color,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
    const geo=primitives[shape],a=geo.attributes.position,base=xyz.length/3;
    if(rx?.isQuaternion)q.copy(rx);else q.setFromEuler(rot.set(rx,ry,rz,'YXZ'));
    m.compose(v.set(x,y,z),q,new T.Vector3(w,h,d));
    if(color[0]==='+')c.set(color.slice(1)).multiplyScalar(3.2);else c.set(color);
    for(let i=0;i<a.count;i++){
      v.fromBufferAttribute(a,i).applyMatrix4(m);xyz.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);
    }
    if(geo.index)for(const i of geo.index.array)idx.push(base+i);
    else for(let i=0;i<a.count;i++)idx.push(base+i);
  }
  function limb(col,a,b,r){
    const u=new T.Vector3(...a),v=new T.Vector3(...b).sub(u),len=v.length();
    put('rod',col,...u.addScaledVector(v,.5).toArray(),r,len,r,
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));
  }
  function lamp(x,y,z,s){
    put('rod',p.ink,x,y,z,.21*s,.55*s,.21*s);
    put('puff','+'+p.glow,x,y,z,.26*s,.32*s,.26*s);
    put('cap',p.roof,x,y+.32*s,z,.32*s,.19*s,.32*s);
    put('gem',p.gold,x,y-.38*s,z,.07*s,.16*s,.07*s);
  }
  draw(put,limb,lamp,stream(seed));
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);geo.computeVertexNormals();
  return geo;
}
export const finish=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:1});
// The same paint for small things (lamps, posts, stones, signs): they never open up for the hero, only trunks, houses and gates do (js/bellwake/visibility.js).
const small=finish.clone();
// DEMO FIXES: the trunks have a paint of their own, the only one in the Vale that opens for the hero (js/bellwake/visibility.js). Rocks, signs, walls and rails stay whole
export const bark=finish.clone();
export function paintFor(geo){if(NEW.demoFix)return geo.userData.trunk?bark:finish;if(!NEW.heroMark)return finish;if(!geo.boundingBox)geo.computeBoundingBox();const b=geo.boundingBox;return b.max.y-b.min.y<4.2&&Math.max(b.max.x-b.min.x,b.max.z-b.min.z)<3.2?small:finish;}
export const isFinish=m=>m===finish||m===small||m===bark;
export const sculpture=draw=>new T.Mesh(carve(draw),finish);

export function flowers(pal){
  return carve((o,line,lamp,r)=>{
    for(let i=0;i<12;i++){
      const x=r()*1.6-.8,z=r()*1.1-.55,h=.16+r()*.23;
      o('gem','+'+(i%2?pal[2]:p.reed),x,h*.57,z,.083,h*.67,.058,0,i*2.39,.42);
    }
  });
}
export const crag=carve((o,line,lamp,r)=>{
  for(let i=0;i<5;i++){
    const x=r()*1.5-.75,z=r()*1.5-.75,s=r()*.6+.29;
    o('puff',p.stone,x,.24*s,z,s,s*.8,s*.82,.2,i);
    o('bud',p.slate,x,.57*s,z,s*.8,s*.52,s*.76,.1,i);
    o('bud',p.moss,x-.1,.84*s,z,s*.65,s*.26,s*.6,.1,i);
  }
});
export const torch=carve((o,line,lamp)=>{
  o('rod',p.stone,0,.25,0,.32,.5,.32);o('rod',p.bark,0,1.48,0,.107,2.5,.107);
  for(const y of [.51,2.15,2.7])o('rod',p.gold,0,y,0,.15,.11,.15);
  line(p.wood,[-.21,2.55,0],[.95,2.55,0],.084);line(p.bark,[0,2.14,0],[.48,2.55,0],.074);
  lamp(.74,2.11,0,1.18);o('gem','+'+p.glow,0,2.91,0,.14,.22,.14);
});
export const belfry=carve((o,line,lamp)=>{
  for(const [y,r,h,c] of [[.12,1.66,.24,p.stone],[.29,1.48,.15,p.chalk],[.48,1.28,.24,p.slate],[.64,1.19,.1,p.gold]]){
    o('rod',c,0,y,0,r,h,r);
  }
  for(const u of [-1,1]){
    o('rod',p.bark,u,2.36,0,.16,3.7,.16);
    for(const y of [.96,3.1,3.91])o('rod',p.gold,u,y,0,.221,.18,.221);
    lamp(u*1.63,3.47,0,1.01);
  }
  o('box',p.wood,0,3.94,0,3.7,.34,.53);
  for(let i=0;i<2;i++){
    const y=4.25+i*.77,s=2.19-i*.72;
    o('cap',p.gold,0,y,0,s,.62,s*.73);
    o('cap',p.roof,0,y+.13,0,s,.68,s*.73);
    o('cap',p.tile,0,y+.28,0,s*.83,.65,s*.61);
    for(let j=0;j<8;j++){
      const x=Math.sin(j*Math.PI/4)*s,z=Math.cos(j*Math.PI/4)*s*.73;
      line(p.sun,[x,y-.16,z],[x*.19,y+.56,z*.19],.033);
      o('gem','+'+(j%2?p.glow:p.aqua),x,y-.18,z,.072,.13,.072);
    }
  }
  o('gem','+'+p.aqua,0,5.99,0,.23,.61,.23);
  o('hoop',p.gold,0,3.51,0,.29,.3,.29);
  o('puff',p.sun,0,2.88,0,.69,.63,.69);
  o('cap',p.gold,0,2.51,0,.78,1.46,.78);
  for(const y of [2.05,2.19,2.96])o('rod','+'+p.glow,0,y,0,.8-(y-1.94)*.425,.055,.8-(y-1.94)*.425);
  o('gem','+'+p.aqua,0,2.52,.505,.17,.27,.11);
  o('rod',p.sun,0,1.84,0,.87,.17,.87);
  o('rod',p.ink,0,1.72,0,.76,.08,.76);o('bud','+'+p.aqua,0,1.61,0,.24);
});
