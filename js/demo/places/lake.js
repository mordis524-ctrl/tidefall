// DEMO: the big room of the cave: a still lake under the roots of the great blossom trees. One tree grew the wrong way and hangs from the
// ceiling in full bloom, and in the lake it stands the right way up, with lantern jellies drifting around both. The mirror is honest work:
// everything above the water is drawn a second time, upside down, below it. The Cook's fire burns at the east end of the shore.
import * as T from 'three';
import {stream} from '../../zones/bellwake.js';
import {carve} from '../../bellwake/carve.js';
import {orchard,petals} from '../../bellwake/bloom.js';
import {roll,drift} from '../../kit/groundStrokes.js';
import {glowTex} from '../../core.js';
import {deepPaint} from './deepPaint.js';
import {rockMap} from './rockPaint.js';
import {DEEP,LAKE,JETTY,COOK_SPOT,CAVE_OUT} from '../../data/demo/cave.js';
import {leafEdge} from '../../graphics/leafEdge.js';   // LOOKS

const WL=DEEP-.16,TREE=[77.5,DEEP+15.4,178.5],SIZE=2.12;
const VIEW={eye:[78.2,DEEP+8.7,219.6],to:[77.8,DEEP-.1,178],fog:.0045,sway:.6};
const PALE=['#8fb7ff','#54579f','#ffffff','#7c3fb0','#e564bd','#ff9ed2','#ffe0ee','#fff3c4'];
export function createLake(kit,root,{add,halo}){
  const R=stream(1207),all=new T.Group(),low=new T.Group();root.add(all);all.add(low);
  low.scale.y=-1;low.position.y=2*WL;                        // the mirror picture
  const both=(make)=>{const a=make();all.add(a);const b=a.clone();low.add(b);return [a,b];};
  // ---- the tree that hangs ----
  {
    const geo=orchard(PALE,57,230)[1],a=geo.attributes.position,b=geo.attributes.mid;for(let i=0;i<a.array.length;i++)a.array[i]=b.array[i]+(a.array[i]-b.array[i])*.62;
    // the flowers that lay on the ground of an ordinary tree have no ground here
    const keep=geo.index.count-124*6;geo.setDrawRange(0,keep);
    const glow=leafEdge(new T.MeshBasicMaterial({map:petals.map,alphaTest:.44,side:T.DoubleSide,vertexColors:true,toneMapped:false,color:new T.Color(1.28,1.2,1.3)}));
    both(()=>{const m=new T.Mesh(geo,glow);m.position.set(...TREE);m.scale.set(SIZE,-SIZE,SIZE);return m;});
  }
  const wood=carve((o,line,lamp,r)=>{
    const [X,Y,Z]=TREE,at=(x,y,z)=>[X+x*SIZE,Y-y*SIZE,Z+z*SIZE],limb=(pts,r0,r1)=>pts.slice(1).forEach((q,i)=>{const n=pts.length-1;line(i%2?'#8a6aa0':'#6f558c',pts[i],q,r0+(r1-r0)*(i+.5)/n);o('puff','#6f558c',...q,(r0+(r1-r0)*(i+1)/n)*1.03);});
    limb([at(-.3,-4.6,0),at(0,-1.6,0),at(.1,.3,0),at(.28,1.5,0),at(-.05,2.4,0),at(-.2,3.3,0)],1.35,.7);
    for(let i=0;i<9;i++){const a=i*2.4,x=Math.cos(a),z=Math.sin(a),d=i===8?.3:1.6;limb([at(.1-.03*i,1.4+i*.17,0),at(x*d*.6,2.4+i*.1,z*d*.6),at(x*d,3.1+i*.19,z*d)],.4,.16);}
    // the other roots of the forest above: they come through the ceiling everywhere, most of them stop halfway
    for(let i=0;i<46;i++){
      const a=r()*6.283,d=.25+r()*.85,x=LAKE.at[0]+Math.cos(a)*LAKE.rx*d,z=LAKE.at[1]-3+Math.sin(a)*(LAKE.rz+3)*d;if(Math.hypot(x-X,z-Z)<9||z>193||z>Z-3&&Math.abs(x-X)<13)continue;
      const l=5+r()*9*(z<172?1.25:.8),top=DEEP+24,pts=[];for(let k=0;k<=6;k++)pts.push([x+Math.sin(k*1.1+i)*.7+(k>3?Math.sin(i*3)*(k-3)*.3:0),top-l*k/6*1.5,z+Math.cos(k*.9+i)*.6]);
      limb(pts,.55,.07);for(let k=3;k<=6;k++){const [u,v,w]=pts[k];o('bud','+'+['#ffb0dc','#ffd08a','#9ff2ff'][(i+k)%3],u+.12,v-.2,w,.1+.09*r());}
    }
  },57);
  {const m=add(wood);all.add(m);const b=m.clone();low.add(b);}
  // ---- the wall far behind, and the ceiling: dark, with veins of faint light ----
  {
    const n=96,k=24,xyz=[],rgb=[],lit=[],idx=[],c=new T.Color(),d=new T.Color(),RAMP=['#3d4f8c','#5f6cab','#8a86c4','#b8a4d6'].map(x=>new T.Color(x));
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
      const a=(i/n*1.24-.12)*Math.PI,v=j/k,lump=(drift(i*.28,j*.42,1.5,3)-.5)*.17+(drift(i*.7,j*.9,1.3,5)-.5)*.07,bend=1+lump-.2*v*v,x=LAKE.at[0]-Math.cos(a)*(LAKE.rx+2.5)*bend,z=LAKE.at[1]-Math.sin(a)*(LAKE.rz+3)*bend+1,y=DEEP-.8+v*27;
      xyz.push(x,y,z);const q=Math.max(0,Math.min(2.999,1.35-lump*9+(drift(i*.5,j*.5,2.2,8)-.5)*1.6)),m=Math.floor(q);c.copy(RAMP[m]).lerp(RAMP[m+1]||RAMP[3],q-m);rgb.push(c.r,c.g,c.b);   // what steps forward is lit
      d.set('#3fc0d8').multiplyScalar(1.15*Math.exp(-v*4.2)).add(c.set('#d884e0').multiplyScalar(.95*Math.exp(-((v-.4)**2)*9)*Math.max(.3,Math.sin(a))));d.r+=.10;d.g+=.11;d.b+=.24;lit.push(d.r,d.g,d.b);
      if(i<n&&j<k){const o=j*(n+1)+i;idx.push(o,o+1,o+n+1,o+1,o+n+2,o+n+1);}
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(idx);g.computeVertexNormals();
    const m=add(g);g.setAttribute('lit',new T.Float32BufferAttribute(lit,3));m.material=deepPaint({map:rockMap(),side:T.DoubleSide},true);all.add(m);const b=m.clone();low.add(b);
  }
  // ---- the water ----
  const disc=new T.CircleGeometry(1,72).rotateX(-Math.PI/2);
  const water=new T.Mesh(disc,new T.MeshBasicMaterial({color:'#16206a',transparent:true,opacity:.46,depthWrite:false}));water.scale.set(LAKE.rx+2.5,1,LAKE.rz+2.5);water.position.set(LAKE.at[0],WL,LAKE.at[1]);water.renderOrder=-2;all.add(water);
  const shine=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=512;const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,512,512);g.lineCap='round';
    for(let i=0;i<170;i++){const x=roll(i,1)*512,y=roll(i,2)*512,l=20+roll(i,3)*90;g.strokeStyle=['#6f9cff','#ffa6e0','#8ff5ff'][i%3];g.globalAlpha=.05+.22*roll(i,4)**2;g.lineWidth=.8+roll(i,5)*1.8;for(const o of [-512,0,512]){g.beginPath();g.moveTo(x+o,y);g.quadraticCurveTo(x+o+l/2,y-3+6*roll(i,6),x+o+l,y);g.stroke();}}
    const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,2.6);t.anisotropy=4;return t;})();
  const glint=new T.Mesh(disc,new T.MeshBasicMaterial({map:shine,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));glint.scale.copy(water.scale);glint.position.copy(water.position).y+=.02;glint.renderOrder=-1;all.add(glint);
  // ---- lantern jellies ----
  const N=30,J=Array.from({length:N},(_,i)=>{const a=i*2.4,d=i<9?6.5+R()*4:10+R()*17;return {x:TREE[0]+Math.cos(a)*d*1.15,z:Math.min(200,TREE[2]+3+Math.sin(a)*d*.72),y:1.6+R()*9.5,s:.55+R()*.75,p:R()*6.28,c:new T.Color(['#ff9fd8','#ffc07a','#8ff0ff','#c3a2ff','#ffe39a'][i%5])};});
  const jelly=(()=>{
    const xyz=[],nor=[],arm=[],idx=[];
    for(let j=0;j<=6;j++)for(let i=0;i<=14;i++){const v=j/6*1.62,a=i/14*6.283,r=Math.sin(v)*(1+(j>5?-.12:0)),y=Math.cos(v)*.86;xyz.push(Math.cos(a)*r,y,Math.sin(a)*r);nor.push(Math.cos(a)*r,y,Math.sin(a)*r);arm.push(0);if(i<14&&j<6){const q=j*15+i;idx.push(q,q+1,q+15,q+1,q+16,q+15);}}
    for(let k=0;k<8;k++){const a=k*.785+.2,r=k%2?.62:.3,long=k%2?2.1:2.9;for(let j=0;j<=6;j++)for(const s of [-1,1]){const w=.075*(1-j/7);xyz.push(Math.cos(a)*r+s*w*Math.sin(a),-.02-long*j/6,Math.sin(a)*r-s*w*Math.cos(a));nor.push(Math.cos(a),0,Math.sin(a));arm.push(.15+j/6);if(j<6&&s<0){const q=xyz.length/3-1;idx.push(q,q+1,q+2,q+1,q+3,q+2);}}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('arm',new T.Float32BufferAttribute(arm,1));g.setIndex(idx);return g;
  })();
  const clock={value:0},jellyPaint=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,uniforms:{t:clock},
    vertexShader:`attribute float arm;uniform float t;varying vec3 vC,vN,vV;varying float vA;void main(){float ph=instanceMatrix[3].x*1.7+instanceMatrix[3].z,beat=sin(t*2.1+ph);vec3 q=position;
      if(arm<=0.){q.xz*=1.-.1*beat;q.y*=1.+.12*beat;}else{q.x+=sin(t*1.7+ph+q.y*2.3)*.16*arm;q.z+=cos(t*1.3+ph+q.y*1.9)*.14*arm;q.y+=.1*beat;}
      vC=instanceColor;vA=arm;vec4 v=modelViewMatrix*instanceMatrix*vec4(q,1.);vN=normalize(mat3(modelViewMatrix)*mat3(instanceMatrix)*normal);vV=normalize(-v.xyz);gl_Position=projectionMatrix*v;}`,
    fragmentShader:`varying vec3 vC,vN,vV;varying float vA;void main(){float rim=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.7);vec3 c=vA>0.?vC*(.42*(1.15-vA)):vC*vC*(.14+.8*rim)+vC*.07;gl_FragColor=vec4(c,1.);}`});
  const [bells,under]=both(()=>{const m=new T.InstancedMesh(jelly,jellyPaint,N);J.forEach((j,i)=>m.setColorAt(i,j.c));m.frustumCulled=false;return m;});under.renderOrder=-3;under.instanceMatrix=bells.instanceMatrix;under.instanceColor=bells.instanceColor;
  const points=(n,size,a)=>{const xyz=new Float32Array(n*3),rgb=new Float32Array(n*3),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(xyz,3));g.setAttribute('color',new T.BufferAttribute(rgb,3));const mat=new T.PointsMaterial({map:glowTex,size,vertexColors:true,transparent:true,opacity:a,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,fog:false});
    const [m,q]=both(()=>{const p=new T.Points(g,mat);p.frustumCulled=false;return p;});q.renderOrder=-3;void m;return {xyz,rgb,g,n};};
  const halos=points(N,5.2,.3),fallen=points(120,.42,.95);
  J.forEach((j,i)=>halos.rgb.set([j.c.r,j.c.g,j.c.b],i*3));for(let i=0;i<120;i++){const c=J[i%5].c;fallen.rgb.set([c.r,c.g,c.b],i*3);}
  halo(TREE[0],DEEP+8.5,TREE[2]+1,34,'#ff9ad8',.32);
  // ---- lily pads and shore lights ----
  add(carve((o,line,lamp,r)=>{
    for(let i=0;i<64;i++){const a=.12*Math.PI+r()*.76*Math.PI,d=.74+r()*.24,x=LAKE.at[0]+Math.cos(a)*LAKE.rx*d,z=LAKE.at[1]+Math.sin(a)*LAKE.rz*d,s=.35+r()*.5;if(Math.abs(x-63)<2.4)continue;o('disc',i%2?'#3fa58f':'#4c8fb4',x,WL+.05,z,s,1,s*.86,0,r()*6);if(i%4===0){for(let k=0;k<5;k++)o('gem',i%8?'+#ff9fd8':'+#ffe39a',x+Math.cos(k*1.257)*.16,WL+.2,z+Math.sin(k*1.257)*.16,.1,.17,.1);}}
    // the great root you can walk out on
    const [a,b]=JETTY;for(let i=0;i<9;i++){const z=a[1]+1.2-i*1.12,q=1.15-.035*i,mx=a[0]+(b[0]-a[0])*Math.max(0,(i-1)/7);o('rod',i%2?'#8a6aa0':'#6f558c',mx+.12*Math.sin(i*1.3),DEEP-.62,z,q,1.2,.66,Math.PI/2);o('puff','#9a80b4',mx+.5*Math.sin(i*2.1),DEEP-.07,z,.4,.08,.42);}
    for(const s of [-1,1])for(let i=0;i<4;i++){const z=a[1]-1.2-i*2,mx=a[0]+(b[0]-a[0])*(1.2+i*2)/7.8;line('#8a6aa0',[mx+s*1.05,DEEP-.3,z],[mx+s*1.3,DEEP+.62,z-.2],.07);o('bud','+'+['#ffd08a','#ff9fd8'][i%2],mx+s*1.32,DEEP+.74,z-.2,.12);}
    void b;
  },88));
  // ---- the Cook's kitchen: a fire, a dented pot, and everything that went wrong so far ----
  const SX=93,SZ=202.5,[cx,cz]=COOK_SPOT.at,fx=cx+1.9,fz=cz-1.1;
  add(carve((o,line,lamp,r)=>{
    const h=DEEP;
    for(let i=0;i<9;i++){const a=i*.698;o('puff',i%2?'#9aa0d6':'#7f7cc0',fx+Math.cos(a)*.78,h+.12,fz+Math.sin(a)*.72,.24,.2,.22,0,i);}for(let i=0;i<4;i++){const a=i*.785;line('#6b3a35',[fx+Math.cos(a)*.6,h+.1,fz+Math.sin(a)*.6],[fx-Math.cos(a)*.5,h+.28,fz-Math.sin(a)*.5],.09);}
    for(let i=0;i<3;i++){const a=i*2.094+.4;line('#8a5a4a',[fx,h+2.1,fz],[fx+Math.cos(a)*.95,h,fz+Math.sin(a)*.95],.055);}line('#34243d',[fx,h+2,fz],[fx,h+1.45,fz],.03);
    o('puff','#c9784a',fx,h+1.02,fz,.52,.42,.52);o('rod','#e8a13c',fx,h+1.28,fz,.5,.09,.5);o('disc','#4b7a3a',fx,h+1.34,fz,.42);o('puff','#a85c3c',fx+.44,h+1,fz+.24,.14,.14,.1);o('hoop','#34243d',fx,h+1.42,fz,.46,.4,.46);line('#d9b08a',[fx+.1,h+1.2,fz],[fx+.55,h+2,fz+.15],.04);
    // plates in a row, one bad idea after the other
    const dish=(x,z,f)=>{o('disc','#f4ead8',x,h+.07,z,.4);o('hoop','#5fb6c9',x,h+.075,z,.36,.36,.3,Math.PI/2);f(x,h+.08,z);};
    dish(cx-1.5,cz+.9,(x,y,z)=>{o('puff','#241a2a',x,y+.16,z,.24,.2,.22,.4,1);o('puff','#39293d',x+.1,y+.3,z,.1);});                                        // burned
    dish(cx-.6,cz+1.35,(x,y,z)=>{o('rod','#f3c27a',x,y+.14,z,.28,.26,.28);o('rod','#ff9fc0',x,y+.3,z,.3,.09,.3);o('cap','#6cc4d9',x,y+.55,z,.1,.36,.05,0,0,.5);o('gem','#6cc4d9',x-.1,y+.76,z,.18,.12,.05);});   // a cake with a fish tail
    dish(cx+.4,cz+1.5,(x,y,z)=>{o('puff','#7fbf4a',x,y+.1,z,.3,.14,.28);o('bud','+#b9ff6a',x+.1,y+.24,z,.05);o('bud','+#b9ff6a',x-.12,y+.2,z+.08,.04);});               // it glows, it should not
    dish(cx+1.4,cz+1.3,(x,y,z)=>{o('puff','#d9a05c',x,y+.16,z,.34,.2,.2);line('#e6e9f2',[x,y+.2,z],[x+.16,y+.72,z],.04);line('#7a3f34',[x+.16,y+.72,z],[x+.22,y+.94,z],.055);});                              // a loaf that won
    // his box, his hat on it, a list with everything crossed out
    o('box','#a9704f',cx-1.7,h+.34,cz-.7,1.1,.68,.8,0,.3);for(const k of [-.3,.3])o('box','#e8a13c',cx-1.7+k,h+.34,cz-.7-k*.3,.09,.72,.84,0,.3);
    o('rod','#fff6ea',cx-1.75,h+.8,cz-.72,.24,.26,.24);for(let i=0;i<5;i++)o('puff','#fff6ea',cx-1.75+Math.cos(i*1.257)*.15,h+1.02,cz-.72+Math.sin(i*1.257)*.15,.19,.16,.19);
    for(const u of [-1.25,1.25])line('#8a5a4a',[SX+u,h-.1,SZ+.1],[SX+u,h+2.1,SZ-.1],.09);o('box','#a9704f',SX,h+1.6,SZ-.06,3.5,1.5,.12,-.62);
    line('#8a5a4a',[cx+.9,h+.1,cz+.2],[cx+2.2,h+.1,cz+.5],.05);o('box','#7aa0d8',cx-.1,h+.06,cz+.25,1.5,.1,.8,0,.2);
  },31));
  {const cv=document.createElement('canvas');cv.width=512;cv.height=220;const g=cv.getContext('2d'),f=g.createLinearGradient(0,0,0,220);f.addColorStop(0,'#ffeec6');f.addColorStop(1,'#efc88e');g.fillStyle=f;g.fillRect(0,0,512,220);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#4a2145';g.font='800 98px "Baloo 2",Fredoka,"Trebuchet MS",sans-serif';g.fillText('NO COOK',256,74,480);g.fillStyle='#c23b52';g.fillText('HERE',256,164,480);
    const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=new T.Mesh(new T.PlaneGeometry(3.3,1.32),new T.MeshBasicMaterial({map:t,color:'#f2e6e2'}));m.position.set(SX,DEEP+1.66,SZ+.02);m.rotation.x=-.62;all.add(m);}
  const flames=Array.from({length:5},(_,i)=>halo(fx+(i-2)*.13,DEEP+.45,fz+.1,1.1,i%2?'#ffb03a':'#ff6a2a',.9)),warm=halo(fx,DEEP+.8,fz+.3,7.5,'#ff8a3a',.42),smoke=halo(fx,DEEP+2.4,fz,1.6,'#9fd07a',.2);
  // ---- the quick way out: daylight coming down with a little water ----
  const [ox,oz]=CAVE_OUT,ray=(()=>{const cv=document.createElement('canvas');cv.width=64;cv.height=256;const g=cv.getContext('2d'),f=g.createLinearGradient(0,0,64,0);f.addColorStop(0,'#000');f.addColorStop(.5,'#fff');f.addColorStop(1,'#000');g.fillStyle=f;g.fillRect(0,0,64,256);const q=g.createLinearGradient(0,0,0,256);q.addColorStop(0,'#0000');q.addColorStop(.75,'#0000');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,64,256);
    g.globalAlpha=.35;for(let i=0;i<40;i++){g.fillStyle=i%2?'#000':'#fff';g.fillRect(roll(i,1)*64,roll(i,2)*256,1+roll(i,3)*2,30+roll(i,4)*70);}const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;return t;})();
  const shaft=[0,1.05].map(a=>{const m=new T.Mesh(new T.PlaneGeometry(3.4,20),new T.MeshBasicMaterial({map:ray,color:'#a8ecff',transparent:true,opacity:.6,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false,fog:false}));m.position.set(ox+.9,DEEP+9.9,oz-.9);m.rotation.y=a-.5;all.add(m);return m;});
  const foot=halo(ox+.9,DEEP+.5,oz-.8,5,'#c6f4ff',.7);
  const M=new T.Matrix4(),V=new T.Vector3(),Q=new T.Quaternion(),E=new T.Euler(),W=new T.Vector3();
  return {
    VIEW,
    update(t,dt,on){
      all.visible=on;if(!on)return;clock.value=t;
      shine.offset.set(t*.006,t*.004);
      J.forEach((j,i)=>{const y=j.y+Math.sin(t*.23+j.p)*1.3+.18*Math.sin(t*2.1+j.p),x=j.x+Math.sin(t*.11+j.p)*1.6,z=j.z+Math.cos(t*.13+j.p*2)*1.1;M.compose(V.set(x,WL+Math.max(1.2,y),z),Q.setFromEuler(E.set(.12*Math.sin(t*.5+j.p),t*.1+j.p,.12*Math.cos(t*.4+j.p))),W.setScalar(j.s));bells.setMatrixAt(i,M);halos.xyz.set([x,WL+Math.max(1.2,y)-.2,z],i*3);});
      bells.instanceMatrix.needsUpdate=true;halos.g.attributes.position.needsUpdate=true;
      for(let i=0;i<120;i++){const u=(t*(.035+.03*roll(i,1))+roll(i,2))%1,a=roll(i,3)*6.283,r=Math.sqrt(roll(i,4))*11;fallen.xyz.set([TREE[0]+Math.cos(a)*r+Math.sin(t*.6+i)*.6,WL+9.5*(1-u),TREE[2]+1+Math.sin(a)*r*.8+Math.cos(t*.5+i)*.5],i*3);}fallen.g.attributes.position.needsUpdate=true;
      flames.forEach((m,i)=>{const u=(t*1.6+i*.37)%1;m.position.y=DEEP+.3+u*.75;m.scale.setScalar(1.15*(1-.55*u));m.material.opacity=.95*(1-u);});warm.material.opacity=.38+.07*Math.sin(t*11)+.05*Math.sin(t*17);
      {const u=(t*.22)%1;smoke.position.y=DEEP+1.6+u*2.6;smoke.scale.setScalar(.8+u*2);smoke.material.opacity=.22*Math.sin(u*Math.PI);}
      shaft.forEach((m,i)=>{m.material.opacity=.5+.08*Math.sin(t*1.3+i*2);});foot.material.opacity=.6+.12*Math.sin(t*3);
    }
  };
}
