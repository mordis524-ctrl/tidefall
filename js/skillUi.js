import {askStory} from './storyDialog.js';
import {slotsFor,values} from './skills.js';
import {ABILITIES,ABILITY_RANK_RULES as ranks} from './data/abilityUpgrades.js';
import {LINE_RULES,lineOf,formOf} from './data/classLines.js';
import {nextStep} from './looks/heroLooks.js';
// Plain-English names for ability numbers. pct = shown as a percent (1.8 -> 180%), unit = suffix.
const FIELDS={
  damageMultiplier:['damage','pct'],damageMultiplierPerTick:['damage per hit','pct'],
  allyShieldMaxHpFraction:['shield (of max health)','pct'],selfShieldDamageMultiplier:['shield (of your damage)','pct'],
  rangeM:['range',' m'],radiusM:['area',' m'],arcDegrees:['swing width','°'],moveSpeedMps:['speed',''],
  cooldownSeconds:['cooldown',' s'],durationSeconds:['duration',' s'],selfBuffSeconds:['damage boost',' s'],stunSeconds:['stun',' s'],
};
const label=k=>FIELDS[k]?.[0]??k.replace(/([A-Z])/g,' $1').toLowerCase();
const num=n=>String(Number(n.toFixed(2)));
const fmtField=(k,v)=>FIELDS[k]?.[1]==='pct'?Math.round(v*100)+'%':num(v)+(FIELDS[k]?.[1]??'');
export function renderSkills(box,h,town,act){
  const p=h.classProgress;
  box.innerHTML=`<h2>Skills · ${p.points} points</h2>`;
  for(const [key,id] of Object.entries(slotsFor(h))){
    const a=ABILITIES[id],rank=p.ranks[id],patch=a.ranks[rank],gate=ranks.rankLevels[rank];
    const now=values(h,id),next=values(h,id,rank+1);
    const row=document.createElement('div');
    row.className='skillRow';
    row.innerHTML=`<div><b>${key==='S'?'Space':key} · ${a.name} · ${rank}/${ranks.maxRank}</b>
      <small>${patch?Object.keys(patch.set).map(k=>label(k)+' '+fmtField(k,now[k])+' → '+fmtField(k,next[k])).join(' · '):'Fully ranked'}</small></div>
      <button ${!patch||h.lvl<gate||p.points<ranks.pointPerRank?'disabled':''}>${!patch?'Max':h.lvl<gate?'Lv '+gate:'Rank up'}</button>`;
    row.querySelector('button').onclick=()=>act('rank',id);
    box.append(row);
  }
  // CLASS: branches are picked and evolved at the Class Master in town (js/looks/classMaster.js); this is a summary.
  const panel=document.createElement('section');panel.className='classLine';
  box.append(panel);
  const line=lineOf(h.cls),form=formOf(h),step=nextStep(h);
  const paths=Object.values(line.branches).map(b=>b.name).join(' or ');
  panel.innerHTML=`<h3>Class · ${form.title}</h3><p class="clNote">${{
    locked:`At level ${LINE_RULES.advanceLevel} your ${line.name} can walk the path of the ${paths}. Talk to the Class Master in Applebell Green.`,
    advance:`Your ${line.name} is ready to choose a path (${paths}). Talk to the Class Master in Applebell Green.`,
    wait:`Your ${form.title} evolves at level ${LINE_RULES.evolveLevel} at the Class Master in Applebell Green.`,
    evolve:`Your ${form.title} is ready to evolve! Talk to the Class Master in Applebell Green.`,
    final:`Your ${form.title} has reached its final form. The Class Master can still change your path for gold.`,
  }[step]}</p>`;
  const refundBtn=document.createElement('button');refundBtn.className='alt';refundBtn.textContent='Refund ranks';refundBtn.disabled=!town;
  refundBtn.onclick=async()=>{if(await askStory('Refund all ranks for free?','Refund') !== null)act('refund');};
  panel.append(refundBtn);
}
