// TITLESCENE depth pieces (Dec 20): what makes the title backdrop feel deep and alive up close.
//   makeFallFoot  churning foam pool + ripple rings where the waterfall lands
//   makeSpray     droplets thrown up and out from the waterfall's foot, falling back as they fade
//   makeNearLayer a layer that rides just in front of the camera: dark, softly blurred foreground branches and
//                 grass at the frame edges (sized per screen shape, so they hug the edges at 4:3, 16:9 and 21:9)
//                 plus a few fireflies drifting close to the viewer. It lags the camera's drift a little, so it
//                 slides against the far scene (parallax) without ever leaving the edges.
// Everything moves on the GPU from the shared clock (U.time) except the near layer's few transforms.
import * as THREE from 'three';
import { mulberry32 } from '../core.js';
import { U, FOG, soft, noiseGLSL } from './titleArt.js';

// ---------------------------------------------------------------- waterfall foot
export function makeFallFoot(x, z, r = 4.6) {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: U.time, ...FOG },
    vertexShader: `varying vec2 vP;varying vec3 vW;void main(){vP=position.xy;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float time;uniform vec3 fogCol;uniform float fogDen;varying vec2 vP;varying vec3 vW;${noiseGLSL}
      void main(){vec2 p=vP/${r.toFixed(2)};float r=length(p);if(r>1.0)discard;vec2 dir=p/max(r,.001);
        vec2 q=p*5.0-dir*time*.9;                                  // foam pushed outward from the impact
        float lace=smoothstep(.5,.72,vn(q)*.6+vn(q*2.3+7.0)*.4);
        float core=1.0-smoothstep(.12,.42,r+(vn(p*6.0+time*1.5)-.5)*.2);
        float ring=fract(r*2.6-time*.45);ring=smoothstep(.0,.06,ring)*smoothstep(.2,.08,ring)*(1.0-r)*.8;
        float a=max(core,max(lace*(1.0-smoothstep(.25,1.0,r)),ring))*.92;
        float d=length(cameraPosition-vW);vec3 c=mix(vec3(.97,.99,1.0),fogCol,clamp(1.0-exp(-fogDen*fogDen*d*d),0.0,1.0));
        gl_FragColor=vec4(c*1.08,a);}`,
  });
  const g = new THREE.CircleGeometry(r, 40);
  const mesh = new THREE.Mesh(g, m); mesh.rotation.x = -Math.PI / 2; mesh.position.set(x, .4, z); mesh.renderOrder = 2;
  return mesh;
}

// ---------------------------------------------------------------- spray
// out = [x, z] direction the fall faces; width = how wide the fall lands.
export function makeSpray(x, z, out, n = 90, width = 3) {
  const rnd = mulberry32(203), pos = [], sd = [];
  for (let i = 0; i < n; i++) { pos.push(x, .3, z); sd.push(rnd(), rnd(), rnd(), rnd()); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('sd', new THREE.Float32BufferAttribute(sd, 4));
  const o = new THREE.Vector2(...out).normalize();
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: U.time, px: U.px, map: { value: soft() }, outDir: { value: o }, wid: { value: width } },
    vertexShader: `uniform float time,px,wid;uniform vec2 outDir;attribute vec4 sd;varying float vA;
      void main(){float life=.9+sd.x*.7;float k=fract(time/life+sd.y);float tt=k*life;
        vec2 side=vec2(-outDir.y,outDir.x);
        vec3 p=position+vec3(side.x,0.0,side.y)*(sd.z-.5)*wid;
        vec2 h=outDir*(.6+sd.w*2.6)+side*(sd.x-.5)*2.4;            // thrown out, mostly away from the cliff
        p+=vec3(h.x,0.0,h.y)*tt;p.y+=(2.6+sd.z*3.6)*tt-4.9*tt*tt;
        p.y=max(p.y,.25);
        vA=(1.0-k)*smoothstep(.0,.08,k)*.85;vec4 mv=modelViewMatrix*vec4(p,1.0);
        gl_PointSize=px*(.22+k*.5+sd.w*.12)/-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D map;varying float vA;void main(){float a=texture2D(map,gl_PointCoord).a;gl_FragColor=vec4(vec3(1.05,1.08,1.12),a*vA);}`,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 3; return pts;
}

// ---------------------------------------------------------------- foreground silhouettes (canvas painted)
const INK = '#1a0d2c', RIM = '#8a3d7c';   // dusk; ?night passes its own (NIGHT.near in js/title/titleNight.js)
let ink = INK, rim = RIM;
function blurred(draw, W, H, blur = 2.2) {
  const a = document.createElement('canvas'); a.width = W; a.height = H; const x = a.getContext('2d');
  // rim pass (a thin warm-pink edge where the dusk light catches the top), then the dark shape over it
  x.save(); x.translate(-3, -4); x.fillStyle = rim; x.strokeStyle = rim; draw(x); x.restore();
  x.fillStyle = ink; x.strokeStyle = ink; draw(x);
  const b = document.createElement('canvas'); b.width = W; b.height = H; const y = b.getContext('2d');
  y.filter = `blur(${blur}px)`; y.drawImage(a, 0, 0);                  // soft focus: it sits right in front of the lens (no canvas blur = crisp, still fine)
  const t = new THREE.CanvasTexture(b); t.colorSpace = THREE.SRGBColorSpace; return t;
}
// a tapered limb along a quadratic curve
function limb(x, p0, c, p1, w0, w1) {
  for (let i = 0; i <= 160; i++) { const t = i / 160, u = 1 - t;
    const px = u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], py = u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1];
    x.beginPath(); x.arc(px, py, w0 + (w1 - w0) * t, 0, 7); x.fill(); }
}
const qpt = (p0, c, p1, t) => { const u = 1 - t; return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]; };
function leafClump(x, cx, cy, r, rnd, n = 30, hang = 1) {
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r, lx = cx + Math.cos(a) * d, ly = cy + Math.sin(a) * d * .7 + hang * d * .3;
    const L = 14 + rnd() * 18; x.save(); x.translate(lx, ly); x.rotate(Math.PI / 2 * hang + (rnd() - .5) * 2.2);
    x.beginPath(); x.ellipse(0, L * .5, L * .28, L * .55, 0, 0, 7); x.fill(); x.restore();
  }
  for (let i = 0; i < 8; i++) { const a = rnd() * 6.28, d = rnd() * r * .6; x.beginPath(); x.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .7, r * (.22 + rnd() * .2), 0, 7); x.fill(); }   // blossom puffs
}
// A branch reaching in from the top edge (anchor at the canvas's top-left, reaching right/down) with hanging leaves.
function branchTex(seed, W = 1024, H = 512) {
  const rnd = mulberry32(seed);
  return blurred(x => {
    const p0 = [-20, 30], c = [W * .45, 30 + H * .05], p1 = [W * .92, H * .42];
    limb(x, p0, c, p1, 26, 5);
    for (const t of [.18, .32, .45, .58, .7, .84]) {                    // twigs
      const s = qpt(p0, c, p1, t), e = [s[0] + 40 + rnd() * 90, s[1] + 50 + rnd() * 110];
      limb(x, s, [s[0] + 20, s[1] + 40], e, 9 * (1 - t) + 3, 2);
      leafClump(x, e[0], e[1], 50 + rnd() * 30, rnd, 34);
    }
    for (const t of [.12, .4, .66, .95]) { const s = qpt(p0, c, p1, t); leafClump(x, s[0], s[1] + 12, 56 + rnd() * 24, rnd, 34); }
    for (let i = 0; i < 3; i++) { const s = qpt(p0, c, p1, .3 + rnd() * .65); x.fillRect(s[0], s[1], 2.4, 40 + rnd() * 90); }   // dangling threads of vine
  }, W, H);
}
// Grass and fern tufts rising from the bottom edge (anchor bottom-left of the canvas, leaning right).
function grassTex(seed, W = 1024, H = 512) {
  const rnd = mulberry32(seed);
  return blurred(x => {
    for (let i = 0; i < 34; i++) {
      const bx = Math.pow(rnd(), 1.6) * W * .85, h = H * (.25 + rnd() * .7) * (1 - bx / W * .6), lean = (rnd() - .25) * 160, w = 7 + rnd() * 9;
      x.beginPath(); x.moveTo(bx - w, H + 5); x.quadraticCurveTo(bx + lean * .3, H - h * .6, bx + lean, H - h); x.quadraticCurveTo(bx + lean * .3 + w * .6, H - h * .55, bx + w, H + 5); x.fill();
    }
    for (let i = 0; i < 4; i++) { const bx = 40 + rnd() * W * .45, h = H * (.45 + rnd() * .35);      // a few flower heads on stems
      x.fillRect(bx, H - h, 4, h); x.beginPath(); x.ellipse(bx + 2, H - h, 15, 10, 0, 0, 7); x.fill(); }
  }, W, H);
}

// ---------------------------------------------------------------- near layer
// Pieces in "screen units": 1 = half the screen's height at the layer's depth. side -1 = left edge, +1 = right edge.
// at: [how far past that edge the anchor sits, y], size: [w, h], anchor = the texture corner glued to that point, sway = radians.
const PIECES = [
  { tex: 'branchA', side: -1, at: [.05, 1.04], size: [1.25, .625], up: false, sway: .025, ph: 0 },
  { tex: 'branchB', side: 1, at: [.05, 1.08], size: [.78, .39], up: false, sway: .03, ph: 2 },
  { tex: 'grassA', side: 1, at: [.03, -1.02], size: [.95, .48], up: true, sway: .02, ph: 4 },
  { tex: 'grassB', side: -1, at: [.03, -1.02], size: [.9, .45], up: true, sway: .02, ph: 1 },
];
export function makeNearLayer(look = null) {   // look = NIGHT.near: { ink, rim, tint, fly, flyCore, flyN }
  ink = look?.ink || INK; rim = look?.rim || RIM;
  const root = new THREE.Group(), DEPTH = 4.2, tex = { branchA: branchTex(7), branchB: branchTex(23), grassA: grassTex(5), grassB: grassTex(13) };
  const items = PIECES.map(p => {
    // plane with its anchor corner at the origin, reaching inward (+x) and down (-y) from a top edge, or up from the bottom
    const g = new THREE.PlaneGeometry(1, 1).translate(.5, p.up ? .5 : -.5, 0);
    const map = tex[p.tex];
    const m = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false, color: new THREE.Color(...(look?.tint || [.92, .9, 1])) });
    const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 20; mesh.frustumCulled = false;
    const piv = new THREE.Group(); piv.add(mesh); root.add(piv);
    if (p.side > 0) mesh.scale.x = -1;                                   // mirror: right-edge pieces reach left
    return { p, piv, mesh };
  });

  // fireflies: a handful of warm glows drifting slowly at 6 to 16 units, blinking on and off
  const n = look?.flyN || 16, rnd = mulberry32(61), pos = [], sd = [];
  for (let i = 0; i < n; i++) { pos.push((rnd() - .3) * 1.5, (rnd() - .6) * .9, 6 + rnd() * 10); sd.push(rnd(), rnd(), rnd(), rnd()); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); fg.setAttribute('sd', new THREE.Float32BufferAttribute(sd, 4));
  const fm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,   // normal blending (bright core > 1 still blooms)
    uniforms: { time: U.time, px: U.px, map: { value: soft() }, halfT: { value: new THREE.Vector2(1, 1) },
      cFly: { value: new THREE.Vector3(...(look?.fly || [1.0, .78, .3])) }, cCore: { value: new THREE.Vector3(...(look?.flyCore || [1.8, 1.7, 1.1])) } },
    vertexShader: `uniform float time,px;uniform vec2 halfT;attribute vec4 sd;varying float vA;varying float vG;
      void main(){float t=time;vec3 p=position;float z=-p.z;
        vec2 w=vec2(sin(t*(.11+sd.x*.08)+sd.y*20.0)+.5*sin(t*(.27+sd.z*.1)+sd.w*9.0),sin(t*(.09+sd.y*.07)+sd.z*30.0)+.4*sin(t*(.31+sd.x*.1)+sd.x*7.0));
        vec2 s=p.xy+w*vec2(.45,.25);                                // screen-unit position, wandering
        p=vec3(s*halfT*-z,z);                                        // to the layer's space at this depth
        float b=sin(t*(.6+sd.w*.5)+sd.x*40.0);vA=(.2+.8*smoothstep(-.3,.7,b))*(.65+.35*sd.z);vG=.9+.4*sd.w;
        vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=px*(.5+sd.y*.25)/-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D map;uniform vec3 cFly,cCore;varying float vA;varying float vG;void main(){float a=texture2D(map,gl_PointCoord).a;float core=smoothstep(.6,.95,a);
      gl_FragColor=vec4(mix(cFly,cCore,core)*vG,(a*.75+core*.25)*vA);}`,
  });
  const flies = new THREE.Points(fg, fm); flies.frustumCulled = false; flies.renderOrder = 19; root.add(flies);

  let aspect = 0, fov = 0;
  function layout(cam) {
    aspect = cam.aspect; fov = cam.fov;
    const hh = DEPTH * Math.tan(THREE.MathUtils.degToRad(fov / 2)), hw = hh * aspect;
    // narrow screens (4:3) leave less room beside the keep and lighthouse: pieces shrink a little there
    const k = THREE.MathUtils.clamp((aspect - 1.1) / .68, .62, 1.12);
    for (const { p, piv, mesh } of items) {
      piv.position.set(p.side * (hw + p.at[0] * hh), p.at[1] * hh, -DEPTH);
      mesh.scale.set(Math.sign(mesh.scale.x) * p.size[0] * hh * k, p.size[1] * hh * k, 1);
    }
    fm.uniforms.halfT.value.set(Math.tan(THREE.MathUtils.degToRad(fov / 2)) * aspect, Math.tan(THREE.MathUtils.degToRad(fov / 2)));
  }
  function update(t, cam) {
    if (cam.aspect !== aspect || cam.fov !== fov) layout(cam);
    for (const { p, piv } of items) piv.rotation.z = p.side * (Math.sin(t * .55 + p.ph) * p.sway + Math.sin(t * 1.3 + p.ph * 2) * p.sway * .3);
  }
  return { root, update, live: [root] };
}

// ---------------------------------------------------------------- spark trail (?night: the blue butterfly's trail)
// A short ring of glowing sparks left behind a moving point; they drift down, twinkle and fade.
//   const tr = makeSparkTrail(n, [r, g, b]); scene.add(tr.points); tr.update(dt, [x, y, z]) every frame
export function makeSparkTrail(n = 30, color = [.45, 1.3, 2.6], life = 1.6) {
  const pos = new Float32Array(n * 3), age = new Float32Array(n).fill(1), sd = new Float32Array(n), rnd = mulberry32(17);
  for (let i = 0; i < n; i++) sd[i] = rnd();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('age', new THREE.BufferAttribute(age, 1)); g.setAttribute('sd', new THREE.BufferAttribute(sd, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: U.time, px: U.px, map: { value: soft() }, cS: { value: new THREE.Vector3(...color) } },
    vertexShader: `uniform float time,px;attribute float age,sd;varying float vA;void main(){float k=clamp(age,0.0,1.0);
      vA=(1.0-k)*(.55+.45*sin(time*14.0+sd*40.0));vec4 mv=modelViewMatrix*vec4(position,1.0);
      gl_PointSize=px*(.07+(1.0-k)*.12+sd*.04)/max(-mv.z,.1);gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D map;uniform vec3 cS;varying float vA;void main(){float a=texture2D(map,gl_PointCoord).a*max(vA,0.0);gl_FragColor=vec4(cS*a,a);}`,
  });
  const points = new THREE.Points(g, m); points.frustumCulled = false; points.renderOrder = 6;
  let head = 0, acc = 0;
  function update(dt, p) {
    for (let i = 0; i < n; i++) { age[i] = Math.min(1, age[i] + dt / life); pos[i * 3 + 1] -= dt * .35; }
    acc += dt;
    while (acc > life / n) { acc -= life / n;
      pos[head * 3] = p[0] + (rnd() - .5) * .35; pos[head * 3 + 1] = p[1] + (rnd() - .5) * .25; pos[head * 3 + 2] = p[2] + (rnd() - .5) * .35; age[head] = 0; head = (head + 1) % n; }
    g.attributes.position.needsUpdate = g.attributes.age.needsUpdate = true;
  }
  return { points, update };
}
