// A NIGHT BEACH, the room the Lighthouse Crab is tried out in (?bossTest=lighthouseCrab, js/zones/crabBeach.js). His place in the world is not
// chosen yet: he only needs flat ground and ZONE.crabRoom (js/data/lighthouseCrab.js), nothing in here.
//   crabBeach   sand with ripples and tide lines, the sea with its foam, dunes with grass, rocks, driftwood, stars and a moon low over the water
import * as THREE from 'three';
import { mulberry32, toonOf } from '../core.js';
import { merged } from '../boss/oneMesh.js';
import { NOISE } from '../fx/lookKit.js';
import { CRAB_LOOK } from '../data/lighthouseCrab.js';

const S = CRAB_LOOK.sand, C = h => new THREE.Color(h), SIZE = 56;
// how far a place is from the water: under 0 = sea. The bay is north and bends down the west side
export const shoreAt = (x, z) => Math.min(z + 19.4 + 1.5 * Math.sin(x * .16 + .6) + .6 * Math.sin(x * .41), x + 25 + 2.2 * Math.sin(z * .13 + 1) + .5 * Math.sin(z * .37));
const SHORE_GLSL = 'float shore(vec2 p){ return min(p.y+19.4+1.5*sin(p.x*.16+.6)+.6*sin(p.x*.41),p.x+25.+2.2*sin(p.y*.13+1.)+.5*sin(p.y*.37)); }';
const dune = (x, z) => { const out = Math.max(0, Math.max(x - 19, z - 20.5)), back = shoreAt(x, z); return out <= 0 || back < 2 ? 0 : Math.min(3.2, out * .42) * (.75 + .25 * Math.sin(x * .5 + z * .34)) * Math.min(1, (back - 2) / 4); };

// the sand, painted once: broad brush strokes, wind ripples, two tide lines with shells and weed, wet and dark toward the water
function paintSand() {
  const N = 2048, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), R = mulberry32(19), px = N / SIZE, X = v => (v + SIZE / 2) * px, W = p => p / px - SIZE / 2;
  g.fillStyle = S.mid; g.fillRect(0, 0, N, N);
  for (let i = 0; i < 2600; i++) { const x = R() * N, y = R() * N, big = 14 + R() * 70, k = R(); g.globalAlpha = .05 + R() * .10; g.fillStyle = k < .42 ? S.light : k < .8 ? S.dark : '#d79fa0'; g.save(); g.translate(x, y); g.rotate(-.25 + R() * .5); g.beginPath(); g.ellipse(0, 0, big, big * (.16 + R() * .22), 0, 0, 7); g.fill(); g.restore(); }
  // ripples: a dark hollow with a light crest under it, in soft fields
  for (let f = 0; f < 46; f++) { const cx = R() * N, cy = R() * N, a = -.35 + R() * .5, wide = 90 + R() * 170, rows = 5 + Math.floor(R() * 7); g.save(); g.translate(cx, cy); g.rotate(a); for (let r = 0; r < rows; r++) { const y = (r - rows / 2) * 15, w = wide * Math.sqrt(Math.max(.05, 1 - ((r - rows / 2) / rows * 2) ** 2)); for (const [o, col, l, al] of [[0, S.dark, 4.4, .30], [4.6, S.light, 3.6, .46]]) { g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = l; g.lineCap = 'round'; g.beginPath(); for (let q = 0; q <= 14; q++) { const x = (q / 7 - 1) * w; g[q ? 'lineTo' : 'moveTo'](x, y + o + 4.5 * Math.sin(q * .9 + r * 1.3 + f)); } g.stroke(); } } g.restore(); }
  // toward the water: wet and dark, with a soft edge of its own
  const im = g.getImageData(0, 0, N, N), d = im.data, wet = C(S.wet).convertLinearToSRGB(), ink = C(S.ink).convertLinearToSRGB(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const q = shoreAt(W(x), W(y)); if (q > 6.5) continue; const wob = .5 * Math.sin(x * .021 + y * .013) + .3 * Math.sin(x * .05), k = Math.max(0, Math.min(1, (3.4 + wob - q) / 1.0)) * .66 + Math.max(0, Math.min(1, (.4 - q) / 2)) * .3, i = (y * N + x) * 4; if (k <= 0) continue; const m = q < -.5 ? ink : wet; d[i] += (m.r * 255 - d[i]) * k; d[i + 1] += (m.g * 255 - d[i + 1]) * k; d[i + 2] += (m.b * 255 - d[i + 2]) * k; } g.putImageData(im, 0, 0);
  // two tide lines: weed, shells, foam bubbles
  for (const [far, n] of [[4.3, 300], [7.6, 110]]) for (let i = 0; i < n; i++) { let x = -26 + R() * 50, z = -18 + R() * 40; for (let j = 0; j < 14; j++) { const e = shoreAt(x, z) - far - .5 * Math.sin(x * .8 + z * .6), gx = shoreAt(x + .1, z) - shoreAt(x - .1, z), gz = shoreAt(x, z + .1) - shoreAt(x, z - .1), l = Math.hypot(gx, gz) || 1; x -= e * gx / l; z -= e * gz / l; } x += (R() - .5) * .5; z += (R() - .5) * .5; const k = R(); g.globalAlpha = .55 + R() * .4; g.save(); g.translate(X(x), X(z)); g.rotate(R() * 6.3); if (k < .5) { const b = -9 + R() * 18, l = 13 + R() * 12; for (const [o, col, w] of [[2.5, S.ink, 5.5], [0, R() < .6 ? '#3b7d6c' : '#6a4a86', 5], [-1, R() < .6 ? '#66b08a' : '#9a74b4', 1.6]]) { g.fillStyle = col; g.beginPath(); g.moveTo(-l, o); g.quadraticCurveTo(0, b + o - w, l, o); g.quadraticCurveTo(0, b + o + w, -l, o); g.fill(); } } else { g.fillStyle = S.ink; g.beginPath(); g.ellipse(1.5, 2.5, 7, 5, 0, 0, 7); g.fill(); g.fillStyle = k < .72 ? '#fff0ea' : k < .88 ? '#f2a9b4' : '#ffd9a0'; g.beginPath(); g.ellipse(0, 0, 6.5, 4.6, 0, 0, 7); g.fill(); g.globalAlpha *= .5; g.strokeStyle = '#a8647c'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-5, 0); g.lineTo(5, 0); g.moveTo(-3, -3); g.lineTo(4, 3); g.stroke(); } g.restore(); }
  // pebbles, starfish
  for (let i = 0; i < 520; i++) { const x = R() * N, y = R() * N, r = 2 + R() * 4.5; if (shoreAt(W(x), W(y)) < .6) continue; g.globalAlpha = .75; g.fillStyle = S.ink; g.beginPath(); g.ellipse(x + 1, y + 2, r * 1.2, r, 0, 0, 7); g.fill(); g.fillStyle = R() < .5 ? S.dark : S.light; g.beginPath(); g.ellipse(x, y, r, r * .8, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 15; i++) { const x = X(-18 + R() * 38), y = X(-15 + R() * 36), r = 11 + R() * 9, a = R() * 6; g.globalAlpha = .95; for (const [o, k, col] of [[3, 1.12, S.ink], [0, 1, i % 3 ? '#ee6f8e' : '#ff9a5c'], [-1, .55, i % 3 ? '#ffb3c4' : '#ffd19b']]) { g.fillStyle = col; g.beginPath(); for (let j = 0; j < 10; j++) { const q = a + j * .6283, l = r * k * (j % 2 ? .42 : 1); g[j ? 'lineTo' : 'moveTo'](x + Math.cos(q) * l, y + o + Math.sin(q) * l); } g.closePath(); g.lineJoin = 'round'; g.lineWidth = 5 * k; g.strokeStyle = col; g.stroke(); g.fill(); } } g.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const lumpy = (r, seed, sx, sy, sz) => { const g = new THREE.IcosahedronGeometry(r, 2), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(), k = 1 + .22 * Math.sin(n.x * 3.1 + seed) * Math.sin(n.y * 2.7 + seed * 1.7) + .13 * Math.sin(n.z * 6 + seed * 2.3) + .06 * Math.sin(n.x * 11 + n.y * 9 + seed); v.multiplyScalar(k); p.setXYZ(i, v.x * sx, Math.max(-.2, v.y) * sy, v.z * sz); } g.computeVertexNormals(); return g; };

export const CRAB_BEACH_KIT = {
  crabBeach(ctx) {
    const { scene } = ctx, R = mulberry32(7), add = m => { scene.add(m); return m; }, paint = toonOf(new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: .9 }));
    // ---------- ground ----------
    const n = 84, g = new THREE.PlaneGeometry(SIZE, SIZE, n, n).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, dune(p.getX(i), p.getZ(i))); g.computeVertexNormals();
    const sand = add(new THREE.Mesh(g, toonOf(new THREE.MeshStandardMaterial({ map: paintSand(), roughness: 1 })))); sand.receiveShadow = true;
    const far = add(new THREE.Mesh(new THREE.RingGeometry(SIZE / 2 - 1, 120, 48, 1).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: S.dark }))); far.position.y = -.06;
    // ---------- the sea: runs up the sand and back, foam lace, a road of moonlight ----------
    const U = { t: { value: 0 }, deep: { value: C('#141a5c') }, mid: { value: C('#2b57a8') }, shallow: { value: C('#59c6cf') }, foam: { value: C('#f3f4ff') }, moon: { value: C('#ffe9c9') } };
    const sea = add(new THREE.Mesh(new THREE.PlaneGeometry(320, 240, 1, 1).rotateX(-Math.PI / 2).translate(-20, 0, -70), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: 'varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 p; uniform float t; uniform vec3 deep,mid,shallow,foam,moon; ${NOISE} ${SHORE_GLSL}
        void main(){ float run=.95*sin(t*.55+p.x*.05)+.35*sin(t*.93+p.y*.07), d=-(shore(p)-run-.45*(n(p*.7+t*.1)-.5)-.16*(n(p*2.6)-.5)); if(d<-.02) discard;
          float w1=n(p*vec2(.32,.55)+vec2(t*.10,-t*.22)), w2=n(p*vec2(.9,1.6)+vec2(-t*.2,t*.3)), lace=abs(n(p*1.2+t*.18)-n(p*1.2-t*.15+9.));
          vec3 c=mix(shallow,mid,smoothstep(.4,5.5,d+w1)); c=mix(c,deep,smoothstep(4.,24.,d+w1*5.)); c=mix(c,c*1.35+.03,smoothstep(.56,.70,w2)*.55); c=mix(c,mix(shallow,foam,.4),smoothstep(.055,.0,lace)*smoothstep(9.,.5,d)*.75);
          float lip=smoothstep(.0,.05,d)*smoothstep(.62,.20,d+.35*(n(p*3.4+t*.5)-.5)), roll=smoothstep(.30,.02,abs(d-2.6-1.2*sin(t*.55+1.2+p.x*.05)+.9*(n(p*.9+t*.2)-.5)))*smoothstep(.30,.62,n(p*1.7-t*.3)); c=mix(c,foam,clamp(lip+roll*.85,0.,1.));
          float road=smoothstep(9.+(-p.y-20.)*.25,0.,abs(p.x+6.-(p.y+20.)*.72))*smoothstep(-20.,-34.,p.y), gl=smoothstep(.60,.74,n(vec2(p.x*.55,p.y*2.6+t*1.1))); c=mix(c,moon,road*gl*.85); float a=smoothstep(-.02,.05,d)*mix(.62,1.,smoothstep(.2,3.5,d)); a=max(a,lip*.96); gl_FragColor=vec4(c,a);
          #include <colorspace_fragment>
        }` }))); sea.position.y = .035; sea.renderOrder = -8;
    // ---------- rocks, driftwood, grass: each one draw ----------
    const tone = (lo, mi, hi, h) => { const a = C(lo), b = C(mi), d = C(hi), o = new THREE.Color(); return (x, y, z) => { const k = y / h + .16 * Math.sin(x * 7 + z * 5) + .1 * Math.sin(z * 13); o.copy(a).lerp(b, Math.max(0, Math.min(1, k * 1.9))).lerp(d, Math.max(0, Math.min(1, (k - .55) * 2.4))); return o.toArray(); }; };
    const stones = [], put = (x, z, r, sx, sy, sz, turn, solid = true) => { stones.push([lumpy(r, x * 3 + z, sx, sy, sz), tone('#2c2a5c', '#5d5a8f', '#b3a7cf', r * sy), new THREE.Matrix4().makeRotationY(turn).setPosition(x, dune(x, z) - .12, z)]); if (solid) ctx.circles.push({ x, z, r: r * (sx + sz) / 2 * .95 }); };
    for (const [x, z, r, sx, sy, sz, a] of [[20.2, -14.8, 2.5, 1.2, 1.25, 1, .4], [22.6, -11.2, 1.7, 1, .9, 1.1, 1.2], [18.4, -17.6, 1.3, 1.1, .7, 1, 2], [-21.4, 13.5, 2.0, 1, 1.0, 1.2, .9], [-19.6, 16.6, 1.2, 1.2, .8, 1, 2.2], [21.6, 6.8, 1.5, 1, .8, 1.2, .3], [-23.4, -20.5, 2.6, 1.3, 1.1, 1, .8], [-17.5, -23.5, 1.5, 1, .7, 1, 2.6], [4, -27.5, 1.9, 1.4, .8, 1, 1.1], [9, -30, 2.7, 1.1, 1.3, 1, .2], [30, -27, 4.2, 1.2, 1.6, 1, .5], [-9, -31, 1.4, 1.2, .8, 1, .1], [-38, -34, 6, 1.4, 1.5, 1, .3]]) put(x, z, r, sx, sy, sz, a);
    for (let i = 0; i < 26; i++) { const [x, z] = [[20, -13], [-20, 14.5], [21, 7], [16, 19]][i % 4], a = R() * 6.3, d = 1.8 + R() * 2.4; put(x + Math.sin(a) * d, z + Math.cos(a) * d, .22 + R() * .34, 1, .7, 1.1, a, false); }
    const rocks = add(new THREE.Mesh(merged(stones.map(([a, b, c]) => [a, b, c])), paint)); rocks.castShadow = rocks.receiveShadow = true;
    const logs = []; const log = (x, z, len, r, turn, up = 0) => { const q = new THREE.CylinderGeometry(r * .72, r, len, 9, 6).rotateZ(Math.PI / 2), v = q.attributes.position; for (let i = 0; i < v.count; i++) { const u = v.getX(i) / len; v.setY(i, v.getY(i) + .35 * r * Math.sin(u * 7 + x)); v.setZ(i, v.getZ(i) + .8 * r * Math.sin(u * 4 + z)); } q.computeVertexNormals(); logs.push([q, tone('#5d4a72', '#a78f9f', '#ecd9cf', r * 1.3), new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(0, turn, up)).setPosition(x, r * .7 + dune(x, z), z)]); const k = Math.ceil(len / (r * 2)); for (let i = 0; i < k; i++) { const u = (i / (k - 1 || 1) - .5) * (len - r); ctx.circles.push({ x: x + Math.cos(turn) * u, z: z - Math.sin(turn) * u, r: r * 1.05 }); } };
    log(15.8, 17.8, 5.4, .42, .35); log(18.2, 16.6, 2.6, .26, -.7, .28); log(-17.6, 18.6, 4.4, .36, -.45); log(19.4, -3.0, 3.2, .30, 1.35);
    const wood = add(new THREE.Mesh(merged(logs), paint)); wood.castShadow = wood.receiveShadow = true;
    const blades = [], leaf = new THREE.PlaneGeometry(.10, 1, 1, 4).translate(0, .5, 0), lp = leaf.attributes.position; for (let i = 0; i < lp.count; i++) { const y = lp.getY(i); lp.setX(i, lp.getX(i) * (1 - y * .85)); lp.setZ(i, .42 * y * y); }
    const M = 1500, tuft = new THREE.InstancedMesh(leaf, new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide }), M), o = new THREE.Object3D(), k1 = C('#2c6a78'), k2 = C('#79b48c'), k3 = C('#d8cf9c'), kc = new THREE.Color(); let used = 0;
    for (let i = 0; i < 118 && used < M; i++) { let x = -16 + R() * 42, z = -16 + R() * 42; if (Math.max(x - 19.4, z - 20.8) < 0 || shoreAt(x, z) < 6) continue; for (let j = 0; j < 16 && used < M; j++) { const a = R() * 6.3, d = R() * .55; o.position.set(x + Math.sin(a) * d, dune(x, z) - .05, z + Math.cos(a) * d); o.rotation.set(-.1 + R() * .3, a, 0, 'YXZ'); o.scale.set(1 + R(), .55 + R() * .75, 1); o.updateMatrix(); tuft.setMatrixAt(used, o.matrix); tuft.setColorAt(used++, kc.copy(k1).lerp(k2, R()).lerp(k3, R() ** 3 * .8)); } }
    tuft.count = used; tuft.receiveShadow = true; add(tuft); void blades;
    // ---------- the sky, for the low camera of his scenes: stars, a big moon over the water ----------
    const sN = 420, sp = new Float32Array(sN * 3), sc = new Float32Array(sN * 3); for (let i = 0; i < sN; i++) { const a = R() * 6.283, h = .05 + R() * 1.3; sp.set([Math.sin(a) * Math.cos(h) * 380, Math.sin(h) * 380, Math.cos(a) * Math.cos(h) * 380], i * 3); const k = .45 + R() * .75; sc.set(R() < .3 ? [k, k * .82, k * .7] : [k * .8, k * .9, k], i * 3); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 3)); const stars = add(new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.6, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false, transparent: true }))); stars.renderOrder = -9; stars.frustumCulled = false;
    const moon = add(new THREE.Mesh(new THREE.PlaneGeometry(150, 150), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: {}, vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 q; ${NOISE} void main(){ float r=length(q), disc=smoothstep(.262,.250,r), sea=smoothstep(.45,.62,n(q*9.+3.))*.5+smoothstep(.5,.65,n(q*21.))*.25; vec3 c=mix(vec3(1.,.93,.80),vec3(.84,.74,.80),sea); c*=1.-.18*smoothstep(.1,.26,length(q-vec2(-.06,.06))); float glow=pow(max(0.,1.-r),3.)*.55, ring=smoothstep(.05,.0,abs(r-.42))*.06; float a=max(disc,glow+ring); gl_FragColor=vec4(mix(vec3(.80,.72,1.),c,disc),a);
        #include <colorspace_fragment>
      }` }))); moon.position.set(-196, 78, -262); moon.lookAt(0, 6, 0); moon.renderOrder = -9; moon.frustumCulled = false;
    ctx.handles.crabBeach = t => { U.t.value = t; };
  },
};
