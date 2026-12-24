// DEMO: what the three short stories put into the world (js/data/demo/stories/). Everything is built once, behind the loading screen, and only shown and
// hidden after that. Small things: `sculpt` (js/land/wear.js, the look of the people's own things). The two houses: `sculpture` (js/bellwake/carve.js).
//   const tales=createStoryProps(env,zone);  tales.meet(hero);  tales.update(dt)        STORY_BODIES.magpie() = Pickle's body (like props.js knocker)
import * as THREE from 'three';
import {sculpt} from '../land/wear.js';
import {know} from '../story/facts.js';
import {NEW} from '../data/newLooks.js';
import {createCardTable} from '../smith/cardTable.js';
import {sculpture} from '../bellwake/carve.js';
import {paint as p} from '../zones/bellwake.js';
import {AT} from '../data/demo/stories/spots.js';
const W='#8a5230',W2='#6b3b26',W3='#b9774a',C='#fff1d8',R='#d2263a',B='#e0a530',T='#2f8f96',S='#c9bfd2',S2='#a79cb8',DARK='#3b2430',LEAF='#6fae4e';
const spin=(n,f)=>{for(let i=0;i<n;i++)f(i/n*Math.PI*2,i);};

// ---- Good Enough ----
// Roz's bench: level, tidy, everything in rows. Top at .92.
const bench=()=>sculpt((put,line)=>{
  put('box',W3,[0,.86,0],[1.7,.12,.8]);put('box',W,[0,.4,0],[1.5,.07,.62]);for(const x of [-.74,.74])for(const z of [-.3,.3])line(W2,[[x,.82,z],[x,0,z*1.12]],.055);
  for(let i=0;i<4;i++)line(i%2?'#7d8794':'#93a0ae',[[-.72+i*.1,.94,.05],[-.72+i*.1,.94,.3]],.018);put('box','#7d8794',[-.36,.98,.2],[.13,.12,.2]);line(W,[[-.36,.97,.16],[-.36,.95,-.22]],.024);
  put('box',S,[-.42,.56,0],[.3,.26,.3]);put('box',S2,[-.06,.54,.04],[.24,.22,.26]);put('box',S,[.3,.57,-.02],[.34,.28,.3]);
  // the level: a small brass bar with a drop of green in it
  put('box',B,[.02,.95,.32],[.34,.05,.07]);put('rod','#7be08a',[.02,.978,.32],[.03,.02,.03]);
},{ink:.013});
const loaf=(put,y,h,c=S)=>{put('box',c,[0,y,0],[.4,h,.27]);put('rod',c,[-.2,y,0],[.135,h,.135]);put('rod',c,[.2,y,0],[.135,h,.135]);};
// the stone as big as a loaf: shut (one line around it), or with its lid off and a sandwich in it
const stoneShut=()=>sculpt(put=>{loaf(put,.12,.2);loaf(put,.226,.012,'#6d6080');loaf(put,.27,.075);put('ball',S,[0,.31,0],[.29,.06,.125]);put('ball','#ded6e4',[-.1,.34,.03],[.07,.02,.04]);},{ink:.011});
const stoneOpen=()=>sculpt(put=>{loaf(put,.12,.2);put('box','#5a4d6e',[0,.222,0],[.4,.012,.17]);put('box','#f0c47a',[-.06,.255,0],[.26,.05,.16],[0,.2,0]);put('box',LEAF,[-.06,.285,0],[.28,.02,.18],[0,.2,0]);put('box','#e2574c',[-.06,.3,0],[.26,.015,.16],[0,.2,0]);put('box','#f0c47a',[-.06,.33,0],[.26,.05,.16],[0,.2,0]);put('ball',R,[.17,.27,.02],.062);
  // the lid leans on it
  put('box',S,[.47,.17,.06],[.09,.38,.27],[0,0,.32]);put('ball',S,[.53,.17,.06],[.06,.2,.12],[0,0,.32]);},{ink:.011});
const cushion=()=>sculpt(put=>{put('ball','#7a3fb0',[0,.06,0],[.38,.07,.25]);for(const x of [-.34,.34])for(const z of [-.2,.2])put('ball',B,[x,.06,z],.035);},{ink:.01});
// Gert's milestone, as high as a waist. The lid is a thing of its own: it gets turned.
const mileFoot=()=>sculpt((put,line)=>{
  put('rod','#8f86a4',[0,.07,0],[.62,.14,.62]);put('rod',S,[0,.52,0],[.42,.84,.42]);put('rod',S2,[0,.2,0],[.46,.12,.46]);
  put('box','#efe7f0',[0,.55,.39],[.52,.36,.09]);line('#5a4d6e',[[-.17,.55,.445],[.15,.55,.445]],.022);line('#5a4d6e',[[.05,.64,.445],[.16,.55,.445],[.05,.46,.445]],.022);
  put('ball',LEAF,[-.44,.1,.3],[.2,.12,.16]);put('ball','#89c565',[.42,.09,.36],[.17,.1,.14]);put('ball','#ff96ad',[.46,.19,.4],.045);put('ball','#fff0bc',[-.42,.22,.38],.045);
  put('rod','#5a4d6e',[0,.945,0],[.405,.014,.405]);
},{ink:.015});
const mileLid=()=>sculpt(put=>{put('rod',S,[0,.06,0],[.42,.12,.42]);put('half',S,[0,.12,0],[.42,.17,.42]);put('ball','#ded6e4',[-.14,.25,.1],[.1,.03,.07]);},{ink:.015});
const lunch=()=>sculpt((put,line)=>{put('rod','#5a4d6e',[0,.955,0],[.34,.02,.34]);put('ball','#e2a35a',[-.07,1.03,.0],[.2,.1,.11],[0,.5,0]);for(const x of [-.13,-.04,.05])line('#b9743a',[[x-.04,1.115,.04],[x+.03,1.12,-.05]],.012);put('ball',R,[.18,1.03,.12],.08);line(W2,[[.18,1.1,.12],[.2,1.15,.12]],.01);put('rod','#eef4f8',[.17,1.03,-.13],[.045,.13,.045]);},{ink:.012});

// ---- She Won a Grandfather ----
// Otis's armchair (seat at .5). wheels: the one Merry had
const armchair=wheels=>sculpt((put,line)=>{
  const c=wheels?'#3f7d8f':'#a86a3a',d=wheels?'#2c5c6e':'#7d4a28',up=.1;
  put('box',d,[0,.27+up*.4,0],[.86,.2,.78]);put('ball',c,[0,.42,.04],[.4,.11,.4]);put('box',c,[0,.95,-.36],[.8,.95,.2],[-.12,0,0]);put('ball',c,[0,1.42,-.43],[.41,.16,.13]);
  for(const s of [-1,1]){put('box',c,[s*.47,.53,0],[.16,.36,.78]);put('rod',c,[s*.47,.72,0],[.11,.8,.11],[Math.PI/2,0,0]);put('rod',B,[s*.47,.72,.405],[.05,.02,.05],[Math.PI/2,0,0]);}
  for(const [x,y] of [[-.2,1.15],[.2,1.15],[0,.95]])put('ball',d,[x,y,-.27],.03);
  if(wheels){for(const s of [-1,1]){put('thin',W2,[s*.62,.42,-.08],[.42,.42,.6],[0,Math.PI/2,0]);put('ball',B,[s*.63,.42,-.08],.07);spin(8,a=>line(W3,[[s*.62,.42,-.08],[s*.62,.42+Math.cos(a)*.4,-.08+Math.sin(a)*.4]],.016,false));}
    line(W2,[[-.3,1.25,-.5],[-.3,1.2,-.72],[.3,1.2,-.72],[.3,1.25,-.5]],.026);}
  else for(const x of [-.36,.36])for(const z of [-.3,.32])put('ball',W2,[x,.08,z],[.07,.09,.07]);
},{ink:.015});
const bag=()=>sculpt((put,line)=>{put('ball','#c98f45',[0,.21,0],[.36,.22,.19]);put('box','#8a5230',[0,.36,0],[.5,.05,.07]);for(const x of [-.16,.16])put('box','#6b3b26',[x,.21,0],[.05,.42,.39]);line('#6b3b26',[[-.14,.38,0],[-.08,.52,0],[.08,.52,0],[.14,.38,0]],.022);put('ball',B,[0,.34,.06],.03);put('box','#fff1d8',[.3,.12,.18],[.1,.12,.02],[0,.2,.2]);},{ink:.012});
// two bowls on a stool: he still sets the table for two
const bowls=()=>sculpt((put,line)=>{put('rod',W3,[0,.5,0],[.42,.06,.42]);spin(3,a=>line(W2,[[Math.sin(a)*.24,.48,Math.cos(a)*.24],[Math.sin(a)*.34,0,Math.cos(a)*.34]],.035));for(const x of [-.19,.19]){put('cup',x<0?T:R,[x,.6,0],[.16,.13,.16]);put('rod','#f0b35a',[x,.645,0],[.135,.02,.135]);line('#c9d6e2',[[x+.03,.66,.02],[x+.13,.76,.12]],.012);}},{ink:.012});
// the card Merry lost with, nailed to a post
const applePost=()=>sculpt((put,line)=>{line(W2,[[0,0,0],[0,2.1,0]],.05);put('box',W3,[0,1.95,.05],[.78,1.02,.06]);put('box',B,[0,1.97,.09],[.62,.86,.03]);put('box',C,[0,1.97,.11],[.54,.78,.03]);put('ball',R,[-.07,1.93,.135],[.14,.16,.03]);put('ball',R,[.07,1.93,.135],[.14,.16,.03]);line(W2,[[0,2.06,.14],[.03,2.16,.14]],.016);put('ball',LEAF,[.1,2.15,.14],[.08,.035,.02],[0,0,.5]);put('ball','#ff9aa5',[-.1,1.99,.16],[.035,.045,.01]);
  for(const [x,y] of [[-.2,2.28],[.2,1.66]])put('ball',R,[x,y,.13],[.04,.045,.012]);put('ball','#7d8794',[0,2.33,.14],.032);},{ink:.013});

// ---- Indoor Voice ----
const stand=()=>sculpt((put,line)=>{put('rod',W2,[0,.04,0],[.26,.08,.26]);line(W,[[0,.05,0],[0,1.0,0]],.035);line(W3,[[-.42,1.02,0],[.42,1.02,0]],.035);for(const x of [-.42,.42])put('ball',B,[x,1.02,0],.05);},{ink:.012});
const cups=()=>sculpt((put,line)=>{put('rod',W3,[0,.52,0],[.34,.05,.34]);spin(3,a=>line(W2,[[Math.sin(a)*.18,.5,Math.cos(a)*.18],[Math.sin(a)*.28,0,Math.cos(a)*.28]],.03));for(const [x,c] of [[-.14,'#f2a7b5'],[.14,'#7fb4d8']]){put('cup',c,[x,.62,0],[.085,.14,.085]);put('rod','#7a4a2a',[x,.685,0],[.07,.01,.07]);put('thin',c,[x*1.75,.62,0],[.04,.05,.05]);}},{ink:.011});
// a long rug on the grass, for the boots
const rug=(l=6.4)=>sculpt((put,line)=>{const K=['#b8324a','#f0dcb0','#2f7f96','#f0dcb0'];const n=16;for(let i=0;i<n;i++)put('box',K[i%4],[(i+.5)/n*l-l/2,.05,0],[l/n+.004,.05,1.15]);for(const z of [-.5,.5])put('box','#e0a530',[0,.055,z],[l,.05,.08]);
  for(const s of [-1,1])for(let i=0;i<9;i++)line('#f0dcb0',[[s*l/2,.05,-.5+i*.125],[s*(l/2+.16),.04,-.5+i*.125]],.018,false);},{ink:.012});
const boots=()=>sculpt(put=>{for(const x of [-.13,.13]){put('rod','#6b3b26',[x,.2,0],[.085,.34,.095]);put('ball','#6b3b26',[x,.07,.09],[.09,.08,.17]);put('box','#3b2430',[x,.015,.07],[.16,.035,.32]);put('ring','#a86a3a',[x,.36,0],[.08,.085,.14],[Math.PI/2,0,0]);}},{ink:.012});
// a sock over the knocker
const sock=()=>sculpt(put=>{put('ball','#e2574c',[0,0,0],[.12,.14,.09]);put('rod','#fff1d8',[0,.13,0],[.1,.08,.08]);put('ball','#e2574c',[.07,-.13,.02],[.1,.07,.07],[0,0,-.5]);},{ink:.01});

// A house for one family: plank walls that glow like the village's, a steep roof with scallops. open: a wide window without glass, on the right
const house=({w=4.6,d=3.2,roof=['#3ca9a3','#256778'],edge='#e8c98c',open=false})=>sculpture((o,line,lamp)=>{
  const h=2.35,z=d/2;
  o('box',p.stone,0,.11,0,w+.5,.24,d+.4);o('box',p.chalk,0,.22,0,w+.3,.08,d+.2);
  if(!open)o('box','+'+p.paper,0,h/2+.2,0,w,h,d);
  else{                                                                 // left of the window, over it, under it, and the room behind it
    const a=w*.52-w/2;o('box','+'+p.paper,(a-w/2)/2,h/2+.2,0,a+w/2,h,d);o('box','+'+p.paper,(a+w/2)/2,h+.02,0,w/2-a,.36,d);o('box','+'+p.paper,(a+w/2)/2,.58,0,w/2-a,.76,d);o('box','+'+p.paper,w/2-.09,h/2+.2,0,.18,h,d);
    o('box','#c98a55',(a+w/2)/2,1.4,-.25,w/2-a,1.3,d-1.7);for(const y of [1.32,1.72])o('box','#8a5230',(a+w/2)/2-.35,y+.12,z-.95,1.1,.06,.26);for(let i=0;i<5;i++)o('rod',['#f2a7b5','#7fb4d8','#fff1d8','#e8b84a','#7fbf5a'][i],a+.22+i*.21,(i%2?1.54:1.94),z-.93,.075,.16,.075);o('box',p.wood,(a+w/2)/2,1.0,z+.06,w/2-a+.2,.1,.42);o('rod',p.bark,w/2-.5,1.98,z-.35,.02,.3,.02);o('cap',p.roof,w/2-.5,1.86,z-.35,.2,.14,.2);
  }
  for(const x of [-w/2,w/2])for(const s of [-1,1])o('box',p.bark,x,h/2+.2,s*z,.2,h+.1,.2);o('box',p.bark,0,h+.22,z,w+.2,.18,.22);
  const door=open?-.95:-.9;o('box',p.bark,door,1.12,z+.05,1.16,1.95,.12);for(let i=-2;i<=2;i++)o('box',p.wood,door+.2*i,1.1,z+.12,.17,1.78,.08);o('bud','+'+p.sun,door+.38,1.05,z+.2,.07);
  if(!open){o('puff','+'+p.glow,1.1,1.5,z,.5,.5,.12);o('hoop',p.bark,1.1,1.5,z+.07,.5,.5,.5);line(p.bark,[1.1,1,z+.1],[1.1,2,z+.1],.04);line(p.bark,[.6,1.5,z+.1],[1.6,1.5,z+.1],.04);for(let i=0;i<7;i++)o('bud',i%2?p.rose:p.reed,.72+i*.13,.92,z+.16,.13);}
  // the roof: two sides of four rows, scallops at the lower edge of each
  const up=1.75,run=z+.55,ang=Math.atan2(up,run),len=Math.hypot(up,run);
  for(const s of [-1,1]){for(let j=0;j<4;j++){const t=(j+.5)/4;o('box',roof[j%2],0,h+.2+up*t,s*run*(1-t),w+.7-j*.02,.12,len/4+.13,s*ang);
      const n=9,ty=h+.2+up*(j/4)+.05,tz=s*(run*(1-j/4)+.02);for(let i=0;i<n;i++)o('puff',(i+j)%2?roof[0]:edge,(i+.5)/n*(w+.6)-(w+.6)/2,ty,tz,.27,.09,.14);}}
  for(const x of [-w/2,w/2])for(let j=0;j<4;j++)o('box','+'+p.paper,x*.985,h+.2+up*(j+.4)/4,0,.14,up/4+.02,2*z*(1-(j+.4)/4));
  o('box',p.bark,0,h+.25+up,0,w+.8,.16,.2);o('rod',p.grain,w*.28,h+1.55,-.6,.26,1.5,.26);o('rod',p.cut,w*.28,h+2.3,-.6,.36,.22,.36);
  lamp(-w/2-.05,1.95,z+.35,.85);line(p.bark,[-w/2,2.3,z],[-w/2-.05,2.35,z+.38],.05);
},9);
// the deck in front of the Fenns' door, with the clean square where a chair stood for nineteen years
const deck=()=>sculpt((put,line)=>{for(let i=0;i<7;i++)put('box',i%2?'#b07a50':'#a87047',[0,.09,-.78+i*.26],[4.7,.1,.25]);put('box','#dba878',[.75,.15,.12],[1.02,.012,.92]);line(W2,[[-2.3,.05,.95],[2.3,.05,.95]],.05);for(const x of [-2.25,2.25]){line(W2,[[x,.1,.9],[x,1.0,.9]],.06);put('ball',B,[x,1.06,.9],.08);line(W,[[x,.86,.9],[x,.86,-.8]],.04);}},{ink:.013});

// PICKLE: a magpie who has opinions. She stands on a perch at 1.02 (the sill of the house, or her stand on the step).
function magpie(){
  const N='#27305a',N2='#3b4b86',G='#2f8f96',root=new THREE.Group(),bird=new THREE.Group(),head=new THREE.Group();bird.position.y=1.06;root.add(bird);bird.scale.setScalar(1.25);
  bird.add(sculpt((put,line)=>{
    put('ball',N,[0,.2,-.02],[.13,.16,.17],[-.35,0,0]);put('ball','#fff8ea',[0,.16,.055],[.105,.115,.11]);for(const s of [-1,1]){put('ball','#fff8ea',[s*.115,.25,.0],[.035,.065,.07]);put('ball',G,[s*.125,.19,-.08],[.03,.07,.16],[-.45,0,0]);put('ball',N2,[s*.115,.14,-.17],[.02,.035,.12],[-.5,0,0]);}
    put('box',N,[0,.1,-.31],[.1,.025,.36],[-.42,0,0]);put('box',G,[0,.118,-.33],[.045,.02,.36],[-.42,0,0]);for(const s of [-1,1]){line('#5a4632',[[s*.05,.07,.02],[s*.05,-.01,.05]],.012);for(const k of [-1,0,1])line('#5a4632',[[s*.05,-.01,.05],[s*.05+k*.025,-.015,.1]],.009);}
  },{ink:.009}));
  head.add(sculpt((put,line)=>{put('ball',N,[0,.06,.01],[.1,.1,.105]);put('ball',N2,[0,.12,-.02],[.06,.05,.07]);for(const s of [-1,1]){put('ball','#ffffff',[s*.066,.075,.07],[.028,.034,.024]);put('ball','#1a1626',[s*.074,.075,.088],[.015,.02,.012]);}},{ink:.009}));
  const up=sculpt(put=>put('cone','#e8a83a',[0,0,.07],[.03,.15,.024],[Math.PI/2,0,0]),{ink:.007}),low=sculpt(put=>put('cone','#c98624',[0,0,.055],[.024,.115,.014],[Math.PI/2,0,0]),{ink:.007});
  up.position.set(0,.058,.09);low.position.set(0,.036,.088);head.add(up,low);head.position.set(0,.34,.07);bird.add(head);
  let t=0,say=0,tip=0,want=0,wait=2,hop=0;
  return {root,speak(on){say=on?1:0;},
    update(dt){t+=dt;if((wait-=dt)<0){wait=1.6+(Math.sin(t*7.3)+1)*1.5;want=[.5,-.45,0,.25][Math.floor(t*3.7)%4];if(Math.floor(t)%3===0)hop=.28;}
      tip+=(want-tip)*Math.min(1,dt*9);hop=Math.max(0,hop-dt);head.rotation.z=tip;head.rotation.y=.25*Math.sin(t*.7);const open=say*(.18+.2*Math.abs(Math.sin(t*13)));low.rotation.x=open;up.rotation.x=-open*.5;
      bird.position.y=1.06+Math.sin(Math.PI*Math.min(1,hop/.28))*.07;bird.rotation.z=.02*Math.sin(t*1.3);}};
}
export const STORY_BODIES={magpie};

export function createStoryProps(env,zone){
  const {scene,groundY,circles}=env,all=new THREE.Group(),list=[];all.name='demo stories';scene.add(all);let hero=null,quests=null,folk=null,inside=false,due=0,dark=0,glow=null;
  // night, in a talk only: a blue veil over the world, under the words
  const veil=document.createElement('div');veil.id='demoNight';veil.setAttribute('aria-hidden','true');document.body.append(veil);
  const NIGHT={'quiet.lamp':.5,'quiet.wait':.5,'quiet.said':.42,'quiet.both':.42,'quiet.night':.62};
  const q=(id,s)=>({quest:[id,s]}),pick=(id,a)=>({picked:[id,a]}),won={beat:'drownedKeep'};
  // when = words of js/story/facts.js; r = nobody walks through it while it is there
  const put=(o,[x,z],{yaw=0,y=0,s=1,when=null,r=0,off=[0,0]}={})=>{const g=new THREE.Group();g.add(o);g.position.set(x,(groundY(x,z)||0)+y,z);g.rotation.y=yaw;g.scale.setScalar(s);all.add(g);
    const c=r?{x:x+off[0],z:z+off[1],r}:null;if(c)circles.push(c);const e={g,when,c,home:c&&c.z};list.push(e);return e;};
  // a seat a little behind the one who sits on it
  const behind=([x,z],f,d=.2)=>[x-Math.sin(f)*d,z-Math.cos(f)*d],beside=([x,z],f,a,b)=>[x+Math.cos(f)*a+Math.sin(f)*b,z-Math.sin(f)*a+Math.cos(f)*b];
  const A='demo.goodEnough',G='demo.grandfather',Q='demo.quiet',gone=id=>({any:[q(id,'town'),q(id,'done')]});
  if(zone==='bellwake'){
    // Good Enough
    put(bench(),AT.rozBench,{yaw:-.12,r:.85});put(stoneShut(),AT.rozBench,{y:.92,yaw:.1,when:{not:gone(A)}});
    const turned={any:[q(A,'back'),gone(A)]};put(mileFoot(),AT.mile,{yaw:.15,r:.6});
    put(mileLid(),AT.mile,{y:.95,when:{not:turned}});put(lunch(),AT.mile,{when:turned});const l=put(mileLid(),beside(AT.mile,.15,.56,.32),{y:.33,when:turned});l.g.children[0].rotation.set(.25,0,-1.05);
    // She Won a Grandfather
    const here={not:gone(G)},late={any:[q(G,'ned'),q(G,'table')]},[a,b]=[-.3,-1.15];put(createCardTable(),AT.merryTable,{yaw:.2,when:here,r:.75});
    for(const [f,when] of [[a,{not:{any:[late,gone(G)]}}],[b,late]])put(armchair(false),behind(AT.otis,f),{yaw:f,when});
    put(bag(),beside(AT.otis,a,.85,.35),{yaw:.3,when:here});
    const [x,z]=AT.porch;put(house({w:4.4,d:2.9,roof:['#d9566c','#a8344e'],edge:'#ffd9b0'}),[x,z-1.7],{r:0});for(const u of [-1.5,0,1.5])circles.push({x:x+u,z:z-1.8,r:1.35});
    put(deck(),[x,z+.55]);const home={...pick('demo.grandpa','home'),...gone(G)},road={...pick('demo.grandpa','road'),...gone(G)};
    put(armchair(true),behind(AT.otisHome,.3),{yaw:.3,when:home});put(bag(),beside(AT.otisHome,.3,.95,.1),{yaw:-.3,when:home});put(bowls(),[x+.75,z+1.75],{when:road,r:.45});
    // Indoor Voice
    const [u,w]=AT.cabin,say={...pick('demo.june','say'),...q(Q,'done')},keep={...pick('demo.june','keep'),...q(Q,'done')};put(house({w:4.8,d:3.4,open:true}),AT.cabin);for(const k of [-1.7,0,1.7])circles.push({x:u+k,z:w,r:1.55});
    glow=put(sculpture(o=>o('puff','+'+p.glow,0,0,0,.13,.15,.13)),[u+1.9,w+1.35],{y:1.72}).g.children[0];                      // the lamp he blows out
    put(boots(),[u-1.85,w+2.15],{yaw:.25,when:{any:[q(Q,'done'),q(Q,'after'),q(Q,'night')]}});
    put(stand(),AT.pickleOut,{yaw:-.2,when:say,r:.3});put(cups(),[AT.harlanPorch[0]-.95,AT.harlanPorch[1]+.1],{when:say,r:.35});
    put(rug(6.6),[(AT.gate[0]+AT.door[0])/2+.35,AT.door[1]-.25],{yaw:.1,when:keep});put(sock(),[u-.95,w+1.98],{y:1.4,when:keep});
  }
  if(zone==='applebellGreen'){
    const told=pick('demo.stone','told'),open={any:[{...told,...gone(A)},{...gone(A),...won}]};
    put(bench(),AT.rozTownBench,{yaw:-.15,when:gone(A),r:.8});put(cushion(),AT.rozTownBench,{y:.92,yaw:-.1,when:gone(A)});
    put(stoneOpen(),AT.rozTownBench,{y:1.0,yaw:-.1,s:1.15,when:open});put(stoneShut(),AT.rozTownBench,{y:1.0,yaw:-.1,s:1.15,when:{...gone(A),not:open}});
    if(!NEW.shops)put(createCardTable(),AT.merryTownTable,{yaw:.25,when:gone(G),r:.72});
    const road={...pick('demo.grandpa','road'),...gone(G)},home={...pick('demo.grandpa','home'),...gone(G)};
    put(armchair(false),behind(AT.otisTown,.15),{yaw:.15,when:road});put(bag(),beside(AT.otisTown,.15,-.85,.2),{yaw:.3,when:road});
    put(applePost(),[AT.merryTown[0]-1.5,AT.merryTown[1]-.1],{yaw:.12,when:home,r:.3});
  }
  const look=()=>{for(const e of list){const on=!e.when||!!hero&&know(hero,e.when,{zone});e.g.visible=on;if(e.c)e.c.z=on?e.home:9999;}};
  look();
  return {list,meet(h,q,f){hero=h;quests=q;folk=f;look();},update(dt){
    const want=quests?.talking&&NIGHT[quests.talk.state?.scene]||0;if(glow)glow.visible=!want;
    // he is at his window by the time the talk is about it, however fast the hero was: moved while it gets dark
    const at=quests?.talking&&/^quiet\.(both|night)$/.test(quests.talk.state?.scene);if(at&&!inside){const b=folk?.get('demo.harlan')?.root;if(b){b.position.x=AT.harlanIn[0];b.position.z=AT.harlanIn[1];b.rotation.y=.35;}}inside=at;if(want||dark){dark+=(want-dark)*Math.min(1,dt*2.2);if(!want&&dark<.01)dark=0;veil.style.opacity=dark.toFixed(3);veil.style.display=dark?'block':'none';}
    if((due-=dt)>0||!hero)return;due=.3;look();}};
}
