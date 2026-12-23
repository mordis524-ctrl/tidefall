// WHAT TIDEMARKS AND ORANGE POWERS LOOK LIKE. Rules: js/items/markCombat.js. Two paints for everything, so nothing is built in a fight:
// `floor` = brush strokes lying on the ground (a wave, a ring, burning petals), `solid` = small painted things (bell, comet, star, lantern).
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { NEW } from '../data/newLooks.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const C={sea:[.16,.95,1.35],gold:[1.5,.85,.18],rose:[1.5,.36,.62],violet:[.72,.42,1.6],mint:[.3,1.35,.85],white:[1.5,1.45,1.25],red:[1.5,.16,.26]};
const floorPaint=(mode,color,edge)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
  uniforms:{k:{value:0},t:{value:0},mode:{value:mode},c:{value:new T.Vector3(...color)},e:{value:new T.Vector3(...(edge||C.white))}},
  vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float k,t;uniform int mode;uniform vec3 c,e;varying vec2 q;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){
      float r=length(q),a=atan(q.x,q.y),v=0.,w=0.;
      if(mode==0){                                             // a curling wave, seen from above: thick in the middle, thin at the horns
        vec2 p=q+vec2(0.,.75);float R=1.25+.03*n(vec2(q.x*9.,t*6.)),d=R-length(p),s=1.-smoothstep(.55,.98,abs(q.x)),b=(.5*s+.03)*(1.-.3*k);
        v=smoothstep(0.,.03,d)*smoothstep(b,b*.35,d)*s;w=smoothstep(.12,.0,d)*smoothstep(0.,.03,d)*s+.5*smoothstep(.62,.7,n(vec2(q.x*7.,d*16.-t*4.)))*v;v*=1.-k*k;
      }else if(mode==1){                                       // a ring thrown outward, uneven like a brush
        float R=.25+.7*(1.-pow(1.-k,3.)),b=.2*(1.-k)*(.6+.7*n(vec2(a*3.,2.)))+.02,d=R-r;
        v=smoothstep(0.,.02,d)*smoothstep(b,b*.3,d);w=smoothstep(.05,0.,d)*v;v*=1.-k*k;
      }else{                                                   // glowing petals on the ground, turning slowly
        float p=.62+.2*cos(a*5.+t*.7)+.05*n(vec2(a*4.,t)),body=smoothstep(p,p-.05,r),vein=smoothstep(.13,.0,abs(sin(a*2.5+t*.35))*r*1.3);
        v=body*(.3+.35*smoothstep(p-.3,p,r)+.25*n(q*5.+t));w=smoothstep(.07,0.,abs(r-p+.03))*.9+vein*body*.4;
        float f=smoothstep(0.,.1,k)*smoothstep(1.,.85,k);v*=f;w*=f;
      }
      gl_FragColor=vec4(mix(c,e,clamp(w,0.,1.)),clamp(v+w*.8*step(.001,v),0.,.95));
      #include <colorspace_fragment>
    }`});
const solidPaint=(color,glow)=>new T.ShaderMaterial({transparent:true,toneMapped:false,uniforms:{o:{value:1},c:{value:new T.Vector3(...color)},e:{value:new T.Vector3(...(glow||C.white))}},
  vertexShader:'varying vec3 n,p;void main(){n=normalize(mat3(modelMatrix)*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 c,e;uniform float o;varying vec3 n,p;void main(){float l=dot(normalize(n),normalize(vec3(-.4,.85,.45)))*.5+.5;
    vec3 k=mix(c*vec3(.2,.17,.34),c*.62,smoothstep(.25,.62,l));k=mix(k,mix(c+.05,e,.4),smoothstep(.8,.97,l)*.7);gl_FragColor=vec4(k,o);
    #include <colorspace_fragment>
  }`});
const COAST=new Set(['tied','lamp','lampOut','putAway','putBack','hang','hangGo']);   // the Redmoon weapons don't wait for the switch 
const FLAT=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),GEM=new T.OctahedronGeometry(.2);
const star=(()=>{const s=new T.Shape();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?.17:.62;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r);}return new T.ExtrudeGeometry(s,{depth:.08,bevelSize:.05,bevelThickness:.06,bevelSegments:2}).translate(0,0,-.04);})();
const bell=new T.LatheGeometry([[0,1.05],[.2,1.02],[.34,.88],[.4,.6],[.46,.32],[.62,.08],[.72,0],[.66,-.06],[.5,-.02],[0,-.02]].reverse().map(([x,y])=>new T.Vector2(x,y)),24);
const lantern=new T.LatheGeometry([[0,.34],[.07,.33],[.09,.27],[.2,.17],[.22,0],[.16,-.16],[.08,-.2],[0,-.2]].reverse().map(([x,y])=>new T.Vector2(x,y)),10);
// two strands twisted round each other, hanging a little: one meter long, stretched to fit
const strand=turn=>{const pts=[];for(let i=0;i<=72;i++){const u=i/72,a=u*34+turn;pts.push(new T.Vector3(Math.cos(a)*.055,Math.sin(a)*.055-.34*Math.sin(u*Math.PI),u));}return new T.TubeGeometry(new T.CatmullRomCurve3(pts),110,.05,5);};
const CORD=mergeGeometries([strand(0),strand(Math.PI)]),LAMP=mergeGeometries([new T.LatheGeometry([[0,-.22],[.1,-.22],[.13,-.17],[.2,-.02],[.13,.13],[.1,.17],[0,.17]].map(([x,y])=>new T.Vector2(x,y)),8),new T.ConeGeometry(.19,.13,8).translate(0,.24,0),new T.TorusGeometry(.06,.016,5,10).translate(0,.35,0)].map(g=>{const q=g.index?g.toNonIndexed():g;return q;})),KNOT=new T.TorusKnotGeometry(.24,.06,48,6),TAG=new T.BoxGeometry(.34,.56,.03),TRUNK=new T.BoxGeometry(1.2,.75,.8);
for(const g of [CORD,LAMP,KNOT,TAG,TRUNK,FLAT,GEM,star,bell,lantern])g.userData.kept=true;
const mesh=(g,m)=>{const o=new T.Mesh(g,m);o.userData.shared=true;o.frustumCulled=false;return o;};
const out=x=>1-(1-x)**3;

export function createMarkLooks({scene,player,groundY,addFx,body,play,glowTex}){
  const Y=(p,h=0)=>groundY(p.x,p.z)+h;
  function floor(p,mode,color,size,life,{yaw=0,go=0,edge,follow}={}){
    const m=mesh(FLAT,floorPaint(mode,color,edge)),u=m.material.uniforms;m.position.set(p.x,Y(p,.09),p.z);m.rotation.y=yaw;m.scale.set(size,1,-size);m.renderOrder=3;
    addFx(m,life,(f,k,dt)=>{u.k.value=k;u.t.value+=dt;if(go){const s=go*out(k);m.position.x=p.x+Math.sin(yaw)*s;m.position.z=p.z+Math.cos(yaw)*s;}if(follow)m.position.set(follow.x,Y(follow,.09),follow.z);});return m;
  }
  const glint=(p,color,n=8,h=1)=>play('comboGlint',{x:p.x,z:p.z,y:h},{color});
  const sparks=(p,color,count=10,h=.8)=>play('dodge',{x:p.x,z:p.z},{duration:.1,chance:1,burst:{size:.42,duration:.65,gravity:5,speed:[2,4.6],color,height:h,count}});
  function thing(geo,color,life,upd,glow){const m=mesh(geo,solidPaint(color,glow));addFx(m,life,(f,k,dt)=>upd(m,k,dt,m.material.uniforms.o));return m;}
  // small bright shards flying from one place to another
  function fly(a,b,color,n=3){for(let i=0;i<n;i++){const s=(i-(n-1)/2)*.35;thing(GEM,color,.17+.03*i,(m,k)=>{m.position.set(a.x+(b.x-a.x)*k+s*Math.sin(k*3.1),Y(b,1)+.7*Math.sin(k*3.1),a.z+(b.z-a.z)*k-s*Math.sin(k*3.1));m.rotation.y+=.4;m.scale.set(.7,.7,2.2);m.lookAt(b.x,Y(b,1),b.z);});}}
  const above=(ref,h)=>({x:ref.g.position.x,y:ref.g.position.y+h*((ref.def?.size||1)*.75+.4),z:ref.g.position.z});
  const S={
    thirdWave(p,o){floor(p,0,C.sea,2.3,.5,{yaw:o.yaw,go:o.length});sparks(p,[.5,1.7,2.2],6,.4);},
    knockTwice(p){play('impact',p,{radius:1.5,count:7,color:C.gold,shardLength:.7});},
    stubborn(p){sparks(p,[2.6,.9,.3],5,1.4);},
    splinters(p,o){fly(p,o.to,C.rose,3);},next(p,o){fly(p,o.to,C.gold,2);floor(o.to,1,C.gold,1.5,.35);},
    longReach(p,o){floor(p,1,C.sea,o.radius*1.05,.42);play('cleave',p,{radius:o.radius,span:6.2,color:[.2,1.1,1.6]});},
    angry(p){floor(p,1,[1.6,.22,.16],1.6,.4);},grudge(p){play('trail',p,{radius:1.9,duration:.35});},
    openingMove(p){play('starStrike',p,{});sparks(p,[2.6,2.1,.8],9);},
    echoingQ(p){floor(p,1,C.violet,1.7,.4);},
    lingeringW(p,o){floor(p,2,C.violet,o.radius*1.35,o.seconds,{edge:[1.5,.9,1.7]});},
    marked(p,o){const ref=o.ref;thing(GEM,[.6,.25,1.5],6,(m,k,dt,a)=>{const gone=ref.dead||!isMarked(ref);if(gone){a.value-=dt*9;if(a.value<=0){m.visible=false;return;}}const q=above(ref,2.3);m.position.set(q.x,q.y+.08*Math.sin(k*60),q.z);m.rotation.y+=dt*3;m.scale.set(1.05,1.75,1.05);},[1.2,.8,1.9]);},
    markPop(p){floor(p,1,C.violet,1.7,.36);sparks(p,[1.7,.9,2.8],10,1.3);},
    again(p){thing(star,C.gold,.7,(m,k,dt,a)=>{m.position.set(player.position.x,Y(player.position,2.3+.5*out(k)),player.position.z);m.rotation.y=k*7;m.scale.setScalar(.9*Math.sin(Math.min(1,k*1.5)*Math.PI*.5));a.value=1-k**4;});floor(p,1,C.gold,1.8,.45);},
    patience(p){floor(p,1,C.white,2.2,.5,{edge:C.gold});},
    hungryCrown(p){sparks(p,[2.5,1.7,.3],5,2);},afterglow(p,o){floor(p,1,C.gold,o.radius*1.05,.38,{edge:C.rose});},
    leftBehind(p,o){
      const src=body();if(!src)return;
      const notes=[];src.traverse(m=>{notes.push([m,m.userData]);m.userData={};});   // notes on the parts point back at the parts: they can't be copied
      let g;try{g=SkeletonUtils.clone(src);}finally{for(const [m,u] of notes)m.userData=u;}
      const paint=new T.MeshBasicMaterial({color:new T.Color(.12,.62,1.05),transparent:true,opacity:.62,depthWrite:false,toneMapped:false}),drop=[];
      g.traverse(m=>{if(m.isMesh){if(m.isInstancedMesh||[].concat(m.material).some(x=>x.isShaderMaterial))drop.push(m);else{m.material=paint;m.userData={shared:true};m.castShadow=false;}}});for(const m of drop)m.removeFromParent();
      const root=new T.Group();src.updateWorldMatrix(true,false);src.matrixWorld.decompose(g.position,g.quaternion,g.scale);root.add(g);
      floor(p,1,C.sea,1.8,.45);addFx(root,o.seconds,(f,k,dt)=>{paint.opacity=.62*Math.min(1,(1-k)*7)*(.86+.14*Math.sin(k*40));if(k>.96&&!f.pop){f.pop=1;sparks(p,[.4,1.5,2.4],12,1);}});
    },
    closeCall(p){floor(p,1,C.mint,2,.42);thing(star,C.mint,.55,(m,k,dt,a)=>{m.position.set(player.position.x,Y(player.position,2.2+.4*k),player.position.z);m.rotation.z=k*3;m.scale.setScalar(.7*Math.sin(Math.min(1,k*1.8)*1.57));a.value=1-k**3;});},
    rippleStep(p,o){floor(p,1,C.sea,o.radius*1.15,.5);play('tideWave',p,{radius:o.radius,duration:.45});},
    stillWater(p){floor(p,2,C.sea,1.8,1.4,{follow:player.position});play('potion',p,{color:[.3,1.5,2.4]});},
    badIdea(p,o){floor(p,1,C.rose,o.radius*1.1,.45);play('ice',p,{radius:o.radius*.7,count:10,length:1.2,color:[2.2,.5,1.3]});},
    secondWind(p){play('wind',p,{radius:1.5,duration:.7});floor(p,1,C.mint,2,.5);},
    sharedCup(p,o){floor(p,1,C.rose,o.radius*1.05,.55);sparks(p,[2.6,.7,1.3],18,1);},
    brightSpoils(p){const a={x:p.x,z:p.z};thing(star,C.gold,.75,(m,k,dt,o)=>{const u=Math.max(0,(k-.4)/.6),q=player.position;m.position.set(a.x+(q.x-a.x)*u*u,Y(a,.7+.9*Math.sin(Math.min(1,k*2)*1.57)),a.z+(q.z-a.z)*u*u);m.rotation.y+=dt*6;m.scale.setScalar(.75);if(k>=.98)floor(q,1,C.gold,1.6,.4);});},
    notYet(p){floor(p,1,C.white,4,.8,{edge:C.gold});floor(p,1,C.gold,2.6,.6);thing(star,C.gold,1.2,(m,k,dt,a)=>{m.position.set(player.position.x,Y(player.position,2.4+.7*out(k)),player.position.z);m.rotation.y=k*8;m.scale.setScalar(1.5*Math.sin(Math.min(1,k*2.2)*1.57));a.value=1-k**4;});sparks(p,[2.8,2.4,1.4],26,1);},
    // the orange weapons
    bell(p,o){thing(bell,C.gold,1.15,(m,k,dt,a)=>{const s=1.7*Math.min(1,k*7);m.position.set(player.position.x,Y(player.position,2.3),player.position.z);m.scale.setScalar(s);m.rotation.x=-.25;m.rotation.z=.75*Math.sin(k*13)*(1-k);a.value=Math.min(1,(1-k)*4);});
      floor(p,1,C.gold,o.radius*1.05,.75);floor(p,1,C.white,o.radius*.8,.55,{edge:C.gold});},
    comet(p,o){let target=null;const from=new T.Vector3();thing(star,[1.35,1.05,.5],o.seconds,(m,k,dt)=>{const q=player.position,a=k*13;
      if(k<.78)from.set(q.x+Math.sin(a)*1.7,Y(q,1.4+.4*Math.sin(a*.7)),q.z+Math.cos(a)*1.7);else target??=o.find();
      if(k<.78||!target)m.position.copy(from);else{const u=(k-.78)/.22;m.position.set(from.x+(target.x-from.x)*u*u,from.y+1.2*Math.sin(u*3.1)-.8*u,from.z+(target.z-from.z)*u*u);}
      m.scale.setScalar(.95);m.rotation.y+=dt*8;m.rotation.z+=dt*5;if((m.userData.s=(m.userData.s||0)+dt)>.07){m.userData.s=0;sparks({x:m.position.x,z:m.position.z},[.6,1.3,2.8],2,m.position.y-Y(m.position));}});},
    cometHit(p){play('starStrike',p,{});floor(p,1,[.4,.8,1.7],2.4,.5,{edge:C.gold});sparks(p,[1,1.6,2.8],18);},
    wink(p){const a={x:p.x+.9,z:p.z+.5};thing(star,C.white,1.6,(m,k,dt,o)=>{m.position.set(a.x,Y(a,1.5+.12*Math.sin(k*18)),a.z);m.scale.set(1,k>.35&&k<.45?.12:1,1);m.rotation.y=.5;o.value=Math.min(1,(1-k)*6);},C.gold);floor(a,1,C.rose,1.5,.5);},
// the Redmoon Coast
    tied(p,o){const R=o.refs.map(r=>r);for(let i=1;i<R.length;i++){const a=R[0],b=R[i];thing(CORD,C.red,o.seconds,(m,k,dt,q)=>{if(a.dead||b.dead){m.visible=false;return;}const A=a.g.position,B=b.g.position,d=Math.hypot(B.x-A.x,B.z-A.z);m.position.set(A.x,A.y+.75,A.z);m.rotation.set(Math.atan2(A.y-B.y,d),Math.atan2(B.x-A.x,B.z-A.z),0,'YXZ');m.scale.set(1.15,1.15*Math.max(.25,1-d*.06),Math.max(.1,d));q.value=Math.min(1,(1-k)*8);},[1.7,.8,.6]);}
      for(const r of R)thing(KNOT,C.red,o.seconds,(m,k,dt,q)=>{if(r.dead){m.visible=false;return;}const g=r.g.position;m.position.set(g.x,g.y+.75,g.z);m.scale.setScalar((r.def?.size||1)*Math.min(1,k*14));q.value=Math.min(1,(1-k)*8);},[1.7,.8,.6]);sparks(p,[2.6,.5,.6],8);},
    lamp(p,o){const a0=o.n*.698;const halo=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(1.6,.8,.22),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));halo.scale.setScalar(1.15);const lampy=thing(LAMP,[1.6,.95,.25],40,(m,k,dt,q)=>{halo.material.opacity=q.value*(.7+.15*Math.sin(k*900+o.n));const P=player.position,t=(m.userData.t=(m.userData.t||0)+dt),a=a0+t*.8;m.position.set(P.x+Math.sin(a)*1.25,Y(P,1.25+.14*Math.sin(t*2.6+o.n)),P.z+Math.cos(a)*1.25);m.scale.setScalar(.8*Math.min(1,t*5));if(o.out())q.value=Math.max(0,q.value-dt*7);if(q.value<=0)m.visible=false;},[1.8,1.5,.9]);lampy.add(halo);floor(p,1,C.gold,1.1,.3);},
    lampOut(p,o){fly(p,o.to,[1.7,1.05,.3],1);sparks(o.to,[2.6,1.6,.4],5);},
    putAway(p,o){floor(p,1,C.white,1.6,.4,{edge:C.gold});sparks(p,[2.2,2,1.6],12,1);thing(TAG,C.white,o.seconds+.1,(m,k,dt,q)=>{m.position.set(p.x+.3*Math.sin(k*14),Y(p,1.4+3.2*out(k)),p.z);m.rotation.set(0,k*5,.5*Math.sin(k*11));m.scale.setScalar(1.3*Math.min(1,k*8));q.value=Math.min(1,(1-k)*6);},C.gold);if(!o.ref)thing(TRUNK,[.75,.32,.2],o.seconds,(m,k)=>{const u=Math.max(0,(k-.7)/.3);m.visible=k>.7;m.position.set(p.x,Y(p,.4+6*(1-u*u)),p.z);m.rotation.y=k*4;},[1.5,1,.4]);},
    putBack(p,o){floor(p,1,[1.5,.9,.4],o.radius*1.1,.5);play('impact',p,{radius:o.radius,count:10,color:C.gold,shardLength:.8});sparks(p,[2.2,1.6,.9],14,.4);},
    hang(p,o){thing(GEM,C.red,o.seconds,(m,k,dt,q)=>{const t=(m.userData.t=(m.userData.t||0)+dt);m.position.set(p.x,Y(p,1.5+.1*Math.sin(t*4+o.n)),p.z);m.scale.set(.5,2.1*Math.min(1,t*7),.5);m.rotation.y=t*3;if(o.gone())q.value=Math.max(0,q.value-dt*14);if(q.value<=0)m.visible=false;},[1.8,1.1,.7]);},
    hangGo(p,o){fly(p,o.to,C.red,1);floor(o.to,1,C.red,1.1,.28);},
    parade(p,o){const cols=[C.rose,C.gold,C.mint,C.sea,C.violet];for(let i=0;i<5;i++)thing(lantern,cols[i],o.seconds+.25,(m,k,dt,a)=>{const q=!o.ref||o.ref.dead?p:o.ref.g.position,b=k*9-i*.55,R=1.35*(1+.3*((o.ref?.def?.size||1)-1));m.position.set(q.x+Math.sin(b)*R,Y(q,.45+.28*Math.abs(Math.sin(k*30+i))),q.z+Math.cos(b)*R);m.rotation.set(0,b,.2*Math.sin(k*30+i));m.scale.setScalar(1.2);a.value=Math.min(1,k*8)*Math.min(1,(1-k)*7);});}
  };
  let isMarked=()=>true;
  return {
    show(kind,p,o={}){if(NEW.markLooks||COAST.has(kind))S[kind]?.({x:p.x,z:p.z},o);},
    watch(f){isMarked=f;},
    // one of each paint for the loading screen (js/game/warmFight.js)
    samples(){return [mesh(FLAT,floorPaint(0,C.sea)),mesh(GEM,solidPaint(C.sea))];}
  };
}
