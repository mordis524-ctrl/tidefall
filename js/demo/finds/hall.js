// DEMO: the hall under the sea that you see in the well (js/demo/finds/well.js): a dining room with one long table, all laid but for one name.
// Big flat things (floor, rug, cloth, window) are painted pictures with their light already in them; the rest is molded and toon-lit.
import * as T from 'three';
import {mold,crowd,shape,halo,light} from './tools.js';
import {stream} from '../../zones/bellwake.js';

const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};
const wash=(g,x,y,r,c,a)=>{const f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c+Math.round(a*255).toString(16).padStart(2,'0'));f.addColorStop(1,c+'00');g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r);};
const picture=(map,o={})=>new T.MeshBasicMaterial({map,...o});
const wave=(g,y,w,a,l)=>{g.beginPath();for(let x=-l;x<=w+l;x+=4)g[x===-l?'moveTo':'lineTo'](x,y+Math.sin(x/l*6.283)*a);g.stroke();};

// boards, worn along their edges, with the light of the candles lying in the middle
const floorArt=()=>canvas(1024,1024,(g,w,h)=>{
  const R=stream(5),n=16,bw=w/n;
  for(let i=0;i<n;i++){let y=-R()*260;while(y<h){const l=210+R()*230,c=['#274a7c','#2c5688','#234272','#316092','#2a4f86'][Math.floor(R()*5)];g.fillStyle=c;g.fillRect(i*bw,y,bw,l);
    for(let k=0;k<9;k++){g.strokeStyle=k%2?'#1a336022':'#7fb4d822';g.lineWidth=1+R()*2;g.beginPath();const x=i*bw+R()*bw;g.moveTo(x,y);g.bezierCurveTo(x+6*R(),y+l*.3,x-6*R(),y+l*.6,x+4,y+l);g.stroke();}
    g.fillStyle='#8cc4dc55';g.fillRect(i*bw+2,y+2,bw-4,3);g.fillRect(i*bw+2,y,3,l);g.fillStyle='#10224aaa';g.fillRect(i*bw+bw-3,y,3,l);g.fillRect(i*bw,y+l-4,bw,4);g.fillStyle='#d9a860';for(const u of [9,bw-11]){g.beginPath();g.arc(i*bw+u,y+13,2.6,0,7);g.fill();}y+=l;}}
  wash(g,w/2,h*.55,430,'#ffb870',.42);wash(g,w/2,h*.55,250,'#ffd9a0',.25);
  g.fillStyle='#0a1a4466';g.fillRect(0,0,70,h);g.fillRect(w-70,0,70,h);
});
const rugArt=()=>canvas(384,1024,(g,w,h)=>{
  g.fillStyle='#6a2448';g.fillRect(0,0,w,h);const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#5a1c4acc');f.addColorStop(.45,'#9a3f5a88');f.addColorStop(1,'#6d2a50cc');g.fillStyle=f;g.fillRect(0,0,w,h);
  for(const [q,c,l] of [[12,'#b98a58',7],[30,'#2c6a80',10],[46,'#c9a47c',3]]){g.strokeStyle=c;g.lineWidth=l;g.strokeRect(q,q,w-2*q,h-2*q);}
  g.lineCap='round';for(let y=100;y<h-80;y+=46){g.strokeStyle='#c9988c';g.lineWidth=3;for(const s of [-1,1])for(let k=0;k<5;k++){g.beginPath();g.arc(w/2+s*(24+k*27),y+(k%2)*20,13,Math.PI,0);g.stroke();}g.fillStyle='#c9a47c';g.beginPath();g.arc(w/2,y+10,5,0,7);g.fill();}
  for(let y=0;y<h;y+=5){g.fillStyle=y%10?'#ffffff09':'#0000000d';g.fillRect(0,y,w,3);}
});
// the cloth: folds, an embroidered border, crumbs of warm light under every candle
const clothArt=()=>canvas(256,1024,(g,w,h)=>{
  g.fillStyle='#d9c4c6';g.fillRect(0,0,w,h);const f=g.createLinearGradient(0,0,w,0);f.addColorStop(0,'#8f7fb066');f.addColorStop(.5,'#ffe9c833');f.addColorStop(1,'#8f7fb077');g.fillStyle=f;g.fillRect(0,0,w,h);
  for(let i=0;i<7;i++)wash(g,w/2,h*(.08+i*.145),95,'#ffc890',.35);
  g.fillStyle='#b8486a';g.fillRect(w*.38,0,w*.24,h);g.fillStyle='#d9705f55';g.fillRect(w*.42,0,w*.16,h);g.strokeStyle='#f7d79a';g.lineWidth=3;for(const x of [.4,.6]){g.save();g.translate(w*x,0);g.rotate(Math.PI/2);wave(g,0,h,4,34);g.restore();}
  g.strokeStyle='#3f8fa4';g.lineWidth=4;g.strokeRect(9,9,w-18,h-18);g.fillStyle='#c25a7a';for(let y=30;y<h;y+=42)for(const x of [20,w-20]){g.beginPath();g.arc(x,y,4,0,7);g.fill();}
});
const hemArt=()=>canvas(512,128,(g,w,h)=>{
  const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#cdb8c4');f.addColorStop(1,'#8f7cae');g.fillStyle=f;g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,h*.8);for(let i=8;i>0;i--)g.arc((i-.5)*w/8,h*.78,w/16,0,Math.PI);g.closePath();g.fill();
  for(let i=0;i<8;i++){const x=(i+.5)*w/8;const q=g.createLinearGradient(x-34,0,x+34,0);q.addColorStop(0,'#4a3a8055');q.addColorStop(.5,'#fff0d044');q.addColorStop(1,'#4a3a8055');g.fillStyle=q;g.fillRect(x-32,0,64,h*.78);g.fillStyle='#c25a7a';g.beginPath();g.arc(x,h*.72,8,0,7);g.fill();g.fillStyle='#f7d79a';g.beginPath();g.arc(x,h*.72,3.5,0,7);g.fill();}
  g.strokeStyle='#3f8fa4';g.lineWidth=4;wave(g,h*.52,w,3,64);
});
// the sea outside: light from above, hills of coral, weed
const seaArt=()=>canvas(768,640,(g,w,h)=>{
  const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#a8f0e0');f.addColorStop(.3,'#4fb8c4');f.addColorStop(.75,'#2470a0');f.addColorStop(1,'#1c4a86');g.fillStyle=f;g.fillRect(0,0,w,h);
  for(let i=0;i<9;i++){g.fillStyle='#eafff018';g.beginPath();const x=60+i*84;g.moveTo(x,0);g.lineTo(x+36+i%3*14,0);g.lineTo(x-70+i%3*20,h);g.lineTo(x-170,h);g.fill();}
  const R=stream(9);for(const [y,c] of [[.68,'#3a86a8'],[.78,'#2c6694'],[.88,'#235080']]){g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=16)g.lineTo(x,h*y+Math.sin(x*.012+y*30)*26+Math.sin(x*.05)*7);g.lineTo(w,h);g.fill();
    g.strokeStyle=c;g.lineCap='round';for(let i=0;i<14;i++){const x=R()*w,b=h*y+26,t=50+R()*90;g.lineWidth=6+R()*8;for(const k of [-1,0,1]){g.beginPath();g.moveTo(x,b);g.quadraticCurveTo(x+k*6,b-t*.6,x+k*t*.36,b-t*(1-.2*Math.abs(k)));g.stroke();}}}
});
const wallArt=()=>canvas(512,512,(g,w,h)=>{
  g.fillStyle='#2a5a86';g.fillRect(0,0,w,h);const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#16316088');f.addColorStop(1,'#3f8fa055');g.fillStyle=f;g.fillRect(0,0,w,h);
  g.lineWidth=4;for(let j=0;j<6;j++)for(let i=0;i<8;i++){const x=(i+(j%2)*.5)*64+16,y=j*56+30;g.strokeStyle='#5fa8b866';for(let k=0;k<3;k++){g.beginPath();g.arc(x,y,24-k*8,Math.PI,0);g.stroke();}}
  g.fillStyle='#6d3f58';g.fillRect(0,h*.68,w,h*.32);g.fillStyle='#d9a860';g.fillRect(0,h*.665,w,12);g.fillStyle='#543050';for(let i=0;i<4;i++)g.fillRect(i*128+14,h*.74,100,h*.2);g.fillStyle='#8f5a68';for(let i=0;i<4;i++){g.fillRect(i*128+20,h*.755,88,5);g.fillRect(i*128+20,h*.755,5,h*.17);}
});
// a card with a line for a name, begun and given up twice
const cardArt=()=>canvas(320,240,(g,w,h)=>{
  g.fillStyle='#c98a3c';g.fillRect(0,0,w,h);g.fillStyle='#ffe2a8';g.fillRect(8,8,w-16,h-16);g.fillStyle='#fff6e2';g.fillRect(16,16,w-32,h-32);g.strokeStyle='#c25a7a';g.lineWidth=3;g.strokeRect(25,25,w-50,h-50);
  const write=()=>{g.fillStyle='#4a2446';g.textAlign='center';g.textBaseline='middle';g.font='700 142px Fraunces, Georgia, serif';g.fillText('?',w/2,h*.45);g.fillStyle='#8f6a8c';for(let i=0;i<9;i++)g.fillRect(56+i*24,h*.8,14,5);};write();return write;
});

const WOOD=[['#7a2f4c','#e08a8c'],['#24607e','#8ccfd6'],['#8f5426','#f0bf78'],['#553a80','#b9a0dc'],['#2f6b52','#a4cf8c']],SEAT=[['#d99a4a','#ffe0a0'],['#c24a6a','#ffb0b4'],['#2f8a94','#a8ece0'],['#d9704a','#ffc49a'],['#7a4a9a','#d8b0ec']];
// one chair, turned and carved: a shell, a ladder or a hoop for a back. s = which way its back stands
function chair({put,limb,lathe,tube,round},x,z,s,i,k=1){
  const w=WOOD[i%5],c=SEAT[i%5],h=[1.35,1.6,1.2][i%3],B=x+s*.42;
  for(const [u,v] of [[-.36,-.34],[.36,-.34],[-.36,.34],[.36,.34]])lathe(w,[[.05,0],[.075,.05],[.04,.12],[.065,.3],[.045,.4],[.07,.52],[.06,.6]],x+u,0,z+v,k,10);
  put('box',w,x,.62,z,.88,.08,.86);round(c,[[.38,0],[.44,.07],[.36,.15],[0,.17]],x,.66,z,1,20);put('bead','#ffe9a0',x,.84,z,.035);for(const [u,v] of [[-.36,-.36],[.36,-.36],[-.36,.36],[.36,.36]]){put('bead','#f7d79a',x+u*1.08,.64,z+v*1.08,.045);limb('#f7d79a',[x+u*1.08,.62,z+v*1.08],[x+u*1.08,.48,z+v*1.08],.022,.034);}
  const post=v=>tube(w,[[B,.6,z+v],[B+s*.03,1.0,z+v*1.04],[B+s*.12,.66+h,z+v*.96]],.05,14,8);post(-.38);post(.38);
  if(i%3===0){for(let j=0;j<7;j++){const a=(j-3)*.36;limb(j%2?w:[w[1],'#fff0dc'],[B+s*.02,.8,z],[B+s*.12,.8+Math.cos(a)*(h-.05),z+Math.sin(a)*.62],.06,.13);}put('ball',c,B,.84,z,.09,.13,.17);}
  else if(i%3===1){for(let j=0;j<4;j++)put('box',j===3?[w[1],'#fff0dc']:w,B+s*(.03+j*.022),.95+j*.36,z,.05,.17,.72);tube(['#d9a860','#ffe9a0'],[[B+s*.12,.66+h,z-.4],[B+s*.14,.86+h,z],[B+s*.12,.66+h,z+.4]],.05,14,8);}
  else{tube(w,[[B,.9,z-.4],[B+s*.07,.62+h,z-.42],[B+s*.12,.98+h,z],[B+s*.07,.62+h,z+.42],[B,.9,z+.4]],.055,22,8);for(let j=-2;j<=2;j++)limb(w,[B+s*.01,.7,z+j*.13],[B+s*.1,.86+h-Math.abs(j)*.09,z+j*.14],.026);put('ball',c,B+s*.05,1.25,z,.05,.17,.17);}
  put('ball',['#d9a860','#ffe9a0'],B+s*.13,.7+h+(i%3?.18:.0),z+(i%3?0:.38),.07);if(i%3===0)put('ball',['#d9a860','#ffe9a0'],B+s*.13,.7+h,z-.38,.07);
}
export function makeHall(){
  const root=new T.Group();root.name='far';
  const plane=(w,h,mat,x,y,z,rx=0,ry=0)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),mat);m.position.set(x,y,z);m.rotation.set(rx,ry,0);root.add(m);return m;};
  const flat=-Math.PI/2;
  plane(17,30,picture(floorArt()),0,0,-1,flat);plane(5.8,19,picture(rugArt()),0,.02,-.6,flat);
  plane(12,10,picture(seaArt(),{fog:false}),0,4.6,-16);
  const wall=wallArt();wall.wrapS=wall.wrapT=T.RepeatWrapping;const paper=picture(wall);for(const s of [-1,1])plane(30,9,paper,s*8.4,4.5,-1,0,-s*Math.PI/2);
  for(const s of [-1,1])plane(4.6,9,paper,s*6.1,4.5,-12.6);
  // ---- wood and stone ----
  const room=mold(k=>{
    const {put,limb,lathe,tube,round,taper,r}=k,GOLD=['#c98a3c','#ffe39a'],TIMBER=['#5d3450','#b9788a'];
    // the window: three tall lights under one round head
    for(const x of [-3.9,-1.3,1.3,3.9]){limb(TIMBER,[x,0,-12.5],[x,Math.abs(x)>2?6.0:7.6,-12.5],.17,.14);for(const y of [1.3,3.4,5.4])put('ball',GOLD,x,y,-12.42,.23,.12,.2);}
    tube(TIMBER,[[-3.9,5.8,-12.5],[-3.2,7.6,-12.5],[0,8.9,-12.5],[3.2,7.6,-12.5],[3.9,5.8,-12.5]],.2,30,10);for(const y of [3.4,5.6])limb(TIMBER,[-3.9,y,-12.5],[3.9,y,-12.5],.08);put('box',TIMBER,0,1.0,-12.4,8.4,.3,.8);put('box',GOLD,0,1.18,-12.1,8.5,.07,.14);
    // pots on the sill
    for(const [x,c] of [[-3,['#ff8fa4','#ffe0e6']],[2.9,['#ffb86a','#fff0c0']],[3.5,['#8fdcc0','#e0fff0']]]){lathe(['#24607e','#8ccfd6'],[[.2,0],[.27,.3],[.3,.34],[0,.34]],x,1.2,-12.2,1,14);for(let i=0;i<6;i++){const a=i*2.4;taper([c[0],c[1]],[[x,1.5,-12.2],[x+Math.sin(a)*.16,1.8,-12.2],[x+Math.sin(a)*.38,2.05+.1*(i%3),-12.2+Math.cos(a)*.2]],.05,.09,8,8);}}
    // columns: twisted, with coral at the foot
    for(const s of [-1,1])for(let i=0;i<4;i++){const x=s*6.4,z=-10+i*5.2;round(['#2f5a86','#7fb0c4'],[[.85,0],[.88,.24],[.62,.36],[.66,.6],[.46,.8]],x,0,z,1,18);limb(['#3a6a94','#8fc0cc'],[x,.7,z],[x,6.6,z],.42,.36);for(let j=0;j<3;j++){const p=[];for(let q=0;q<=16;q++){const a=q*.55+j*2.094;p.push([x+Math.sin(a)*.42,.8+q*.36,z+Math.cos(a)*.42]);}tube(['#24507e','#6fa4bc'],p,.075,40,6);}
      round(['#7fb0c4','#d9f0e6'],[[.4,0],[.5,.14],[.85,.55],[.9,.72],[0,.74]],x,6.5,z,1,18);put('ring',GOLD,x,6.5,z,.43,.43,.7,Math.PI/2);
      for(let q=0;q<7;q++){const a=q*2.4,c=[['#c24a6a','#ffb4b4'],['#d9804a','#ffdca0'],['#8a5ab0','#dcc0f4']][q%3],u=x-s*.55+Math.sin(a)*.4,v=z+.3+Math.cos(a)*.5;taper(c,[[u,0,v],[u+.05,.3,v],[u+Math.sin(a)*.2,.6+r()*.4,v+.08]],.07,.1,8,8);taper(c,[[u,.25,v],[u-.16,.5,v+.05],[u-.2,.72,v+.05]],.05,.075,6,8);}}
    for(let i=0;i<4;i++){const z=-10+i*5.2;tube(['#4a3a68','#9a7a9c'],[[-6.4,7.2,z],[-4,9,z],[0,9.9,z],[4,9,z],[6.4,7.2,z]],.24,26,8);}
    // the table, its legs, and under everything a fringe on the rug
    put('box',['#5d3040','#b9786a'],0,1.0,-1.5,2.6,.14,13.6);for(const s of [-1,1])for(let i=0;i<4;i++)lathe(['#5d3040','#c98a72'],[[.16,0],[.2,.08],[.09,.2],[.17,.55],[.1,.75],[.16,.95]],s*1.0,0,-7.4+i*4,1,12);
    for(let i=0;i<34;i++)limb('#f7dcae',[-2.8+i*.17,.03,8.9],[-2.8+i*.17+(r()-.5)*.06,.03,9.15],.022,.03);
    for(const s of [-1,1])for(let i=0;i<5;i++)chair(k,s*2.1,-6.5+i*2.5,s,i*2+(s>0?1:0));
    // the host's own seat at the far end: upholstered, buttoned, with an anchor
    put('box',['#5a1f3c','#b8486a'],0,.75,-9.7,1.7,.5,1.1);round(['#8f2a4c','#d9707c'],[[.72,0],[.8,.1],[.66,.22],[0,.25]],0,1.0,-9.6,1,24);
    for(let i=0;i<11;i++){const u=i/10*2-1;put('ball',i%2?['#7a2444','#c9586e']:['#8a2c4c','#d9707c'],u*.82,2.35+.5*(1-u*u),-10.1,.14,1.25+.4*(1-u*u),.13);}tube(GOLD,[[-1.05,.6,-10],[-1.08,2.7,-10],[-.85,3.75,-10],[0,4.45,-10],[.85,3.75,-10],[1.08,2.7,-10],[1.05,.6,-10]],.1,40,10);for(const s of [-1,1]){taper(GOLD,[[s*.95,1.6,-10],[s*1.05,1.75,-9.4],[s*.98,1.5,-9.0]],.1,.13,14,10);put('ball',GOLD,s*1.05,.1,-9.3,.14);}
    put('ring',GOLD,0,3.62,-9.86,.2,.2,1);limb(GOLD,[0,3.44,-9.86],[0,2.35,-9.86],.065);limb(GOLD,[-.3,3.2,-9.86],[.3,3.2,-9.86],.055);taper(GOLD,[[0,2.35,-9.86],[-.36,2.45,-9.84],[-.52,2.85,-9.84]],.07,.05,12,8);taper(GOLD,[[0,2.35,-9.86],[.36,2.45,-9.84],[.52,2.85,-9.84]],.07,.05,12,8);
    // the last chair, pulled out a little, a bow on its back
    const lk=(x,z)=>[x,z];chair(k,...lk(-2.5,5.7),-1,8);tube(['#c24a6a','#ffb0b4'],[[-2.98,1.62,5.7],[-3.0,1.95,5.42],[-3.0,1.72,5.28],[-2.98,1.62,5.7],[-3.0,1.95,5.98],[-3.0,1.72,6.12],[-2.98,1.62,5.7]],.045,30,8);
  },{low:true});
  root.add(room);
  // ---- the cloth ----
  plane(2.3,14,picture(clothArt()),0,1.085,-1.5,flat);
  const hem=hemArt();hem.wrapS=T.RepeatWrapping;const cloth=picture(hem,{alphaTest:.5,side:T.DoubleSide}),drop=(len,rep,x,z,ry)=>{const g=new T.PlaneGeometry(len,.62,rep*24,1),a=g.attributes.position,u=g.attributes.uv;for(let i=0;i<a.count;i++){const low=a.getY(i)<0?1:0;a.setZ(i,low*(.07+.05*Math.sin(u.getX(i)*rep*8*6.283)));u.setX(i,u.getX(i)*rep);}const m=new T.Mesh(g,cloth);m.position.set(x,.78,z);m.rotation.y=ry;root.add(m);};
  drop(2.3,1,0,5.5,0);drop(14,6,-1.15,-1.5,-Math.PI/2);drop(14,6,1.15,-1.5,Math.PI/2);
  // ---- supper ----
  const food=mold(({put,limb,lathe,tube,round,taper,r})=>{
    const G=['#b87a34','#f7d98c'],P=['#8fa8cc','#e6eef4'];
    for(const s of [-1,1])for(let i=0;i<5;i++){const x=s*.76,z=-6.5+i*2.5;lathe(P,[[0,0],[.2,.0],[.33,.05],[.31,.06],[.18,.025],[0,.025]],x,1.09,z,1,22);put('ring','#3f8fa4',x,1.14,z,.29,.29,.12,Math.PI/2);for(let q=-3;q<=3;q++)limb(q%2?['#d9a8b4','#fff0ea']:['#c25a7a','#ffc0c4'],[x,1.13,z],[x+q*.055,1.13+.27-Math.abs(q)*.03,z+.03],.012,.036);put('ball','#f7d79a',x,1.13,z,.03);limb(G,[x-s*.22,1.11,z+.42],[x+s*.12,1.11,z+.42],.016,.028);limb(G,[x-s*.22,1.11,z-.42],[x+s*.12,1.11,z-.42],.016,.028);lathe(['#5f9cc0','#c8ecf0'],[[.1,0],[.03,.04],[.03,.18],[.12,.28],[.13,.4],[.11,.4],[.1,.28],[0,.22]],x-s*.36,1.09,z-.3,1,14);}
    const stand=(z,h=.24)=>lathe(G,[[.22,0],[.2,.03],[.05,.07],[.05,h-.05],[.42,h],[.43,h+.03],[0,h+.03]],0,1.09,z,1,22);
    // a pie with a lattice and one slice gone, a wobbling pink fish, a tower of fruit, a braided loaf
    stand(3.0);round(['#8f4f26','#e8b060'],[[.36,0],[.42,.14],[.38,.19],[.3,.17],[0,.2]],0,1.36,3.0,1,26);put('disc','#a82f4c',0,1.545,3.0,.33);for(let i=-2;i<=2;i++){const l=Math.sqrt(.35*.35-(i*.13)**2);limb(['#c98a44','#f0c47a'],[i*.13,1.57,3-l],[i*.13,1.57,3+l],.025);limb(['#c98a44','#f0c47a'],[-l,1.585,3+i*.13],[l,1.585,3+i*.13],.025);}
    stand(.4,.18);round(['#c24a6e','#ff9eb0'],[[.3,0],[.34,.08],[.3,.26],[.16,.36],[0,.38]],0,1.3,.4,1,26);for(const s of [-1,1])put('ball',['#c24a6e','#ffb8c4'],s*.12,1.4,.76,.12,.05,.13,0,s*.5);for(const s of [-1,1])put('bead','#4a2446',s*.1,1.56,.6,.028);for(let i=0;i<8;i++)put('ball',['#3f8a5a','#b9dc8c'],Math.sin(i*.785)*.36,1.32,.4+Math.cos(i*.785)*.36,.09,.03,.07,0,i*.785);
    lathe(G,[[.2,0],[.05,.05],[.05,.28],[.44,.3],[.05,.32],[.04,.62],[.26,.64],[.04,.66],[.03,.86],[0,.9]],0,1.09,-2.2,1,22);for(let i=0;i<14;i++){const a=i*.62,up=i>8,q=up?.16:.3;put('ball',[['#a82f4c','#ff8f7a'],['#d9803a','#ffd880'],['#6a4a9a','#c4a4ec'],['#5a8f4a','#cfe68c']][i%4],Math.sin(a)*q,(up?1.83:1.5),-2.2+Math.cos(a)*q,up?.085:.12);}
    for(let i=0;i<6;i++)put('ball',['#a8622c','#f0bc6c'],(i%2-.5)*.14,1.2,-4.9+i*.15,.17,.13,.14);
    // two candelabras, candles that have dripped
    for(const z of [4.05,1.7,-.95,-3.6]){lathe(G,[[.18,0],[.16,.04],[.04,.08],[.05,.3],[.035,.5],[.05,.54]],0,1.09,z,1,14);for(const s of [-1,1])taper(G,[[0,1.45,z],[s*.17,1.38,z],[s*.3,1.5,z],[s*.3,1.6,z]],.026,.032,12,8);for(const [x,y] of [[-.3,1.6],[0,1.63],[.3,1.6]]){lathe(G,[[.0,0],[.07,.0],[.08,.04],[0,.04]],x,y,z,1,12);round(['#d9c0a8','#fff4e0'],[[.045,0],[.05,.05],[.036,.12],[.038,.26],[0,.27]],x,y+.03,z,1,10);}}
    // the last place: plate, a napkin folded like a boat, and a pen in its pot, waiting
    lathe(P,[[0,0],[.24,.0],[.38,.06],[.36,.07],[.22,.03],[0,.03]],-.62,1.09,4.86,1,24);put('ring','#c25a7a',-.62,1.15,4.86,.34,.34,.12,Math.PI/2);for(let q=-3;q<=3;q++)limb(q%2?['#d9a8b4','#fff0ea']:['#c25a7a','#ffc0c4'],[-.62,1.13,4.86],[-.62+q*.055,1.13+.27-Math.abs(q)*.03,4.86+.03],.012,.036);put('ball','#f7d79a',-.62,1.13,4.86,.03);
    round(['#28305e','#6f86c8'],[[.09,0],[.14,.06],[.12,.15],[.06,.18],[.07,.21],[0,.2]],.52,1.09,4.95,1,16);taper(['#e8dcc8','#ffffff'],[[.52,1.2,4.95],[.56,1.5,4.93],[.68,1.8,4.86]],.012,.02,10,6);for(let i=0;i<9;i++){const k=i/8;put('ball',['#c24a6a','#ffc0c8'],.56+k*.13,1.45+k*.36,4.93-k*.07,.085*(1.1-k*.5),.035,.02,0,0,.95);}put('disc','#28305e',.34,1.093,5.16,.05,1,.035);put('disc','#28305e',.26,1.093,5.22,.022);
  },{line:.007,low:true});
  root.add(food);
  // ---- lights: small flames, paper lanterns on strings, little flags ----
  const flames=mold(({put})=>{for(const z of [4.05,1.7,-.95,-3.6])for(const [x,y] of [[-.3,1.98],[0,2.01],[.3,1.98]])put('ball',['#f08a34','#ffd880'],x,y,z,.034,.08,.034);},{glow:true});root.add(flames);
  const string=[];for(const [z,y,sag] of [[4.4,5.9,1.15],[.2,6.1,1.35],[-4.8,6.2,1.5]])for(let i=0;i<=12;i++){const k=i/12;string.push([-6.2+12.4*k,y-sag*4*k*(1-k),z,i]);}
  root.add(mold(({tube,put,geo})=>{
    for(let j=0;j<3;j++)tube('#f0d8b8',string.slice(j*13,j*13+13).map(([x,y,z])=>[x,y,z]),.022,50,5);
    for(const [x,y,z,i] of string)if(i%2)for(const u of [-.3,.3]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.2,0,0,0,-.46,0,.2,0,0,.2,0,-.01,0,-.46,-.01,-.2,0,-.01],3));g.computeVertexNormals();geo(g,[['#c24a6a','#ff9ea8'],['#d9a04a','#ffe6a0'],['#2f8a94','#a0e6dc']][(i+(u>0?1:0))%3],new T.Matrix4().makeTranslation(x+u,y+.02,z));}
      else if(i>0&&i<12){put('rod','#5d3450',x,y-.13,z,.09,.06,.09);put('rod','#5d3450',x,y-.6,z,.09,.05,.09);}
  }));
  root.add(mold(({put})=>{for(const [x,y,z,i] of string)if(i%2===0&&i>0&&i<12)put('ball',i%4?['#e87a4a','#ffd488']:['#3fa8a4','#c4f4dc'],x,y-.37,z,.2,.24,.2);},{glow:true}));
  const glows=[4.05,1.7,-.95,-3.6].map(z=>{const h=halo('#ffb060',1.4,.09);h.position.set(0,2,z);root.add(h);return h;});
  const beams=canvas(64,256,(g,w,h)=>{const f=g.createLinearGradient(0,0,0,h);f.addColorStop(0,'#c8fff0aa');f.addColorStop(1,'#c8fff000');g.fillStyle=f;g.fillRect(0,0,w,h);const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#000');q.addColorStop(.5,'#0000');q.addColorStop(1,'#000');g.globalCompositeOperation='destination-out';g.fillStyle=q;g.fillRect(0,0,w,h);});
  const shaft=new T.MeshBasicMaterial({map:beams,transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});for(const x of [-2.6,0,2.6]){const m=plane(1.9,11,shaft,x*1.15,4.1,-8.2,-.86);m.renderOrder=3;}
  // ---- the card ----
  const card=new T.Group(),map=cardArt();if(document.fonts?.load)document.fonts.load('700 40px Fraunces').then(()=>{const g=map.image.getContext('2d');g.fillStyle='#fff6e2';g.fillRect(100,34,120,140);g.fillStyle='#4a2446';g.textAlign='center';g.textBaseline='middle';g.font='700 142px Fraunces, Georgia, serif';g.fillText('?',160,108);map.needsUpdate=true;});
  const face=new T.Mesh(new T.PlaneGeometry(.72,.54),picture(map));face.position.set(0,.26,.12);face.rotation.x=-.28;const back=mold(({put})=>{put('box',['#a8703a','#f0c47a'],0,.25,-.09,.7,.54,.02,.3);});card.add(face,back,mold(({put})=>{put('box',['#a8703a','#f0c47a'],0,.25,.105,.76,.58,.02,-.28);}));card.position.set(-.02,1.1,5.05);root.add(card);
  // ---- outside: fish, and one that is very big and very curious ----
  const fish=crowd(shape(({put})=>{put('ball',['#d9804a','#ffe0a0'],0,0,0,.34,.2,.1);put('cone',['#d9704a','#ffcf8c'],-.4,0,0,.17,.24,.05,0,0,-Math.PI/2);put('ball',['#ffb87a','#fff0c8'],-.02,.18,0,.16,.1,.03);put('bead','#fffbe8',.2,.05,.09,.05);put('bead','#22143a',.21,.05,.13,.028);}),12);
  const big=mold(({put,round})=>{put('ball',['#5a78b0','#b8e0dc'],0,0,0,2.1,1.25,.6);put('ball',['#c8dcd8','#f4fff0'],.2,-.4,.1,1.6,.75,.56);put('cone',['#4a68a4','#9cc8d0'],-2.3,.1,0,1.0,1.1,.16,0,0,-Math.PI/2);put('ball',['#4a68a4','#9cc8d0'],-.2,1.2,0,.8,.4,.1);put('ball','#fffbe8',1.2,.28,.42,.32,.34,.2);put('ball','#22143a',1.24,.24,.58,.17,.2,.08);put('ball','#ffffff',1.18,.34,.65,.05);put('ball',['#4a68a4','#9cc8d0'],.1,-.35,.62,.5,.2,.08,0,0,-.4);});
  root.add(fish,big);
  // ---- the steward: a very correct octopus with a job for every arm ----
  const he=new T.Group(),SKIN=['#7a3478','#f59cb8'],bodyO=new T.Group();bodyO.add(mold(({put,round,taper,tube,limb})=>{
    round(SKIN,[[0,0],[.4,.04],[.47,.3],[.42,.55],[.5,.8],[.64,1.15],[.62,1.5],[.42,1.82],[.16,1.96],[0,1.98]],0,.72,0,1,34);
    // a waistcoat with buttons, a watch chain, a bow tie
    round(['#1f4a5e','#4fa0a4'],[[.44,0],[.505,.14],[.5,.3],[.455,.46],[.44,.44]],0,.82,0,1,34);for(const y of [.92,1.04,1.16])put('ball','#ffe39a',0,y,.5-(y-.92)*.12,.035,.035,.025);tube('#ffe39a',[[.05,1.04,.5],[.16,.93,.5],[.28,.98,.45]],.012,10,6);
    for(const s of [-1,1]){put('ball',['#28204a','#5a4a88'],s*.14,1.34,.47,.15,.1,.06,0,s*.15,s*.25);}put('ball',['#c24a6a','#ff9ea8'],0,1.34,.52,.055,.06,.05);
    for(const s of [-1,1]){put('ball',['#f0dcd8','#fffdf4'],s*.25,1.78,.5,.175,.21,.1,0,s*.3);put('ball','#ff8fa0',s*.42,1.55,.44,.1,.06,.05,0,s*.6);tube('#4a2458',[[s*.1,2.06,.5],[s*.24,2.13,.5],[s*.38,2.04,.44]],.03,10,6);}
    tube('#7a2a4c',[[-.09,1.55,.6],[0,1.52,.62],[.09,1.56,.6]],.018,8,6);put('ring',['#d9a04a','#ffe9a0'],.25,1.78,.59,.21,.24,.22,0,.3);tube('#ffe39a',[[.45,1.72,.52],[.55,1.4,.46],[.42,1.18,.42]],.01,12,5);
    for(const [x,y,z,q] of [[-.3,2.42,.28,.09],[-.12,2.55,.2,.06],[.24,2.45,.28,.07],[.4,2.2,.3,.05],[-.46,2.18,.26,.055]])put('ball','#ffc4d2',x,y,z,q,q*.7,.05);
  },{line:.013}));
  const pupils=mold(({put})=>{for(const s of [-1,1]){put('ball','#22143a',s*.25,1.76,.585,.085,.115,.04);put('ball','#ffffff',s*.25-.03,1.81,.62,.028);}});bodyO.add(pupils);
  const arm=(h,hold)=>mold(({taper,put,lathe,round,tube})=>{
    const p=[[0,0,0],[.36,-.3,.1],[.74,-.24,.2],[.98,h*.5,.25],[1.0,h,.3]];taper(SKIN,p,.15,.065,30,12);for(let i=1;i<7;i++){const c=new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v))).getPointAt(.3+i*.1);put('ball','#ffd4dc',c.x-.02,c.y,c.z+.1-.006*i,.035,.035,.02);}
    if(hold==='plates')for(let i=0;i<5;i++)lathe(['#8fa8cc','#f0f4f4'],[[0,0],[.2,0],[.33,.05],[.31,.065],[0,.03]],1.0+.02*Math.sin(i*2),h+.05+i*.055,.3,1,22);
    if(hold==='cup')lathe(['#5f9cc0','#c8ecf0'],[[.1,0],[.03,.04],[.03,.2],[.13,.3],[.14,.44],[.12,.44],[.1,.3],[0,.24]],1.0,h+.04,.3,1.15,16);
    if(hold==='pot'){round(['#8f4f26','#f0bc6c'],[[.2,0],[.3,.12],[.26,.28],[.1,.36],[0,.37]],1.0,h+.04,.3,1,20);put('ball','#ffe39a',1.0,h+.45,.3,.05);taper(['#8f4f26','#f0bc6c'],[[1.26,h+.16,.3],[1.42,h+.2,.3],[1.5,h+.34,.3]],.05,.035,8,8);}
    if(hold==='spoon'){taper(['#c98a3c','#ffe39a'],[[1.0,h-.1,.32],[1.0,h+.25,.32],[1.0,h+.5,.32]],.022,.022,4,6);put('ball',['#c98a3c','#ffe39a'],1.0,h+.6,.32,.1,.14,.04);}
    if(hold==='cloth')for(let q=0;q<6;q++)put('rod',q%2?['#b8a0c4','#fff0ea']:['#a890b8','#f4e0e4'],.72+q*.06,-.44+.02*(q%3),.32,.036,.5+.05*(q%2),.03);
  },{line:.012});
  const arms=[['plates',.75,-.5],['cup',.4,.55],['pot',.6,2.6],['spoon',.5,3.6],['cloth',-.2,-1.25],[null,-.25,4.4],[null,-.2,1.5]].map(([hold,h,a])=>{const g=new T.Group();g.position.set(0,.92,0);g.userData.a=g.rotation.y=a;g.add(arm(h,hold));he.add(g);return g;});
  const scratch=new T.Group();scratch.position.set(.42,1.25,.1);scratch.add(mold(({taper})=>taper(SKIN,[[-.1,-.08,0],[.42,.12,.1],[.68,.7,.12],[.46,1.28,.14],[.1,1.42,.16]],.13,.06,28,12),{line:.012}));he.add(bodyO,scratch);he.position.set(1.95,.1,5.0);he.rotation.y=-.12;root.add(he);
  const bubbles=crowd(shape(({put})=>put('ball',['#7fc4d8','#e8fff8'],0,0,0,.05)),16);root.add(bubbles);
  const o=new T.Object3D();
  return {root,update(t,at){
    he.position.y=.1+.05*Math.sin(t*1.7);const look=Math.sin(at*.95-.4);bodyO.rotation.y=-.28+.3*look;bodyO.rotation.z=.04*Math.sin(t*1.3);pupils.position.set(-.05+.035*look,-.045,0);
    arms.forEach((g,i)=>{g.rotation.z=.07*Math.sin(t*1.5+i*1.3);g.rotation.y=g.userData.a+.05*Math.sin(t*.8+i);});scratch.rotation.z=.07*Math.sin(t*9)*Math.max(0,Math.sin(t*1.1));
    glows.forEach((g,i)=>g.scale.setScalar(1.5+.12*Math.sin(t*6+i*2)));card.rotation.z=.02*Math.sin(t*2);
    for(let i=0;i<12;i++){const s=i%3?1:-1,k=((t*(.05+.012*(i%4))+i*.29)%1)*2-1;o.position.set(s*k*6,3.0+(i*37%50)/12+.2*Math.sin(t*1.4+i),-14.2-(i%3)*.5);o.rotation.set(0,s<0?Math.PI:0,.12*Math.sin(t*2+i));o.scale.setScalar(.8+(i%3)*.35);o.updateMatrix();fish.setMatrixAt(i,o.matrix);}fish.instanceMatrix.needsUpdate=true;
    big.position.set(-6.4+at*1.15,4.9+.25*Math.sin(t*.8),-14.9);big.rotation.z=.04*Math.sin(t*.9);
    for(let i=0;i<16;i++){const k=(t*.07+i*.137)%1,b=i*2.4;o.position.set(Math.sin(b)*(3+i%4)+.2*Math.sin(t*2+i),k*7,-4+Math.cos(b)*(3+i%6));o.rotation.set(0,0,0);o.scale.setScalar(.5+(i%4)*.3);o.updateMatrix();bubbles.setMatrixAt(i,o.matrix);}bubbles.instanceMatrix.needsUpdate=true;
  }};
}
