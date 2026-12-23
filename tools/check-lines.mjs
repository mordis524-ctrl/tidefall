// node tools/check-lines.mjs : finds lines nobody can ever hear, choices nobody mentions, and mistakes in the conditions.
import {LINES,CHOICES} from '../js/data/lines/index.js';
import {WORDS,know,lineFor,heard,storyState,choose} from '../js/story/facts.js';
import {THINGS} from '../js/data/strangeThings.js';
const DUNGEONS=['drownedKeep','iceCaverns','emberDepths'],CLASSES=['warrior','rogue','ranger','mage','summoner'];
let bad=0;const fail=t=>{console.log('BAD  '+t);bad++;},ok=t=>console.log('ok   '+t);
const ids=new Set();
const words=(when,id)=>{for(const [k,v] of Object.entries(when||{})){
  if(!WORDS.includes(k))fail(id+': unknown condition "'+k+'"');
  if(k==='picked'&&(!CHOICES[v[0]]||v[1]!==undefined&&!CHOICES[v[0]].answers.includes(v[1])))fail(id+': no such choice '+v);
  if(k==='done'&&!CHOICES[v])fail(id+': nothing sets done '+v);
  if(k==='seen'&&!THINGS[v])fail(id+': no such rare event '+v);
  if(k==='beat'&&![].concat(v).every(d=>DUNGEONS.includes(d)))fail(id+': no such dungeon '+v);
  if(k==='not')words(v,id);if(k==='any')v.forEach(w=>words(w,id));}};
for(const l of LINES){if(ids.has(l.id))fail('two lines are called '+l.id);ids.add(l.id);words(l.when,l.id);if(/ferry/i.test(l.text)||l.text.includes('·'))fail(l.id+': a word or mark players must not see');}
// Play many different heroes and note every line that was really said.
const said=new Set(),rnd=(n=>()=>(n=Math.imul(n^n>>>15,2246822519)+0x9e3779b9|0,(n>>>0)/4294967296))(7);
for(let i=0;i<4000;i++){
  const h={name:'Test',lvl:1+Math.floor(rnd()*40),cls:CLASSES[i%5],line:{branch:rnd()<.5?'x':null},scaling:{beaten:{}}};storyState(h);
  for(const d of DUNGEONS)if(rnd()<.5)h.scaling.beaten[d]=['normal'];
  for(const e in THINGS)if(rnd()<.4)h.story.seen[e]=1;
  for(const c in CHOICES)if(rnd()<.8)choose(h,c,CHOICES[c].answers[Math.floor(rnd()*CHOICES[c].answers.length)]);
  for(const who of new Set(LINES.map(l=>l.who)))for(let k=0;k<8;k++){const l=lineFor(LINES,h,who,{});if(!l)break;said.add(l.id);heard(h,l);}
}
const never=LINES.filter(l=>!said.has(l.id));never.length?fail('never heard: '+never.map(l=>l.id).join(', ')):ok(LINES.length+' lines, every one can be heard');
for(const [c,{answers}] of Object.entries(CHOICES))for(const a of answers){
  const n=LINES.filter(l=>l.when?.picked?.[0]===c&&l.when.picked[1]===a);
  n.length?ok(c+' = '+a+': '+new Set(n.map(l=>l.who)).size+' people mention it'):fail(c+' = '+a+': nobody ever mentions it');
}
// an old save keeps its answer
const old={vale:{else:'road'}};storyState(old);old.story.picks['bellwake.else']==='road'&&!old.vale?ok('an old save keeps its answer'):fail('old save lost its answer');
know({story:{}},{nonsense:1})?fail('an unknown condition passed'):ok('unknown conditions never pass');
process.exit(bad?1:0);
