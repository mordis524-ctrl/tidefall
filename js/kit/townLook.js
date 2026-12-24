// LOOKSTD: three town pieces rebuilt to the Tidefall look standard (docs/LOOK_STANDARD.md), next to the
// grove tree (js/kit/groveTree.js). Live: meadowGrass look:'clumps' in town. Compare them all on look-test.html?row=3.
//  lanternPost   (was townLampPost)   painted paper lantern on a short chain (swings through ctx.anim.lanterns),
//                                     teal pagoda cap with a gold finial, scroll arm, fluted post, stone plinth,
//                                     warm ground pool; optional hanging flower basket (basket: true/false, default 1 in 3)
//  flowerPlanter (was townFlowerBed)  wood-grain trough, soil darker at the rim, leaf cards and painted 5-petal
//                                     flower cards in color clumps with a value ramp by height, spill and fallen petals
//  meadowGrass   (was grassAndFlowers) painted blade cards (5 blades, dark root -> light tip) in crossed pairs and
//                                     5-petal flower cards; blade ramp from the zone look's verge colors; wind sway.
//                                     Option look:'clumps' = the newer clumped version (addMeadowClumps below)
// Colors: js/data/townLooks.js. Lantern post and planter batch through put() (js/kit/pieces.js), so many copies stay cheap.
import * as T from 'three';
import {makeTex, mulberry32, toonOf, R, rng} from '../core.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {put, shapes, paints} from './pieces.js';
import {fireflies} from './townKit.js';
import {BLOOMS, FLOWER_EYE, BED_LEAVES, LANTERN_POST as LP, FLOWER_PLANTER as FP, MEADOW, MEADOW_CLUMPS as MC} from '../data/townLooks.js';
import {leafEdge} from '../graphics/leafEdge.js';   // LOOKS

const tau=Math.PI*2;
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
const grey=v=>`rgb(${v|0},${v|0},${v|0})`;

// ---------- card art (greyscale value art: the instance color ramp carries the hue) ----------
// Three 5-petal flowers per card, each petal a gradient from a dark heart to a pale tip, no outlines.
// Centers are painted pure red/blue (r=255, g=0, b=shade): the flower material swaps them for FLOWER_EYE gold.
function paintFlowers(g,s){
  g.scale(s/256,s/256);
  for(const [x,y,r,turn] of [[92,94,72,.3],[194,92,50,1.1],[156,190,46,2.2],[64,200,32,.7]]){   // big, medium, small, bud: no repeating triad
    g.save();g.translate(x,y);g.rotate(turn);
    const petal=g.createLinearGradient(0,0,0,-r);
    petal.addColorStop(0,grey(58));petal.addColorStop(.42,grey(168));petal.addColorStop(1,grey(250));
    for(let i=0;i<5;i++){
      g.rotate(tau/5);g.fillStyle=petal;g.beginPath();g.moveTo(0,0);
      g.bezierCurveTo(-r*.8,-r*.5,-r*.42,-r*1.12,0,-r*.9);g.bezierCurveTo(r*.42,-r*1.12,r*.8,-r*.5,0,0);g.fill();
      g.strokeStyle='rgba(255,255,255,.22)';g.lineWidth=2;g.beginPath();g.moveTo(0,-r*.2);g.lineTo(0,-r*.72);g.stroke();
    }
    const eye=g.createRadialGradient(-r*.05,-r*.06,1,0,0,r*.2);
    eye.addColorStop(0,'rgb(255,0,255)');eye.addColorStop(1,'rgb(255,0,120)');
    g.fillStyle=eye;g.beginPath();g.arc(0,0,r*.19,0,tau);g.fill();
    g.fillStyle='rgb(255,0,240)';
    for(let i=0;i<7;i++){const a=i*tau/7;g.beginPath();g.arc(Math.cos(a)*r*.27,Math.sin(a)*r*.27,r*.035,0,tau);g.fill();}
    g.restore();
  }
}
// Leaf spray fanning up from the bottom middle of the card (its root sits on the soil, the wind sways the top).
function paintLeaves(g,s){
  g.scale(s/256,s/256);
  const random=mulberry32(91);
  const leaf=(x,y,a,l,w,lo,hi)=>{
    g.save();g.translate(x,y);g.rotate(a);
    const gr=g.createLinearGradient(0,0,0,-l);gr.addColorStop(0,grey(lo));gr.addColorStop(1,grey(hi));
    g.fillStyle=gr;g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(-w,-l*.3,-w*.7,-l*.8,0,-l);g.bezierCurveTo(w*.7,-l*.8,w,-l*.3,0,0);g.fill();
    g.fillStyle='rgba(255,255,255,.14)';g.beginPath();g.moveTo(0,-l*.05);g.bezierCurveTo(w*.8,-l*.3,w*.6,-l*.8,0,-l*.97);g.closePath();g.fill();
    g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=1.6;g.beginPath();g.moveTo(0,-l*.08);g.lineTo(0,-l*.82);g.stroke();
    g.restore();
  };
  for(const [n,len,lo,hi,spread] of [[7,214,70,170,1.25],[6,176,105,215,1],[4,132,140,246,.7]])
    for(let i=0;i<n;i++){
      const a=((i+.5)/n-.5)*2*spread+(random()-.5)*.15;
      leaf(128+a*14,252,a,len*(.85+random()*.2),len*.2,lo,hi);
    }
}
// Grass tuft: five tapered, slightly curved blades from the bottom edge, dark root to pale tip.
function paintBlades(g,s){
  g.scale(s/256,s/256);
  for(const [x0,x1,top,w] of [[92,30,52,28],[112,84,14,32],[130,140,2,34],[146,196,30,30],[160,236,84,24],[120,170,96,24]]){
    const gr=g.createLinearGradient(0,256,0,top);
    gr.addColorStop(0,grey(88));gr.addColorStop(.45,grey(172));gr.addColorStop(1,grey(250));
    const mid=(x0+x1)/2+(x1-x0)*.25;
    g.fillStyle=gr;g.beginPath();g.moveTo(x0-w/2,256);
    g.quadraticCurveTo(mid-w*.3,(256+top)/2,x1,top);g.quadraticCurveTo(mid+w*.3,(256+top)/2,x0+w/2,256);g.closePath();g.fill();
    g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=2;g.beginPath();g.moveTo(x0,250);g.quadraticCurveTo(mid,(256+top)/2,x1,top+14);g.stroke();
  }
}
// Clump tuft (meadowGrass look:'clumps'): a wide fan of broad blades that still reads as grass from the game camera.
function paintFan(g,s){
  g.scale(s/256,s/256);
  const blade=(x0,x1,top,w,lo,hi)=>{
    const gr=g.createLinearGradient(0,256,0,top);
    gr.addColorStop(0,grey(lo));gr.addColorStop(.5,grey((lo+hi)/2+14));gr.addColorStop(1,grey(hi));
    const mx=x0+(x1-x0)*.3,my=256-(256-top)*.62;
    g.fillStyle=gr;g.beginPath();g.moveTo(x0,256);
    g.quadraticCurveTo(mx-w*.85,my+20,x1,top);g.quadraticCurveTo(mx+w*.85,my+20,x0,256);g.closePath();g.fill();
    g.fillStyle='rgba(255,255,255,.17)';g.beginPath();g.moveTo(x0,256);   // lit half of the blade
    g.quadraticCurveTo(mx,my+20,x1,top);g.quadraticCurveTo(mx+w*.85,my+20,x0,256);g.closePath();g.fill();
  };
  // slim blades in three layers; the feet end at different heights, so a clump has no straight cut line at the ground
  for(const [x0,x1,top,w] of [[70,8,118,26],[92,44,54,30],[112,84,22,30],[146,170,16,30],[166,214,50,30],[188,248,112,26]])blade(x0,x1,top,w,118,210);
  for(const [x0,x1,top,w] of [[84,24,164,24],[102,66,84,28],[128,122,4,32],[152,192,78,28],[174,234,158,24]])blade(x0,x1,top,w,138,238);
  for(const [x0,x1,top,w] of [[110,92,122,26],[142,152,112,26],[96,52,186,22],[162,204,182,22]])blade(x0,x1,top,w,160,252);
}
// Painted paper (like the blossom lanterns): glowing core, darker ends, ribs, frame bars and a gold flower motif.
function paintPaper(g,s){
  const P=LP.paper,shade=g.createLinearGradient(0,0,0,s);
  shade.addColorStop(0,P.edge);shade.addColorStop(.28,P.body);shade.addColorStop(.5,P.core);shade.addColorStop(.72,P.body);shade.addColorStop(1,P.edge);
  g.fillStyle=shade;g.fillRect(0,0,s,s);
  g.globalAlpha=.32;g.fillStyle=P.rib;
  for(let y=12;y<s;y+=24)g.fillRect(0,y,s,3);
  g.globalAlpha=.7;g.fillStyle=P.frame;
  for(const x of [0,s/2])g.fillRect(x-4,0,8,s);
  g.globalAlpha=.9;g.fillStyle=P.motif;g.strokeStyle=P.motif;
  for(const cx of [s/4,s*3/4]){
    g.save();g.translate(cx,s/2);
    for(let i=0;i<5;i++){g.rotate(tau/5);g.beginPath();g.ellipse(0,-17,9,16,0,0,tau);g.fill();}
    g.globalAlpha=1;g.fillStyle=P.edge;g.beginPath();g.arc(0,0,7,0,tau);g.fill();
    g.globalAlpha=.9;g.fillStyle=P.motif;g.lineWidth=5;
    g.beginPath();g.moveTo(-50,62);g.bezierCurveTo(-20,44,20,80,50,62);g.stroke();
    g.beginPath();g.moveTo(-50,-62);g.bezierCurveTo(-20,-80,20,-44,50,-62);g.stroke();
    g.restore();
  }
  g.globalAlpha=1;
}
// Wood grain (like the blossom bark): planks with long streaks and dark gaps, painted from FLOWER_PLANTER.wood.
function paintGrain(g,s){
  const W=FP.wood,random=mulberry32(57);
  g.fillStyle=W.base;g.fillRect(0,0,s,s);
  for(let i=0;i<160;i++){
    const y=random()*s,bend=(random()-.5)*40;
    g.strokeStyle=W.streaks[i%W.streaks.length];g.globalAlpha=.55+random()*.4;g.lineWidth=1+random()*5;
    g.beginPath();g.moveTo(0,y);g.bezierCurveTo(s*.35,y+bend,s*.65,y-bend,s,y);g.stroke();
  }
  g.globalAlpha=1;g.fillStyle=W.gap;
  for(const y of [0,s/3,s*2/3])g.fillRect(0,y,s,5);
  for(let i=0;i<3;i++){const x=random()*s,y=(i+.5)*s/3;g.fillStyle=W.gap;g.beginPath();g.ellipse(x,y,9,5,0,0,tau);g.fill();}
}

// ---------- shapes ----------
// Lathe with per-vertex value (greyscale vertex colors; the instance color supplies the hue) and optional flutes.
function lathe(points,segments,value,flute=()=>0){
  const g=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),segments);
  const p=g.attributes.position,col=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=1+flute(y,a);
    p.setXYZ(i,x*k,y,z*k);
    const v=value(y,a,Math.hypot(x,z));col.push(v,v,v);
  }
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.computeVertexNormals();return g;
}
function hullOf(g,w){
  const h=g.clone(),p=h.attributes.position,n=h.attributes.normal,v=new T.Vector3(),m=new T.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).addScaledVector(m.fromBufferAttribute(n,i),w);p.setXYZ(i,v.x,v.y,v.z);}
  return h;
}
function tube(points,r,segments=24){
  return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),segments,r,6,false);
}

let ready=false;
function prepare(){
  if(ready)return;ready=true;
  const shaft=(y,a)=>y>.8&&y<2.33?.07*Math.cos(a*8):0;
  const post=lathe([[0,.4],[.15,.4],[.15,.62],[.19,.66],[.19,.74],[.14,.78],[.125,2.34],[.165,2.38],[.165,2.46],[.115,2.5],[.1,2.95],[.14,3],[.12,3.06],[.05,3.16],[0,3.18]],16,
    (y,a,r)=>Math.min(1,.5+.5*smooth(.4,1.7,y)+(r>.15?.12:0))-(y>.8&&y<2.33?.13*(.5-.5*Math.cos(a*8)):0),shaft);
  const roof=lathe([[0,-.05],[.36,-.05],[.5,-.02],[.56,.04],[.49,.06],[.35,.13],[.22,.24],[.12,.34],[.07,.4],[0,.42]],16,
    (y)=>y<.02?.5:.8+.2*(1-y/.42),(y,a)=>y>.02?.04*Math.cos(a*8):0);
  const paper=lathe([[.22,0],[.31,.07],[.38,.2],[.41,.36],[.38,.52],[.31,.65],[.22,.72]],20,()=>1,(y,a)=>.03*Math.cos(a*8));
  const arm=tube([[.02,2.68,0],[.26,2.93,0],[.6,3.03,0],[.86,2.99,0],[.97,3.04,0],[.94,3.1,0],[.89,3.06,0]],.042,30);
  const scroll=tube([[.04,2.4,0],[.24,2.46,0],[.42,2.6,0],[.47,2.76,0],[.4,2.86,0],[.31,2.8,0],[.34,2.71,0],[.4,2.73,0]],.03,30);
  Object.assign(shapes,{lsPost:post,lsPostHull:hullOf(post,.022),lsRoof:roof,lsRoofHull:hullOf(roof,.02),lsPaper:paper,
    lsArm:arm,lsArmHull:hullOf(arm,.016),lsScroll:scroll,lsLink:new T.TorusGeometry(1,.24,5,10),lsCard:new T.PlaneGeometry()});
  const flowers=flowerMaterial(makeTex(256,paintFlowers));
  const leaves=leafEdge(new T.MeshBasicMaterial({map:makeTex(256,paintLeaves),alphaTest:.5,side:T.DoubleSide}));
  leaves.userData.castShadow=true;
  const silk=makeTex(256,paintPaper);silk.repeat.x=2;
  Object.assign(paints,{
    lsWood:toonOf(new T.MeshStandardMaterial({vertexColors:true,roughness:.9})),
    lsPaper:new T.MeshBasicMaterial({map:silk,toneMapped:false,side:T.DoubleSide}),
    lsPlank:toonOf(new T.MeshStandardMaterial({map:makeTex(256,paintGrain),roughness:.92})),
    lsFlowers:flowers,lsLeaves:leaves,
    lsGrass:leafEdge(new T.MeshBasicMaterial({map:makeTex(256,paintBlades),alphaTest:.5,side:T.DoubleSide})),
    lsFan:shadedCards(makeTex(256,paintFan)),
    lsShade:new T.MeshBasicMaterial({map:paints.halo.map,transparent:true,depthWrite:false,opacity:.55}),
  });
  paints.lsWood.userData.castShadow=paints.lsPlank.userData.castShadow=true;
}
// Unlit foliage cards that still go cooler and darker inside a tree's or building's shadow.
function shadedCards(map){
  const m=leafEdge(new T.MeshLambertMaterial({map,alphaTest:.5,side:T.DoubleSide}));
  m.userData.unlit=true;   // js/graphics/materials.js: treat like an unlit leaf (wind only, no paint wash)
  m.onBeforeCompile=sh=>{
    sh.uniforms.leafShade={value:new T.Color(MC.inShade)};
    sh.fragmentShader='uniform vec3 leafShade;\n'+sh.fragmentShader.replace('#include <shadowmap_pars_fragment>','#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>').replace('#include <opaque_fragment>',
      'outgoingLight=diffuseColor.rgb*mix(leafShade,vec3(1.),getShadowMask());\n#include <opaque_fragment>');
  };
  m.customProgramCacheKey=()=>'lsShadedCards';
  return m;
}
// Flower cards: the painted petals take the instance color; the centers (painted r=255,g=0) stay gold.
export function flowerMaterial(map){
  const m=leafEdge(new T.MeshBasicMaterial({map,alphaTest:.5,side:T.DoubleSide}));
  m.onBeforeCompile=sh=>{
    sh.uniforms.flowerEye={value:new T.Color(FLOWER_EYE)};
    sh.fragmentShader='uniform vec3 flowerEye;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      #ifdef USE_MAP
        { vec4 fe=texture2D(map,vMapUv); float eye=clamp((fe.r-fe.g)*1.6,0.,1.);
          diffuseColor.rgb=mix(diffuseColor.rgb,flowerEye*(.35+.9*fe.b),eye); }
      #endif`);
  };
  m.customProgramCacheKey=()=>'lsFlower';
  return m;
}

// Shared placement helper: local (u along, h up, v toward the front) -> world, through put().
function placer(ctx,x,z,yaw){
  const ground=ctx.heightAt?.(x,z)??0,c=Math.cos(yaw),s=Math.sin(yaw);
  const pos=(u,v)=>[x+c*u+s*v,z+c*v-s*u];
  const draw=(key,color,u,h,v,sx,sy,sz,finish,part,turn=0,roll=0,pitch=0)=>{
    const [px,pz]=pos(u,v);return put(ctx,key,color,px,ground+h,pz,sx,sy,sz,finish,yaw+turn,roll,pitch,part);
  };
  return {ground,pos,draw,c,s};
}
// SPEED: a zone holds dozens of these. Their still parts are baked ONCE into a few shapes (colors in the vertices), so a
// lantern post is 2 + 3 batches instead of 25. Copies in the builder, or with their own `colors`, keep separate parts.
const bakedSets=new Map(),HULL={edged:1,ink:1};
function bake(name,record){
  if(bakedSets.has(name))return bakedSets.get(name);
  const groups={},o=new T.Object3D(),c=new T.Color();
  const add=(group,key,color,u,h,v,sx,sy,sz,turn,roll,pitch)=>{
    const g=(shapes[key].index?shapes[key].toNonIndexed():shapes[key].clone());
    o.position.set(u,h,v);o.scale.set(sx,sy,sz);o.rotation.set(pitch,turn,roll,'YXZ');o.updateMatrix();g.applyMatrix4(o.matrix);
    const n=g.attributes.position.count,old=g.attributes.color,col=new Float32Array(n*3);c.set(color);
    for(let i=0;i<n;i++)col.set([c.r*(old?old.getX(i):1),c.g*(old?old.getY(i):1),c.b*(old?old.getZ(i):1)],i*3);
    g.setAttribute('color',new T.BufferAttribute(col,3));
    for(const k of Object.keys(g.attributes))if(!['position','normal','color','uv'].includes(k))g.deleteAttribute(k);
    (groups[group]??=[]).push(g);
  };
  record((key,color,u,h,v,sx,sy,sz,finish,part,turn=0,roll=0,pitch=0)=>{
    if(finish==='edged')add('ink',key,0xffffff,u,h,v,sx+.045,sy+.055,sz+.045,turn,roll,pitch);
    add(finish==='ink'?'ink':finish==='lsPlank'?'lsPlank':'lsWood',key,color,u,h,v,sx,sy,sz,turn,roll,pitch);
  });
  const set=[];
  for(const k in groups){const id='lsBaked'+name+k;shapes[id]=mergeGeometries(groups[k]);set.push([id,k]);}
  bakedSets.set(name,set);return set;
}
const pick=(random,list)=>list[Math.floor(random()*list.length)];
const seedOf=(x,z)=>Math.imul(Math.round(x*1024),73856093)^Math.imul(Math.round(z*1024),19349663);

// ---------- lantern post ----------
function lanternBody(draw){
  // Stone plinth: dark foot, body, lighter top and a gold band.
  draw('pillar',LP.baseDark,0,.06,0,.36,.12,.36,'edged','base');
  draw('pillar',LP.base,0,.25,0,.3,.3,.3,'edged','base');
  draw('pillar',LP.baseTop,0,.43,0,.25,.08,.25,'stone','base');
  draw('pillar',LP.gold,0,.5,0,.2,.06,.2,'stone','trim');
  // Fluted post with ink hull, scroll arm and curl.
  draw('lsPost',LP.post,0,0,0,1,1,1,'lsWood','post');
  draw('lsPostHull',0xffffff,0,0,0,1,1,1,'ink','post');
  draw('lsArm',LP.iron,0,0,0,1,1,1,'stone','arm');
  draw('lsArmHull',0xffffff,0,0,0,1,1,1,'ink','arm');
  draw('lsScroll',LP.iron,0,0,0,1,1,1,'stone','arm');
  draw('ball',LP.gold,0,3.2,0,.06,.07,.06,'stone','trim');
  draw('ring',LP.gold,.86,2.97,0,.05,.05,.12,'stone','trim',Math.PI/2);
}
function lanternHead(hang){
  const u=.86;
  for(let i=0;i<2;i++)hang('lsLink',LP.iron,u,2.915-i*.064,0,.032,.042,.032,'stone','chain',i%2?Math.PI/2:0);
  hang('ball',LP.gold,u,2.79,0,.05,.05,.05,'stone','trim');
  hang('point',LP.gold,u,2.71,0,.045,.065,.045,'stone','trim');
  hang('lsRoof',LP.cap,u,2.35,0,.72,.8,.72,'lsWood','cap');
  hang('lsRoofHull',0xffffff,u,2.35,0,.72,.8,.72,'ink','cap');
  hang('pillar',LP.gold,u,2.33,0,.25,.05,.25,'stone','trim');
  hang('pillar',LP.gold,u,1.6,0,.25,.05,.25,'stone','trim');
  hang('cone',LP.gold,u,1.5,0,.09,.15,.09,'stone','trim',0,Math.PI);
  hang('point',LP.tassel,u,1.37,0,.065,.11,.065,'light','trim');
}
export function addLanternPost(ctx,{x=0,z=0,yaw=0,seed,village=true,basket}){
  prepare();
  const random=mulberry32(seed??seedOf(x,z)),{ground,pos,draw,c,s}=placer(ctx,x,z,yaw);
  basket??=random()<.34;
  // Ground ties: colored contact shade and the warm pool of lamp light.
  draw('halo',LP.shade,0,.095,0,2.2,1.8,1,'lsShade','shade',0,0,-Math.PI/2);
  if(village)draw('halo',LP.pool,.6,.11,0,4.2,4.2,1,'halo','glow',0,0,-Math.PI/2);
  const whole=!ctx.scene.isScene;   // a recolored or builder copy: separate parts
  if(whole)lanternBody(draw);
  else for(const [id,finish] of bake('Post',lanternBody))draw(id,0xffffff,0,0,0,1,1,1,finish,'post');
  // The swinging head: chain, finial, cap, rims, paper lantern, tassel, halo.
  const head=[],hang=(...a)=>head.push(draw(...a)),u=.86;
  if(whole)lanternHead(hang);
  else for(const [id,finish] of bake('Head',lanternHead))hang(id,0xffffff,0,0,0,1,1,1,finish,'cap');
  hang('lsPaper',new T.Color(1,1,1).multiplyScalar(LP.glow),u,1.6,0,1,1,1,'lsPaper','lantern');
  hang('halo',LP.halo,u,1.96,.1,2.8,2.8,1,'halo','glow',-yaw,0,-.85);   // tilted toward the camera side, so eye level shows a soft disc, not a streak
  // Swing: main.js nudges each ctx.anim.lanterns entry's m.position.y every frame; here that nudge is the tick
  // that swings the head on its chain around the hook (no allocations per frame, fps independent).
  const [hx,hz]=pos(u,0),pivot=new T.Vector3(hx,ground+2.95,hz),axis=new T.Vector3(s,0,c);
  const bases=head.map(r=>{const m=new T.Matrix4();r.pool.get(r.id).getMatrixAt(r.i,m);return m;});
  const rot=new T.Matrix4(),tmp=new T.Matrix4(),out=new T.Matrix4(),ph=random()*tau;
  let y=0;
  ctx.anim.lanterns.push({ph,m:{position:{get y(){return y;},set y(n){
    y=n;const t=performance.now()/1000,a=.055*Math.sin(t*1.3+ph)+.02*Math.sin(t*2.9+ph*2);
    rot.makeTranslation(pivot.x,pivot.y,pivot.z).multiply(tmp.makeRotationAxis(axis,a)).multiply(tmp.makeTranslation(-pivot.x,-pivot.y,-pivot.z));
    head.forEach((r,i)=>{const mesh=r.pool.get(r.id);mesh.setMatrixAt(r.i,out.multiplyMatrices(rot,bases[i]));mesh.instanceMatrix.needsUpdate=true;});
  }}}});
  if(basket)hangingBasket(draw,random,ctx);
  if(village)fireflies(ctx,x,z);
  ctx.circles?.push({x,z,r:.31});
}
function basketBowl(draw){
  draw('lsArm',LP.iron,0,.52,0,.6,.6,.6,'stone','arm',Math.PI);
  draw('lsArmHull',0xffffff,0,.52,0,.6,.6,.6,'ink','arm',Math.PI);
  const u=-.53,top=2.3,bowl=1.86;
  // three hanger wires from the hook to the rim
  for(let i=0;i<3;i++){
    const a=i*tau/3+.5,du=.25*Math.cos(a),dv=.25*Math.sin(a),dy=top-(bowl+.12),len=Math.hypot(du,dv,dy);
    draw('block',LP.iron,u+du/2,bowl+.12+dy/2,dv/2,.014,len,.014,'stone','basket',Math.atan2(-du,-dv),0,Math.acos(dy/len));
  }
  draw('dome',LP.basket,u,bowl,0,.33,.24,.33,'edged','basket');
  draw('ring',LP.basketBand,u,bowl+.1,0,.32,.32,.35,'stone','trim',0,0,-Math.PI/2);
}
// A small bracket on the back of the post with a bowl of leaves and flowers spilling over.
function hangingBasket(draw,random,ctx){
  if(!ctx.scene.isScene)basketBowl(draw);
  else for(const [id,finish] of bake('Basket',basketBowl))draw(id,0xffffff,0,0,0,1,1,1,finish,'post');
  const u=-.53,bowl=1.86;
  for(let i=0;i<20;i++){   // leaves: a full top and some trailing down over the rim
    const a=random()*tau,trail=i<8,r=trail?.3:.04+random()*.2,k=trail?.3+random()*.12:.3+random()*.14;
    const step=trail?2+Math.floor(random()*2):2+Math.floor(random()*3);
    draw('lsCard',BED_LEAVES[step],u+r*Math.cos(a),bowl+(trail?-.12-random()*.1:.22+random()*.08),r*Math.sin(a),k,k*1.15,1,'lsLeaves','leaves',
      a+Math.PI/2,trail?Math.PI:0,trail?.25:-(.2+random()*.4));
  }
  for(let i=0;i<12;i++){
    const a=random()*tau,trail=i<3,r=trail?.32:random()*.26,bloom=BLOOMS[pick(random,LP.basketBlooms)],k=.26+random()*.1;
    draw('lsCard',bloom[1+(random()<.6)],u+r*Math.cos(a),bowl+(trail?-.2:.32+random()*.1),r*Math.sin(a),k,k,1,'lsFlowers','flowers',
      (random()-.5)*1.2,random()*tau,trail?-.3:-(1+random()*.4));
  }
}

// ---------- flower planter ----------
function trough(draw,L){
  const D=.64,H=.42,hl=L/2,hd=D/2;
  // Trough: grain boards with ink edges, lighter top rail, dark corner posts with gold caps.
  const board=(u,v,w,d)=>{
    draw('block',0xffffff,u,H/2,v,w+.04,H+.03,d+.04,'ink','planter');
    draw('block',0xffffff,u,H/2,v,w,H,d,'lsPlank','planter');
  };
  board(0,hd-.04,L,.08);board(0,-hd+.04,L,.08);board(-hl+.04,0,.08,D-.16);board(hl-.04,0,.08,D-.16);
  for(const v of [hd-.04,-hd+.04])draw('block',FP.rail,0,H+.02,v,L+.04,.05,.13,'stone','planter');
  for(const u of [-hl,hl]){draw('block',FP.rail,u+(u<0?.04:-.04),H+.02,0,.13,.05,D,'stone','planter');}
  for(const u of [-hl,hl])for(const v of [-hd,hd]){
    draw('block',FP.post,u,H/2+.03,v,.12,H+.1,.12,'edged','planter');
    draw('cone',FP.cap,u,H+.13,v,.09,.1,.09,'stone','trim');
  }
  // Soil: dark at the rim, a lighter mound in the middle.
  draw('block',FP.soilRim,0,H-.03,0,L-.14,.04,D-.14,'stone','soil');
  draw('dome',FP.soil,0,H-.03,0,hl-.12,.06,hd-.1,'stone','soil');
}
// size, lift: a small copy up on a stall or a sill (box:false = no collider, shade:false = no shadow on the ground).
export function addFlowerPlanter(ctx,{x=0,z=0,yaw=0,seed,length=2.9,petals=true,density=1,size=1,lift=0,box=true,shade=true}){
  prepare();
  const random=mulberry32(seed??seedOf(x,z)),{draw:put1,c,s}=placer(ctx,x,z,yaw);
  const draw=(key,color,u,h,v,sx,sy,sz,...rest)=>put1(key,color,u*size,lift+h*size,v*size,sx*size,sy*size,sz*size,...rest);
  const L=length,D=.64,H=.42,hl=L/2,hd=D/2;
  if(shade)draw('halo',FP.shade,0,.06,.05,L+1,D+1.2,1,'lsShade','shade',0,0,-Math.PI/2);
  if(!ctx.scene.isScene)trough(draw,L);
  else for(const [id,finish] of bake('Trough',d=>trough(d,2.9)))draw(id,0xffffff,0,0,0,L/2.9,1,1,finish,'planter');
  // Leaf cards: back rows taller, front rows shorter, value by height and depth.
  const leafN=Math.round(44*density*L/2.9);
  for(let i=0;i<leafN;i++){
    const u=(random()-.5)*(L-.25),v=(random()-.5)*(D-.2),back=.5-v/D,k=.36+random()*.22+back*.12;
    const h=H-.02+k*.5,val=.45*(h-H)/.5+.35*(1-back)+(random()-.5)*.35;
    draw('lsCard',BED_LEAVES[Math.max(1,Math.min(4,Math.round(.6+val*4)))],u,h,v,k,k*1.15,1,'lsLeaves','leaves',
      (random()-.5)*1.4,(random()-.5)*.4,-(.15+random()*.45));
  }
  // Flowers in color clumps along the bed, tops lighter than the ones tucked lower.
  const clumps=Math.max(2,Math.round(L/.6)),flowerN=Math.round(42*density*L/2.9);
  for(let i=0;i<flowerN;i++){
    const seg=Math.floor(random()*clumps),bloom=BLOOMS[FP.blooms[seg%FP.blooms.length]];
    const u=-hl+.18+(seg+random())*(L-.36)/clumps,v=(random()-.5)*(D-.18),high=random();
    const h=H+.24+high*.3-(v/D)*.06,k=.3+random()*.16;
    const step=high>.62?2:high>.2?1:0;
    draw('lsCard',bloom[Math.max(0,Math.min(2,step+(random()<.15?-1:0)))],u,h,v,k,k,1,'lsFlowers','flowers',
      (random()-.5)*.9,random()*tau,-(.95+random()*.45));
  }
  // Spill: a few leaves and flowers hanging over the front rail.
  for(let i=0;i<6;i++){
    const u=(random()-.5)*(L-.4),k=.2+random()*.08;
    draw('lsCard',BED_LEAVES[2+Math.floor(random()*2)],u,H-.04,hd+.06,k,k*1.15,1,'lsLeaves','leaves',(random()-.5)*.6,Math.PI,.35);
    if(i%2===0){const b=BLOOMS[pick(random,FP.blooms)];draw('lsCard',b[1],u+.08,H-.02,hd+.1,.2,.2,1,'lsFlowers','flowers',0,random()*tau,-.5);}
  }
  // Fallen petals on the path in front and at the ends.
  if(petals)for(let i=0;i<10;i++){
    const side=random()<.75,u=side?(random()-.5)*(L+.6):(random()<.5?-1:1)*(hl+.2+random()*.4);
    const v=side?hd+.15+random()**1.5*.8:(random()-.5)*D,b=BLOOMS[pick(random,FP.blooms)],k=.16+random()*.1;
    draw('lsCard',b[1+(random()<.5)],u,.03+i*.0006,v,k,k,1,'lsFlowers','flowers',0,random()*tau,-Math.PI/2);
  }
  // Collider: the same footprint as the old flower bed's box, along the piece's yaw.
  const dx=(Math.abs(c)*L+Math.abs(s)*D)/2,dz=(Math.abs(s)*L+Math.abs(c)*D)/2;
  if(box)ctx.boxes?.push({x0:x-dx,x1:x+dx,z0:z-dz,z1:z+dz});
}

// ---------- meadow grass ----------
// Same options and the same spots as grassAndFlowers (clumps outside the play area, `inside` inside it,
// avoidTiles, the hero's start kept clear). keepRng: draw the shared zone random numbers exactly as the old
// piece did, so it can replace grassAndFlowers without moving any later piece. Looks use their own random.
// look: 'scatter' (default, single tufts) or 'clumps' (addMeadowClumps: full clumps with clear ground between them).
export function addMeadowGrass(ctx,{clumps=240,inside=140,extent=ctx.size,avoidTiles,keepRng=true,density=1,seed=811,look='scatter',keepClear=false,avoid=[],fill=0,clumpStyle,open}){
  prepare();
  const {heightAt=()=>0,shoreZ=()=>999}=ctx,H=extent,spots=[];
  for(let k=0;k<clumps;k++){const cx=R(-60,60),cz=R(-60,24);if(Math.max(Math.abs(cx),Math.abs(cz))<H+1.5||cz>shoreZ(cx)-6)continue;for(let i=0;i<9;i++)spots.push([cx+R(-1.4,1.4),cz+R(-1.4,1.4)]);}
  for(let i=0;i<inside;i++)spots.push([R(-H+1,H-1),R(-H+1,H-1)]);
  const fn=Math.floor(spots.length*.45);
  if(keepRng)for(let i=0,n=spots.length*7+fn*6;i<n;i++)rng();
  const ps=ctx.playerStart,clear=(x,z)=>!(ps&&Math.hypot(x-ps[0],z-ps[1])<3.2)&&
    !avoidTiles?.some(([cx,cz,hw,hd])=>Math.abs(x-cx)<=hw+.2&&Math.abs(z-cz)<=hd+.2);
  if(look==='clumps'){
    // How much room a clump has here, so it can shrink at a path edge or a stall instead of growing through it.
    // keepClear: also stay off everything solid in the zone (waits for the whole zone when buildZone runs it);
    // avoid: extra [x, z, half width, half depth] patches to leave bare (animal pens, ponds).
    // open: { half, near: [[x, z, r]] } keeps the middle bare except near the listed spots (a paved fighting floor).
    const room=(x,z)=>{
      if(!clear(x,z))return 0;
      if(open&&Math.max(Math.abs(x),Math.abs(z))<open.half&&!open.near.some(([a,b,r])=>Math.hypot(x-a,z-b)<r))return 0;   // TRIM
      const box=(x0,x1,z0,z1)=>Math.hypot(Math.max(x0-x,0,x-x1),Math.max(z0-z,0,z-z1));
      let d=9;
      for(const [cx,cz,hw,hd] of [...(avoidTiles||[]),...avoid])d=Math.min(d,box(cx-hw,cx+hw,cz-hd,cz+hd));
      if(keepClear){
        for(const c of ctx.circles||[])d=Math.min(d,Math.hypot(x-c.x,z-c.z)-c.r);
        for(const b of ctx.boxes||[])d=Math.min(d,box(b.x0,b.x1,b.z0,b.z1));
      }
      return Math.max(0,d);
    };
    // fill: extra spots in loose drifts, from the piece's own random (the shared zone numbers stay as they were)
    const more=mulberry32(seed+5);
    for(let k=0;k<fill;k++){
      const x=(more()*2-1)*extent,z=(more()*2-1)*extent;
      if(more()<.35+.65*(.5+.5*Math.sin(x*.31+z*.17)*Math.sin(z*.27-x*.12)))spots.push([x,z]);
    }
    const run=()=>addMeadowClumps(ctx,spots,room,{density,seed,clumpStyle});
    if(keepClear&&ctx.later&&ctx.scene.isScene)ctx.later.push({piece:{type:'meadowGrass'},run});else run();
    return;
  }
  const random=mulberry32(seed);
  // Blade ramp from the zone look's verge (dark root -> sunlit tip), so each zone's grass matches its verges.
  const verge=ctx.look?.verge||MEADOW.fallback,main=new T.Color(verge.main),acc=new T.Color(verge.accent);
  const ramp=[main.clone().lerp(new T.Color(MEADOW.root),.45),main.clone(),main.clone().lerp(acc,.5),acc.clone(),acc.clone().lerp(new T.Color(MEADOW.tip),.4)];
  const o=new T.Object3D();
  const grass=new T.InstancedMesh(shapes.lsCard,paints.lsGrass,Math.ceil(spots.length*2*density)+2);
  grass.count=0;
  const patch=(x,z)=>.5+.5*Math.sin(x*.35+z*.21)*Math.sin(z*.3-x*.17);
  spots.forEach(([x,z],n)=>{
    const keep=clear(x,z);
    const h=(.3+random()*.34)*(.8+.4*patch(x,z)),w=h*(1+random()*.25),yaw=random()*Math.PI,lean=(random()-.5)*.25;
    const val=.55*(h-.24)/.5+.35*patch(x,z)+(random()-.5)*.3;
    if(!keep||random()>density)return;
    const col=ramp[Math.max(0,Math.min(4,Math.round(.45+val*4)))],y=heightAt(x,z)+h/2-.03;
    for(const turn of [0,Math.PI/2]){
      o.position.set(x,y,z);o.rotation.set(0,yaw+turn,lean,'YXZ');o.scale.set(w,h,1);o.updateMatrix();
      grass.setMatrixAt(grass.count,o.matrix);grass.setColorAt(grass.count++,col);
    }
  });
  grass.userData.part='leaves';grass.instanceMatrix.needsUpdate=true;grass.frustumCulled=false;ctx.scene.add(grass);
  const flowers=new T.InstancedMesh(shapes.lsCard,paints.lsFlowers,Math.max(1,fn)),col=new T.Color();
  flowers.count=0;
  for(let i=0;i<fn;i++){
    const [sx,sz]=spots[Math.floor(random()*spots.length)],x=sx+(random()-.5)*.8,z=sz+(random()-.5)*.8;
    const high=random(),k=.3+random()*.16,bloom=BLOOMS[pick(random,MEADOW.blooms)],turn=(random()-.5)*1.2,roll=random()*tau;
    if(!clear(x,z))continue;
    o.position.set(x,heightAt(x,z)+.22+high*.24,z);o.rotation.set(-(1.05+random()*.35),turn,roll,'YXZ');o.scale.set(k,k,1);o.updateMatrix();
    flowers.setMatrixAt(flowers.count,o.matrix);flowers.setColorAt(flowers.count++,col.set(bloom[high>.45?2:1]));
  }
  flowers.userData.part='flowers';flowers.frustumCulled=false;ctx.scene.add(flowers);
}

// The clumped meadow. Every few scatter spots become one clump: short dark blades round the edge, tall lit blades in the
// middle, all tipped back toward the game camera so it sees their faces; a soft dark pool under each clump; flowers of
// ONE color family on some clumps, plus a few loose petals. Numbers and colors: MEADOW_CLUMPS in js/data/townLooks.js.
function addMeadowClumps(ctx,spots,room,{density,seed,clumpStyle}){
  const style=clumpStyle?{...MC,...clumpStyle}:MC;
  const {heightAt=()=>0}=ctx,random=mulberry32(seed+17),o=new T.Object3D(),col=new T.Color();
  const verge=style.verge||ctx.look?.verge||MEADOW.fallback,main=new T.Color(verge.main),acc=new T.Color(verge.accent);
  const root=new T.Color(style.root),tip=new T.Color(style.tip);
  const ramp=[main.clone().lerp(root,.4),main.clone().lerp(acc,.12),main.clone().lerp(acc,.5),acc.clone().lerp(tip,.12),acc.clone().lerp(tip,.6)];
  const loose=[],hearts=[];
  for(const [x,z] of spots){   // hearts keep their distance, so bare ground shows between clumps
    const free=room(x,z);
    if(free<.22||random()>density)continue;
    const r=Math.min(style.radius[0]+random()**1.4*(style.radius[1]-style.radius[0]),free*1.05);
    if(r<style.radius[0]*.75){if(random()<style.loose)loose.push([x,z]);continue;}
    if(hearts.every(h=>Math.hypot(h.x-x,h.z-z)>(h.r+r)*style.gap))hearts.push({x,z,r});
    else if(random()<style.loose&&hearts.every(h=>Math.hypot(h.x-x,h.z-z)>h.r*1.05))loose.push([x,z]);   // small tufts in the gaps
  }
  const cards=hearts.reduce((n,h)=>n+Math.round(style.cards*h.r/style.radius[1])+4,0)+loose.length*2;
  const make=(paint,n,name)=>{const m=new T.InstancedMesh(shapes.lsCard,paint,Math.max(1,n));m.count=0;m.userData.part=name;m.frustumCulled=false;ctx.scene.add(m);return m;};
  const add=(m,c)=>{o.updateMatrix();m.setMatrixAt(m.count,o.matrix);m.setColorAt(m.count++,c);};
  const shade=make(paints.lsShade,hearts.length,'shade'),grass=make(paints.lsFan,cards,'leaves'),flowers=make(paints.lsFlowers,hearts.length*14,'flowers');
  grass.receiveShadow=true;
  for(const {x,z,r} of hearts){
    o.position.set(x,heightAt(x,z)+.1,z+.06);o.rotation.set(-Math.PI/2,0,0);o.scale.set(r*3.5,r*2.9,1);add(shade,col.set(style.shade));
    const n=Math.round(style.cards*r/style.radius[1])+4,big=r/style.radius[1];
    for(let i=0;i<n;i++){
      const a=i*2.4+random()*.5,q=Math.sqrt((i+.4)/n),u=x+Math.cos(a)*q*r,v=z+Math.sin(a)*q*r*.8;
      const mid=1-q,h=(style.height[0]+(style.height[1]-style.height[0])*(.35+.65*mid)*(.6+.4*big))*(.88+random()*.24),w=h*(1.05+random()*.25);
      // tipped back (its face looks up at the camera), fanned outward from the heart
      const pitch=-(style.tilt+(random()-.5)*.25)+Math.max(0,Math.sin(a))*q*.2,lean=-Math.cos(a)*q*.42;
      o.position.set(u,heightAt(u,v)+h*.5*Math.cos(pitch)-.05,v+h*.5*Math.sin(pitch));
      o.rotation.set(pitch,(random()-.5)*.9,lean,'YXZ');o.scale.set(w,h,1);
      const val=.2+mid*.85-Math.sin(a)*q*.14+(random()-.5)*.38;
      add(grass,ramp[Math.max(0,Math.min(4,Math.round(val*4)))]);
    }
    if(random()>style.flowering)continue;
    const bloom=BLOOMS[pick(random,style.blooms)],f=3+Math.round(random()*2+big*4),a0=random()*tau;
    for(let i=0;i<f;i++){   // a drift of one color over one side of the clump, lighter toward the top
      const a=a0+(random()-.5)*2.2,q=.2+random()*.7,u=x+Math.cos(a)*q*r,v=z+Math.sin(a)*q*r*.8+.12,k=style.bloomSize*(.8+random()*.5);
      o.position.set(u,heightAt(u,v)+.3+(1-q)*.34+random()*.08,v);o.rotation.set(-(.9+random()*.3),(random()-.5)*.8,random()*tau,'YXZ');o.scale.set(k,k,1);
      add(flowers,col.set(bloom[random()<.55?1:2]));
    }
    for(let i=0;i<2;i++){
      const a=random()*tau,u=x+Math.cos(a)*r*1.35,v=z+Math.sin(a)*r*1.2,k=.15+random()*.07;
      o.position.set(u,heightAt(u,v)+.045,v);o.rotation.set(-Math.PI/2,0,random()*tau,'YXZ');o.scale.set(k,k,1);add(flowers,col.set(bloom[1]));
    }
  }
  for(const [x,z] of loose)for(let i=0;i<2;i++){
    const u=x+(i-.5)*.24,v=z+(random()-.5)*.2,h=style.height[0]*(.6+random()*.35),pitch=-style.tilt;
    o.position.set(u,heightAt(u,v)+h*.5*Math.cos(pitch)-.04,v+h*.5*Math.sin(pitch));
    o.rotation.set(pitch,(random()-.5)*.8,(.5-i)*.4,'YXZ');o.scale.set(h*1.2,h,1);add(grass,ramp[1+Math.floor(random()*3)]);
  }
  shade.renderOrder=-1;
}

export const TOWN_LOOK_KIT={
  lanternPost(ctx,o){addLanternPost(ctx,o);},
  flowerPlanter(ctx,o){addFlowerPlanter(ctx,o);},
  meadowGrass(ctx,o){addMeadowGrass(ctx,o);},
};

// The Keep's vines share the meadow card art and materials.
export { prepare as prepareGardenCards };
