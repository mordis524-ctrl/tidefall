import * as T from 'three';
import {paint as p,stream} from '../zones/bellwake.js';
import {carve} from './carve.js';
import {leafEdge} from '../graphics/leafEdge.js';   // LOOKS
import {NEW} from '../data/newLooks.js';
import {PETALS as L} from '../data/petalLooks.js';
const SOFT=NEW.softPetals;

// A neutral five-flower wash. The regional ramp supplies the pigment on every card.
function spray(){
  const cv=document.createElement('canvas');cv.width=cv.height=256;
  const g=cv.getContext('2d');
  for(const [x,y,r,a] of [[77,69,58,.4],[184,92,59,1],[62,174,48,.8],[160,190,57,.2],[124,127,68,1.3]]){
    g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);
    const wash=g.createLinearGradient(0,0,0,-1);
    for(const [t,v] of SOFT?[[0,255*L.sharp],[.22,170],[.5,226],[.85,255],[1,250]]:[[0,104],[.36,192],[.82,255],[1,239]])wash.addColorStop(t,'rgb('+(SOFT?[255*(v/255)**L.warm,v,v].map(Math.round):[v,v,v])+')');
    for(let j=0;j<5;j++){
      g.rotate(Math.PI*2/5);g.fillStyle=wash;g.beginPath();g.moveTo(0,.03);
      g.bezierCurveTo(-.71,-.6,-.36,-1.14,0,-.86);
      g.bezierCurveTo(.29,-1.13,.68,-.64,0,.03);g.fill();
      if(!SOFT)g.fillStyle=p.light,g.beginPath(),g.arc(0,-.2,.048,0,Math.PI*2),g.fill();
    }
    if(SOFT)g.globalAlpha=L.heart;
    g.fillStyle=p.sun;g.beginPath();g.arc(0,0,.137,0,Math.PI*2);g.fill();g.restore();
  }
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  if(SOFT)map.anisotropy=4;
  return leafEdge(new T.MeshBasicMaterial({map,alphaTest:.44,side:T.DoubleSide,vertexColors:true,toneMapped:false}));
}
export const petals=spray();

// Bake one indexed card carpet per variety, then instance whole crowns in the tile batches.
function cards(){
  const xyz=[],uv=[],rgb=[],idx=[],mid=[],v=new T.Vector3(),c=new T.Color(),q=new T.Euler(),Q=new T.Quaternion(),spin=new T.Quaternion(),UP=new T.Vector3(0,1,0);
  // LOOKS: a flower that looks along n (any length), turned by `turn` around it
  function face(col,x,y,z,w,n,turn){Q.setFromUnitVectors(UP,n.normalize()).multiply(spin.setFromAxisAngle(UP,turn));put(col,x,y,z,w);}
  function add(col,x,y,z,w,tilt,turn,roll){Q.setFromEuler(q.set(tilt,turn,roll,'YXZ'));put(col,x,y,z,w);}
  function put(col,x,y,z,w){
    const base=xyz.length/3;c.set(col);
    for(let i=0;i<4;i++){
      const a=i%2,b=i>>1;
      v.set((a-.5)*w,0,(b-.5)*w).applyQuaternion(Q);
      xyz.push(x+v.x,y+v.y,z+v.z);uv.push(a,b);rgb.push(c.r,c.g,c.b);mid.push(x,y,z);
    }
    idx.push(base,base+2,base+1,base+2,base+3,base+1);
  }
  function bake(){
    const geo=new T.BufferGeometry();geo.setIndex(idx);
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeBoundingSphere();
    geo.setAttribute('mid',new T.Float32BufferAttribute(mid,3));   // the middle of each card: the petal window takes whole cards (visibility.js)
    geo.userData.petals=true;return geo;
  }
  return {add,face,bake};
}
// LOOKS: the color of a flower from its place. Four steps as before (belly, side, light, top), with soft crossings.
const A=new T.Color(),B=new T.Color(),STEPS=[-.38,.15,.6,1.02];
function ramp(pal,v){let i=0;while(i<3&&v>STEPS[i+1])i++;const j=Math.min(3,i+1),t=j===i?0:Math.min(1,Math.max(0,(v-STEPS[i])/(STEPS[j]-STEPS[i]))),k=Math.min(1,Math.max(0,(t-.5)/L.blend+.5));
  return A.set(pal[3+i]).lerp(B.set(pal[3+j]),k*k*(3-2*k)).getHex();}
const N=new T.Vector3();
export function orchard(pal,seed,density=108){
  const r=stream(seed),sprays=cards(),limbs=[];
  for(let i=0;i<9;i++){
    const a=i*2.4+r()*.42,d=i===8?.31:1.39+r()*.65,x=Math.cos(a)*d,z=Math.sin(a)*d;
    const y=3.1+i*.195+r()*.38,s=1.03+r()*.32;
    limbs.push([x,y,z]);
    for(let j=0;j<density;j++){
      const h=r()*2-1,b=j*2.4,u=Math.sqrt(1-h*h),nx=u*Math.cos(b),nz=u*Math.sin(b);
      const depth=.46+.56*Math.pow(r(),.44),k=depth*s;
      if(SOFT){   // LOOKS: turned outward and up, colored by its place
        const v=.20*(y-3.7)+.78*h+.14*(nz-nx)+.40*(depth-.8)+(r()-.5)*2*L.chance+.08;N.set(nx*L.out+(r()-.5)*2*L.loose,h*L.out+L.up,nz*L.out+(r()-.5)*2*L.loose);
        sprays.face(ramp(pal,v),x+nx*k*1.12,y+h*k*.76,z+nz*k,(L.size[0]+r()*L.size[1])*s,N,r()*6.28);continue;
      }
      const value=.26*(y-3)+.65*h+.16*(nz-nx)+.45*(depth-.8)+r()*.23;
      const col=pal[value<-.06?3:value<.37?4:value<.84?5:6];
      sprays.add(col,x+nx*k*1.12,y+h*k*.76,z+nz*k,(.47+r()*.55)*s,
        (r()-.5)*1.48,r()*6.28,(r()-.5)*1.36);
    }
  }
  for(let i=0;i<124;i++){
    const a=r()*6.28,d=.48+r()*3;
    sprays.add(pal[4+i%3],Math.cos(a)*d,.035+r()*.013,Math.sin(a)*d,.08+r()**3*.35,0,a,0);
  }
  const wood=carve((o,line,lamp)=>{
    for(let i=0;i<8;i++){
      const a=i*2.4,x=Math.cos(a),z=Math.sin(a);
      line(p.bark,[.18*x,.78,.18*z],[x*1.08,.01,z*1.08],.148);
      line(i%2?p.grain:p.bark,[.31*x,.16,.31*z],[.28+.27*x,1.56,.27*z],.117);
    }
    line(p.bark,[0,.1,0],[.28,1.55,0],.42);
    line(p.bark,[.28,1.5,0],[-.22,3.25,0],.32);
    limbs.forEach(([x,y,z],i)=>{
      const elbow=[x*.73,y-1,z*.73];
      line(p.bark,[.17-.046*i,1.35+i*.19,0],elbow,.167);
      line(p.bark,elbow,[x,y,z],.102);
      if(i%3===0){line(p.bark,[x,y,z],[x,y-1.28,z],.024);lamp(x,y-1.52,z,1.07);}
    });
  },seed);
  wood.userData.trunk=true;return [wood,sprays.bake()];
}
export function meadow(pal){
  const bed=cards(),r=stream(761);
  for(let i=0;i<7;i++)bed.add(i%3?pal[7]:pal[5],r()*1.44-.72,.15+r()*.18,r()-.5,.23+r()*.29,r()*.94,i*2.4,r()*.6);
  return bed.bake();
}

// A rock garden with an uneven skirt of saxifrage. One shared card mesh per biome.
// The bare stone is reserved for outcrops beyond the surf.
export function cushion(pal){
  const b=cards(),r=stream(713);
  const spots=Array.from({length:L.bush.patches},(_,i)=>new T.Vector3().setFromSphericalCoords(1,.35+i*.32,i*2.4+.5));   // LOOKS: where this bush blooms
  for(const [x,z,h] of [[-.54,.03,.84],[.46,-.24,.66],[.38,.48,.45]]){
    for(let i=0;i<58;i++){
      const a=i*2.4,v=r(),u=Math.sqrt(1-v*v),dx=Math.cos(a)*u,dz=Math.sin(a)*u;
      if(SOFT){const lit=v+.2*(dz-dx)+(r()-.5)*.2+.12,bloom=spots.some(q=>N.set(dx,v,dz).distanceTo(q)<L.bush.wide*(.75+.5*r()));
        const col=bloom?(lit>1.02&&r()<.4?pal[6]:pal[5]):lit<.36?p.moss:lit<.74?pal[1]:lit<1.08?pal[0]:pal[2];
        N.set(dx*L.out+(r()-.5)*2*L.loose,v*L.out+L.up*.8,dz*L.out+(r()-.5)*2*L.loose);b.face(col,x+dx*h*.95,h*(.55+.69*v),z+dz*h*.91,h*(.46+r()*.4),N,r()*6.28);continue;}
      const tint=v+.22*(dz-dx)+r()*.31;
      const col=i%7===0?pal[7]:i%11===0?pal[5]:tint<.38?p.moss:tint<.72?pal[1]:tint<1.1?pal[0]:pal[2];
      b.add(col,x+dx*h*.95,h*(.55+.69*v),z+dz*h*.91,h*(.41+r()*.45),.87*u,Math.PI/2-a,r()*.64-.32);
    }
  }
  for(let i=0;i<36;i++){
    const a=i*2.4,s=.82+r()*.68;
    b.add(i%3?pal[2]:pal[7],1.18*s*Math.sin(a),.04,s*Math.cos(a),.11+r()*.19,0,a,0);
  }
  return b.bake();
}
