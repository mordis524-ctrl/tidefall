// The land's own paints (materials): painted ground with rock on its steep faces, masonry, gray stand-in houses, the bay.
// Also the two ways something solid gets out of the way: `see` (a hole around the hero, when a wall stands between him and
// the camera) and `soft` (a whole bridge turns to gauze while he is under it).
import * as THREE from 'three';
import { roll } from './paint.js';

const canvas = (w, h, draw, repeat = true) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
export const seen = { value: new THREE.Vector3() };          // where the hero is in the picture; land.js keeps it up to date

// Works on any three.js material, and on top of whatever it already does. The city kit should call it on its houses.
export function seeThrough(material, { soft = null, wide = 2.5, from = 1.1 } = {}) {
  const prior = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.customProgramCacheKey = () => key + '-see' + (soft ? 'soft' : '') + wide + from;
  material.onBeforeCompile = (sh, r) => {
    prior.call(material, sh, r); sh.uniforms.tfSeen = seen; if (soft) sh.uniforms.tfSoft = soft;
    sh.vertexShader = 'uniform vec3 tfSeen; varying vec4 tfSee;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec3 him=(viewMatrix*vec4(tfSeen+vec3(0.,.95,0.),1.)).xyz; vec4 here=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        here=instanceMatrix*here;
      #endif
      tfSee=vec4(mvPosition.xy*him.z/min(-.01,mvPosition.z)-him.xy,(modelMatrix*here).y-tfSeen.y,mvPosition.z-him.z); }`);
    sh.fragmentShader = 'varying vec4 tfSee; ' + (soft ? 'uniform float tfSoft;' : '') + '\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      { float grain=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
        ${soft ? 'if(grain<tfSoft*.86) discard;' : ''}
        if(tfSee.z>${from.toFixed(2)} && tfSee.w>.5 && grain>smoothstep(${(wide * .62).toFixed(2)},${(wide * 1.25).toFixed(2)},length(tfSee.xy*vec2(.9,1.)))) discard; }`);
  };
  return material;
}

let rockTex = null, stoneTex = null;
const rock = () => rockTex ??= canvas(256, 256, (g, w) => {
  g.fillStyle = '#b3a2a0'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 260; i++) for (const [dx, dy] of [[0, 0], [w, 0], [0, w], [w, w]]) {
    const x = roll(i, 1) * w - (dx && 0) + (dx ? -w * (roll(i, 1) > .5 ? 1 : -1) : 0), y = roll(i, 2) * w + (dy ? -w * (roll(i, 2) > .5 ? 1 : -1) : 0), s = 8 + 34 * roll(i, 3) ** 2;
    g.globalAlpha = .35; g.fillStyle = ['#e0cdbd', '#8d7c86', '#c9b2a6', '#75667a', '#d3bfb4'][i % 5];
    g.beginPath(); g.moveTo(x - s, y); g.lineTo(x - s * .2, y - s * .4); g.lineTo(x + s, y - s * .12); g.lineTo(x + s * .4, y + s * .34); g.closePath(); g.fill();
  }
});
export const masonry = () => stoneTex ??= meters(canvas(512, 512, (g, w) => {
  g.fillStyle = '#5e4450'; g.fillRect(0, 0, w, w); const rows = 12, h = w / rows;
  for (let r = 0; r < rows; r++) { let x = -roll(r, 7) * 40, k = 0; const first = x; while (x < w + first) {
    let u = 38 + 46 * roll(r, k, 1); if (w + first - x - u < 34) u = w + first - x;
    for (const q of [0, w]) { const a = x + q, b = r * h; g.fillStyle = ['#e2bd98', '#c99c7c', '#f0d2ae', '#b98a74', '#d8ae8a', '#d09a88'][(roll(r, k, 2) * 6) | 0]; g.beginPath(); g.roundRect(a + 2, b + 2, u - 4, h - 4, 6); g.fill();
      g.fillStyle = 'rgba(255,244,214,.34)'; g.beginPath(); g.roundRect(a + 5, b + 4, u - 12, h * .24, 4); g.fill(); g.fillStyle = 'rgba(92,48,74,.2)'; g.beginPath(); g.roundRect(a + 4, b + h * .72, u - 8, h * .2, 4); g.fill(); }
    x += u; k++;
  } }
}), 4.2);
function meters(t, m) { t.repeat.setScalar(1 / m); return t; }       // walls count their picture in meters

export function groundPaint(land, night = null) {      // night = { WET, nightUniforms, paving, paveUniforms, LIGHT }: crisp stones, lantern light, wet floors
  // One program for every square; only the picture differs.
  return map => {
    const m = new THREE.MeshLambertMaterial({ map });
    m.customProgramCacheKey = () => 'tf-land-ground' + (night ? '-night' : '');
    m.onBeforeCompile = sh => {
      sh.uniforms.rockMap = { value: rock() }; sh.uniforms.rockLow = { value: new THREE.Color(land.rock[0]) }; sh.uniforms.rockHigh = { value: new THREE.Color(land.rock[1]) };
      sh.vertexShader = `varying vec3 tfAt,tfUp; ${night ? 'attribute vec3 paving; varying vec3 tfEye; flat varying vec3 tfPave;' : ''}\n` + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\ntfAt=position; tfUp=normal; ${night ? 'tfEye=(modelMatrix*vec4(transformed,1.)).xyz; tfPave=paving;' : ''}`);
      const steep = `float steep=1.-smoothstep(.62,.8,tfUp.y+.1*(diffuseColor.g-.4));
        if(steep>0.){ vec2 q=abs(tfUp.x)>abs(tfUp.z)?tfAt.zy:tfAt.xy; vec3 r1=texture2D(rockMap,q*vec2(.09,.13)).rgb,r2=texture2D(rockMap,q*.031+.4).rgb;
          vec3 stone=mix(rockLow,rockHigh,smoothstep(.12,.62,r1.g*r2.g+.012*tfAt.y))*(.62+.85*r1.r);
          diffuseColor.rgb=mix(diffuseColor.rgb,stone,steep); }`;
      sh.fragmentShader = 'varying vec3 tfAt,tfUp; uniform sampler2D rockMap; uniform vec3 rockLow,rockHigh;\n' + sh.fragmentShader;
      if (!night) { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n' + steep); return; }
      night.nightUniforms(sh); night.paveUniforms(sh, night.paving);
      sh.fragmentShader = 'varying vec3 tfEye; flat varying vec3 tfPave; uniform sampler2D pSlabs,pCobbles,pMarble,pTurf;\n' + night.WET + night.LIGHT + sh.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
        int floorKind=int(tfPave.x+.5); float grain=.5;
        { vec2 w=tfAt.xz/max(.01,tfPave.y); if(tfPave.z!=0.){ float c=cos(tfPave.z),s=sin(tfPave.z); w=mat2(c,s,-s,c)*w; }
          vec3 d=vec3(.5);
          if(floorKind==1) d=texture2D(pSlabs,w).rgb; else if(floorKind==2) d=texture2D(pCobbles,w).rgb; else if(floorKind==3) d=texture2D(pMarble,w).rgb;
          else if(floorKind==0){ vec3 t=texture2D(pTurf,tfAt.xz/5.2).rgb*.7+texture2D(pTurf,tfAt.zx/13.7+.31).rgb*.3; float green=smoothstep(-.02,.10,diffuseColor.g-diffuseColor.r),blue=smoothstep(.0,.08,diffuseColor.b-diffuseColor.g); d=vec3(mix(mix(t.g,t.r,green),t.b,blue)); d=.5+(d-.47)*1.5; }
          grain=dot(d,vec3(.34)); diffuseColor.rgb*=mix(vec3(1.),d*2.,floorKind==9?0.:1.); }
        ${steep}
        if(steep>.01){                                   // a cliff at night: layers of rock, each its own color and thickness, leaning a little; weather runs down them, moss sits on the ledges
          float up=tfAt.y+.55*sin(tfAt.x*.11+tfAt.z*.07)+.22*sin(tfAt.x*.31-tfAt.z*.37+1.3)+.08*sin(tfAt.x*1.3+tfAt.z*1.1);
          float along=abs(tfUp.x)>abs(tfUp.z)?tfAt.z:tfAt.x;
          vec3 n1=texture2D(rockMap,vec2(along*.085,up*.028)).rgb,n2=texture2D(rockMap,vec2(along*.19,up*.24)+.37).rgb;
          float L=up*.82+.42*sin(up*1.9)+.5*(n1.g-.66),id=floor(L),f=fract(L),h1=fract(sin(id*78.233+3.1)*43758.5453),h2=fract(sin(id*39.42+1.7)*24634.6345);
          float grainy=dot(n2,vec3(.34)),streak=smoothstep(.45,.85,n1.r);
          vec3 stone=mix(rockLow*1.12,rockHigh*1.12,.12+.70*h1+.25*streak)*mix(vec3(1.22,.90,.84),vec3(.88,1.0,1.10),h2)*(.55+.80*grainy);
          stone*=mix(.42,1.,smoothstep(.0,.20,f))*(1.+.75*smoothstep(.72,.90,f)*(1.-smoothstep(.95,1.,f)));                       // dark under each layer, light on its lip
          float split=along*(.16+.12*h1)+h2*7.+.10*sin(up*2.6+h1*6.),cell=floor(split),gap=abs(fract(split)-.5);                   // a split here and there, never a grid
          stone*=1.-.55*step(.52,fract(sin(cell*12.98+id*4.1)*43758.5))*smoothstep(.462,.494,gap)*smoothstep(.05,.3,f);
          float ledge=smoothstep(.55,.88,f)*smoothstep(.02,.32,.5*sin(along*.42+h2*9.)+.35*sin(along*1.13+id*2.)+(n1.b-.62)),run=smoothstep(.45,.75,.5*sin(along*.9+h1*20.)+.5*n2.g)*smoothstep(.8,.1,f)*step(.5,h2)*.8;
          stone=mix(stone,vec3(.13,.46,.30)*(.55+1.2*grainy),max(ledge*.9,run*.45)); float g1=grainy;
          diffuseColor.rgb=mix(diffuseColor.rgb,stone,steep); grain=mix(grain,g1,steep); }`)
        .replace('#include <opaque_fragment>', `{ vec2 lamp=lanterns(tfAt); vec3 warm=nLampColor*lamp.x*1.75+vec3(.16,.95,.62)*lamp.y*.8; outgoingLight*=mix(floorKind>0?vec3(.60,.70,.98):vec3(.80,.90,1.)*mix(1.3,1.,smoothstep(.55,.8,tfUp.y)),vec3(.72),min(1.,lamp.x*1.3)); outgoingLight+=diffuseColor.rgb*warm;     // cool night between, gold under the lamps
            float wetness=floorKind>0?smoothstep(.7,.95,tfUp.y):0.; if(wetness>.01) outgoingLight=mix(outgoingLight,wetStone(outgoingLight,diffuseColor.rgb,tfAt,normalize(tfUp),normalize(cameraPosition-tfEye),grain),wetness); }
          #include <opaque_fragment>`);
    };
    return m;
  };
}
// lamps = nightUniforms from dressPaint.js: walls near a lantern catch its light
export const wallPaint = lamps => {
  const m = new THREE.MeshLambertMaterial({ map: masonry(), vertexColors: true }); if (!lamps) return seeThrough(m);
  m.customProgramCacheKey = () => 'tf-wall-lit';
  m.onBeforeCompile = sh => {
    lamps(sh); sh.vertexShader = 'varying vec3 tfAt;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ntfAt=position;');
    sh.fragmentShader = 'varying vec3 tfAt; uniform vec3 nLampColor; uniform vec4 nLamps[8];\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'for(int i=0;i<8;i++){ float d=length(nLamps[i].xyz-tfAt),f=nLamps[i].w*max(0.,1.-d/9.); outgoingLight+=diffuseColor.rgb*nLampColor*f*f*2.4; }\n#include <opaque_fragment>');
  };
  return seeThrough(m);
};
export function bridgePaint(soft) { return seeThrough(new THREE.MeshLambertMaterial({ map: masonry(), vertexColors: true }), { soft }); }

// ---- the gray town: plain blocks with lit windows and a roof, until the city kit takes their place ----
const facade = () => canvas(256, 256, (g, w) => {
  g.fillStyle = '#cfc3bb'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 90; i++) { g.globalAlpha = .12; g.fillStyle = i % 2 ? '#fff' : '#7a6470'; g.fillRect(roll(i, 1) * w, roll(i, 2) * w, 10 + 50 * roll(i, 3), 4 + 12 * roll(i, 4)); }
  g.globalAlpha = 1; for (const [x, y, u, v] of [[36, 48, 44, 62], [106, 48, 44, 62], [176, 48, 44, 62], [30, 150, 50, 62], [176, 150, 50, 62]]) { g.fillStyle = '#6d4c4c'; g.fillRect(x - 6, y - 6, u + 12, v + 12); const f = g.createLinearGradient(0, y, 0, y + v); f.addColorStop(0, '#ffe9a6'); f.addColorStop(1, '#ff9d4a'); g.fillStyle = f; g.fillRect(x, y, u, v); g.fillStyle = '#6d4c4c'; g.fillRect(x + u / 2 - 2, y, 4, v); }
  g.fillStyle = '#5b2f3c'; g.beginPath(); g.roundRect(100, 160, 56, 96, [28, 28, 0, 0]); g.fill(); g.fillStyle = '#ffcf7a'; g.beginPath(); g.arc(128, 188, 14, Math.PI, 0); g.fill();
}, false);
export function grayTown(land, H) {
  const list = land.plots.filter(p => p.kind !== 'none'), n = list.length, g = new THREE.Group(); g.name = 'grayTown';
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), roof = new THREE.BufferGeometry();
  const r = [[-.56, 0, .56], [.56, 0, .56], [.56, 0, -.56], [-.56, 0, -.56], [-.36, 1, 0], [.36, 1, 0]], T = [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 3, 4], [2, 4, 5], [3, 0, 4], [1, 0, 3], [1, 3, 2]];
  roof.setAttribute('position', new THREE.Float32BufferAttribute(T.flatMap(t => t.flatMap(k => r[k])), 3)); roof.computeVertexNormals();
  const walls = new THREE.InstancedMesh(box, seeThrough(new THREE.MeshLambertMaterial({ map: facade() })), n), roofs = new THREE.InstancedMesh(roof, seeThrough(new THREE.MeshLambertMaterial()), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const W = ['#ffe0b8', '#f7cfa4', '#ffd9c2', '#f2c79a', '#ffe9cc', '#f5c4ae'], R = ['#c8573d', '#b94a3a', '#d76a45', '#a8423f', '#c95f50'];
  list.forEach((p, i) => {
    const y = p.y ?? H.groundAt(p.x, p.z), h = p.h || (land.tall[p.kind] || 6) * (.92 + .16 * roll(p.x, p.z)), top = p.kind === 'tower' ? 6 : Math.min(2.2, p.d * .24) * (p.flat ? .1 : 1);
    q.setFromAxisAngle(up, p.yaw || 0);
    walls.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, y - .3, p.z), q, new THREE.Vector3(p.w, h + .3, p.d))); walls.setColorAt(i, c.set(W[(roll(p.x, p.z, 1) * W.length) | 0]));
    roofs.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, y + h, p.z), q, new THREE.Vector3(p.w, top, p.d))); roofs.setColorAt(i, c.set(R[(roll(p.x, p.z, 2) * R.length) | 0]));
  });
  for (const o of [walls, roofs]) { o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); o.userData.painted = true; g.add(o); }
  return g;
}

// ---- stand-ins for what the dressing job will replace: trees, rocks, standing stones, fountains, rows of vines ----
export function stuff(land, H, tile, only = null) {      // only = the kinds the real pieces don't cover
  const g = new THREE.Group(), sets = new Map(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color(); g.name = 'stuff';
  const lump = (r, d, sy, y) => { const o = new THREE.IcosahedronGeometry(r, d), P = o.attributes.position; for (let i = 0; i < P.count; i++) { const k = .82 + .36 * roll(P.getX(i) * 50, P.getY(i) * 50, P.getZ(i) * 50); P.setXYZ(i, P.getX(i) * k, P.getY(i) * k * sy + y, P.getZ(i) * k); } o.computeVertexNormals(); return o; };
  const paintIt = (o, f) => { const P = o.attributes.position, C = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { c.set(f(P.getY(i))); C.set([c.r, c.g, c.b], i * 3); } o.setAttribute('color', new THREE.BufferAttribute(C, 3)); return o; };
  const join = list => { const all = {}; list = list.map(o => o.index ? o.toNonIndexed() : o); for (const n of ['position', 'normal', 'color']) { all[n] = new Float32Array(list.reduce((s, o) => s + o.attributes[n].array.length, 0)); let k = 0; for (const o of list) { all[n].set(o.attributes[n].array, k); k += o.attributes[n].array.length; } } const o = new THREE.BufferGeometry(); for (const n in all) o.setAttribute(n, new THREE.BufferAttribute(all[n], 3)); return o; };
  const trunk = h => paintIt(new THREE.CylinderGeometry(.16, .28, h, 6).translate(0, h / 2, 0), () => '#7a4a44');
  const SHAPES = {
    tree: () => join([trunk(2.2), paintIt(lump(1.5, 1, .85, 3), y => y > 3.3 ? '#a9cf6a' : y > 2.6 ? '#6fa35a' : '#4b7a58')]), pine: () => join([trunk(1.6), paintIt(new THREE.ConeGeometry(1.1, 5.4, 7).translate(0, 4, 0), y => y > 4 ? '#6f9a86' : '#466a72')]),
    rock: () => paintIt(lump(1.25, 0, .8, .4), y => y > .8 ? '#e3b59a' : '#8b6a80'), stone: () => paintIt(lump(1, 0, 2.6, 1.9), y => y > 3 ? '#e9c6b4' : y > 1.4 ? '#a986a0' : '#6d5580'),
    fountain: () => join([paintIt(new THREE.CylinderGeometry(1, 1.08, .7, 16).translate(0, .35, 0), y => y > .5 ? '#ffe6c0' : '#d9a984'), paintIt(new THREE.CylinderGeometry(.86, .86, .1, 16).translate(0, .68, 0), () => '#57e0b8'), paintIt(new THREE.CylinderGeometry(.12, .24, 1.6, 8).translate(0, 1.2, 0), () => '#ffe6c0'), paintIt(new THREE.CylinderGeometry(.46, .3, .2, 12).translate(0, 1.9, 0), () => '#57e0b8')]),
    vine: () => join([paintIt(lump(.62, 0, .8, .62), y => y > .8 ? '#a9c65c' : '#5f8a4c'), paintIt(lump(.17, 0, 1.2, .5).translate(.35, 0, .42), () => '#b04a86')]),
  };
  const put = (kind, x, z, s, yaw, key = '') => { const k = kind + key; if (!sets.has(k)) sets.set(k, { kind, list: [] }); sets.get(k).list.push([x, H.groundAt(x, z) - .1, z, s, yaw]); };
  const cell = (x, z) => ':' + Math.floor(x / (tile * 2)) + ',' + Math.floor(z / (tile * 2));
  for (const o of land.solids || []) if (SHAPES[o.kind] && (!only || only.includes(o.kind))) put(o.kind, o.x, o.z, o.kind === 'fountain' ? o.r : o.kind === 'rock' ? o.r * .95 : .85 + .4 * roll(o.x * 7, o.z * 7), o.kind === 'fountain' ? 0 : roll(o.x * 9, o.z * 9) * 6.28, cell(o.x, o.z));
  if (!only) for (const t of land.terraces) if (land.skins[t.skin].style === 'vines') {     // rows of vines, open where people walk
    const gap = land.skins[t.skin].gap, xs = t.poly.map(p => p[0]), zs = t.poly.map(p => p[1]);
    for (let z = Math.ceil(Math.min(...zs) / gap) * gap; z < Math.max(...zs); z += gap) for (let x = Math.min(...xs) + 1; x < Math.max(...xs); x += 1.25) {
      if (H.owner[Math.round((z - H.z0) / H.step) * H.nx + Math.round((x - H.x0) / H.step)] !== H.built.findIndex(b => b.id === t.id) || H.clearAt(x, z) < 1.2 || roll(Math.floor(x / 9), z * 10) < .3) continue;
      if (land.camps.some(k => Math.hypot(k.at[0] - x, k.at[1] - z) < 7) || land.spots.some(k => Math.hypot(k.at[0] - x, k.at[1] - z) < 3) || land.stairs.some(k => k.pts.some(p => Math.hypot(p[0] - x, p[1] - z) < 5))) continue;
      put('vine', x + roll(x * 9, z * 9) * .3, z, .8 + .5 * roll(x * 5, z * 5), roll(x * 3, z * 3) * 6.28, cell(x, z));
    }
  }
  const mat = seeThrough(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })), geos = {};
  for (const { kind, list } of sets.values()) {
    const o = new THREE.InstancedMesh(geos[kind] ??= SHAPES[kind](), mat, list.length);
    list.forEach(([x, y, z, s, yaw], i) => { q.setFromAxisAngle(up, yaw); o.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, kind === 'fountain' ? 1.3 : s, s))); });
    o.castShadow = kind !== 'vine'; o.receiveShadow = true; o.computeBoundingSphere(); o.userData.painted = true; g.add(o);
  }
  return g;
}
