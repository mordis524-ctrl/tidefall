// Sparse, world-anchored cells survive a change in zone bounds. Keep save data plain JSON.
// The run director reshuffles the floor on each new seed. Don't project an old floor onto it.
import { style, townKeys, ink, world } from '../data/worldMap.js';
import { lit } from '../data/bellwakeDoors.js';
import { inPoly } from '../runs/runLayout.js';

export function survey(zone,arena,dungeon) {
  // arena: a fight zone without a run (boss test, wave mode, built levels). Only its outline is drawn.
  const mode=dungeon?'run':zone.openVale?'vale':zone.kind==='town'?'town':'arena', spec=style[mode];
  const rooms=dungeon?.rooms.map(r=>({...r,poly:r.poly||arena}))||[];
  const corridors=dungeon?zone.walkMore.slice(rooms.length-1):[];
  let bounds;
  if(rooms.length){
    const points=[...rooms.map(r=>r.poly),...corridors].flat();
    const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
    bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  }else{
    const w=zone.size||Math.max(...arena.map(([x])=>Math.abs(x)));
    const h=zone.kind==='town'?zone.depth||spec.depth*(zone.scale||1):w;
    bounds=[-w,-h,w,h];
  }
  return {mode,spec,bounds,zone,arena,rooms,corridors,dungeon};
}

export function journal(model,hero){
  const {zone,spec,dungeon}=model;
  const book=hero.worldMap??={};
  const page=book[zone.id]??={};
  let record=page;
  if(dungeon){
    const key=String(zone.runSeed??'classic');
    const runs=page.runs??=[];
    record=runs.find(r=>r.key===key);
    if(!record){
      record={key,rooms:[]};
      runs.unshift(record);
      runs.length=Math.min(runs.length,style.history);
    }
  }
  const marks=record.marks??={}, cells=record.cells??=[];
  const sampled=new Set(cells),points=cells.map(decode);
  function decode(key){return key.split(',').map(v=>Number(v)*spec.cell);}
  function add([x,z]){
    const key=Math.round(x/spec.cell)+','+Math.round(z/spec.cell);
    if(sampled.has(key))return;
    sampled.add(key);cells.push(key);points.push(decode(key));
  }
  function seen([x,z]){
    const d=spec.sight*.83, n=Math.ceil(d/spec.cell);
    if(points.length<100)return points.some(([a,b])=>(a-x)**2+(b-z)**2<d*d);
    const a=Math.round(x/spec.cell),b=Math.round(z/spec.cell);
    for(let i=a-n;i<=a+n;i++)for(let j=b-n;j<=b+n;j++){
      if((i*spec.cell-x)**2+(j*spec.cell-z)**2<d*d&&sampled.has(i+','+j))return true;
    }
    return false;
  }
  function trace(at){
    add(at);
    if(!dungeon)return;
    const id=model.rooms.findIndex(r=>inPoly(...at,r.poly));
    if(id>=0&&!record.rooms.includes(id))record.rooms.push(id);
  }
  return {marks,points,seen,trace,rooms:record.rooms};
}

export function localPins(model,log){
  const {zone,rooms,dungeon}=model;
  if(dungeon){
    const current=dungeon.info().cur;
    return rooms.filter(r=>log.rooms.includes(r.i)).map(r=>({
      at:r.door?zone.bossSpawn:r.c,name:(r.i+1)+' · '+(r.def.name||r.type),
      icon:style.rooms[r.type]||'sword',color:r.i===current?ink.gold:ink.wall,room:r.i
    }));
  }
  const pins=[];
  function add(pos,[name,icon,color],small=false){
    if(pos&&log.seen(pos))pins.push({at:pos,name,icon,color,small});
  }
  add(zone.classMaster,['Class Master','iceCrown',ink.gold]);
  for(const p of zone.pieces)if(townKeys[p.type]){
    add([p.x,p.z],townKeys[p.type],!['zonePortal','townWishTree','townForge'].includes(p.type));
  }
  return pins;
}

export function knownLands(hero){
  return world.lands.filter(d=>hero.worldMap?.[d.id]||lit(hero,d.id)||hero.scaling?.beaten?.[d.id]?.length);
}
