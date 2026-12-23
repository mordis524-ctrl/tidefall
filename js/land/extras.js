// The small things around the pieces that no model holds: the red rope on its posts, the light of the lamp boats, the carved wall in
// Bell Court, moths at the lamps, mist low over the bay, gulls asleep. One draw call each. All at true heights, inside the land's group.
import * as THREE from 'three';
import { toonRamp } from '../core.js';
import { seeThrough, masonry } from './looks.js';

const roll = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const buffer = o => { const g = new THREE.BufferGeometry(); for (const k in o) if (k !== 'index') g.setAttribute(k, new THREE.Float32BufferAttribute(o[k][0], o[k][1])); if (o.index) g.setIndex(o.index); return g; };

export function createExtras({ land, H, root }) {
  const time = { value: 0 }, away = { value: 0 }, add = (o, name) => { o.userData.painted = true; o.name = name; root.add(o); return o; };
  const yOf = p => (p.y ?? H.groundAt(p.x, p.z)) + (p.up || 0);
  const quads = (attrs, n) => { const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); for (const [k, a, s] of attrs) g.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(a), s)); g.instanceCount = n; return g; };
  // away 0 = where they always lie, 1 = all of them gone: each finds the gap beyond the breakwater, and then they go out to sea in one long line
  const SAIL = `uniform float away; vec2 sail(vec2 p,float k){ float t=clamp(away*2.2-length(p-vec2(66.,152.))*.0052-k*.12,0.,1.2); vec2 gap=vec2(66.+k*5.,152.+k*4.),out_=gap+vec2(.60,.80)*max(0.,t-.42)*520.; float a=smoothstep(0.,.5,t); return mix(mix(p,gap,a),out_,smoothstep(.38,.6,t)); }`;
  if (land.rope) redRope();
  lampBoats(); moths(); mist(); gulls();
  if (land.carving) carving();

  // ---------- hangs between the posts, lies on the stones where people cross ----------
  function redRope() {
    const pos = [], nor = [], col = [], index = [], R = .062, SIDES = 5, up = new THREE.Vector3(0, 1, 0), red = new THREE.Color('#d8283c'), lit = new THREE.Color('#ff7a5c'), c = new THREE.Color(); let ring = 0;
    for (let i = 1; i < land.rope.length; i++) {
      const p = land.rope[i - 1], q = land.rope[i], K = p.low ? 14 : 8, a = new THREE.Vector3(p.x, H.groundAt(p.x, p.z) + 1, p.z), b = new THREE.Vector3(q.x, H.groundAt(q.x, q.z) + 1, q.z);
      const t = b.clone().sub(a).normalize(), n = new THREE.Vector3().crossVectors(t, up).normalize(), m = new THREE.Vector3().crossVectors(n, t);
      for (let k = 0; k <= K; k++) {
        const u = k / K, x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u; let y = a.y + (b.y - a.y) * u - 1.04 * u * (1 - u), aside = 0;
        if (p.low) { y = Math.max(H.groundAt(x, z) + R, y - Math.min(1, Math.min(u, 1 - u) * 4) * 1.1); aside = Math.sin(u * 9 + i) * .18 * Math.sin(Math.PI * u); }
        for (let s = 0; s < SIDES; s++) {
          const w = s / SIDES * 6.2832, C = Math.cos(w), S = Math.sin(w), nx = n.x * C + m.x * S, ny = n.y * C + m.y * S, nz = n.z * C + m.z * S;
          pos.push(x + n.x * aside + nx * R, y + ny * R, z + n.z * aside + nz * R); nor.push(nx, ny, nz); c.copy(red).lerp(lit, .5 + .5 * Math.sin(k * 5.2 + w + i)); col.push(c.r, c.g, c.b);
        }
        if (k) for (let s = 0; s < SIDES; s++) { const A = ring - SIDES + s, B = ring - SIDES + (s + 1) % SIDES, C = ring + s, D = ring + (s + 1) % SIDES; index.push(A, C, B, B, C, D); }
        ring += SIDES;
      }
    }
    const g = buffer({ position: [pos, 3], normal: [nor, 3], color: [col, 3], index });
    add(new THREE.Mesh(g, new THREE.MeshToonMaterial({ gradientMap: toonRamp, vertexColors: true, side: THREE.DoubleSide, emissive: '#5a0a18', emissiveIntensity: .7 })), 'redRope').castShadow = true;
  }

  // ---------- points of light: lamp boats rock slowly, moths can't make up their minds ----------
  function glowPoints(name, P, D, { size, least, move, tint, more = '' }) {
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time, away },
      vertexShader: `attribute vec4 d; uniform float time; varying vec3 c; ${more} void main(){ vec3 p=position; ${move} vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v;
        float f=.82+.18*sin(time*(1.3+d.x)+d.x*50.); c=${tint}; gl_PointSize=max(${least.toFixed(1)},${size.toFixed(3)}*d.w*projectionMatrix[1][1]*400./-v.z); }`,
      fragmentShader: `varying vec3 c; void main(){ float r=length(gl_PointCoord-.5)*2.,a=max(0.,1.-r); gl_FragColor=vec4(c*(a*a*.8+smoothstep(.34,.1,r)*1.1),1.); }`,
    });
    const o = add(new THREE.Points(buffer({ position: [P, 3], d: [D, 4] }), m), name); o.frustumCulled = false; o.renderOrder = 3;
  }
  function lampBoats() {
    const boats = (land.dress || []).filter(p => p.lamp); if (!boats.length) return;
    glowPoints('lampBoats', boats.flatMap(p => [p.x, .32 * p.s, p.z]), boats.flatMap((p, i) => [roll(i), roll(i, 2), roll(i, 3), .8 + .5 * roll(i, 4)]), { size: 1.05, least: 2.4, move: 'p.y+=.05*sin(time*.9+d.x*30.); p.xz=sail(p.xz,d.x);', more: SAIL, tint: 'mix(vec3(1.,.60,.22),vec3(1.,.82,.48),d.y)*f' });
    // and the long broken light under each one, always toward whoever looks
    const g = quads([['at', boats.flatMap((p, i) => [p.x, p.z, roll(i)]), 3]], boats.length), m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { time, away },
      vertexShader: `attribute vec3 at; varying vec2 u; varying float k; ${SAIL} void main(){ u=uv; k=at.z; vec2 a0=sail(at.xy,at.z),to=cameraPosition.xz-a0; float d=length(to); to/=d; vec2 side=vec2(-to.y,to.x),p=a0+to*(uv.y*(1.6+min(9.,d*.05)))+side*position.x*(.5+d*.004); gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,.05,p.y,1.); }`,
      fragmentShader: `varying vec2 u; varying float k; uniform float time; void main(){ float w=.5+.5*sin(u.y*34.-time*2.2+k*40.+3.*sin(u.x*6.+time)),a=smoothstep(1.,.1,abs(u.x-.5)*2.)*pow(1.-u.y,1.6)*smoothstep(.15,.7,w); gl_FragColor=vec4(vec3(1.,.6,.25)*a*.5,1.); }`,
    });
    const o = add(new THREE.Mesh(g, m), 'lampGlints'); o.frustumCulled = false; o.renderOrder = 2;
  }
  function moths() {
    const at = (land.lights || []).filter(l => l.of.id === 'street_lamp' || l.of.id === 'wayshrine').flatMap(l => [l, l, l, l]);
    glowPoints('moths', at.flatMap(l => [l.x, yOf(l.of) + l.y, l.z]), at.flatMap((l, i) => [roll(i), roll(i, 2), roll(i, 3), 1]), { size: .085, least: 1, move: 'float a=time*(1.6+d.x*2.2)+d.x*40.; p+=vec3(sin(a)*(.18+.35*d.y),sin(a*1.7+d.z*9.)*.24,cos(a*.9+d.z*6.)*(.18+.35*d.y));', tint: 'vec3(1.,.86,.55)*.8' });
  }

  // ---------- long soft banks that drift over the shallows ----------
  function mist() {
    const n = 26, at = []; for (let i = 0; i < n; i++) at.push(-170 + 340 * roll(i, 5), .7 + 1.6 * roll(i, 6), 112 + 150 * roll(i, 7) ** 1.4, 26 + 40 * roll(i, 8));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, uniforms: { time, a: { value: new THREE.Color('#e58fb0') }, b: { value: new THREE.Color('#7c8ee0') } },
      vertexShader: `attribute vec4 at; uniform float time; varying vec2 u; varying float k; void main(){ u=uv; k=at.w; vec4 v=modelViewMatrix*vec4(at.x+sin(time*.05+at.w)*9.,at.y,at.z,1.); v.xy+=position.xy*vec2(at.w,at.w*.10); gl_Position=projectionMatrix*v; }`,
      fragmentShader: `varying vec2 u; varying float k; uniform vec3 a,b; uniform float time; float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
        void main(){ vec2 q=abs(u-.5)*2.; float e=smoothstep(1.,.2,q.x)*smoothstep(1.,.1,q.y),c=n(u*vec2(7.,2.)+vec2(time*.05+k,k))*.6+n(u*vec2(17.,5.)-time*.04)*.4; gl_FragColor=vec4(mix(b,a,u.y),e*smoothstep(.2,.8,c)*.34);
        #include <colorspace_fragment>
        }`,
    });
    const o = add(new THREE.Mesh(quads([['at', at, 4]], n), m), 'mist'); o.frustumCulled = false; o.renderOrder = 5;
  }

  // ---------- gulls, asleep with their heads tucked in ----------
  function gulls() {
    const parts = [[0, .16, 0, .17, .14, .26, '#fff4ee'], [0, .27, -.08, .1, .09, .11, '#ffe9e2'], [.09, .19, .03, .07, .1, .22, '#8f86a8'], [-.09, .19, .03, .07, .1, .22, '#8f86a8'], [0, .16, .25, .05, .03, .12, '#4a3f63']], P = [], N = [], C = [], c = new THREE.Color();
    for (const [x, y, z, a, b, d, hex] of parts) { const g = new THREE.IcosahedronGeometry(1, 1).scale(a, b, d).translate(x, y, z), p = g.attributes.position, n = g.attributes.normal; c.set(hex); for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(c.r, c.g, c.b); } }
    const at = [[17.6, 109, 1.95], [23.4, 119.2, 1.95], [-29.4, 107.6, 1.95], [-20.6, 101, 1.95], [21.8, 119.4, 1.02], [18.4, 119.2, 1.02], [-27, 108.4, 1.02], [57, 113, 1.02], [59.6, 105.4, 1.02], [12.2, 96.4, 1.02], [44, 96.4, 1.02], [46.2, 96.1, 1.02], [-54.6, 96.2, 1.02], [73, -157, 42.02], [66, -156.4, 42.02]];
    const o = new THREE.InstancedMesh(buffer({ position: [P, 3], normal: [N, 3], color: [C, 3] }), new THREE.MeshToonMaterial({ gradientMap: toonRamp, vertexColors: true }), at.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), big = new THREE.Vector3(1.25, 1.25, 1.25);
    at.forEach(([x, z, y], i) => o.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, roll(i, 9) * 6.28), big))); o.castShadow = true; o.computeBoundingSphere(); add(o, 'gulls');
  }

  // ---------- the carved wall: the night of the flood, forty people on one rope ----------
  function carving() {
    const { x, z, w, h } = land.carving, W = 3072, T = Math.round(W * h * .8 / (w - .5)), cv = document.createElement('canvas'); cv.width = W; cv.height = T; const g = cv.getContext('2d');
    const base = g.createLinearGradient(0, 0, 0, T); base.addColorStop(0, '#6d4a58'); base.addColorStop(.6, '#8a6062'); base.addColorStop(1, '#5a3c50'); g.fillStyle = base; g.fillRect(0, 0, W, T);
    for (let i = 0; i < 1500; i++) { g.globalAlpha = .1; g.fillStyle = i % 2 ? '#fff0d0' : '#5a3040'; g.fillRect(roll(i, 1) * W, roll(i, 2) * T, 4 + 30 * roll(i, 3), 2 + 5 * roll(i, 4)); } g.globalAlpha = 1; g.lineCap = g.lineJoin = 'round';
    // everything is drawn three times: its shadow below, its lit edge above, itself
    const cut = (draw, tone = '#d9ab84') => { for (const [dx, dy, c] of [[8, 10, '#2f1b33'], [-4, -5, '#fff0c8'], [0, 0, tone]]) { g.save(); g.translate(dx, dy); g.strokeStyle = g.fillStyle = c; draw(); g.restore(); } };
    cut(() => { g.beginPath(); g.arc(W * .07, T * .27, T * .2, 0, 7); g.fill(); }, '#d6705a');                                       // the moon
    for (let k = 0; k < 7; k++) cut(() => { g.lineWidth = 7; g.beginPath(); for (let u = 0; u <= 40; u++) g.lineTo(u / 40 * W, T * (.9 + k * .017) + Math.sin(u / 40 * W * .018 + k * 2) * 7); g.stroke(); }, k % 2 ? '#7f6a7c' : '#6a5a74');
    const line = u => T * (.36 + .3 * Math.min(1, Math.max(0, u) * 2.2) ** .7);
    cut(() => { g.lineWidth = 10; g.beginPath(); g.moveTo(W * .07, T * .3); for (let u = .02; u <= .965; u += .02) g.lineTo(W * (.07 + u * .9), line(u)); g.stroke(); }, '#cf5a4e');       // the rope
    const person = (a, s, i) => {
      const f = T * .88, hipY = f - s * .44, hx = a + s * .22, shX = a + s * .5, shY = f - s * .78, hand = line((a / W - .07) / .9) + 2;
      g.lineWidth = s * .13; g.beginPath(); g.moveTo(a - s * .2, f); g.lineTo(hx, hipY); g.lineTo(a + s * .12, f); g.stroke(); g.lineWidth = s * (.2 + .05 * roll(i, 5)); g.beginPath(); g.moveTo(hx, hipY); g.lineTo(shX, shY); g.stroke();
      g.lineWidth = s * .09; g.beginPath(); g.moveTo(shX, shY + s * .04); g.lineTo(a - s * .24, hand); g.moveTo(shX, shY + s * .06); g.lineTo(a - s * .06, hand); g.stroke(); g.beginPath(); g.arc(shX + s * .06, shY - s * .17, s * .115, 0, 7); g.fill();
      if (i % 5 === 1) { g.beginPath(); g.moveTo(shX - s * .2, shY - s * .2); g.lineTo(shX + s * .24, shY - s * .22); g.lineTo(shX + s * .03, shY - s * .36); g.fill(); }                    // a hat
      if (i % 4 === 2) { g.beginPath(); g.moveTo(hx - s * .12, hipY - s * .1); g.lineTo(a - s * .24, f - s * .08); g.lineTo(a + s * .22, f - s * .08); g.fill(); }                          // a skirt
    };
    for (let i = 0; i < 39; i++) { const s = T * (.40 + .08 * roll(i, 6)) * (i % 7 === 3 ? .7 : 1); cut(() => person(W * (.15 + i * .0197), s, i), ['#d9ab84', '#c2917a', '#e8c49c', '#b98678'][i % 4]); }
    cut(() => {                                                                                                                     // the fortieth, at the very end, his back to us
      const a = W * .952, f = T * .88, s = T * .55; g.beginPath(); g.moveTo(a - s * .17, f); g.lineTo(a - s * .2, f - s * .62); g.quadraticCurveTo(a, f - s * .8, a + s * .2, f - s * .62); g.lineTo(a + s * .19, f); g.fill();
      g.beginPath(); g.arc(a, f - s * .86, s * .13, 0, 7); g.fill(); g.beginPath(); g.ellipse(a, f - s * .92, s * .27, s * .055, 0, 0, 7); g.fill(); g.lineWidth = s * .09; g.beginPath(); g.moveTo(a - s * .17, f - s * .6); g.lineTo(a - s * .3, line(.96)); g.stroke();
    }, '#dcb48c');
    const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const stone = seeThrough(new THREE.MeshLambertMaterial({ map: masonry(), color: '#ffe3bd' })), all = new THREE.Group(); all.position.set(x, H.groundAt(x, z + 2), z);
    const box = (a, b, c, py) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), stone), u = o.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * a, u.getY(i) * b); o.position.y = py; o.castShadow = o.receiveShadow = true; o.userData.painted = true; all.add(o); };
    box(w, h, .7, h / 2); box(w + .5, .26, 1, h + .13); box(w + .5, .3, 1.05, .15);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w - .5, h * .8), new THREE.MeshLambertMaterial({ map, emissive: '#ff9a45', emissiveMap: map, emissiveIntensity: .3 })); face.position.set(0, h * .52, .36); face.receiveShadow = true; face.userData.painted = true; all.add(face); add(all, 'carving');
  }
  return { update(dt, t) { time.value = t; }, sail(k) { away.value = k; }, show(name, on) { for (const n of name === 'lampBoats' ? [name, 'lampGlints'] : [name]) { const o = root.getObjectByName(n); if (o) o.visible = on; } } };
}
