import * as T from 'three';
import { part, shapes } from './pieces.js';
import { moving } from './accents.js';
import { mulberry32 } from '../core.js';

const iron='#37223f', basalt='#533453', violet='#77455e', brass='#ec8842';
const metalBand='#93514b';
const ember='#ff6224', gold='#ffce55';
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const tau=2*Math.PI;
function solid(ctx,x,z,w,d){
  ctx.boxes.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2});
}
function halo(ctx,x,y,z,size){
  part(ctx,'glow','halo','#f94c0a',x,y,z,size,size,1,'halo',0,0,-1.1);
}
function links(ctx,x,y,z,n){
  for(let i=0;i<n;i++)part(ctx,'chain','ring',i%2?'#886574':'#564261',
    x,y-.24*i,z,.14,.22,.14,'edged',i%2*1.22);
}
function sparks(ctx,x,y,z,size){
  moving(ctx,'point','light',Array.from({length:14},(_,i)=>i%2?gold:ember),(o,i,t)=>{
    const f=(i*.618+t*(.52+.07*(i%4)))%1;
    o.position.set(x+size*(.42+f*.64)*Math.sin(i*4+f),y+size*f*2,z+size*.5*Math.cos(i*4));
    o.scale.setScalar(size*.079*(1-f));
    o.scale.y*=2;
  },'sparks','sparks');
}

// Share tiles across the entire level, including copies in the editor.
shapes.basaltTile=new T.CylinderGeometry(1,1,1,6);
shapes.basaltBevel=new T.CylinderGeometry(.93,1,1,6);
shapes.basaltFleck=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);
const stoneColors=['#dc8057','#ce7050','#bc624b','#a65549','#795060','#db8b65'];
export const FORGE_KIT={
  fireFloor(ctx){
    const half=ctx.size||18, rand=mulberry32(534);
    // Empty coast maps remain walkable beyond the last tile without a rim.
    for(const side of [-1,1]){
      solid(ctx,0,side*(half+.5),half*2+2,1);
      solid(ctx,side*(half+.5),0,1,half*2+2);
    }
    const dx=1.5,dz=dx*Math.sqrt(3)/2;
    part(ctx,'seams','block',ember,0,-.126,0,half*2+.4,.18,half*2+.4,'light');
    for(let j=-Math.ceil(half/dz);j<=Math.ceil(half/dz);j++){
      for(let i=-Math.ceil(half/dx);i<=Math.ceil(half/dx);i++){
        const x=(i+(j&1)*.5)*dx,z=j*dz;
        if(Math.abs(x)>half+.36||Math.abs(z)>half+.54)continue;
        part(ctx,'bevel','basaltBevel',rand()<.23?'#ffb440':'#7e3946',x,-.135,z,.85,.26,.85);
        part(ctx,'basalt','basaltTile',stoneColors[Math.floor(rand()*6)],x,-.01,z,.773,.04,.773);
        for(let k=0;k<3;k++)part(ctx,'flecks','basaltFleck',k?'#f6a469':'#8c4750',
          x+rand()*.8-.4,.012,z+rand()*.8-.4,.025+.08*rand(),.003,.025, 'stone',rand());
      }
    }
  },

  obsidianWall(ctx,{x,z,length=6,height=3}){
    const len=clamp(length,1.2,180),h=clamp(height,1,10);
    const n=Math.ceil(len/1.68),w=len/n,y=ctx.heightAt(x,z);
    for(let i=0;i<n;i++){
      const u=x-len/2+w*(i+.5);
      solid(ctx,u,z,w,1.24);
      part(ctx,'stone','block',iron,u,y+h/2,z,w,h,1.14);
      for(let j=0;j<4;j++){
        const v=y+(j+.5)*h/4;
        part(ctx,'stone','block',[basalt,iron,violet][(i+j)%3],u,v,z,w-.035,h/4-.035,1.22,'edged');
        for(const side of [-1,1]){
          const lean=(j%2?1:-1)*(.23+.17*Math.cos(i*3));
          if((j+i)%3===1)part(ctx,'cracks','block',ember,u+.094,v+.071,z+side*.625,.036,.32,.028,'light',0,-.83);
          part(ctx,'cracks','block',j%2?gold:ember,u,v,z+side*.624,.052,h*.28,.026,'light',0,lean);
        }
      }
      part(ctx,'cracks','block',ember,u,y+h-.05,z,w,.09,1.31,'light');
      part(ctx,'cap','block',iron,u,y+h+.11,z,w-.03,.25,1.46,'edged');
      if(!(i%2)){
        for(const s of [-1,1]){
          part(ctx,'stone','block',basalt,u+s*w*.44,y+h*.5,z,.19,h+.1,1.36,'edged');
          for(const a of [.17,h-.22])part(ctx,'cap','block',violet,u+s*w*.44,y+a,z,.25,.22,1.42);
        }
        part(ctx,'cap','shard',basalt,u,y+h+.21,z,w*.33,.53,.52,'edged');
        part(ctx,'cracks','point',gold,u,y+h+.39,z+.42,.13,.22,.1,'light');
        halo(ctx,u,y+h,z+.74,1.85);
      }
    }
  },

  obsidianGate(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    for(const side of [-1,1]){
      const u=x+side*3;
      solid(ctx,u,z,1.85,2);
      for(let i=0;i<4;i++){
        part(ctx,'stone','block',i%2?basalt:iron,u,y+.5+i,z,1.55,.99,1.65,'edged');
        part(ctx,'runes','point',i%2?gold:ember,u,y+.5+i,z+.85,.22,.47,.15,'light');
      }
      for(const h of [.26,3.8])part(ctx,'trim','block',brass,u,y+h,z,1.88,.33,1.96,'edged');
      for(let i=0;i<3;i++)part(ctx,'stone','shard',i%2?violet:iron,u+side*i*.26,y+3.9,z,.61,2.52-i*.64,.65,'edged',0,-side*.24);
      links(ctx,u-side*.97,y+4.73,z+.74,6);
      halo(ctx,u,y+2,z+1,3);
    }
    for(let i=-6;i<=6;i++){
      const a=i*.237,u=x+3*Math.sin(a),v=y+3.72+2.4*Math.cos(a);
      part(ctx,'stone','block',i%2?iron:basalt,u,v,z,.84,1.17,1.47,'edged',0,-a);
      part(ctx,'runes','block',ember,u,v,z+.75,.83,.1,.08,'light',0,-a);
      part(ctx,'trim','block',brass,u+.51*Math.sin(a),v+.51*Math.cos(a),z+.72,.89,.1,.18,'stone',0,-a);
    }
    part(ctx,'trim','point',iron,x,y+6.15,z+.79,.93,1.25,.54,'edged');
    part(ctx,'runes','point',gold,x,y+6.15,z+1.15,.51,.86,.37,'light');
    halo(ctx,x,y+6.1,z+1.4,4);
  },

  chainPost(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    ctx.circles.push({x,z,r:.55});
    part(ctx,'post','pillar',iron,x,y+1.67,z,.31,3.34,.31,'edged');
    for(const h of [.25,2.87,3.4])part(ctx,'trim','pillar',brass,x,y+h,z,h<1?.6:.42,.29,h<1?.6:.42,'edged');
    part(ctx,'post','block',basalt,x+.61,y+3.17,z,2.1,.26,.32,'edged');
    part(ctx,'post','block',iron,x+.52,y+2.73,z,1.26,.16,.25,'edged',0,.72);
    links(ctx,x+1.43,y+3,z,7);
    part(ctx,'gem','point',gold,x+1.43,y+1.09,z,.28,.48,.28,'light');
    halo(ctx,x+1.43,y+1.09,z,2.2);
  },

  lavaRiver(ctx,{x,z,length=12,width=4,bridgeOpening=0}){
    const len=clamp(length,2,150),w=clamp(width,1,24),y=ctx.heightAt(x,z);
    const gap=clamp(bridgeOpening,0,len)/2,n=Math.ceil(len/.75),step=len/n;
    part(ctx,'lava','block','#ed4319',x,y+.018,z,len,.04,w,'light');
    // A centered opening is optional. Set bridgeOpening to the bridge deck width.
    for(const s of [-1,1]){
      part(ctx,'current','block',gold,x,y+.043,z+s*(w/2-.08),len,.014,.14,'light');
      for(let i=0;i<n;i++){
        const d=(i+.5)*step-len/2;
        const a=Math.max(gap,i*step),b=Math.min(len/2,(i+1)*step);
        if(b>a)solid(ctx,x+s*(a+b)/2,z,b-a,w);
        if(Math.abs(d)<gap)continue;
        part(ctx,'bank','pillar',i%2?iron:basalt,x+d,y+.02,z+s*w/2,step*.66,.21+.21*Math.cos(i*7),.32,'edged',i);
        if(i%3===0)halo(ctx,x+d,y+.16,z+s*w/2,2.65);
      }
    }
    // Eddy lines and a scattering of cooling crust near either bank.
    for(let i=0;i<n;i++){
      const u=x-len/2+step*(i+.5),side=i%2?1:-1;
      if(Math.abs(u-x)<gap)continue;
      for(let j=0;j<2;j++){
        const v=z+side*w*(.32+.05*Math.sin(i*4)+.06*j);
        part(ctx,'current','lump',j?gold:'#ff8b17',u,y+.055,v,step*.85,.013,.092,'light',.24*Math.sin(i));
      }
      if(i%3)part(ctx,'bank','lump',i%2?basalt:iron,u,y+.05,z+side*w*.405,.23,.085,.18,'stone',i);
    }
    const colors=Array.from({length:3*n},(_,i)=>[gold,'#ff8d1a','#ba2730'][i%3]);
    moving(ctx,'lump','light',colors,(o,i,t)=>{
      const f=(i*.618+t*(1.5+i%3*.2)/len)%1;
      o.position.set(x+len*(f-.5),y+.05+i%3*.006,z+(.38*w)*Math.cos(i*5+t*.4));
      o.scale.set(Math.min(.68,len*Math.min(f,1-f)),.006,.08+.09*Math.sin(i*3)**2);
      o.rotation.y=.16*Math.sin(i+t);
    },'current');
  },

  basaltBridge(ctx,{x,z,length=6,width=3.6}){
    const y=ctx.heightAt(x,z),len=clamp(length,2,30),w=clamp(width,2,12),n=Math.ceil(len/.72);
    for(let i=0;i<n;i++){
      const v=z+len*((i+.5)/n-.5);
      part(ctx,'deck','block',i%2?'#69516b':'#876375',x,y+.025,v,w,.13,len/n-.02,'edged');
      for(const side of [-1,1]){
        part(ctx,'trim','block',brass,x+side*(w/2-.36),y+.098,v,.072,.015,len/n-.02);
        part(ctx,'deck','block',iron,x+side*w*.23,y+.095,v,.03,.012,len/n-.02);
      }
      part(ctx,'runes','point',gold,x,y+.105,v,.21,.015,.24,'light');
      for(const s of [-1,1]){
        const u=x+s*w/2;
        solid(ctx,u,v,.32,len/n);
        part(ctx,'curb','block',iron,u,y+.22,v,.35,.43,len/n,'edged');
        part(ctx,'trim','block',brass,u,y+.45,v,.39,.08,len/n-.04);
        if(!i||i===n-1){
          part(ctx,'curb','pillar',basalt,u,y+.52,v,.32,1,.32,'edged');
          part(ctx,'runes','point',gold,u,y+1.16,v,.24,.45,.24,'light');
          halo(ctx,u,y+1.17,v,2.28);
        }
      }
    }
  },

  forgeChimney(ctx,{x,z}){
    const y=ctx.heightAt(x,z);
    ctx.circles.push({x,z,r:1.65});
    for(let i=0;i<7;i++){
      const r=1.62-i*.105;
      part(ctx,'brick','pillar',i%2?basalt:iron,x,y+.45+i*.88,z,r,.91,r,'edged');
      part(ctx,'bands','pillar',i%3?metalBand:brass,x,y+.82+i*.88,z,r+.06,.16,r+.06);
    }
    for(let i=0;i<8;i++){
      const a=i*tau/8,u=Math.sin(a),v=Math.cos(a);
      // Fluted foot, hot firebox slits and rivets along the top collar.
      part(ctx,'brick','pillar',violet,x+u*1.35,y+.64,z+v*1.35,.34,1.33,.34,'edged',a);
      part(ctx,'fire','block',ember,x+u*1.36,y+2.15,z+v*1.36,.13,1.27,.09,'light',a);
      part(ctx,'bands','ball',gold,x+u*1.32,y+6.98,z+v*1.32,.094,.094,.094);
      part(ctx,'grate','block',iron,x+u*1.07,y+6.38,z+v*1.07,.22,1.29,.26,'edged',a);
      part(ctx,'fire','shard',i%2?gold:ember,x+.52*u,y+6.86,z+.52*v,.37,1+.63*Math.sin(i*2),.37,'light',a,-.18);
    }
    part(ctx,'fire','disc',ember,x,y+6.42,z,.99,1.17,.99,'light');
    part(ctx,'bands','pillar',brass,x,y+6.98,z,1.39,.25,1.39,'edged');
    halo(ctx,x,y+7.09,z+.56,6.2);
    sparks(ctx,x,y+7,z,1.43);
    moving(ctx,'lump','glass',Array(7).fill('#b592b5'),(o,i,t)=>{
      const f=(i/7+t*.24)%1;
      o.position.set(x+2.25*f*f,y+7.53+4.7*f,z+.24*Math.sin(i+t));
      o.rotation.y=t*.44+i;
      o.scale.setScalar((.46+f)*Math.sin(Math.PI*f));
    },'smoke','chimney');
  }
};
