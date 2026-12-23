// HATS, TOOLS AND OTHER THINGS PEOPLE CARRY: small shapes made in code, one mesh each (colors in the corners, toon light, an ink line).
//   PIECES[name](colors) -> [{on:'head'|'chest'|'hips'|'handR'|'handL'|'ground', mesh}]    who wears what: js/data/people/redmoonDress.js
// Sizes are for a grown-up of 1.85 m who looks toward +z, +y up; x below 0 is their right side. A piece starts at the bone it hangs on:
// head = the bottom of the skull (the crown is .27 higher), chest = between the shoulder blades, hips = the belt, hand = the palm.
import * as THREE from 'three';
import {outline,toonOf} from '../core.js';

const BASE={
  ball:new THREE.IcosahedronGeometry(1,2),rod:new THREE.CylinderGeometry(1,1,1,14),cone:new THREE.CylinderGeometry(.12,1,1,14),cup:new THREE.CylinderGeometry(1,.72,1,14,1,false),
  box:new THREE.BoxGeometry(1,1,1),ring:new THREE.TorusGeometry(1,.16,7,22),thin:new THREE.TorusGeometry(1,.09,6,22),half:new THREE.SphereGeometry(1,16,8,0,Math.PI*2,0,Math.PI/2),
  arc:new THREE.TorusGeometry(1,.1,6,14,Math.PI),
  wrap:new THREE.CylinderGeometry(1,1.12,1,14,3,true,-1.05,2.1),       // a piece of cloth laid around the front
};
const paint=toonOf(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide}));
const glows=new Map();
// put(shape, color, [x,y,z], [w,h,d] or number, [rx,ry,rz])   line(color, [[x,y,z],...], thickness)   '+#hex' = a light
export function sculpt(draw,{ink=.012}={}){
  const P=[],N=[],C=[],lit=[],m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),v=new THREE.Vector3(),n=new THREE.Vector3(),nm=new THREE.Matrix3(),c=new THREE.Color(),s=new THREE.Vector3();
  function add(shape,color,at,size,quat){
    const g=BASE[shape].index?BASE[shape].toNonIndexed():BASE[shape],a=g.attributes.position,b=g.attributes.normal,light=color[0]==='+';
    const w=Array.isArray(size)?size:[size,size,size];m.compose(v.fromArray(at),quat,s.fromArray(w));nm.getNormalMatrix(m);c.set(light?color.slice(1):color);
    const out=light?(lit.push({color:color.slice(1),P:[]}),lit.at(-1).P):P;
    for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const y=v.y;v.applyMatrix4(m);out.push(v.x,v.y,v.z);if(light)continue;
      n.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();N.push(n.x,n.y,n.z);const k=.82+.18*Math.min(1,Math.max(0,y*.5+.5));C.push(c.r*k,c.g*k,c.b*k);}
  }
  const put=(shape,color,at,size,turn=[0,0,0])=>add(shape,color,at,size,q.setFromEuler(e.set(...turn,'YXZ')));
  const UP=new THREE.Vector3(0,1,0),d=new THREE.Vector3();
  const line=(color,pts,r,ends=true)=>{for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const l=d.length();add('rod',color,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[r,l,r],q.setFromUnitVectors(UP,d.normalize()));if(ends)add('ball',color,b,r,q.identity());}};
  draw(put,line);
  const root=new THREE.Group(),g=new THREE.BufferGeometry();
  if(P.length){g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
    const o=new THREE.Mesh(g,paint);o.castShadow=true;root.add(o);if(ink)outline(root,ink);}
  for(const l of lit){const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(l.P,3));if(!glows.has(l.color))glows.set(l.color,new THREE.MeshBasicMaterial({color:new THREE.Color(l.color).multiplyScalar(1.7),toneMapped:false}));
    const o=new THREE.Mesh(h,glows.get(l.color));o.userData.painted=true;root.add(o);}
  root.traverse(o=>{o.userData.painted=true;});
  return root;
}
const WOOD='#7a4d30',DARK='#4a2d22',BRASS='#e0a530',IRON='#7d8794',PAPER='#f4ead2';
const spin=(n,f)=>{for(let i=0;i<n;i++)f(i/n*Math.PI*2,i);};
const on=(bone,draw,o)=>({on:bone,mesh:sculpt(draw,o)}),face=(draw,o)=>({on:'head',face:true,mesh:sculpt(draw,o)});
// a small lantern, used by several
const lantern=(put,x,y,z,s=1)=>{put('rod',DARK,[x,y-.075*s,z],[.05*s,.02*s,.05*s]);put('rod','+#ffc45c',[x,y,z],[.04*s,.11*s,.04*s]);put('cone','#1f7f86',[x,y+.085*s,z],[.07*s,.07*s,.07*s]);put('thin',BRASS,[x,y+.135*s,z],.022*s);spin(4,a=>put('rod',DARK,[x+Math.sin(a)*.044*s,y,z+Math.cos(a)*.044*s],[.006*s,.14*s,.006*s]));};

export const PIECES={
  // ---------- on the head ----------
  strawHat:(c='#d9b35c',b='#7a3b2a')=>[on('head',(put,line)=>{put('rod',c,[0,.205,-.01],[.31,.018,.33],[-.06,0,0]);put('thin',c,[0,.2,-.01],[.31,.33,.31],[Math.PI/2-.06,0,0]);put('half',c,[0,.205,-.015],[.165,.15,.175]);put('rod',b,[0,.235,-.015],[.168,.045,.178]);spin(9,a=>line('#fff1c4',[[Math.sin(a)*.18,.216,Math.cos(a)*.19],[Math.sin(a)*.285,.212,Math.cos(a)*.305]],.004,false));})],
  topHat:(c='#2a3f8a',b=BRASS)=>[on('head',put=>{put('rod',c,[0,.21,-.01],[.22,.02,.24]);put('rod',c,[0,.36,-.02],[.145,.3,.155],[-.05,0,0]);put('rod',b,[0,.25,-.012],[.15,.05,.16]);put('ball',b,[.11,.27,.1],.03);})],
  tricorn:(c='#7a1f2e',b=BRASS)=>[on('head',(put,line)=>{put('half',c,[0,.2,-.01],[.17,.13,.18]);spin(3,a=>{const x=Math.sin(a+Math.PI),z=Math.cos(a+Math.PI);put('box',c,[x*.17,.25,z*.17-.01],[.36,.12,.025],[-.35,a+Math.PI,0]);});spin(3,a=>{const p=k=>[Math.sin(a+k)*.31,.27,Math.cos(a+k)*.31-.01];line(b,[p(0),p(Math.PI/3*1).map((v,i)=>i===1?.315:v*.62),p(Math.PI/3*2)],.011);});put('ball','#fff4d6',[-.19,.3,.12],[.03,.09,.03],[0,0,.5]);})],
  cap:(c='#23606b')=>[on('head',put=>{put('half',c,[0,.165,-.02],[.182,.125,.195]);put('ball',c,[0,.21,.02],[.175,.06,.185]);put('half',c,[0,.18,.13],[.13,.03,.12],[.15,0,0]);put('ball',c,[0,.285,-.01],.022);})],
  knitCap:(c='#39465a')=>[on('head',put=>{put('half',c,[0,.15,-.02],[.182,.18,.19]);put('ring',c,[0,.165,-.02],[.165,.175,.22],[Math.PI/2,0,0]);spin(12,a=>put('rod',c,[Math.sin(a)*.178,.165,Math.cos(a)*.188-.02],[.016,.07,.016]));put('ball','#e8e2d2',[0,.345,-.02],.042);})],
  headscarf:(c='#d9a827')=>[on('head',put=>{put('half',c,[0,.09,-.02],[.186,.225,.2],[-.16,0,0]);put('thin',c,[0,.15,-.0],[.176,.19,.22],[Math.PI/2-.2,0,0]);put('ball',c,[0,.05,-.2],[.045,.04,.045]);for(const s of [-1,1])put('cone',c,[s*.035,-.02,-.225],[.045,.13,.025],[.2,0,-s*.35]);})],
  hood:(c='#241d2b')=>[on('head',put=>{put('half',c,[0,.09,-.045],[.215,.235,.215],[-.12,0,0]);put('ring',c,[0,.13,.05],[.175,.19,.3],[-.1,0,0]);put('ball',c,[0,.0,-.08],[.23,.14,.17]);})],
  circlet:(c=BRASS)=>[on('head',put=>{put('thin',c,[0,.19,-.005],[.172,.182,.25],[Math.PI/2-.1,0,0]);for(const [x,h] of [[0,.11],[-.075,.075],[.075,.075]])put('cone',c,[x,.21+h/2,.165-Math.abs(x)*.35],[.022,h,.014]);put('ball','+#ff7a5c',[0,.225,.185],.02);})],
  goggles:(c='#c98a3a')=>[face(put=>{put('thin',DARK,[0,.2,-.01],[.172,.182,.3],[Math.PI/2-.12,0,0]);for(const x of [-.06,.06]){put('rod',c,[x,.215,.165],[.05,.045,.05],[Math.PI/2-.35,0,0]);put('rod','#8fe6de',[x,.222,.187],[.038,.012,.038],[Math.PI/2-.35,0,0]);}})],
  glasses:(c='#2a2622')=>[face((put,line)=>{for(const x of [-.052,.052]){put('thin',c,[x,.115,.175],[.042,.042,.05]);}line(c,[[-.012,.118,.18],[.012,.118,.18]],.006);for(const s of [-1,1])line(c,[[s*.094,.12,.17],[s*.145,.125,.03]],.006);},{ink:.004})],
  crabGlasses:()=>[{on:'eyes',mesh:sculpt((put,line)=>{for(const x of [-.17,.17])put('thin',BRASS,[x,.02,.2],[.15,.15,.16]);line(BRASS,[[-.03,.04,.21],[.03,.04,.21]],.018);},{ink:.01})}],
  beard:(c='#d9dcdd')=>[face(put=>{put('ball',c,[0,-.01,.12],[.1,.085,.07]);put('cone',c,[0,-.085,.135],[.085,.15,.055],[Math.PI-.12,0,0]);for(const s of [-1,1]){put('ball',c,[s*.085,.035,.085],[.045,.075,.055]);put('ball',c,[s*.04,.045,.172],[.045,.018,.022],[0,0,-s*.3]);}},{ink:.008})],
  moustache:(c='#2b211c')=>[face(put=>{for(const s of [-1,1]){put('ball',c,[s*.035,.048,.178],[.042,.02,.022],[0,0,-s*.25]);put('ball',c,[s*.078,.05,.162],[.026,.012,.014],[0,0,s*.6]);}},{ink:.006})],
  bun:(c='#8a5a3a')=>[on('head',put=>{put('ball',c,[0,.285,-.09],[.085,.075,.085]);put('ring',c,[0,.245,-.075],[.07,.075,.12],[Math.PI/2-.4,0,0]);put('rod',WOOD,[0,.3,-.09],[.008,.24,.008],[0,0,1.2]);})],
  // ---------- on the body ----------
  scarf:(c='#d9a827')=>[on('chest',put=>{put('ring',c,[0,.2,.02],[.135,.14,.42],[Math.PI/2-.15,0,0]);put('box',c,[.075,.03,.185],[.075,.3,.03],[-.12,0,.1]);put('box','#fff3dc',[.09,-.1,.2],[.077,.03,.032],[-.12,0,.1]);})],
  bowTie:(c='#7a2f3c')=>[on('chest',put=>{for(const s of [-1,1])put('cone',c,[s*.05,.155,.185],[.04,.07,.022],[0,0,s*Math.PI/2]);put('ball',c,[0,.155,.19],.02);},{ink:.006})],
  badge:(c='#f2d64a')=>[on('chest',put=>{put('rod',c,[.1,.07,.185],[.05,.018,.05],[Math.PI/2,0,0]);put('ball','#6b8f2e',[.115,.115,.188],[.022,.01,.008],[0,0,.5]);},{ink:.006})],
  shawl:(c='#7a4a68')=>[on('chest',(put,line)=>{put('half',c,[0,-.06,-.01],[.29,.28,.215]);put('ball',c,[0,.15,.0],[.17,.07,.15]);spin(16,a=>line(c,[[Math.sin(a)*.285,-.06,Math.cos(a)*.21-.01],[Math.sin(a)*.3,-.13,Math.cos(a)*.225-.01]],.011));put('ball',BRASS,[0,.1,.17],.026);})],
  cardigan:(c='#d98fa6',b='#fff1e0')=>[on('chest',(put,line)=>{put('rod',c,[0,-.1,0],[.205,.42,.15]);put('half',c,[0,.09,0],[.24,.12,.165]);for(const s of [-1,1])put('ball',c,[s*.2,.08,0],[.085,.09,.09]);line(b,[[0,.16,.155],[0,-.3,.155]],.012);for(let i=0;i<4;i++)put('ball',b,[.035,.08-i*.11,.158],.017);put('ring',c,[0,-.3,0],[.19,.14,.2],[Math.PI/2,0,0]);})],
  apron:(c='#f3e9d8')=>[on('hips',(put,line)=>{put('wrap',c,[0,-.14,.0],[.205,.4,.2]);put('ring',c,[0,.06,0],[.2,.18,.2],[Math.PI/2,0,0]);put('ball',c,[0,.06,-.19],[.07,.045,.03]);put('box','#ffffff',[.07,-.1,.222],[.12,.09,.012],[-.05,.3,0]);}),on('chest',(put,line)=>{put('wrap',c,[0,-.1,.0],[.17,.26,.185]);for(const s of [-1,1])line(c,[[s*.1,.02,.17],[s*.1,.17,.06],[s*.09,.17,-.08]],.014);})],
  sash:(c='#a3202c')=>[on('hips',(put,line)=>{put('ring',c,[0,.05,0],[.2,.175,.34],[Math.PI/2,0,0]);put('box',c,[-.15,-.12,.08],[.085,.32,.03],[.05,-.5,.08]);put('box',BRASS,[-.155,-.27,.09],[.09,.025,.034],[.05,-.5,.08]);}),on('chest',(put,line)=>line(c,[[.2,.13,.02],[.09,-.02,.185],[-.07,-.2,.185],[-.2,-.34,.06]],.036))],
  // ---------- in the hands ----------
  fishingRod:()=>[on('handR',(put,line)=>{line(WOOD,[[0,-.25,-.12],[0,.15,.1],[0,.75,.5],[0,1.25,1.05],[0,1.42,1.45]],.014);put('rod',BRASS,[.03,-.02,.02],[.045,.03,.045],[0,0,Math.PI/2]);line('#f4fffd',[[0,1.42,1.45],[0,.6,1.75],[0,-.75,1.8]],.004,false);put('ball','#e0486a',[0,-.75,1.8],.035);},{ink:.007})],
  halberd:()=>[on('handR',(put,line)=>{line(DARK,[[0,-.95,.02],[0,1.2,.02]],.021);put('cone',IRON,[0,1.35,.02],[.045,.32,.02]);put('box',IRON,[0,1.12,.13],[.018,.2,.2],[.35,0,0]);put('ball','#a3202c',[0,1.02,.02],[.05,.07,.05]);})],
  bellStaff:()=>[on('handR',(put,line)=>{line('#5a1626',[[0,-.95,.02],[0,.82,.02]],.02);put('thin',BRASS,[0,.98,.02],.13);put('half',BRASS,[0,.94,.02],[.06,.09,.06]);put('ball','#fff1c4',[0,.93,.02],.02);})],
  crook:()=>[on('handR',(put,line)=>line(WOOD,[[0,-.8,.02],[0,.72,.02],[0,.88,.06],[0,.95,.17],[0,.88,.28],[0,.77,.27]],.02))],
  cane:()=>[on('handR',(put,line)=>line(WOOD,[[0,-.8,.05],[0,.03,.02],[0,.07,-.04]],.018))],
  broom:()=>[on('handR',(put,line)=>{line(WOOD,[[0,.75,-.08],[0,-.62,.16]],.017);put('cone','#d9b35c',[0,-.76,.19],[.12,.3,.07],[-.17,0,0]);put('ring','#a3202c',[0,-.65,.165],[.05,.05,.1],[Math.PI/2-.17,0,0]);})],
  axe:()=>[on('handR',(put,line)=>{line(WOOD,[[0,-.35,.12],[0,.42,-.06]],.02);put('box',IRON,[0,.38,.05],[.03,.13,.17],[.25,0,0]);put('box','#dfe6ee',[0,.4,.15],[.02,.19,.05],[.25,0,0]);})],
  hammer:()=>[on('handR',(put,line)=>{line(WOOD,[[0,-.12,.06],[0,.3,-.04]],.018);put('box',IRON,[0,.33,-.04],[.09,.09,.18],[.2,0,0]);})],
  ladle:()=>[on('handR',(put,line)=>{line('#c8d6ec',[[0,-.1,.08],[0,.42,-.02]],.014);put('ball','#c8d6ec',[0,.47,.03],[.085,.055,.085],[.4,0,0]);put('ball','#e2683f',[0,.495,.04],[.065,.02,.065],[.4,0,0]);})],
  lampPole:()=>[on('handR',(put,line)=>{line(DARK,[[0,-.85,.02],[0,1.15,.02]],.015);line(BRASS,[[0,1.15,.02],[0,1.27,.06],[0,1.23,.15]],.012);put('ball','+#ffb648',[0,1.2,.16],[.024,.045,.024]);},{ink:.007})],
  duelSword:()=>[on('handR',(put,line)=>{line('#dfe6ee',[[0,-.03,.05],[0,-.78,.28]],.011);put('thin',BRASS,[0,-.02,.05],.05,[1.2,0,0]);line(DARK,[[0,.0,.04],[0,.12,.0]],.017);},{ink:.006})],
  candleSnuffer:()=>[on('handR',(put,line)=>{line(BRASS,[[0,-.05,.03],[0,.12,.28]],.01);put('cone',BRASS,[0,.1,.32],[.045,.08,.045]);},{ink:.006})],
  bucket:()=>[on('handR',(put,line)=>{put('cup','#8a94a0',[0,-.27,.02],[.15,.24,.15]);put('rod','#59cdea',[0,-.165,.02],[.135,.015,.135]);put('thin',IRON,[0,-.15,.02],[.148,.148,.16],[Math.PI/2,0,0]);put('arc',IRON,[0,-.15,.02],[.14,.16,.1],[0,Math.PI/2,0]);})],
  geranium:()=>[on('handL',put=>{put('cup','#c8573d',[0,.05,.06],[.09,.13,.09]);spin(6,(a,i)=>{put('ball','#5a9a4a',[Math.sin(a)*.07,.17+.03*(i%2),.06+Math.cos(a)*.07],[.055,.04,.055]);put('ball',i%2?'#ff5673':'#ff8a92',[Math.sin(a+.4)*.06,.25+.04*(i%3),.06+Math.cos(a+.4)*.06],.036);});})],
  openBook:(c='#7a2f3c')=>[on('handL',put=>{for(const s of [-1,1]){put('box',c,[s*.075+.03,.04,.1],[.155,.02,.21],[-.5,0,s*.22]);put('box',PAPER,[s*.072+.03,.058,.107],[.14,.022,.19],[-.5,0,s*.22]);}})],
  tallyBook:()=>[on('handL',(put,line)=>{put('box','#2a3f8a',[.02,.05,.08],[.15,.03,.2],[-.5,0,0]);put('box',PAPER,[.02,.068,.088],[.13,.012,.18],[-.5,0,0]);line(BRASS,[[.08,.1,.02],[.12,.2,.06]],.008);})],
  chalkAndSlate:()=>[on('handL',put=>{put('box',WOOD,[0,-.05,.1],[.24,.18,.018],[-.15,.2,0]);put('box','#2b3a3f',[0,-.05,.111],[.2,.14,.012],[-.15,.2,0]);put('box','#ffffff',[-.03,-.03,.12],[.1,.012,.006],[-.15,.2,0]);put('box','#ffffff',[-.045,-.06,.12],[.07,.012,.006],[-.15,.2,0]);}),on('handR',put=>put('rod','#ffffff',[0,.02,.06],[.012,.08,.012],[.8,0,0]),{ink:.005})],
  gluePot:()=>[on('handL',(put,line)=>{put('cup','#7d5a3a',[0,.03,.06],[.075,.12,.075]);put('rod','#ffe9a8',[0,.09,.06],[.066,.015,.066]);line('#ffe9a8',[[.05,.09,.1],[.07,.02,.115],[.065,-.05,.11]],.014);line(WOOD,[[0,.08,.06],[-.05,.26,.02]],.01);})],
  lampBoat:()=>[on('handL',put=>{put('ball','#c98a5a',[0,.0,.08],[.08,.045,.17]);put('ball','#7a4d30',[0,.028,.08],[.062,.03,.145]);lantern(put,0,.13,.08,.9);})],
  lemonBasket:()=>[on('handL',(put,line)=>{put('cup','#c99a55',[0,-.2,.05],[.17,.15,.17]);put('thin','#8a6436',[0,-.125,.05],[.165,.165,.2],[Math.PI/2,0,0]);put('arc','#8a6436',[0,-.125,.05],[.155,.2,.13]);spin(6,(a,i)=>put('ball',i%3?'#ffe14a':'#f2c92e',[Math.sin(a)*.09,-.1+.02*(i%2),.05+Math.cos(a)*.09],[.05,.042,.042],[0,a,0]));put('ball','#ffe14a',[0,-.055,.05],[.055,.045,.045]);put('ball','#6b8f2e',[.05,-.04,.1],[.04,.01,.02]);})],
  fishBasket:()=>[on('handL',put=>{put('cup','#a87b4a',[0,-.16,.06],[.18,.13,.18]);for(const [x,z,r] of [[-.05,0,.4],[.06,.03,-.3],[0,-.07,1.2]]){put('ball','#8fc4d8',[x,-.07,.06+z],[.04,.03,.14],[-.25,r,0]);put('cone','#5a9ab8',[x+Math.sin(r)*-.14,-.045,.06+z-Math.cos(r)*.14],[.05,.07,.014],[1.2,r,0]);}})],
  buttonTray:()=>[on('hips',(put,line)=>{put('box',WOOD,[0,.16,.3],[.46,.035,.26]);for(const s of [-1,1])line('#7a4a68',[[s*.2,.17,.2],[s*.1,.5,.02]],.012);const C=['#e0a530','#d6426b','#5fb8bd','#f4ead2','#8b74e0'];for(let i=0;i<15;i++)put('rod',C[(i*7)%5],[-.18+(i%5)*.09,.185,.22+Math.floor(i/5)*.075],[.026,.014,.026]);})],
  dice:()=>[on('handR',put=>{for(const [x,y,r] of [[-.03,.02,.3],[.05,.07,.9]]){put('box','#fff6e4',[x,y,.07],.065,[r,r,0]);put('ball','#c8443c',[x,y,.105],.012);}},{ink:.006})],
  teapot:()=>[on('handL',(put,line)=>{put('ball','#c8d6ec',[0,.03,.08],[.1,.085,.1]);line('#c8d6ec',[[.08,.02,.1],[.15,.08,.12]],.016);put('thin','#c8d6ec',[-.11,.04,.07],.05);put('half','#c8d6ec',[0,.1,.08],[.05,.03,.05]);put('ball',BRASS,[0,.135,.08],.016);})],
  sheets:()=>[on('handL',put=>{['#ffffff','#f1e3ea','#ffffff','#dfeef2'].forEach((c,i)=>put('box',c,[-.12,.05+i*.05,.12],[.36,.045,.26],[0,.03*(i%2),0]));})],
  keyRing:()=>[on('hips',(put,line)=>{put('thin',BRASS,[-.2,-.04,.05],.05,[0,1.2,0]);for(const a of [-.4,0,.4])line(BRASS,[[-.2,-.085,.05],[-.2+Math.sin(a)*.03,-.2,.05+Math.sin(a)*.09]],.008);},{ink:.006})],
  // ---------- on the back ----------
  ladderOnBack:()=>[on('chest',(put,line)=>{for(const s of [-1,1])line('#a8713f',[[s*.13,-.72,-.27],[s*.1,.62,-.24]],.02);for(let i=0;i<6;i++)line('#c98f55',[[-.125+i*.003,-.6+i*.22,-.265],[.125-i*.003,-.6+i*.22,-.265]],.013);line('#6e3b2a',[[-.13,.18,.0],[.12,-.2,.17]],.018);})],
  netOnShoulder:()=>[on('chest',(put,line)=>{put('ring','#c9b48a',[.15,.02,0],[.17,.3,.34],[0,Math.PI/2-.2,.35]);put('ring','#b59c70',[.17,-.02,0],[.15,.26,.3],[0,Math.PI/2+.1,.45]);for(let i=0;i<4;i++)put('ball','#c8573d',[.2+.02*(i%2),-.28+i*.03,-.12+i*.08],.035);})],
  blankets:()=>[on('hips',put=>{['#a3202c','#2a4fb8','#d9a827','#4f7a2c'].forEach((c,i)=>put('ball',c,[.03*(i%2),.12+i*.035,.05-i*.12],[.42-i*.03,.16,.36]));})]
};
// ---------- things people sit on or have beside them (they stand on the ground, front toward +z) ----------
export const SEATS={
  crate:()=>sculpt((put)=>{put('box','#a8713f',[0,.24,0],[.62,.48,.5]);for(const y of [.06,.42])put('box','#7a4d30',[0,y,0],[.65,.07,.53]);}),
  wall:()=>sculpt(put=>{for(let i=0;i<3;i++)put('box',['#e8bd92','#d9a87e','#f0cba4'][i],[-.62+i*.62,.27,0],[.6,.54,.5]);put('box','#f7dcb8',[0,.57,0],[1.95,.09,.6]);}),
  bench:()=>sculpt((put,line)=>{put('box','#a8713f',[0,.45,0],[1.3,.06,.42]);for(const s of [-1,1])put('box','#5e3b2c',[s*.5,.22,0],[.09,.44,.36]);}),
  stool:()=>sculpt((put,line)=>{put('rod','#a8713f',[0,.42,0],[.22,.05,.22]);spin(3,a=>line('#7a4d30',[[Math.sin(a)*.11,.4,Math.cos(a)*.11],[Math.sin(a)*.19,0,Math.cos(a)*.19]],.02));}),
  handcart:()=>sculpt((put,line)=>{put('box','#a8713f',[0,.5,0],[1,.09,1.9]);for(const s of [-1,1]){put('box','#8a5a36',[s*.5,.63,0],[.06,.22,1.9]);put('ring','#5e3b2c',[s*.6,.36,.1],[.33,.33,.3],[0,Math.PI/2,0]);put('rod',IRON,[s*.6,.36,.1],[.06,.1,.06],[0,0,Math.PI/2]);line('#7a4d30',[[s*.36,.5,.95],[s*.36,.42,1.6]],.025);}line('#7a4d30',[[-.36,.42,1.6],[.36,.42,1.6]],.025);})
};
export const BESIDE={
  // six sheep, each with somebody else's hat
  sheepInHats:()=>sculpt((put,line)=>{const H=['#a3202c','#2a4fb8','#d9a827','#5e3b22','#4f7a2c','#6a34a8'];
    [[1.5,.5,.4],[2.4,-.3,-.8],[1.8,-1.4,2.2],[-1.6,-1.1,-.5],[-2.3,.1,1.1],[-1.4,.9,2.7]].forEach(([x,z,r],i)=>{const s=.8+.12*(i%3),f=[Math.sin(r),Math.cos(r)],at=(a,y,b=0)=>[x+f[0]*a*s+f[1]*b*s,y*s,z+f[1]*a*s-f[0]*b*s];
      put('ball','#fff6e6',at(0,.52),[.3*s,.29*s,.42*s],[0,r,0]);spin(7,(a,k)=>put('ball',k%2?'#ffffff':'#f3e4d2',at(Math.cos(a)*.28,.56+.12*Math.sin(a*2),Math.sin(a)*.2),.15*s));put('ball','#4a3a44',at(.45,.63),[.11*s,.13*s,.15*s],[.3,r,0]);
      for(const e of [-1,1]){put('ball','#4a3a44',at(.4,.68,e*.13),[.07*s,.03*s,.035*s],[0,r,0]);put('ball','#ffffff',at(.54,.67,e*.05),.024*s);}
      for(const [a,b] of [[.24,.13],[.24,-.13],[-.24,.13],[-.24,-.13]])line('#4a3a44',[at(a,.32,b),at(a,.02,b)],.035*s);
      const c=H[i],h=at(.42,.77);if(i%3===0){put('rod',c,h,[.17*s,.02,.17*s]);put('rod',c,[h[0],h[1]+.09,h[2]],[.09*s,.16,.09*s]);}else if(i%3===1){put('half',c,h,[.12*s,.13*s,.12*s]);put('ball','#ffffff',[h[0],h[1]+.13*s,h[2]],.035*s);}else{put('rod','#e0bd6a',h,[.21*s,.018,.21*s]);put('half','#e0bd6a',h,[.11*s,.1*s,.11*s]);put('rod',c,[h[0],h[1]+.03,h[2]],[.112*s,.03,.112*s]);}});})
};
