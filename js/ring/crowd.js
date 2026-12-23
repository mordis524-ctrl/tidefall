// THE CROWD OF THE BIG RING. Everybody is a painted picture of the real person (assets/art/ring/crowd.webp), one flat card each, all in one draw
// call: a full house of 200 is 400 triangles. Who comes: js/data/ring/crowd.js.
//   const crowd=createCrowd({seats, heroAt:()=>[x,z]});  root.add(crowd.mesh)
//   crowd.fill(ids of the guests who are here)      crowd.mood({noise 0..1, lean 0..1})   how loud it is, how many hold their breath
//   crowd.jump(seconds) everybody up     crowd.wave() once around     crowd.seatOf(id) -> [x, y, z] over that person's head     crowd.some() a seat that is taken
import * as THREE from 'three';
import {GUESTS,LOCALS,BACKS,CELL,WIDE,POSES,PAINTED} from '../data/ring/crowd.js';
const SIT=0,CHEER=1,LEAN=2,W=1.62,H=W*CELL[1]/CELL[0];
const VERT=`attribute vec3 seat;attribute vec4 who;attribute vec3 tint;uniform float time,noise,wide,rows;uniform vec2 hero;varying vec2 vU;varying vec3 vC;varying float vSoft;
void main(){
  float seed=who.z,pose=who.y,flip=who.w,n=who.x*${POSES}.+pose,col=mod(n,wide),row=floor(n/wide);
  vU=vec2((col+(flip>.5?1.-uv.x:uv.x))/wide,1.-(row+1.-uv.y)/rows);
  float up=pose>.5&&pose<1.5?1.:0.,beat=abs(sin(time*(5.+seed*2.6)+seed*40.)),hop=up*beat*(.10+.16*noise)+(1.-up)*.02*sin(time*1.7+seed*30.);
  vec4 c=modelMatrix*vec4(seat+vec3(0.,.95+hop,0.),1.);vec4 p=viewMatrix*c;float a=(1.-up)*.035*sin(time*(.9+seed)+seed*20.)+up*.09*sin(time*(4.+seed*3.)+seed*9.);
  vec2 q=vec2(position.x*${W.toFixed(2)},position.y*${H.toFixed(3)}+${(H/2).toFixed(3)});q=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));q.y-=${(H/2).toFixed(3)};
  p.xy+=q;p.z+=.34;gl_Position=projectionMatrix*p;vC=tint;
  vSoft=smoothstep(3.2,1.4,length(seat.xz-hero-vec2(0.,1.6)))*step(hero.y,seat.z);
}`;
const FRAG=`uniform sampler2D map;uniform vec3 light,dark;uniform float flash;varying vec2 vU;varying vec3 vC;varying float vSoft;
void main(){vec4 t=texture2D(map,vU);if(t.a<.45)discard;vec2 s=mod(gl_FragCoord.xy,4.);if(vSoft>.02&&mod(floor(s.x)+floor(s.y)*2.,4.)/4.<vSoft*.9)discard;
  vec3 c=t.rgb*vC;float l=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(l),.14);gl_FragColor=vec4(c*light+dark*(1.-l)*.35+c*flash,1.);
  #include <colorspace_fragment>
}`;
export function createCrowd({seats,heroAt=()=>[0,0],full=128}){
  let here;const ready=new Promise(r=>{here=r;}),map=new THREE.TextureLoader().load(new URL('../../assets/art/ring/crowd.webp',import.meta.url).href,()=>here(),undefined,()=>here());map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;map.generateMipmaps=true;
  const most=seats.length,geo=new THREE.InstancedBufferGeometry(),flat=new THREE.PlaneGeometry(1,1);geo.index=flat.index;geo.setAttribute('position',flat.attributes.position);geo.setAttribute('uv',flat.attributes.uv);
  const seat=new THREE.InstancedBufferAttribute(new Float32Array(most*3),3),who=new THREE.InstancedBufferAttribute(new Float32Array(most*4),4),tint=new THREE.InstancedBufferAttribute(new Float32Array(most*3),3);who.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('seat',seat);geo.setAttribute('who',who);geo.setAttribute('tint',tint);geo.instanceCount=0;
  const u={map:{value:map},time:{value:0},noise:{value:0},wide:{value:WIDE},rows:{value:Math.ceil(PAINTED*POSES/WIDE)},hero:{value:new THREE.Vector2()},light:{value:new THREE.Color(1.02,.92,.92)},dark:{value:new THREE.Color('#2a1650')},flash:{value:0}};
  const mesh=new THREE.Mesh(geo,new THREE.ShaderMaterial({uniforms:u,vertexShader:VERT,fragmentShader:FRAG,side:THREE.DoubleSide,toneMapped:false}));mesh.frustumCulled=false;mesh.userData.painted=mesh.userData.tfFixed=true;mesh.name='crowd';
  const roll=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7+7)*43758.5453;return s-Math.floor(s);};
  let taken=[],mood={noise:.12,lean:0},up=0,wave=-9,tick=0,clock=0,guests=[];
  // the best seats go to the people he helped: north side, low rows, and as near to the middle as they come
  const angle=s=>Math.atan2(s[0],s[2]),north=s=>Math.abs(Math.abs(angle(s))-Math.PI),order=seats.map((s,i)=>i).filter(i=>Math.abs(angle(seats[i]))>.62).sort((a,b)=>(north(seats[a])+seats[a][4]*.42+roll(a)*.3)-(north(seats[b])+seats[b][4]*.42+roll(b)*.3));
  const south=seats.map((s,i)=>i).filter(i=>Math.abs(angle(seats[i]))<=.95&&seats[i][4]===0&&roll(i,5)<.42);
  function fill(ids,keep=[]){
    guests=ids.filter(id=>GUESTS.some(g=>g[0]===id));taken=[];const free=order.filter(i=>!keep.some(([x,z,r])=>Math.hypot(seats[i][0]-x,seats[i][2]-z)<r)),used=new Set(),put=(i,cell,id=null)=>{used.add(i);taken.push({i,cell,id,s:seats[i],seed:roll(i,1),pose:SIT});};
    guests.forEach((id,k)=>put(free[Math.floor(k*1.35)],GUESTS.findIndex(g=>g[0]===id),id));
    const rest=free.filter(i=>!used.has(i)),want=Math.min(rest.length,full+guests.length);let last=-1;
    for(const i of rest.map(i=>[roll(i,2)+seats[i][4]*.05,i]).sort((a,b)=>a[0]-b[0]).slice(0,want).map(x=>x[1])){let c=Math.floor(roll(i,3)*LOCALS.length);if(c===last)c=(c+5)%LOCALS.length;last=c;put(i,GUESTS.length+c);}
    for(const i of south)if(!keep.some(([x,z,r])=>Math.hypot(seats[i][0]-x,seats[i][2]-z)<r))put(i,GUESTS.length+LOCALS.length+Math.floor(roll(i,4)*BACKS.length));
    taken.forEach((t,n)=>{const [x,y,z,,tier]=t.s,back=t.cell>=GUESTS.length+LOCALS.length,k=1.05-tier*.15-(back?.42:0);seat.setXYZ(n,x,y-.42,z);const w=.96+.08*t.seed;tint.setXYZ(n,k*w*1.06,k*(1-.03*tier),k*(1.02+.05*tier));who.setXYZW(n,t.cell,SIT,t.seed,back?(t.seed>.5?1:0):x>0?1:0);});
    geo.instanceCount=taken.length;seat.needsUpdate=tint.needsUpdate=who.needsUpdate=true;
  }
  function update(dt){
    clock+=dt;u.time.value=clock;u.noise.value+=(mood.noise-u.noise.value)*Math.min(1,dt*3);const [hx,hz]=heroAt();u.hero.value.set(hx,hz);up=Math.max(0,up-dt);wave+=dt*2.1;u.flash.value=Math.max(0,u.flash.value-dt*1.6);
    if((tick-=dt)>0)return;tick=.09;let change=false;
    taken.forEach((t,n)=>{const a=(angle(t.s)+Math.PI*2)%(Math.PI*2),r=roll(n,Math.floor(clock*(.8+t.seed)+t.seed*9)),w=Math.abs(a-(wave*2-Math.PI*0))<.5;
      const pose=up>0||(wave<Math.PI*1.1&&wave>0&&w)?(up>0&&t.seed>.93?LEAN:CHEER):r<u.noise.value*.92?CHEER:r>1-mood.lean*.8?LEAN:SIT;if(pose!==t.pose){t.pose=pose;who.setY(n,pose);change=true;}});
    if(change)who.needsUpdate=true;
  }
  return {mesh,ready,fill,update,u,get guests(){return guests;},mood(m){Object.assign(mood,m);},jump(s=1.6,flash=.1){up=Math.max(up,s);u.flash.value=flash;},wave(){wave=0;},
    seatOf(id){const t=taken.find(x=>x.id===id);return t?[t.s[0],t.s[1]+1.5,t.s[2]]:null;},some(k=Math.random()){const l=taken.filter(t=>!t.id&&t.cell<GUESTS.length+LOCALS.length&&t.s[4]<3);const t=l[Math.floor(k*l.length)];return t?[t.s[0],t.s[1]+1.5,t.s[2]]:[0,3,-10];},
    get count(){return taken.length;}};
}
