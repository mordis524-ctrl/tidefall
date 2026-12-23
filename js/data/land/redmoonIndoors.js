// WHO IS INSIDE, AND WHEN. The quest and people files say where everybody would stand in the open air; this page moves them into their halls
// (rooms: redmoonRooms.js). Nothing else has to change: the light on the ground and a click on a person lead to the door by themselves.
//   HOMES    person -> where they are, first that fits: {when, at, face, pose, y (height of a seat), seat:true (their own bench or stool comes
//            along)}. No fit = the place in the people file
//   STEPS    'quest/step' -> the place of that step (and of its fight)
//   CROWD    background people without a name: only looks
//   OFF      quests that wait for something that isn't built yet
// Checked by tools/quests/check.mjs.
import {inside} from './redmoonRooms.js';
import {QUESTS} from '../quests/redmoon/index.js';
import {AT} from '../quests/redmoon/places.js';
export const OFF=[];

const R='redmoon.',q=(id,s)=>({quest:[R+id,s]}),any=(...w)=>({any:w}),not=w=>({not:w}),both=(...w)=>not(any(...w.map(not)));
const steps=(id,...s)=>any(...s.map(x=>q(id,x)));
// the quest can be begun right now
const waits=id=>both(QUESTS.find(x=>x.id===R+id)?.needs||{},q(id,'new'));
const I=(room,spot,n)=>{const s=inside(room,spot,n);if(!s)throw new Error('no spot '+room+'.'+spot);return {at:[s[0],s[1]],face:s[2]};};
const by=(p,x,z,face=0)=>({at:[p[0]+x,p[1]+z],face});
const SEAT={at:[inside('mendery','door')[0]+1.45-6.15,inside('mendery','door')[1]-4.72+4.5],face:-.12};   // Seventeen's window

export const HOMES={
  // ---- the Count House ----
  constance:[{when:q('stayDown','fight'),...I('countHouse','fighterB'),face:-1.57},{when:q('stayDown','count'),...I('countHouse','fighterB'),face:-1.57},{when:q('stayDown','winner'),...I('countHouse','floorOfTheRing'),pose:'floor'},
    {when:any(q('stayDown','nail'),q('coveredNail','wall')),...I('countHouse','wall')},{when:any(waits('eightQuest'),q('eightQuest','ring')),...I('countHouse','floorOfTheRing'),pose:'floor'},I('countHouse','constance')],
  timo:[{when:any(q('bestLoser','timo'),q('bestLoser','friday')),...I('countHouse','fighterB'),face:-1.57},{...I('countHouse','badChair'),face:.5}],
  bea:[{when:any(q('bestLoser','friday'),q('bestLoser','after'),q('bestLoser','done')),...I('countHouse','crowd',14)}],
  davy:[{when:waits('eightQuest'),...by(AT.countHouse,1.5,1.4)},{...I('countHouse','wall'),at:[inside('countHouse','wall')[0]-3.4,inside('countHouse','wall')[1]+.5]}],
  // ---- the Late Room ----
  dill:[{when:any(waits('substitute'),q('substitute','lesson'),q('substitute','window')),...I('lateRoom','stove'),face:-.8},{when:q('classDismissed','end'),...I('lateRoom','circle'),face:.4},I('lateRoom','dill')],
  otto:[{when:q('absent','otto'),...by(AT.lateRoom,-2.4,1.2,.4)},{...I('lateRoom','otto'),y:.41,pose:'sit',face:3.14}],
  clementine:[{when:q('copied','clem'),...I('lateRoom','circle')},{...I('lateRoom','seats',7),y:.41,pose:'sit',face:3.14}],
  rook:[{when:steps('copied','beam','wrong','asked'),...I('lateRoom','circle'),face:-.5}],
  moss:[{when:steps('substitute','lesson','window','wake'),...I('lateRoom','board')}],
  // ---- the Snug ----
  lull:[{when:q('seventeenQuest','bench'),...I('mendery','lull')},{when:any(steps('seventeenQuest','lull','lulllast'),not(q('loudestSong','done'))),...by(AT.darkBench,0,0,.5),pose:'sit',y:.48,seat:true},I('snug','lull')],
  // ---- Local 13 ----
  doris:[{when:any(q('thirdFromTheLeft','new'),q('thirdFromTheLeft','start')),...by(AT.bumpDoor,1.3,.2,.3)},{when:steps('thirdFromTheLeft','ring','fight','knee','lost'),...by(AT.ring,3.2,-2.4,-.7)},I('local13','doris')],
  agnes:[{when:steps('thirdFromTheLeft','ring','fight','knee','lost'),...by(AT.ring,-3.4,-2.2,.7)},{when:any(waits('everybodyOut'),q('everybodyOut','on')),...by(AT.bumpHall,0,0,.6)},I('local13','agnes')],
  oswin:[{when:q('thirdFromTheLeft','ring'),...by(AT.ring,1.6,-1.2)},{when:q('thirdFromTheLeft','knee'),...by(AT.ring,1.6,-1.2),pose:'kneel'},{when:steps('thirdFromTheLeft','fight','lost'),...by(AT.ring,1.6,-1.2)},I('local13','oswin')],
  // ---- Good as New ----
  pim:[{when:q('seventeenQuest','pimlast'),...by(AT.mendery,1.4,1.2)},{when:q('theWrongNote','night'),...I('mendery','bench'),face:.2},I('mendery','pim')],
  seventeen:[{when:q('handleHead','boss'),...by(AT.brothers,2.4,-1)},{when:q('seventeenQuest','finish'),...SEAT,pose:'still',y:.46},I('mendery','seventeen')],
  dora:[{when:any(waits('fridayPlate'),q('fridayPlate','on')),...I('mendery','counter')}],
  oskar:[{when:any(waits('oneLetter'),q('oneLetter','on')),...I('mendery','piano'),face:-1}],
  // ---- the Fair Chance: once he has been back to class, or has decided not to, he keeps the house ----
  merry:[{when:q('absent','done'),...I('fairChance','merry'),face:.4}],
  // ---- the checkroom under the market: he looks out of his window until you've been checked in ----
  latch:[{when:steps('justForNow','small','heavy','animals','longTerm','drawer','door','hoist'),...I('check.counter','latch')},{when:q('justForNow','counter'),...by(I('check.hoist','latch').at,-1.2,2.6,.5),pose:'floor'}],
  tibby:[{when:q('justForNow','animals'),...I('check.animals','tibby'),face:.3},{when:q('justForNow','counter'),...by(I('check.hoist','latch').at,2.5,.9,-.5)}]
};
export const STEPS={
  'stayDown/fight':I('countHouse','fighterA').at,'stayDown/count':I('countHouse','fighterA').at,'bestLoser/friday':I('countHouse','fighterA').at,'eightQuest/ring':[inside('countHouse','fighterA')[0]+.8,inside('countHouse','fighterA')[1]+1.6],
  'seventeenQuest/bench':I('mendery','bench').at,'classDismissed/coats':[inside('lateRoom','door')[0]+1.6,inside('lateRoom','door')[1]-.3],'justForNow/drawer':I('check.underT','drawerT').at,'unopened/open':[inside('snug','cake')[0],inside('snug','cake')[1]+2.6]
};
// Looks for the background: [model, hair, main, trim, wear, build, scale]
const M='heroM',F='heroF',W='heroFRobe',O='heroMRobe';
const man=(id,room,n,model,hair,main,trim,wear,o={})=>{const s=o.at?{at:o.at,face:o.face||0}:I(room,o.spot||'crowd',n);const y=inside(room,o.spot||'crowd',n)?.[3];
  return {id:'crowd.'+room+'.'+id,at:s.at,face:o.face??s.face,when:o.when,y:o.y??y,look:{model,hair,dye:{main,trim,metal:'slate'},scale:o.scale||1.18},wear,pose:o.pose===undefined?'sit':o.pose,build:o.build};};
const seat={spot:'seats',face:3.14,y:.41};
export const CROWD=[
  man('a','countHouse',1,M,'#5b3a26','ember','bark',[['beard','#5b3a26'],['cap','#5e3b22']],{build:[1,1.16,1]}),man('b','countHouse',3,F,'#2a2630','teal','snow',[['headscarf','#c75a8c']]),man('c','countHouse',5,O,'#d9d3c6','slate','bark',[['strawHat','#b98a4a','#7a3b2a']]),
  man('d','countHouse',12,M,'#a8683c','moss','bark',[['moustache','#a8683c'],['knitCap','#a3202c']]),man('e','countHouse',13,W,'#e7e2d8','crimson','snow',[['shawl','#4f7a2c'],['bun','#e7e2d8']]),man('f','countHouse',15,F,'#c78f4a','sunflower','bark',[],{scale:.86}),man('g','countHouse',20,M,'#1f1a26','royal','snow',[['apron','#f3e9d8']],{build:[1,1.2,1]}),
  ...[[0,O,'#efeae0','violet','ink',[['beard','#efeae0'],['glasses','#2a2622']]],[2,F,'#4a2f24','teal','snow',[['scarf','#8b74e0']]],[5,M,'#8c7a68','bark','slate',[['scarf','#d9a827']]],[9,W,'#b9b2a8','rose','bark',[['bun','#b9b2a8'],['shawl','#5a6a8a']]],[11,M,'#2b211c','moss','bark',[['knitCap','#39465a']]],[13,O,'#c78f4a','royal','sunflower',[['cap','#7a1f2e']]],[16,F,'#d8d2c8','slate','snow',[['glasses','#3a2a20'],['bun','#d8d2c8']]],[18,M,'#6d4a2e','ember','bark',[['scarf','#1f6f74'],['moustache','#6d4a2e']]]]
    .map(([n,m,h,a,b,w])=>man('p'+n,'lateRoom',n,m,h,a,b,w,seat)),
  ...[[0,W,'#2a2630'],[3,O,'#4a4450'],[4,W,'#8f8a94']].map(([n,m,h])=>man('k'+n,'snug',n,m,h,'ink','ink',[['shawl','#2e2436'],['hood','#241d2b']],{spot:'seats',y:.46}))
];

// Everything put together: the story as the land plays it.
export function indoors({quests,people}){
  const put=q=>{let changed=null;for(const n in q.steps){const at=STEPS[q.id.slice(R.length)+'/'+n];if(!at)continue;changed??={...q.steps};const s=q.steps[n];changed[n]={...s,at,...(s.fight?{fight:{...s.fight,at}}:{})};}return changed?{...q,steps:changed}:q;};
  return {quests:quests.filter(q=>!OFF.includes(q.id)).map(put),
    people:people.map(p=>{const h=HOMES[p.id]?.map(s=>({...s,home:true}));if(!h)return p;const last=h.at(-1),spots=[...h,...(last.when?p.spots||[]:[])];return {...p,spots};})};
}
