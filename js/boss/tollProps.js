// THE TOLLKEEPER'S PROPS: the parts of his fight that belong to the room.
//   stones    round toll stones that stay dry when the tide comes: real high ground (they lift whoever stands on them, js/world.js `raised`)
//   columns   one beside every stone, with a real collider: carved toll posts of the same stone, brass bands, a chain and shells.
//             All stones are drawn together, and so are all columns (js/boss/oneMesh.js)
//   tide      the water: runs in from the walls, rises, waits, runs off. `level` 0 = dry, 1 = as high as it gets
//   chain     the loop of anchor chain he throws
// Where they stand: ZONE.tollRoom ({ stones: [[x, z]], columns: [[x, z]] }) when the room has its own places, else TOLL_ROOM in
// js/data/tollkeeper.js. Rules live in js/boss/tollkeeper.js; colors in TOLL_LOOK (js/data/tollkeeper.js).
import * as THREE from 'three';
import { toonOf } from '../core.js';
import { herd, merged } from './oneMesh.js';
import { NOISE } from '../fx/lookKit.js';
import { TOLL_LOOK as LOOK } from '../data/tollkeeper.js';

const toon = (c, map, tinted) => toonOf(new THREE.MeshStandardMaterial({ color: map ? '#ffffff' : c, map: map || null, roughness: .85, emissive: c, emissiveIntensity: .12, vertexColors: !!tinted }));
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
  // everything else in one picture (1024 x 1024). Rows from the top: shaft of a column (512), side of a stone (128), brass band (128), plain white (rest)
  const side = sheet(1024, 1024, (g, w) => {
    const row = (y, h, f) => { g.save(); g.beginPath(); g.rect(0, y, w, h); g.clip(); g.translate(0, y); f(h); g.restore(); }, blobs = (n, y0, y1, k = 1) => { for (let i = 0; i < n; i++) { const y = y0 + (y1 - y0) * R() ** .6; g.globalAlpha = .8; g.fillStyle = R() < .5 ? C.moss : C.mossLight; g.beginPath(); g.ellipse(R() * w, y, (4 + R() * 12) * k, (3 + R() * 8) * k, 0, 0, 7); g.fill(); } g.globalAlpha = 1; };
    const wave = (n, y, r, lw) => { for (const [dy, c, l] of [[.10, C.ink, 1.9], [0, C.brass, 1], [-.07, C.gleam, .32]]) { g.strokeStyle = c; g.lineWidth = lw * l; g.lineCap = 'round'; for (let i = 0; i < n; i++) { g.save(); g.translate((i + .5) * w / n, y + dy * r); g.beginPath(); for (let j = 0; j <= 30; j++) { const u = j / 30, q = u * 5.4, rr = r * (1 - u * .82); g[j ? 'lineTo' : 'moveTo'](r * .5 - Math.cos(q) * rr, -Math.sin(q) * rr); } g.stroke(); g.beginPath(); g.moveTo(-w / n / 2, r * .62); g.quadraticCurveTo(-w / n * .3, r, -r * .5, 0); g.stroke(); g.restore(); } } };
    row(0, 512, h => {   // eight carved panels between raised ribs, waves near the top, dark and mossy at the foot
      g.fillStyle = C.mid; g.fillRect(0, 0, w, h); speck(g, w, h, 420);
      for (let i = 0; i < 8; i++) { const x = i * 128; const q = g.createLinearGradient(x, 0, x + 128, 0); q.addColorStop(0, C.light); q.addColorStop(.10, C.light + '88'); q.addColorStop(.17, C.ink); q.addColorStop(.22, C.dark + 'cc'); q.addColorStop(.55, C.mid + '00'); q.addColorStop(.80, C.light + '66'); q.addColorStop(.86, C.ink); q.addColorStop(.92, C.light); q.addColorStop(1, C.light); g.fillStyle = q; g.fillRect(x, 0, 128, h); }
      for (const y of [150, 330]) { g.fillStyle = C.ink; g.fillRect(0, y, w, 8); g.globalAlpha = .7; g.fillStyle = C.light; g.fillRect(0, y + 8, w, 5); g.globalAlpha = 1; }
      wave(8, 84, 34, 9);
      for (let i = 0; i < 9; i++) { let x = R() * w, y = R() * 260; g.strokeStyle = C.ink; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (R() - .5) * 40; y += 18 + R() * 24; g.lineTo(x, y); } g.stroke(); }
      const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, C.light + '55'); l.addColorStop(.25, C.light + '00'); l.addColorStop(.6, C.wet + '22'); l.addColorStop(1, C.wet + 'dd'); g.fillStyle = l; g.fillRect(0, 0, w, h); blobs(150, 330, 520); blobs(26, 0, 40, .8);
    });
    row(512, 128, h => {   // the side of a toll stone
      g.fillStyle = C.mid; g.fillRect(0, 0, w, h); speck(g, w, h, 160); const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, C.light + 'cc'); l.addColorStop(.12, C.light + '00'); l.addColorStop(.55, C.dark + '66'); l.addColorStop(1, C.wet); g.fillStyle = l; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 16; i++) { const x = i * 64 + (R() - .5) * 14; g.fillStyle = C.ink; g.fillRect(x, 0, 6, h); g.globalAlpha = .7; g.fillStyle = C.light; g.fillRect(x + 6, 0, 3, h); g.globalAlpha = 1; } blobs(120, 66, 128, .8);
    });
    row(640, 128, h => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, C.old); l.addColorStop(.16, C.gleam); l.addColorStop(.42, C.brass); l.addColorStop(.86, C.old); l.addColorStop(1, C.ink); g.fillStyle = l; g.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { g.globalAlpha = .5; g.fillStyle = C.verdigris; g.beginPath(); g.ellipse(R() * w, h * (.4 + R() * .6), 8 + R() * 26, 4 + R() * 14, 0, 0, 7); g.fill(); } g.globalAlpha = 1; for (let i = 0; i < 16; i++) { g.fillStyle = C.ink; g.beginPath(); g.arc(i * 64 + 32, 62, 13, 0, 7); g.fill(); g.fillStyle = C.gleam; g.beginPath(); g.arc(i * 64 + 30, 58, 8, 0, 7); g.fill(); } });
    row(768, 256, h => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      // the broken top of a column (left quarter): rings of the stone, cracks from the middle, moss on one side
      g.save(); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); g.fillStyle = C.mid; g.fillRect(0, 0, 256, 256); speck(g, 256, 256, 130); for (const [r, c, l] of [[118, C.light, 14], [104, C.ink, 5], [74, C.dark, 10], [40, C.dark, 7]]) { g.strokeStyle = c; g.lineWidth = l; g.globalAlpha = c === C.dark ? .5 : .9; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, q = r * (1 + .06 * Math.sin(a * 5 + r)); g.lineTo(128 + Math.cos(a) * q, 128 + Math.sin(a) * q); } g.stroke(); } g.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { let a = i * 1.05 + R() * .5, r = 6; g.strokeStyle = C.ink; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 128); for (let j = 0; j < 5; j++) { r += 16 + R() * 14; a += (R() - .5) * .5; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.stroke(); }
      for (let i = 0; i < 34; i++) { const a = 2.2 + R() * 2.6, r = 60 + R() * 66; g.globalAlpha = .85; g.fillStyle = R() < .5 ? C.moss : C.mossLight; g.beginPath(); g.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 5 + R() * 13, 4 + R() * 8, 0, 0, 7); g.fill(); } g.globalAlpha = 1; g.restore(); });
  });
  side.wrapS = THREE.RepeatWrapping; return faces = { top, side };
}

// where the rows of that picture are: [u0, v0, u1, v1]
const AT = { shaft: [0, .503, 1, .998], side: [0, .378, 1, .498], brass: [0, .253, 1, .372], plain: [.4, .05, .6, .2], head: [.004, .004, .246, .246] };
const M4 = (x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));

// a toll post: 1 m to its widest (the plinth), 3.5 m high
function columnShape() {
  const W = '#ffffff', C = LOOK.stone, parts = [], cyl = (r1, r0, h, y, n, uv, open = true) => parts.push([new THREE.CylinderGeometry(r1, r0, h, n, 1, open).translate(0, y + h / 2, 0), W, null, uv]);
  const lid = (r, y, n) => parts.push([new THREE.CylinderGeometry(r, r, .001, n).translate(0, y, 0), C.light, null, AT.plain]);
  cyl(.96, 1.02, .34, 0, 8, AT.side); lid(.96, .34, 8); cyl(.80, .86, .20, .34, 8, AT.side); lid(.80, .54, 8);
  cyl(.60, .66, 2.3, .54, 16, AT.shaft); cyl(.72, .72, .17, .60, 16, AT.brass); cyl(.70, .66, .17, 2.52, 16, AT.brass);
  // the head: broken off at a slant, light stone inside
  const top = new THREE.CylinderGeometry(.60, .60, .55, 16, 1).translate(0, 3.11, 0), p = top.attributes.position, uv = top.attributes.uv, nn = top.attributes.normal; for (let i = 0; i < p.count; i++) if (nn.getY(i) < .5) uv.setXY(i, .5 + .46 * Math.sin(uv.getX(i) * 6.283), .5 + .46 * Math.cos(uv.getX(i) * 6.283)); else uv.setXY(i, .5 + p.getX(i) * .72, .5 - p.getZ(i) * .72);
   for (let i = 0; i < p.count; i++) if (p.getY(i) > 3.2) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 3.12 + x * .42 + .12 * Math.sin(Math.atan2(x, z) * 5)); } top.computeVertexNormals(); parts.push([top, W, null, AT.head]);
  // an old chain slung round the shaft, shells and weed at the foot
  const link = new THREE.TorusGeometry(.095, .034, 5, 9).scale(1, 1.4, 1); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; parts.push([link, i % 5 ? LOOK.chain.iron : LOOK.chain.rust, M4(Math.sin(a) * .70, 1.62 + .26 * Math.sin(a + .8), Math.cos(a) * .70, 1, 1, 1, i % 2 ? 1.57 : 0, a + 1.57, 1.57 + .25 * Math.cos(a + .8)), AT.plain]); }
  const shell = new THREE.SphereGeometry(.1, 7, 5); for (let i = 0; i < 26; i++) { const a = i * 2.4, y = .58 + (i % 9) * .13 * (i % 2 ? 1 : 2); parts.push([shell, i % 4 ? C.shell : C.light, M4(Math.sin(a) * .67, y, Math.cos(a) * .67, .7 + (i % 4) * .22), AT.plain]); }
  const weed = new THREE.ConeGeometry(.09, .62, 4).translate(0, .31, 0).scale(1, 1, .35); for (let i = 0; i < 13; i++) { const a = i * 1.7; parts.push([weed, i % 3 ? C.moss : C.mossLight, M4(Math.sin(a) * .82, .50, Math.cos(a) * .82, 1, .7 + (i % 4) * .3, 1, .22, a, .3 * Math.sin(i * 5)), AT.plain]); }
  return merged(parts);
}

export function tollProps({ scene, groundY, circles, raised, burst, sfx, room, K }) {
  const T = K.tide, A = K.arena, columns = [], pose = new THREE.Object3D(), tint = new THREE.Color(...LOOK.water.bright), dust = new THREE.Color(.9, .85, 1);
  const stones = [], spots = room();
  let water = null, chain = null, built = false, y0 = 0, posts = null, bits = null;   // y0 = the floor of the room

  // ---------- the toll stones ----------
  function build() {
    if (built) return; built = true; y0 = groundY(...spots.columns[0]) - .02; const P = paintFaces(), R = T.stoneRadiusM, H = T.stoneHeightM, WH = '#ffffff', C = LOOK.stone, paint = toon(C.mid, P.side, true), n = spots.stones.length;
    const wall = (r1, r0, h, y) => [new THREE.CylinderGeometry(r1, r0, h, 48, 1, true).translate(0, y + h / 2, 0), WH, null, AT.side], ledge = new THREE.RingGeometry(R - .02, R + .50, 48).rotateX(-Math.PI / 2).translate(0, H * .46, 0), shell = new THREE.SphereGeometry(.09, 7, 5);
    { const u = ledge.attributes.uv, p = ledge.attributes.position; for (let i = 0; i < u.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), r = (Math.hypot(p.getX(i), p.getZ(i)) - R) / .5; u.setXY(i, a / 6.2832 + .5, .95 - .25 * r); } }
    const rock = merged([wall(R, R + .12, H, 0), [new THREE.TorusGeometry(R - .02, .07, 8, 56).rotateX(Math.PI / 2).translate(0, H - .03, 0), WH, null, AT.side], wall(R + .50, R + .62, H * .46, 0), [ledge, WH, null, AT.side],
      ...Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, low = i % 3; return [shell, C.shell, M4(Math.sin(a) * (R + (low ? .56 : .07)), low ? .05 + (i % 5) * .05 : H * .5 + (i % 4) * .06, Math.cos(a) * (R + (low ? .56 : .07)), .6 + (i % 4) * .28), AT.plain]; })]);
    const rocks = herd(scene, rock, paint, n, .03), caps = herd(scene, new THREE.CircleGeometry(R, 56).rotateX(-Math.PI / 2).translate(0, H, 0), toon(C.mid, P.top), n, 0); caps.body.castShadow = false;
    spots.stones.forEach(([x, z], j) => {
      const m = M4(x, groundY(x, z) - .02, z, 1, 1, 1, 0, Math.atan2(A.x - x, A.z - z)); rocks.put(j, m); caps.put(j, m);
      const up = { x, z, r: R + .5, h: H, edge: .55 }; raised.push(up); stones.push({ x, z, r: R, h: H, up });
    }); rocks.done(); caps.done();
    posts = herd(scene, columnShape(), paint, spots.columns.length, .03); bits = herd(scene, new THREE.DodecahedronGeometry(.3, 0), toon('#8d86b4'), spots.columns.length * 9, .02); for (const m of bits.all) m.visible = false;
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
    m.renderOrder = -.5; m.visible = false; m.position.set(A.x, 0, A.z); scene.add(m);   // order: over the painted floor (-1), before every other see-through thing, so sparks and stars over the water are not painted over
    for (const v of isles) if (v.w) { v.x -= A.x; v.y -= A.z; } water = { m, u: m.material.uniforms, isles, goal: 0, level: 0, speed: 1, ringAge: 9, t: 0 };
    // ---------- the thrown chain ----------
    // old iron like the chains around his chest: brown, darker inside, worn bright on the outside, rust in patches
    const ci = new THREE.Color(LOOK.chain.iron), cr = new THREE.Color(LOOK.chain.rust), cd = new THREE.Color(LOOK.chain.dark), cw = new THREE.Color(LOOK.chain.worn), mix = new THREE.Color();
    const paintLink = (x, y, z) => { const r = Math.hypot(x, y / 1.45), out = (r - .19) / .072, spot = Math.sin(x * 41 + z * 23) * Math.sin(y * 29 + 1.7); mix.copy(ci).lerp(cr, spot > .15 ? .8 : 0).lerp(cd, Math.max(0, -out) * .75).lerp(cw, Math.max(0, out - .35) * .7); return mix.toArray(); };
    const link = merged([[new THREE.TorusGeometry(.19, .072, 8, 14).scale(1, 1.45, 1), paintLink]]), ironPaint = toonOf(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .85, emissive: LOOK.chain.iron, emissiveIntensity: .10, vertexColors: true })), a = herd(scene, link, ironPaint, 64, .022), b = herd(scene, link, ironPaint, 18, .022), show = v => { for (const m of [...a.all, ...b.all]) m.visible = v; };
    show(false); chain = { links: a.body, loop: b.body, inks: [a.line, b.line], all: [...a.all, ...b.all], show, q: new THREE.Object3D() };
  }
  // ---------- the columns: they come up out of the floor, and break into pieces ----------
  function columnsUp() {
    spots.columns.forEach(([x, z], i) => { if (columns.some(c => !c.gone && c.spot === i)) return; const c = { x, z, r: T.columnRadiusM, spot: i, y: groundY(x, z) - .02, turn: i * 2.1 + .4, t: 0, rise: .9 + i * .12, gone: false }; c.collider = { x, z, r: c.r }; circles.push(c.collider); columns.push(c); burst(x, .4, z, tint, 14); sfx('land'); });
  }
  function crumble(c) {
    if (!c || c.gone) return; c.gone = true; c.t = 0; const i = circles.indexOf(c.collider); if (i >= 0) circles.splice(i, 1);
    burst(c.x, 1.2, c.z, dust, 26); burst(c.x, 2.4, c.z, tint, 14); sfx('shatter');
  }
  const SIZE = T.columnRadiusM / .86, TALL = 3.5 * SIZE;
  function moveColumns(dt) {
    if (!posts) return; let moved = false, flying = false;
    for (let i = columns.length - 1; i >= 0; i--) {
      const c = columns[i]; c.t += dt;
      if (!c.gone) { if (c.up) continue; const u = Math.min(1, c.t / c.rise), e = 1 - (1 - u) ** 3; pose.position.set(c.x, c.y - TALL * (1 - e), c.z); pose.rotation.set(.025 * Math.sin(c.t * 40) * (1 - u), c.turn, 0); pose.scale.setScalar(SIZE); pose.updateMatrix(); posts.put(c.spot, pose.matrix); c.up = u >= 1; moved = true; continue; }
      if (!c.broke) { c.broke = true; posts.hide(c.spot); moved = true; }
      flying = true; for (let j = 0; j < 9; j++) { const a = j * 2.4 + c.turn, v = 1.6 + (j % 4) * .8, h0 = .3 + j * .36, up = 2.4 + (j % 3) * 1.3, y = Math.max(.12, h0 + up * c.t - 8.5 * c.t * c.t), k = 1 - Math.max(0, (c.t - 1.1) / .6); pose.position.set(c.x + Math.sin(a) * v * Math.min(c.t, .85), c.y + y, c.z + Math.cos(a) * v * Math.min(c.t, .85)); pose.rotation.set(j + c.t * (y > .13 ? 6 : 0), j * 2 + a, 0); pose.scale.setScalar(Math.max(0, k) * (.8 + (j % 3) * .45)); pose.updateMatrix(); bits.put(c.spot * 9 + j, pose.matrix); }
      if (c.t > 1.7) { for (let j = 0; j < 9; j++) bits.hide(c.spot * 9 + j); columns.splice(i, 1); }
    }
    if (moved) posts.done(); if (flying) bits.done(); if (bits.body.visible !== flying) for (const m of bits.all) m.visible = flying;
  }

  // goal: how high the water goes (0 to 1), seconds until it is there
  function tide(goal, seconds) { if (!water) return; water.goal = goal; water.speed = Math.abs(goal - water.level) / Math.max(.05, seconds); }
  function ringAt(x, z) { if (!water) return; water.u.ring.value.set(x - A.x, z - A.z, 0, 1); water.ringAge = 0; }
  // the chain from his hand to a place, with its loop there. wrap = a column it is slung around
  const v = new THREE.Vector3(), Z = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3();
  function placeChain(hand, end, slack, time, wrap = 0) {
    if (!chain) return; const { links, loop, q } = chain; chain.show(true); const len = hand.distanceTo(end), n = Math.min(64, Math.max(4, Math.round(len / .36)));
    links.count = chain.inks[0].count = n; const at = u => { v.lerpVectors(hand, end, u); const w = Math.sin(u * Math.PI); v.y += -slack * w + slack * .35 * Math.sin(u * 9 - time * 13) * w; const s = slack * .5 * Math.sin(u * 7 + time * 11) * w; v.x += s * (end.z - hand.z) / (len + .1); v.z -= s * (end.x - hand.x) / (len + .1); return v; };
    for (let i = 0; i < n; i++) { const u = (i + .5) / n; at(Math.min(1, u + .01)); d.copy(v); at(u); q.position.copy(v); d.sub(v).normalize(); q.quaternion.setFromUnitVectors(Z, d); q.rotateY(i % 2 ? Math.PI / 2 : 0); q.scale.setScalar(1); q.updateMatrix(); links.setMatrixAt(i, q.matrix); }
    const r = wrap || .86, m = loop.count;   /* links leaning, not standing: a round loop from above */ for (let i = 0; i < m; i++) { const a = i / m * 6.283; q.position.set(end.x + Math.sin(a) * r, end.y + (wrap ? .22 * Math.sin(a * 2) : .05 * Math.sin(a + time * 9)), end.z + Math.cos(a) * r); q.quaternion.setFromUnitVectors(Z, d.set(Math.cos(a), 0, -Math.sin(a))); q.rotateY(i % 2 ? 1.05 : .25); q.scale.setScalar(r * 6.283 / m / .40); q.updateMatrix(); loop.setMatrixAt(i, q.matrix); }
    links.instanceMatrix.needsUpdate = loop.instanceMatrix.needsUpdate = true;
  }
  function stowChain() { chain?.show(false); }

  function update(dt, feet = []) {
    moveColumns(dt); if (!water) return; const w = water, u = w.u; w.t += dt; const d_ = w.goal - w.level; w.level += Math.sign(d_) * Math.min(Math.abs(d_), w.speed * dt);
    w.m.visible = w.level > .004; if (!w.m.visible) return;
    u.t.value = w.t; u.level.value = w.level; u.reach.value = Math.min(1.06, w.level / T.ankle * 1.06); w.m.position.y = y0 + .012 + T.waterHeightM * Math.max(0, w.level - .06);
    if (w.ringAge < 3) { w.ringAge += dt; u.ring.value.z = w.ringAge * 9; u.ring.value.w = Math.max(0, 1 - w.ringAge / 2.2); }
    for (let i = 0; i < 3; i++) { const f = feet[i]; if (f && !isDry(f.x, f.z)) u.feet.value[i].set(f.x - A.x, f.z - A.z, 1); else u.feet.value[i].z = 0; }
    columns.forEach((c, i) => { const s = w.isles[4 + (i % 8)]; if (c.gone) s.w = 0; else s.set(c.x - A.x, c.z - A.z, c.r + .34, 1); }); for (let i = columns.length; i < 8; i++) w.isles[4 + i].w = 0;
  }
  const isDry = (x, z) => stones.some(s => Math.hypot(s.x - x, s.z - z) < s.r + .28);
  const inRoom = (x, z) => Math.abs(x - A.x) < A.half && Math.abs(z - A.z) < A.half;
  // under the loading screen: build it all and let everything be drawn once. Returns what puts it away again
  function warm() {
    build(); const all = [water.m, ...bits.all, ...chain.all]; for (const m of all) { m.visible = true; m.userData.cull = m.frustumCulled; m.frustumCulled = false; }
    pose.position.set(A.x, y0 - 40, A.z); pose.scale.setScalar(.01); pose.updateMatrix(); for (const h of [posts, bits]) { h.put(0, pose.matrix); h.done(); } chain.links.setMatrixAt(0, pose.matrix); chain.loop.setMatrixAt(0, pose.matrix);
    return () => { for (const m of all) { m.visible = false; m.frustumCulled = m.userData.cull; } posts.hide(0); bits.hide(0); posts.done(); };
  }
  function clear() { for (const c of columns) { const i = circles.indexOf(c.collider); if (i >= 0) circles.splice(i, 1); posts.hide(c.spot); } columns.length = 0; posts?.done(); if (bits) for (const m of bits.all) m.visible = false; stowChain(); if (water) { water.goal = water.level = 0; water.m.visible = false; water.ringAge = 9; water.u.ring.value.w = 0; } }
  return { build, warm, stones, columns, columnsUp, crumble, tide, ringAt, placeChain, stowChain, isDry, inRoom, get level() { return water ? water.level : 0; }, update, clear, get mesh() { return water?.m; } };
}
