// DEMO: a find gets a piece of ground of its own: moss, a pond, a path, a pool of light, painted with the same brushes as the Vale around it
// (js/kit/groundStrokes.js) and soft at its edge; and real flowers around it, all of them one mesh. Positions are meters from the find.
import * as T from 'three';
import {fineGround} from '../../graphics/fineGround.js';
import {painter,drift,roll} from '../../kit/groundStrokes.js';
import {BROOK,TRACK} from '../../data/valeGround.js';
import {cushion,meadow,petals} from '../../bellwake/bloom.js';
import {regions,wet} from '../../zones/bellwake.js';

export const MOSS={base:'#3f9d68',deep:'#1c5c60',mid:'#37905f',light:'#8ed267',tip:'#e4f79c',bloom:['#fff3dc','#ffb3d0','#ffe27e']};
export const BLUE_MOSS={base:'#2f8f92',deep:'#234f88',mid:'#2f8590',light:'#74d6b4',tip:'#d2fbe0',bloom:['#ffc4e8','#fff3dc','#d2b8ff']};
const PX=26;
// at = middle, r = how far it reaches, dry: keep it off the brook (site = where the find stands).  paint({brush,g,pal,pond,path,light})
export function bed(at,r,pal,paint,site){
  const [cx,cz]=at,w=r[0]*2+.6,h=r[1]*2+.6,X=cx-w/2,Z=cz-h/2,make=()=>{const c=document.createElement('canvas');c.width=Math.round(w*PX);c.height=Math.round(h*PX);const g=c.getContext('2d');g.setTransform(PX,0,0,PX,-X*PX,-Z*PX);return g;};
  const g=make(),brush=painter(g,[X,Z,X+w,Z+h]),P=()=>pal;g.fillStyle=pal.base;g.fillRect(X,Z,w,h);brush.meadow(P);
  // a closed shape with a wandering edge
  const blob=(c,x,z,a,b,add=0)=>{c.beginPath();for(let i=0;i<72;i++){const t=i/72*6.2832,u=Math.cos(t),v=Math.sin(t),k=1+(drift(u*2.2+x*3+40,v*2.2+z*3+40,.8,5)-.5)*.24;c.lineTo(x+u*(a*k+add),z+v*(b*k+add));}c.closePath();};
  paint?.({brush,g,pal,
    pond(x,z,a,b){
      for(const [add,c,al] of [[.55,BROOK.damp,.35],[.3,BROOK.sand,1],[.06,BROOK.foam,.9],[-.08,BROOK.edge,1],[-.22,BROOK.shallow,1],[-.7,BROOK.mid,.85],[-1.2,BROOK.deep,.6]]){g.globalAlpha=al;g.fillStyle=c;blob(g,x,z,a,b,add);g.fill();}
      g.save();blob(g,x,z,a,b,-.3);g.clip();for(let i=0;i<60;i++){g.globalAlpha=.2+.3*roll(i,1);brush.oval(x+(roll(i,2)-.5)*2*a,z+(roll(i,3)-.5)*2*b,.15+.55*roll(i,4),.03+.03*roll(i,5),i%2?BROOK.foam:BROOK.light);}g.restore();
      for(let i=0;i<26;i++){const t=i/26*6.283+roll(i,6)*.2,u=x+Math.cos(t)*(a+.12),v=z+Math.sin(t)*(b+.12),q=.12+.2*roll(i,7);g.globalAlpha=.5;brush.oval(u+.03,v+.07,q*1.1,q*.8,BROOK.damp);g.globalAlpha=1;brush.oval(u,v,q,q*.7,BROOK.stones[i%3]);g.globalAlpha=.5;brush.oval(u-q*.15,v-q*.15,q*.6,q*.3,BROOK.foam);}
      g.globalAlpha=1;
    },
    path(pts,wide){const c=new T.CatmullRomCurve3(pts.map(([a,b])=>new T.Vector3(a,0,b)));brush.path(c.getSpacedPoints(Math.ceil(c.getLength()/.35)).map(p=>[p.x,p.z]),wide,TRACK,P);},
    // sand: soft at its edge, with dabs, grit and a few pebbles
    sand(x,z,a,b){
      g.save();for(const [k,c,al,bl] of [[0,'#a8806c',.45,.3],[-.12,'#d3aa7c',1,.14],[-.55,'#f0d3a2',.75,.35]]){g.filter=`blur(${bl*PX}px)`;g.globalAlpha=al;g.fillStyle=c;blob(g,x,z,a,b,k);g.fill();}g.restore();
      const n=Math.round(a*b*22);for(let i=0;i<n;i++){const t=roll(i,31)*6.283,e=i%3===0,q=e?.9+.16*roll(i,32):Math.sqrt(roll(i,32))*.92,u=x+Math.cos(t)*a*q,v=z+Math.sin(t)*b*q,s=roll(i,33);g.globalAlpha=e?.75:.4;brush.oval(u,v,.06+.22*s,.04+.09*s,e?(i%2?pal.mid:'#d3aa7c'):i%2?'#f7dfb2':'#b98d72',roll(i,34)*2-1);if(e&&i%2){g.globalAlpha=.8;g.strokeStyle=i%4===3?pal.light:pal.tip;g.lineWidth=.05;g.lineCap='round';g.beginPath();g.moveTo(u,v);g.lineTo(u+(s-.5)*.16,v-.24);g.stroke();}}
      for(let i=0;i<a*5;i++){const t=roll(i,35)*6.283,q=.35+.6*roll(i,36),u=x+Math.cos(t)*a*q,v=z+Math.sin(t)*b*q,s=.05+.09*roll(i,37);g.globalAlpha=.5;brush.oval(u+.03,v+.05,s*1.2,s*.85,'#6d5468');g.globalAlpha=1;brush.oval(u,v,s,s*.72,BROOK.stones[i%3]);g.globalAlpha=.5;brush.oval(u-s*.2,v-s*.2,s*.5,s*.3,'#fff6e6');}
      g.globalAlpha=1;
    },
    light(x,z,q,c='#ffe6a0'){brush.lamps([[x,z,q,c]],c);},
    petals(x,z,a,b,n,colors){for(let i=0;i<n;i++){const t=roll(i,8)*6.283,q=Math.sqrt(roll(i,9));g.globalAlpha=.9;brush.oval(x+Math.cos(t)*q*a,z+Math.sin(t)*q*b,.09+.05*roll(i,10),.05+.03*roll(i,11),colors[i%colors.length],roll(i,12)*3);}g.globalAlpha=1;}
  });
  // the edge: soft, with dabs and blades of the bed that reach into the grass
  const m=make();m.fillStyle='#fff';m.filter=`blur(${.22*PX}px)`;blob(m,cx,cz,r[0],r[1],-.55);m.fill();m.filter='none';
  for(let i=0;i<150;i++){const t=i/150*6.2832+roll(i,13)*.04,k=1+(drift(Math.cos(t)*2.2+cx*3+40,Math.sin(t)*2.2+cz*3+40,.8,5)-.5)*.24,q=-.55+.75*(roll(i,14)-.35);m.globalAlpha=.35+.5*roll(i,15);m.beginPath();m.ellipse(cx+Math.cos(t)*(r[0]*k+q),cz+Math.sin(t)*(r[1]*k+q),.1+.26*roll(i,16),.06+.1*roll(i,17),roll(i,18)*2-1,0,6.2832);m.fill();}
  if(site){m.globalCompositeOperation='destination-out';m.globalAlpha=1;const W=(x,z)=>wet(site.at[0]+x,site.at[1]+z);for(let x=X;x<X+w;x+=.22)for(let z=Z;z<Z+h;z+=.22)if(W(x,z)||W(x,z-.5)||W(x,z+.5)){m.beginPath();m.arc(x,z,.24,0,6.2832);m.fill();}}
  g.globalCompositeOperation='destination-in';g.setTransform(1,0,0,1,0,0);g.drawImage(m.canvas,0,0);
  const map=new T.CanvasTexture(g.canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=6;
  const o=new T.Mesh(new T.PlaneGeometry(w,h).rotateX(-Math.PI/2),fineGround(new T.MeshLambertMaterial({map,transparent:true,depthWrite:false})));o.position.set(cx,.012,cz);o.receiveShadow=true;o.renderOrder=-2;return o;   // it is ground: rings, warnings and shade are always drawn on top of it
}
// ---- flowers: pal = the flower colors; bush = a flowering cushion, tuft = a handful of blossoms ----
const pal=(turf,a,b)=>{const p=[...turf];p[5]=a;p[7]=b;return p;},kept={};
const KINDS={rose:pal(regions.orchard,'#ff8fb8','#fff0dc'),sun:pal(regions.orchard,'#fff3d0','#ffc84a'),sky:pal(regions.reef,'#a9c4ff','#fff3ff'),honey:pal(regions.honey,'#ff9a5a','#fff0a8')};
const kind=(k,what)=>kept[k+what]??=(what==='bush'?cushion:meadow)(KINDS[k]);
// items: [kind, 'bush' or 'tuft', x, z, size, turn]
export function flora(items){
  const A={position:[],color:[],uv:[],mid:[]},idx=[],v=new T.Vector3(),m=new T.Matrix4();
  for(const [k,what,x,z,s=1,turn=x*2.3+z] of items){
    const g=kind(k,what),base=A.position.length/3;m.makeRotationY(turn).scale(v.set(s,s,s)).setPosition(x,0,z);
    for(let i=0;i<g.attributes.position.count;i++){for(const n of ['position','mid']){v.fromBufferAttribute(g.attributes[n],i).applyMatrix4(m);A[n].push(v.x,v.y,v.z);}const c=g.attributes.color,u=g.attributes.uv;A.color.push(c.getX(i),c.getY(i),c.getZ(i));A.uv.push(u.getX(i),u.getY(i));}
    for(const i of g.index.array)idx.push(base+i);
  }
  const g=new T.BufferGeometry();for(const n in A)g.setAttribute(n,new T.Float32BufferAttribute(A[n],n==='uv'?2:3));g.setIndex(idx);g.computeBoundingSphere();g.userData.petals=true;return new T.Mesh(g,petals);
}
// flowers around a middle, thicker in some places, with gaps: from / to = angles (0 = south, toward the camera; pi = north)
export function ringOf(cx,cz,a,b,from,to,n,kinds,big=.5){
  const l=[];for(let i=0;i<n;i++){const t=from+(to-from)*(i+.7*roll(i,21))/n,q=.92+.2*roll(i,22);l.push([kinds[Math.floor(roll(i,23)*kinds.length)],roll(i,24)<big?'bush':'tuft',cx+Math.sin(t)*a*q,cz+Math.cos(t)*b*q,.75+.5*roll(i,25)]);}return l;
}
