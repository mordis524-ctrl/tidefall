import {ITEM_ART} from './data/itemArt.js';
import {eggArt} from './eggArt.js';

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
  if(!url){box.textContent=it.icon;return box;}
  const img=document.createElement('img');
  img.alt='';img.draggable=false;
  img.onerror=()=>{box.textContent=it.icon;};
  img.src=url;
  box.append(img);
  return box;
}
