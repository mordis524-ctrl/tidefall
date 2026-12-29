// THE NEW DROWNED KEEP, its stones and its light (switch `newKeep`, docs/NEWKEEP.md). The models are built by tools/atelier/newkeep/ from the shape of the dungeon itself, one mesh for each hall or
// passage, with the light of day, fires and water already worked out in every corner (`_light`). Paint: the same as the Keep's outside (js/land/newvale/masonry.js). Colors: KEEP.tints there.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { masonry } from '../../land/newvale/masonry.js';
import { KEEP } from '../../data/land/newvale/buildings.js';
import { NOISE } from './life.js';
import { DEEP_STONE as D } from '../../data/deepLooks.js';
import { NEW } from '../../data/newLooks.js';

const FOLDER = new URL('../../../assets/models/blender/newkeep/', import.meta.url).href;
export async function loadKeep() {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder), [things, ...files] = await Promise.all([fetch(FOLDER + D.things + '.json').then(r => r.json()), ...D.files.map(f => loader.loadAsync(FOLDER + f + '.glb'))]), parts = new Map();
  for (const { scene } of files) { scene.updateMatrixWorld(true); scene.traverse(o => { if (!o.isMesh) return; const g = o.geometry, P = g.attributes.position, pos = new Float32Array(P.count * 3), v = new THREE.Vector3(); for (let i = 0; i < P.count; i++) v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).toArray(pos, i * 3); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', g.attributes._wall); g.deleteAttribute('_wall'); g.setAttribute('shine', g.attributes._light); g.deleteAttribute('_light'); g.computeBoundingSphere(); g.computeBoundingBox(); parts.set((o.name || o.parent.name).replace('_', ':'), g); }); }
  return { things, parts };
}
export const U = { t: { value: 0 }, flick: { value: 1 } };
// The Keep's paint with the light in it. The game's own lamps (hero, spells, the sun's shadow) come on top, weaker where it is dark
export function stonePaint(sway = false) {
  const mossA = new THREE.Color(D.moss[0]), mossB = new THREE.Color(D.moss[1]), m = masonry({ ...KEEP.tints, ...D.tints }), base = m.onBeforeCompile; m.name = 'keepStone'; m.customProgramCacheKey = () => 'tf-newkeep-stone' + sway + NEW.keepDress;
  m.onBeforeCompile = sh => { base(sh); sh.uniforms.t = U.t; sh.uniforms.mossA.value = mossA; sh.uniforms.mossB.value = mossB;
    sh.vertexShader = 'uniform float t; attribute vec4 shine; varying vec3 vShine; varying float vShine4;\n' + sh.vertexShader.replace('vM=uv;', 'vM=uv*512.-128.; vShine=shine.rgb; vShine4=' + (sway ? '0.; { float hang=clamp((27.3-position.y)*.55,0.,1.2),w=sin(t*1.5+position.x*.6+position.z*.4)*.5+sin(t*2.7+position.x*1.1)*.25; transformed.xz+=vec2(.9,.44)*hang*hang*(.10+.16*w); }' : 'shine.a;'));
    sh.fragmentShader = 'varying vec3 vShine; varying float vShine4; uniform float t;\n' + NOISE + sh.fragmentShader.replace('#include <opaque_fragment>', `
      { vec3 L=vShine*vShine*4.,flat_=normalize(vNormal)*faceDirection,lean=normal-flat_; vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz; float rel=clamp(1.+1.15*dot(lean,up)+.35*dot(lean,normalize(vViewPosition)),.35,1.75); L=L*1.12/(1.+.30*L); float lum=dot(L,vec3(.33)),wet=vShine4; if(wet>.01){ vec2 q=abs(vNo.y)>.6?vL.xz:vec2(vL.x+vL.z,vL.y); L+=vec3(.16,.62,.60)*net(q*.62+.2*vec2(sin(q.y+t*.5),cos(q.x-t*.4)),t)*wet*.55; }
        vec3 dyn=reflectedLight.directDiffuse*(.22+.5*min(lum,1.2)); ${NEW.keepDress && !sway ? `
        float skin_=floor(vK.b*255./40.); if(vNo.y>.92&&skin_<.5&&wet<.35){          // KEEPDRESS, the floors: silt the tide has left and damp that never dries. The puddles are water of their own (life.js)
          vec2 p=vL.xz; float a=n2(p*.17+vL.y),b=n2(p*.6+3.),c2=n2(p*3.1),low=.66*a+.27*b+.07*c2; vec3 d=diffuseColor.rgb;
          d*=mix(vec3(1.),vec3(.66,.66,.80),.8*smoothstep(.50,.66,low)); d=mix(d,vec3(.50,.40,.34)*(.74+.45*c2),.36*smoothstep(.42,.26,low)); outgoingLight=d*L*rel+dyn; }
        else outgoingLight=diffuseColor.rgb*L*rel+dyn;` : 'outgoingLight=diffuseColor.rgb*L*rel+dyn;'} }
      #include <opaque_fragment>`); };
  return m;
}
const MOVES = new Set(['chapel:slab', 'seaGate:crack', 'table:chair', 'seaGate:left', 'seaGate:right']);
export function stones({ parts }) {
  const mat = stonePaint(), wind = stonePaint(true), out = {}; for (const [id, g] of parts) {
    const m = out[id] = new THREE.Mesh(g, id === 'drying:coats' ? wind : mat); m.name = 'deep:' + id; m.userData.deep = id.startsWith('shaft') ? id : id.split(':')[0]; m.userData.painted = m.userData.ol = true;          // ol: nobody paints over it
    m.receiveShadow = true; m.matrixAutoUpdate = MOVES.has(id); } return out;
}
