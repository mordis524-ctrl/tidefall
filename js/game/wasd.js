// WASD movement mode: ties js/controls/ (keys, rules) to the hero. In click mode every function here does nothing.
import { scheme, isWasd, onScheme, padKeys } from '../controls/scheme.js';
import { isMoveKey, moveDir, pressMove } from '../controls/moveKeys.js';
import { pickInReach } from '../controls/reach.js';
import { G, aim, basicAttack, cast, dropSteer, dungeon, enemies, folk, looks, moveTo, pickEnemy, player, refreshAim, st } from './index.js';

let chase=false;   // walk up to the target: only after a click right on an enemy, until a movement key is pressed

const typing=e=>!!e.target.closest?.('input,textarea,select,[contenteditable]');
// A key press while playing. True = used here (movement or an ability).
export function wasdKey(e){
  if(!isWasd()||e.ctrlKey||e.metaKey||e.altKey||typing(e))return false;
  if(isMoveKey(e.code))pressMove(e.code);
  else{const slot=scheme().abilities[e.code];if(!slot)return false;cast(slot);}
  e.preventDefault();return true;}

// Chests and villagers a click walks to (the boss chest and the Class Master answer for themselves in js/game/input.js).
function spotAt(p){const c=dungeon?.info().chest;
  return [...(c&&!c.open?[c]:[]),...(G.vale?.people||[])].find(s=>Math.hypot(s.x-p.x,s.z-p.z)<scheme().clickSpotM);}
// The mouse button goes down on the world: fight, walk to a chest or villager, or nothing on bare ground.
export function wasdPress(p){
  const foe=pickEnemy(p);if(G.select?.first(foe)){G.held=false;return;}/* PEACE: the first click only picks it */const spot=!foe&&spotAt(p);
  st.target=foe;G.moving=!!spot;chase=!!foe&&!moveDir();
  if(spot)moveTo.set(spot.x,0,spot.z);}

// Once per frame while the hero can walk: the held direction (or null), and who the basic attack goes for.
export function wasdStep(){
  if(G.open)return G.open.walk();   // OPENCAM
  if(G.pad&&padKeys())return G.pad.walk();   // CONTROLLER: the stick (js/game/pad.js)
  if(!isWasd())return null;
  const keys=moveDir(),pp=player.position;
  refreshAim();
  if(keys){G.moving=false;looks.cancelTalk?.();folk?.cancel();}   // the keys win over a walk to a chest, a villager or loot
  if(keys||!st.target)chase=false;
  if(!chase){const reach=basicAttack().rangeM,t=st.target,ok=t&&!t.dead&&Math.hypot(t.g.position.x-pp.x,t.g.position.z-pp.z)<=reach;
    if(!ok)st.target=null;
    if(G.held&&!G.moving&&(!ok||st.atkCd<=0))st.target=pickInReach(enemies,pp,aim,reach,scheme().cursorReachM)||st.target;}
  return keys;}

// Switching modes in Settings starts clean: no old walk, steering or target.
onScheme(()=>{dropSteer();G.moving=G.held=false;st.target=null;chase=false;});
// Leaving the window lets go of the mouse too (js/controls/moveKeys.js lets go of the keys).
addEventListener('blur',()=>{if(isWasd())G.held=false;});
