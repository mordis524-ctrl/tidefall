// DEMO: the closing page. After the Captain's treasure: the hero on the night pond, his place card (guest 28), the hour in a few numbers, what he found
// and how much is still out there, "To be continued". Two ways on: home for supper, or keep exploring. Looks: css/demo.css (#demoEnd).
import {book} from './book.js';
import {FINDS} from '../data/demo/finds.js';
import {ALL_SPOILS} from '../data/demo/spoils.js';
import {STORIES} from '../data/demo/stories/index.js';
import {formOf} from '../data/classLines.js';
import {icon} from '../ui/icons.js';
const PLACES=['high','fall','lake'];                                       // the high place, the waterfall, the lake (js/demo/places/)
export const minutes=s=>{const m=Math.max(1,Math.round(s/60));return m<60?m+(m===1?' minute':' minutes'):Math.floor(m/60)+(m<120?' hour':' hours')+(m%60?' '+m%60+' min':'');};
export function tally(h){const d=book(h),all=[...FINDS.map(f=>f.id),...PLACES],got=all.filter(id=>d.found[id]),own=Object.keys(d.found).length,s=STORIES.QUESTS.filter(q=>h.quests?.[q.id]?.out).length;
  return {time:d.t||h.playTime||0,hit:d.hit,kills:h.kills||0,falls:d.falls||0,got:got.length,all:all.length,spoils:Object.keys(d.spoils||{}).length,own,stories:s,storiesAll:STORIES.QUESTS.length,cards:['bosun','cook','lookout'].filter(k=>h.quests?.['demo.'+k]?.out==='done').length};}
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;};
export function createClosing(env){
  const {G,st,stage,sfx,travel,saveNow}=env;let page=null,calm=0;
  const busy=()=>!!document.querySelector('dialog[open],#inv.open')||document.getElementById('hatch')?.classList.contains('on');
  function open(h=G.hero,two={}){   // two = with a friend (js/demo/coop.js): { guest: 28 or 29, home() }
    if(page)return;const d=book(h),t=tally(h);G.paused=true;G.running=false;G.moving=G.held=false;env.heroSnapshot?.();
    page=el('section');page.id='demoEnd';page.setAttribute('role','dialog');page.setAttribute('aria-label','The end of the demo');
    page.dataset.cls=h.cls;const hero=el('div','deHero'),side=el('div','deSide'),card=el('div','deCard');
    card.append(el('small','','Guest '+(two.guest||28)),el('b','',h.name),el('span','',formOf(h).title+', level '+h.lvl));
    side.append(el('p','deTop','The Drowned Keep is quiet'),el('h2','','There’s a chair for you now'));
    const rows=el('dl','deRows'),row=(pic,name,value,more)=>{const r=el('div');const i=el('i');i.innerHTML=icon(pic);r.append(i,el('dt','',name),el('dd','',value));if(more)r.append(el('small','',more));rows.append(r);};
    row('hourglass','Your time',minutes(t.time));row('sword','Your hardest hit',t.hit.toLocaleString('en-US'));
    row('skull','Sent back to the sea',String(t.kills));row('heart',t.falls?'Fell down':'Never fell down',t.falls?t.falls+(t.falls===1?' time':' times'):'Not once',t.falls?'and got up '+(t.falls===1?'again':t.falls+' times'):'');
    const lamps=el('div','deLamps'),line=el('div','deRow');for(let i=0;i<t.all;i++){const l=el('i',i<t.got?'lit':'');l.style.setProperty('--n',i);line.append(l);}
    lamps.append(line,el('p','',t.got===0?'You found nothing hidden yet. '+t.all+' things are waiting in the Vale.':t.got===t.all?'You found everything that was hidden in the Vale. Nobody does that.':'You found '+t.got+' hidden '+(t.got===1?'thing':'things')+' in the Vale. '+(t.all-t.got)+(t.all-t.got===1?' is':' are')+' still out there.'));
    if(t.storiesAll)lamps.append(el('p','',t.stories===t.storiesAll?'You heard every story there was to hear.':t.stories?'You heard '+t.stories+' of '+t.storiesAll+' stories. Somebody still wants a word with you.':'Nobody told you their story yet. '+t.storiesAll+' people would like to.'));
    lamps.append(el('p','',t.spoils===ALL_SPOILS.length?'Everything they took from Hattie’s table is back on it. Even the cheese.':t.spoils?'You brought back '+t.spoils+' of the '+ALL_SPOILS.length+' things they took from Hattie’s table.':'The camps in the Vale still have '+ALL_SPOILS.length+' things from Hattie’s table.'));
    const end=el('p','deEnd','To be continued'),btns=el('div','deBtns'),home=el('button','main','Go home for supper'),on=el('button','','Keep exploring');home.type=on.type='button';btns.append(home,on);
    side.append(rows,lamps,end,btns);page.append(hero,card,side);document.body.append(page);document.body.classList.add('demoEnded');
    stage.show({dom:hero,frame:hero,isolate:true,facing:.12});sfx('victory');requestAnimationFrame(()=>page?.classList.add('on'));
    home.onclick=()=>{close();if(two.home)two.home();else if(env.ZONE.id!=='applebellGreen')travel.go('applebellGreen');};on.onclick=()=>close();home.focus({preventScroll:true});
    page.addEventListener('pointerdown',e=>e.stopPropagation());d.closed=1;saveNow();
  }
  function close(){if(!page)return;const p=page;page=null;p.classList.remove('on');document.body.classList.remove('demoEnded');stage.hide();setTimeout(()=>p.remove(),350);G.paused=false;G.running=!!G.hero&&!st.dead;sfx('ribbon');}
  return {get on(){return !!page;},open,close,tally,
    update(dt){const h=G.hero;if(!h||page)return;const d=book(h);
      if(!d.t&&h.quests?.['demo.table']&&['home','done'].includes(h.quests['demo.table'].out||h.quests['demo.table'].step))d.t=Math.round(h.playTime||0);
      if(!d.t||d.closed)return;const seen=!h.treasure||h.treasure.seen;calm=seen&&!busy()&&G.running&&!env.menuOpen?.()?calm+dt:0;if(calm>1.6)open(h);}
  };
}
