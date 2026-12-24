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
  },{ink:.018}),spoon=sculpt((put,line)=>{put('ball',C,[0,.62,.0],[.15,.2,.05]);put('ball',D,[0,.63,.035],[.1,.145,.03]);line(C,[[0,.46,0],[.01,.1,.015],[0,-.3,0]],.034);put('ball',C,[0,-.33,0],[.06,.05,.035]);put('cone',B2,[-.05,-.02,.02],[.13,.26,.09],[0,0,1.25]);},{ink:.016});
  // it knocks with a soup spoon that it holds in one fin
  spoon.position.set(.66,-.12,.24);spoon.rotation.z=-.22;head.add(face,spoon);head.position.set(0,1.95,.08);root.add(head);let t=0,say=0;
  return {root,speak(on){say=on?1:0;},update(dt){t+=dt;head.rotation.z=.03*Math.sin(t*.9);head.rotation.x=-.06+.03*Math.sin(t*.6);spoon.rotation.z=-.22+.05*Math.sin(t*1.7)+(say?.3*Math.abs(Math.sin(t*5.5)):0);face.scale.y=1+(say?.035*Math.sin(t*22):.008*Math.sin(t*2));}};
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
// THE BOSUN'S PARTY: barrels, a plank for a table, cups, a string of paper lanterns, a big fire, and the one rule on a sign.
export function party(){
  const g=new THREE.Group();
  g.add(sculpt((put,line)=>{
    const barrel=(x,z,s=1,lie=0)=>{const r=lie?[0,lie,Math.PI/2]:[0,0,0],y=(lie?.36:.5)*s;put('rod',W,[x,y,z],[.36*s,.92*s,.36*s],r);if(!lie){put('ring',B,[x,.24*s,z],[.37*s,.37*s,.4*s],[Math.PI/2,0,0]);put('ring',B,[x,.76*s,z],[.37*s,.37*s,.4*s],[Math.PI/2,0,0]);put('rod',W2,[x,.97*s,z],[.31*s,.03,.31*s]);}};
    for(const [x,z,s,l] of [[-6.2,-2.2,1.1,0],[-5.3,-2.9,.95,0],[-5.8,-1.2,.9,1.1],[5.8,-2.8,1.05,0],[6.7,-2,1.15,0],[6.2,-1,.85,2.3],[-1.9,-4.2,1,0],[1.9,-4.2,1,0]])barrel(x,z,s,l);
    put('box',W,[0,1.05,-4.2],[5.4,.12,1.1]);for(const [x,z] of [[-2,-4.1],[-1.2,-4.4],[-.3,-4],[.6,-4.35],[1.5,-4.05],[2.2,-4.4]]){put('rod',T,[x,1.22,z],[.1,.22,.1]);put('rod','#fff4dc',[x,1.34,z],[.105,.05,.105]);}
    put('ball','#c9782e',[.1,1.24,-4.4],[.42,.2,.3]);put('ball','#f2c45a',[.2,1.38,-4.35],[.2,.08,.16]);
    // two masts, the string between them
    for(const x of [-7.4,7.4]){line(W2,[[x,0,-3.4],[x*.985,5.4,-3.4]],.11);put('ball',B,[x*.985,5.5,-3.4],.17);}
    const P=[];for(let i=0;i<=12;i++){const k=i/12*2-1;P.push([k*7.3,3.95+1.45*k*k,-3.4]);}line(B,P,.022,false);
    for(let i=1;i<12;i++){const [x,y,z]=P[i],c=[R,B2,T][i%3];if(i%2){put('ball','+'+['#ff8a5c','#ffd27a','#6ff0dc'][i%3],[x,y-.36,z],[.2,.26,.2]);put('rod',D,[x,y-.1,z],[.1,.05,.1]);}else put('cone',c,[x,y-.24,z],[.17,-.42,.04]);}
    // the fire
    for(let i=0;i<9;i++){const a=i*.698;put('ball','#59677f',[Math.sin(a)*1.05+3.6,.14,Math.cos(a)*1.05+2.6],[.26,.19,.24]);}for(let i=0;i<5;i++){const a=i*1.257;line(W2,[[3.6+Math.sin(a)*.8,.1,2.6+Math.cos(a)*.8],[3.6-Math.sin(a)*.1,.85,2.6-Math.cos(a)*.1]],.09);}
    for(const [x,y,z,w,h,r,c] of [[0,1.0,0,.5,.8,0,'#ff5a4a'],[-.38,.8,.05,.26,.52,.35,'#ff5a4a'],[.4,.85,.02,.26,.56,-.3,'#ff5a4a'],[0,.85,.24,.35,.6,.05,'#ff9a3c'],[-.25,.7,.28,.18,.36,.3,'#ff9a3c'],[.24,.72,.28,.18,.4,-.25,'#ff9a3c'],[.02,.66,.42,.2,.38,0,'#ffe08a']]){put('ball','+'+c,[3.6+x,y,2.6+z],[w,h,w*.6],[0,0,r]);put('cone','+'+c,[3.6+x-r*h*.9,y+h*.86,2.6+z],[w*.62,h*.7,w*.4],[0,0,r*1.3]);}
    // the sign
    line(W2,[[-9.6,0,-2.9],[-9.6,1.9,-2.9]],.09);
  },{ink:.018}));
  const c=document.createElement('canvas');c.width=512;c.height=256;const q=c.getContext('2d');q.fillStyle='#e9c48a';q.fillRect(0,0,512,256);q.strokeStyle='#b9854a';q.lineWidth=5;for(let i=1;i<4;i++){q.beginPath();q.moveTo(0,i*64+4);q.bezierCurveTo(160,i*64-6,330,i*64+12,512,i*64);q.stroke();}
  q.textAlign='center';q.fillStyle='#7a1f2e';q.font='700 104px Fraunces,Georgia,serif';q.save();q.translate(256,112);q.rotate(-.04);q.fillText('NO',0,0);q.restore();q.save();q.translate(256,212);q.rotate(.025);q.font='700 92px Fraunces,Georgia,serif';q.fillText('NAPKINS',0,0);q.restore();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.25),new THREE.MeshBasicMaterial({map:t}));m.position.set(-9.6,2.15,-2.78);m.rotation.set(-.18,.1,-.05);m.userData.painted=true;g.add(m);
  const back=sculpt(put=>put('box',W2,[-9.6,2.14,-2.87],[2.66,1.4,.12],[-.18,.1,-.05]),{ink:.02});g.add(back);
  return g;
}
