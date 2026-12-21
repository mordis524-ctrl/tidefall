// LOOKSTD: Grove tree. The town's green tree rebuilt to the Tidefall look standard (docs/LOOK_STANDARD.md),
// using what makes ChatGPT's blossom tree (js/blossomCorner.js) work:
//  - a big, readable silhouette: thick fluted trunk with flared roots, crown of 7 bulging clumps, wider than tall
//  - dense, full painted clusters (round leaf rosettes, soft value gradient, NO dark outlines on the leaves)
//  - a strong 5-step color ramp chosen by height, outer shell and sun side (dark cool underside -> warm sunlit top)
//  - one warm accent family (apples with a glowing glint) and ground ties (fallen leaves, fruit, colored contact shade)
// Colors: js/data/treeLooks.js (GROVE_TREE). Batched through put() like the green tree, so 60 copies stay cheap.
// Zone piece: { type:'groveTree', x, z, seed?, ramp? (index into GROVE_TREE.leaves), fruit?:true, fallen?:true,
// density?:1 (leaf cards per clump; ~.6 is plenty for far background rows) }.
// Not used by any live zone yet (prototype, see look-test.html).
import * as T from 'three';
import {makeTex, mulberry32, toonOf, sunDir} from '../core.js';
import {put, shapes, paints} from './pieces.js';
import {GROVE_TREE as LOOK} from '../data/treeLooks.js';

const tau=Math.PI*2;
// Crown clumps in tree space: x, y, z, radius. The top clump is last.
const CLUMPS=[[-1.2,3.3,.35,1.05],[-.75,3.62,-.9,1],[.5,3.82,-.98,1.05],[1.25,3.38,-.15,1],
  [.82,3.42,.95,.95],[-.3,3.36,1.08,.95],[-.05,4.3,-.05,1.15]];

// ---------- trunk: one crooked fluted trunk, flared roots and a bough into each clump ----------
function barkGeometry(){
  const positions=[],colors=[],indices=[],c=new T.Color(),ridge=new T.Color(LOOK.bark.ridge),
    groove=new T.Color(LOOK.bark.groove),root=new T.Color(LOOK.bark.root),tip=new T.Color(LOOK.bark.tip);
  function limb(points,start,end,steps=10,dark=0){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const frames=path.computeFrenetFrames(steps,false),sides=12,base=positions.length/3;
    for(let i=0;i<=steps;i++){
      const t=i/steps,center=path.getPointAt(t);
      for(let j=0;j<sides;j++){
        const a=j*tau/sides,flute=1+.16*Math.cos(a*3+t*5);   // three twisting flutes like the blossom trunk
        const radius=T.MathUtils.lerp(start,end,t)*flute;
        const p=center.clone().addScaledVector(frames.normals[i],radius*Math.cos(a)).addScaledVector(frames.binormals[i],radius*Math.sin(a));
        positions.push(p.x,p.y,p.z);
        // Ridges light, grooves dark, the base darker where it meets the ground (painted ambient occlusion).
        const lit=.5+.5*Math.cos(a*3+t*5);
        c.copy(groove).lerp(ridge,lit*.85).lerp(root,Math.max(0,.55-p.y)*.9*(1-dark)+dark*.35);
        colors.push(c.r,c.g,c.b);
      }
    }
    for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){
      const a=base+i*sides+j,b=base+i*sides+(j+1)%sides,d=a+sides,e=b+sides;
      indices.push(a,b,d,b,e,d);
    }
    for(const [k,s] of [[1,steps],[0,0]]){   // seal both ends so the outline hull never shows through
      const cap=positions.length/3,p=path.getPointAt(k);positions.push(p.x,p.y,p.z);colors.push(tip.r,tip.g,tip.b);
      for(let j=0;j<sides;j++)k?indices.push(base+s*sides+j,base+s*sides+(j+1)%sides,cap):indices.push(base+(j+1)%sides,base+j,cap);
    }
  }
  limb([[0,-.15,0],[.14,.75,.05],[-.1,1.6,-.03],[-.22,2.35,-.05],[-.08,3.3,0]],.46,.12,16);
  for(let i=0;i<6;i++){
    const a=i*tau/6+.3,r=1.05+.18*Math.sin(i*2.3);
    limb([[0,.62,0],[.3*Math.cos(a),.3,.3*Math.sin(a)],[r*.62*Math.cos(a+.12),.07,r*.62*Math.sin(a+.12)],
      [r*Math.cos(a+.22),-.05,r*Math.sin(a+.22)]],.2,.02,7,.4);
  }
  for(const [x,y,z] of CLUMPS.slice(0,6))
    limb([[-.12,1.75,-.03],[x*.32,2.3,z*.32],[x*.68,y-.55,z*.68],[x*.86,y-.2,z*.86]],.18,.05,9);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}

// ---------- leaf rosette: greyscale value art, darker back ring to lighter top leaves, light from above ----------
function paintRosette(g,s){
  g.scale(s/256,s/256);
  const r=mulberry32(77);
  const leaf=(x,y,a,l,lo,hi)=>{
    const w=l*.42;g.save();g.translate(x,y);g.rotate(a);
    const gr=g.createLinearGradient(0,0,0,-l);
    gr.addColorStop(0,`rgb(${lo},${lo},${lo})`);gr.addColorStop(1,`rgb(${hi},${hi},${hi})`);
    g.fillStyle=gr;g.beginPath();g.moveTo(0,0);
    g.bezierCurveTo(-w,-l*.3,-w*.75,-l*.82,0,-l);g.bezierCurveTo(w*.75,-l*.82,w,-l*.3,0,0);g.fill();
    // cel highlight on one half of the leaf and a pale midrib: soft light detail, never a dark outline
    g.fillStyle='rgba(255,255,255,.13)';g.beginPath();g.moveTo(0,-l*.06);
    g.bezierCurveTo(w*.78,-l*.3,w*.6,-l*.8,0,-l*.97);g.closePath();g.fill();
    g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-l*.1);g.lineTo(0,-l*.8);g.stroke();
    g.restore();
  };
  // Three sprays per card, placed like the blossom's flowers, so one card reads as a clump, not a star,
  // with leaves big enough to still read from the game camera.
  for(const [cx,cy,R] of [[84,90,74],[176,104,68],[124,174,72]]){
    const fill=g.createRadialGradient(cx,cy-R*.15,2,cx,cy,R*.6);
    fill.addColorStop(0,'rgb(150,150,150)');fill.addColorStop(1,'rgb(96,96,96)');
    g.fillStyle=fill;g.beginPath();g.arc(cx,cy,R*.48,0,tau);g.fill();
    const spin=r()*tau;
    for(const [n,len,rad,lo,hi] of [[8,.66,.2,96,178],[6,.54,.11,132,220],[4,.42,.03,168,244]])
      for(let i=0;i<n;i++){
        const a=spin+(i+r()*.6)/n*tau,up=.5+.5*Math.cos(a),l=R*len*(.8+r()*.4);
        leaf(cx+Math.sin(a)*R*rad,cy-Math.cos(a)*R*rad,a,l,lo,Math.round(hi*(.8+.2*up)));
      }
  }
}

let ready=false;
function prepare(){
  if(ready)return;ready=true;
  const trunk=barkGeometry(),hull=trunk.clone(),hp=hull.attributes.position,hn=hull.attributes.normal,v=new T.Vector3(),n=new T.Vector3();
  for(let i=0;i<hp.count;i++){v.fromBufferAttribute(hp,i).addScaledVector(n.fromBufferAttribute(hn,i),.022);hp.setXYZ(i,v.x,v.y,v.z);}
  Object.assign(shapes,{groveTrunk:trunk,groveTrunkHull:hull,groveSpray:new T.PlaneGeometry()});
  const leaves=new T.MeshBasicMaterial({map:makeTex(256,paintRosette),alphaTest:.5,side:T.DoubleSide});
  leaves.userData.castShadow=true;
  const bark=toonOf(new T.MeshStandardMaterial({vertexColors:true,roughness:.92}));
  bark.userData.castShadow=true;
  Object.assign(paints,{groveLeaves:leaves,groveBark:bark,
    groveShade:new T.MeshBasicMaterial({map:paints.halo.map,transparent:true,depthWrite:false,opacity:.5})});
}

export function addGroveTree(ctx,{x,z,y=ctx.heightAt?.(x,z)??0,yaw=0,seed,ramp,fruit=true,fallen=true,density=1}){
  prepare();
  // Own random stream (like the green tree): never draws from the shared zone RNG.
  const random=mulberry32(seed??(Math.imul(Math.round(x*1024),73856093)^Math.imul(Math.round(z*1024),19349663)));
  const pal=LOOK.leaves[ramp??Math.floor(random()*LOOK.leaves.length)];
  const turn=yaw+random()*tau,c=Math.cos(turn),s=Math.sin(turn);
  const width=.93+random()*.14,height=.93+random()*.14;
  const world=(u,h,w)=>[x+width*(u*c+w*s),y+h*height,z+width*(w*c-u*s)];
  const draw=(key,color,u,h,w,sx,sy,sz,finish,angle=0,roll=0,pitch=0,part='leaves')=>{
    const [px,py,pz]=world(u,h,w);put(ctx,key,color,px,py,pz,sx*width,sy*height,sz*width,finish,turn+angle,roll,pitch,part);
  };
  // Soft colored contact shade first (drawn under everything), then the trunk and its ink hull.
  draw('halo',LOOK.shade,.05,.07,.05,5.4,5,1,'groveShade',0,0,-Math.PI/2,'shade');
  draw('groveTrunk',0xffffff,0,0,0,1,1,1,'groveBark',0,0,0,'trunk');
  draw('groveTrunkHull',0xffffff,0,0,0,1,1,1,'ink',0,0,0,'trunk');
  // Sun direction in tree space, so the lit side of the crown matches the world's sun after the random turn.
  const sunU=sunDir.x*c-sunDir.z*s,sunW=sunDir.x*s+sunDir.z*c,sunY=sunDir.y;
  const lo=Math.min(...CLUMPS.map(k=>k[1]-k[3]*.72)),hi=Math.max(...CLUMPS.map(k=>k[1]+k[3]*.72));
  const shell=[];
  for(const [cx,cy,cz,R] of CLUMPS){
    const n=Math.round(120*R*R*density);
    for(let i=0;i<n;i++){
      // Mostly on the outer shell, biased upward: the crown reads as full, bulging masses with feathered edges.
      let ny=random()*2-1;if(ny<0)ny*=.75;
      const a=random()*tau,ring=Math.sqrt(1-ny*ny),nx=ring*Math.cos(a),nz=ring*Math.sin(a);
      const depth=.5+.5*Math.cbrt(random()),r=R*depth;
      const pu=cx+nx*r,ph=cy+ny*r*.72,pw=cz+nz*r;
      // Value = height in the whole crown + up-facing + outer shell + sun side, plus a little jitter.
      const v=.3*(ph-lo)/(hi-lo)+.34*(ny*.5+.5)+.24*(depth-.5)*2+.2*(nx*sunU+ny*sunY+nz*sunW)+(random()-.5)*.2;
      const step=Math.max(0,Math.min(4,Math.floor(v*5.4-.25)));
      const k=R*(.62+random()*.5);
      draw('groveSpray',pal[step],pu,ph,pw,k,k,1,'groveLeaves',Math.atan2(nx,nz)+(random()-.5)*.6,random()*tau,
        -(.3+.95*Math.max(0,ny))+(random()-.5)*.4);
      if(ny<.75&&ny>-.45&&depth>.85)shell.push([pu,ph,pw,nx,ny,nz]);
    }
  }
  // Apples: one warm accent family on the lower outer shell, each with a tiny glowing glint.
  if(fruit)for(let i=0;i<14&&shell.length;i++){
    const [pu,ph,pw,nx,ny,nz]=shell[Math.floor(random()*shell.length)],col=LOOK.fruit[Math.floor(random()*LOOK.fruit.length)];
    const fu=pu+nx*.12,fh=ph+ny*.1-.04,fw=pw+nz*.12;
    draw('ball',col,fu,fh,fw,.105,.1,.105,'stone',0,0,0,'fruit');
    draw('ball',LOOK.fruitShine,fu+sunU*.05+nx*.04,fh+.045,fw+sunW*.05+nz*.04,.026,.026,.026,'light',0,0,0,'fruit');
  }
  // Ground ties: fallen leaf rosettes and a couple of apples in the shade, like the blossom's petal skirt.
  if(fallen){
    for(let i=0;i<26;i++){
      const a=random()*tau,r=.9+random()**1.6*2.1,k=.3+random()*.3;
      draw('groveSpray',pal[3+Math.floor(random()*2)],r*Math.cos(a),.035+i*.0004,r*Math.sin(a),k,k,1,'groveLeaves',0,random()*tau,-Math.PI/2);
    }
    if(fruit)for(let i=0;i<3;i++){
      const a=random()*tau,r=.9+random()*1.2;
      draw('ball',LOOK.fruit[i%LOOK.fruit.length],r*Math.cos(a),.08,r*Math.sin(a),.1,.085,.1,'stone',0,0,0,'fruit');
    }
  }
  ctx.circles?.push({x,z,r:.55*width});
}

export const GROVE_KIT={ groveTree(ctx,o){ addGroveTree(ctx,o); } };
