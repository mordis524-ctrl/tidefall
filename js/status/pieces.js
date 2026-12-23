// STATUS LOOKS, part 2: the small things around a body: flames, bubbles, frost, stars, drops, sparks. ONE draw call for everybody together,
// plus one for all ice blocks and one for all glass shells (each only while somebody has one). Nobody has a status = nothing is drawn.
//   const pieces = createPieces(scene);
//   pieces.begin(dt, calm)  then for each body  pieces.show(kind, b)  /  pieces.ice(b)  /  pieces.shell(b, color)  then  pieces.end()
//   b = { x, y, z: feet, h: height, w: how wide compared with a person, head: Vector3 or null, hands: [Vector3], yaw, seed, age, few: 1 = all, .5 = half, slow }
//   pieces.shatter(b)   the ice breaks
// The shapes are painted in js/fx/paintAtlas.js, colors here are linear light [deep, bright].
import * as T from 'three';
import { picture } from '../fx/paintKit.js';
import { CELL, COLS, ROWS } from '../fx/paintAtlas.js';

const { sin, cos, PI, min, max } = Math, TAU = PI * 2, hump = x => sin(PI * min(1, max(0, x)));
const FIRE = [[.95, .07, .01], [1.55, .62, .05]], GREEN = [[.03, .4, .02], [.55, 1.35, .16]], ICE = [[.03, .3, .95], [.5, 1.05, 1.45]], SNOW = [[.1, .42, 1.05], [.75, 1.1, 1.35]], RIME = [[.02, .2, .8], [.28, .72, 1.15]], GOLD = [[.85, .3, .01], [1.55, 1.02, .16]], BLOOD = [[.42, 0, .02], [1.25, .1, .14]], WARM = [[.9, .3, .02], [1.5, .8, .2]];
const MOST = 900, LAY = [['at', 4], ['ax', 4], ['sz', 4], ['lo', 3], ['hi', 3], ['how', 1]];
const FLAT = 99;   // `how`: metres toward the camera (minus = behind the body), or FLAT = lying on the ground

function mesh(max) {
  const q = new T.PlaneGeometry(1, 1), g = new T.InstancedBufferGeometry(), A = {}; g.index = q.index; g.setAttribute('position', q.attributes.position);
  for (const [n, s] of LAY) { A[n] = new T.InstancedBufferAttribute(new Float32Array(max * s), s); A[n].setUsage(T.DynamicDrawUsage); g.setAttribute(n, A[n]); }
  g.instanceCount = 0;
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, uniforms: { map: { value: picture() } },
    blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendEquation: T.AddEquation,
    vertexShader: `attribute vec4 at,ax,sz;attribute vec3 lo,hi;attribute float how;varying vec2 u;varying vec3 a,b;varying vec2 m;
      void main(){a=lo;b=hi;m=vec2(at.w,sz.w);float c=sz.z,x=cos(ax.w),y=sin(ax.w);u=(vec2(mod(c,${COLS}.),${ROWS - 1}.-floor(c/${COLS}.))+position.xy*.985+.5)/vec2(${COLS}.,${ROWS}.);vec2 q=position.xy*sz.xy;q=vec2(q.x*x-q.y*y,q.x*y+q.y*x);
        if(how>50.){gl_Position=projectionMatrix*modelViewMatrix*vec4(at.xyz+vec3(q.x,0.,-q.y),1.);return;}
        vec4 p=modelViewMatrix*vec4(at.xyz,1.);
        if(dot(ax.xyz,ax.xyz)>.0001){vec3 d=mat3(modelViewMatrix)*normalize(ax.xyz),s=cross(d,normalize(-p.xyz));vec2 r=position.xy*sz.xy;p.xyz+=normalize(s+vec3(.0001,0.,0.))*r.x+d*r.y;}else p.xy+=q;
        gl_Position=projectionMatrix*p;vec4 n=projectionMatrix*(p+vec4(normalize(-p.xyz)*how,0.));gl_Position.z=n.z/n.w*gl_Position.w;}`,
    fragmentShader: `uniform sampler2D map;varying vec2 u;varying vec3 a,b;varying vec2 m;void main(){vec4 x=texture2D(map,u);float s=m.y>.5?x.a:x.r,v=x.a*m.x;if(v<.004)discard;
      vec3 c=s<.3?mix(a*.16,a,s/.3):s<.72?mix(a,b,(s-.3)/.42):mix(b,vec3(1.35),(s-.72)/.28);if(m.y>.5)c=mix(a,b,s);gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      gl_FragColor=vec4(gl_FragColor.rgb*v,v*(1.-m.y));}` }));
  m.frustumCulled = false; m.renderOrder = 6; m.visible = false; m.raycast = () => {}; m.userData.ol = m.userData.keep = true; return { m, g, A };
}

// A block of ice: a crooked crystal with flat faces, bright along its edges, so you see who is inside.
function iceShape() {
  const N = 7, rings = [[0, .66], [.42, .74], [1.5, .64], [1.98, .3]], pos = [], edge = [], P = (r, i) => { i %= N; const [y, q] = rings[r], w = (i + (r % 2) * .5) / N * TAU, k = q * (1 + .13 * sin(i * 2.7 + r * 1.9)); return [sin(w) * k + (r === 3 ? .08 : 0), y + (r ? .1 * sin(i * 3.1 + r) : 0), cos(w) * k * .92]; };
  for (let r = 0; r < 3; r++) for (let i = 0; i < N; i++) { const a = P(r, i), b = P(r, i + 1), c = P(r + 1, i), d = P(r + 1, i + 1); pos.push(...a, ...b, ...c, ...b, ...d, ...c);
    edge.push(1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1); }   // the line across each face (b to c) is left out
  for (let i = 0; i < N; i++) { pos.push(...P(3, i), ...P(3, i + 1), .1, 2.12, 0); edge.push(1, 0, 0, 0, 1, 0, 0, 0, 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('bary', new T.Float32BufferAttribute(edge, 3)); g.computeVertexNormals(); return g;
}
const crowd = (g, m, n) => { const o = new T.InstancedMesh(g, m, n); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); o.frustumCulled = false; o.visible = false; o.count = 0; o.raycast = () => {}; o.userData.ol = o.userData.keep = true; return o; };
const iceMesh = n => { const o = crowd(iceShape(), new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false,
  vertexShader: `attribute vec3 bary;varying vec3 e,n,v,p;void main(){e=bary;p=position;mat4 M=modelViewMatrix*instanceMatrix;vec4 q=M*vec4(position,1.);n=normalize(mat3(M)*normal);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;vec4 c=projectionMatrix*(q+vec4(v*.5,0.));gl_Position.z=c.z/c.w*gl_Position.w;}`,
  fragmentShader: `varying vec3 e,n,v,p;void main(){vec3 N=normalize(n);float f=pow(1.-abs(dot(N,normalize(v))),1.3),l=.5+.5*dot(N,normalize(vec3(-.45,.75,.5)));
      float w=min(e.x,min(e.y,e.z)),k=1.-smoothstep(.02,.085,w),s=fract(p.x*.55+p.y*.8+.35*l),band=smoothstep(.1,.16,s)*(1.-smoothstep(.27,.33,s))+.6*smoothstep(.4,.42,s)*(1.-smoothstep(.46,.48,s));
      float frost=smoothstep(.55,.0,p.y);vec3 c=mix(vec3(.02,.2,.72),vec3(.2,.66,1.12),l*.75+f*.4);c=mix(c,vec3(.8,1.02,1.12),clamp(k*.85+band*.45+frost*.4,0.,1.));
      gl_FragColor=vec4(c,clamp(.27+.26*f+.14*l*l+.6*k+.2*band+.22*frost,0.,.9));
      #include <colorspace_fragment>
    }` }), n); o.renderOrder = 7; return o; };
// A thin glass shell: clear in the middle, bright along the edge, with a window of light on its shoulder.
const shellMesh = n => { const o = crowd(new T.SphereGeometry(1, 28, 20), new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { t: { value: 0 } },
  vertexShader: `varying vec3 n,v,c,p;void main(){c=instanceColor;p=position;mat4 M=modelViewMatrix*instanceMatrix;vec4 q=M*vec4(position,1.);n=normalize(mat3(M)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}`,
  fragmentShader: `uniform float t;varying vec3 n,v,c,p;void main(){vec3 N=normalize(n);float d=abs(dot(N,normalize(v))),f=pow(1.-d,2.4),rim=smoothstep(.36,.2,d),line=smoothstep(.2,.13,d);
      float s1=smoothstep(.955,.975,dot(N,normalize(vec3(-.52,.5,.69)))),s2=smoothstep(.985,.992,dot(N,normalize(vec3(-.2,.68,.7)))),s=max(s1,s2);float sweep=smoothstep(.07,.0,abs(fract(p.y*.35+p.x*.12-t*.22)-.5))*.22;
      vec3 q=mix(c,vec3(1.25,1.4,1.4),max(s,line*.55+sweep));gl_FragColor=vec4(q,clamp(.07+.5*f+.5*rim+s*.75+sweep*.6,0.,.95));
      #include <colorspace_fragment>
    }` }), n); o.renderOrder = 6; return o; };

export function createPieces(scene) {
  const { m, g, A } = mesh(MOST), ice = iceMesh(24), shell = shellMesh(16), M = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), O = new T.Vector3(), UP = new T.Vector3(0, 1, 0), C = new T.Color(), broken = [];
  scene.add(m, ice, shell); let n = 0, t = 0, step = 0, calm = false;
  function put(name, x, y, z, w, h, [lo, hi], { rot = 0, ax = null, a = 1, glow = 0, how = .7 } = {}) {
    if (n >= MOST || a <= .01 || !(w > 0) || !(h > 0)) return;
    A.at.setXYZW(n, x, y, z, min(1, a)); A.ax.setXYZW(n, ax ? ax[0] : 0, ax ? ax[1] : 0, ax ? ax[2] : 0, rot); A.sz.setXYZW(n, w, h, CELL[name], glow); A.lo.setXYZ(n, ...lo); A.hi.setXYZ(n, ...hi); A.how.setX(n, how); n++;
  }
  // s = its size compared with a person (1.8 m); near / back = just in front of it, just behind it
  const DRAW = {
    flames(b, s, w) {
      const near = .75 * s, back = -.5 * s, up = min(1, b.age * 6), F = ['flameA', 'flameB', 'flameC'];
      put('glow', b.x, b.y + .9 * s, b.z, 2.5 * w, 2.9 * s, FIRE, { a: .5 * up, glow: 1, how: back });
      const lick = (i, x, y, z, size, how) => { const k = size * up * (.88 + .16 * sin(t * 15 + i * 2.1 + b.seed)); put(F[(i + step + (b.seed | 0)) % 3], b.x + x * w, b.y + y * s + k * .45, b.z + z * w, k * .8, k, FIRE, { how, a: 3 }); };
      lick(0, -.4, 1.18, 0, .92 * s, back); lick(1, .42, 1.2, 0, 1 * s, back); lick(2, .02, 1.5, -.05, .8 * s, back);   // shoulders and back
      lick(3, -.5, -.02, .1, .78 * s, near); lick(4, .5, 0, .12, .84 * s, near); if (b.few > .6) { lick(5, .06, -.06, .4, .62 * s, near); lick(6, -.24, .02, .3, .5 * s, near); }
      const e = b.few > .6 ? 5 : 2; for (let i = 0; i < e; i++) { const u = (t * .85 + i * .37 + b.seed) % 1, q = i * 2.4 + b.seed; put('ember', b.x + sin(q) * .62 * w * (1 + .4 * u), b.y + (.5 + 2 * u) * s, b.z + cos(q) * .4 * w, .2 * s * hump(u), .27 * s * hump(u), FIRE, { a: 2, how: near }); }
    },
    bubbles(b, s, w) {
      const near = .8 * s, e = b.few > .6 ? 8 : 4; put('glow', b.x, b.y + .8 * s, b.z, 2.2 * w, 2.5 * s, GREEN, { a: .38, glow: 1, how: -.5 * s });
      for (let i = 0; i < e; i++) { const u = (t * (.42 + .07 * (i % 3)) + i * .381 + b.seed) % 1, q = i * 2.4 + b.seed, big = (.26 + .15 * ((i * .618) % 1)) * s * min(1, u * 5) * (u > .9 ? 1 + 3 * (u - .9) : 1); put('bubble', b.x + (sin(q) * .56 + .09 * sin(t * 3 + i)) * w, b.y + (.35 + 1.95 * u) * s, b.z + cos(q) * .4 * w, big, big, GREEN, { a: u > .93 ? (1 - u) * 14 : 1, how: cos(q) > -.35 ? near : -.4 * s }); }
      if (b.few > .6) for (let i = 0; i < 2; i++) { const u = (t * .8 + i * .5 + b.seed) % 1; put('drop', b.x + (i ? .34 : -.3) * w, b.y + (1.05 - 1.0 * u * u) * s, b.z + .3 * w, .15 * s, .26 * s, GREEN, { a: (1 - u) * 5, how: near }); }
    },
    frost(b, s, w) {
      const hard = b.slow === undefined || b.slow >= .2, near = .6 * s, up = min(1, b.age * 5);
      if (hard) put('frost', b.x, b.y + .05, b.z, 2.15 * w * up, 2.15 * w * up, RIME, { a: .72, rot: b.seed, how: FLAT });
      const c = hard ? b.few > .6 ? 7 : 4 : 2; for (let i = 0; i < c; i++) { const q = i / c * TAU + .4 + b.seed, h = (.42 + .24 * ((i * .618) % 1)) * s * up, x = sin(q) * .62 * w, z = cos(q) * .52 * w; put('ice', b.x + x, b.y + h * .4, b.z + z, h * .56, h, ICE, { rot: -x / w * .75, how: z > 0 ? near : -.4 * s }); }
      const f = hard ? b.few > .6 ? 4 : 2 : 1; for (let i = 0; i < f; i++) { const u = (t * .45 + i * .29 + b.seed) % 1, q = i * 2.1 + b.seed; put('flake', b.x + (sin(q) * .66 + .12 * sin(t * 2 + i)) * w, b.y + (2 - 1.7 * u) * s, b.z + cos(q) * .4 * w, .3 * s * min(1, hump(u) * 2), .3 * s * min(1, hump(u) * 2), SNOW, { rot: t * .8 + i, how: near }); }
      if (hard && b.head && b.few > .6) { const u = (t * .62 + b.seed) % 1, d = .32 + .55 * u; put('puff', b.head.x + sin(b.yaw) * d * s, b.head.y - .04 * s + .16 * u * s, b.head.z + cos(b.yaw) * d * s, (.22 + .4 * u) * s, (.18 + .3 * u) * s, SNOW, { a: .62 * hump(u), how: near }); }
    },
    stars(b, s) {
      const p = b.head || O.set(b.x, b.y + b.h * .92, b.z), y = p.y + .58 * s, r = .56 * s, up = min(1, b.age * 6), e = 5, d = b.few > .6 ? 14 : 0;
      for (let i = 0; i < d; i++) { const q = i / d * TAU + t * 3.2, z = cos(q); put('beam', p.x + sin(q) * r, y, p.z + z * r * .8, .085 * s, r * .46, GOLD, { ax: [cos(q), 0, -sin(q)], a: .55 * up, how: z > 0 ? .8 * s : -.35 * s }); }
      const order = Array.from({ length: e }, (_, i) => i / e * TAU + t * 3.2).sort((a, c) => cos(a) - cos(c)); for (const q of order) { const z = cos(q), k = (.44 + .09 * z) * s * up; put('dizzy', p.x + sin(q) * r, y + .05 * s * sin(q * 2), p.z + z * r * .8, k, k, GOLD, { rot: .35 * sin(t * 5 + q), how: z > 0 ? .8 * s : -.35 * s }); }
    },
    strength(b, s, w) {
      const near = .7 * s; for (const [i, p] of b.hands.entries()) { const k = calm ? 1 : .9 + .14 * sin(t * 8 + i); put('glow', p.x, p.y, p.z, 1 * s * k, 1 * s * k, WARM, { a: .85, glow: 1, how: near }); }
      const e = b.few > .6 ? 4 : 2; for (let i = 0; i < e; i++) { const u = (t * .62 + i / e + b.seed) % 1, x = (i % 2 ? 1 : -1) * (.62 + .1 * (i >> 1)), k = .42 * s * min(1, hump(u) * 1.9); put('up', b.x + x * w, b.y + (.25 + 1.7 * u) * s, b.z + .1, k, k, GOLD, { how: near, a: hump(u) * 3 }); }   // arrow heads rising left and right: stronger
      for (let i = 0; i < 3; i++) { const u = (t * .8 + i / 3) % 1, q = i * 2.4 + b.seed; put('star', b.x + sin(q) * .4 * w, b.y + (.1 + 1.7 * u) * s, b.z + cos(q) * .4 * w, .2 * s * hump(u), .28 * s * hump(u), GOLD, { how: near, a: 2 }); }
    },
    drops(b, s, w) { for (let i = 0; i < (b.few > .6 ? 4 : 2); i++) { const u = (t * .9 + i * .29 + b.seed) % 1, q = i * 2.4 + b.seed; put('drop', b.x + sin(q) * .34 * w, b.y + (1.1 - 1.05 * u * u) * s, b.z + .28 * w, .24 * s, .42 * s, BLOOD, { a: (1 - u) * 5, how: .7 * s }); } },
    frozen(b, s, w) {
      put('frost', b.x, b.y + .05, b.z, 2.5 * w, 2.5 * w, RIME, { a: .8, rot: b.seed, how: FLAT });
      for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1, k = .5 * s * hump(u), q = i * 2.2 + b.seed; put('star', b.x + sin(q) * .5 * w, b.y + (.6 + .55 * i) * s, b.z + .5 * w, k, k, SNOW, { rot: u, how: 1.1 * s }); }
    },
  };
  return {
    begin(dt, quiet) { calm = quiet; t += dt; step = Math.floor(t * (quiet ? 4 : 9)); n = 0; ice.count = shell.count = 0; shell.material.uniforms.t.value = t;
      for (let i = broken.length - 1; i >= 0; i--) { const B = broken[i], k = B.t += dt * 1.7; if (k >= 1) { broken.splice(i, 1); continue; }
        for (let j = 0; j < 11; j++) { const q = j * 2.4 + B.seed, r = (.3 + 1.7 * (1 - (1 - k) ** 2) * (.6 + .4 * ((j * .618) % 1))) * B.s, y = B.y + ((.3 + .16 * (j % 9)) * (1 - k) + 1.6 * hump(k) * (.5 + .5 * ((j * .38) % 1))) * B.s, z = (.62 - .16 * (j % 3)) * B.s * (1 - k * .5); put(j % 3 ? 'shard' : 'ice', B.x + sin(q) * r, y, B.z + cos(q) * r * .8, z * .55, z, ICE, { rot: q + k * 5 * (j % 2 ? 1 : -1), a: (1 - k) * 4, how: 1 }); }
        put('glow', B.x, B.y + B.s, B.z, 4 * B.s * (1 - k), 4 * B.s * (1 - k), ICE, { a: .7 * (1 - k), glow: 1, how: .5 }); } },
    show(kind, b) { const s = b.h / 1.8; DRAW[kind]?.(b, s, s * b.w); },
    ice(b) { if (ice.count >= 24) return; const s = b.h / 1.8, up = min(1, b.age * 9), k = up * (1 + .12 * hump(up)); Q.setFromAxisAngle(UP, b.seed); M.compose(O.set(b.x, b.y - .04, b.z), Q, S.set(1.12 * s * b.w * k, 1.06 * s * k, 1.12 * s * b.w * k)); ice.setMatrixAt(ice.count++, M); },
    shell(b, color) { if (shell.count >= 16) return; const s = b.h / 1.8, up = min(1, b.age * 6), k = (up + .16 * hump(up)) * (calm ? 1 : 1 + .015 * sin(t * 3)); M.compose(O.set(b.x, b.y + b.h * .53, b.z), Q.identity(), S.set(.92 * s * b.w * k, b.h * .64 * k, .92 * s * b.w * k)); shell.setColorAt(shell.count, C.setRGB(...color)); shell.setMatrixAt(shell.count++, M); },
    shatter(b) { broken.push({ x: b.x, y: b.y, z: b.z, s: b.h / 1.8, seed: b.seed, t: 0 }); },
    end() {
      m.visible = n > 0; g.instanceCount = n; if (n) for (const [k, size] of LAY) { const q = A[k]; q.clearUpdateRanges(); q.addUpdateRange(0, n * size); q.needsUpdate = true; }
      for (const o of [ice, shell]) { o.visible = o.count > 0; if (o.count) { o.instanceMatrix.needsUpdate = true; o.instanceColor.needsUpdate = true; } }
    },
    clear() { broken.length = 0; n = 0; m.visible = ice.visible = shell.visible = false; },
    get drawn() { return { pieces: n, ice: ice.count, shells: shell.count, draws: +m.visible + +ice.visible + +shell.visible }; },
    // one of each for the loading screen (js/game/warmFight.js)
    samples() { const a = mesh(1); a.g.instanceCount = 1; const list = [a.m, iceMesh(1), shellMesh(1)]; for (const o of list) { o.visible = true; if (o.isInstancedMesh) { o.count = 1; o.setMatrixAt(0, new T.Matrix4()); } } return list; },
  };
}
