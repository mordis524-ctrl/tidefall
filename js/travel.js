// Travel routing, arrival handoff, destination menu and portal proximity.
// The game passes its save/pause hooks; this module never owns hero combat state.
import * as THREE from 'three';
import { buildPiece, newZoneContext } from './kit.js';
import { loadHero, saveHero } from './save.js';
import { sfx } from './audio.js';

export const TOWN_ID='applebellGreen';
export const DESTINATIONS=[
  {id:TOWN_ID,name:'Applebell Green',line:'A welcoming village and a safe place to rest.',icon:'✿'},
  {id:'drownedKeep',name:'The Drowned Keep',line:'Storm-worn ruins and the Drowned Captain.',icon:'⚓'},
  {id:'iceCaverns',name:'Ice Caverns',line:'Frozen passages lit by ancient crystals.',icon:'❄'}
];
export const destinationOf=id=>DESTINATIONS.find(d=>d.id===id);
export const zoneForHero=h=>destinationOf(h?.zone)?.id||TOWN_ID;
export function isUnlocked(id,h){
  return !!destinationOf(id)&&(id!=='iceCaverns'||(h?.bossKills||0)>0);
}
export function travelURL(id,heroId=null){
  const p=new URLSearchParams({zone:id});
  if(heroId)p.set('travel',heroId);else p.set('play','');
  return '?'+p.toString();
}
// Use the saved ID, not the last-selected hero, and consume the arrival flag.
export function arrivingHero(params,zoneId){
  if(!params.has('travel'))return null;
  const url=new URL(location.href);url.searchParams.delete('travel');
  history.replaceState(null,'',url);
  const h=loadHero(params.get('travel'));
  return h&&zoneForHero(h)===zoneId?h:null;
}
// Hero creation and Continue/Choose Hero use the same route as a portal.
export function routeHero(h,zoneId){
  const dest=zoneForHero(h);
  if(dest===zoneId)return 'here';
  h.zone=dest;
  if(!saveHero(h))return 'failed';
  location.assign(travelURL(dest,h.id));return 'leaving';
}

export function createTravel({zone,base,circles,walkable,collide,groundY,player,hero,quickHero,saveTo,pause,unpause,stop,toast}){
  const $=id=>document.getElementById(id);
  const panel=$('travelPanel'),cards=$('travelCards'),fade=$('travelFade');
  let open=false,leaving=false,armed=true,arena=null,arenaCtx=null,arenaPiece=null;
  const portals=()=>[...zone.pieces.filter(p=>p.type==='zonePortal'),...(arenaPiece?[arenaPiece]:[])];
  function close(){
    if(!open||leaving)return;open=false;panel.classList.remove('on');unpause();
  }
  $('travelCancel').onclick=close;
  addEventListener('keydown',e=>{
    if((open||leaving)&&e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close();}
  },true);

  // A fixed-destination portal offers its route; the hub's choose portal has all routes.
  function status(dest,portal,h){
    if(dest.id===zone.id)return 'You are here';
    if(!isUnlocked(dest.id,h))return 'Defeat the Drowned Captain to unlock';
    if(portal.destination!=='choose'&&dest.id!==portal.destination)return 'Choose at the town portal';
    return '';
  }
  function show(portal){
    if(open||leaving)return;const h=hero();if(!h)return;
    stop();pause();open=true;armed=false;
    cards.replaceChildren();
    for(const dest of DESTINATIONS){
      const reason=status(dest,portal,h),button=document.createElement('button');
      button.type='button';button.className='travelCard '+dest.id;
      button.disabled=!!reason;
      const icon=document.createElement('span');icon.className='travelIcon';icon.textContent=dest.icon;icon.setAttribute('aria-hidden','true');
      const text=document.createElement('span');text.className='travelText';
      const title=document.createElement('b');title.textContent=dest.name;
      const line=document.createElement('small');line.textContent=dest.line;
      const state=document.createElement('span');state.className='travelState';state.textContent=reason||'Unlocked · Travel';
      text.append(title,line,state);button.append(icon,text);
      button.onclick=()=>go(dest.id);cards.append(button);
    }
    panel.classList.add('on');(cards.querySelector('button:not(:disabled)')||$('travelCancel')).focus();
    sfx('pickup');
  }
  function go(id){
    if(leaving||!hero()||id===zone.id||!isUnlocked(id,hero()))return false;
    // Save before starting the animation; a failed write leaves the player here.
    if(!quickHero()&&!saveTo(id)){toast('Could not save your hero. Travel cancelled.');return false;}
    leaving=true;stop();pause();panel.classList.remove('on');open=false;
    $('travelArrivalName').textContent=destinationOf(id).name;
    fade.classList.add('on');sfx('pickup');
    const url=travelURL(id,quickHero()?null:hero().id);
    setTimeout(()=>location.assign(url),650);
    return true;
  }
  function poll(){
    if(open||leaving||!hero())return;
    const p=player.position;
    const near=portals().find(q=>Math.hypot(p.x-q.x,p.z-q.z)<1.4*(q.scale||1)&&Math.abs(p.y-groundY(p.x,p.z))<1);
    if(!near){armed=true;return;}
    if(!armed)return;
    if(near.destination!=='choose'&&!destinationOf(near.destination)){armed=false;toast('This portal has no known destination.');return;}
    if($('win').style.display==='grid')return;
    show(near);
  }
  function addArena(x,z){
    if(arena)return;
    // Offset from the boss's loot. Try several directions so columns/walls never
    // leave an inaccessible portal. The fixed fallback is the open central dais.
    const candidates=[[x+4,z],[x-4,z],[x,z+4],[x,z-4],[0,-7],[0,4]];
    const safe=([a,b])=>{
      if(zone.size&&(Math.abs(a)>zone.size-2.8||Math.abs(b)>zone.size-2.8))return false;
      if(Math.hypot(a-player.position.x,b-player.position.z)<2.5)return false;
      return [[0,0],[-1.7,0],[1.7,0],[0,1.7],[0,-1.7]].every(([dx,dz])=>{
        const q={x:a+dx,z:b+dz};if(!walkable(q.x,q.z))return false;
        const before={...q};collide(q,.55);return Math.hypot(q.x-before.x,q.z-before.z)<.04;
      });
    };
    const pos=candidates.find(safe);
    // The start portal always remains available if scenery is too dense.
    if(!pos){toast('The arrival portal is open to Applebell Green.');return;}
    arenaPiece={type:'zonePortal',x:pos[0],z:pos[1],destination:TOWN_ID,label:'Applebell Green'};
    arena=new THREE.Group();base.scene.add(arena);
    arenaCtx=newZoneContext(zone,{...base,scene:arena});
    buildPiece(arenaCtx,arenaPiece);circles.push(...arenaCtx.circles);
    toast('A return portal has opened near the Captain.');
  }
  function reset(){
    armed=true;open=false;panel.classList.remove('on');
    if(!arena)return;
    for(const c of arenaCtx.circles){const i=circles.indexOf(c);if(i>=0)circles.splice(i,1);}
    base.scene.remove(arena);
    // Portal geometry is local, and outline meshes share their parent's geometry.
    const geometries=new Set();arena.traverse(o=>{if(o.geometry&&!o.isSprite)geometries.add(o.geometry);if(o.isSprite&&o.material.map&&o.material.map.isCanvasTexture&&o.material.map.image.width===512)o.material.map.dispose();});
    geometries.forEach(g=>g.dispose());
    arena=arenaCtx=arenaPiece=null;
  }
  function tick(t){if(arenaCtx)for(const f of Object.values(arenaCtx.handles))if(typeof f==='function')f(t);}
  return {poll,go,addArena,reset,tick};
}
