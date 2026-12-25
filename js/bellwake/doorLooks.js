import * as T from 'three';
import {paint as p} from '../zones/bellwake.js';
import {carve,finish,sculpture} from './carve.js';
import {drawIcon} from '../ui/icons.js';

function paint(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'));
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map;
}
function veil({light,stone:c,icon}){
  return paint(256,320,g=>{
    g.beginPath();g.arc(128,128,124,Math.PI,2*Math.PI);g.lineTo(252,320);g.lineTo(4,320);g.closePath();
    const pool=g.createRadialGradient(128,191,16,128,191,180);
    [c[0],c[1],c[2],light,p.foam].forEach((v,i)=>pool.addColorStop([0,.59,.79,.93,1][i],v));
    g.fillStyle=pool;g.fill();g.clip();
    for(let i=0;i<5;i++){
      const r=119-i*6;
      g.beginPath();g.moveTo(128-r,320);g.arc(128,128,r,Math.PI,Math.PI*2);g.lineTo(128+r,320);
      g.strokeStyle=light;g.lineWidth=i?2:9;g.globalAlpha=1-i*.19;g.stroke();
    }
    for(let i=0;i<52;i++){
      g.globalAlpha=.18+(i%7)*.11;g.fillStyle=p.foam;
      g.fillRect(10+(i*71)%234,30+(i*31)%282,2,2+i%5);
    }
    g.globalAlpha=1;
    drawIcon(g,icon,{x:128,y:139,size:114,ink:p.foam,halo:c[0],haloWidth:8,glow:light,glowBlur:20,tint:1});
  });
}

// All masonry, trophies and planted detail bake down to one draw per gate.
function masonry({stone:c,style,light,accent}){
  const frost=style==='frost',forge=style==='forge';
  return sculpture((o,line,lamp,r)=>{
    for(const side of [-1,1]){
      const x=side*2.91;
      for(let i=0;i<5;i++){
        o('box',c[0],x,.32+i*.66,0,1.61,.67,1.75);
        o('box',c[1+Math.floor(i/2)],x,.36+i*.66,.06,1.55,.57,1.81);
        o('box',c[3],x,.6+i*.66,.98,1.5,.07,.06);
      }
      o('box','+'+light,side*2.15,1.66,.96,.09,3.32,.11);
      for(let j=0;j<12;j++){
        const u=side*(3+r()*2.72),v=r()*2.56-1.2,h=1+r()*1.9;
        o('bud',c[1+j%2],u,.21,v,.55+r()*.7,h*.51,.85,0,r(),r()-.5);
        if(frost){
          o('gem',j%3?c[3]:accent,u,h*.71,v,.38,h,.44,0,0,-side*.39);
          o('gem',c[4],u+.09,h*.72,v+.19,.15,h*.79,.24,0,0,-side*.39);
        }else if(forge){
          o('rod',c[0],u,h*.6,v,.54,h*1.25,.54);
          o('rod','+'+light,u,h*1.2,v,.53,.12,.53);
          o('rod',c[2],u,h*1.2+.22,v,.54,.35,.54);
        }else{
          // Branching coral and pearl-tipped fronds.
          const a=[u,.3,v+.57],b=[u+.29,h*.77,v+.64];
          line(accent,a,b,.083);line(accent,[u+.13,h*.45,v+.6],[u-.25,h*.67,v+.64],.073);
          o('puff',c[4],...b,.11);
        }
      }
      if(!forge&&!frost){
        const u=side*4.24;
        o('rod',c[1],u,2.08,-.8,1.11,4.35,1.11);
        for(let j=0;j<7;j++){
          const a=j*6.283/7;
          o('box',c[3],u+.88*Math.sin(a),4.58,-.8+.88*Math.cos(a),.56,.8,.59,0,a);
        }
        for(const y of [2.85,4.15])o('rod',c[2],u,y,-.8,1.28,.27,1.28);
        o('box',c[0],u,3.46,.32,.42,.76,.11);
        o('box','+'+light,u,3.46,.4,.18,.58,.1);
      }
      if(forge){
        const u=side*3.44;
        o('box',c[0],u,3.17,-.52,1.5,4.77,1.5);
        for(const y of [3,4,5,5.6])o('box',c[2],u,y,-.52,1.79,.24,1.79);
        for(let j=-1;j<=1;j++){
          o('box','+'+light,u+j*.34,4.46,.27,.12,.64,.08);
          o('gem','+'+accent,u+j*.32,5.92,-.52,.25,j?.58:1,.32,0,0,-j*.22);
        }
      }
    }
    // Radial voussoirs, bevels and an inset luminous rim.
    for(let j=-6;j<=6;j++){
      const a=j*Math.PI/13;
      function brick(col,r,w,h,z,d){
        o('box',col,r*Math.sin(a),3.25+r*Math.cos(a),z,w,h,d,0,0,-a);
      }
      brick(c[0],2.72,.87,1.41,0,1.71);
      brick(c[2+(j%2===0?1:0)],2.75,.655,1.32,.11,1.74);
      brick(c[4],3.33,.75,.15,.15,1.78);
      brick('+'+light,2.09,.53,.115,1,.1);
      if(frost&&j%2===0)brick(c[4],1.91,.17,.87,1.12,.25);
      if(forge&&j%2===0)brick(accent,2.73,.17,.34,1.03,.12);
    }
    o('gem',c[0],0,6.11,1,1,1.25,.34);
    o('gem',accent,0,6.11,1.19,.75,.98,.3);
    o('gem','+'+light,0,6.11,1.39,.42,.66,.23);
    // The lighthouse has a separate dark lens until discovery.
    for(const [y,radius,h,col] of [[.39,1,.8,c[0]],[1.61,.79,2.1,c[1]],[2.7,.71,.35,c[3]],[2.99,.94,.24,p.gold],[4.33,.91,.21,p.gold]]){
      o('rod',col,-5,y,1.65,radius,h,radius);
    }
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3;
      o('rod',c[0],-5+.68*Math.cos(a),3.65,1.65+.68*Math.sin(a),.055,1.22,.055);
    }
    o('cap',c[2],-5,4.83,1.65,1.07,.9,1.07);
    o('gem',p.sun,-5,5.32,1.65,.17,.32,.17);
  });
}

const rayMap=paint(256,128,g=>{
  const f=g.createLinearGradient(0,0,0,128);
  for(const [y,a] of [[0,'00'],[.18,'88'],[.5,'ff'],[.82,'88'],[1,'00']])f.addColorStop(y,p.light+a);
  g.fillStyle=f;g.fillRect(0,0,256,128);
  g.globalCompositeOperation='destination-in';
  const fade=g.createLinearGradient(0,0,256,0);
  fade.addColorStop(0,p.light);fade.addColorStop(1,p.light+'00');g.fillStyle=fade;g.fillRect(0,0,256,128);
});
const halo=paint(128,128,g=>{
  const f=g.createRadialGradient(64,64,0,64,64,64);
  f.addColorStop(0,p.light);f.addColorStop(.34,p.sun+'88');f.addColorStop(1,p.glow+'00');
  g.fillStyle=f;g.fillRect(0,0,128,128);
});
function lighthouse(root,d){
  const beacon=new T.Group();beacon.position.set(-5,3.65,1.65);root.add(beacon);
  const lens=new T.Mesh(new T.CylinderGeometry(.58,.58,1.16,12),new T.MeshBasicMaterial({toneMapped:false}));
  beacon.add(lens);
  const add={transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false};
  const flare=new T.Sprite(new T.SpriteMaterial({...add,map:halo}));beacon.add(flare);
  const plane=new T.PlaneGeometry(14,5).translate(7,0,0).rotateX(-Math.PI/2);
  const pos=plane.attributes.position;
  for(let i=0;i<pos.count;i++)if(pos.getX(i)<1)pos.setZ(i,pos.getZ(i)*.09);
  const beam=new T.Mesh(plane,new T.MeshBasicMaterial({...add,map:rayMap,side:T.DoubleSide}));
  beacon.add(beam);
  let start=null;
  return {ignite(){start=performance.now();},tick(t,on){
    beam.visible=flare.visible=on;
    lens.material.color.set(on?p.light:d.stone[0]);
    if(!on)return;
    const age=start===null?10:(performance.now()-start)/1000;
    const flash=Math.max(0,1-age/1.25);
    lens.material.color.multiplyScalar(2+flash);
    beam.rotation.y=start===null?t*.91:-1.34+age*.91+3.86*(1-flash);
    beam.material.opacity=.48+.52*flash;
    flare.scale.setScalar(3.9+flash*3+.22*Math.sin(t*4));
  }};
}

export function doorLook(d){
  const root=new T.Group(),[x,z]=d.at;
  root.name=d.name;root.position.set(x,0,z);
  const arch=masonry(d);root.add(arch);
  const curtain=new T.Mesh(new T.PlaneGeometry(4.39,5.49),new T.MeshBasicMaterial({
    map:veil(d),side:T.DoubleSide,alphaTest:.5,toneMapped:false}));
  curtain.position.set(0,2.74,.48);root.add(curtain);
  const base=new T.Mesh(carve((o,line,lamp,r)=>{
    for(const [i,radius] of [5.9,5.46,5.23,4.86].entries())
      o('disc',d.stone[[0,3,1,2][i]],0,.022+i*.011,0,radius,1,radius*.9);
    for(let i=0;i<38;i++){
      const a=i*2*Math.PI/38;
      o('box',d.stone[2+i%3],5.14*Math.sin(a),.062,4.61*Math.cos(a),.63,.06,.56,0,a);
      const u=r()*1.4+5.6;
      o('bud',i%3?d.stone[2]:d.accent,u*Math.sin(a),.015,u*.91*Math.cos(a),.09+r()*.28,.11,.16);
    }
    // Inlaid spokes leave the centre clear for the direction marks.
    for(const side of [-1,1]){
      for(let j=0;j<6;j++){
        const a=side*(.34+.2*j),u=Math.sin(a),v=Math.cos(a);
        line(d.stone[1],[1.84*u,.064,1.67*v],[4.8*u,.064,4.26*v],.025);
        o('gem',d.stone[3],3.99*u,.078,3.56*v,.14,.02,.36,0,a);
        o('gem',j%2?d.stone[4]:d.accent,3.99*u,.096,3.56*v,.067,.016,.19,0,a);
      }
    }
    for(const radius of [2.68,3.46,4.54]){
      const point=a=>[Math.sin(a)*radius,.067,Math.cos(a)*radius*.9];
      for(let j=-10;j<10;j++)line(d.stone[1],point(j*.15),point((j+1)*.15),.021);
    }
    for(const side of [-1,1])for(let i=0;i<3;i++)
      line('+'+d.light,[0,.11,i+.96],[side*.79,.11,i+1.43],.072);
  }),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}));
  root.add(base);
  const beacon=lighthouse(root,d);
  const plate=paint(512,80,g=>{
    g.textAlign='center';g.font='bold 49px Georgia';g.lineJoin='round';
    g.strokeStyle=p.ink;g.lineWidth=12;g.strokeText(d.name,256,56);
    g.fillStyle=p.light;g.fillText(d.name,256,56);
  });
  const name=new T.Sprite(new T.SpriteMaterial({map:plate,depthTest:false,depthWrite:false,toneMapped:false}));
  name.scale.set(7.8,1.22,1);name.position.set(0,7.6,1.05);name.renderOrder=5;root.add(name);
  // Two bronze-bound leaves in front of the light while a story keeps this door shut. They sink into the ground when it opens.
  let leaves=null,sunk=0,shut=false,last=0;
  function makeLeaves(){
    leaves=new T.Mesh(carve(o=>{
      for(let i=-4;i<=4;i++){const a=i*.47,h=3.2+Math.sqrt(Math.max(0,2.12**2-a*a));o('box',d.stone[i%2?1:2],a,h/2,0,.45,h,.22);o('box',d.stone[0],a+.235,h/2,.02,.04,h,.24);}
      for(const y of [.9,3.1]){o('box',p.gold,0,y,.14,4.2,.3,.12);for(let i=-4;i<=4;i++)o('gem',d.accent,i*.47,y,.23,.1,.1,.06);}
      for(const s of [-1,1]){o('hoop',p.gold,s*.42,2.05,.26,.24,.24,.24);o('gem',p.gold,s*.42,2.32,.24,.12,.14,.08);}
    }),finish);leaves.position.set(0,0,.72);leaves.castShadow=leaves.receiveShadow=true;leaves.userData.painted=true;root.add(leaves);
  }
  return {root,ignite:beacon.ignite,shut(yes){if(yes===shut)return;shut=yes;if(yes&&!leaves)makeLeaves();},update(t,on,dx,dz){
    beacon.tick(t,on);
    if(leaves){const dt=Math.min(.1,Math.max(0,t-last));sunk+=((shut?0:1)-sunk)*(1-Math.exp(-dt*2.2));leaves.position.y=-6*sunk*sunk;leaves.visible=sunk<.97;}last=t;
    // Keep the hero visible when approaching from behind the arch.
    curtain.visible=dz>=0||Math.abs(dx)>3;
    name.visible=dz>-3&&dz<20&&Math.abs(dx)<17;
    curtain.material.color.setScalar(1.23+.21*Math.sin(2.2*t));
  }};
}
