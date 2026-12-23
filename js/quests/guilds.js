// GUILD RULES: pure. hero.guilds { guildId: { rank, done } }: rank = place in the guild's `ranks` (js/data/guilds.js), done = its quests finished.
// Every guild can be joined, except the ones a guild you are already in can't stand (`exclusive`). Who is in stays in.
import {GUILDS} from '../data/guilds.js';
export const member=(h,id)=>!!h.guilds?.[id];
export const enemies=id=>Object.keys(GUILDS).filter(g=>g!==id&&(GUILDS[g].exclusive?.includes(id)||GUILDS[id]?.exclusive?.includes(g)));
export function canJoin(h,id){
  if(!GUILDS[id])return {ok:false,why:'No such guild'};
  if(member(h,id))return {ok:false,why:'You are already one of them'};
  const no=enemies(id).find(g=>member(h,g));
  return no?{ok:false,why:GUILDS[no].name+' would never forgive you'}:{ok:true,why:null};
}
export function join(h,id){
  if(!canJoin(h,id).ok)return [];
  (h.guilds??={})[id]={rank:0,done:0};
  return [{type:'join',guild:id}];
}
export const rankFor=(id,done)=>Math.max(0,(GUILDS[id]?.ranks||[]).findLastIndex(r=>done>=r.need));
export function guildQuestDone(h,id){
  const g=h.guilds?.[id];if(!g)return [];
  g.done++;const rank=Math.max(g.rank,rankFor(id,g.done));
  if(rank===g.rank)return [];
  g.rank=rank;return [{type:'rank',guild:id,rank,name:GUILDS[id].ranks[rank].name}];
}
// For the guild page: the rank he has, the next one and how far it is.
export function progress(h,id){
  const g=h.guilds?.[id],ranks=GUILDS[id].ranks;if(!g)return null;
  const next=ranks[g.rank+1]||null,from=ranks[g.rank].need;
  return {rank:ranks[g.rank],next,left:next?next.need-g.done:0,share:next?Math.max(0,Math.min(1,(g.done-from)/(next.need-from))):1};
}
