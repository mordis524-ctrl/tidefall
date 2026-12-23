// node tools/check-strange.mjs : rolls the rare event dice and prints how often each one really comes up.
import {rollStrange} from '../js/strange/dice.js';import {ODDS,THINGS} from '../js/data/strangeThings.js';
const N=400000,count={},kinds={};
for(let i=0;i<N;i++){const id=rollStrange(Math.random,{});if(id){count[id]=(count[id]||0)+1;const k=THINGS[id].kind;kinds[k]=(kinds[k]||0)+1;}}
let bad=0;
for(const k in ODDS){const got=kinds[k]/N,off=Math.abs(got-ODDS[k])/ODDS[k];console.log(off<.12?'ok  ':'BAD ',k,'wanted 1 in',1/ODDS[k],'got 1 in',(1/got).toFixed(1));if(off>=.12)bad++;}
console.log(count);
// something new comes first
let seen={},order=[];for(let i=0;i<100000&&order.length<2;i++){const id=rollStrange(Math.random,seen);if(id&&THINGS[id].kind==='strange'){seen[id]=(seen[id]||0)+1;order.push(id);}}
const fresh=new Set(order).size===2;console.log(fresh?'ok  ':'BAD ','unseen ones come first:',order.join(', '));
process.exit(bad||!fresh?1:0);
