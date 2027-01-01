// THE FIRE ISLAND, lighter shapes for what is far away: lists of corners over the same points, made by tools/atelier/fireisland/far.mjs. Where one doesn't fit the file any more, the full shape stays.
import * as THREE from 'three';
const URL_ = new URL('../../../assets/models/blender/fireisland/far.bin', import.meta.url).href; let job = null;
export const loadFar = () => job ??= fetch(URL_).then(r => r.ok ? r.arrayBuffer() : Promise.reject(Error(r.status))).then(b => { const n = new DataView(b).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), I = new Uint16Array(b, 4 + n); return (set, key, points) => { const q = head[set]?.[key]; return q && q[2] === points ? I.subarray(q[0], q[0] + q[1]) : null; }; }).catch(e => { console.warn('far shapes:', e.message); return () => null; });
// the same points with fewer corners
export const lighter = (g, index) => { const f = new THREE.BufferGeometry(); for (const k in g.attributes) f.setAttribute(k, g.attributes[k]); f.setIndex(new THREE.BufferAttribute(index, 1)); f.boundingSphere = g.boundingSphere; f.boundingBox = g.boundingBox; return f; };
