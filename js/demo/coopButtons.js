// DEMO: "Play with a friend" on the title screen and in the pause menu of Applebell Green. Both lead to the lobby (js/coop/lobby.js).
import {lastHero} from '../save.js';
import {coop} from '../coop/state.js';
export const lobbyURL=(id,from)=>'?demo&coop'+(id?'&hero='+encodeURIComponent(id):'')+(from?'&from='+from:'');
export function addFriendButtons(){
  const make=(id,after,go)=>{const at=document.getElementById(after);if(!at||document.getElementById(id))return null;const b=document.createElement('button');b.id=id;b.type='button';b.textContent='Play with a friend';b.addEventListener('click',go);at.after(b);return b;};
  make('tFriend','tLoad',()=>{location.replace(lobbyURL(lastHero()?.id));});
  if(coop.on){const q=document.getElementById('pEdit');if(q)q.hidden=true;return;}
  if(new URLSearchParams(location.search).get('zone')!=='applebellGreen')return;
  // the hero is saved by the page itself on its way out (js/game/menuHooks.js beforeunload)
  const b=make('pFriend','pResume',()=>{location.replace(lobbyURL(lastHero()?.id,'town'));});if(b){b.className='alt';b.style.gridColumn='1 / -1';}
}
