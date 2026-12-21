// EMBERLOOK: the Ember Depths surfaces and light, used by the caldera piece (js/kit/fireKit.js).
// - basaltFloor(bank): dark basalt hex tiles whose seams and cracks glow like cooling lava. The glow is strongest
//   near the lava banks and in a few hot veins (a world-space heat map), and breathes slowly.
// - lavaLayers(k): bright molten lava with dark crust plates drifting on top.
// - emberLight(): the zone's warm, dim cave light (lava is the light source).
import * as T from 'three';
import { mulberry32, hemi, sun, skyMat, toonRamp } from '../core.js';

const TILE = 15;                       // world metres covered by one floor texture tile (1.5 m hexes, 10 per tile)
function canvas(n){ const c=document.createElement('canvas'); c.width=c.height=n; return [c,c.getContext('2d')]; }
function tex(c,repeat){ const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; t.wrapS=t.wrapT=T.RepeatWrapping; t.repeat.set(repeat,repeat); t.anisotropy=8; return t; }

// ---------- floor ----------
function hexPath(c,x,y,s){ c.beginPath(); for(let k=0;k<6;k++){ const a=k*Math.PI/3; c.lineTo(x+59.12*s*Math.sin(a),y+56.89*s*Math.cos(a)); } c.closePath(); }
// A jagged crack from the tile middle toward its rim, drawn on both the color and glow canvases.
function crack(r,x,y,len){
  const pts=[[x+(r()-.5)*14,y+(r()-.5)*12]]; let a=r()*6.28;
  for(let i=0;i<4;i++){ a+=(r()-.5)*1.3; const p=pts[pts.length-1]; pts.push([p[0]+Math.cos(a)*len/4,p[1]+Math.sin(a)*len/4]); }
  return pts;
}
function stroke(c,pts,w,col){ c.beginPath(); pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.lineWidth=w; c.strokeStyle=col; c.lineCap=c.lineJoin='round'; c.stroke(); }

function floorTextures(){
  const N=1024,r=mulberry32(534),[cc,c]=canvas(N),[ec,e]=canvas(N);
  c.fillStyle='#1d0f17'; c.fillRect(0,0,N,N);          // the seams between tiles (dark in color, they glow in the glow map)
  e.fillStyle='#000'; e.fillRect(0,0,N,N);
  const body=['#62434f','#6c4954','#5a3f4c','#74505a','#664550','#543a48','#6e4c4c','#5e4a56','#4e3644'];
  // one record per unique tile (10 x 12 per texture tile); each is drawn at every wrap offset so the texture tiles cleanly
  const tiles=[];
  for(let j=0;j<12;j++)for(let i=0;i<10;i++){
    const x=(i+.5*(j&1))*102.4,y=j*N/12,a=r(),b=r(),m=r(),molten=m<.035,cracked=!molten&&m<.11;
    const cracks=(molten||cracked)?Array.from({length:molten?4:2},()=>crack(r,x,y,molten?58:40)):[];
    const specks=Array.from({length:10},()=>[r()*60-30,r()*52-26,2+r()*5,1+r()*3]);
    tiles.push({x,y,a,b,molten,cracks,specks});
  }
  const WRAP=[[-N,-N],[0,-N],[N,-N],[-N,0],[0,0],[N,0],[-N,N],[0,N],[N,N]];
  const each=(t,f)=>{ for(const [u,v] of WRAP){ const x=t.x+u,y=t.y+v; if(x>-80&&x<N+80&&y>-80&&y<N+80)f(x,y,u,v); } };
  for(const t of tiles)each(t,(x,y)=>{          // glow seams (each tile outline its own strength, so the network varies)
    hexPath(e,x,y,.985); e.lineWidth=9; e.strokeStyle=`rgba(255,80,12,${.35+.65*t.a})`; e.stroke();
    hexPath(e,x,y,.985); e.lineWidth=3; e.strokeStyle=`rgba(255,196,80,${.25+.75*t.a*t.a})`; e.stroke();
  });
  for(const t of tiles)each(t,(x,y,u,v)=>{
    // chunky cartoon bevel: warm lit rim up-left, dark lip down-right, then the face
    hexPath(c,x,y,.93); c.fillStyle='#2a1520'; c.fill();
    hexPath(c,x-2,y-3,.9); c.fillStyle=t.molten?'#5a2a26':'#9a6668'; c.fill();
    hexPath(c,x+1,y+1,.85); c.fillStyle=t.molten?'#3a1a1e':body[Math.floor(t.b*body.length)]; c.fill();
    c.fillStyle='rgba(255,210,190,.06)'; c.beginPath(); c.ellipse(x-10,y-10,26,18,.4,0,6.28); c.fill();
    t.specks.forEach(([dx,dy,w,h],k)=>{ c.fillStyle=k%3?'rgba(20,6,14,.35)':'rgba(255,200,170,.16)'; c.fillRect(x+dx,y+dy,w,h); });
    for(const pts of t.cracks){
      const q=pts.map(([px,py])=>[px+u,py+v]);
      stroke(c,q,t.molten?5:3.5,'#24101a');
      stroke(e,q,t.molten?7:5,t.molten?'rgba(255,90,14,1)':'rgba(255,90,14,.8)');
      if(t.molten)stroke(e,q,2,'rgba(255,215,110,1)');
    }
    if(t.a>.8)for(let q=0;q<3;q++){ const [dx,dy]=t.specks[q]; e.fillStyle='rgba(255,150,40,.9)'; e.fillRect(x+dx*.8,y+dy*.8,3,3); }
    if(t.molten){ const g=e.createRadialGradient(x,y,0,x,y,40); g.addColorStop(0,'rgba(255,120,30,.55)'); g.addColorStop(1,'rgba(255,60,10,0)'); e.fillStyle=g; e.fillRect(x-45,y-45,90,90); }
  });
  return { map:tex(cc,1/TILE), glow:tex(ec,1/TILE) };
}

// World-space heat: 1 near the lava banks and along a few winding veins, low in calm middle areas.
// RUNS: `edges` (optional) = [ax, az, bx, bz] bank pieces to use instead of the polygon's own edges (several floors joined into one).
function heatMap(bank,edges){
  const E=edges||bank.map(([ax,az],i)=>[ax,az,...bank[(i+1)%bank.length]]);
  const xs=E.flatMap(p=>[p[0],p[2]]),zs=E.flatMap(p=>[p[1],p[3]]);
  const x0=Math.min(...xs)-2,z0=Math.min(...zs)-2,size=Math.max(Math.max(...xs)-x0,Math.max(...zs)-z0)+2;
  const n=256,[hc,h]=canvas(n),img=h.createImageData(n,n),r=mulberry32(77);
  const veins=Array.from({length:Math.max(7,Math.round(size*size/900))},   // RUNS: a big run floor gets more veins (the caldera keeps 7)
   ()=>({x:x0+r()*size,z:z0+r()*size,a:r()*6.28,f:.15+r()*.2,w:1.2+r()*1.4}));
  const edge=(x,z)=>{ let m=1e9; for(const [ax,az,bx,bz] of E){ if((x<ax-3.3&&x<bx-3.3)||(x>ax+3.3&&x>bx+3.3)||(z<az-3.3&&z<bz-3.3)||(z>az+3.3&&z>bz+3.3))continue;   // RUNS: only edges within the 3.2 m glow reach matter
    const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz;
    let t=l?((x-ax)*dx+(z-az)*dz)/l:0; t=t<0?0:t>1?1:t; m=Math.min(m,Math.hypot(x-ax-dx*t,z-az-dz*t)); } return m; };
  for(let py=0;py<n;py++)for(let px=0;px<n;px++){
    const x=x0+(px+.5)/n*size,z=z0+(py+.5)/n*size;
    let v=.4+.12*Math.sin(x*.7+z*.3)*Math.sin(z*.5-x*.2);
    v+=Math.max(0,1-edge(x,z)/3.2)*.85;
    for(const s of veins){ const ca=Math.cos(s.a),sa=Math.sin(s.a),u=(x-s.x)*ca+(z-s.z)*sa,w=-(x-s.x)*sa+(z-s.z)*ca;
      const off=w-2.2*Math.sin(u*s.f*2),along=Math.max(0,1-Math.abs(u)/7); v+=Math.max(0,1-Math.abs(off)/s.w)*along*.75; }
    const o=(py*n+px)*4; img.data[o]=img.data[o+1]=img.data[o+2]=Math.min(255,v*200); img.data[o+3]=255;
  }
  h.putImageData(img,0,0);
  const t=new T.CanvasTexture(hc); t.colorSpace=T.NoColorSpace;
  return { tex:t, origin:new T.Vector2(x0,z0), size };
}

let FLOOR_TEX;   // RUNS: the tile textures are the same for every floor (and world-mapped), so build them once
export function basaltFloor(bank,edges){
  const { map, glow }=FLOOR_TEX??=floorTextures(), heat=heatMap(bank,edges);
  const mat=new T.MeshToonMaterial({ map, gradientMap:toonRamp, emissive:new T.Color(1,1,1), emissiveMap:glow, emissiveIntensity:1.5 });
  const uni={ heatMap:{value:heat.tex}, heatO:{value:heat.origin}, heatS:{value:heat.size}, heatT:{value:0} };
  mat.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,uni);
    sh.vertexShader='varying vec2 vHeatXZ;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n  vHeatXZ=(modelMatrix*vec4(transformed,1.0)).xz;');
    sh.fragmentShader='uniform sampler2D heatMap;uniform vec2 heatO;uniform float heatS,heatT;varying vec2 vHeatXZ;\n'+sh.fragmentShader.replace('#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
  { float hv=texture2D(heatMap,(vHeatXZ-heatO)/heatS).r;
    float br=.82+.18*sin(heatT*1.4+vHeatXZ.x*.35+vHeatXZ.y*.22);
    totalEmissiveRadiance*=hv*hv*1.25*br; }`);
  };
  mat.customProgramCacheKey=()=>'emberFloor';
  return { mat, tick:t=>{ uni.heatT.value=t; } };
}

// ---------- lava ----------
// Bright molten base: soft blobs of hot yellow and cooler red over orange (no hard camo edges).
function moltenBase(r){
  const N=512,[cc,c]=canvas(N);
  c.fillStyle='#ff6a16'; c.fillRect(0,0,N,N);
  for(let i=0;i<260;i++){
    const x=r()*N,y=r()*N,rad=10+r()*46,col=['255,190,60','255,226,120','214,52,14','255,120,24','176,30,16'][i%5],a=i%5>2?.5:.65;
    for(const u of [-N,0,N])for(const v of [-N,0,N]){
      if(x+u<-rad||x+u>N+rad||y+v<-rad||y+v>N+rad)continue;
      const g=c.createRadialGradient(x+u,y+v,0,x+u,y+v,rad); g.addColorStop(0,`rgba(${col},${a})`); g.addColorStop(1,`rgba(${col},0)`);
      c.fillStyle=g; c.save(); c.translate(x+u,y+v); c.scale(1.7,.7); c.translate(-x-u,-y-v); c.fillRect(x+u-rad,y+v-rad,rad*2,rad*2); c.restore();
    }
  }
  return cc;
}
// Crust: tileable Voronoi plates (dark, with a warm rim) separated by open lava (transparent).
function crustPlates(r){
  const N=512,[cc,c]=canvas(N),img=c.createImageData(N,N),pts=[];
  for(let i=0;i<46;i++)pts.push([r()*N,r()*N,r()<.62,.7+r()*.3]);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    let d1=1e9,d2=1e9,k=0;
    for(let i=0;i<pts.length;i++){ let dx=Math.abs(x-pts[i][0]),dy=Math.abs(y-pts[i][1]); if(dx>N/2)dx=N-dx; if(dy>N/2)dy=N-dy; const d=dx*dx+dy*dy;
      if(d<d1){d2=d1;d1=d;k=i;}else if(d<d2)d2=d; }
    const gap=Math.sqrt(d2)-Math.sqrt(d1),o=(y*N+x)*4,p=pts[k];
    if(!p[2]){ img.data[o+3]=0; continue; }
    const a=Math.min(1,Math.max(0,(gap-7)/4)),rim=Math.min(1,Math.max(0,(gap-7)/16)),s=p[3];
    img.data[o]=(150-108*rim)*s; img.data[o+1]=(52-32*rim)*s; img.data[o+2]=(30-6*rim)*s; img.data[o+3]=a*255;
  }
  c.putImageData(img,0,0);
  return cc;
}
export function lavaLayers(k=1){
  const r=mulberry32(851),base=tex(moltenBase(r),16),crust=tex(crustPlates(r),11);
  const plane=new T.PlaneGeometry(200*k,200*k).rotateX(-Math.PI/2),meshes=[];
  const lava=new T.Mesh(plane,new T.MeshBasicMaterial({ map:base, color:new T.Color(1.35,1.02,.9) }));
  lava.position.y=-.34; meshes.push(lava);
  const top=new T.Mesh(plane,new T.MeshBasicMaterial({ map:crust, transparent:true, depthWrite:false }));
  top.position.y=-.33; top.renderOrder=-1; meshes.push(top);   // before every glow: otherwise one sheet hides the glows on the lava and the next does not (a hard dark line)
  for(const m of meshes)m.userData.part='lava';
  return { meshes, base, tick:t=>{ base.offset.set(.006*t,.011*t); crust.offset.set(-.0045*t,.0035*t); } };
}

// ---------- light ----------
export function emberLight(scene){
  // Cool dusk-violet from above, hot orange bounce from below (sides and undersides glow from the lava),
  // a low warm key light. Bright enough that every enemy still reads.
  hemi.color.set('#c4a2dc'); hemi.groundColor.set('#ff6a2e'); hemi.intensity=1.25;
  sun.color.set('#ffbe8a'); sun.intensity=2.4;
  if(scene.fog){ scene.fog.color.set('#4a1d33'); scene.fog.density=.0125; }
  skyMat.uniforms.top.value.set('#170c22'); skyMat.uniforms.mid.value.set('#4b1c3c');
  skyMat.uniforms.horizon.value.set('#d4542c'); skyMat.uniforms.bottom.value.set('#2a0e18'); skyMat.uniforms.sunCol.value.set('#ff7a3a');
}
