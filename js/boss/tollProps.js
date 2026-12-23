// THE TOLLKEEPER'S PROPS: the parts of his fight that belong to the room.
//   stones    round toll stones that stay dry when the tide comes: real high ground (they lift whoever stands on them, js/world.js `raised`)
//   columns   one beside every stone, with a real collider (the Captain's barnacle columns, js/boss/captainProps.js)
//   tide      the water: runs in from the walls, rises, waits, runs off. `level` 0 = dry, 1 = as high as it gets
//   chain     the loop of anchor chain he throws
// Where they stand: ZONE.tollRoom ({ stones: [[x, z]], columns: [[x, z]] }) when the room has its own places, else TOLL_ROOM in
// js/data/tollkeeper.js. Rules live in js/boss/tollkeeper.js; colors in TOLL_LOOK (js/data/tollkeeper.js).
import * as THREE from 'three';
import { toonOf, outline } from '../core.js';
import { captainProps } from './captainProps.js';
import { TOLL_LOOK as LOOK } from '../data/tollkeeper.js';

const toon = (c, map) => toonOf(new THREE.MeshStandardMaterial({ color: map ? '#ffffff' : c, map: map || null, roughness: .85, emissive: c, emissiveIntensity: .12 }));
const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}`;

// ---------- the pictures on the stones, painted once ----------
let faces = null;
function paintFaces() {
  if (faces) return faces; let seed = 5; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, C = LOOK.stone;
  const sheet = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const speck = (g, w, h, k) => { for (let i = 0; i < k; i++) { g.globalAlpha = .05 + R() * .12; g.fillStyle = R() < .5 ? C.light : C.dark; g.beginPath(); g.ellipse(R() * w, R() * h, 2 + R() * 16, 2 + R() * 9, R() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; };
  const top = sheet(1024, 1024, (g, S) => {
    const m = S / 2; g.translate(m, m); g.fillStyle = C.mid; g.fillRect(-m, -m, S, S); g.translate(-m, -m); speck(g, S, S, 520); g.translate(m, m);
    const ring = (r, w, c, a = 1) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.globalAlpha = 1; };
    // twelve slabs around a round middle, each its own shade, cut apart by dark joints with a bright worn edge
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, b = a + .5236; g.globalAlpha = .10 + R() * .22; g.fillStyle = i % 2 ? C.light : C.dark; g.beginPath(); g.arc(0, 0, 492, a, b); g.arc(0, 0, 268, b, a, true); g.fill(); g.globalAlpha = 1;
      for (const [o, c, w] of [[0, C.ink, 9], [.013, C.light, 4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(Math.cos(a + o) * 270, Math.sin(a + o) * 270); g.lineTo(Math.cos(a + o) * 490, Math.sin(a + o) * 490); g.stroke(); } }
    ring(268, 11, C.ink); ring(259, 5, C.light, .8); ring(495, 26, C.dark, .8); ring(478, 5, C.light, .9);
    // a band of carved waves with old brass laid into it
    for (const [dy, c, w] of [[4, C.ink, 15], [0, C.brass, 8], [-3, C.gleam, 2.5]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * 6.283); g.translate(0, -378 + dy); g.beginPath(); for (let j = 0; j <= 34; j++) { const u = j / 34, q = u * 5.4, r = 44 * (1 - u * .82); g[j ? 'lineTo' : 'moveTo'](26 - Math.cos(q) * r, -Math.sin(q) * r + 8); } g.stroke(); g.beginPath(); g.moveTo(-96, 30); g.quadraticCurveTo(-60, 46, -20, 8); g.stroke(); g.restore(); } }
    // the coin in the middle: a bell
    g.fillStyle = C.ink; g.beginPath(); g.arc(0, 6, 206, 0, 7); g.fill(); const q = g.createRadialGradient(-60, -80, 20, 0, 0, 220); q.addColorStop(0, C.gleam); q.addColorStop(.5, C.brass); q.addColorStop(1, C.old); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 200, 0, 7); g.fill(); ring(176, 7, C.old); ring(170, 3, C.gleam);
    const bell = () => { g.beginPath(); g.moveTo(-112, 84); g.quadraticCurveTo(-74, 58, -68, -8); g.quadraticCurveTo(-62, -96, 0, -98); g.quadraticCurveTo(62, -96, 68, -8); g.quadraticCurveTo(74, 58, 112, 84); g.closePath(); }; g.save(); g.translate(0, 8); g.fillStyle = C.verdigris; g.strokeStyle = C.ink; g.lineWidth = 12; bell(); g.stroke(); g.fill(); g.beginPath(); g.arc(0, 102, 20, 0, 7); g.stroke(); g.fill(); g.strokeStyle = C.gleam; g.lineWidth = 6; g.beginPath(); g.moveTo(-84, 54); g.lineTo(84, 54); g.moveTo(-60, -40); g.lineTo(60, -40); g.stroke(); g.restore();
    // weather: cracks, moss from the rim
    for (let i = 0; i < 9; i++) { let a = R() * 6.28, r = 490, x = Math.cos(a) * r, y = Math.sin(a) * r; g.strokeStyle = C.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { r -= 24 + R() * 26; a += (R() - .5) * .13; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.lineWidth *= .8; } g.stroke(); }
    for (let i = 0; i < 190; i++) { const a = R() * 6.28, r = 500 - R() ** 2 * 110; g.globalAlpha = .55 + R() * .4; g.fillStyle = R() < .5 ? C.moss : C.mossLight; g.beginPath(); g.ellipse(Math.cos(a) * r, Math.sin(a) * r, 5 + R() * 20, 4 + R() * 9, a + 1.57, 0, 7); g.fill(); } g.globalAlpha = 1;
  });
  const side = sheet(1024, 128, (g, w, h) => {
    g.fillStyle = C.mid; g.fillRect(0, 0, w, h); speck(g, w, h, 160); const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, C.light + 'cc'); l.addColorStop(.12, C.light + '00'); l.addColorStop(.55, C.dark + '66'); l.addColorStop(1, C.wet); g.fillStyle = l; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 16; i++) { const x = i * 64 + (R() - .5) * 14; g.fillStyle = C.ink; g.fillRect(x, 0, 6, h); g.globalAlpha = .7; g.fillStyle = C.light; g.fillRect(x + 6, 0, 3, h); g.globalAlpha = 1; }
    for (let i = 0; i < 120; i++) { const y = h - R() ** 1.6 * 70; g.globalAlpha = .8; g.fillStyle = R() < .3 ? C.shell : R() < .5 ? C.moss : C.mossLight; g.beginPath(); g.ellipse(R() * w, y, 4 + R() * 9, 3 + R() * 6, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
  });
  side.wrapS = THREE.RepeatWrapping; return faces = { top, side };
}

export function tollProps({ scene, groundY, circles, raised, burst, sfx, room, K }) {
  const own = captainProps({ scene, groundY, circles, burst, sfx, makeAnchor: () => new THREE.Group() }), T = K.tide, A = K.arena;
  const stones = [], spots = room();
  let water = null, chain = null, built = false, y0 = 0;   // y0 = the floor of the room

  // ---------- the toll stones ----------
  function build() {
    if (built) return; built = true; y0 = groundY(...spots.columns[0]) - .02; const P = paintFaces(), R = T.stoneRadiusM, H = T.stoneHeightM, mt = toon(LOOK.stone.mid, P.top), ms = toon(LOOK.stone.mid, P.side), shell = toon(LOOK.stone.shell);
    const body = new THREE.CylinderGeometry(R, R + .12, H, 48, 1, true).translate(0, H / 2, 0), lip = new THREE.TorusGeometry(R - .02, .07, 8, 56).rotateX(Math.PI / 2).translate(0, H - .03, 0), step = new THREE.CylinderGeometry(R + .50, R + .62, H * .46, 48, 1, true).translate(0, H * .23, 0), ledge = new THREE.RingGeometry(R - .02, R + .50, 48).rotateX(-Math.PI / 2).translate(0, H * .46, 0), cap = new THREE.CircleGeometry(R, 56).rotateX(-Math.PI / 2).translate(0, H, 0);
    { const u = ledge.attributes.uv, p = ledge.attributes.position; for (let i = 0; i < u.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), r = (Math.hypot(p.getX(i), p.getZ(i)) - R) / .5; u.setXY(i, a / 6.2832 + .5, .95 - .25 * r); } }
    spots.stones.forEach(([x, z], j) => {
      const g = new THREE.Group(), y = groundY(x, z) - .02; for (const [geo, m] of [[body, ms], [lip, ms], [step, ms], [ledge, ms], [cap, mt]]) { const o = new THREE.Mesh(geo, m); o.receiveShadow = true; o.castShadow = geo === body || geo === step; g.add(o); }
      const barn = new THREE.InstancedMesh(new THREE.SphereGeometry(.09, 7, 5), shell, 26), q = new THREE.Object3D(); for (let i = 0; i < 26; i++) { const a = i * 2.4 + j, low = i % 3; q.position.set(Math.sin(a) * (R + (low ? .56 : .07)), low ? .05 + (i % 5) * .05 : H * .5 + (i % 4) * .06, Math.cos(a) * (R + (low ? .56 : .07))); q.scale.set(1, .7, 1).multiplyScalar(.6 + (i % 4) * .28); q.updateMatrix(); barn.setMatrixAt(i, q.matrix); } g.add(barn);
      g.position.set(x, y, z); g.rotation.y = Math.atan2(A.x - x, A.z - z); outline(g, .03); scene.add(g);
      const up = { x, z, r: R + .5, h: H, edge: .55 }; raised.push(up); stones.push({ x, z, r: R, g, up });
    });
    // ---------- the water ----------
    const isles = Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, 0)); stones.forEach((s, i) => isles[i].set(s.x, s.z, R + .56, 1));
    const W = LOOK.water, c = v => new THREE.Color(...v), m = new THREE.Mesh(new THREE.PlaneGeometry(A.half * 2 + 3, A.half * 2 + 3).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false,
      uniforms: { t: { value: 0 }, level: { value: 0 }, reach: { value: 0 }, halfW: { value: A.half }, isles: { value: isles }, ring: { value: new THREE.Vector4(0, 0, -99, 0) }, feet: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] }, deep: { value: c(W.deep) }, mid: { value: c(W.mid) }, bright: { value: c(W.bright) }, foam: { value: c(W.foam) } },
      vertexShader: `varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 p; uniform float t,level,reach,halfW; uniform vec4 isles[12],ring; uniform vec3 feet[3]; uniform vec3 deep,mid,bright,foam; ${NOISE}
        void main(){
          vec2 q=p+vec2(n(p*.5+t*.25),n(p*.5-t*.22))*1.1; float wall=halfW+.6-max(abs(p.x),abs(p.y)), edge=wall+1.5*(n(p*.42)-.5)+.5*(n(p*1.7+t*.3)-.5);
          // it runs in from the walls: everything nearer to the middle than the front is still dry
          float front=reach*(halfW+3.)-edge; if(front<0.) discard;
          float swell=n(q*.55+vec2(t*.35,-t*.25)), a1=n(q*1.25+vec2(t*.5,t*.32)), a2=n(q*1.25-vec2(t*.42,-t*.36)+7.); float net=1.-abs(a1-a2)*4.2, fine=n(q*4.6+vec2(-t*.9,t*.7));
          vec3 c=mix(deep,mid,smoothstep(.22,.8,swell*.72+.28*level)); c=mix(c,bright,smoothstep(.70,.96,net)*(.34+.3*swell)); c=mix(c,foam,smoothstep(.93,1.,net)*smoothstep(.52,.72,fine)*.8);
          float lap=1.-smoothstep(.10,.85,front+.45*(fine-.5)); float d=9.;
          for(int i=0;i<12;i++){ if(isles[i].w<.5) continue; d=min(d,length(p-isles[i].xy)-isles[i].z); }
          float shore=smoothstep(.36,.05,d+.24*(n(p*3.4+t*.6)-.5)+.07*sin(t*2.2+p.x)); float second=smoothstep(.07,.02,abs(d-.62-.10*sin(t*1.7)+.22*(n(p*2.1-t*.4)-.5)))*.55; lap=max(lap,max(shore,second)*step(-.2,d));
          for(int i=0;i<3;i++){ float f=length(p-feet[i].xy), w=fract(t*.8+float(i)*.4); lap=max(lap,feet[i].z*smoothstep(.09,.03,abs(f-.45-w*1.5))*(1.-w)*.9); }
          float rr=length(p-ring.xy)-ring.z; float hump=ring.w*exp(-rr*rr*1.1); c=mix(c,bright*1.1,clamp(hump,0.,1.)*.75); lap=max(lap,ring.w*smoothstep(.34,.10,abs(rr-.25+.4*(fine-.5))));
          c=mix(c,foam,clamp(lap,0.,1.)); float al=mix(.50,.88,smoothstep(0.,1.,level))+.10*swell; al=max(al,lap*.96); al*=smoothstep(0.,.10,front)*smoothstep(0.,.9,wall+.4*(fine-.5)); gl_FragColor=vec4(c,clamp(al,0.,1.));
          #include <colorspace_fragment>
        }` }));
    m.renderOrder = 1; m.visible = false; m.position.set(A.x, 0, A.z); scene.add(m);
    for (const v of isles) if (v.w) { v.x -= A.x; v.y -= A.z; } water = { m, u: m.material.uniforms, isles, goal: 0, level: 0, speed: 1, ringAge: 9, t: 0 };
    // ---------- the thrown chain ----------
    const iron = toon(LOOK.chain.iron), rust = toon(LOOK.chain.rust), link = new THREE.TorusGeometry(.17, .062, 8, 14).scale(1, 1.45, 1), links = new THREE.InstancedMesh(link, iron, 64), loop = new THREE.InstancedMesh(link, rust, 14); links.castShadow = loop.castShadow = true; links.frustumCulled = loop.frustumCulled = false; scene.add(links, loop); links.visible = loop.visible = false; chain = { links, loop, q: new THREE.Object3D() };
  }
  const columnsUp = () => { for (const [i, [x, z]] of spots.columns.entries()) if (!own.columns.some(c => !c.gone && Math.hypot(c.x - x, c.z - z) < .5)) { const c = own.column(x, z, T.columnRadiusM, .9 + i * .12); c.spot = i; } };

  // goal: how high the water goes (0 to 1), seconds until it is there
  function tide(goal, seconds) { if (!water) return; water.goal = goal; water.speed = Math.abs(goal - water.level) / Math.max(.05, seconds); }
  function ringAt(x, z) { if (!water) return; water.u.ring.value.set(x - A.x, z - A.z, 0, 1); water.ringAge = 0; }
  // the chain from his hand to a place, with its loop there. wrap = a column it is slung around
  const v = new THREE.Vector3(), Z = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  function placeChain(hand, end, slack, time, wrap = 0) {
    if (!chain) return; const { links, loop, q } = chain; links.visible = loop.visible = true; const len = hand.distanceTo(end), n = Math.min(64, Math.max(4, Math.round(len / .36)));
    links.count = n; const at = u => { v.lerpVectors(hand, end, u); const w = Math.sin(u * Math.PI); v.y += -slack * w + slack * .35 * Math.sin(u * 9 - time * 13) * w; const s = slack * .5 * Math.sin(u * 7 + time * 11) * w; v.x += s * (end.z - hand.z) / (len + .1); v.z -= s * (end.x - hand.x) / (len + .1); return v; };
    for (let i = 0; i < n; i++) { const u = (i + .5) / n; at(Math.min(1, u + .01)); d.copy(v); at(u); q.position.copy(v); d.sub(v).normalize(); q.quaternion.setFromUnitVectors(Z, d); q.rotateY(i % 2 ? Math.PI / 2 : 0); q.scale.setScalar(1); q.updateMatrix(); links.setMatrixAt(i, q.matrix); }
    const r = wrap || .62; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283; q.position.set(end.x + Math.sin(a) * r, end.y + (wrap ? .22 * Math.sin(a * 2) : .08 * Math.sin(a * 3 + time * 9)), end.z + Math.cos(a) * r); q.rotation.set(i % 2 ? Math.PI / 2 : 0, a + Math.PI / 2, Math.PI / 2, 'YXZ'); q.scale.setScalar(r / .62 * .95); q.updateMatrix(); loop.setMatrixAt(i, q.matrix); }
    links.instanceMatrix.needsUpdate = loop.instanceMatrix.needsUpdate = true;
  }
  function stowChain() { if (chain) chain.links.visible = chain.loop.visible = false; }

  function update(dt, feet = []) {
    own.update(dt); if (!water) return; const w = water, u = w.u; w.t += dt; const d_ = w.goal - w.level; w.level += Math.sign(d_) * Math.min(Math.abs(d_), w.speed * dt);
    w.m.visible = w.level > .004; if (!w.m.visible) return;
    u.t.value = w.t; u.level.value = w.level; u.reach.value = Math.min(1.06, w.level / T.ankle * 1.06); w.m.position.y = y0 + .012 + T.waterHeightM * Math.max(0, w.level - .06);
    if (w.ringAge < 3) { w.ringAge += dt; u.ring.value.z = w.ringAge * 9; u.ring.value.w = Math.max(0, 1 - w.ringAge / 2.2); }
    for (let i = 0; i < 3; i++) { const f = feet[i]; if (f && !isDry(f.x, f.z)) u.feet.value[i].set(f.x - A.x, f.z - A.z, 1); else u.feet.value[i].z = 0; }
    own.columns.forEach((c, i) => { const s = w.isles[4 + (i % 8)]; if (c.gone) s.w = 0; else s.set(c.x - A.x, c.z - A.z, c.r + .34, 1); }); for (let i = own.columns.length; i < 8; i++) w.isles[4 + i].w = 0;
  }
  const isDry = (x, z) => stones.some(s => Math.hypot(s.x - x, s.z - z) < s.r + .28);
  const inRoom = (x, z) => Math.abs(x - A.x) < A.half && Math.abs(z - A.z) < A.half;
  function clear() { own.clear(); stowChain(); if (water) { water.goal = water.level = 0; water.m.visible = false; water.ringAge = 9; water.u.ring.value.w = 0; } }
  return { build, stones, columns: own.columns, columnsUp, crumble: own.crumble, tide, ringAt, placeChain, stowChain, isDry, inRoom, get level() { return water ? water.level : 0; }, update, clear, get mesh() { return water?.m; } };
}
