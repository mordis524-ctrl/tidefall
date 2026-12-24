// node tools/land/shots.mjs : does a tree or a house stand in front of the camera when a story looks at something (js/data/land/redmoonShots.js)?
// Run it after planting or moving anything. A picture's eye must have free air around it and in front of it.
import {LANDS} from '../../js/data/land/index.js';import {bakeHeights} from '../../js/land/heights.js';import {PIECES} from '../../js/data/land/redmoonPieces.js';import {SHOTS} from '../../js/data/land/redmoonShots.js';
const land=LANDS.redmoon,H=bakeHeights(land);let bad=0;
for(const [id,s] of Object.entries(SHOTS)){if(!s||s.room)continue;const [x,y,z]=s.from,d=s.to.map((v,i)=>v-s.from[i]),l=Math.hypot(...d),u=d.map(v=>v/l),reach=Math.min(l,process.argv[2]?+process.argv[2]:16);
  if(y<H.groundAt(x,z)+.6){console.log('BAD  '+id+': the eye is under the ground');bad++;}
  for(const p of land.dress){const k=PIECES[p.id]||(/cypress|tree|moor_hawthorn/.test(p.id)?{size:[2.2,6.5,2.2],min:[0,0,0]}:null);if(!k||p.ghost&&!/tree|cypress/.test(p.id))continue;const S=Array.isArray(p.s)?p.s:[p.s||1,p.s||1,p.s||1],r=Math.max(k.size[0]*S[0],k.size[2]*S[2])/2*.8,g=p.y??H.groundAt(p.x,p.z),low=g+k.min[1]*S[1],high=low+k.size[1]*S[1];
    if(Math.hypot(p.x-x,p.z-z)>reach+r+2)continue;for(let t=0;t<=reach;t+=.4){const X=x+u[0]*t,Y=y+u[1]*t,Z=z+u[2]*t;if(Math.hypot(X-p.x,Z-p.z)<r+t*.12&&Y+t*.1>low&&Y-t*.1<high){console.log('BAD  '+id+': '+p.id+' at '+p.x+','+p.z+' is '+t.toFixed(1)+' m in front of the eye');bad++;break;}}}}
console.log(Object.keys(SHOTS).length+' pictures. '+bad+' bad.');process.exit(bad?1:0);
