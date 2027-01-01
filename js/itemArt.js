import {ITEM_ART} from './data/itemArt.js';
import {eggArt} from './eggArt.js';
import {STONES,parseKey} from './data/tidestones.js';
import {icon,ICON_NAMES} from './ui/icons.js';
import { NEW } from './data/newLooks.js';   // noStones

// No picture file: draw the item's icon instead (js/ui/icons.js). Old saves can still carry emoji in it.icon, so any
// value that isn't an icon name falls back by kind.
const drawn=it=>icon(ICON_NAMES.includes(it.icon)?it.icon:it.egg?'egg':it.stone?(STONES[it.stone]?.icon||'gem'):'sword',{cls:'itemIc'});

const bases=Object.keys(ITEM_ART).sort((a,b)=>b.length-a.length);   // longest first, so 'Scrying Orb' wins over 'Orb'
export function itemURL(name){
  const base=bases.find(key=>name===key || name?.endsWith(' '+key));
  return base ? 'assets/art/items/'+ITEM_ART[base] : null;
}
export function picture(it){
  const box=document.createElement('span');
  box.className='itemArt';
  box.setAttribute('aria-hidden','true');
  const url=it.egg ? eggArt(it.egg) : itemURL(it.name);
  if(!url){box.innerHTML=drawn(it);addPips(box,it);return box;}
  const img=document.createElement('img');
  img.alt='';img.draggable=false;
  img.onerror=()=>{img.outerHTML=drawn(it);};
  img.src=url;
  box.append(img);
  addPips(box,it);
  return box;
}
// SOCKET DOTS (Dec 20, owner): every weapon picture shows its sockets along the bottom: an empty socket is a ring,
// a filled one is a dot in its Tidestone's color. Sized from the picture's own width (css/stones.css .itemArt .pips).
function addPips(box,it){
  if(NEW.noStones||!it?.sockets||it.stone||it.egg)return;
  const row=document.createElement('span');row.className='pips';
  for(let i=0;i<it.sockets;i++){
    const k=it.stones?.[i],g=document.createElement('i');
    if(k){g.className='on';g.style.setProperty('--g',STONES[parseKey(k)?.id]?.color||'#ffe08a');}
    row.append(g);
  }
  box.classList.add('hasPips');box.append(row);
}
