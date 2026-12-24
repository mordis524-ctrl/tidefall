// DEMO: things made in code for the golden thread: the Knocker, Hattie's chairs, the marks the table left, the long table in town.
// Built with the pieces of js/land/wear.js `sculpt` (one mesh each, toon light, ink line), so they need no new programs.
import * as THREE from 'three';
import {sculpt} from '../land/wear.js';
const B='#d99a2e',B2='#f2c45a',D='#6e4312',W='#8a5230',W2='#6b3b26',C='#fff1d8',R='#e2574c',T='#2f8f96';
// A brass fish on a post, a ring in its mouth. eyes and mouth move a little while it talks.
export function knocker(){
  const root=new THREE.Group(),head=new THREE.Group();
  root.add(sculpt((put,line)=>{
    put('rod','#39506b',[0,.12,0],[.52,.24,.52]);put('rod','#4b6886',[0,.3,0],[.4,.14,.4]);put('box','#5b3a2a',[0,.98,0],[.4,1.3,.3]);put('box','#74492f',[0,.98,.06],[.3,1.24,.24]);put('box',B,[0,1.6,0],[.52,.1,.4]);put('box',B,[0,.44,.0],[.5,.09,.38]);
    for(const s of [-1,1])for(const y of [.6,1.42])put('ball',B2,[s*.16,y,.18],.035);line(T,[[-.3,.35,.2],[-.34,.7,.12],[-.24,1.05,.2]],.03);put('ball','#e58f7c',[.3,.36,.18],[.1,.07,.1]);
  },{ink:.018}));
  // the fish looks at whoever stands in front of it: big round lips, cheeks, fins like ears, a crown of a tail
  const face=sculpt((put,line)=>{
    put('ball',B,[0,0,0],[.46,.42,.3]);put('ball',B2,[0,.08,.14],[.34,.28,.2]);put('ball',D,[0,-.13,.27],[.2,.115,.06]);put('ring',B2,[0,-.13,.27],[.2,.125,.36]);
    for(const s of [-1,1]){put('ball',C,[s*.2,.13,.25],[.115,.125,.07]);put('ring',D,[s*.2,.13,.27],[.12,.13,.3]);put('ball','#17233f',[s*.185,.115,.312],[.05,.06,.03]);
      put('cone',B,[s*.56,.03,-.02],[.2,.36,.06],[0,0,-s*1.35]);line(D,[[s*.46,.03,.05],[s*.7,.1,.02]],.014);line(D,[[s*.46,-.02,.05],[s*.7,-.03,.02]],.014);line(D,[[s*.08,.3,.24],[s*.31,.345,.16]],.024);}
    put('cone',B,[0,.5,-.04],[.24,.34,.07]);put('cone',B2,[-.17,.47,-.04],[.12,.28,.05],[0,0,.6]);put('cone',B2,[.17,.47,-.04],[.12,.28,.05],[0,0,-.6]);
  },{ink:.018}),ring=sculpt(put=>{put('ring',B2,[0,-.24,.0],[.24,.27,.32]);put('ball',D,[0,-.5,.02],[.07,.06,.07]);},{ink:.016});
  ring.position.set(0,-.13,.34);head.add(face,ring);head.position.set(0,1.95,.08);root.add(head);let t=0,say=0;
  return {root,speak(on){say=on?1:0;},update(dt){t+=dt;head.rotation.z=.03*Math.sin(t*.9);head.rotation.x=-.06+.03*Math.sin(t*.6);ring.rotation.x=.05*Math.sin(t*1.7)+(say?.34*Math.abs(Math.sin(t*11)):0);face.scale.y=1+(say?.035*Math.sin(t*22):.008*Math.sin(t*2));}};
}
export const chair=(cloth=R)=>sculpt((put,line)=>{
  put('box',W,[0,.5,0],[.62,.09,.58]);put('box',cloth,[0,.56,0],[.52,.06,.48]);for(const x of [-.26,.26]){line(W2,[[x,.5,.24],[x,0,.27]],.045);line(W2,[[x,0,-.28],[x,.5,-.25],[x*.96,1.2,-.34]],.045);}
  put('box',W,[0,1.13,-.33],[.62,.2,.07],[-.12,0,0]);put('box',W,[0,.84,-.29],[.5,.1,.05],[-.12,0,0]);put('ball',B,[-.27,1.26,-.35],.055);put('ball',B,[.27,1.26,-.35],.055);
},{ink:.014});
export const stewPot=()=>sculpt((put,line)=>{put('ball','#3a4a5e',[0,.42,0],[.42,.36,.42]);put('ring','#5e748c',[0,.66,0],[.36,.36,.5],[Math.PI/2,0,0]);put('rod','#c9782e',[0,.64,0],[.33,.04,.33]);put('ball','#f0b35a',[.1,.67,.06],[.07,.03,.06]);put('ball','#e2574c',[-.12,.67,-.05],[.06,.03,.06]);line(W,[[.05,.6,.1],[.34,1.12,-.14]],.025);line(D,[[-.42,.55,0],[0,1.0,0],[.42,.55,0]],.02);},{ink:.016});
// The long table, n places on each side, set for supper.
export function longTable({length=11,seats=7}={}){
  const g=new THREE.Group();
  g.add(sculpt((put,line)=>{
    put('box',W,[0,.86,0],[length,.1,1.5]);for(let x=-length/2+.7;x<=length/2-.6;x+=(length-1.4)/4)for(const z of [-.5,.5]){line(W2,[[x,.84,z],[x+.08,0,z*1.15]],.075);}
    put('box',C,[0,.925,0],[length-.5,.035,1.12]);for(let i=0;i<9;i++){const x=(i-4)*(length-1)/9;for(const s of [-1,1])put('box',i%2?C:R,[x,.8,s*.765],[(length-1)/9,.24,.03]);}
    for(let i=0;i<seats;i++){const x=(i-(seats-1)/2)*(length-1.2)/(seats-1);for(const s of [-1,1]){put('rod','#eef7ff',[x,.955,s*.42],[.2,.025,.2]);put('rod',i%3?'#f0b35a':'#7fbf5a',[x,.975,s*.42],[.12,.03,.12]);line('#c9d6e2',[[x-.27,.95,s*.52],[x-.27,.95,s*.3]],.012,false);put('rod',T,[x+.26,1.0,s*.3],[.055,.13,.055]);}}
    for(let i=0;i<4;i++){const x=(i-1.5)*length/4.6;if(i%2){put('ball','#c9782e',[x,1.05,0],[.32,.16,.24]);put('ball','#f2c45a',[x+.05,1.16,.04],[.14,.07,.1]);}else{put('ball','#3a4a5e',[x,1.1,0],[.3,.24,.3]);put('rod','#c9782e',[x,1.26,0],[.25,.03,.25]);}
      put('rod',B,[x+.62,1.02,0],[.09,.16,.09]);put('ball','+#ffd27a',[x+.62,1.2,0],[.075,.12,.075]);}
  },{ink:.018}));
  return g;
}
// Two dragged lines in the grass: from a to b in soft bends, with a chair lost on the way. Drawn flat, one mesh, no light of its own.
export function dragMarks(points){
  const P=[],U=[],idx=[],c=document.createElement('canvas');c.width=64;c.height=256;const g=c.getContext('2d');
  for(const x of [18,46]){const f=g.createLinearGradient(x-9,0,x+9,0);f.addColorStop(0,'#5a3a2400');f.addColorStop(.35,'#4a2c1acc');f.addColorStop(.65,'#4a2c1acc');f.addColorStop(1,'#d9b06a55');g.fillStyle=f;g.fillRect(x-9,0,18,256);}
  let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;g.globalCompositeOperation='destination-out';for(let i=0;i<46;i++){g.fillStyle=`rgba(0,0,0,${.25+r()*.6})`;g.beginPath();g.ellipse(r()*64,r()*256,1+r()*5,3+r()*13,0,0,7);g.fill();}
  const map=new THREE.CanvasTexture(c);map.wrapT=THREE.RepeatWrapping;map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  const curve=new THREE.CatmullRomCurve3(points.map(([x,z])=>new THREE.Vector3(x,.045,z))),n=Math.ceil(curve.getLength()/.7),p=new THREE.Vector3(),d=new THREE.Vector3();
  for(let i=0;i<=n;i++){curve.getPointAt(i/n,p);curve.getTangentAt(i/n,d);const w=.95;P.push(p.x-d.z*w,p.y,p.z+d.x*w,p.x+d.z*w,p.y,p.z-d.x*w);U.push(0,i*.7/4,1,i*.7/4);if(i<n){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2);}}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));geo.setIndex(idx);
  const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=1;m.userData.painted=true;return m;
}
