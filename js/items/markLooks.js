// WHAT TIDEMARKS AND ORANGE POWERS LOOK LIKE. Rules: js/items/markCombat.js. Painted pieces and floor strokes: js/fx/paintKit.js.
// Each mark has its own shape, so you know which one fired: crossed swords, a thrown arc, a fan of splinters, a gem, a cup, a shield in pieces.
// The friend in a co-op game draws the same (share.mark in js/coop/sharedLooks.js): only p and the plain numbers in o get there.
import * as T from 'three';
import { NEW } from '../data/newLooks.js';
import { INK, createPaint, paintSamplesOf } from '../fx/paintKit.js';
import { dimDrops } from '../rares/rareLooks.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const solidPaint=(color,glow)=>new T.ShaderMaterial({transparent:true,toneMapped:false,uniforms:{o:{value:1},c:{value:new T.Vector3(...color)},e:{value:new T.Vector3(...(glow||[1.5,1.45,1.25]))}},
  vertexShader:'varying vec3 n,p;void main(){n=normalize(mat3(modelMatrix)*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 c,e;uniform float o;varying vec3 n,p;void main(){float l=dot(normalize(n),normalize(vec3(-.4,.85,.45)))*.5+.5;
    vec3 k=mix(c*vec3(.2,.17,.34),c*.62,smoothstep(.25,.62,l));k=mix(k,mix(c+.05,e,.4),smoothstep(.8,.97,l)*.7);gl_FragColor=vec4(k,o);
    #include <colorspace_fragment>
  }`});
const bell=new T.LatheGeometry([[0,1.05],[.2,1.02],[.34,.88],[.4,.6],[.46,.32],[.62,.08],[.72,0],[.66,-.06],[.5,-.02],[0,-.02]].reverse().map(([x,y])=>new T.Vector2(x,y)),24);
const lantern=new T.LatheGeometry([[0,.34],[.07,.33],[.09,.27],[.2,.17],[.22,0],[.16,-.16],[.08,-.2],[0,-.2]].reverse().map(([x,y])=>new T.Vector2(x,y)),10);
for(const g of [bell,lantern])g.userData.kept=true;
// the copy you leave behind: your own armor in deep sea light with a bright edge. The edge light is one small round picture (a matcap)
let edge=null;
const edgeLight=()=>{if(edge)return edge;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),f=g.createRadialGradient(60,56,6,64,64,64);
  f.addColorStop(0,'#5fb4e8');f.addColorStop(.5,'#2f86d8');f.addColorStop(.74,'#2f9cf0');f.addColorStop(.86,'#9ff0ff');f.addColorStop(1,'#ffffff');g.fillStyle=f;g.fillRect(0,0,128,128);edge=new T.CanvasTexture(c);edge.colorSpace=T.SRGBColorSpace;return edge;};
const ghostPaint=map=>new T.MeshMatcapMaterial({matcap:edgeLight(),map:map||null,color:new T.Color(2.5,2.7,2.9),transparent:true,opacity:.94,toneMapped:false});
// its outline: the hero's own ink line, wide and shining instead of dark
const ghostLine=()=>{const m=new T.MeshBasicMaterial({color:new T.Color(.5,1.35,1.6),side:T.BackSide,transparent:true,toneMapped:false});
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvec4 lN=projectionMatrix*vec4(normalize(normalMatrix*objectNormal),0.);vec2 lA=vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.),lD=lN.xy*lA;if(dot(lD,lD)>1e-8)gl_Position.xy+=normalize(lD)/lA*.0062*gl_Position.w;');};return m;};
const out=x=>1-(1-Math.min(1,Math.max(0,x)))**3,hump=x=>Math.sin(Math.PI*Math.min(1,Math.max(0,x))),{sin,cos,PI,min,max}=Math,TAU=PI*2;
const pop=(k,a=.18)=>k<a?out(k/a)*(1+.25*sin(PI*k/a)):1;   // jumps in, a little too big at first

export function createMarkLooks({scene,player,groundY,addFx,body,play,glowTex}){
  const {floor,pieces,trail,Y}=createPaint({addFx,groundY});
  function thing(geo,color,life,upd,glow){const m=new T.Mesh(geo,solidPaint(color,glow));m.userData.shared=true;m.frustumCulled=false;addFx(m,life,(f,k,dt)=>upd(m,k,dt,m.material.uniforms.o));return m;}
  // small things thrown out from a point: what = the piece, n of them, reach in metres, up = how high they hop
  function spray(p,what,colors,n,{reach=1.6,up=1,h=.6,size=.3,long=1.3,life=.55,from=.2,turn=0,fan=TAU,yaw=0}={}){const y=Y(p);
    pieces(n,life,(put,k)=>{for(let i=0;i<n;i++){const a=yaw+(fan===TAU?i/n*TAU+.4*sin(i*5):(i/(n-1)-.5)*fan),far=reach*(.7+.3*sin(i*7+1)),r=from+far*out(k),q=y+h+up*(.7+.4*cos(i*3))*(4*k*(1-k))-.3*k,d=[sin(a)*far*(1-k),up*(1-2*k)*1.6,cos(a)*far*(1-k)];
      put(what,p.x+sin(a)*r,q,p.z+cos(a)*r,size*(1-k*k*.7),size*long*(1-k*k*.7),colors,{ax:turn?null:d,rot:turn*k*6+i,a:(1-k)*4});}});}
  // one painted sign over a head, with a light behind it
  function sign(what,colors,life,{w=.9,h=.9,up=2.35,rise=.35,spin=0,rot=0,at=player.position,glint=true}={}){
    pieces(4,life,(put,k,t)=>{const s=pop(k),a=(1-k)*5,x=at.x,y=Y(at,up+rise*out(k)),z=at.z;put('glow',x,y,z,w*2.6*s,h*2.6*s,colors,{a:.5*min(1,a),glow:1});put(what,x,y,z,w*s,h*s,colors,{a,rot:rot+spin*out(k)});
      if(glint)for(let i=0;i<2;i++){const g=hump(k*2.4-.35-i*.7);if(g>.02)put('star',x+(i?-.36:.34)*w,y+(i?-.1:.34)*h,z,.42*w*g,.42*w*g,INK.gold,{rot:k*2});}});}
  const S={
    thirdWave(p,o){floor(p,'wave',INK.sea,2.9,.62,{yaw:o.yaw,go:o.length,wide:1.12,ease:1.5});
      const a=o.yaw||0,u=sin(a),w=cos(a);pieces(14,.62,(put,k)=>{for(let i=0;i<14;i++){const s=(i/13-.5)*4.6,b=(k*1.7+i*.37)%1,g=o.length*(1-(1-k)**1.5)+1.5-.5*s*s*.35-b*.9;put('drop',p.x+u*g+w*s,Y(p,.25+1.15*hump(b)*(1-.12*Math.abs(s))),p.z+w*g-u*s,.2*(1-b*.5),.34*(1-b*.5),INK.sea,{ax:[u,1.6*(1-2*b),w],a:(1-k)*4*(1-b)});}});},
    knockTwice(p){sign('burst',INK.gold,.42,{w:1.7,h:1.7,up:1.1,rise:0,at:{x:p.x,z:p.z},glint:false});spray(p,'shard',INK.gold,6,{reach:1.7,h:1});},
    stubborn(p){spray(p,'ember',INK.fire,6,{reach:.8,up:1.4,h:1.3,size:.24,long:1.4});},
    // five or six tapered splinters thrown as a fan at the second enemy
    splinters(p,o){const yaw=Math.atan2(o.to.x-p.x,o.to.z-p.z),far=max(1.6,Math.hypot(o.to.x-p.x,o.to.z-p.z)),y=Y(p,1.05);
      pieces(13,.5,(put,k,t)=>{const g=out(min(1,k*1.9)),a=(1-k)*3.2;put('glow',p.x,y,p.z,2*(1-k),2*(1-k),INK.rose,{a:.7*(1-k),glow:1});
        for(let i=0;i<6;i++){const s=(i-2.5)*.23,w=yaw+s,r=.35+far*(1-.1*Math.abs(i-2.5))*g,q=y+.35*hump(g)-.25*g,x=p.x+sin(w)*r,z=p.z+cos(w)*r,d=[sin(w),.25*(1-2*g),cos(w)];put('beam',x-d[0]*.95,q-d[1]*.9,z-d[2]*.95,.24,1.1,INK.rose,{ax:d,a:.6*a*(1-k)});put('shard',x,q,z,.58,1.3,INK.rose,{ax:d,a});}});},
    // the blow leaps from the first enemy to the next one in a high gold arc
    next(p,o){const q={x:o.to.x,z:o.to.z},y0=Y(p,1),y1=Y(q,1),up=1.5+.25*Math.hypot(q.x-p.x,q.z-p.z),at=u=>[p.x+(q.x-p.x)*u,y0+(y1-y0)*u+up*4*u*(1-u),p.z+(q.z-p.z)*u];
      pieces(28,.75,(put,k,t)=>{const u=min(1,k*3.6),tail=max(0,(k-.45)/.55),pts=[];for(let i=0;i<=16;i++)pts.push(at(tail+(u-tail)*i/16));trail(put,pts,.78,INK.gold,(1-k)*4);
        const e=at(u),s=1.25*(1-.5*tail);put('glow',...e,1.9*s,1.9*s,INK.gold,{a:.8*(1-k),glow:1});put('star',...e,s,s,INK.gold,{rot:t*9,a:(1-k)*4});
        for(let i=0;i<5;i++){const v=min(1,u)*(i+.5)/5,c=at(v);if(v>tail)put('star',c[0],c[1]-.35*k-.1*i%2,c[2],.26,.26,INK.gold,{rot:i+t*4,a:(1-k)*2});}});
      floor(q,'burst',INK.gold,1.5,.42,{wait:.17});},
    longReach(p,o){floor(p,'burst',INK.sea,o.radius*1.12,.5);pieces(9,.45,(put,k)=>{for(let i=0;i<9;i++){const a=i/9*TAU+k*1.9,r=o.radius*(.45+.5*out(k)),x=p.x+sin(a)*r,z=p.z+cos(a)*r;put('streak',x,Y(p,.55),z,1.15,.8,INK.sea,{rot:-a+PI/2+.5,a:(1-k)*3});}});},
    angry(p){sign('flameA',INK.fire,.7,{w:.75,h:.85,up:2.3,glint:false});},
    grudge(p){sign('burst',INK.fire,.45,{w:2,h:2,up:1,rise:0,at:{x:p.x,z:p.z},glint:false});spray(p,'flameC',INK.fire,7,{reach:1.4,h:.9,size:.34,long:1.5});},
    // the first blow of a fight: two gold swords cross over the enemy in a flash
    openingMove(p){const y=Y(p,1.25);pieces(13,.85,(put,k)=>{const j=out(k/.2),a=(1-k)*4,f=1-out(k/.45);put('glow',p.x,y,p.z,3.4,3.4,INK.gold,{a:.35+.6*f-.6*k,glow:1});
        for(let i=0;i<8;i++){const w=i/8*TAU+.2,r=.75+.75*out(k*1.4);put('shard',p.x+sin(w)*r,y+cos(w)*r,p.z,.2,.72*(1-k*.6),INK.gold,{rot:-w,a:a*.7});}
        for(const s of [1,-1])put('sword',p.x+s*.95*(1-j),y+.75*(1-j),p.z,1.15,1.95,INK.gold,{rot:s*(.78+.9*(1-j)),a});put('star',p.x,y+.12,p.z,1.15*hump(k*2.2-.25),1.15*hump(k*2.2-.25),INK.gold,{rot:k*2});});
      floor(p,'burst',INK.gold,1.5,.45,{wait:.1});},
    // Q again: a sharp violet crescent flies out, a fainter copy right behind it
    echoingQ(p,o){const yaw=o.yaw??player.rotation.y,q={x:p.x+sin(yaw)*.7,z:p.z+cos(yaw)*.7};floor(q,'crescent',INK.violet,2.9,.6,{yaw,go:2.3,ease:2});floor(p,'crescent',INK.violet,2.4,.6,{yaw,go:1.7,ease:2,strength:.55,wait:.07});},
    lingeringW(p,o){floor(p,'petals',INK.violet,o.radius*1.2,o.seconds);const n=9;pieces(n,o.seconds,(put,k,t)=>{const e=min(1,k*8)*min(1,(1-k)*6);for(let i=0;i<n;i++){const b=(t*.55+i*.29)%1,a=i*2.4+t*.35,r=o.radius*(.25+.65*((i*.618)%1));put(i%3?'ember':'petal',p.x+sin(a)*r,Y(p,.15+1.25*b),p.z+cos(a)*r,(i%3?.17:.27)*hump(b),(i%3?.17:.36)*hump(b),i%2?INK.rose:INK.violet,{rot:t*2+i,a:e*1.5});}});},
    marked(p,o){const ref=o.ref;let gone=1;pieces(4,6,(put,k,t,dt,f)=>{if(ref.dead||!isMarked(ref))gone-=dt*9;if(gone<=0)return;const s=pop(t*.6)*gone*(.94+.06*sin(t*5)),g=ref.g.position,x=g.x,y=g.y+.2+2.3*((ref.def?.size||1)*.75+.4)+.08*sin(t*3.4),z=g.z;
        put('glow',x,y,z,2.1*s,2.1*s,INK.violet,{a:.6,glow:1});put('gem',x,y,z,.92*s,.98*s,INK.violet,{rot:.1*sin(t*2.2)});const w=hump((t*.8)%1*2.2);if(w>.02)put('star',x-.22*s,y+.24*s,z,.6*w,.6*w,INK.ice,{rot:t});});},
    markPop(p){floor(p,'burst',INK.violet,1.7,.4);spray(p,'shard',INK.violet,8,{reach:1.7,up:1.3,h:1.5,size:.34,long:2.2});sign('burst',INK.violet,.35,{w:1.6,h:1.6,up:1.6,rise:0,at:{x:p.x,z:p.z},glint:false});},
    again(p){sign('star',INK.gold,.8,{w:1.15,h:1.15,spin:3});floor(p,'burst',INK.gold,1.7,.45);},
    patience(p){floor(p,'burst',INK.gold,2.1,.5);sign('petal',INK.gold,.6,{w:.7,h:.85});},
    hungryCrown(p){sign('crownBolt',INK.gold,.6,{w:.6,h:.8,up:2.5});},
    // a pool of late light where the blow landed, embers rising out of it
    afterglow(p,o){floor(p,'glow',[[.85,.16,.02],[1.5,.72,.12]],o.radius*1.05,.95);const n=14;pieces(n+4,.95,(put,k,t)=>{for(let i=0;i<4;i++){const a=i/4*TAU+.6,s=hump(k*1.25)*(.9+.15*sin(t*19+i*3));put(i%2?'flameA':'flameB',p.x+sin(a)*o.radius*.5,Y(p,.5*s),p.z+cos(a)*o.radius*.5,.95*s,1.2*s,INK.fire,{a:(1-k)*4});}
        for(let i=0;i<n;i++){const b=min(1,max(0,k*1.5-.03*i)),a=i*2.4,r=o.radius*(.2+.7*((i*.618)%1));put('ember',p.x+sin(a+b)*r,Y(p,.1+(1.2+.5*(i%3))*b),p.z+cos(a+b)*r,.24*hump(b),.24*hump(b),i%2?INK.gold:INK.fire,{a:2*(1-b)});}});},
    leftBehind(p,o){
      const src=body();if(!src)return;
      const notes=[];src.traverse(m=>{notes.push([m,m.userData]);m.userData={};});   // notes on the parts point back at the parts: they can't be copied
      const ink=new Set(notes.filter(([m,u])=>u.ol).map(([m])=>m.uuid)),mine=[];src.traverse(m=>mine.push(m));
      let g;try{g=SkeletonUtils.clone(src);}finally{for(const [m,u] of notes)m.userData=u;}
      const line=ghostLine(),paints=new Map([['line',line]]),drop=[];let i=0;
      g.traverse(m=>{const from=mine[i++];if(!m.isMesh)return;const own=[].concat(m.material)[0];
        if(ink.has(from.uuid)&&m.isSkinnedMesh){m.material=line;m.userData={shared:true};m.castShadow=false;m.renderOrder=1;return;}
        if(m.isInstancedMesh||ink.has(from.uuid)||own.isShaderMaterial||own.blending===T.AdditiveBlending){drop.push(m);return;}
        const map=own.map||null;if(!paints.has(map))paints.set(map,ghostPaint(map));m.material=paints.get(map);m.userData={shared:true};m.castShadow=false;m.renderOrder=2;});for(const m of drop)m.removeFromParent();
      const root=new T.Group();src.updateWorldMatrix(true,false);src.matrixWorld.decompose(g.position,g.quaternion,g.scale);root.add(g);
      floor(p,'ripples',INK.sea,1.6,.7);floor(p,'swirl',INK.sea,1.15,o.seconds,{strength:.75});let burst=0;
      addFx(root,o.seconds,(f,k)=>{for(const m of paints.values())m.opacity=min(1,(1-k)*7)*(.93+.07*sin(k*40));if(k>.96&&!burst){burst=1;spray(p,'drop',INK.sea,10,{reach:1.4,up:1.5,h:.9});}});
      const y=Y(p);pieces(9,o.seconds,(put,k,t)=>{const e=min(1,k*9)*min(1,(1-k)*7);put('glow',p.x,y+1,p.z,2.8,3.6,INK.sea,{a:.6*e,glow:1});for(let i=0;i<8;i++){const b=(t*.6+i*.23)%1,a=i*2.4;put('drop',p.x+sin(a)*.62,y+.1+1.9*b,p.z+cos(a)*.62,.13*hump(b),.24*hump(b),INK.sea,{a:e});}});
    },
    closeCall(p){floor(p,'ripples',INK.mint,2,.55);sign('star',INK.mint,.7,{w:1,h:1,spin:2.5});},
    rippleStep(p,o){floor(p,'ripples',INK.sea,o.radius*1.12,.75);spray(p,'drop',INK.sea,14,{reach:o.radius*.75,up:1.5,h:.15,from:.5,size:.27,long:1.7,life:.65});},
    stillWater(p){floor(p,'swirl',INK.sea,1.7,1.4,{follow:player.position});sign('drop',INK.sea,1.1,{w:.62,h:.8});},
    // your shield bursts: its curved pieces fly apart
    badIdea(p,o){floor(p,'burst',INK.rose,o.radius*1.08,.55);const y=Y(p,1.05),n=7;pieces(n*2+1,.75,(put,k)=>{put('glow',p.x,y,p.z,4.2*(1-k),4.2*(1-k),INK.rose,{a:.85*(1-k),glow:1});
        for(let i=0;i<n;i++){const a=i/n*TAU+.25,r=.85+(o.radius*.72)*out(k),q=y+cos(a)*r*.62+.25*hump(k),x=p.x+sin(a)*r,s=1.2*(1-.35*k);put('plate',x,q,p.z+.2*cos(a)*r,s,s,INK.rose,{rot:-a+(i%2?1:-1)*.7*k*k,a:(1-k)*3.5});const b=a+.45;put('shard',p.x+sin(b)*r*.8,y+cos(b)*r*.5,p.z,.2*(1-k*.5),.6*(1-k*.5),INK.rose,{rot:-b,a:(1-k)*2.5});}});},
    // wind takes you up: leaves and white-edged streaks winding round the hero
    secondWind(p){floor(p,'swirl',INK.mint,1.7,.95,{follow:player.position,strength:.8});pieces(24,1.05,(put,k,t)=>{const q=player.position,e=min(1,k*9)*min(1,(1-k)*4);
        for(let j=0;j<3;j++){const pts=[];for(let i=0;i<=5;i++){const a=t*8.5+j*2.1+i*.3,b=i/5;pts.push([q.x+sin(a)*(1.2-.15*j),Y(q,.35+.62*j+.55*k+.3*b),q.z+cos(a)*(1.2-.15*j)]);}trail(put,pts,.42,INK.mint,e*1.6);}
        for(let i=0;i<9;i++){const a=t*(5+.5*(i%3))+i*.7,b=(k*1.1+i*.11)%1,r=.75+.7*b;put('leaf',q.x+sin(a)*r,Y(q,.2+2.2*b),q.z+cos(a)*r,.3,.46,INK.mint,{rot:a*1.3+i,a:e*2*hump(b)});}});},
    // a small two-handled cup over the hero, tipping, warm drops flying to everyone near
    sharedCup(p,o){floor(p,'burst',INK.amber,o.radius*1.02,.65);const n=12;pieces(n+4,1.15,(put,k,t)=>{const q=player.position,s=pop(k,.14),y=Y(q,2.55+.15*sin(t*4)),a=(1-k)*5;put('glow',q.x,y,q.z,2.7*s,2.7*s,INK.amber,{a:.65*min(1,a),glow:1});
        for(let i=0;i<n;i++){const b=min(1,k*1.7),w=i/n*TAU,r=o.radius*.72*b;if(b<1)put('drop',p.x+sin(w)*r,Y(p,2.4*(1-b)+1.5*4*b*(1-b)+.1),p.z+cos(w)*r,.24,.4,INK.amber,{ax:[sin(w)*2,3*(1-2*b)-1,cos(w)*2]});}
        put('cup',q.x,y,q.z,1.05*s,1.05*s,[[.75,.16,.02],[1.4,.62,.1]],{rot:.42*sin(k*9)*(1-k),a});for(let i=0;i<2;i++){const g=hump(k*2-.2-i*.5);put('star',q.x+(i?-.45:.4),y+(i?.2:.42),q.z,.45*g,.45*g,INK.gold,{rot:k*2});}});},
    // five gold lights leave the fallen enemy and swing round to you, each on its own curve
    brightSpoils(p){dimDrops();const from={x:p.x,z:p.z},y=Y(p,.9),n=5;floor(p,'burst',INK.gold,1.5,.45);
      pieces(n*13,1.05,(put,k)=>{const q=player.position,dx=q.x-from.x,dz=q.z-from.z,l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l;for(let i=0;i<n;i++){const u=min(1,max(0,(k*1.42-i*.09))),side=(i-2)*(.95+.12*l),at=v=>{const e=v*v*(3-2*v);return [from.x+dx*e+nx*side*hump(v),y+(1.3+.25*(i%2))*hump(v*.85)+.2*e,from.z+dz*e+nz*side*hump(v)];};
          if(u<=0||u>=1)continue;const pts=[];for(let j=0;j<=9;j++)pts.push(at(max(0,u-.32*(1-j/9))));trail(put,pts,.36,INK.gold,1.2);const c=at(u);put('glow',...c,1.25,1.25,INK.gold,{a:.8,glow:1});put('star',...c,.62,.62,INK.gold,{rot:k*9+i});}});
      addFx(new T.Group(),.95,(f,k)=>{if(k>=.98&&!f.done){f.done=1;floor(player.position,'burst',INK.gold,1.5,.45,{follow:player.position});}});},
    // death, turned down: one big gold star over you
    notYet(p){floor(p,'burst',INK.gold,2.9,.7);const n=8;pieces(n*2+3,1.5,(put,k,t)=>{const q=player.position,s=pop(k,.12),y=Y(q,2.55+.35*out(k)),a=(1-k)*5;put('glow',q.x,y,q.z,4*s,4*s,INK.gold,{a:.5*min(1,a),glow:1});
        for(let i=0;i<n;i++){const w=i/n*TAU+t*.5,r=1.05+.35*sin(t*7+i%2*3);put('shard',q.x+sin(w)*r,y+cos(w)*r,q.z,.2*s,.75*s,INK.gold,{rot:-w,a:a*.8});const b=out(k*1.3),v=i/n*TAU+.4;put('star',p.x+sin(v)*2.6*b,Y(p,.4+1.1*hump(k*1.3)),p.z+cos(v)*2.6*b,.42*(1-k),.42*(1-k),INK.gold,{rot:t*5+i,a:a*.7});}
        put('star',q.x,y,q.z,1.95*s,1.95*s,INK.gold,{rot:.14*sin(t*6),a});const c=.55*s*(.9+.1*sin(t*22));put('ember',q.x,y,q.z,c,c,[[1.5,1.3,.8],[1.5,1.5,1.3]],{a});});},
    // the orange weapons
    bell(p,o){thing(bell,[1.5,.85,.18],1.15,(m,k,dt,a)=>{const s=1.7*min(1,k*7);m.position.set(player.position.x,Y(player.position,2.3),player.position.z);m.scale.setScalar(s);m.rotation.x=-.25;m.rotation.z=.75*sin(k*13)*(1-k);a.value=min(1,(1-k)*4);});
      floor(p,'ripples',INK.gold,o.radius*1.05,.95);pieces(8,.9,(put,k,t)=>{const q=player.position;for(let i=0;i<8;i++){const s=i%2?1:-1,b=(k*2.2+(i>>1)*.25)%1,x=q.x+s*(1.35+1.1*b);put('streak',x,Y(q,3+.25*((i>>1)-1.5)),q.z,.55+.4*b,.45+.3*b,INK.gold,{rot:s>0?-1.05:1.05+PI/2,a:hump(b)*min(1,(1-k)*4)});}});},
    // a small comet circles you, then dives: star, hot middle, a tapering tail along its path
    comet(p,o){let target=null,rest=0;const from=[0,0,0],been=[];pieces(34,o.seconds,(put,k,t,dt)=>{const q=player.position,a=k*13;let c;
      if(k<.78)from[0]=q.x+sin(a)*1.75,from[1]=Y(q,1.35+.35*sin(a*.7)),from[2]=q.z+cos(a)*1.75;else target??=o.find?.()||null;
      if(k<.78||!target)c=[...from];else{const u=(k-.78)/.22;c=[from[0]+(target.x-from[0])*u*u,from[1]+1.2*sin(u*3.1)-.8*u,from[2]+(target.z-from[2])*u*u];}
      if((rest-=dt)<=0||!been.length){rest=.022;been.push(c);if(been.length>20)been.shift();}
      const pts=[...been,c];trail(put,pts,.62,INK.ice,1.6);trail(put,pts.slice(-9),.36,INK.fire,1.6);const g=min(1,k*8);put('glow',...c,2.1*g,2.1*g,INK.gold,{a:.85,glow:1});put('star',...c,1.1*g,1.1*g,INK.gold,{rot:t*7});put('ember',...c,.42*g,.42*g,[[1.5,1.2,.6],[1.5,1.5,1.3]]);});},
    cometHit(p){floor(p,'glow',INK.fire,2.3,.7);floor(p,'burst',INK.ice,2.6,.5);sign('burst',INK.gold,.45,{w:2.4,h:2.4,up:.9,rise:0,at:{x:p.x,z:p.z},glint:false});spray(p,'star',INK.gold,9,{reach:2.3,up:1.6,turn:1,size:.42,long:1});},
    wink(p){const a={x:p.x+.9,z:p.z+.5};floor(a,'burst',INK.rose,1.5,.5);pieces(3,1.6,(put,k,t)=>{const s=pop(k,.1),y=Y(a,1.5+.12*sin(k*18)),e=(1-k)*6;put('glow',a.x,y,a.z,2.6*s,2.6*s,INK.gold,{a:.5*min(1,e),glow:1});put('star',a.x,y,a.z,1.35*s,1.35*s*(k>.35&&k<.45?.16:1),INK.gold,{a:e});});},
    parade(p,o){const cols=[[1.5,.36,.62],[1.5,.85,.18],[.3,1.35,.85],[.16,.95,1.35],[.72,.42,1.6]],inks=[INK.rose,INK.gold,INK.mint,INK.sea,INK.violet],life=o.seconds+.25,at=(k,i)=>{const q=!o.ref||o.ref.dead?p:o.ref.g.position,b=k*9-i*.55,R=1.35*(1+.3*((o.ref?.def?.size||1)-1));return [q.x+sin(b)*R,Y(q,.5+.3*Math.abs(sin(k*30+i))),q.z+cos(b)*R,b];};
      for(let i=0;i<5;i++)thing(lantern,cols[i],life,(m,k,dt,a)=>{const c=at(k,i);m.position.set(c[0],c[1],c[2]);m.rotation.set(0,c[3],.2*sin(k*30+i));m.scale.setScalar(1.35);a.value=min(1,k*8)*min(1,(1-k)*7);});
      pieces(15,life,(put,k)=>{const e=min(1,k*8)*min(1,(1-k)*7);for(let i=0;i<5;i++){const c=at(k,i);put('glow',c[0],c[1],c[2],1.3,1.3,inks[i],{a:.55*e,glow:1});for(let j=1;j<3;j++){const d=at(k-.022*j,i+.12*j);put('ember',d[0],d[1]+.05*j,d[2],.2/j,.2/j,inks[i],{a:e});}}});}
  };
  let isMarked=()=>true;
  return {
    show(kind,p,o={}){if(NEW.markLooks)S[kind]?.({x:p.x,z:p.z,...(p.yaw!=null?{yaw:p.yaw}:{})},o);},
    watch(f){isMarked=f;},
    // one of each paint for the loading screen (js/game/warmFight.js)
    samples(){if(!NEW.markLooks)return [];const bone=new T.Bone(),g=new T.BoxGeometry(.1,.1,.1),n=g.attributes.position.count;g.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Uint16Array(n*4),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(new Float32Array(n*4).fill(.25),4));
      const ghost=new T.SkinnedMesh(g,ghostPaint(edgeLight()));ghost.add(bone);ghost.bind(new T.Skeleton([bone]));ghost.frustumCulled=false;const rim=new T.SkinnedMesh(g,ghostLine());rim.bind(ghost.skeleton);rim.frustumCulled=false;const b=new T.Mesh(bell,solidPaint([1,1,1]));b.frustumCulled=false;b.userData.shared=true;return [...paintSamplesOf(),b,ghost,rim];}
  };
}
