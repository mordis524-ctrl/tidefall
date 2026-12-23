// THINGS FOR THE BOSS SCENES: the Captain's gripping hand, water running off a wall, the forge's fire, painted steam, the pieces that are
// left of a boss. Looks only. S = the stage from js/boss/entrance.js; everything added to it is taken away when the scene ends.
import * as THREE from 'three';
import { OUTLINE_COL, toonRamp } from '../../core.js';

const toon = (c, more = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: toonRamp, ...more }), ink = () => new THREE.MeshBasicMaterial({ color: OUTLINE_COL, side: THREE.BackSide });
const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);} `;
// ink line around a round shape: the same shape a little fatter, seen from behind
const lined = (g, geo, mat, fat = 1.12) => { const m = new THREE.Mesh(geo, mat), k = new THREE.Mesh(geo.userData.fat || geo, ink()); m.castShadow = true; if (!geo.userData.fat) k.scale.setScalar(fat); m.add(k); g.add(m); return m; };
// a round bar along points. shape(u) = how thick it is at that part of its length (1 = r)
const tube = (pts, r, shape = null, seg = 22) => {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), make = more => { const g = new THREE.TubeGeometry(c, seg, r + more, 14); if (!shape) return g; const p = g.attributes.position, m = new THREE.Vector3(), v = new THREE.Vector3(); for (let i = 0; i <= seg; i++) { c.getPointAt(i / seg, m); const k = (r * shape(i / seg) + more) / (r + more); for (let j = 0; j <= 14; j++) { const n = i * 15 + j; v.fromBufferAttribute(p, n).sub(m).multiplyScalar(k).add(m); p.setXYZ(n, v.x, v.y, v.z); } } g.computeVertexNormals(); return g; };
  const g = make(0); g.userData.fat = make(.026); return g;
};
const knuckly = u => 1.12 - .42 * u + .2 * Math.exp(-(((u - .36) / .07) ** 2)) + .17 * Math.exp(-(((u - .66) / .06) ** 2));   // two joints, thinner to the tip

// A giant drowned hand over the edge of a wall. .grip (0..1) = how hard the fingers hold on
export function grippingHand(S, skin = '#3a9a98', dark = '#164a58') {
  const g = new THREE.Group(), M = toon(skin), D = toon(dark), nail = toon('#cfe0a8'), fingers = [];
  const palm = lined(g, new THREE.SphereGeometry(.6, 16, 12), M, 1.05); palm.scale.set(1.12, .4, .74); palm.position.set(0, .2, -.5);
  for (let i = 0; i < 4; i++) {
    const f = new THREE.Group(), x = (i - 1.5) * .31, l = [.86, 1, .96, .76][i], r = .145 - (i === 3 ? .02 : 0); f.position.set(x * 1.13, .2, -.2); f.rotation.y = (i - 1.5) * .09; g.add(f); fingers.push(f);
    lined(f, tube([[0, .02, -.3], [0, .17, -.02], [0, .15, .22], [0, -.1, .37], [0, -.3 * l, .36], [0, -.5 * l, .33]], r, knuckly), M);
    for (const [y, z, w] of [[.27, .03, 1], [.225, .1, .8], [.02, .47, .9], [-.05, .485, .75]]) { const k = new THREE.Mesh(new THREE.TorusGeometry(r * .62 * w, .012, 5, 10, Math.PI), D); k.position.set(0, y + (z > .3 ? 0 : -r * .5), z - (z > .3 ? r * .5 : 0)); k.rotation.x = z > .3 ? Math.PI / 2 + .1 : 0; f.add(k); }
    const tip = lined(f, new THREE.SphereGeometry(r * .7, 12, 9), M, 1.24); tip.position.set(0, -.5 * l, .33); const n = lined(f, new THREE.ConeGeometry(r * .56, r * 1.9, 9).rotateX(Math.PI), nail, 1.2); n.scale.z = .5; n.position.set(0, -.53 * l, .33 + r * .56);
  }
  const thumb = lined(g, tube([[-.45, .16, -.62], [-.8, .24, -.36], [-.93, .16, -.06], [-.92, -.1, .2]], .17, u => 1.05 - .35 * u + .22 * Math.exp(-(((u - .55) / .1) ** 2))), M); void thumb; const end = lined(g, new THREE.SphereGeometry(.12, 12, 9), M, 1.22); end.position.set(-.92, -.1, .2); const tn = lined(g, new THREE.ConeGeometry(.085, .26, 9).rotateX(Math.PI), nail, 1.2); tn.scale.z = .5; tn.position.set(-.92, -.17, .345);
  const cuff = lined(g, new THREE.TorusGeometry(.5, .16, 9, 20), toon('#e9b94e', { emissive: '#4a2c06' }), 1.05); cuff.position.set(0, .16, -1.05); cuff.scale.set(1.15, .78, 1.4);
  const sleeve = lined(g, new THREE.CylinderGeometry(.6, .85, 1.7, 14).rotateX(Math.PI / 2 - .75), toon('#c22a26'), 1.05); sleeve.position.set(0, -.42, -1.75);
  // sea water still on it
  for (const [x, y, z, s] of [[-.32, .47, -.45, .07], [.2, .5, -.62, .09], [.42, .42, -.3, .06], [-.1, .42, -.2, .05]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(s, 8, 6), new THREE.MeshBasicMaterial({ color: '#dffdf4' })); b.scale.y = .5; b.position.set(x, y, z); g.add(b); }
  S.add(g); return { g, set grip(k) { fingers.forEach((f, i) => { f.rotation.x = .75 * (1 - k) * -(1 + i * .12); f.rotation.z = (i - 1.5) * .05; }); } };
}

// Water that runs down a wall. .front (1 = the whole wall is under it, 0 = gone)
export function wallWater(S, w, h) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { t: { value: 0 }, k: { value: 1 } },
    vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform float t,k; ${NOISE} void main(){ float fall=t*3.4, a=n(vec2(p.x*2.1,p.y*.5+fall*.55)), b=n(vec2(p.x*6.5+a*1.2,p.y*.9+fall)), c=n(vec2(p.x*15.,p.y*1.6+fall*1.5));
      float edge=k*${(h * 1.55).toFixed(2)}-.2+1.5*(n(vec2(p.x*1.3,3.))-.5)+1.9*(n(vec2(p.x*4.3,7.))-.5), d=edge-p.y; float thin=smoothstep(.25,.75,b)*(1.-k)*1.25; float on=smoothstep(0.,.35,d)*(1.-thin*step(.1,1.-k)); if(on<.02) discard;
      vec3 q=mix(vec3(.02,.3,.38),vec3(.08,.62,.62),smoothstep(.25,.8,a)); q=mix(q,vec3(.8,1.,.95),.85*smoothstep(.62,.8,b)); q+=vec3(.45,.5,.45)*smoothstep(.76,.9,c)*.6; q=mix(q,vec3(.85,1.,.96),1.-smoothstep(.0,.55,d)); q=mix(q,vec3(.85,1.,.96),1.-smoothstep(.0,.5,p.y+.25*(b-.5)));
      float side=smoothstep(0.,1.2,${(w / 2).toFixed(1)}-abs(p.x)); gl_FragColor=vec4(q,on*side*(.62+.3*smoothstep(.4,.8,b)));
      #include <colorspace_fragment>
    }` }));
  m.renderOrder = 2; S.add(m); return { m, set front(v) { m.material.uniforms.k.value = v; m.visible = v > .005; }, tick(t) { m.material.uniforms.t.value = t; } };
}

// The fire inside the forge: painted tongues from white gold at the coals to deep red at the tips, in place of the flat shapes behind it
export function forgeFire(S, w, h) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), new THREE.ShaderMaterial({ toneMapped: false, uniforms: { t: { value: 0 }, power: { value: 1 } },
    vertexShader: 'varying vec2 p; void main(){ p=vec2(uv.x-.5,uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform float t,power; ${NOISE} void main(){ vec2 q=vec2(p.x*7.5,p.y*2.6); q.x+=.55*(n(vec2(q.x*.8,q.y*1.6-t*1.9))-.5)*(.4+p.y*2.); float a=n(vec2(q.x*1.05,q.y*1.15-t*1.5)), b=n(vec2(q.x*2.6+5.,q.y*2.3-t*2.6)), c=n(vec2(q.x*6.,q.y*4.6-t*3.6));
      float heat=(a*.55+b*.3+c*.15)*1.25+.62-p.y*1.28-pow(abs(p.x)*2.,4.)*.35; heat*=power;
      vec3 k=vec3(.07,.012,.03); k=mix(k,vec3(.32,.03,.03),smoothstep(.12,.34,heat)); k=mix(k,vec3(.82,.13,.02),smoothstep(.36,.5,heat)); k=mix(k,vec3(1.05,.4,.04),smoothstep(.56,.68,heat)); k=mix(k,vec3(1.25,.82,.24),smoothstep(.8,.94,heat)); k=mix(k,vec3(1.5,1.3,.8),smoothstep(1.1,1.35,heat));
      gl_FragColor=vec4(k,1.);
      #include <colorspace_fragment>
    }` }));
  S.add(m); return { m, set power(v) { m.material.uniforms.power.value = v; }, tick(t) { m.material.uniforms.t.value = t; } };
}

// Steam in painted curls: puffs with an inked swirl that rise, turn and thin out. .go(t) starts it, .update(t)
let curl = null;
function curlPicture() {
  if (curl) return curl; const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  const blob = (x, y, r, a) => { const q = g.createRadialGradient(x - r * .25, y - r * .35, r * .1, x, y, r); q.addColorStop(0, `rgba(255,250,240,${a})`); q.addColorStop(.62, `rgba(214,200,222,${a})`); q.addColorStop(.9, `rgba(150,130,176,${a * .85})`); q.addColorStop(1, 'rgba(110,90,140,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  for (const [x, y, r] of [[128, 160, 62], [80, 146, 44], [178, 146, 46], [104, 98, 46], [156, 92, 44], [130, 62, 32]]) blob(x, y, r, .96);
  g.lineCap = 'round'; for (const [x, y, r, s, w] of [[112, 112, 40, 1, 7], [166, 128, 30, -1, 6], [88, 158, 24, 1, 5]]) { g.strokeStyle = 'rgba(122,98,150,.75)'; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40, a = s * (k * 8.2 + .6), q = r * (1 - k * .86); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke(); g.strokeStyle = 'rgba(255,252,246,.85)'; g.lineWidth = w * .5; g.translate(-2, -3); g.stroke(); g.translate(2, 3); }
  curl = new THREE.CanvasTexture(c); curl.colorSpace = THREE.SRGBColorSpace; return curl;
}
export function steam(S, spots, { tint = '#ffffff', rise = 3.2, life = 2.2, size = 1.5 } = {}) {   // spots = [[x, y, z, delay]] from his own spot
  const map = curlPicture(), list = spots.map(([x, y, z, at], i) => { const s = S.add(new THREE.Sprite(new THREE.SpriteMaterial({ map, color: tint, transparent: true, opacity: 0, depthWrite: false, rotation: i * 1.7 }))); s.renderOrder = 6; return { s, x, y, z, at, spin: (i % 2 ? 1 : -1) * (.35 + (i % 3) * .16), big: size * (.75 + (i * 37 % 10) / 18) }; }); let t0 = null;
  return { go(t) { t0 = t; }, update(t) {
    for (const q of list) { const u = t0 === null ? -1 : (t - t0 - q.at) / life; q.s.visible = u > 0 && u < 1; if (!q.s.visible) continue; const e = 1 - (1 - u) ** 2;
      q.s.position.set(S.at.x + q.x + Math.sin(u * 5 + q.x * 3) * .28 * u, S.y0 + q.y + rise * e, S.at.z + q.z); q.s.scale.setScalar(q.big * (.35 + 1.15 * e)); q.s.material.rotation += q.spin * .016; q.s.material.opacity = .9 * Math.min(1, u * 9) * (1 - u) ** .8; }
  } };
}

// Shaded chunks with bright edges, for ice and slag: a stone cut out of a ball, its edges painted light
export function chunk(size, colors, edge, seed = 1) {
  let s = seed * 7919 + 13; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, g = new THREE.IcosahedronGeometry(1, 0), p = g.attributes.position, off = new Map(), v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = v.toArray().map(q => q.toFixed(2)).join(); if (!off.has(k)) off.set(k, [.68 + R() * .5, .7 + R() * .55, .68 + R() * .5]); const o = off.get(k); p.setXYZ(i, v.x * o[0], v.y * o[1], v.z * o[2]); }
  g.computeVertexNormals(); const col = new Float32Array(p.count * 3), n = g.attributes.normal, bar = new Float32Array(p.count * 3), hi = new THREE.Color(colors[0]), mid = new THREE.Color(colors[1]), lo = new THREE.Color(colors[2]), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const l = n.getY(i) * .6 + n.getX(i) * -.25 + n.getZ(i) * .35; c.copy(l > .05 ? mid : lo).lerp(l > .05 ? hi : mid, Math.min(1, Math.abs(l > .05 ? l : 1 + l))); c.toArray(col, i * 3); bar[i * 3 + i % 3] = 1; }
  g.setAttribute('tone', new THREE.BufferAttribute(col, 3)); g.setAttribute('bar', new THREE.BufferAttribute(bar, 3));
  const m = new THREE.ShaderMaterial({ uniforms: { edge: { value: new THREE.Color(...edge) } }, vertexShader: 'attribute vec3 tone,bar; varying vec3 c,b; void main(){ c=tone; b=bar; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 c,b; uniform vec3 edge; void main(){ float d=min(b.x,min(b.y,b.z)), a=fwidth(d); vec3 q=c*(.8+.35*b.x); q=mix(edge,q,smoothstep(.022,.05+a,d)); gl_FragColor=vec4(q,1.); 
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), o = new THREE.Mesh(g, m), k = new THREE.Mesh(g, ink()); k.scale.setScalar(1.06); o.add(k); o.scale.setScalar(size); o.castShadow = true; return o;
}
// What falls and comes to rest: things = [{ o, from: [x, y, z], to: [x, y, z], at: seconds, spin: [x, y, z] at the start, rest: [x, y, z] }], from his spot
export function tumble(S, things) {
  for (const q of things) { q.o.visible = false; q.o.traverse(m => { m.frustumCulled = false; }); S.add(q.o); q.o.visible = false; }
  return { update(t) {
    for (const q of things) { const u = t - q.at; q.o.visible = u >= 0; if (u < 0) continue; const drop = Math.max(.05, q.from[1] - q.to[1]), T = Math.sqrt(2 * drop / 16), k = Math.min(1, u / T), over = u - T, hop = over > 0 && over < .34 ? .16 * drop ** .5 * Math.sin(over / .34 * Math.PI) : 0, w = over > 0 ? Math.max(0, 1 - over / .34) * .12 : 1 - k * .88;
      q.o.position.set(S.at.x + q.from[0] + (q.to[0] - q.from[0]) * k, S.y0 + q.from[1] - drop * k * k + hop, S.at.z + q.from[2] + (q.to[2] - q.from[2]) * k); q.o.rotation.set(q.rest[0] + q.spin[0] * w, q.rest[1] + q.spin[1] * w, q.rest[2] + q.spin[2] * w); }
  } };
}
export { toon, ink, lined, tube };
