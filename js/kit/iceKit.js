import * as T from 'three';
import {toonOf,outline,mulberry32,glowTex} from '../core.js';

const snow='#effaff',rock='#5574b2',blue='#289df1',violet='#ad89ff',mint='#79faff';
import {put,shapes} from './pieces.js';
function collider(ctx,x,z,w,d){
  ctx.boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
}
function halo(ctx,x,y,z,size,color){
  put(ctx,'halo',color,x,y,z,size,size,1,'halo',0,0,-Math.PI/2);
}
function lamp(ctx,x,y,z){
  put(ctx,'block','#522d59',x,y+.8,z,.15,1.6,.15);
  put(ctx,'block','#ffae32',x,y+1.74,z,.5,.68,.5,'light',.78);
  for(const h of [1.36,2.14]) put(ctx,'cone','#723856',x,y+h,z,.55,.33,.55);
  put(ctx,'cone',snow,x,y+2.25,z,.41,.26,.41);
  halo(ctx,x,y+1.8,z,3,"#ff9637");
  const light=new T.PointLight('#ff8936',32,7);
  light.position.set(x,y+1.75,z);
  ctx.scene.add(light);
  ctx.circles.push({x,z,r:.28});
}

export const ICE_KIT={
  iceTerrain(ctx,{seed=42}){
    const k=ctx.scale||1,g=new T.PlaneGeometry(144*k,144*k,144,144).rotateX(-Math.PI/2);
    const p=g.attributes.position,colors=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),z=p.getZ(i);
      p.setY(i,ctx.heightAt(x,z));
      const wave=.48+.23*Math.cos(x*.5+z*.31)+.19*Math.sin(z*.94)+.1*Math.sin(2*x-z);
      const shade=T.MathUtils.smoothstep(Math.max(Math.abs(x),Math.abs(z))/k,12,19);
      const c=new T.Color('#7185ed').lerp(new T.Color('#c4edff'),wave)
        .lerp(new T.Color('#b68dee'),.45*(1+Math.sin(x*.31-z*.42)))
        .lerp(new T.Color('#38327e'),shade*.88);
      colors.push(c.r,c.g,c.b);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    const mat=toonOf(new T.MeshStandardMaterial());
    mat.vertexColors=true;
    const floor=new T.Mesh(g,mat);
    floor.receiveShadow=true;
    ctx.scene.add(floor);
    const rand=mulberry32(seed);
    // Stacked basalt shelves, bright seams and overhanging cornices.
    for(const side of [-1,1])for(const along of [true,false])for(let i=-6;i<=6;i++){
      const edge=side*(ctx.size+5+rand()*3),x=along?4*i:edge,z=along?edge:4*i;
      const h=4+rand()*8,yaw=rand()*.5;
      for(let j=0;j<3;j++){
        const r=4.3-j*(.32+.64*rand());
        put(ctx,'pillar',['#2b255d','#3c4089','#526aba'][j],x,h*(j+.5)/3,z,r,h/3,r,'edged',yaw);
        put(ctx,'pillar',j===2?snow:'#49b8f8',x,h*(j+1)/3,z,r*.96,j===2?.6:.16,r*.96,'stone',yaw);
      }
      ICE_KIT.icicles(ctx,{x:along?x:x-side*2.61,z:along?z-side*2.61:z,y:h,hanging:true,axis:along?'x':'z',length:3});
      if(rand()<.55)for(let k=-1;k<=1;k++){
        put(ctx,'shard',k?blue:violet,x+k*.95,h-.4,z,.83,(k?1:3)+rand()*2,.83,'shine',yaw,-k*.39);
      }else if(h<9)ICE_KIT.frostPine(ctx,{x:along?x:x-side*4,z:along?z-side*4:z,size:.7+rand()*.54});
      ctx.circles.push({x,z,r:3.65});
    }
    for(let i=0;i<340;i++){
      const x=(rand()-.5)*36,z=(rand()-.5)*36;
      put(ctx,'lump',i%3?snow:'#a6dfff',x,.005,z,.04+rand()*.14,.022,.08);
    }
  },

  iceWallRun(ctx,{axis='x',at,from,to,height=3,gaps=[]}){
    const along=axis==='x',n=Math.ceil((to-from)/2.4),len=(to-from)/n;
    for(let i=0;i<n;i++){
      const mid=from+(i+.5)*len;
      if(gaps.some(([lo,hi])=>mid>=lo&&mid<=hi)) continue;
      const x=along?mid:at,z=along?at:mid,h=height*(.95+.07*Math.cos(i*3));
      const w=along?len:2.1,d=along?2.1:len;
      collider(ctx,x,z,w,d);
      for(let j=0;j<3;j++) put(ctx,'block',(j+i)%2?'#394482':'#617bcb',x,h*(j+.5)/3,z,w-.035,h/3-.025,d-.035,'edged');
      for(const side of [-1,1]){
        const a=along?x:x+side*1.06,b=along?z+side*1.06:z;
        put(ctx,'block',blue,a,h*.62,b,along?len:.08,.16,along?.08:len,'shine');
        put(ctx,'point','#25336a',a,h*.62,b,.62,h*.38,.62,'edged');
        put(ctx,'point',mint,a+(along?0:side*.35),h*.62,b+(along?side*.35:0),.29,h*.24,.29,'light');
      }
      put(ctx,'block',snow,x,h,z,w+.22,.31,d+.22);
      if(i%3===0) put(ctx,'block','#a3caff',x,h+.34,z,1,.55,1,'edged');
      if(i%3===0)put(ctx,'shard',blue,x,h+.5,z,.36,.94,.36,'shine');
      ICE_KIT.icicles(ctx,{x:along?x:x-Math.sign(x)*1.13,z:along?z-Math.sign(z)*1.13:z,y:h,axis,hanging:true,count:5,length:len});
    }
  },

  iceArch(ctx,{x,z,width=8,height=4}){
    for(const s of [-1,1]){
      const cx=x+s*width/2;
      collider(ctx,cx,z,1.7,2);
      put(ctx,'block',rock,cx,height/2,z,1.7,height,2);
      for(const y of [.32,height-.23]) put(ctx,'block','#abbffe',cx,y,z,2,.6,2.35);
      put(ctx,'point',mint,cx,height*.53,z+1,.45,1,.22,'light');
      put(ctx,'shard',blue,cx,height,z,.94,3,.94,'shine');
      for(const u of [-1,1])put(ctx,'shard',mint,cx+u*.55,height,z,.37,1.7,.37,'shine',0,-u*.28);
      lamp(ctx,cx,0,z+1.84);
    }
    for(let i=0;i<=12;i++){
      const t=(i-6)*Math.PI/12;
      put(ctx,'block',i%2?'#8cafff':rock,x+width*.5*Math.sin(t),height+width*.5*Math.cos(t),z,width*.136,1.35,1.9,'edged',0,-t);
      put(ctx,'block',mint,x+width*.5*Math.sin(t),height+width*.5*Math.cos(t),z+.96,width*.137,.14,.1,'light',0,-t);
      if(Math.abs(i-6)<3)put(ctx,'shard',i%2?blue:mint,x+1.1*(i-6),height+width*.5+.28-Math.abs(i-6)*.24,z,.52,3-Math.abs(i-6)*.77,.52,'shine',0,(6-i)*.3);
      put(ctx,'lump',snow,x+(width*.5+.67)*Math.sin(t),height+(width*.5+.67)*Math.cos(t),z,.91,.29,1.14,'stone',0,-t);
    }
    const crest=new T.Mesh(shapes.point,toonOf(new T.MeshStandardMaterial({color:violet,emissive:"#7013dc"})));
    crest.position.set(x,height+width*.5,z+1);
    crest.scale.set(.78,1.44,.65);
    outline(crest,.06);
    ctx.scene.add(crest);
    for(const s of [-1,1]) ICE_KIT.icicles(ctx,{x:x+s*2,z:z+.9,y:height+width*.39,hanging:true,length:2});
  },

  crystalCluster(ctx,{x,z,size=1,hue=0}){
    const palette=[['#009cff','#45fcff'],['#3126ff','#609aff'],['#8b21ff','#ff75fe']][hue];
    const light=new T.PointLight(palette[1],23*size,7*size);
    light.position.set(x,ctx.heightAt(x,z)+2*size,z+size);
    ctx.scene.add(light);
    halo(ctx,x,light.position.y,z,5*size,new T.Color(palette[1]).multiplyScalar(.44));
    const y=ctx.heightAt(x,z);
    for(let i=0;i<7;i++){
      const t=i*2.4,h=size*(i?1.3+i*.32:4.6),r=i?size*.65:0;
      const cx=x+Math.cos(t)*r,cz=z-Math.sin(t)*r;
      put(ctx,'shard',palette[i%2],cx,y,cz,h*.174,h,h*.174,'shine',t,i?-.53:0);
      put(ctx,'point','#cdffff',cx+Math.cos(t)*h*(i?.38:.17),y+h*.58,cz-Math.sin(t)*h*(i?.38:.17),.07,h*.25,.07,'light',t,i?-.53:0);
    }
    ctx.circles.push({x,z,r:size*1.18});
  },

  icicles(ctx,{x,z,y=ctx.heightAt(x,z),count=7,length=2,axis='x',hanging=false}){
    for(let i=0;i<count;i++){
      const off=((i+.5)/count-.5)*length,h=.44+.83*Math.abs(Math.sin(i*4+x));
      const cx=x+(axis==='x'?off:0),cz=z+(axis==='z'?off:0);
      put(ctx,'cone',i%2?mint:snow,cx,y+(hanging?-1:1)*h*.5,cz,.155,h,.155,'shine',0,hanging?Math.PI:0);
    }
    if(!hanging) collider(ctx,x,z,axis==='x'?length:.34,axis==='z'?length:.34);
  },

  frozenLake(ctx,{x,z,r=5,depth=r,sigil=false}){
    const y=ctx.heightAt(x,z);
    put(ctx,'disc','#86f4ff',x,y+.014,z,r+.22,.02,depth+.22,'shine');
    for(let k=0;k<5;k++){
      const scale=1-k*.076;
      put(ctx,'disc',['#48faff','#13defa','#09c8ef','#02b7eb','#02a4e1'][k],x,y+.024+k*.004,z,r*scale,.01,depth*scale,'lake');
    }
    const rand=mulberry32(37);
    for(let i=0;i<12;i++){
      const t=i*Math.PI/6;
      let a=r*Math.cos(t),b=depth*Math.sin(t);
      for(let j=0;j<4;j++){
        const angle=t+(rand()-.5)*1.5,len=.14*Math.min(r,depth);
        const dx=len*Math.cos(angle),dz=len*Math.sin(angle);
        for(const w of [.13,.044])put(ctx,'block',w>.1?'#03eaff':'#daffff',x+a-dx/2,y+(w>.1?.051:.058),z+b-dz/2,len+.026,.006,w,'light',-angle);
        a-=dx;b-=dz;
      }
      halo(ctx,x+a,y+.07,z+b,.94,'#18baff');
      put(ctx,'block','#a2f6ff',x+r*.8*Math.cos(t),y+.05,z+depth*.8*Math.sin(t),r*.23,.01,.052,'shine',-t+.72);
    }
    if(!sigil)return;
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3;
      const bar=(u,v,length,angle)=>put(ctx,'block','#adfaff',x+u*Math.cos(t)-v*Math.sin(t),y+.064,z+u*Math.sin(t)+v*Math.cos(t),length,.014,.13,'light',-t-angle);
      bar(r*.35,0,r*.7,0);
      for(const s of [-1,1]) bar(r*.52,r*.09*s,r*.25,s*.8);
    }
  },

  snowDrift(ctx,{x,z,size=1}){
    put(ctx,'lump',snow,x,ctx.heightAt(x,z),z,size,.49*size,size*.74);
    ctx.circles.push({x,z,r:size*.78});
  },

  frostPine(ctx,{x,z,size=1}){
    const y=ctx.heightAt(x,z);
    put(ctx,'block','#623956',x,y+size,z,.48*size,2*size,.48*size);
    for(let i=0;i<4;i++){
      const r=size*(1.85-i*.34),cy=y+size*(2+i*.97);
      put(ctx,'cone',i%2?'#15628f':'#1c83a1',x,cy,z,r,2.52*size,r);
      for(let k=0;k<6;k++){
        const t=k*Math.PI/3+i,a=x+r*.8*Math.cos(t),b=z+r*.8*Math.sin(t);
        put(ctx,'lump','#74baff',a,cy-.67*size,b,.27*size,.32*size,.27*size);
        if(k%2)continue;
        put(ctx,'point','#30eaff',a,cy-size,b,.22*size,.4*size,.22*size,'light');
        halo(ctx,a,cy-size,b,1.7*size,'#008aff');
      }
      put(ctx,'cone',snow,x,cy+size*.37,z,r*.89,2.18*size,r*.89);
    }
    ctx.circles.push({x,z,r:size*.78});
  },

  glowingFrostFlowers(ctx,{x,z,count=7}){
    for(let i=0;i<count;i++){
      const cx=x+.53*Math.sqrt(i)*Math.cos(i*2.4),cz=z+.53*Math.sqrt(i)*Math.sin(i*2.4),y=ctx.heightAt(cx,cz);
      halo(ctx,cx,y+.51,cz,1.4,i%2?'#ff5bfc':mint);
      put(ctx,'shard',i%2?violet:blue,cx+.22,y,cz,.12,.61,.12,'shine',i,-.44);
      put(ctx,'block','#147585',cx,y+.21,cz,.05,.42,.05);
      for(let j=0;j<5;j++){
        const t=j*Math.PI*.4;
        put(ctx,'point',i%2?'#e789ff':mint,cx+.16*Math.cos(t),y+.45,cz-.16*Math.sin(t),.22,.14,.12,'shine',t,.47);
      }
      put(ctx,'lump','#fff799',cx,y+.51,cz,.11,.13,.11,'light');
    }
  },

  snowfall(ctx,{count=1600,seed=76}){
    const rand=mulberry32(seed),g=new T.BufferGeometry();
    const pos=new T.BufferAttribute(new Float32Array(count*3),3);
    for(let i=0;i<count;i++)pos.setXYZ(i,54*rand()-27,14*rand(),54*rand()-27);
    g.setAttribute('position',pos);
    const flakes=new T.Points(g,new T.PointsMaterial({map:glowTex,size:.4,transparent:true,depthWrite:false,toneMapped:false}));
    ctx.scene.add(flakes);
    const start=pos.array.slice();
    const stars=new T.Points(g,new T.PointsMaterial({size:.075,color:'#eaffff',toneMapped:false}));
    ctx.scene.add(stars);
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
