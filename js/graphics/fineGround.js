// FINE GROUND (switch `fineGround`): the painted ground stays sharp when the camera comes close.
// The big pictures hold 15 to 26 dots per meter, enough from the game's camera and far too few in a talk. One small seamless picture (256 dots per
// meter) is laid over all of them: blades of grass where the paint is green, grit and pebbles where it is earth. It has no color of its own, it only
// makes the paint under it lighter and darker, so every land keeps its own colors. From far away it melts into the paint by itself.
//   fineGround(material)                       a Lambert material with a painted picture that lies flat on the ground
//   fineGround(material, {still, box})         still = picture of the special places: red = leave it alone (water, floors), green = earth whatever its color
//                                              (paving, sand); box = [x0, z0, x1, z1] in meters
// Numbers: js/data/fineGround.js
import * as T from 'three';
import {NEW} from '../data/newLooks.js';
import {FINE as F} from '../data/fineGround.js';

let kept;
function picture(){
  if(kept)return kept;
  const n=F.dots,px=n/F.meters,make=()=>{const c=document.createElement('canvas');c.width=c.height=n;return c.getContext('2d',{willReadFrequently:true});};
  let s=4177;const r=()=>(s=s*16807%2147483647)/2147483647;
  // everything is drawn again on the other side of an edge it crosses, so the picture has no seam
  const all=(g,x,y,reach,draw)=>{for(const a of [-n,0,n])for(const b of [-n,0,n])if(x+a>-reach&&x+a<n+reach&&y+b>-reach&&y+b<n+reach){g.setTransform(1,0,0,1,x+a,y+b);draw(g);}};
  // ---- grass: tufts of blades, dark at the foot, lit at the tip, the back rows first ----
  const g=make();g.fillStyle='#808080';g.fillRect(0,0,n,n);
  for(let i=0;i<260;i++){const x=r()*n,y=r()*n,w=(.1+.22*r())*px,k=r()<.5?0:255;all(g,x,y,w*2,c=>{const f=c.createRadialGradient(0,0,0,0,0,w);f.addColorStop(0,`rgba(${k},${k},${k},.17)`);f.addColorStop(1,`rgba(${k},${k},${k},0)`);c.fillStyle=f;c.fillRect(-w,-w,w*2,w*2);});}
  const tufts=Array.from({length:F.tufts},()=>[r()*n,r()*n]).sort((a,b)=>a[1]-b[1]);
  for(const [x,y] of tufts){
    const m=3+Math.floor(r()*4),lean=(r()-.5)*.5,blades=Array.from({length:m},(_,i)=>{const u=(i-(m-1)/2)/m;return {x:u*.075*px,l:(.075+.085*r())*(1-.5*Math.abs(u))*px,t:(u*.9+lean+(r()-.5)*.35),w:(.008+.006*r())*px,k:r()};});
    all(g,x,y,.22*px,c=>{
      c.fillStyle='rgba(20,20,20,.2)';c.beginPath();c.ellipse(0,0,.05*px,.018*px,0,0,7);c.fill();
      for(const b of blades){const tx=b.x+b.t*b.l*.6,ty=-b.l,cx=b.x+b.t*b.l*.1,cy=-b.l*.6,f=c.createLinearGradient(0,0,0,ty);
        const hi=150+90*b.k;f.addColorStop(0,'rgba(48,48,48,.75)');f.addColorStop(.45,`rgba(${hi*.75|0},${hi*.75|0},${hi*.75|0},.85)`);f.addColorStop(1,`rgba(${hi|0},${hi|0},${hi|0},.95)`);
        c.fillStyle=f;c.beginPath();c.moveTo(b.x-b.w,0);c.quadraticCurveTo(cx-b.w,cy,tx,ty);c.quadraticCurveTo(cx+b.w*1.2,cy,b.x+b.w,0);c.fill();}
    });
  }
  // ---- earth: grains, small pebbles with a lit back and a shade, a few fine cracks ----
  const e=make();e.fillStyle='#808080';e.fillRect(0,0,n,n);
  for(let i=0;i<220;i++){const x=r()*n,y=r()*n,w=(.1+.25*r())*px,k=r()<.5?30:230;all(e,x,y,w*2,c=>{const f=c.createRadialGradient(0,0,0,0,0,w);f.addColorStop(0,`rgba(${k},${k},${k},.13)`);f.addColorStop(1,`rgba(${k},${k},${k},0)`);c.fillStyle=f;c.scale(1,.55);c.fillRect(-w,-w,w*2,w*2);});}
  for(let i=0;i<F.grains;i++){const x=r()*n,y=r()*n,w=(.003+.007*r()*r())*px,k=r()<.55?70:205,t=r()*3;all(e,x,y,8,c=>{c.fillStyle=`rgba(${k},${k},${k},.6)`;c.beginPath();c.ellipse(0,0,w*1.4,w*.8,t,0,7);c.fill();});}
  for(let i=0;i<F.strokes;i++){const x=r()*n,y=r()*n,l=(.05+.12*r())*px,k=r()<.5?92:172,t=(r()-.5)*.5;all(e,x,y,l*2,c=>{c.rotate(t);c.strokeStyle=`rgba(${k},${k},${k},.4)`;c.lineWidth=(.005+.008*r())*px;c.lineCap='round';c.beginPath();c.moveTo(-l/2,0);c.quadraticCurveTo(0,l*.12,l/2,0);c.stroke();});}
  for(let i=0;i<F.pebbles;i++){const x=r()*n,y=r()*n,w=(.011+.026*r()*r())*px,t=(r()-.5)*1.4,k=135+70*r();all(e,x,y,w*3,c=>{c.rotate(t);
    c.fillStyle='rgba(38,38,38,.55)';c.beginPath();c.ellipse(w*.1,w*.34,w*1.12,w*.8,0,0,7);c.fill();c.fillStyle=`rgb(${k|0},${k|0},${k|0})`;c.beginPath();c.ellipse(0,0,w,w*.72,0,0,7);c.fill();
    c.fillStyle='rgba(248,248,248,.6)';c.beginPath();c.ellipse(-w*.2,-w*.24,w*.55,w*.26,0,0,7);c.fill();});}
  // red = grass, green = earth, blue = a soft drift that bends the edges of the big picture, so they look brushed and not blurred
  const a=g.getImageData(0,0,n,n).data,b=e.getImageData(0,0,n,n).data,out=new Uint8Array(n*n*4),q=24,grid=Array.from({length:q*q},r),at=(i,j)=>grid[(i%q)+(j%q)*q],mix=(u,v,t)=>u+(v-u)*t*t*(3-2*t);
  for(let j=0,k=0;j<n;j++){const v=j/n*q,y=Math.floor(v),fy=v-y;for(let i=0;i<n;i++,k+=4){const u=i/n*q,x=Math.floor(u),fx=u-x;out[k]=a[k];out[k+1]=b[k];out[k+2]=255*mix(mix(at(x,y),at(x+1,y),fx),mix(at(x,y+1),at(x+1,y+1),fx),fy);out[k+3]=255;}}
  // the middle of every channel is exactly one half: from far away it changes nothing
  for(const c of [0,1]){let sum=0;for(let k=c;k<out.length;k+=4)sum+=out[k];const d=127.5-sum/(n*n);for(let k=c;k<out.length;k+=4)out[k]=Math.max(0,Math.min(255,out[k]+d));}
  kept=new T.DataTexture(out,n,n);kept.wrapS=kept.wrapT=T.RepeatWrapping;kept.generateMipmaps=true;kept.minFilter=T.LinearMipMapLinearFilter;kept.magFilter=T.LinearFilter;kept.anisotropy=8;kept.flipY=false;kept.needsUpdate=true;
  return kept;
}
const num=x=>Number(x).toFixed(4);
export function fineGround(m,{still=null,box=[0,0,1,1]}={}){
  if(!NEW.fineGround)return m;
  const prior=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m),area=new T.Vector4(box[0],box[1],1/(box[2]-box[0]),1/(box[3]-box[1]));
  m.customProgramCacheKey=()=>key()+'fine'+(still?1:0);
  m.onBeforeCompile=(sh,r)=>{
    prior.call(m,sh,r);
    Object.assign(sh.uniforms,{fineMap:{value:picture()},stillMap:{value:still},stillBox:{value:area}});
    sh.vertexShader='varying vec3 vFine;\n'+sh.vertexShader.replace('#include <project_vertex>','vFine=(modelMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>');
    // `lay` in the note at the top: how much of it is grass, how much is earth. `far` = meters to the camera.
    sh.fragmentShader='varying vec3 vFine;uniform sampler2D fineMap,stillMap;uniform vec4 stillBox;\n'+sh.fragmentShader.replace('#include <map_fragment>',`
      vec2 fineAt=vFine.xz*${num(1/F.meters)};
      vec4 fineA=texture2D(fineMap,fineAt),fineB=texture2D(fineMap,vec2(.7986*fineAt.x-.6018*fineAt.y,.6018*fineAt.x+.7986*fineAt.y)*.37+.31);
      vec2 fineSpot=${still?'texture2D(stillMap,(vFine.xz-stillBox.xy)*stillBox.zw).rg':'vec2(0.)'};float fineOff=fineSpot.r;
      vec2 finePush=(vec2(fineA.b,fineB.b)-.5+(fineA.rg-.5)*.55)*${num(F.push)}*(1.-fineOff);
      mat2 fineTurn=mat2(dFdx(vMapUv),dFdy(vMapUv))*inverse(mat2(dFdx(vFine.xz)+vec2(1e-6,0.),dFdy(vFine.xz)+vec2(0.,1e-6)));
      vec4 sampledDiffuseColor=texture2D(map,vMapUv+clamp(fineTurn*finePush,vec2(-.01),vec2(.01)));
      vec3 finePaint=sampledDiffuseColor.rgb;
      float fineEarth=max(fineSpot.g,smoothstep(${num(F.earth[0])},${num(F.earth[1])},(finePaint.r-finePaint.g)/(finePaint.r+.002)));
      float fineFar=length(vViewPosition),fineNear=1.-smoothstep(${num(F.near)},${num(F.far)},fineFar);
      float fineShade=mix((fineA.r-.5)*${num(F.grass)},(fineA.g-.5)*${num(F.grit)}+(fineB.g-.5)*${num(F.grit*.4)},fineEarth);
      fineShade*=mix(${num(F.rest)},1.,fineNear)*(1.-fineOff);
      finePaint*=exp2(fineShade);
      // the lit tips of the blades are a little warmer than the paint, the feet a little cooler
      finePaint*=mix(vec3(1.),vec3(1.05,1.02,.9),clamp(fineShade*(1.-fineEarth),0.,1.))*mix(vec3(1.),vec3(.9,.97,1.1),clamp(-fineShade*(1.-fineEarth),0.,1.));
      sampledDiffuseColor.rgb=finePaint;
      diffuseColor*=sampledDiffuseColor;`);
  };
  return m;
}
