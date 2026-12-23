// The shout for a rare event: huge letters slam in one word after the other, each kind bigger and louder than the last.
// Common events and the blue butterfly never use it. Look: css/callout.css. Words: SHOUT in js/data/strangeThings.js.
import {SHOUT} from '../data/strangeThings.js';
import {sfx} from '../audio.js';
import {slowMotion} from './slowmo.js';
import {graphics} from '../graphics/preferences.js';

const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('../../css/callout.css',import.meta.url).href;document.head.append(css);
const SOUND={strange:'calloutRare',rare:'calloutUltra',once:'calloutLegend'},LONG={strange:2.1,rare:2.8,once:3.7},BEAT={strange:.2,rare:.3,once:.42},SLOW={strange:.5,rare:.55,once:1};
let box=null;
export const calloutTime=kind=>LONG[kind];
export function callout(kind,shake=()=>{}){
  box?.remove();
  const words=SHOUT[kind],t=LONG[kind],here=box=document.createElement('div');
  here.id='callout';here.className=kind+(graphics.reduceFlash?' calm':'');here.setAttribute('role','status');here.setAttribute('aria-label',words.join(' '));
  here.style.setProperty('--t',t+'s');here.style.setProperty('--rows',words.length>2?1.75:1.65);
  const rows=words.length>2?[[words[0]],[words[1],words[2]]]:[[words[0]],[words[1]]];
  const lines=document.createElement('div');lines.className='words';
  let n=0;
  for(const [r,row] of rows.entries()){
    const line=document.createElement('div');line.style.cssText='display:flex;gap:.28em;font-size:var(--big)';
    for(const w of row){
      const el=document.createElement('div');el.className='word'+(r?' small':'');el.style.setProperty('--in',(.12+n*BEAT[kind])+'s');
      [...w].forEach((c,i)=>{
        const l=document.createElement('i');l.textContent=l.dataset.c=c;
        const k=(i-(w.length-1)/2)/w.length;                     // a slight arch, every letter with its own lean
        l.style.setProperty('--y',(k*k*.34-.03).toFixed(3)+'em');l.style.setProperty('--r',(k*9+(i%2?1.2:-1.2)).toFixed(1)+'deg');el.append(l);
      });
      line.append(el);
      setTimeout(()=>{if(box===here)shake(kind==='once'?.55:kind==='rare'?.38:.24);},(.12+n*BEAT[kind]+.17)*1000);
      n++;
    }
    lines.append(line);
  }
  for(const c of ['dim','rays','band']){const d=document.createElement('div');d.className=c;here.append(d);}
  here.append(lines);document.body.append(here);sfx(SOUND[kind]);
  setTimeout(()=>{if(box===here)slowMotion(SLOW[kind]);},260);        // just as the first word lands
  setTimeout(()=>{here.remove();if(box===here)box=null;},t*1000+80);
}
