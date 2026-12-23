// NIGHT TITLE: grass and flowers of the two near meadows. One instanced draw: painted cards that face the camera and sway.
// Where they stand and how bright the ground is there comes from the bake (title.json "tufts": x, y, z in cm, moonlight, lamplight 0..255).
import * as THREE from 'three';
import { mulberry32 } from '../../core.js';
import { U } from '../titleArt.js';
const col = h => new THREE.Color(h).convertLinearToSRGB();
function cards(look) {   // 4 x 2 cells: 4 grass clumps (grey: the ramp gives the color) and 4 kinds of flowers
  const S = 256, c = document.createElement('canvas'); c.width = S * 4; c.height = S * 2; const g = c.getContext('2d'), rnd = mulberry32(44);
  const blade = (x, h, lean, w, a, b) => { const gr = g.createLinearGradient(0, S, 0, S - h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, S); g.quadraticCurveTo(x - w * .7 + lean * .25, S - h * .6, x + lean, S - h); g.quadraticCurveTo(x + w * .9 + lean * .3, S - h * .5, x + w, S); g.fill(); };
  for (let i = 0; i < 4; i++) { g.save(); g.translate(i * S, 0); g.beginPath(); g.rect(0, 0, S, S); g.clip();
    const n = 9 + i * 2; for (let k = 0; k < n; k++) { const t = (k + .5) / n, sh = .55 + rnd() * .45; blade(S * (.28 + .44 * t), S * (.55 + .4 * rnd()) * (1 - Math.abs(t - .5) * .7), (t - .5) * S * .62 + (rnd() - .5) * 26, 8 + rnd() * 6, `rgb(${40 * sh},${40 * sh},${40 * sh})`, `rgb(${255 * sh},${255 * sh},${255 * sh})`); }
    g.restore(); }
  look.meadow.flowers.forEach((h, i) => { g.save(); g.translate(i * S, S); g.beginPath(); g.rect(0, 0, S, S); g.clip();
    for (let k = 0; k < 6; k++) blade(S * (.35 + .06 * k), S * (.35 + .2 * rnd()), (k - 2.5) * 22, 8, '#0c3a4c', '#58b487');
    const heads = i % 2 ? [[.3, .3, 38], [.62, .2, 44], [.74, .5, 32], [.42, .56, 30]] : [[.5, .24, 52], [.24, .46, 38], [.76, .48, 40]];
    for (const [x, y, r] of heads) { const X = x * S, Y = y * S; g.strokeStyle = '#2d8a72'; g.lineWidth = 6; g.beginPath(); g.moveTo(S * .5, S); g.quadraticCurveTo(X, S * .8, X, Y); g.stroke();
      g.save(); g.translate(X, Y); g.scale(1, .82); g.rotate(rnd() * 6); const p = g.createRadialGradient(0, 0, r * .1, 0, 0, r); p.addColorStop(0, '#ffffff'); p.addColorStop(.35, h); p.addColorStop(1, '#ffffff'); 
      for (let q = 0; q < 5; q++) { g.rotate(Math.PI * .4); g.fillStyle = h; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-r * .75, -r * .5, -r * .4, -r * 1.12, 0, -r * .86); g.bezierCurveTo(r * .4, -r * 1.12, r * .75, -r * .5, 0, 0); g.fill(); const pg = g.createLinearGradient(0, 0, 0, -r); pg.addColorStop(0, 'rgba(120,30,120,.55)'); pg.addColorStop(.55, 'rgba(255,255,255,0)'); pg.addColorStop(1, 'rgba(255,255,255,.75)'); g.fillStyle = pg; g.fill(); }
      g.fillStyle = '#ffd36e'; g.beginPath(); g.arc(0, 0, r * .2, 0, 7); g.fill(); g.restore(); }
    g.restore(); });
  const t = new THREE.CanvasTexture(c); return t;
}
export function makeMeadow(look, shared, tufts) {
  const n = tufts.length / 5, a = new Float32Array(n * 3), b = new Float32Array(n * 4), d = new Float32Array(n * 2), rnd = mulberry32(9);
  for (let i = 0; i < n; i++) {   // nearest first: what they hide is never painted
    const j = (n - 1 - i) * 5, x = tufts[j] / 100, z = tufts[j + 2] / 100; a.set([x, tufts[j + 1] / 100, z], i * 3);
    const patch = Math.sin(x * .9 + 2) * Math.sin(z * 1.1 + x * .4) + .5 * Math.sin(x * 2.3 - z * 1.7), fl = rnd() < (patch > .35 ? .34 : .035);   // flowers grow in drifts
    b.set([fl ? 4 + Math.floor(rnd() * 4) : Math.floor(rnd() * 4), fl ? .62 + rnd() * .35 : .55 + rnd() * .6, rnd(), (rnd() < .5 ? -1 : 1)], i * 4); d.set([tufts[j + 3] / 255, tufts[j + 4] / 255], i * 2); }
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1).translate(0, .5, 0); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv; g.instanceCount = n;
  g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 3)); g.setAttribute('b', new THREE.InstancedBufferAttribute(b, 4)); g.setAttribute('d', new THREE.InstancedBufferAttribute(d, 2));
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...shared, time: U.time, map: { value: cards(look) }, lo: { value: col(look.meadow.grassLow) }, mid: { value: col(look.meadow.grassMid) }, hi: { value: col(look.meadow.grassTop) } },
    vertexShader: `uniform float time;attribute vec3 a;attribute vec4 b;attribute vec2 d;varying vec2 vU;varying float vF,vT;varying vec2 vL;
      void main(){vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])+vec3(1e-4,0.,0.));float s=b.y,side=b.w;float sw=(sin(time*1.2+a.x*.5+a.z*.35)*.09+sin(time*2.6+b.z*20.)*.03)*uv.y*uv.y;
        vec3 p=a+r*(position.x*s*side+sw*s)+vec3(0.,position.y*s*(.85+.4*b.z)-.05,0.);float k=floor(b.x+.5);vF=step(3.5,k);vU=vec2((mod(k,4.)+uv.x*.98+.01)/4.,(1.-vF+uv.y*.98+.01)/2.);vT=uv.y;vL=d;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform sampler2D map;uniform vec3 lo,mid,hi;varying vec2 vU;varying float vF,vT;varying vec2 vL;
      void main(){vec4 t=texture2D(map,vU);if(t.a<.5)discard;float l=.52+.72*vL.x;float k=clamp(t.r*(.35+.75*vT)*1.12,0.,1.);vec3 g=mix(lo,mid,smoothstep(0.,.55,k));g=mix(g,hi,smoothstep(.45,1.,k));g=mix(mid*vec3(.55,.86,.92),g,smoothstep(.02,.42,vT));g=g*l+vec3(1.,.62,.24)*vL.y*(.25+t.r*.75)*vT*.75;
        vec3 f=t.rgb*(.62+.45*vL.x)+t.rgb*vec3(1.,.55,.2)*vL.y*.7;gl_FragColor=vec4(mix(g,f,vF),1.);}` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -2; return o;   // before the bank behind it, so hidden ground is never painted
}

// The fringe: turf hanging over the edge of the banks in two close rows, dark at the root with moonlit tips.
// fringe (title.json): x, y, z in cm, moonlight, lamplight 0..255, angle of the edge in 1/100 radians, row (0 upper, 1 lower).
function fringeArt() {
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), rnd = mulberry32(31);
  for (let q = 0; q < 2; q++) { g.save(); g.translate(q * 256, 0); g.beginPath(); g.rect(1, 0, 254, H); g.clip();
    g.fillStyle = 'rgb(66,66,66)'; g.beginPath(); g.moveTo(26, 70); g.quadraticCurveTo(40, 4, 128, 6); g.quadraticCurveTo(216, 4, 230, 70); g.quadraticCurveTo(128, 130, 26, 70); g.fill();   // a rounded root, never a straight cut
    for (let k = 0; k < 46; k++) { const x = 30 + rnd() * 196, y = 14 + rnd() * 34 + Math.abs(x - 128) * .16, L = (95 + rnd() * 130) * (1 - Math.abs(x - 128) / 330), w = 7 + rnd() * 6, b = (x - 128) * .16 + (rnd() - .5) * 34, s = .72 + rnd() * .28;
      const gr = g.createLinearGradient(0, y, 0, y + L); gr.addColorStop(0, `rgb(${70 * s},${70 * s},${70 * s})`); gr.addColorStop(.55, `rgb(${150 * s},${150 * s},${150 * s})`); gr.addColorStop(1, `rgb(${255 * s},${255 * s},${255 * s})`);
      g.fillStyle = gr; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w + b * .2, y + L * .6, x + b, y + L); g.quadraticCurveTo(x + w * 1.2 + b * .3, y + L * .5, x + w, y); g.fill(); }
    g.restore(); }
  const t = new THREE.CanvasTexture(c); return t;
}
export function makeFringe(look, shared, list) {
  const n = list.length / 7, a = new Float32Array(n * 3), b = new Float32Array(n * 4), d = new Float32Array(n * 2), rnd = mulberry32(12);
  for (let i = 0; i < n; i++) { const j = i * 7; a.set([list[j] / 100, list[j + 1] / 100, list[j + 2] / 100], i * 3); b.set([list[j + 5] / 100, .78 + rnd() * .34, rnd(), list[j + 6]], i * 4); d.set([list[j + 3] / 255, list[j + 4] / 255], i * 2); }
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1).translate(0, -.5, 0); g.index = q.index; g.attributes.position = q.attributes.position; g.attributes.uv = q.attributes.uv; g.instanceCount = n;
  g.setAttribute('a', new THREE.InstancedBufferAttribute(a, 3)); g.setAttribute('b', new THREE.InstancedBufferAttribute(b, 4)); g.setAttribute('d', new THREE.InstancedBufferAttribute(d, 2));
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...shared, time: U.time, map: { value: fringeArt() }, lo: { value: col(look.meadow.fringe[0]) }, mid: { value: col(look.meadow.fringe[1]) }, hi: { value: col(look.meadow.fringe[2]) } },
    vertexShader: `uniform float time;attribute vec3 a;attribute vec4 b;attribute vec2 d;varying vec2 vU;varying float vT;varying vec2 vL;
      void main(){vec3 cam=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])+vec3(1e-4,0.,0.));vec3 tg=vec3(cos(b.x),0.,sin(b.x));if(dot(tg,cam)<0.)tg=-tg;vec3 r=normalize(tg*.7+cam*.3);vec3 o=vec3(-sin(b.x),0.,cos(b.x));
        float h=1.-uv.y;vec3 p=a+r*position.x*b.y*.86+o*(.05+.16*sin(h*2.2)-b.w*.03)+vec3(0.,.12+position.y*b.y*(.62+.2*b.z),0.);p+=r*sin(time*1.1+a.x*.8+b.z*5.)*.035*h*h;
        vU=vec2((step(.5,b.z)+uv.x)*.5,uv.y);vT=h;vL=d;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform sampler2D map;uniform vec3 lo,mid,hi;varying vec2 vU;varying float vT;varying vec2 vL;
      void main(){vec4 t=texture2D(map,vU);if(t.a<.5)discard;float k=t.r;vec3 g=mix(mix(lo,mid,.55),mid*1.12,smoothstep(.15,.5,k));g=mix(g,hi,smoothstep(.45,.98,k));
        gl_FragColor=vec4(g*(.74+.55*vL.x)+vec3(1.,.62,.24)*vL.y*k*.55,1.);}` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -2; return o;   // before the bank behind it, so hidden ground is never painted
}
