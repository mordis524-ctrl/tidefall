// DEMO: camps that call for help. js/bellwake/journey.js asks here before it looks whether a camp is beaten (tag DEMO).
import {CAMPS,CAMP_XP,HELP} from '../data/demo/fights.js';
export const demoCamp=c=>{const d=CAMPS[c.id];return d?{...c,foes:d.foes.split(' '),more:d.more.map(w=>w.split(' ')),left:d.left??1}:c;};
export function less(e,k){if(e?.def){e.def.xp=Math.max(1,Math.round(e.def.xp*k));e.poor=k;}}
// true = help is coming, the camp isn't beaten yet
export function callHelp(c,{spawn,firm,player,sfx}){
  if(!c.more||!c.group)return false;c.wave??=0;
  const alive=c.group.filter(e=>!e.dead).length;if(!c.group.some(e=>e.dead)||alive>c.left||c.wave>=c.more.length)return false;
  const P=player.position,a0=Math.atan2(c.x-P.x,c.z-P.z)||Math.PI;                    // from behind the camp, seen from the hero
  c.more[c.wave++].forEach((foe,i,l)=>{const a=a0+(i-(l.length-1)/2)*.34,r=HELP.from[0]+(HELP.from[1]-HELP.from[0])*((i*7)%5)/4,e=spawn(foe,...firm(P.x+Math.sin(a)*r,P.z+Math.cos(a)*r,c.x,c.z),1,false);less(e,CAMP_XP);e.engaged=true;e.hold=HELP.hold+i*.07;c.group.push(e);});
  sfx('telegraph');return true;
}
