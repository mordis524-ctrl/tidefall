// THE FIELD BY THE HARBOR, in Stairwater: a wet stone quay at night, ten paper lanterns on a line (they are the applause), boats, and the big
// red moon over the bay behind whoever stands on the other side. Same sky, same water, same kit pieces as the land (js/land, js/kit/stairwater.js).
import * as T from 'three';
import { createSky } from '../../land/sky.js';
import { createBay } from '../../land/bay.js';
import { REDMOON_SKY } from '../../data/land/redmoonSky.js';
import { REDMOON_BAY } from '../../data/land/redmoonBay.js';
import { REDMOON_LOOK } from '../../data/redmoonLook.js';
import { pictures } from '../../land/paving.js';
import { loadPiece } from '../../kit/stairwater.js';

const SEA = -1.35, EDGE = 5.1;                          // height of the water · where the quay ends
const glowMap = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#fff'); q.addColorStop(.25, '#ffffff88'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
export const POOLS = [[3.9, 3.7, 3.4], [-4.3, 3.6, 3.4], [3.6, -3.2, 3.0], [-4.6, -2.4, 3.2]];   // lantern light on the stones: x, z, radius

function floor(sky) {
  const map = new T.CanvasTexture(pictures.slabs()); map.wrapS = map.wrapT = T.RepeatWrapping; map.anisotropy = 8; const m = new T.MeshLambertMaterial({ color: '#ffffff' }), u = { slabs: { value: map }, dome: { value: sky.texture }, time: { value: 0 }, dimK: { value: 1 }, warmK: { value: 1 }, pools: { value: POOLS.map(p => new T.Vector3(...p)) } };
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u); sh.vertexShader = 'varying vec3 vP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz;');
    sh.fragmentShader = `varying vec3 vP;uniform sampler2D slabs,dome;uniform float time,dimK,warmK;uniform vec3 pools[${POOLS.length}];
      vec2 domeUv(vec3 d){return vec2(atan(d.x,-d.z)/6.28318+.5,(asin(clamp(d.y,-1.,1.))+.1396)/1.7104);}
      float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float v2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
      ` + sh.fragmentShader.replace('#include <color_fragment>', `vec2 q=vP.xz/4.9;vec3 st=texture2D(slabs,q).rgb;float l=dot(st,vec3(.333));float pud=smoothstep(.46,.70,v2(vP.xz*.55+3.)*.65+v2(vP.xz*1.7)*.35);
        vec3 tone=mix(vec3(.33,.22,.46),vec3(.62,.42,.50),smoothstep(.25,.75,v2(vP.xz*.23)));diffuseColor.rgb=st*tone*1.55;float w=0.;for(int i=0;i<${POOLS.length};i++){float d=length(vP.xz-pools[i].xy)/pools[i].z;w+=exp(-d*d*1.6);}`)
      .replace('#include <opaque_fragment>', `outgoingLight+=st*vec3(1.,.55,.24)*w*.52*warmK;vec3 v=normalize(cameraPosition-vP);vec2 e=vec2(.004,0.);float gx=dot(texture2D(slabs,q+e.xy).rgb-texture2D(slabs,q-e.xy).rgb,vec3(.33)),gz=dot(texture2D(slabs,q+e.yx).rgb-texture2D(slabs,q-e.yx).rgb,vec3(.33));
        vec3 n=normalize(vec3(-gx*.5*(1.-pud),1.,-gz*.5*(1.-pud)));n.xz+=(vec2(v2(vP.xz*7.+time*.3),v2(vP.xz*7.+9.-time*.3))-.5)*.05;vec3 r=reflect(-v,n);r.y=abs(r.y)+.01;vec3 sk=pow(texture2D(dome,domeUv(normalize(r))).rgb,vec3(2.2));
        float fr=.05+.95*pow(1.-max(v.y,0.),4.);vec3 md=normalize(vec3(.139,.33,.99));float moon=pow(max(dot(normalize(r*vec3(1.,.62,1.)),normalize(md*vec3(1.,.62,1.))),0.),46.);
        outgoingLight+=(sk*1.15+vec3(1.,.30,.17)*moon*1.6)*fr*(.35+.65*pud)*dimK;\n#include <opaque_fragment>`); };
  const g = new T.PlaneGeometry(34, 26, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, EDGE - 13), o = new T.Mesh(g, m); o.receiveShadow = true; o.userData.u = u; return o;
}
// ten paper lanterns on a line between two poles. set(0..1) lights them one after the other
function applause(scene) {
  const N = 10, g = new T.LatheGeometry([[0, -.30], [.12, -.29], [.21, -.20], [.265, -.04], [.25, .12], [.17, .24], [.10, .28], [0, .29]].map(p => new T.Vector2(...p)), 18), root = new T.Group(), L = [], line = [], cols = ['#ff8a5a', '#ffc45a', '#ff7a8c', '#ffb04a', '#ff9a6a'];
  const way = k => [mix(4.75, -4.95, k), 3.58 - .62 * Math.sin(k * Math.PI) + .10 * Math.sin(k * 9), 4.55]; for (let i = 0; i <= 40; i++) line.push(new T.Vector3(...way(i / 40)));
  const rope = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(line), 60, .016, 5), new T.MeshBasicMaterial({ color: '#2a1230' })); root.add(rope);
  for (let i = 0; i < N; i++) {
    const [x, y, z] = way((i + .5) / N), u = { lit: { value: 0 }, c: { value: new T.Color(cols[i % 5]) }, t: { value: 0 } }, m = new T.ShaderMaterial({ uniforms: u, toneMapped: false, vertexShader: 'varying vec3 vN,vP;varying vec2 vU;void main(){vU=uv;vP=position;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float lit,t;uniform vec3 c;varying vec3 vN,vP;varying vec2 vU;void main(){float rib=.80+.20*smoothstep(.0,.35,abs(fract(vP.y*13.)-.5));float side=smoothstep(.1,.9,vN.z);vec3 dark=mix(vec3(.035,.018,.075),vec3(.13,.055,.15),side)*rib+c*.018;float core=exp(-dot(vP.xy-vec2(0.,-.06),vP.xy-vec2(0.,-.06))*34.);vec3 on=mix(c*vec3(1.05,.72,.5),vec3(1.,.66,.22),core*.85)*rib*(1.+.5*core);gl_FragColor=vec4(mix(dark,on,lit),1.);\n#include <colorspace_fragment>\n}` });
    const o = new T.Group(), b = new T.Mesh(g, m), cap = new T.Mesh(CAP, INK), foot = new T.Mesh(CAP, INK), tail = new T.Mesh(TAIL, new T.MeshBasicMaterial({ color: '#c8443f' })); cap.position.y = .29; foot.position.y = -.30; tail.position.y = -.44; b.position.y = 0; o.add(b, cap, foot, tail); o.position.set(x, y, z); for (const q of o.children) q.position.y -= .42;
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowMap, color: '#ff9a50', blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0, fog: false })); halo.scale.setScalar(1.7); halo.position.y = -.42; o.add(halo); root.add(o); L.push({ o, u, halo, want: 0, pop: 0, x, y: y - .42, z });
  }
  scene.add(root); let share = 0;
  return { root, list: L, get share() { return share; }, set(k) { share = k; L.forEach((l, i) => { const w = Math.max(0, Math.min(1, k * N - i)), on = w >= .98 ? 1 : w * .35; if (on > .9 && l.want < .9) l.pop = 1; l.want = on; }); },
    update(t, dt, dim) { L.forEach((l, i) => { l.u.lit.value += (l.want - l.u.lit.value) * (1 - Math.exp(-dt * 5)); l.pop = Math.max(0, l.pop - dt * 1.4); const s = 1 + .35 * Math.sin(l.pop * Math.PI); l.o.scale.setScalar(s); l.o.rotation.z = .07 * Math.sin(t * 1.1 + i * 1.3) + .25 * l.pop * Math.sin(t * 16); l.o.rotation.x = .05 * Math.sin(t * .9 + i); l.halo.material.opacity = l.u.lit.value * (.42 + .3 * l.pop + .04 * Math.sin(t * 7 + i)) * dim; }); } };
}
const mix = (a, b, k) => a + (b - a) * k, CAP = new T.CylinderGeometry(.10, .13, .055, 10), INK = new T.MeshBasicMaterial({ color: '#3a1838' }), TAIL = new T.ConeGeometry(.035, .24, 6).rotateX(Math.PI);

export async function harbor({ scene, renderer, sky: given, small }) {
  const own = !given, sky = given || createSky(renderer, REDMOON_SKY), kept = sky.root.parent, seen = sky.root.visible; sky.root.visible = true; scene.add(sky.root);
  const bay = createBay({ ...REDMOON_BAY, level: SEA }, { shore: (x, z) => z - EDGE + 1.6 + 1.2 * Math.sin(x * .3) + .6 * Math.sin(x * .9 + 1), box: [-70, 0, 70, 140], sky }); scene.add(bay.root); const ground = floor(sky); scene.add(ground);
  const wall = new T.Mesh(new T.BoxGeometry(34, 2.4, .5).translate(0, -1.2, EDGE + .1), new T.MeshLambertMaterial({ color: '#4a3560' })), lip = new T.Mesh(new T.BoxGeometry(34, .16, .62).translate(0, .06, EDGE), new T.MeshLambertMaterial({ color: '#8a6a92' })); lip.receiveShadow = true; scene.add(wall, lip);
  const line = applause(scene), boats = [], names = ['street_lamp', 'rope_post', 'planter', 'crates_and_fish', 'fishing_boat', 'net_pile', 'cat', 'tall_ship', 'lamp_boat', 'rope_ring', 'bench', 'house_a', 'house_b', 'house_c', 'house_low', 'cafe'], P = Object.fromEntries((await Promise.all(names.map(n => loadPiece(n).catch(() => null)))).map((p, i) => [names[i], p]));
  const put = (n, x, z, yaw = 0, y = 0, s = 1) => { const p = P[n]; if (!p) return null; const o = p.make(); o.position.set(x, y, z); o.rotation.y = yaw; o.scale.setScalar(s); scene.add(o); return o; };
  put('street_lamp', 4.8, 4.45, 2.6); put('street_lamp', -5.0, 4.45, -2.6); for (const x of [-7.4, -2.5, 0.05, 2.6, 7.2]) put('rope_post', x, EDGE - .05, .3 * x);
  put('planter', 3.75, 4.25, 3.2); put('planter', -3.9, 4.3, 3.05); put('planter', -6.4, 3.4, 3.6); put('crates_and_fish', 5.8, 2.6, 2.5); put('net_pile', -5.6, 2.2, .4); put('bench', 6.2, .4, -1.5); put('rope_ring', 5.0, .6, .4);
  // the row of houses behind whoever looks out to sea (seen when the camera turns round), and the next street above it
  for (const [n, x, z, y] of [['house_b', -15.5, -13.5, 0], ['cafe', -8, -13.2, 0], ['house_a', -.5, -13.8, 0], ['house_low', 7, -13.2, 0], ['house_c', 14.5, -13.6, 0], ['house_c', -12, -22, 6], ['house_a', -4, -22.4, 6], ['house_b', 5, -22, 6], ['house_a', 13, -22.4, 6]]) put(n, x, z, 0, y);
  const up = new T.Mesh(new T.BoxGeometry(60, 6, 9).translate(0, 3, -23.2), new T.MeshLambertMaterial({ color: '#7a5a86' })); scene.add(up); put('street_lamp', -5.4, -8.6, .4); put('street_lamp', 5.6, -8.8, -.5); put('planter', 2.9, -10.6); put('planter', -12, -10.4);
  const cats = [put('cat', -2.2, EDGE - .42, Math.PI + .5, .14), put('cat', 5.5, 2.55, -2.2, 1.02)];
  const boat = (n, x, z, yaw, s = 1, sink = 0) => { const o = put(n, x, z, yaw, SEA - sink, s); if (o) boats.push({ o, y: SEA - sink, r: Math.random() * 6 }); return o; };
  boat('fishing_boat', -5.4, 9.2, 1.9); boat('fishing_boat', 7.6, 11.5, -.7); boat('tall_ship', -21, 44, 1.1); boat('fishing_boat', 13, 26, .5); boat('fishing_boat', -11, 22, 2.4);
  if (!small || true) for (let i = 0; i < 16; i++) { const a = i * 2.399, z = 9 + (i * 7.3) % 34, x = Math.sin(a) * (4 + z * .55) - (z > 14 ? 0 : 0); if (Math.abs(x) < 1.2 && z < 14) continue; boat('lamp_boat', x, z, a, 1.1); }
  // glow on the water under every lamp, and round the street lamps
  const spots = []; for (const b of boats) if (b.o.name === 'lamp_boat') { const s = new T.Sprite(new T.SpriteMaterial({ map: glowMap, color: '#ffb45a', blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .5, fog: false })); s.scale.set(1.5, 1.2, 1); s.position.set(b.o.position.x, SEA + .3, b.o.position.z); scene.add(s); spots.push(s); }
  for (const [x, z] of [[4.8, 4.4], [-5.0, 4.4], [-5.4, -8.6], [5.6, -8.8]]) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowMap, color: '#ffa04a', blending: T.AdditiveBlending, transparent: true, depthWrite: false, opacity: .55, fog: false })); s.scale.setScalar(3.4); s.position.set(x, 3.1, z); scene.add(s); spots.push(s); }
  // the night itself gets darker for the grand moves: drawn after sky and water, before everything that stands here (moon and stars stay)
  const veil = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { k: { value: 0 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform float k;void main(){gl_FragColor=vec4(.035,.022,.13,k);}' })); veil.frustumCulled = false; veil.renderOrder = -5; veil.visible = false; scene.add(veil);
  let dim = 1;
  return { sky, bay, line, cats, boats, look: { ...REDMOON_LOOK, bloom: .42, ao: .5, rays: 0 }, SEA, EDGE,
    light: { sky: '#b9a8ff', ground: '#a05a6a', fill: 1.55, key: '#ffd2a0', strength: 2.1, from: [4.2, 6.2, -5.4], rim: '#ff6a4a', rimFrom: [.139, .33, .95] },
    applause: k => line.set(k), dim(k) { dim = 1 - .75 * k; veil.visible = k > .01; veil.material.uniforms.k.value = .72 * k; ground.userData.u.dimK.value = 1 - .3 * k; ground.userData.u.warmK.value = 1 - .85 * k; for (const s of spots) s.material.opacity = .5 * dim; },
    update(t, dt, cam) { sky.root.visible = true; /* the land hides it when nobody looks up */ sky.update(t, cam); bay.update(t); ground.userData.u.time.value = t; line.update(t, dt, dim); for (const b of boats) { b.o.position.y = b.y + .05 * Math.sin(t * .8 + b.r); b.o.rotation.z = .03 * Math.sin(t * .7 + b.r); } },
    dispose() { if (own) sky.root.removeFromParent(); else { kept?.add(sky.root); sky.root.visible = seen; } bay.root.geometry.dispose(); bay.root.material.dispose(); ground.material.dispose(); ground.geometry.dispose(); veil.geometry.dispose(); veil.material.dispose(); } };
}
