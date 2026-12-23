// node tools/land/check-paths.mjs : can people walk from the boat to every spot of every quest, does the way hold, and how long does thinking take?
import {LANDS} from '../../js/data/land/index.js';import {bakeHeights} from '../../js/land/heights.js';import {createPaths} from '../../js/land/paths.js';import {AT} from '../../js/data/quests/redmoon/places.js';
const land=LANDS.redmoon,H=bakeHeights(land),ways=createPaths(H);let bad=0,most=0,sum=0,n=0;
const long=w=>w.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-w[i][0],p[1]-w[i][1]),0);
for(const k in AT){const t=performance.now(),w=ways.find(land.start,AT[k]),ms=performance.now()-t;most=Math.max(most,ms);sum+=ms;n++;if(!w){console.log('  NO  no way to '+k,AT[k]);bad++;continue;}
  // walk it with the hero's own feet: every corner must be reachable from the one before
  const me=H.follow();me.to(...w[0]);let p={x:w[0][0],z:w[0][1]};
  for(const q of w.slice(1)){const l=Math.hypot(q[0]-p.x,q[1]-p.z),s=Math.ceil(l/.15);for(let i=1;i<=s;i++){const x=p.x+(q[0]-p.x)/(s-i+1),z=p.z+(q[1]-p.z)/(s-i+1);if(!H.walk(x,z,me,p)){const d=Math.hypot(q[0]-p.x,q[1]-p.z);if(d>1){console.log('  NO  the way to '+k+' is blocked near',x.toFixed(1),z.toFixed(1));bad++;i=1e9;}break;}p={x,z};me.to(x,z);}if(bad>9)break;}
  if(process.argv.includes('-v'))console.log(k.padEnd(14),long(w).toFixed(0)+' m',w.length+' corners',ms.toFixed(0)+' ms');}
const a=performance.now();for(const k in AT)ways.find(AT[k],land.start);
console.log(`${n} ways, longest thought ${most.toFixed(0)} ms, on average ${(sum/n).toFixed(0)} ms, back again ${((performance.now()-a)/n).toFixed(0)} ms. ${bad} bad.`);process.exit(bad?1:0);
