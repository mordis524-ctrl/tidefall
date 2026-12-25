// WHAT THE BIG CLAW DOES TO THE BEACH: the shadow that says where it comes down, the sand that flies, the hole it leaves, the stars, the coins.
//   mark(x, z, r, k)      k = 0 .. 1 how close the blow is, null = away      slam(x, z)     hole(x, z) / fill()     puff(x, y, z, size, n)
import * as T from 'three';
import { toonOf } from '../core.js';
import { createPaint } from '../fx/paintKit.js';

const SAND = [[.62, .33, .22], [1.02, .80, .52]], SPRAY = [[.20, .66, .72], [.92, 1.12, 1.10]], GOLD = [[.85, .42, .05], [1.5, 1.05, .32]];
const plain = m => { m.userData.painted = m.userData.ol = true; m.frustumCulled = false; return m; };

export function createSand({ scene, groundY, addFx, G }) {
  const paint = createPaint({ addFx, groundY }), { sin, cos, random, min, max } = Math;
  // ---- the danger mark: a claw's shadow that grows darker and smaller while the ring closes ----
  const markM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, t: { value: 0 }, hot: { value: new T.Color('#ff4a34') }, rim: { value: new T.Color('#fff0c8') } },
    vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform float k,t;uniform vec3 hot,rim;varying vec2 q;void main(){float r=length(q)*1.18,a=atan(q.y,q.x),px=fwidth(r)*1.4;
      float disc=smoothstep(1.,1.-px,r),edge=smoothstep(px*2.+.030,.030,abs(r-.955)),ink=smoothstep(px*2.+.055,.050,abs(r-.955));
      float teeth=smoothstep(.0,.10,sin(a*18.+t*1.6))*smoothstep(.80,.83,r)*smoothstep(.915,.89,r);                      // short strokes that turn, like the edge of a coin
      float fill=smoothstep(k+.02,k-.02,r),front=smoothstep(.055,.0,abs(r-k))*step(.03,k);float beat=.5+.5*sin(t*(7.+16.*k));
      // the shadow of the claw itself: two fingers with a gap, sharper the closer it is
      vec2 p=q*mix(.80,1.25,k);float soft=mix(.34,.05,k),palm=length((p-vec2(0.,-.24))*vec2(1.,1.18))-.42;vec2 f=vec2(abs(p.x+.04)-.27,p.y-.26);float fing=length(vec2(f.x+.30*f.y*f.y,f.y*.52))-.17;float claw=smoothstep(soft,-soft*.4,min(palm,fing));
      vec3 c=mix(hot,hot*vec3(1.,.72,.5),fill*.4);float al=disc*(.17+.27*fill+.08*beat*k)+teeth*.55;c=mix(c,vec3(.16,.03,.14),claw*.8*disc);al=max(al,claw*disc*mix(.28,.72,k));
      c=mix(c,vec3(.22,.02,.10),ink);al=max(al,ink*.75);c=mix(c,mix(hot,rim,.35+.4*beat*k),max(edge,front*.9));al=max(al,max(edge,front*.8));gl_FragColor=vec4(c,al);
      #include <colorspace_fragment>
    }` }), mark = plain(new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), markM)); mark.visible = false; mark.renderOrder = 4; scene.add(mark);
  // ---- the hole: cracks that run out, a ring of thrown-up sand ----
  const hole = new T.Group(); hole.visible = false; scene.add(hole); let left = 0, open = false;
  hole.add(plain(new T.Mesh(new T.PlaneGeometry(5.4, 5.4).rotateX(-Math.PI / 2).translate(0, .05, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){float r=length(q),a=atan(q.y,q.x);float pit=smoothstep(.27,.18,r+.03*n(q*14.)),wob=a+.55*(n(q*5.)-.5)+.25*(n(q*13.)-.5),w=abs(fract(wob*1.4324)-.5)*r*2.2,len=.55+.42*n(vec2(floor(wob*1.4324),3.));
        float line=smoothstep(.030*(1.-r/len)+.004,.0,w-.006)*step(r,len)*step(.16,r),shade=smoothstep(.62,.20,r)*.30;vec3 c=mix(vec3(.62,.36,.33),vec3(.30,.14,.24),max(line,pit));gl_FragColor=vec4(c,max(max(line*.85,pit*.9),shade));
        #include <colorspace_fragment>
      }` }))));
  { const m = toonOf(new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })), geo = new T.IcosahedronGeometry(1, 3), P = geo.attributes.position, c = new Float32Array(P.count * 3), lo = new T.Color('#c98a72'), hi = new T.Color('#ffe2b0'), k = new T.Color(); for (let i = 0; i < P.count; i++) { const y = P.getY(i), f = 1 + .10 * sin(P.getX(i) * 7) * cos(P.getZ(i) * 6); P.setXYZ(i, P.getX(i) * f, y * f, P.getZ(i) * f); k.lerpColors(lo, hi, y * .5 + .5).toArray(c, i * 3); } geo.setAttribute('color', new T.BufferAttribute(c, 3)); geo.computeVertexNormals();
    const N = 15, heap = new T.InstancedMesh(geo, m, N), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(); for (let i = 0; i < N; i++) { const a = i / N * 6.283 + .2 * sin(i * 5), r = .74 + .20 * sin(i * 4.1), s = .20 + .13 * ((i * .618) % 1); M.compose(new T.Vector3(sin(a) * r, .0, cos(a) * r), Q.setFromEuler(E.set(0, a + .4 * sin(i), 0)), new T.Vector3(s * 1.5, s * .85, s * 1.05)); heap.setMatrixAt(i, M); } heap.castShadow = heap.receiveShadow = true; heap.userData.painted = true; hole.add(heap); }
  let stars = null;
  const api = {
    mark(x, z, r, k) { mark.visible = k != null; if (k == null) return; mark.position.set(x, groundY(x, z) + .08, z); mark.scale.setScalar(r * 1.18); markM.uniforms.k.value = k; markM.uniforms.t.value = G.t; },
    hole(x, z) { hole.visible = open = true; hole.position.set(x, groundY(x, z), z); hole.scale.setScalar(.2); }, fill() { open = false; left = 2.5; },
    // round puffs that roll outward and thin out
    puff(x, y, z, size = 1, n = 7, colors = SAND) { const m = Math.round(n * 1.6), list = Array.from({ length: m }, (_, i) => { const a = i / m * 6.283 + random(), v = (.35 + 1.0 * random()) * size; return [sin(a) * v, .45 * size * random() ** 2, cos(a) * v, .16 + .20 * random(), random() * 6, .7 + .3 * random()]; }); paint.pieces(m, .5 + .16 * size, (put, k) => { for (const [a, b, c, s, w, l] of list) { const q = min(1, k / l), o = 1 - (1 - q) ** 3, r = min(.62, size * s) * (.55 + .75 * o) * (1 - q ** 3); put('puff', x + a * o, y + r * .3 + b * o, z + c * o, r, r, colors, { rot: w + q }); } }); },
    // the blow: a crown of sand, clods that fall back, a ring that runs out over the beach
    slam(x, z, size = 1) { const y = groundY(x, z); paint.floor({ x, z }, 'burst', SAND, 3.1 * size, .55); paint.floor({ x, z }, 'ripples', [[.55, .26, .20], [1.0, .74, .48]], 3.6 * size, .7, { strength: .32 });
      const crown = Array.from({ length: 18 }, (_, i) => [i / 18 * 6.283 + .2 * random(), .75 + .5 * random()]), clods = Array.from({ length: 22 }, () => { const a = random() * 6.283, v = 1.6 + 3 * random(); return [sin(a) * v, 3.4 + 3.6 * random(), cos(a) * v, .10 + .12 * random(), random() * 6]; });
      paint.pieces(40, .85, (put, k, t) => { const o = 1 - (1 - k) ** 2.6; for (const [a, s] of crown) { const r = (.6 + 1.7 * o) * size, h = (1.45 * s * sin(min(1, k * 1.5) * 1.9)) * size; if (h > .02) put('drop', x + sin(a) * r, y + h * .42, z + cos(a) * r, 1.0 * size * s * (1 - .3 * k) * (1 - k ** 4), max(.05, h * 1.2) * (1 - k ** 4), SAND, { ax: [sin(a) * .5, 1, cos(a) * .5], a: 1 }); } for (const [a, b, c, s, w] of clods) { const h = b * t - 7.5 * t * t; if (h > -.1) put('puff', x + a * t, y + .1 + h, z + c * t, s * 2, s * 2, SAND, { rot: w + t * 4, a: min(1, (1 - k) * 4) }); } });
      api.puff(x, y, z, 1.9 * size, 12); },
    // sea water that runs off him
    drip(p, r = 1.1, n = 10) { const list = Array.from({ length: n }, () => { const a = random() * 6.283; return [p.x + sin(a) * r, p.y + random() * .8, p.z + cos(a) * r, random() * .35, .09 + .09 * random()]; }); paint.pieces(n, .95, (put, k, t) => { for (const [x, y, z, wait, s] of list) { const u = t - wait; if (u < 0) continue; const h = y - 5.5 * u * u; if (h > groundY(x, z)) put('drop', x, h, z, s, s * (1.6 + 3 * u), SPRAY, { ax: [0, 1, 0], a: .95 }); } }); },
    splash(x, z, size = 1, y = null) { const Y = y ?? max(groundY(x, z), -1.2), list = Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.283, v = 1 + 1.6 * random(); return [sin(a) * v, 3.2 + 3 * random(), cos(a) * v, .16 + .16 * random()]; }); paint.pieces(26, 1, (put, k, t) => { for (const [a, b, c, s] of list) { const h = (b * t - 6.2 * t * t) * size; if (h > -.2) put('drop', x + a * t * size, Y + h, z + c * t * size, s * size, s * size * 1.9, SPRAY, { ax: [a, b - 12.4 * t, c], a: min(1, (1 - k) * 3) }); } }); api.puff(x, Y, z, 1.3 * size, 9, SPRAY); },
    // what he had hidden in his barrel
    coins(p, n = 24) { const list = Array.from({ length: n }, () => { const a = random() * 6.283, v = 1.2 + 2.4 * random(); return [sin(a) * v, 4 + 3 * random(), cos(a) * v, random() * 6]; }); paint.pieces(n, 1.3, (put, k, t) => { for (const [a, b, c, w] of list) { const x = p.x + a * t, z = p.z + c * t, h = max(groundY(x, z) + .1, p.y + b * t - 7 * t * t); put('gem', x, h, z, .05 + .19 * Math.abs(cos(w + t * 9)), .24, GOLD, { a: min(1, (1 - k) * 4) }); } }); },
    stars(x, y, z) { if (stars) { stars.at = [x, y, z]; stars.left = .12; return; } const me = stars = { at: [x, y, z], left: .12 }; paint.pieces(5, 99, (put, k, t, dt, f) => { me.left -= dt; if (me.left < 0) { f.life = Math.min(f.life, 0); if (stars === me) stars = null; return; } const [a, b, c] = me.at; for (let i = 0; i < 5; i++) { const u = t * 3.2 + i * 1.257; put(i % 2 ? 'dizzy' : 'star', a + cos(u) * 1.25, b + .14 * sin(u * 2), c + sin(u) * .75, .55, .55, GOLD, { rot: t * 2 + i }); } }); },
    update(dt) { if (!hole.visible) return; const h = hole.scale.x; if (open) hole.scale.setScalar(h + (1 - h) * (1 - Math.exp(-dt * 16))); else if ((left -= dt) < 0) { hole.scale.setScalar(max(.01, h - dt * 2)); if (h < .1) hole.visible = false; } },
  };
  return api;
}

// a little heap of sand, thrown up by something that stuck itself into the beach: grainy, steep around the hole, gone at its edge. Painted in the
// colors of the beach, with the sun from the island's side.
const heapPaint = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, toneMapped: false });
export function heap(seed = 0, size = .62) {
  const A = 64, R = 22, xyz = [], rgb = [], idx = [], c = new T.Color(), lo = new T.Color('#c98d84'), mid = new T.Color('#eebf92'), hi = new T.Color('#ffe6bd'), hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + seed * 17.3) * 43758.5; return s - Math.floor(s); };
  const lump = a => 1 + .16 * Math.sin(a * 3 + seed * 2.1) + .10 * Math.sin(a * 5 + seed) + .05 * Math.sin(a * 11 + seed * 3);
  const h = (x, z) => { const a = Math.atan2(x, z), q = Math.hypot(x / 1.35, z) / size / lump(a); return .30 * size * Math.exp(-(((q - .22) / .30) ** 2)) * (1 + .25 * Math.sin(a * 4 + seed)) + .012 * Math.sin(x * 31 + seed) * Math.sin(z * 27); };
  for (let i = 0; i <= R; i++) for (let k = 0; k < A; k++) { const q = i / R * 1.05, a = k / A * 6.2832, x = Math.sin(a) * q * size * 1.35 * lump(a), z = Math.cos(a) * q * size * lump(a), y = h(x, z), e = .02, nx = h(x - e, z) - h(x + e, z), nz = h(x, z - e) - h(x, z + e), l = .56 + 5.2 * nx + 3.2 * nz + (hash(i, k) - .5) * .16 - .22 * Math.exp(-((q / .16) ** 2));
    c.copy(lo).lerp(mid, Math.min(1, Math.max(0, l * 2))).lerp(hi, Math.min(1, Math.max(0, l * 1.7 - .85))); xyz.push(x, y + .012, z); rgb.push(c.r, c.g, c.b, Math.min(1, Math.max(0, (1.0 - q) * 2.4))); if (i < R) { const p = i * A + k, n = i * A + (k + 1) % A; idx.push(p, p + A, n, n, p + A, n + A); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(xyz, 3)); g.setAttribute('color', new T.Float32BufferAttribute(rgb, 4)); g.setIndex(idx); const m = new T.Mesh(g, heapPaint); m.userData.painted = m.userData.ol = true; m.renderOrder = -1; return m;
}
