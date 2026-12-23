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
  g.fillStyle = '#8d6f5c'; g.fillRect(0, 0, w, w); const rows = 12, h = w / rows;
  for (let r = 0; r < rows; r++) { let x = -roll(r, 7) * 40, k = 0; const first = x; while (x < w + first) {
    let u = 38 + 46 * roll(r, k, 1); if (w + first - x - u < 34) u = w + first - x;
    for (const q of [0, w]) { const a = x + q, b = r * h; g.fillStyle = ['#e2c09a', '#d2a981', '#ecd0aa', '#c79b79', '#dbb58d', '#d7a890'][(roll(r, k, 2) * 6) | 0]; g.beginPath(); g.roundRect(a + 2, b + 2, u - 4, h - 4, 6); g.fill();
      g.fillStyle = 'rgba(255,244,214,.34)'; g.beginPath(); g.roundRect(a + 5, b + 4, u - 12, h * .24, 4); g.fill(); g.fillStyle = 'rgba(92,48,74,.2)'; g.beginPath(); g.roundRect(a + 4, b + h * .72, u - 8, h * .2, 4); g.fill(); }
    x += u; k++;
  } }
}), 4.2);
function meters(t, m) { t.repeat.setScalar(1 / m); return t; }       // walls count their picture in meters

export function groundPaint(land) {
  // One program for every square; only the picture differs.
  return map => {
    const m = new THREE.MeshLambertMaterial({ map });
    m.customProgramCacheKey = () => 'tf-land-ground';
    m.onBeforeCompile = sh => {
      sh.uniforms.rockMap = { value: rock() }; sh.uniforms.rockLow = { value: new THREE.Color(land.rock[0]) }; sh.uniforms.rockHigh = { value: new THREE.Color(land.rock[1]) };
      sh.vertexShader = 'varying vec3 tfAt,tfUp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ntfAt=position; tfUp=normal;');
      sh.fragmentShader = 'varying vec3 tfAt,tfUp; uniform sampler2D rockMap; uniform vec3 rockLow,rockHigh;\n' + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        float steep=1.-smoothstep(.62,.8,tfUp.y+.1*(diffuseColor.g-.4));
        if(steep>0.){ vec2 q=abs(tfUp.x)>abs(tfUp.z)?tfAt.zy:tfAt.xy; vec3 r1=texture2D(rockMap,q*vec2(.09,.13)).rgb,r2=texture2D(rockMap,q*.031+.4).rgb;
          vec3 stone=mix(rockLow,rockHigh,smoothstep(.12,.62,r1.g*r2.g+.012*tfAt.y))*(.62+.85*r1.r);
          diffuseColor.rgb=mix(diffuseColor.rgb,stone,steep); }`);
    };
    return m;
  };
}
export const wallPaint = () => seeThrough(new THREE.MeshLambertMaterial({ map: masonry(), vertexColors: true }));
export function bridgePaint(soft) { return seeThrough(new THREE.MeshLambertMaterial({ map: masonry(), vertexColors: true }), { soft }); }

// ---- the gray town: plain blocks with lit windows and a roof, until the city kit takes their place ----
const facade = () => canvas(256, 256, (g, w) => {
  g.fillStyle = '#cfc3bb'; g.fillRect(0, 0, w, w);
  for (let i = 0; i < 90; i++) { g.globalAlpha = .12; g.fillStyle = i % 2 ? '#fff' : '#7a6470'; g.fillRect(roll(i, 1) * w, roll(i, 2) * w, 10 + 50 * roll(i, 3), 4 + 12 * roll(i, 4)); }
  g.globalAlpha = 1; for (const [x, y, u, v] of [[36, 48, 44, 62], [106, 48, 44, 62], [176, 48, 44, 62], [30, 150, 50, 62], [176, 150, 50, 62]]) { g.fillStyle = '#6d4c4c'; g.fillRect(x - 6, y - 6, u + 12, v + 12); const f = g.createLinearGradient(0, y, 0, y + v); f.addColorStop(0, '#ffe9a6'); f.addColorStop(1, '#ff9d4a'); g.fillStyle = f; g.fillRect(x, y, u, v); g.fillStyle = '#6d4c4c'; g.fillRect(x + u / 2 - 2, y, 4, v); }
  g.fillStyle = '#5b2f3c'; g.beginPath(); g.roundRect(100, 160, 56, 96, [28, 28, 0, 0]); g.fill(); g.fillStyle = '#ffcf7a'; g.beginPath(); g.arc(128, 188, 14, Math.PI, 0); g.fill();
}, false);
const TALL = { house: 6.6, tall: 8.6, cottage: 4.4, shop: 5.4, hall: 8.2, arcade: 5.6, stall: 2.6, palace: 13, tower: 30, villa: 7.4, barn: 5, gate: 7 };
export function grayTown(land, H) {
  const list = land.plots.filter(p => p.kind !== 'none'), n = list.length, g = new THREE.Group(); g.name = 'grayTown';
  const box = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), roof = new THREE.BufferGeometry();
  const r = [[-.56, 0, .56], [.56, 0, .56], [.56, 0, -.56], [-.56, 0, -.56], [-.36, 1, 0], [.36, 1, 0]], T = [[0, 1, 5], [0, 5, 4], [1, 2, 5], [2, 3, 4], [2, 4, 5], [3, 0, 4], [1, 0, 3], [1, 3, 2]];
  roof.setAttribute('position', new THREE.Float32BufferAttribute(T.flatMap(t => t.flatMap(k => r[k])), 3)); roof.computeVertexNormals();
  const walls = new THREE.InstancedMesh(box, seeThrough(new THREE.MeshLambertMaterial({ map: facade() })), n), roofs = new THREE.InstancedMesh(roof, seeThrough(new THREE.MeshLambertMaterial()), n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const W = ['#ffe0b8', '#f7cfa4', '#ffd9c2', '#f2c79a', '#ffe9cc', '#f5c4ae'], R = ['#c8573d', '#b94a3a', '#d76a45', '#a8423f', '#c95f50'];
  list.forEach((p, i) => {
    const y = p.y ?? H.groundAt(p.x, p.z), h = p.h || (TALL[p.kind] || 6) * (.92 + .16 * roll(p.x, p.z)), top = p.kind === 'tower' ? 6 : Math.min(2.2, p.d * .24) * (p.flat ? .1 : 1);
    q.setFromAxisAngle(up, p.yaw || 0);
    walls.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, y - .3, p.z), q, new THREE.Vector3(p.w, h + .3, p.d))); walls.setColorAt(i, c.set(W[(roll(p.x, p.z, 1) * W.length) | 0]));
    roofs.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, y + h, p.z), q, new THREE.Vector3(p.w, top, p.d))); roofs.setColorAt(i, c.set(R[(roll(p.x, p.z, 2) * R.length) | 0]));
  });
  for (const o of [walls, roofs]) { o.castShadow = o.receiveShadow = true; o.computeBoundingSphere(); o.userData.painted = true; g.add(o); }
  return g;
}

// ---- the bay, simple for now: green light in the shallows, a slow bright line where it meets the land ----
export function bay(land, H, clock) {
  const s = 2, [x0, , x1, z1] = land.bounds, z0 = land.bay.from, nx = Math.ceil((x1 - x0) / s), nz = Math.ceil((z1 - z0) / s), px = new Uint8Array(nx * nz * 4);
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k += 4) { const d = land.sea - H.groundAt(x0 + (i + .5) * s, z0 + (j + .5) * s); px[k] = Math.max(0, Math.min(255, d / 6 * 255)); px[k + 3] = 255; }
  const deep = new THREE.DataTexture(px, nx, nz); deep.minFilter = deep.magFilter = THREE.LinearFilter; deep.needsUpdate = true;
  const c = land.bay.colors, mat = new THREE.ShaderMaterial({
    fog: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { area: { value: new THREE.Vector4(x0, z0, 1 / (nx * s), 1 / (nz * s)) }, abyss: { value: new THREE.Color(c[0]) }, sea: { value: new THREE.Color(c[1]) }, glow: { value: new THREE.Color(c[2]) }, foam: { value: new THREE.Color(c[3]) }, moon: { value: new THREE.Color(c[4]) } }]),
    vertexShader: '#include <fog_pars_vertex>\nvarying vec2 w; void main(){ w=position.xz; vec4 mvPosition=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>
      uniform sampler2D deep; uniform vec4 area; uniform vec3 abyss,sea,glow,foam,moon; uniform float t; varying vec2 w;
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec4 h=fract(sin(vec4(dot(i,vec2(127.,311.)),dot(i+vec2(1,0),vec2(127.,311.)),dot(i+vec2(0,1),vec2(127.,311.)),dot(i+vec2(1,1),vec2(127.,311.))))*43758.5); return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y); }
      void main(){ vec2 uv=(w-area.xy)*area.zw; float off=max(max(-uv.x,uv.x-1.),max(uv.y-1.,0.)); float d=mix(texture2D(deep,clamp(uv,.004,.996)).r,1.,smoothstep(0.,.12,off));
        float a=n(w*.16+t*.12),b=n(w*.5-t*.2),e=d+.09*(a-.5)+.03*(b-.5);
        vec3 c=mix(glow,sea,smoothstep(.03,.42,e)); c=mix(c,abyss,smoothstep(.4,1.,e));
        float line=smoothstep(.075,.03,abs(e-.09-.035*sin(t*.7+a*5.))); c=mix(c,foam,line*.8*smoothstep(.2,.6,b+.25)); c=mix(c,foam,smoothstep(.05,.015,e)*.7);
        c+=glow*.35*smoothstep(.74,.9,n(vec2(w.x*.35,w.y*1.3)+t*.25))*(1.-smoothstep(.2,.9,e));
        float path=exp(-pow((w.x-${(land.bay.moonX || 40).toFixed(1)})/(14.+.16*max(0.,w.y-90.)),2.)); c+=moon*path*smoothstep(.5,.78,n(vec2(w.x*.12,w.y*.9)+t*.3))*smoothstep(.35,.9,d);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`,
  });
  mat.uniforms.deep = { value: deep }; mat.uniforms.t = clock;
  const far = 700, geo = new THREE.PlaneGeometry(far * 2, far + 260).rotateX(-Math.PI / 2).translate(0, 0, z0 + (far + 260) / 2 - 20), m = new THREE.Mesh(geo, mat); m.position.y = land.sea; m.userData.painted = true; m.name = 'bay';
  return m;
}
