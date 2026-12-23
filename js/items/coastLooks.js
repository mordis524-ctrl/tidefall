// WHAT THE FOUR REDMOON WEAPONS LOOK LIKE when they work: the red cord, the lamps, the coat check tag and the waiting blows. Rules: js/items/markCombat.js
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const C={sea:[.16,.95,1.35],gold:[1.5,.85,.18],rose:[1.5,.36,.62],violet:[.72,.42,1.6],mint:[.3,1.35,.85],white:[1.5,1.45,1.25],red:[1.5,.16,.26]};
// a ring thrown outward, uneven like a brush
const ringPaint=(color,edge)=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,
  uniforms:{k:{value:0},t:{value:0},c:{value:new T.Vector3(...color)},e:{value:new T.Vector3(...(edge||C.white))}},
  vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float k,t;uniform vec3 c,e;varying vec2 q;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){
      float r=length(q),a=atan(q.x,q.y),v=0.,w=0.;
      float R=.25+.7*(1.-pow(1.-k,3.)),b=.2*(1.-k)*(.6+.7*n(vec2(a*3.,2.)))+.02,d=R-r;
      v=smoothstep(0.,.02,d)*smoothstep(b,b*.3,d);w=smoothstep(.05,0.,d)*v;v*=1.-k*k;
      gl_FragColor=vec4(mix(c,e,clamp(w,0.,1.)),clamp(v+w*.8*step(.001,v),0.,.95));
      #include <colorspace_fragment>
    }`});
const solidPaint=(color,glow)=>new T.ShaderMaterial({transparent:true,toneMapped:false,uniforms:{o:{value:1},c:{value:new T.Vector3(...color)},e:{value:new T.Vector3(...(glow||C.white))}},
  vertexShader:'varying vec3 n,p;void main(){n=normalize(mat3(modelMatrix)*normal);p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 c,e;uniform float o;varying vec3 n,p;void main(){float l=dot(normalize(n),normalize(vec3(-.4,.85,.45)))*.5+.5;
    vec3 k=mix(c*vec3(.2,.17,.34),c*.62,smoothstep(.25,.62,l));k=mix(k,mix(c+.05,e,.4),smoothstep(.8,.97,l)*.7);gl_FragColor=vec4(k,o);
    #include <colorspace_fragment>
  }`});
const FLAT=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),GEM=new T.OctahedronGeometry(.2);
// two strands twisted round each other, hanging a little: one meter long, stretched to fit
const strand=turn=>{const pts=[];for(let i=0;i<=72;i++){const u=i/72,a=u*34+turn;pts.push(new T.Vector3(Math.cos(a)*.055,Math.sin(a)*.055-.34*Math.sin(u*Math.PI),u));}return new T.TubeGeometry(new T.CatmullRomCurve3(pts),110,.05,5);};
const CORD=mergeGeometries([strand(0),strand(Math.PI)]),LAMP=mergeGeometries([new T.LatheGeometry([[0,-.22],[.1,-.22],[.13,-.17],[.2,-.02],[.13,.13],[.1,.17],[0,.17]].map(([x,y])=>new T.Vector2(x,y)),8),new T.ConeGeometry(.19,.13,8).translate(0,.24,0),new T.TorusGeometry(.06,.016,5,10).translate(0,.35,0)].map(g=>{const q=g.index?g.toNonIndexed():g;return q;})),KNOT=new T.TorusKnotGeometry(.24,.06,48,6),TAG=new T.BoxGeometry(.34,.56,.03),TRUNK=new T.BoxGeometry(1.2,.75,.8);
for(const g of [CORD,LAMP,KNOT,TAG,TRUNK,FLAT,GEM])g.userData.kept=true;
const mesh=(g,m)=>{const o=new T.Mesh(g,m);o.userData.shared=true;o.frustumCulled=false;return o;};
const out=x=>1-(1-x)**3;

export const COAST=new Set(['tied','lamp','lampOut','putAway','putBack','hang','hangGo']);
export function createCoastLooks({player,groundY,addFx,play,glowTex}){
  const Y=(p,h=0)=>groundY(p.x,p.z)+h;
  function floor(p,color,size,life,{edge}={}){
    const m=mesh(FLAT,ringPaint(color,edge)),u=m.material.uniforms;m.position.set(p.x,Y(p,.09),p.z);m.scale.set(size,1,-size);m.renderOrder=3;
    addFx(m,life,(f,k)=>{u.k.value=k;});return m;
  }
  const sparks=(p,color,count=10,h=.8)=>play('dodge',{x:p.x,z:p.z},{duration:.1,chance:1,burst:{size:.42,duration:.65,gravity:5,speed:[2,4.6],color,height:h,count}});
  function thing(geo,color,life,upd,glow){const m=mesh(geo,solidPaint(color,glow));addFx(m,life,(f,k,dt)=>upd(m,k,dt,m.material.uniforms.o));return m;}
  // small bright shards flying from one place to another
  function fly(a,b,color,n=3){for(let i=0;i<n;i++){const s=(i-(n-1)/2)*.35;thing(GEM,color,.17+.03*i,(m,k)=>{m.position.set(a.x+(b.x-a.x)*k+s*Math.sin(k*3.1),Y(b,1)+.7*Math.sin(k*3.1),a.z+(b.z-a.z)*k-s*Math.sin(k*3.1));m.rotation.y+=.4;m.scale.set(.7,.7,2.2);m.lookAt(b.x,Y(b,1),b.z);});}}
  return {
    tied(p,o){const R=o.refs.map(r=>r);for(let i=1;i<R.length;i++){const a=R[0],b=R[i];thing(CORD,C.red,o.seconds,(m,k,dt,q)=>{if(a.dead||b.dead){m.visible=false;return;}const A=a.g.position,B=b.g.position,d=Math.hypot(B.x-A.x,B.z-A.z);m.position.set(A.x,A.y+.75,A.z);m.rotation.set(Math.atan2(A.y-B.y,d),Math.atan2(B.x-A.x,B.z-A.z),0,'YXZ');m.scale.set(1.15,1.15*Math.max(.25,1-d*.06),Math.max(.1,d));q.value=Math.min(1,(1-k)*8);},[1.7,.8,.6]);}
      for(const r of R)thing(KNOT,C.red,o.seconds,(m,k,dt,q)=>{if(r.dead){m.visible=false;return;}const g=r.g.position;m.position.set(g.x,g.y+.75,g.z);m.scale.setScalar((r.def?.size||1)*Math.min(1,k*14));q.value=Math.min(1,(1-k)*8);},[1.7,.8,.6]);sparks(p,[2.6,.5,.6],8);},
    lamp(p,o){const a0=o.n*.698;const halo=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:new T.Color(1.6,.8,.22),transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));halo.scale.setScalar(1.15);const lampy=thing(LAMP,[1.6,.95,.25],40,(m,k,dt,q)=>{halo.material.opacity=q.value*(.7+.15*Math.sin(k*900+o.n));const P=player.position,t=(m.userData.t=(m.userData.t||0)+dt),a=a0+t*.8;m.position.set(P.x+Math.sin(a)*1.25,Y(P,1.25+.14*Math.sin(t*2.6+o.n)),P.z+Math.cos(a)*1.25);m.scale.setScalar(.8*Math.min(1,t*5));if(o.out())q.value=Math.max(0,q.value-dt*7);if(q.value<=0)m.visible=false;},[1.8,1.5,.9]);lampy.add(halo);floor(p,C.gold,1.1,.3);},
    lampOut(p,o){fly(p,o.to,[1.7,1.05,.3],1);sparks(o.to,[2.6,1.6,.4],5);},
    putAway(p,o){floor(p,C.white,1.6,.4,{edge:C.gold});sparks(p,[2.2,2,1.6],12,1);thing(TAG,C.white,o.seconds+.1,(m,k,dt,q)=>{m.position.set(p.x+.3*Math.sin(k*14),Y(p,1.4+3.2*out(k)),p.z);m.rotation.set(0,k*5,.5*Math.sin(k*11));m.scale.setScalar(1.3*Math.min(1,k*8));q.value=Math.min(1,(1-k)*6);},C.gold);if(!o.ref)thing(TRUNK,[.75,.32,.2],o.seconds,(m,k)=>{const u=Math.max(0,(k-.7)/.3);m.visible=k>.7;m.position.set(p.x,Y(p,.4+6*(1-u*u)),p.z);m.rotation.y=k*4;},[1.5,1,.4]);},
    putBack(p,o){floor(p,[1.5,.9,.4],o.radius*1.1,.5);play('impact',p,{radius:o.radius,count:10,color:C.gold,shardLength:.8});sparks(p,[2.2,1.6,.9],14,.4);},
    hang(p,o){thing(GEM,C.red,o.seconds,(m,k,dt,q)=>{const t=(m.userData.t=(m.userData.t||0)+dt);m.position.set(p.x,Y(p,1.5+.1*Math.sin(t*4+o.n)),p.z);m.scale.set(.5,2.1*Math.min(1,t*7),.5);m.rotation.y=t*3;if(o.gone())q.value=Math.max(0,q.value-dt*14);if(q.value<=0)m.visible=false;},[1.8,1.1,.7]);},
    hangGo(p,o){fly(p,o.to,C.red,1);floor(o.to,C.red,1.1,.28);},
  };
}
