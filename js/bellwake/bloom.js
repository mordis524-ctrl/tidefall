import * as T from 'three';
import {paint as p,stream} from '../zones/bellwake.js';
import {carve} from './carve.js';

// A neutral five-flower wash. The regional ramp supplies the pigment on every card.
function spray(){
  const cv=document.createElement('canvas');cv.width=cv.height=256;
  const g=cv.getContext('2d');
  for(const [x,y,r,a] of [[77,69,58,.4],[184,92,59,1],[62,174,48,.8],[160,190,57,.2],[124,127,68,1.3]]){
    g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);
    const wash=g.createLinearGradient(0,0,0,-1);
    for(const [t,v] of [[0,104],[.36,192],[.82,255],[1,239]])wash.addColorStop(t,'rgb('+[v,v,v]+')');
    for(let j=0;j<5;j++){
      g.rotate(Math.PI*2/5);g.fillStyle=wash;g.beginPath();g.moveTo(0,.03);
      g.bezierCurveTo(-.71,-.6,-.36,-1.14,0,-.86);
      g.bezierCurveTo(.29,-1.13,.68,-.64,0,.03);g.fill();
      g.fillStyle=p.light;g.beginPath();g.arc(0,-.2,.048,0,Math.PI*2);g.fill();
    }
    g.fillStyle=p.sun;g.beginPath();g.arc(0,0,.137,0,Math.PI*2);g.fill();g.restore();
  }
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map,alphaTest:.44,side:T.DoubleSide,vertexColors:true,toneMapped:false});
}
export const petals=spray();

// Bake one indexed card carpet per variety, then instance whole crowns in the tile batches.
function cards(){
  const xyz=[],uv=[],rgb=[],idx=[],mid=[],v=new T.Vector3(),c=new T.Color(),q=new T.Euler();
  function add(col,x,y,z,w,tilt,turn,roll){
    const base=xyz.length/3;c.set(col);q.set(tilt,turn,roll,'YXZ');
    for(let i=0;i<4;i++){
      const a=i%2,b=i>>1;
      v.set((a-.5)*w,0,(b-.5)*w).applyEuler(q);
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
  return {add,bake};
}
export function orchard(pal,seed,density=108){
  const r=stream(seed),sprays=cards(),limbs=[];
  for(let i=0;i<9;i++){
    const a=i*2.4+r()*.42,d=i===8?.31:1.39+r()*.65,x=Math.cos(a)*d,z=Math.sin(a)*d;
    const y=3.1+i*.195+r()*.38,s=1.03+r()*.32;
    limbs.push([x,y,z]);
    for(let j=0;j<density;j++){
      const h=r()*2-1,b=j*2.4,u=Math.sqrt(1-h*h),nx=u*Math.cos(b),nz=u*Math.sin(b);
      const depth=.46+.56*Math.pow(r(),.44),k=depth*s;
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
  return [wood,sprays.bake()];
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
  for(const [x,z,h] of [[-.54,.03,.84],[.46,-.24,.66],[.38,.48,.45]]){
    for(let i=0;i<58;i++){
      const a=i*2.4,v=r(),u=Math.sqrt(1-v*v),dx=Math.cos(a)*u,dz=Math.sin(a)*u;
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
