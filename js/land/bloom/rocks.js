// The rocks that lie in the meadows: four shapes made in Blender (tools/atelier/bloomland/rocks.py) in the same layers of color as the cliffs, grass on their heads.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { grain } from './ground.js';
import { ROCK, rockColors } from './rock.js';
import { FLORA as F } from '../../data/land/bloomColors.js';
import { FORDS, SCREE } from '../../data/land/bloomland.js';
const FILE = new URL('../../../assets/models/blender/bloomland/rocks.glb', import.meta.url).href, SQUARE = 60;
export function rockPaint(land, layers = .16) {
  const C = rockColors(land), m = new THREE.MeshLambertMaterial(); m.customProgramCacheKey = () => 'tf-bloom-rock';
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, C, { grain: { value: grain() }, layers: { value: layers }, g0: { value: new THREE.Color(F.hat[0]) }, g1: { value: new THREE.Color(F.hat[2]) } });
    sh.vertexShader = 'attribute vec4 color; varying vec4 vK; varying vec3 vP,vU;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vK=color; vP=position; vU=normal;
      #ifdef USE_INSTANCING
        vP=(instanceMatrix*vec4(position,1.)).xyz; vU=mat3(instanceMatrix)*normal;
      #endif`);
    sh.fragmentShader = `varying vec4 vK; varying vec3 vP,vU; uniform float layers; uniform vec3 g0,g1; uniform sampler2D grain; uniform vec3 ${Object.keys(C).join(',')};\n${ROCK}` + sh.fragmentShader.replace('#include <map_fragment>', `
      { vec3 U=normalize(vU); vec3 c=tfRock(vP,U,layers); float b=texture2D(grain,vP.xz*.31).g,bl=texture2D(grain,vP.xz*.6).r,g=smoothstep(.38,.60,vK.g+.55*(b-.5)+.35*(bl-.5)); c=mix(c,mix(g0,g1,clamp(.45+.9*(b-.5)+.5*(bl-.5)+.25*(U.y-.6),0.,1.)),g); diffuseColor.rgb=c*mix(.46,1.04,vK.r); }`); };
  return m;
}
export function createRocks({ land, H, root }) {
  let ready = false; const m = rockPaint(land), list = land.plants.filter(p => p.kind === 'rock');
  new GLTFLoader().load(FILE, ({ scene }) => {
    const G = {}; scene.traverse(o => { if (o.isMesh) G[o.name.replace(/\W.*/, '')] = o.geometry; }); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), sets = new Map();
    list.forEach((p, i) => { const k = ['rockA', 'rockB', 'rockC', 'rockD'][(p.v * 7 + i) % 4] + ':' + Math.floor(p.x / SQUARE) + ',' + Math.floor(p.z / SQUARE); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(p); });
    for (const [k, L] of sets) { const o = new THREE.InstancedMesh(G[k.slice(0, 5)], m, L.length); L.forEach((p, i) => o.setMatrixAt(i, M.compose(new THREE.Vector3(p.x, H.groundAt(p.x, p.z) - .10 * p.s, p.z), q.setFromAxisAngle(up, p.a), new THREE.Vector3(p.s, p.s, p.s)))); o.computeBoundingSphere(); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.matrixAutoUpdate = false; o.name = 'rocks'; root.add(o); }
    // rock that breaks out of the cliffs
    { const S2 = new Map(), tip = new THREE.Quaternion(), ax = new THREE.Vector3(); SCREE.forEach(([x, z, y, s, a], i) => { const k = ['screeB', 'screeA', 'screeC', 'screeB'][i % 4] + ':' + Math.floor(x / SQUARE) + ',' + Math.floor(z / SQUARE); if (!S2.has(k)) S2.set(k, []); S2.get(k).push([x, y, z, a, s, i]); });
      for (const [k, L] of S2) { const o = new THREE.InstancedMesh(G[k.split(':')[0]], m, L.length); L.forEach(([x, y, z, a, s, i], n) => { ax.set(Math.cos(a), 0, -Math.sin(a)); o.setMatrixAt(n, M.compose(new THREE.Vector3(x, y - .38 * s, z), tip.setFromAxisAngle(ax, -.22).multiply(q.setFromAxisAngle(up, i * 2.4)), new THREE.Vector3(s * 1.15, s * (.95 + .5 * ((i * 7) % 5) / 5), s * 1.15))); }); o.computeBoundingSphere(); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.matrixAutoUpdate = false; o.name = 'scree'; root.add(o); } }
    // stepping stones where a path meets the brook
    { const L = []; for (const [x, z, turn] of FORDS) for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { const a = (i - 2.5) * 1.02 + e * .22, b = e * (.70 + .14 * Math.sin(i * 2.3 + e)), u = x + Math.cos(turn) * b + Math.sin(turn) * a, w = z - Math.sin(turn) * b + Math.cos(turn) * a; L.push([u, H.groundAt(x, z) + .02, w, i * 2.4 + e, .56 + .12 * Math.sin(i * 3 + e * 2)]); }
      const bare = G.rockD.clone(), K = bare.attributes.color.clone(); for (let i = 0; i < K.count; i++) K.setY(i, 0); bare.setAttribute('color', K); const o = new THREE.InstancedMesh(bare, m, L.length); L.forEach(([x, y, z, a, s], i) => o.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, a), new THREE.Vector3(s, .62, s)))); o.computeBoundingSphere(); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.name = 'fords'; root.add(o); }
    ready = true;
  }, undefined, e => { console.warn('rocks:', e.message); ready = true; });
  return { ready: () => ready };
}
