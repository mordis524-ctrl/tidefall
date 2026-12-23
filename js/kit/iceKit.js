import { winterPieces } from '../zones/scenery.js';
import * as T from 'three';
import {toonOf,outline,mulberry32,glowTex,hemi,sun,skyMat,skyScene,pmrem} from '../core.js';

const snow='#dfeafb',rock='#5574b2',blue='#289df1',violet='#ad89ff',mint='#79faff';
import {lamps,cask,moving} from './accents.js';
import {part,shapes} from './pieces.js';
import {iceGroundReady} from './icePaint.js';
function collider(ctx,x,z,w,d){
  ctx.boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
}
function halo(ctx,x,y,z,size,color){
  part(ctx,'glow','halo',color,x,y,z,size,size,1,'halo',0,0,-Math.PI/2);
}
function lamp(ctx,x,y,z,colors){
  part(ctx,'post','block','#522d59',x,y+.8,z,.15,1.6,.15);
  part(ctx,'glow','block','#ffae32',x,y+1.74,z,.5,.68,.5,'light',.78);
  for(const h of [1.36,2.14]) part(ctx,'cap','cone','#723856',x,y+h,z,.55,.33,.55);
  part(ctx,'snow','cone',snow,x,y+2.25,z,.41,.26,.41);
  halo(ctx,x,y+1.8,z,2.2,"#d96f22");
  const light=new T.PointLight(colors?.glow||colors?.all||'#ff8936',32,7);
  light.position.set(x,y+1.75,z);
  ctx.scene.add(light);
  ctx.circles.push({x,z,r:.28});
}

// Ice zones get their own light: a cold moonlit cavern, so the snow stays below the bloom threshold
// and only crystals, cracks and runes glow. (Each zone is its own page load, so nothing needs undoing.)
export function coldAtmosphere(ctx){
  // Dec 20 look pass: a little less fill and sun (the floor read washed out), deeper fog
  hemi.color.set('#8296e6');hemi.groundColor.set('#221d55');hemi.intensity=.6;
  sun.color.set('#d2dbff');sun.intensity=1.15;
  if(ctx.scene.fog){ctx.scene.fog.color.set('#202a6a');ctx.scene.fog.density=.0135;}
  const u=skyMat.uniforms;
  u.top.value.set('#0b1034');u.mid.value.set('#2a3784');u.horizon.value.set('#6d8ee0');u.bottom.value.set('#121438');u.sunCol.value.set('#a9c9ff');
  ctx.scene.environment=pmrem.fromScene(skyScene).texture;
}

export const ICE_KIT={
  // Read pre-split Creator saves. New maps only store individual props.
  winterTrail(ctx){ for(const p of winterPieces) ICE_KIT[p.type](ctx,p); },
  frozenLantern(ctx,{x,z,phase=0}){ lamps(ctx,[[x,z]],'ice',phase); },
  frozenBarrel(ctx,{x,z}){ cask(ctx,x,z,true); },
  iceCascade(ctx,{x,z,colors}){
    const y=ctx.heightAt(x,z),rand=mulberry32(417);
    collider(ctx,x,z,7,2.1);
    part(ctx,'water','disc','#84edff',x,y+.043,z+1.53,3.53,.07,1.62,'light');
    part(ctx,'water','disc','#278ace',x,y+.084,z+1.53,3.37,.043,1.45,'lake');
    for(let i=-8;i<=8;i++){
      const u=x+i*.41,h=4.36+.44*Math.cos(i*.67)+rand()*.34,v=z+rand()*.19;
      part(ctx,'stone','block','#34489f',u,y+h/2,v,.46,h,1.83);
      part(ctx,'water','block',i%3?'#319fff':'#53ddff',u,y+h/2,v+.97,.43,h,.22,'light');
      part(ctx,'water','block','#d8ffff',u-.15,y+h/2,v+1.1,.052,h,.055,'light');
      part(ctx,'snow','ball',snow,u,y+h,v+.29,.48,.31,.94);
      part(ctx,'crystals','cone',mint,u,y+h-.54,v+1.12,.13,1.36,.14,'shine',0,Math.PI);
      part(ctx,'water','ball','#b3ffff',u,y+.23,v+1.26,.54,.26+rand()*.38,.48,'light');
    }
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const u=x+s*(2.65+.17*i),h=1.7+rand()*3.4;
      part(ctx,'crystals','shard',[violet,mint,blue][i%3],u,y-.12,z+1.18,.38,h,.49,'shine',0,-s*rand()*.28);
      halo(ctx,u,y+.84,z+1.4,2.7,'#1858a9');
    }
    moving(ctx,'block','light',Array(27).fill('#efffff'),(o,i,t)=>{
      const f=(i*.618+t*.8)%1;
      o.position.set(x+i*.211-2.74,y+3.86-f*3.43,z+1.34);
      o.scale.set(.065,.83*Math.sin(f*Math.PI),.05);
    },'water');
    const fog=new T.Group();
    ctx.scene.add(fog);
    const mat=new T.SpriteMaterial({map:glowTex,color:colors?.mist||colors?.all||'#98eaff',opacity:.42,depthWrite:false});
    for(let i=0;i<8;i++){
      const puff=new T.Sprite(mat);
      puff.userData.part='mist';
      fog.add(puff);
    }
    ctx.handles['fallMist'+fog.id]=t=>fog.children.forEach((p,i)=>{
      const a=t*.48+i*2.4;
      p.position.set(x+i*.85-3+.56*Math.sin(a),y+1.2+.38*Math.cos(a),z+1.88);
      p.scale.set(4,2+Math.sin(a),1);
    });
  },
  auroraVein(ctx,{x,z}){
    const y=ctx.heightAt(x,z)+.09;
    for(let i=0;i<7;i++){
      const u=x+(i-3)*.58,v=z+(i%2)*.18;
      part(ctx,'runes','block',i%3?'#aaffff':'#c9aaff',u,y,v,.71,.012,.09,'light',i%2?.31:-.31);
      if(i%2)part(ctx,'runes','block',mint,u+.1,y+.003,v+.33,.84,.009,.052,'light',-1.1);
      halo(ctx,u,y+.01,v,1.82,'#0d6395');
    }
  },
  // painted: the ground gets its paint from iceGround (js/kit/icePaint.js), so the loose snow specks stay out
  iceTerrain(ctx,{seed=42,painted=false}){
    coldAtmosphere(ctx);
    // RUNS: with a run the ground reaches past its far rooms (the run's canyons are carved by ctx.heightAt, js/world.js)
    const run=ctx.walkMore&&!ctx.walk?ctx.walkMore:null;
    const far=run?Math.max(72,...run.flat().map(([x,z])=>Math.max(Math.abs(x),Math.abs(z))+30)):72;
    const k=ctx.scale||1,g=new T.PlaneGeometry(2*far*k,2*far*k,Math.round(2*far),Math.round(2*far)).rotateX(-Math.PI/2);
    const p=g.attributes.position,colors=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      p.setY(i,ctx.heightAt(x,z));
      const wave=.48+.23*Math.cos(x*.5+z*.31)+.19*Math.sin(z*.94)+.1*Math.sin(2*x-z);
      // RUNS: with a run the dark shade follows the height (canyon walls and shelf), not the square courtyard edge
      const shade=run?Math.max(T.MathUtils.smoothstep(p.getY(i),.4,5)*.95,Math.max(Math.abs(x),Math.abs(z))/k>19.5&&p.getY(i)>.2?.6:0):T.MathUtils.smoothstep(Math.max(Math.abs(x),Math.abs(z))/k,12,19);
      const drift=.5+.5*Math.sin(x*.21+z*.17+Math.sin(z*.33));
      // Dec 20 look pass: deeper glacier blues (was pale lavender-white, enemies and the hero got lost on it)
      const c=new T.Color('#3a4aa0').lerp(new T.Color('#6f8ad2'),wave*.85)
        .lerp(new T.Color('#5d4fb0'),.2*(1+Math.sin(x*.31-z*.42)))
        .lerp(new T.Color('#9bb2ea'),.22*drift*drift)
        .lerp(new T.Color('#1a1648'),shade*.92);
      colors.push(c.r,c.g,c.b);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const mat=toonOf(new T.MeshStandardMaterial());
    mat.vertexColors=true;
    const floor=new T.Mesh(g,mat);
    floor.userData.part='floor';floor.receiveShadow=true;
    ctx.scene.add(floor);if(painted)iceGroundReady(floor);   // ICE PAINT
    const rand=mulberry32(seed);
    // Stacked basalt shelves, bright seams and overhanging cornices.
    for(const side of [-1,1])for(const along of [true,false])for(let i=-6;i<=6;i++){
      const edge=side*(ctx.size+7+rand()*3),x=along?4*i:edge,z=along?edge:4*i;
      const foreground=along&&side===1;
      if(run&&run.some(P=>{for(const [px,pz] of P)if(Math.hypot(px-x,pz-z)<7)return true;return false;}))continue;   // RUNS: keep the canyon mouth open
      const h=(4+rand()*8)*(foreground?.25:1),yaw=rand()*.5;
      for(let j=0;j<3;j++){
        const r=4.3-j*(.32+.64*rand());
        part(ctx,'stone','pillar',['#2b255d','#3c4089','#526aba'][j],x,h*(j+.5)/3,z,r,h/3,r,'edged',yaw);
        part(ctx,'crystals','pillar',j===2?snow:'#49b8f8',x,h*(j+1)/3,z,r*.96,j===2?.6:.16,r*.96,'stone',yaw);
      }
      ICE_KIT.icicles(ctx,{x:along?x:x-side*2.61,z:along?z-side*2.61:z,y:h,hanging:true,axis:along?'x':'z',length:3});
      if(rand()<.55&&!foreground)for(let k=-1;k<=1;k++){
        part(ctx,'crystals','shard',k?blue:violet,x+k*.95,h-.4,z,.83,(k?1:3)+rand()*2,.83,'shine',yaw,-k*.39);
      }
      ctx.circles.push({x,z,r:3.65});
    }
    for(let i=0;i<340;i++){
      const x=(rand()-.5)*36,z=(rand()-.5)*36,keep=i%2===0&&!painted;   // half the snow specks (same random draws, so nothing else moves)
      const sx=.04+rand()*.14;
      if(keep)part(ctx,'snow','lump',i%3?'#c9d8f6':'#8fc9f2',x,.005,z,sx,.022,.08);
    }
  },

  iceWallRun(ctx,{axis='x',at,from,to,height=3,gaps=[]}){
    // Glacier slabs: a dark plinth, one leaning ice body per segment, glossy veins, a pillowy snow cap.
    const along=axis==='x',n=Math.ceil((to-from)/2.4),len=(to-from)/n,rand=mulberry32(Math.round(at*31+from*7+to));
    for(let i=0;i<n;i++){
      const mid=from+(i+.5)*len;
      if(gaps.some(([lo,hi])=>mid>=lo&&mid<=hi)) continue;
      const x=along?mid:at,z=along?at:mid,h=height*(.88+.24*rand()),y=ctx.heightAt(x,z);
      const w=along?len:2.1,d=along?2.1:len,yaw=(rand()-.5)*.08,lean=(rand()-.5)*.05;
      collider(ctx,x,z,w,d);
      part(ctx,'stone','block','#2a2766',x,y+.28,z,w+.18,.56,d+.18,'edged');
      part(ctx,'ice','block',i%2?'#4f6cc8':'#5d80d6',x,y+.5+h*.42,z,w-.08,h*.84,d-.12,'edged',yaw,lean);
      part(ctx,'ice','block','#7ea7ec',x,y+.5+h*.86,z,w-.2,h*.16,d-.24,'edged',yaw,lean);
      for(const side of [-1,1]){
        const off=(along?d:w)/2-.02;
        for(let v=0;v<2;v++){
          const s=(v?.28:-.3)*(along?w:d),vh=h*(.42+.3*rand());
          const a=along?x+s:x+side*off,b=along?z+side*off:z+s;
          part(ctx,'veins','block',v?'#9fd8ff':'#78c3ff',a,y+.62+vh/2,b,along?.16:.06,vh,along?.06:.16,'shine',yaw);
        }
        const a=along?x:x+side*(off+.02),b=along?z+side*(off+.02):z;
        part(ctx,'runes','block',mint,a,y+.62,b,along?w*.7:.05,.07,along?.05:d*.7,'light',yaw);
      }
      part(ctx,'snow','lump','#d9e6fb',x,y+.5+h+.06,z,(w-.1)*.56,.26,(d-.1)*.56,'stone',yaw);
      if(rand()<.45){const s=(rand()-.5)*.6;part(ctx,'snow','lump','#cddcf7',x+(along?s*w:0),y+.5+h+.22,z+(along?0:s*d),.42,.24,.38,'stone',rand()*3);}
      if(i%3===1){
        part(ctx,'crystals','shard',blue,x,y+.5+h+.2,z,.38,1.05,.38,'shine',rand()*3,.12);
        part(ctx,'crystals','shard',mint,x+(along?.42:0),y+.5+h+.15,z+(along?0:.42),.22,.6,.22,'shine',rand()*3,-.35);
      }
      ICE_KIT.icicles(ctx,{x:along?x:x-Math.sign(x)*1.13,z:along?z-Math.sign(z)*1.13:z,y:y+.5+h,axis,hanging:true,count:4,length:len*.8});
    }
  },

  iceArch(ctx,{x,z,width=8,height=4,colors}){
    for(const s of [-1,1]){
      const cx=x+s*width/2;
      collider(ctx,cx,z,1.7,2);
      part(ctx,'stone','block',rock,cx,height/2,z,1.7,height,2);
      for(const y of [.32,height-.23]) part(ctx,'rim','block','#abbffe',cx,y,z,2,.6,2.35);
      part(ctx,'glow','point',mint,cx,height*.53,z+1,.45,1,.22,'light');
      part(ctx,'crystals','shard',blue,cx,height,z,.94,3,.94,'shine');
      for(const u of [-1,1])part(ctx,'crystals','shard',mint,cx+u*.55,height,z,.37,1.7,.37,'shine',0,-u*.28);
      lamp(ctx,cx,0,z+1.84,colors);
    }
    for(let i=0;i<=12;i++){
      const t=(i-6)*Math.PI/12;
      part(ctx,'stone','block',i%2?'#8cafff':rock,x+width*.5*Math.sin(t),height+width*.5*Math.cos(t),z,width*.136,1.35,1.9,'edged',0,-t);
      part(ctx,'glow','block',mint,x+width*.5*Math.sin(t),height+width*.5*Math.cos(t),z+.96,width*.137,.14,.1,'light',0,-t);
      if(Math.abs(i-6)<3)part(ctx,'crystals','shard',i%2?blue:mint,x+1.1*(i-6),height+width*.5+.28-Math.abs(i-6)*.24,z,.52,3-Math.abs(i-6)*.77,.52,'shine',0,(6-i)*.3);
      part(ctx,'snow','lump',snow,x+(width*.5+.67)*Math.sin(t),height+(width*.5+.67)*Math.cos(t),z,.91,.29,1.14,'stone',0,-t);
    }
    const crest=new T.Mesh(shapes.point,toonOf(new T.MeshStandardMaterial({color:violet,emissive:"#7013dc"})));
    crest.position.set(x,height+width*.5,z+1);
    crest.scale.set(.78,1.44,.65);
    outline(crest,.06);
    crest.userData.part='crystals';ctx.scene.add(crest);
    for(const s of [-1,1]) ICE_KIT.icicles(ctx,{x:x+s*2,z:z+.9,y:height+width*.39,hanging:true,length:2});
  },

  crystalCluster(ctx,{x,z,size=1,hue=0,colors}){
    const palette=[['#009cff','#45fcff'],['#3126ff','#609aff'],['#8b21ff','#ff75fe']][hue] || [blue,mint];
    const light=new T.PointLight(colors?.glow||colors?.all||palette[1],(hue===0?8:11)*size,7*size);
    light.position.set(x,ctx.heightAt(x,z)+2*size,z+size);
    ctx.scene.add(light);
    halo(ctx,x,light.position.y,z,2.6*size,new T.Color(palette[1]).multiplyScalar(.2));
    const y=ctx.heightAt(x,z);
    for(let i=0;i<7;i++){
      const t=i*2.4,h=size*(i?1.2+i*.3:3.6),r=i?size*.65:0;
      const cx=x+Math.cos(t)*r,cz=z-Math.sin(t)*r;
      part(ctx,'crystals','shard',palette[i%2],cx,y,cz,h*.174,h,h*.174,'shine',t,i?-.53:0);
      part(ctx,'glow','point','#8fdcff',cx+Math.cos(t)*h*(i?.38:.17),y+h*.58,cz-Math.sin(t)*h*(i?.38:.17),.07,h*.25,.07,'light',t,i?-.53:0);
    }
    ctx.circles.push({x,z,r:size*1.18});
  },

  icicles(ctx,{x,z,y=ctx.heightAt(x,z),count=7,length=2,axis='x',hanging=false}){
    for(let i=0;i<count;i++){
      const off=((i+.5)/count-.5)*length,h=.44+.83*Math.abs(Math.sin(i*4+x));
      const cx=x+(axis==='x'?off:0),cz=z+(axis==='z'?off:0);
      part(ctx,i%2?'blue':'frost','cone',i%2?mint:snow,cx,y+(hanging?-1:1)*h*.5,cz,.155,h,.155,'shine',0,hanging?Math.PI:0);
    }
    if(!hanging) collider(ctx,x,z,axis==='x'?length:.34,axis==='z'?length:.34);
  },

  frozenLake(ctx,{x,z,r=5,depth=r,sigil=false}){
    const y=ctx.heightAt(x,z);
    part(ctx,'rim','disc','#bfeaff',x,y+.014,z,r+.22,.02,depth+.22,'edged');
    for(let k=0;k<5;k++){
      const scale=1-k*.076;
      part(ctx,'ice','disc',['#2a9fd0','#1a80c0','#1466ad','#0e4f98','#0a3a80'][k],x,y+.024+k*.004,z,r*scale,.01,depth*scale,'lake');
    }
    const rand=mulberry32(37);
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6;
      let a=r*Math.cos(t),b=depth*Math.sin(t);
      for(let j=0;j<4;j++){
        const angle=t+(rand()-.5)*1.5,len=.14*Math.min(r,depth);
        const dx=len*Math.cos(angle),dz=len*Math.sin(angle);
        // Dec 20: the wide crack is a matte teal (no bloom), only the thin core glows: the lakes stop shouting over the fight
        for(const w of [.1,.036])part(ctx,'runes','block',w>.08?'#1f9fd0':'#bff6ff',x+a-dx/2,y+(w>.08?.051:.058),z+b-dz/2,len+.026,.006,w,w>.08?'shine':'light',-angle);
        a-=dx;b-=dz;
      }
      halo(ctx,x+a,y+.07,z+b,.6,'#1290d8');
      part(ctx,'runes','block','#a2f6ff',x+r*.8*Math.cos(t),y+.05,z+depth*.8*Math.sin(t),r*.23,.01,.052,'shine',-t+.72);
    }
    if(!sigil)return;
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3;
      const bar=(u,v,length,angle)=>part(ctx,'runes','block','#adfaff',x+u*Math.cos(t)-v*Math.sin(t),y+.064,z+u*Math.sin(t)+v*Math.cos(t),length,.014,.13,'light',-t-angle);
      bar(r*.35,0,r*.7,0);
      for(const s of [-1,1]) bar(r*.52,r*.09*s,r*.25,s*.8);
    }
  },

  iceArena(ctx,{x=0,z=-11.5,r=6,gateClearance=0,colors}){
    // The boss ring: a flush rune dais, six frozen pylons with floating crystals, one cold light.
    const y=ctx.heightAt(x,z),rand=mulberry32(91);
    part(ctx,'rim','disc','#8fb2f0',x,y+.012,z,r+.45,.02,r+.45,'edged');
    part(ctx,'floor','disc','#3d55ad',x,y+.02,z,r,.02,r,'stone');
    part(ctx,'floor','disc','#4a68c2',x,y+.026,z,r*.62,.02,r*.62,'stone');
    for(let i=0;i<72;i++){
      const t=i/72*Math.PI*2;
      if(i%2)part(ctx,'runes','block',mint,x+r*.9*Math.cos(t),y+.04,z+r*.9*Math.sin(t),.5,.012,.08,'light',-t+Math.PI/2);
      if(i%3===0)part(ctx,'runes','block','#c58bff',x+r*.62*Math.cos(t),y+.042,z+r*.62*Math.sin(t),.34,.012,.07,'light',-t+Math.PI/2);
    }
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3+Math.PI/6;
      const bar=(u,v,len,ang,c)=>part(ctx,'runes','block',c,x+u*Math.cos(t)-v*Math.sin(t),y+.044,z+u*Math.sin(t)+v*Math.cos(t),len,.012,.1,'light',-t-ang);
      bar(r*.31,0,r*.6,0,'#adfaff');
      for(const s of [-1,1])bar(r*.48,r*.08*s,r*.22,s*.8,'#adfaff');
      part(ctx,'runes','point','#e8c9ff',x+r*.76*Math.cos(t),y+.05,z+r*.76*Math.sin(t),.24,.01,.24,'light',-t);
    }
    const floaters=new T.Group(),fMat=new T.MeshBasicMaterial({color:'#9ff6ff',toneMapped:false});
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3,reach=r+1.15-(i>=4?gateClearance:0);
      const px=x+reach*Math.cos(t),pz=z+reach*Math.sin(t),py=ctx.heightAt(px,pz);
      part(ctx,'stone','pillar','#2c2a6c',px,py+.35,pz,.7,.7,.7,'edged',t);
      part(ctx,'stone','pillar','#5f7fd6',px,py+.78,pz,.56,.18,.56,'edged',t);
      part(ctx,'crystals','shard',i%2?'#3d6fe0':'#4c86f0',px,py+.86,pz,.44,2.4+.4*rand(),.44,'shine',t);
      part(ctx,'crystals','shard',mint,px,py+2.4,pz,.22,1.1,.22,'shine',t);
      part(ctx,'glow','block',mint,px,py+1.5,pz,.09,.9,.46,'light',t);
      part(ctx,'snow','lump','#eef6ff',px,py+.72,pz,.62,.2,.62,'stone',t);
      halo(ctx,px,py+3.6,pz,1.6,'#3fb8ff');
      const f=new T.Mesh(shapes.point,fMat);f.scale.set(.22,.38,.22);f.position.set(px,py+3.6,pz);
      f.userData.part='crystals';outline(f,.05);floaters.add(f);
      ctx.circles.push({x:px,z:pz,r:.62});
    }
    ctx.scene.add(floaters);
    const glow=new T.PointLight(colors?.glow||colors?.all||'#7fdcff',34,15);glow.position.set(x,y+3.2,z);ctx.scene.add(glow);
    ctx.handles.iceArena=t=>{floaters.children.forEach((f,i)=>{f.rotation.y=t*.9+i;f.position.y=ctx.heightAt(f.position.x,f.position.z)+3.6+.18*Math.sin(t*1.6+i*1.3);});};
  },

  iceLantern(ctx,{x,z,colors}){ lamp(ctx,x,ctx.heightAt(x,z),z,colors); },

  frostPatches(ctx,{count=18,seed=12,spread=15}){
    // Thin glossy ice patches and wind ridges in the snow: breaks up the flat floor without blocking anything.
    const rand=mulberry32(seed);
    for(let i=0;i<count;i++){
      const x=(rand()-.5)*2*spread,z=(rand()-.5)*2*spread,y=ctx.heightAt(x,z),yaw=rand()*Math.PI;
      part(ctx,'ice','disc',rand()<.5?'#6a86d6':'#7b98e2',x,y+.006,z,1.4+rand()*1.8,.008,.8+rand()*1.1,'stone',yaw);
      for(let j=0;j<2;j++){
        const a=x+(rand()-.5)*4,b=z+(rand()-.5)*4;
        part(ctx,'ridges','lump','#9fb4e8',a,ctx.heightAt(a,b)-.02,b,1.1+rand()*.8,.07,.5,'stone',yaw+(rand()-.5)*.4);
      }
    }
  },

  snowDrift(ctx,{x,z,size=1}){
    part(ctx,'snow','lump',snow,x,ctx.heightAt(x,z),z,size,.49*size,size*.74);
    ctx.circles.push({x,z,r:size*.78});
  },

  frostPine(ctx,{x,z,size=1}){
    const y=ctx.heightAt(x,z);
    part(ctx,'trunk','block','#623956',x,y+size,z,.48*size,2*size,.48*size);
    for(let i=0;i<4;i++){
      const r=size*(1.85-i*.34),cy=y+size*(2+i*.97);
      part(ctx,'leaves','cone',i%2?'#15628f':'#1c83a1',x,cy,z,r,2.52*size,r);
      for(let k=0;k<6;k++){
        const t=k*Math.PI/3+i,a=x+r*.8*Math.cos(t),b=z+r*.8*Math.sin(t);
        part(ctx,'ice','lump','#74baff',a,cy-.67*size,b,.27*size,.32*size,.27*size);
        if(k%2)continue;
        part(ctx,'glow','point','#30eaff',a,cy-size,b,.22*size,.4*size,.22*size,'light');
        halo(ctx,a,cy-size,b,1.7*size,'#008aff');
      }
      part(ctx,'snow','cone',snow,x,cy+size*.37,z,r*.89,2.18*size,r*.89);
    }
    ctx.circles.push({x,z,r:size*.78});
  },

  glowingFrostFlowers(ctx,{x,z,count=7}){
    for(let i=0;i<count;i++){
      const cx=x+.53*Math.sqrt(i)*Math.cos(i*2.4),cz=z+.53*Math.sqrt(i)*Math.sin(i*2.4),y=ctx.heightAt(cx,cz);
      halo(ctx,cx,y+.51,cz,.8,i%2?'#a63aa8':'#2f9fa8');
      part(ctx,'leaves','shard',i%2?violet:blue,cx+.22,y,cz,.12,.61,.12,'shine',i,-.44);
      part(ctx,'stems','block','#147585',cx,y+.21,cz,.05,.42,.05);
      for(let j=0;j<5;j++){
        const t=j*Math.PI*.4;
        part(ctx,'petals','point',i%2?'#e789ff':mint,cx+.16*Math.cos(t),y+.45,cz-.16*Math.sin(t),.22,.14,.12,'shine',t,.47);
      }
      part(ctx,'centers','lump','#fff799',cx,y+.51,cz,.11,.13,.11,'light');
    }
  },

  snowfall(ctx,{count=1600,seed=76}){
    const rand=mulberry32(seed),g=new T.BufferGeometry();
    const pos=new T.BufferAttribute(new Float32Array(count*3),3);
    for(let i=0;i<count;i++)pos.setXYZ(i,54*rand()-27,14*rand(),54*rand()-27);
    g.setAttribute('position',pos);
    const flakes=new T.Points(g,new T.PointsMaterial({map:glowTex,size:.28,transparent:true,depthWrite:false,toneMapped:false,opacity:.85}));
    flakes.userData.part='flakes';ctx.scene.add(flakes);
    const start=pos.array.slice();
    const stars=new T.Points(g,new T.PointsMaterial({size:.075,color:'#eaffff',toneMapped:false}));
    stars.userData.part='stars';ctx.scene.add(stars);
    ctx.handles.driftSnow=t=>{
      stars.material.size=.075+.025*Math.sin(t*3);
      for(let i=0;i<count;i++){
        pos.setX(i,start[i*3]+Math.sin(i+t*.7)*.8);
        pos.setY(i,14-(start[i*3+1]+t*(.67+(i%7)*.14))%14);
      }
      pos.needsUpdate=true;
    };
  }
};
