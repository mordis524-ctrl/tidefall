// LIGHTER BODIES: from the game's camera a person is as tall as a thumb, so he is drawn with about a third of his triangles. Corners,
// skin, picture and bones are the ones of the full body, only the list of triangles is shorter, so nothing pops and nothing is stored
// twice. Up close (the talk camera) he gets all of them back. The lists are made by tools/speed/lighter-bodies.mjs.
//   const light=lightBody(body,key)      body = what spawnModel(key) gave as .body, dressed or not
//                                         any = true: bodies without bones too (js/foeBodies.js)
//   light(true|false)                    true = the lighter one, as soon as its list has arrived
import * as THREE from 'three';
const lists=new Map(),made=new WeakMap();
const fetchList=key=>{if(!lists.has(key))lists.set(key,fetch(`assets/models/light/${key}.bin`).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();}).then(b=>{
  const n=new Uint32Array(b,0,1)[0],h=new Uint32Array(b,0,2+n*2),T=h[1]===4?Uint32Array:Uint16Array;let at=h.byteLength;
  return Array.from({length:n},(_,i)=>{const c=h[3+i*2],o={corners:h[2+i*2],index:new T(b,at,c)};at+=c*h[1];return o;});}).catch(()=>null));return lists.get(key);};
function lighter(full,part){   // one per model: every copy shares it
  if(!made.has(full)){const g=new THREE.BufferGeometry();for(const k in full.attributes)g.setAttribute(k,full.attributes[k]);g.morphAttributes=full.morphAttributes;g.boundingBox=full.boundingBox;g.boundingSphere=full.boundingSphere;
    g.setIndex(new THREE.BufferAttribute(part.index,1));made.set(full,g);}
  return made.get(full);
}
export function lightBody(body,key,any){
  const pairs=[];let on=null;const set=()=>{for(const [m,full,less] of pairs)m.geometry=on?less:full;};
  fetchList(key).then(parts=>{if(!parts)return;let i=0;const met=new Map();
    // a body's own skins come in the same order as when the lists were made; their outlines share the geometry
    body.traverse(m=>{if(!(m.isSkinnedMesh||any&&m.isMesh))return;const full=m.geometry;if(!met.has(full)){const p=parts[i++];met.set(full,p&&p.corners===full.attributes.position.count&&p.index.length<(full.index?.count||p.corners)*.8?lighter(full,p):null);}if(met.get(full))pairs.push([m,full,met.get(full)]);});set();});
  return v=>{if(v===on)return;on=v;set();};
}
