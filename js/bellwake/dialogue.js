import {paint as p} from '../zones/bellwake.js';

export function dialogue(quest){
  const box=document.createElement('section');
  box.setAttribute('aria-label','Bellwake conversation');box.hidden=true;
  box.style.cssText=`position:fixed;left:3%;bottom:max(25%,135px);width:min(355px,37vw);z-index:8;
    padding:12px 17px;border:2px solid ${p.sun};outline:3px solid ${p.ink};
    border-radius:6px 20px;background:linear-gradient(120deg,${p.light},${p.paper} 48%,${p.road});
    box-shadow:0 8px 20px ${p.ink}66;font:700 16px/1.34 Nunito,system-ui;color:${p.ink};pointer-events:auto`;
  for(const type of ['pointerdown','mousedown','click'])box.addEventListener(type,e=>e.stopPropagation());
  document.body.append(box);
  let last='';
  return ()=>{
    const text=quest.lines(),key=text?.join('|');
    if(key===last)return;
    last=key;box.hidden=!text;box.replaceChildren();if(!text)return;
    const [title,line,actions]=text;
    const name=document.createElement('strong');name.textContent=title;name.style.font='700 18px Fraunces,Georgia,serif';box.append(name);
    if(line){
      const prose=document.createElement('div');prose.style.margin='6px 0';prose.textContent=line;box.append(prose);
    }
    for(const [label,id] of actions){
      const btn=document.createElement('button');btn.textContent=label;
      btn.style.cssText=`margin:4px 0 0 8px;border:1px solid ${p.ink};border-radius:12px;
        color:${p.light};background:${id==='close'?p.grain:p.roof};padding:6px 11px;cursor:pointer;font:700 15px Nunito,system-ui`;
      btn.onclick=()=>quest.act(id);box.append(btn);
    }
  };
}
