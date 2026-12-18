import {askStory} from './storyDialog.js';
import {slotsFor,tiers,values,quote} from './skills.js';
import {ABILITIES,ABILITY_RANK_RULES as ranks} from './data/abilityUpgrades.js';
import {CLASS_PATHS,CLASS_PATH_RULES as paths} from './data/classPaths.js';

const names=CLASS_PATHS.warrior;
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
const fmtAdd=(k,v)=>(v>0?'+':'')+fmtField(k,v);
export function renderSkills(box,h,town,act){
  const p=h.classProgress;
  let primary=p.primary,secondary=p.secondary;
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
  const panel=document.createElement('section');
  box.append(panel);
  function draw(){
    const q=quote(h,primary,secondary,town);
    panel.innerHTML=`<h3>Paths · ${h.gold} gold</h3>${town?'':'Visit town to choose paths or refund ranks.'}
      ${tiers.map(t=>`<p>${t} · Lv ${paths.unlockLevels[t]}</p><div class="row">${Object.entries(names).map(([id,path])=>
        `<button class="cl ${(t==='primary'?primary:secondary)===id?'on':''}" data-tier="${t}" data-path="${id}" ${!town||h.lvl<paths.unlockLevels[t]||(t==='secondary'&&!primary)?'disabled':''}>${path.name}</button>`).join('')}</div>
        <small>${Object.values(names).map(path=>path.name+' · '+path[t].map(m=>ABILITIES[m.ability].name+' '+label(m.field)+' '+fmtAdd(m.field,m.add)).join(', ')).join('<br>')}</small>`).join('')}
      ${q?`<p>${names[primary].name} ${secondary?' + '+names[secondary].name:''} · ${q.cost?q.cost+' gold':q.free?'Free re-pick':'Free'}</p>
      <button data-confirm ${h.gold<q.cost?'disabled':''}>Confirm paths</button><button class="alt" data-cancel>Cancel</button>`:''}
      <button class="alt" data-refund ${town?'':'disabled'}>Refund ranks</button>`;
    for(const b of panel.querySelectorAll('[data-path]'))b.onclick=()=>{
      const {tier,path}=b.dataset;
      if(tier==='primary'){if(path===secondary)secondary=primary;primary=path;}
      else {if(path===primary){if(!secondary)return;primary=secondary;}secondary=path;}
      draw();
    };
    if(q){
      panel.querySelector('[data-confirm]').onclick=()=>act('choose',primary,secondary);
      panel.querySelector('[data-cancel]').onclick=()=>{primary=p.primary;secondary=p.secondary;draw();};
    }
    panel.querySelector('[data-refund]').onclick=async()=>{if(await askStory('Refund all ranks for free?','Refund') !== null)act('refund');};
  }
  draw();
}
