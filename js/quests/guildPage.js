// THE PAGE OF GUILDS AND FACTIONS (a page of the journal): six crests with his rank, and the feuds. Rules: js/quests/guilds.js.
import {FEUDS} from '../data/factions.js';
import {GUILDS,GUILD_ORDER} from '../data/guilds.js';
import {canJoin,enemies,member,progress} from './guilds.js';
import {crest} from './crests.js';
import {feudBar} from './feud.js';
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
export function guildPage(body,hero){
  const wall=el('div','qGuilds');body.append(wall);
  for(const id of GUILD_ORDER){
    const g=GUILDS[id],p=progress(hero,id),can=canJoin(hero,id),card=el('section',p?'in':can.ok?'':'shut'),seal=el('span','qSeal'),t=el('div');
    card.style.setProperty('--mid',g.colors[1]);card.style.setProperty('--hi',g.colors[0]);card.style.setProperty('--deep',g.colors[2]);seal.innerHTML=crest(g.crest,g.colors,{dim:!p});
    t.append(el('h3','',g.name),el('em','',p?p.rank.name:can.ok?'Not one of them yet':can.why));
    if(p){const row=el('div','qRanks');g.ranks.forEach((r,i)=>{const s=el('i',i<=hero.guilds[id].rank?'on':'');s.title=r.name;row.append(s);});t.append(row,el('span','',p.next?p.left+(p.left===1?' more story':' more stories')+' to '+p.next.name:'The highest there is'));}
    else{t.append(el('span','',g.line));const no=enemies(id).filter(x=>!member(hero,x));if(can.ok&&no.length)t.append(el('small','','Joining closes the door to '+no.map(x=>GUILDS[x].name).join(', ')));}
    card.append(seal,t);wall.append(card);
  }
  const f=el('div','qFeuds');f.append(el('h2','',FEUDS.length>1?'The feuds':'The feud'));for(const pair of FEUDS)f.append(feudBar(pair,hero.rep));body.append(f);
}
