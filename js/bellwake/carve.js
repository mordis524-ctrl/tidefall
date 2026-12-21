import * as T from 'three';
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
export const sculpture=draw=>new T.Mesh(carve(draw),finish);

export function tree(palette,seed){
  return carve((o,line,lamp,r)=>{
    for(let i=0;i<7;i++){
      const a=i*2.4;line(p.bark,[0,.64,0],[Math.cos(a)*.94,.03,Math.sin(a)*.94],.16);
    }
    line(p.bark,[0,.1,0],[.24,1.55,0],.39);
    line(p.grain,[.15,.1,.31],[.39,1.52,.31],.067);
    line(p.bark,[.24,1.5,0],[-.22,3.25,0],.32);
    for(let i=0;i<8;i++){
      const a=i*2.4+r()*.3,d=i===7?0:1.34+r()*.77,x=Math.cos(a)*d,z=Math.sin(a)*d,
        h=3.05+i*.18+r()*.42,s=.86+r()*.36;
      line(p.bark,[.09,1.35+i*.19,0],[x*.66,h-1,z*.66],.178);
      line(p.bark,[x*.66,h-1,z*.66],[x,h-.19,z],.105);
      if(i%3===0){
        line(p.bark,[x,h,z],[x,h-1.32,z],.023);lamp(x,h-1.52,z,.9);
      }
      // Deep scalloped underpaint, rounded middle, broken sunlit ridges, petal sprays.
      o('puff',palette[3],x,h-.2,z,s*1.27,s*.76,s*1.12,0,a);
      o('puff',palette[4],x,h+.1,z,s*1.34,s*.85,s*1.3,0,a+.2);
      for(let j=0;j<6;j++){
        const b=a+j*2.4,u=x+Math.sin(b)*.82*s,v=z+Math.cos(b)*.82*s,k=h+.33+r()*.34;
        o('bud',palette[j%3?5:4],u,k,v,.74*s,.55*s,.71*s,0,b);
        if(j%2)o('bud',palette[6],u-.13,k+.31,v,.51*s,.29*s,.52*s,0,b);
        o('gem',palette[5],u+Math.sin(b)*.46,k-.51,v+Math.cos(b)*.46,.17,.34+r()*.45,.2,0,b);
      }
    }
    for(let i=0;i<47;i++){
      const a=r()*6.28,d=.7+r()*2.65;
      o('gem',palette[4+i%3],Math.cos(a)*d,.035,Math.sin(a)*d,.072,.027,.14,0,a);
    }
  },seed);
}
export function flowers(pal){
  return carve((o,line,lamp,r)=>{
    for(let i=0;i<12;i++){
      const x=r()*1.6-.8,z=r()*1.1-.55,h=.16+r()*.23;
      o('gem',i%2?pal[2]:p.reed,x,h*.57,z,.083,h*.67,.058,0,i*2.39,.42);
      if(i%3===0){
        o('bud',pal[7],x,h,z,.15,.096,.15);
        o('bud',p.light,x,h+.07,z,.063);
      }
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
  }
  o('gem','+'+p.aqua,0,5.99,0,.23,.61,.23);
  o('hoop',p.gold,0,3.51,0,.29,.3,.29);
  o('puff',p.sun,0,2.88,0,.69,.63,.69);
  o('cap',p.gold,0,2.51,0,.78,1.46,.78);
  o('rod',p.sun,0,1.84,0,.87,.17,.87);
  o('rod',p.ink,0,1.72,0,.76,.08,.76);o('bud','+'+p.aqua,0,1.61,0,.24);
});
