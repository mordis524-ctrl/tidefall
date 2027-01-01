// WHAT THE QUESTS PUT INTO THE WORLD: the light over a person's head, the glow at their feet, the flecks that lead the way, the ring at a
// place he should go to. Looks only; js/quests/world.js decides who gets what. Colors: js/data/questLook.js.
import * as THREE from 'three';
import {LIGHTS,MARK,TRAIL} from '../data/questLook.js';
import {seeded,stroke} from './paint.js';
import {SIGNS,shopSign} from '../smith/sign.js';
import {NEW} from '../data/newLooks.js';import {SPARK,sparkArt,sparkPool,createSpark} from './spark.js';   // BLUE SPARK

const INK='#07122e',tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
const flat=(map,o)=>new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,toneMapped:false,fog:false,...o});
function halo(g,x,y,r,color,a){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,color+a);q.addColorStop(.4,color+'55');q.addColorStop(1,color+'00');g.fillStyle=q;g.fillRect(0,0,256,256);}
// ONE WORLD (docs/ONE_WORLD.md): the same signs in every land. A gold star = a story or the next step of one, a bubble = something new to say,
// a sea blue sign with a trade on it = the shop (js/smith/townFolk.js). A lantern only means a finished story in the journal.
function lanternArt(g,c){
  halo(g,128,140,118,c.mid,'cc');g.lineJoin='round';g.lineCap='round';
  const body=new Path2D('M88 96Q128 84 168 96Q190 142 158 190Q128 200 98 190Q66 142 88 96Z'),cap=new Path2D('M80 98Q128 40 176 98Q128 82 80 98Z'),foot=new Path2D('M98 188Q128 200 158 188L150 206Q128 214 106 206Z'),ring=new Path2D('M128 66C112 66 112 40 128 40C144 40 144 66 128 66Z');
  g.strokeStyle=INK;g.lineWidth=17;for(const p of [body,cap,foot,ring])g.stroke(p);
  const l=g.createRadialGradient(128,152,4,128,146,62);l.addColorStop(0,'#fff8d8');l.addColorStop(.22,c.core);l.addColorStop(.6,c.mid);l.addColorStop(1,c.deep);g.fillStyle=l;g.fill(body);
  g.save();g.clip(body);g.strokeStyle=c.deep;g.globalAlpha=.55;g.lineWidth=4;g.stroke(new Path2D('M112 88Q96 142 114 200M144 88Q160 142 142 200'));g.restore();
  g.fillStyle='#177f8a';g.fill(cap);g.fill(foot);g.strokeStyle='#8ff0e2';g.lineWidth=4;g.stroke(new Path2D('M92 88Q126 54 150 74'));g.strokeStyle='#ffe2a0';g.lineWidth=7;g.stroke(ring);
  g.fillStyle='#fffdf0';g.fill(new Path2D('M128 184C112 184 112 168 122 156C123 164 129 164 129 150C143 162 146 184 128 184Z'));
}
function starArt(g,c){
  halo(g,128,132,120,c.mid,'cc');g.lineJoin='round';
  const at=(R,k=.47)=>{const p=new Path2D();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?R*k:R;p[i?'lineTo':'moveTo'](128+Math.sin(a)*r,136-Math.cos(a)*r);}p.closePath();return p;},body=at(74);
  g.strokeStyle=INK;g.lineWidth=30;g.stroke(body);g.strokeStyle=c.deep;g.lineWidth=13;g.stroke(body);
  const l=g.createLinearGradient(96,66,158,206);l.addColorStop(0,'#fffbe0');l.addColorStop(.3,c.core);l.addColorStop(.68,c.mid);l.addColorStop(1,c.deep);g.fillStyle=l;g.strokeStyle=c.mid;g.lineWidth=7;g.fill(body);g.stroke(body);
  // five painted folds, so it is a thick little thing and not a sticker
  g.save();g.clip(body);g.globalAlpha=.34;for(let i=0;i<5;i++){const a=i*Math.PI*.4,b=a+Math.PI/5;g.fillStyle=c.deep;g.beginPath();g.moveTo(128,136);g.lineTo(128+Math.sin(a)*82,136-Math.cos(a)*82);g.lineTo(128+Math.sin(b)*38,136-Math.cos(b)*38);g.fill();}g.restore();
  g.strokeStyle='#fffdf0';g.lineWidth=7;g.lineCap='round';g.stroke(new Path2D('M112 98L124 74M84 118L104 116'));
}
function bubbleArt(g,c){
  halo(g,128,128,116,c.mid,'cc');g.lineJoin='round';g.lineCap='round';
  const b=new Path2D('M128 62C168 62 194 88 194 122C194 158 166 180 132 180C126 190 114 200 98 204C104 194 106 186 104 176C78 168 62 148 62 122C62 88 88 62 128 62Z');
  g.strokeStyle=INK;g.lineWidth=17;g.stroke(b);const l=g.createLinearGradient(90,60,160,190);l.addColorStop(0,c.core);l.addColorStop(.45,c.mid);l.addColorStop(1,c.deep);g.fillStyle=l;g.fill(b);
  g.strokeStyle='#ffffffcc';g.lineWidth=6;g.stroke(new Path2D('M82 112Q88 84 116 78'));
g.fillStyle=INK;for(const [x,y] of [[98,126],[128,120],[158,126]]){g.beginPath();g.arc(x,y,9.5,0,7);g.fill();}g.fillStyle='#fff';for(const [x,y] of [[98,126],[128,120],[158,126]]){g.beginPath();g.arc(x-2,y-3,3,0,7);g.fill();}
}
// something new at this person's shop: the same round sign as over the blacksmith in town (js/smith/sign.js)
const signArt=trade=>g=>{g.save();g.translate(128,132);g.scale(.84,.84);shopSign(g,SIGNS[trade]);g.restore();};
const ART={gold:NEW.blueSpark?sparkArt:starArt,step:NEW.blueSpark?sparkArt:starArt,done:lanternArt,blue:bubbleArt,smith:signArt('smith'),gambler:signArt('gambler'),stones:signArt('stones'),wares:signArt('wares')},kept={};
// The same drawing for the page (the big moments).
export function lightPicture(kind){const c=document.createElement('canvas');c.width=c.height=256;ART[kind](c.getContext('2d'),LIGHTS[kind]);return c;}
const mark=k=>kept[k]??=tex(256,256,g=>ART[k](g,LIGHTS[k]));
const pool=k=>kept['pool'+k]??=tex(128,128,g=>{const q=g.createRadialGradient(64,64,6,64,64,62);const c=NEW.blueSpark&&sparkPool(k)||LIGHTS[k].mid;q.addColorStop(0,c+'cc');q.addColorStop(.55,c+'55');q.addColorStop(1,c+'00');g.fillStyle=q;g.fillRect(0,0,128,128);});

// The light of one person: show('gold'|'blue'|'step'|a trade of js/smith/sign.js|null), then update(dt, [x,y,z], share 0..1 by distance)
export function personLight(scene){
  const m=new THREE.SpriteMaterial({transparent:true,depthWrite:false,toneMapped:false,fog:false,opacity:0}),s=new THREE.Sprite(m);s.renderOrder=6;
  const f=new THREE.Mesh(new THREE.PlaneGeometry(2.9,2.9).rotateX(-Math.PI/2),flat(null,{opacity:0,blending:THREE.AdditiveBlending}));f.renderOrder=2;
  const spark=NEW.blueSpark?createSpark(scene):null;let kind=null,shown=0,t=Math.random()*9,pop=0;s.visible=f.visible=false;s.userData.ui=f.userData.ui=true;scene.add(s,f);
  return {
    get kind(){return kind;},
    show(k){if(k===kind)return;if(k){m.map=mark(k);m.needsUpdate=true;f.material.map=pool(k);f.material.needsUpdate=true;pop=1;}kind=k;},
    update(dt,[x,y,z],share=1,quiet=false,tall=1,grow=1){
      t+=dt;pop=Math.max(0,pop-dt*2.2);shown+=((kind&&!quiet?share:0)-shown)*(1-Math.exp(-dt*7));
      s.visible=f.visible=shown>.01;const blue=spark&&!!sparkPool(kind||spark.kind);if(spark){spark.show(blue&&s.visible?kind||spark.kind:null);if(blue)s.visible=false;}if(!f.visible)return;
      const big=LIGHTS.size*grow*(1+Math.sin(pop*Math.PI)*.35);if(blue)spark.update(t,x,y+LIGHTS.height*tall+Math.sin(t*1.9)*.06,z,grow*(1+Math.sin(pop*Math.PI)*.35),shown);s.scale.set(big,big,1);s.position.set(x,y+LIGHTS.height*tall+Math.sin(t*1.9)*.08,z);m.rotation=Math.sin(t*1.3)*.07;m.opacity=shown;
      f.position.set(x,y+.05,z);f.material.opacity=shown*(.62+.12*Math.sin(t*2.4));
    },
    dispose(){spark?.dispose();s.removeFromParent();f.removeFromParent();m.dispose();f.geometry.dispose();f.material.dispose();}
  };
}

// The flecks of light on the ground that drift toward the next step.
export function trail(scene){
  const map=tex(96,128,g=>{                                             // a petal of light, tip forward (up in the picture)
    const p=new Path2D('M48 6C62 34 78 56 78 82C78 104 65 120 48 120C31 120 18 104 18 82C18 56 34 34 48 6Z');
    g.lineJoin='round';g.strokeStyle='#5a1f2c';g.lineWidth=7;g.stroke(p);const l=g.createLinearGradient(0,6,0,122);l.addColorStop(0,'#fffdf0');l.addColorStop(.45,TRAIL.color);l.addColorStop(1,TRAIL.edge);g.fillStyle=l;g.fill(p);g.shadowBlur=0;
    g.globalCompositeOperation='destination-out';g.fillStyle='#000c';g.fill(new Path2D('M48 74C55 88 60 96 60 104C60 114 55 121 48 121C41 121 36 114 36 104C36 96 41 88 48 74Z'));});
  const mat=flat(map,{side:THREE.DoubleSide}),geo=new THREE.PlaneGeometry(TRAIL.size,TRAIL.size*1.33).rotateX(-Math.PI/2),bits=[];
  for(let i=0;i<TRAIL.count;i++){const b=new THREE.Mesh(geo,mat.clone());b.visible=false;b.renderOrder=3;b.userData.ui=true;scene.add(b);bits.push(b);}
  let flow=0,strong=0;
  return {
    wake(){strong=TRAIL.show;},
    // path = the way as flat points, hero first
    update(dt,path,place,on){
      flow=(flow+dt*.75)%1;strong=Math.max(0,strong-dt);
      const glow=!on||!path?0:.6+.4*Math.min(1,strong/1.5);let seg=0,used=0,total=0;const lens=path?path.slice(1).map((p,i)=>Math.hypot(p[0]-path[i][0],p[1]-path[i][1])):[];for(const l of lens)total+=l;
      bits.forEach((b,i)=>{
        const d=TRAIL.first+(i+flow)*TRAIL.every;if(!glow||d>total-.9){b.visible=false;return;}
        while(seg<lens.length-1&&used+lens[seg]<d)used+=lens[seg++];
        const a=path[seg],c=path[seg+1],k=Math.min(1,(d-used)/(lens[seg]||1)),x=a[0]+(c[0]-a[0])*k,z=a[1]+(c[1]-a[1])*k,ang=Math.atan2(c[0]-a[0],c[1]-a[1]),p=place(x,z);
        const far=(i+flow)/TRAIL.count,edge=Math.min(1,(i+flow)*1.2)*Math.min(1,(1-far)*2.2),sway=Math.sin(d*1.6)*.13;
        b.visible=true;b.position.set(p[0]+Math.cos(ang)*sway,p[1]+.07,p[2]-Math.sin(ang)*sway);b.rotation.y=ang+Math.PI;b.scale.setScalar(.9+.25*Math.sin((d-flow)*2.1));b.material.opacity=edge*glow;
      });
    },
    dispose(){for(const b of bits){b.removeFromParent();b.material.dispose();}geo.dispose();map.dispose();}
  };
}
// The ring of brushwork at a place to go to, with a little light rising out of it.
export function placeMark(scene){
  const ring=tex(256,256,g=>{const r=seeded('ring');g.translate(128,128);for(let i=0;i<26;i++){const a=i/26*Math.PI*2,b=a+.42+r()*.2,R=92+r()*8;stroke(g,r,[Math.cos(a)*R,Math.sin(a)*R],[Math.cos(b)*R,Math.sin(b)*R],15,i%3?MARK.color:MARK.edge,.55,-7);}});
  const beam=tex(64,128,g=>{const l=g.createLinearGradient(0,0,0,128);l.addColorStop(0,MARK.color+'00');l.addColorStop(1,MARK.color+'99');g.fillStyle=l;g.fillRect(0,0,64,128);g.globalCompositeOperation='destination-in';const s=g.createLinearGradient(0,0,64,0);s.addColorStop(0,'#0000');s.addColorStop(.5,'#000');s.addColorStop(1,'#0000');g.fillStyle=s;g.fillRect(0,0,64,128);});
  const a=new THREE.Mesh(new THREE.PlaneGeometry(MARK.radius*2.7,MARK.radius*2.7).rotateX(-Math.PI/2),flat(ring,{opacity:0})),b=new THREE.Sprite(new THREE.SpriteMaterial({map:beam,transparent:true,depthWrite:false,toneMapped:false,fog:false,opacity:0,blending:THREE.AdditiveBlending}));
  b.scale.set(2.3,3.4,1);b.center.set(.5,0);a.renderOrder=3;b.renderOrder=5;a.userData.ui=b.userData.ui=true;scene.add(a,b);let k=0,t=0;
  return {update(dt,at){t+=dt;k+=((at?1:0)-k)*(1-Math.exp(-dt*5));a.visible=b.visible=k>.01;if(at){a.position.set(at[0],at[1]+.06,at[2]);b.position.set(at[0],at[1]+.05,at[2]);}a.rotation.y=t*.25;a.material.opacity=k*.95;b.material.opacity=k*(.5+.15*Math.sin(t*2));},
    dispose(){a.removeFromParent();b.removeFromParent();}};
}
