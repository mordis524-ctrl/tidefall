import { icon } from '../ui/icons.js';
import { hide } from '../ui/say.js';   // SPEED
import {startIsland, style, ink, world } from '../data/worldMap.js';
import { NEW } from '../data/newLooks.js';   // EVERSHORE
import { survey, journal, localPins, knownLands } from './explore.js';
import { painter, sizeOf } from './render.js';
import { zoomOf } from '../ui/size.js';
import { coop } from '../coop/state.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export function createAtlas({zone,arena,dungeon,hero,player,ready,pause}){
  if(zone.id===startIsland.id&&!world.lands.includes(startIsland))world.lands.push(startIsland);   // ISLAND
  const map=survey(zone,arena,dungeon);
  const mini=document.createElement('aside'),book=document.createElement('dialog');
  mini.id='tfMini';mini.hidden=true;mini.style.setProperty('--chart-size',style.mini+'px');
  mini.innerHTML=`<div class="chartGlass"><canvas aria-label="Minimap"></canvas>
    <button type="button" title="Open map (Tab or M)">Map <kbd>M</kbd></button></div>
    <div class="chartNote"><b></b><span></span></div>`;
  book.id='tfAtlas';book.setAttribute('aria-label','Map');
  book.innerHTML=`<div class="chartGlass">
    <header><h2>Map</h2><nav><button>This zone</button><button>World</button></nav>
      <button class="chartClose" aria-label="Close map">${icon('close')} Esc</button></header>
    <section><div class="chartArea"><canvas aria-label="Exploration chart"></canvas>
      <div class="chartScale"><button aria-label="Zoom out">−</button><button>Fit</button><button aria-label="Zoom in">+</button></div></div>
      <aside><small></small><h3></h3><button class="chartHere">${icon('arrow')} You are here</button>
        <div class="chartList"></div><p></p></aside></section>
    <footer><span></span><span><kbd>Tab</kbd> or <kbd>M</kbd> Close map</span></footer>
  </div>`;
  document.body.append(mini,book);
  const get=s=>book.querySelector(s),canvas=get('canvas'),small=mini.querySelector('canvas');
  const tiny=painter(small,map,true),full=painter(canvas,map);
  const tabs=book.querySelectorAll('nav button'),scale=get('.chartScale');
  const [less,fit,more]=scale.children;
  const [title,line]=mini.querySelector('.chartNote').children;
  let owner,log,pins,at,yaw,last=-Infinity,focus,zoom,overall,hot,drag,view;
  function read(){
    if(hero()!==owner){owner=hero();log=journal(map,owner);}
    at=map.vale?.location()||[player.position.x,player.position.z];
    yaw=player.rotation.y;
    log.trace(at);
    pins=map.vale?.survey(owner,log)||localPins(map,log);
    {const next=globalThis.tfDemo?.().pin();if(next)pins=[...pins,next];}   // DEMO: a star on the next step
    if(map.marks)pins=map.marks.pins(owner,pins,owner?.lvl||1);   // MARKS: bosses he has seen (js/marks/markPins.js)
    if(coop.pins)pins=[...pins,...coop.pins()];   // CO-OP: the friend, and what the two of you point at
  }
  function note(){
    if(map.vale)return map.vale.status();
    if(dungeon){
      // Same count as the top bar: the boss arena is not a numbered room.
      const i=dungeon.info().cur,r=map.rooms[i];
      return [r.def.name||zone.name,r.type==='boss'?'Boss':'Room '+(i+1)+' of '+(map.rooms.length-1)];
    }
    return [zone.name,''];
  }
  function fitScale(el,margin){
    const [l,t,r,b]=map.bounds;
    const {w,h}=el===small?sizeOf(el):{w:el.clientWidth,h:el.clientHeight};
    return Math.min((w-margin*2)/(r-l),(h-margin*2)/(b-t));
  }
  map.update=t=>{
    if(!ready()){hide(mini,true);return;}
    if(!mini.hidden&&t-last<style.refresh)return;
    last=t;if(document.documentElement.classList.contains('fs')){hide(mini,true);read();return;}   // SCREENS: no small map, but what he has explored is still written down
    hide(mini,false);read();
    const [name,text]=note();
    if(title.textContent!==name)title.textContent=name;
    if(line.textContent!==text)line.textContent=text;
    const bells=map.vale?.atBell();
    const mag=bells?1:Math.max(1,sizeOf(small).w/map.spec.span/fitScale(small,18));
    tiny.draw({blink:map.blink,at,yaw,pins: bells?pins.filter(p=>p.bell!=null):pins,log,zoom:mag,focus:mag>1?at:null});
  };
  function current(){
    return overall?world.lands.find(p=>p.id===zone.id)?.at:at;
  }
  function redraw(){
    const pos=current()||at;
    view=full.draw({overall,at:pos,yaw,pins:overall?knownLands(owner):pins,log,focus,zoom,hot});
    map.marks?.halo(get('.chartArea'),view?.hits||[]);   // MARKS
    less.disabled=zoom<=1;more.disabled=zoom>=style.maxZoom;
  }
  function center(point){
    if(!overall){
      zoom=clamp(canvas.clientHeight/map.spec.focus/fitScale(canvas,style.margin),1,style.maxZoom);
      focus=zoom===1?null:point;
    }
    redraw();
  }
  function hover(p){
    if(hot===p)return;
    hot=p;
    for(const el of get('.chartList').children)el.classList.toggle('marked',el.pin===p);
    redraw();
  }
  function close(){
    if(!book.open)return;
    drag=hot=null;book.close();pause(false);last=-Infinity;
  }
  function travel(p){
    if(p?.bell==null||p.here)return;
    close();map.vale.visit(p.bell);
  }
  function select(p){
    if(overall){if(p.id===zone.id)show(false);return;}
    if(p.bell!=null&&!p.here&&map.vale.atBell()){travel(p);return;}
    center(p.at);
  }
  function show(wide){
    overall=wide;hot=drag=focus=null;zoom=1;
    tabs.forEach((el,i)=>el.setAttribute('aria-pressed',String(!!i===wide)));if(NEW.evershore&&tabs[1])tabs[1].hidden=true;   // EVERSHORE: only this one island
    scale.hidden=wide;
    const list=get('.chartList'),items=wide?knownLands(owner):pins.filter(p=>!p.minor);
    list.replaceChildren();
    get('small').textContent=wide?'World map':dungeon?'Dungeon run':'Local map';
    get('h3').textContent=wide?(NEW.evershore?'Evershore':'Tidefall'):zone.name;
    get('footer span').textContent=wide?'Visit new lands to lift the mist.':'Drag to pan · Scroll to zoom';
    get('p').textContent=wide?items.length+' of '+world.lands.length+' lands charted':
      map.vale?.hint?map.vale.hint:map.vale?.atBell()?'Choose a lit bell to travel.':map.vale?'Light bells on foot to travel.':
      dungeon?note()[1]:'Explore to reveal more places.';
    for(const p of items){
      const row=document.createElement('button');
      row.pin=p;row.style.setProperty('--pin',p.color||ink.gold);
      row.innerHTML=(p.seal?'':icon(p.icon))+'<span></span>';if(p.seal)row.prepend(map.marks.chip(p));   // MARKS
      const name=row.lastChild;
      name.textContent=p.name;
      const detail=p.detail||(p.bell!=null?(p.here?'Current bell':'Lit bell'):wide&&p.id===zone.id?'Current zone':'');
      if(detail){
        const sub=document.createElement('em');sub.textContent=detail;name.append(sub);
      }
      row.onmouseenter=()=>hover(wide?null:p);row.onmouseleave=()=>hover(null);
      row.onclick=()=>select(p);
      if(wide&&p.id!==zone.id)row.disabled=true;
      list.append(row);
    }
    if(!items.length)list.textContent='No landmarks in sight yet.';
    list.scrollTop=0;
    center(at);
  }
  function open(){
    if(!ready()||book.open)return;
    read();pause(true);book.showModal();show(false);
  }
  tabs[0].onclick=()=>show(false);tabs[1].onclick=()=>show(true);
  get('.chartClose').onclick=close;get('.chartHere').onclick=()=>show(false);
  book.oncancel=e=>{e.preventDefault();close();};
  mini.querySelector('button').onclick=open;
  small.onclick=e=>{
    const p=tiny.pick(e);
    if(p?.bell!=null)travel(p);else open();
  };
  small.onpointermove=e=>{
    const p=tiny.pick(e);small.title=p?p.name+(p.bell!=null?' · Travel':''):'Open map';
  };
  addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    const toggle=e.key==='Tab'||e.key.toLowerCase()==='m';
    if(!book.open&&(!toggle||!ready()||e.target.closest?.('input,textarea,[contenteditable]')))return;
    e.stopImmediatePropagation();
    if(toggle||e.key==='Escape'){
      e.preventDefault();
      if(!e.repeat){if(book.open)close();else open();}
    }
  },true);
  function magnify(factor,e){
    if(overall)return;
    const next=clamp(zoom*factor,1,style.maxZoom);
    const rect=canvas.getBoundingClientRect(),delta=(1-zoom/next)/view.k;
    const offset=e?[e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2].map(v=>v/zoomOf(canvas)):[0,0];
    focus=next===1?null:view.center.map((v,i)=>v+offset[i]*delta);
    zoom=next;limit();redraw();
  }
  function limit(){
    if(!focus)return;
    focus=focus.map((v,i)=>clamp(v,map.bounds[i],map.bounds[i+2]));
  }
  less.onclick=()=>magnify(1/1.4);more.onclick=()=>magnify(1.4);
  fit.onclick=()=>{zoom=1;focus=null;redraw();};
  canvas.onwheel=e=>{e.preventDefault();magnify(e.deltaY>0?1/1.2:1.2,e);};
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,center:view.center};
  };
  canvas.onpointermove=e=>{
    if(!drag){
      const p=full.pick(e);
      canvas.style.cursor=p&&(!overall||p.id===zone.id)?'pointer':overall?'default':zoom>1?'grab':'zoom-in';
      hover(overall?null:p);return;
    }
    const z=zoomOf(canvas),dx=(drag.x-e.clientX)/z,dy=(drag.y-e.clientY)/z;
    if(Math.hypot(dx,dy)<4||overall)return;
    drag.moved=true;
    focus=[drag.center[0]+dx/view.k,drag.center[1]+dy/view.k];
    limit();hot=null;redraw();
  };
  canvas.onpointerup=e=>{
    if(drag&&!drag.moved){
      const p=full.pick(e);
      if(p)select(p);else if(!overall&&zoom===1)magnify(1.5,e);
    }
    drag=null;
  };
  canvas.onpointercancel=()=>{drag=null;};
  canvas.onpointerleave=()=>hover(null);
  addEventListener('resize',()=>{if(book.open)redraw();});
  map.isOpen=()=>book.open;
  return map;
}
