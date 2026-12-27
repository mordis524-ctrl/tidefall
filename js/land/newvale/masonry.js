// The one paint of every building in the new Bellwake Vale: castle, Keep, mill, gate, bridges, pier. The picture (masonry.webp, tools/atelier/newvale/skin.py) only knows light, dark and relief;
// each corner says which color (slot), which skin and how overgrown it is (tools/atelier/newvale/kit.py), and the colors are data: TINTS in js/data/land/newvale/buildings.js.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { TINTS } from '../../data/land/newvale/buildings.js';

const SLOTS = ['stone', 'stoneDim', 'shade', 'deep', 'teal', 'sea', 'rose', 'wood', 'woodDark', 'woodPale', 'gold', 'dark', 'moss', 'iron', 'rope', 'saffron', 'cream', 'glass', 'ivy', 'leaf', 'plaster', 'coral', 'slate', 'sand'], FOLDER = new URL('../../../assets/models/blender/newvale/', import.meta.url).href;      // the same order as in kit.py
let skin = null, there = false; export const masonryReady = () => there;
export function masonrySkin() { if (!skin) { const done = () => { there = true; }; skin = new THREE.TextureLoader().load(FOLDER + 'masonry.webp', done, undefined, done); skin.wrapS = skin.wrapT = THREE.RepeatWrapping; skin.colorSpace = THREE.NoColorSpace; skin.anisotropy = 8; skin.flipY = false; } return skin; }
// tints: other colors for one building, { roof slot: '#...' }
export function masonry(tints = {}, { wet = null, night = null } = {}) {          // night = { flash, t: uniforms, lit: [x, y, z] of the one window with light, window: its color }: the castle under its storm (gloom.js). wet = height in the building's own meters below which stone is dark and green from the sea
  const pal = SLOTS.map(s => new THREE.Color({ ...TINTS, ...tints }[s] || '#ff00ff')), m = new THREE.MeshLambertMaterial(); m.name = 'masonry'; m.customProgramCacheKey = () => 'tf-newvale-masonry' + (wet !== null) + !!night;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { skinMap: { value: masonrySkin() }, pal: { value: pal }, wetAt: { value: wet ?? 0 }, mossA: { value: new THREE.Color(tints.moss || TINTS.moss) }, mossB: { value: new THREE.Color(tints.leaf || TINTS.leaf) } }, night ? { flash: night.flash, nT: night.t, litAt: { value: new THREE.Vector3(...night.lit) }, litC: { value: new THREE.Color(night.window) } } : {});
    sh.vertexShader = 'attribute vec4 color; varying vec4 vK; varying vec2 vM; varying vec3 vL,vNo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=color; vM=uv; vL=position; vNo=normal;');
    sh.fragmentShader = `varying vec4 vK; varying vec2 vM; varying vec3 vL,vNo; uniform sampler2D skinMap; uniform vec3 pal[${SLOTS.length}],mossA,mossB; uniform float wetAt; vec3 tfRelief=vec3(.5);
      vec3 tfCellAt(vec2 q,vec2 cell,vec2 dx,vec2 dy){ return textureGrad(skinMap,(cell+.0008+.9984*fract(q))*.5,dx,dy).rgb; }\n` + sh.fragmentShader.replace('#include <map_fragment>', `
      { int slot=int(vK.g*255./8.); float kind=floor(vK.b*255./40.); vec3 c=pal[slot]; float reach=length(vViewPosition),size=kind==1.?3.:kind==2.?2.:4.; vec2 q=vec2(vM.x,1.-vM.y)/size,dx=dFdx(q)*.5,dy=dFdy(q)*.5; float l=max(length(dx),length(dy)); if(l>.02){ dx*=.02/l; dy*=.02/l; }
        if(kind<4.) tfRelief=tfCellAt(q,vec2(mod(kind,2.),floor(kind/2.)),dx,dy); float age=sin(vM.x*.9+2.*sin(vM.y*.5))*sin(vM.y*.7+1.7*sin(vM.x*.43+1.))*.5+.5,fine=tfRelief.b*2.;          // the picture is read BGR-wise: blue = light
        c*=kind<4.?mix(1.,fine,.92):1.; c*=.90+.20*age; if(kind==0.||kind==3.){ c=mix(c,c*vec3(.80,.78,.95),.55*smoothstep(.55,.95,age)); }
        float up=smoothstep(.35,.9,vNo.y),green=smoothstep(.45,.75,vK.a*(.65+.7*age)+.30*vK.a*up+(.25-tfRelief.b)*.6*step(.05,vK.a)); c=mix(c,mix(mossA,mossB,.35*up+.30*age)*(.55+.9*tfRelief.b),green*.92);
        ${wet !== null ? 'float w=smoothstep(wetAt+3.5,wetAt+.2,vL.y+1.2*(age-.5)); c=mix(c,mix(c*vec3(.42,.50,.58),mossA*.8,.35*age),w);' : ''}
        float ao=vK.r; c*=mix(vec3(.36,.30,.52),vec3(1.),smoothstep(.0,.92,ao)); diffuseColor.rgb=c; }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { float kind=floor(vK.b*255./40.); if(kind<4.){ vec3 dp1=dFdx(-vViewPosition),dp2=dFdy(-vViewPosition); vec2 d1=dFdx(vM),d2=dFdy(vM); vec3 a=cross(dp2,normal),b=cross(normal,dp1),T=a*d1.x+b*d2.x,B=a*d1.y+b*d2.y; float s=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12)); vec2 lean=(tfRelief.rg-.5)*2.; float near=1.-smoothstep(30.,110.,length(vViewPosition)); normal=normalize(normal+(T*lean.x+B*lean.y)*s*1.15*near*faceDirection); } }`); };
  if (night) { const build = m.onBeforeCompile; m.onBeforeCompile = sh => { build(sh); sh.fragmentShader = 'uniform float flash,nT; uniform vec3 litAt,litC;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      { bool pane=int(vK.g*255./8.)==17,lit=pane&&abs(vL.x-litAt.x)<1.6; if(lit) totalEmissiveRadiance+=litC*(1.9+.35*sin(nT*2.3)*sin(nT*5.1+1.)); else if(pane) diffuseColor.rgb=vec3(.012,.010,.02);
        float edge=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),3.); totalEmissiveRadiance+=vec3(.10,.09,.17)*edge*.55+diffuseColor.rgb*vec3(.75,.85,1.3)*flash*(.55+.9*max(0.,vNo.y)+1.2*edge); }`); }; }
  m.defines = { USE_UV: '' }; return m;
}
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
// loads a file and gives back its meshes by name, each a geometry in meters (the small numbers of the file are turned back into meters once)
export async function loadPiece(file) {
  const { scene } = await loader.loadAsync(FOLDER + file + '.glb'), out = {}; scene.updateMatrixWorld(true);
  scene.traverse(o => { if (!o.isMesh) return; const g = o.geometry, P = g.attributes.position, N = P.count, pos = new Float32Array(N * 3), v = new THREE.Vector3(); for (let i = 0; i < N; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); v.toArray(pos, i * 3); } g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.computeBoundingSphere(); g.computeBoundingBox(); out[(o.name || o.parent.name).replace(/\.\d+$/, '')] = g; });
  return out;
}
