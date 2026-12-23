// THE FEUD BAR: one glass tube, two waters pushing against each other. The more one side likes you, the further its water comes.
import {FACTIONS} from '../data/factions.js';
import {standing} from './rules.js';
import {crest} from './crests.js';
import {canvas,seeded,stroke} from './paint.js';
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const meet=([a,b],r)=>Math.max(.07,Math.min(.93,.5+((r[a]||0)-(r[b]||0))/400*1.72));     // where the two waters touch, 0 to 1
function water(w,h,[hi,mid,deep],seed){const [c,g]=canvas(w,h),r=seeded(seed),l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,hi);l.addColorStop(.28,mid);l.addColorStop(1,deep);g.fillStyle=l;g.fillRect(0,0,w,h);
  for(let i=0;i<w/34;i++){const x=r()*w,y=r()*h;stroke(g,r,[x,y],[x+40+r()*90,y+(r()-.5)*7],h*(.15+r()*.3),r()<.4?hi:r()<.6?mid:deep,.2,(r()-.5)*8);}return c;}
// pair=[left, right], rep={id:number}, from = the standing before, to show it move
export function feudBar(pair,rep,{from=null,small=false}={}){
  const [a,b]=pair.map(id=>({id,...FACTIONS[id],n:Math.round(rep?.[id]||0)})),box=el('div','qFeud'+(small?' small':''));
  const side=(f,k)=>{const s=el('div','qSide '+k),seal=el('span','qSeal');seal.innerHTML=crest(f.crest,f.colors);const t=el('div');t.append(el('b','',f.name),el('em','',standing(f.n).name));if(!small)t.append(el('span','',f.line));s.append(seal,t);return s;};
  const tube=el('div','qTube'),l=el('div','qWater left'),r=el('div','qWater right'),foam=el('i','qFoam');
  tube.append(r,l,foam);tube.setAttribute('role','img');tube.setAttribute('aria-label',`${a.name}: ${standing(a.n).name}. ${b.name}: ${standing(b.n).name}.`);
  l.append(water(720,34,a.colors,a.id));r.append(water(720,34,b.colors,b.id));
  const set=k=>tube.style.setProperty('--meet',(k*100).toFixed(2)+'%');set(meet(pair,from||rep||{}));
  if(from)setTimeout(()=>{tube.classList.add('move');set(meet(pair,rep));},1300);
  box.append(side(a,'left'),tube,side(b,'right'));return box;
}
