// DEMO: painted rock for the demo's own places, in the hand of js/kit/groundStrokes.js: rounded stones laid over each other, each with a lit
// upper edge and a cool foot, dry brush over them. One picture that repeats every EIGHT meters; the color comes from the corners of the mesh.
import * as T from 'three';
import {roll} from '../../kit/groundStrokes.js';
import {finish} from '../../bellwake/carve.js';
export const EIGHT=8;
let map=null;
export function rockMap(){
  if(map)return map;
  const S=1024,cv=document.createElement('canvas');cv.width=cv.height=S;const g=cv.getContext('2d');g.lineCap='round';g.fillStyle='#a79cb8';g.fillRect(0,0,S,S);
  const wrap=(x,y,r,fn)=>{for(const a of [-S,0,S])for(const b of [-S,0,S])if(x+a>-r&&x+a<S+r&&y+b>-r&&y+b<S+r)fn(x+a,y+b);};
  const stroke=(i,n,cols,al,len,wide)=>{const x=roll(i,n)*S,y=roll(i,n+1)*S,l=len*(.4+roll(i,n+2)),t=(roll(i,n+3)-.5)*.5,w=wide*(.4+roll(i,n+4));g.strokeStyle=cols[Math.floor(roll(i,n+5)*cols.length)];g.lineWidth=w;g.globalAlpha=al*(.4+.6*roll(i,n+6));
    wrap(x,y,l+w,(u,v)=>{g.beginPath();g.moveTo(u,v);g.quadraticCurveTo(u+l/2,v+t*l*.5-w*.3,u+l,v+t*l*.4);g.stroke();});};
  for(let i=0;i<260;i++)stroke(i,10,['#857a9c','#b4a8c2','#9a8fae','#c8b8c6'],.5,190,34);
  // the stones: big ones first, small ones in the gaps
  const blob=(x,y,w,h,s,t)=>{g.beginPath();const n=9;const P=Array.from({length:n},(_,k)=>{const a=k/n*6.283,r=.82+.3*roll(s,k,3);return [x+Math.cos(a+t)*w*r,y+Math.sin(a+t)*h*r];});
    for(let k=0;k<n;k++){const [a,b]=P[k],[c,d]=P[(k+1)%n];k?0:g.moveTo((P[n-1][0]+a)/2,(P[n-1][1]+b)/2);g.quadraticCurveTo(a,b,(a+c)/2,(b+d)/2);}g.closePath();};
  for(let i=0;i<118;i++){
    const big=i<46,x=roll(i,31)*S,y=roll(i,32)*S,w=(big?70:30)+roll(i,33)*(big?85:36),h=w*(.42+.3*roll(i,34)),t=(roll(i,35)-.5)*.5,v=roll(i,36);
    wrap(x,y,w*1.4,(u,q)=>{
      g.globalAlpha=.55;g.fillStyle='#554a75';blob(u+3,q+h*.2,w*1.05,h*1.05,i,t);g.fill();
      const f=g.createLinearGradient(u,q-h,u+w*.15,q+h);f.addColorStop(0,v<.4?'#e9dccf':'#d8cbdb');f.addColorStop(.35,'#b9acc4');f.addColorStop(1,'#776b93');g.globalAlpha=1;g.fillStyle=f;blob(u,q,w,h,i,t);g.fill();
      g.save();g.clip();
      for(let k=0;k<11;k++){const a=roll(i,k,41),b=roll(i,k,42),l=w*(.4+.8*roll(i,k,43)),yy=q-h+b*h*2;g.globalAlpha=.2+.25*a;g.strokeStyle=b<.4?'#f6ead9':b<.7?'#cfc1d3':'#6a5f8a';g.lineWidth=2+roll(i,k,44)*9;g.beginPath();g.moveTo(u-w+a*w*1.4,yy);g.quadraticCurveTo(u-w+a*w*1.4+l/2,yy-5,u-w+a*w*1.4+l,yy+3);g.stroke();}
      // a rim of light along the upper edge
      g.globalAlpha=.75;g.strokeStyle='#fff4df';g.lineWidth=5;blob(u+1,q+4,w,h,i,t);g.stroke();
      g.globalAlpha=.8;g.strokeStyle='#5d5280';g.lineWidth=7;blob(u-2,q-6,w*1.01,h*1.02,i,t);g.globalCompositeOperation='multiply';g.globalAlpha=.25;g.stroke();g.globalCompositeOperation='source-over';
      g.restore();
    });
  }
  for(let i=0;i<420;i++)stroke(i,60,['#fff0dc','#7a6f95','#d5c7d6','#b4a6bf'],.32,46,7);
  g.globalAlpha=1;map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8;return map;
}
// The picture is laid on from three sides and melts at the corners, so no seam shows where a wall turns.
export function threeSided(sh){
  sh.vertexShader='varying vec3 vRock,vRockN;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRock=position/8.;vRockN=normal;');
  sh.fragmentShader='varying vec3 vRock,vRockN;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
    vec3 side=pow(abs(normalize(vRockN)),vec3(4.));side/=side.x+side.y+side.z;
    vec4 rock3=texture2D(map,vec2(vRock.z+.39,vRock.y+vRock.x*.3))*side.x+texture2D(map,vec2(vRock.x,vRock.y+vRock.z*.3))*side.z+texture2D(map,vec2(vRock.x+.17,.5-vRock.z*1.35))*side.y;
    diffuseColor*=rock3;`);
}
let stuff=null;
// opens for the hero like every wall of the Vale (js/bellwake/visibility.js)
export function rockStuff(){if(!stuff){stuff=new T.MeshStandardMaterial({map:rockMap(),vertexColors:true,roughness:1,color:new T.Color(1.62,1.5,1.55)});const cut=finish.onBeforeCompile;stuff.onBeforeCompile=(sh,g)=>{cut?.call(stuff,sh,g);threeSided(sh);};stuff.customProgramCacheKey=()=>'demoRock';}return stuff;}
// a flat, worn stone to step on: round shoulders, no two alike. Top at y = 0. ready for rockStuff or deepPaint
export function slab(seed,r=1,h=.5,color='#ffffff'){
  const n=22,prof=[[0,0],[.45,.01],[.74,-.01],[.9,-.05],[1,-.16],[1.03,-.4],[.92,-1]],xyz=[],uv=[],rgb=[],idx=[],c=new T.Color(color);
  prof.forEach(([q,y],j)=>{for(let i=0;i<=n;i++){const a=(i%n)/n*6.283,w=1+.1*Math.sin(a*2+seed)+.07*Math.sin(a*3+seed*2.3),x=Math.cos(a)*q*r*w,z=Math.sin(a)*q*r*w*.9,Y=(y<-.1?y*h*1.6:y)+(q<.9?.025*Math.sin(x*4+seed)*Math.cos(z*5):0);xyz.push(x,Y,z);uv.push((x+seed*1.7)/3.2,(z+Y*1.5+seed)/3.2);const k=j<2?1.12:j===3?1.32:j===4?1.05:j>4?.62:1.16;rgb.push(c.r*k,c.g*k,c.b*k);
    if(i<n&&j<prof.length-1){const o=j*(n+1)+i;idx.push(o,o+1,o+n+1,o+1,o+n+2,o+n+1);}}});
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(rgb.map(v=>Math.min(1,v*.86)),3));g.setIndex(idx);g.computeVertexNormals();
  return g;
}
export function boulder(seed,r=1,color='#8f8ac4'){   // round, a little squat, flat below
  const n=18,m=10,xyz=[],uv=[],rgb=[],idx=[],c=new T.Color(color);
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=(i%n)/n*6.283,b=j/m*Math.PI,x=Math.cos(a)*Math.sin(b),y=Math.cos(b),z=Math.sin(a)*Math.sin(b),w=1+.13*Math.sin(x*3+seed)*Math.cos(z*2.6+seed*1.7)+.1*Math.sin(y*4+seed*2.1+x*2);
    xyz.push(x*r*w*1.12,Math.max(-.35,y)*r*w*.74,z*r*w*.95);uv.push(i/n,j/m);const k=.52+.5*Math.max(0,y+.25);rgb.push(Math.min(1,c.r*k*1.3),Math.min(1,c.g*k*1.3),Math.min(1,c.b*k*1.3));if(i<n&&j<m){const o=j*(n+1)+i;idx.push(o,o+1,o+n+1,o+1,o+n+2,o+n+1);}}
  const g=new T.BufferGeometry();for(const [q,l,k] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])g.setAttribute(q,new T.Float32BufferAttribute(l,k));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function together(list){             // [[geometry, x, y, z, turn, size]] as one mesh
  const out={position:[],uv:[],color:[],normal:[]},idx=[],m=new T.Matrix4();
  for(const [geo,x,y,z,turn=0,s=1] of list){const g=geo.clone().applyMatrix4(m.makeRotationY(turn).scale(new T.Vector3(s,s,s)).setPosition(x,y,z)),o=out.position.length/3;for(const k in out)for(const v of g.attributes[k].array)out[k].push(v);for(const i of g.index.array)idx.push(o+i);}
  const g=new T.BufferGeometry();for(const [k,n] of [['position',3],['uv',2],['color',3],['normal',3]])g.setAttribute(k,new T.Float32BufferAttribute(out[k],n));g.setIndex(idx);return g;
}
