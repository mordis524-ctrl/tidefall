import {paint as p} from '../zones/bellwake.js';
import {hush,speak} from '../talk/mumble.js';
import {lantern} from '../talk/lantern.js';

export function dialogue(quest){
  const box=document.createElement('section');
  box.setAttribute('aria-label','Bellwake conversation');box.hidden=true;
  box.style.cssText=`position:fixed;left:3%;bottom:max(25%,135px);width:min(355px,37vw);z-index:8;
    padding:12px 17px;border:2px solid ${p.sun};outline:3px solid ${p.ink};
    border-radius:6px 20px;background:linear-gradient(120deg,${p.light},${p.paper} 48%,${p.road});
    box-shadow:0 8px 20px ${p.ink}66;font:700 16px/1.34 Nunito,system-ui;color:${p.ink};pointer-events:auto`;
  for(const type of ['pointerdown','mousedown','click'])box.addEventListener(type,e=>e.stopPropagation());
  document.body.append(box);
  let last='',talk=null;
  // a click on the box shows the whole line at once
  box.addEventListener('click',()=>{if(talk&&!talk.done)talk.skip();});
  return ()=>{
    const text=quest.lines(),key=text?.join('|');
    if(key===last)return;
    last=key;talk=null;hush();box.hidden=!text;box.replaceChildren();if(!text)return;
    const [title,line,actions,voice]=text;   // voice = who is speaking (js/data/voices.js); none = paper and signs
    const name=document.createElement('strong');name.textContent=title;name.style.font='700 18px Fraunces,Georgia,serif';box.append(name);
    if(line){
      const prose=document.createElement('div');prose.style.margin='6px 0';
      // The words appear as they are said. The hidden rest is already there, so the box never changes its size.
      const said=document.createElement('span'),rest=document.createElement('span');rest.style.opacity=0;rest.setAttribute('aria-hidden','true');prose.setAttribute('aria-label',line);
      said.textContent='';rest.textContent=line;prose.append(said,rest);box.append(prose);
      talk=speak(line,voice??'letter',{onLetters:n=>{said.textContent=line.slice(0,n);rest.textContent=line.slice(n);}});
    }
    for(const [label,id,counts] of actions){
      const btn=document.createElement('button');btn.textContent=label;
      btn.style.cssText=`margin:4px 0 0 8px;border:1px solid ${p.ink};border-radius:12px;
        color:${p.light};background:${id==='close'?p.grain:p.roof};padding:6px 11px;cursor:pointer;font:700 15px Nunito,system-ui`;
      if(counts)btn.prepend(lantern());
      btn.onclick=()=>quest.act(id);box.append(btn);
    }
  };
}
