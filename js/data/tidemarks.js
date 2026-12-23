// TIDEMARKS: what a weapon's magic does. Only things you can see or hear in a fight, never plain numbers (those are Tidestones).
// White has none, blue one, yellow two, orange two plus its own power (NAMED in js/data/items.js).
// group  strike = basic attacks, skill = abilities, guard = moving and staying alive. Two marks on one weapon are never from the same group.
// v = its strength (a share of the hero's damage or health); deep = a rare roll, half again as strong. wait = shortest time between two.
// One mark is worth about 8% power (docs/research/05-items-and-affixes.md). A mark never sets off another one. Rules: js/items/markCombat.js.
const pct=v=>Math.round(v*100)+'%';
export const DEEP={chance:1/12,mul:1.5};
export const MARK_COUNT={common:0,magic:1,rare:2,epic:2,legendary:2,named:2};
export const GROUPS={strike:{name:'Strike',color:'#ff8a5c',icon:'sword'},skill:{name:'Ability',color:'#b48cff',icon:'sparkle'},guard:{name:'Guard',color:'#5fd8c8',icon:'shield'}};
export const TIDEMARKS={
  thirdWave:{group:'strike',name:'Third Wave',v:.35,every:3,length:5,text:v=>`Every third hit sends a wave forward for ${pct(v)} damage.`},
  knockTwice:{group:'strike',name:'Knock Twice',v:1,wait:3,text:v=>`A critical hit is followed by a second blow for ${pct(v)}.`},
  stubborn:{group:'strike',name:'Stubborn',v:.03,max:5,text:v=>`Each hit on the same enemy does ${pct(v)} more, up to ${pct(v*5)}.`},
  splinters:{group:'strike',name:'Splinters',v:.45,wait:4,reach:6,text:v=>`Every 4 seconds a hit throws splinters at two more enemies for ${pct(v)}.`},
  longReach:{group:'strike',name:'Long Reach',v:.5,every:5,far:1.2,radius:3,text:v=>`You hit 20% farther, and every fifth hit strikes all around you for ${pct(v)}.`},
  grudge:{group:'strike',name:'Grudge',v:1.5,wait:4,text:v=>`After you are hit, your next strike does ${pct(v)} more.`},
  next:{group:'strike',name:'Next!',v:1,reach:5,text:v=>`After a kill, your next strike also jumps to an enemy nearby for ${pct(v)}.`},
  openingMove:{group:'strike',name:'Opening Move',v:1.2,text:v=>`Your first strike on an unhurt enemy does ${pct(v)} more.`},

  echoingQ:{group:'skill',name:'Echoing Q',v:.8,every:2,after:.5,text:(v,key)=>`Every second ${key('Q')} happens again by itself for ${pct(v)}.`,title:key=>'Echoing '+key('Q')},
  lingeringW:{group:'skill',name:'Lingering W',v:.3,seconds:3,tick:.5,radius:2.6,text:(v,key)=>`${key('W')} leaves glowing ground for 3 seconds. It burns for ${pct(v)} twice a second.`,title:key=>'Lingering '+key('W')},
  leftBehind:{group:'skill',name:'Left Behind',v:2,reach:9,text:(v,key)=>`${key('E')} leaves a copy of you behind. Enemies go for it for ${v} seconds.`},
  marked:{group:'skill',name:'Marked',v:.6,seconds:6,text:v=>`Abilities mark enemies. Your next strike pops the mark for ${pct(v)}.`},
  again:{group:'skill',name:'Again!',v:.12,text:v=>`Abilities have a ${pct(v)} chance to be ready again at once. Not your ultimate.`},
  patience:{group:'skill',name:'Patience',v:.6,rest:3,window:1.2,text:v=>`After 3 seconds without an ability, the next one does ${pct(v)} more.`},
  hungryCrown:{group:'skill',name:'Hungry Crown',v:1,max:15,text:v=>`Each kill brings your ultimate back ${v} second${v===1?'':'s'} sooner.`},
  afterglow:{group:'skill',name:'Afterglow',v:.6,seconds:10,radius:2.6,wait:.45,text:v=>`For 10 seconds after your ultimate, strikes also burst in a ring for ${pct(v)}.`},

  closeCall:{group:'guard',name:'Close Call',v:6,down:true,text:v=>`Dodge through an attack and your dodge is ready again. Once every ${v} seconds.`},
  rippleStep:{group:'guard',name:'Ripple Step',v:3.2,reach:3.2,text:()=>'Your dodge throws back every enemy around the spot you left.'},
  stillWater:{group:'guard',name:'Still Water',v:.08,rest:1,wait:10,seconds:8,text:v=>`Stand still for a moment and water shields you for ${pct(v)} of your health.`},
  badIdea:{group:'guard',name:'Bad Idea',v:1.2,reach:3.5,shield:.05,wait:12,text:v=>`A small shield grows back every 12 seconds. When a shield breaks, it bursts for ${pct(v)}.`},
  secondWind:{group:'guard',name:'Second Wind',v:.25,below:.35,seconds:4,wait:20,text:v=>`Under 35% health you run ${pct(v)} faster for 4 seconds.`},
  sharedCup:{group:'guard',name:'Shared Cup',v:.1,reach:8,text:v=>`Your potion splashes: enemies are thrown back, helpers are shielded, and you get ${pct(v)} more health from it.`},
  brightSpoils:{group:'guard',name:'Bright Spoils',v:.12,text:v=>`Elites and rares leave a light behind that heals ${pct(v)} of your health.`},
  notYet:{group:'guard',name:'Not Yet',v:120,down:true,weight:.35,text:v=>`A blow that would kill you leaves you standing with 1 health. Once every ${v} seconds.`}
};
// deep makes a wait shorter instead of a number bigger
export const markValue=(id,deep)=>{const m=TIDEMARKS[id];return !deep?m.v:Math.round((m.down?m.v/DEEP.mul:m.v*DEEP.mul)*100)/100;};
export const markName=(m,key=k=>k)=>TIDEMARKS[m.id].title?.(key)||TIDEMARKS[m.id].name;
export const markText=(m,key=k=>k)=>TIDEMARKS[m.id].text(markValue(m.id,m.deep),key);
export function rollMarks(rng,rar){
  const out=[],used=new Set();
  for(let i=0;i<(MARK_COUNT[rar]||0);i++){
    const pool=Object.entries(TIDEMARKS).filter(([,m])=>!used.has(m.group)),total=pool.reduce((a,[,m])=>a+(m.weight||1),0);
    let r=rng()*total,pick=pool[0];for(const p of pool){if((r-=p[1].weight||1)<0){pick=p;break;}}
    used.add(pick[1].group);out.push({id:pick[0],deep:rng()<DEEP.chance});
  }
  return out;
}
