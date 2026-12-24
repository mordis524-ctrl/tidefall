// DEMO: a campfire that burns. Stones with a lit side, crossed logs with black ends, a bed of embers, and tongues of flame that lick, lean and
// shrink on their own, with sparks above them. One fire = five draws, made with the paints of js/demo/finds/tools.js, so it needs no new programs.
//   const f=campfire({size,pot}); f.root; f.update(dt)      pot: a stew pot hangs over it on three poles
import * as T from 'three';
import {crowd,mold,pool,shape} from './finds/tools.js';
const M=new T.Matrix4(),P=new T.Vector3(),Q=new T.Quaternion(),S=new T.Vector3(),E=new T.Euler();
// one tongue: round at the foot, a long tip that bends over
const tongue=(foot,tip)=>{const g=shape(({round})=>round([foot,tip],[[0,0],[.34,.05],[.5,.24],[.44,.5],[.26,.78],[.1,1.05],[0,1.24]],0,0,0,1,14)),a=g.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i);a.setX(i,a.getX(i)+.13*Math.sin(y*4.4)*y+.13*y*y*y);a.setZ(i,a.getZ(i)*.72);}g.computeBoundingSphere();return g;};
// x, z, width, height, own beat. The camera looks from the south: red at the back and the sides, gold in front of it
const RED=[[0,-.1,.78,1.3],[-.3,0,.64,.94],[.32,.02,.66,1.04],[-.15,.1,.6,1.12],[.17,.12,.56,.84],[-.53,.08,.42,.54],[.55,.1,.42,.62]],GOLD=[[-.03,.26,.74,1.0],[-.27,.27,.52,.64],[.26,.29,.54,.72]],CORE=[[.0,.44,.48,.6],[-.14,.45,.32,.38],[.15,.46,.32,.42]];
let geos;
export function campfire({size=1,pot=false,seed=3}={}){
  geos??={red:tongue('#ff7a1f','#e8322f'),gold:tongue('#ffd24a','#ff8a1c'),core:tongue('#fff6c8','#ffd34e'),spark:shape(({put})=>put('gem','#ffc24a',0,0,0,.035,.06,.035))};
  const root=new T.Group();root.scale.setScalar(size);
  root.add(mold(({put,limb,taper,round,r})=>{
    for(let i=0;i<11;i++){const a=i*.571+r()*.12,q=1.02+r()*.1,s=.2+r()*.09;put('rock',['#4d4666','#b9adc4'],Math.sin(a)*q,.1+s*.25,Math.cos(a)*q,s*1.25,s*.95,s*1.1,r(),r()*6,r()*.5);}
    for(let i=0;i<5;i++){const a=i*1.257+.35,x=Math.sin(a),z=Math.cos(a);limb(['#4a2a22','#a8683e'],[x*1.0,.12,z*1.0],[x*.36,.5,z*.36],.115,.1);limb('#2a1a20',[x*.42,.46,z*.42],[-x*.05,.78,-z*.05],.1,.05);put('ball','#e9b682',x*1.01,.115,z*1.01,.1,.1,.05,0,a);}
    if(pot){for(let i=0;i<3;i++){const a=i*2.094+.55;limb(['#5e3a2a','#b87a4c'],[Math.sin(a)*1.35,0,Math.cos(a)*1.35],[-Math.sin(a)*.16,2.75,-Math.cos(a)*.16],.065,.05);}
      put('ring','#d9b071',0,2.5,0,.13,.13,.5,Math.PI/2);limb('#39445a',[0,2.5,0],[0,1.98,0],.02);
      taper('#39445a',[[-.42,1.62,0],[-.3,1.92,0],[0,2.0,0],[.3,1.92,0],[.42,1.62,0]],.022,.022);round(['#2c3550','#7488a8'],[[0,1.16],[.26,1.18],[.46,1.34],[.48,1.52],[.41,1.66],[.45,1.71],[.38,1.7],[.36,1.62],[0,1.62]]);
      put('disc','#d9823a',0,1.665,0,.37);for(const [x,z,c] of [[.13,.1,'#ffd27a'],[-.14,.04,'#f2684e'],[.02,-.15,'#8fc95a'],[-.05,.18,'#ffe8b0']])put('ball',c,x,1.675,z,.075,.04,.06);}
  },{line:.02,seed,cast:true}));
  root.add(mold(({put,r})=>{for(let i=0;i<26;i++){const a=r()*6.28,q=Math.sqrt(r())*.72;put('rock',['#ff5a1e','#ffb347'][i%2],Math.sin(a)*q,.07+r()*.07,Math.cos(a)*q,.07+r()*.08,.06,.08+r()*.06,r(),r()*6);}},{glow:true,seed}));
  const low=pot?.74:1,layers=[[crowd(geos.red,RED.length,true),RED],[crowd(geos.gold,GOLD.length,true),GOLD],[crowd(geos.core,CORE.length,true),CORE]],sparks=crowd(geos.spark,9,true);
  for(const [m] of layers)root.add(m);root.add(sparks);
  root.add(pool('#ff8a3c',5.2,4.6,0,.2,.5),pool('#ffc070',2.6,2.3,0,.3,.55));root.traverse(o=>{o.userData.painted=true;});
  let t=seed*7.3;
  function update(dt){
    t+=dt;
    layers.forEach(([m,list],k)=>{list.forEach(([x,z,w,h],i)=>{
      const beat=t*(5.2+i*.83+k*1.1)+i*2.4+k,lick=.86+.17*Math.sin(beat)+.09*Math.sin(beat*2.3+1),lean=.16*Math.sin(t*2.1+i*1.7+k)-x*.34;
      E.set(.04*Math.sin(beat*.7),i%2?Math.PI:0,i%2?-lean:lean);M.compose(P.set(x+.03*Math.sin(beat*.6),.1,z),Q.setFromEuler(E),S.set(w*(1.1-.14*lick),h*lick*low,w*.8));m.setMatrixAt(i,M);});m.instanceMatrix.needsUpdate=true;});
    for(let i=0;i<9;i++){const u=(t*(.42+i%3*.09)+i*.37)%1,a=i*2.4;M.compose(P.set(Math.sin(a+u*3)*(.16+u*.42),.9+u*1.9,Math.cos(a+u*2)*(.12+u*.3)),Q.setFromEuler(E.set(u*9,u*7,0)),S.setScalar(Math.max(.001,1.25*(1-u)*Math.min(1,u*6))));sparks.setMatrixAt(i,M);}sparks.instanceMatrix.needsUpdate=true;
  }
  update(0);return {root,update};
}
// Hattie's checked tablecloth over a rope: somebody made a tent of it. Open to the south-east, about 3.4 m wide
export const clothTent=()=>{
  const g=new T.Group();
  g.add(mold(({limb})=>{
    limb(['#5e3a2a','#b87a4c'],[-1.55,0,0],[-1.5,2.0,0],.07,.055);limb(['#5e3a2a','#b87a4c'],[1.55,0,0],[1.5,2.0,0],.07,.055);limb('#d9b071',[-2.5,.04,0],[-1.5,1.95,0],.02);limb('#d9b071',[2.5,.04,0],[1.5,1.95,0],.02);limb('#d9b071',[-1.5,1.95,0],[1.5,1.95,0],.022);
  },{line:.016,cast:true}));
  // the cloth: squares in two reds and cream, sagging a little in the middle
  const N=20,H=16,pt=(u,v)=>{const s=v*2-1,q=Math.abs(s),sag=Math.sin(u*Math.PI);return [(u-.5)*(3.0+.55*q)+.03*Math.sin(v*17),Math.max(.05,1.97-.2*sag*(1-q)-1.86*q**1.12+.07*Math.sin(u*12+s*3)*q),s*1.42+.07*Math.sin(u*15+s)*q];};
  const cell=shape(({geo})=>{for(let j=0;j<H/2;j++)for(let i=0;i<N/2;i++){
    const o=new T.BufferGeometry(),A=[],I=[];for(let b=0;b<=2;b++)for(let a=0;a<=2;a++)A.push(...pt((i*2+a)/N,(j*2+b)/H));for(let b=0;b<2;b++)for(let a=0;a<2;a++){const k=b*3+a;I.push(k,k+3,k+1,k+1,k+3,k+4);}
    o.setAttribute('position',new T.Float32BufferAttribute(A,3));o.setIndex(I);o.computeVertexNormals();const k=(i%2)+(j%2);geo(o,k===0?'#d8434f':k===1?'#f08a86':'#fff3dc',new T.Matrix4());}});
  const m=mold(()=>{});m.geometry=cell;m.castShadow=true;m.receiveShadow=true;g.add(m);
  // what lies inside: a pillow, a sea bag, somebody's boots
  g.add(mold(({put,round,limb})=>{put('ball',['#c9b6e8','#fff6ff'],-.8,.16,.35,.42,.16,.28,0,.3);round(['#3a5f8a','#8fc0e0'],[[0,0],[.3,.04],[.36,.3],[.3,.6],[.12,.74],[.15,.82],[0,.82]],.95,0,-.1);limb('#e8c27a',[.8,.72,-.1],[1.1,.72,-.1],.03);
    for(const x of [.1,.38]){put('rod',['#4a2a20','#8a5230'],x,.2,1.0,.1,.34,.1);put('ball','#5a3426',x,.07,1.12,.11,.08,.2);}},{line:.014}));
  g.traverse(o=>{o.userData.painted=true;});return g;
};
