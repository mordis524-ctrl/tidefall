// A JET of wine from Old Vinegar's tap: a tube along a falling curve, its skin streaked and running, wider and rougher toward the end.
import * as T from 'three';
export function createJet(scene, look) {
  const N = 16, K = 8, g = new T.BufferGeometry(), pos = new Float32Array(N * K * 3), way = new Float32Array(N * K * 2), ix = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < K; i++) { way[(j * K + i) * 2] = i / K; way[(j * K + i) * 2 + 1] = j / (N - 1); if (j < N - 1) { const a = j * K + i, b = j * K + (i + 1) % K; ix.push(a, b, b + K, a, b + K, a + K); } }
  g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('way', new T.BufferAttribute(way, 2)); g.setIndex(ix);
  const u = { time: { value: 0 }, reach: { value: 0 }, core: { value: new T.Color(look.core) }, edge: { value: new T.Color(look.edge) } };
  const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, vertexShader: 'attribute vec2 way;varying vec2 q;void main(){q=way;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 q;uniform float time,reach;uniform vec3 core,edge;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){if(q.y>reach)discard;float x=abs(q.x-.5)*2.;float s=n(vec2(x*7.,q.y*10.-time*7.)),t=n(vec2(x*15.,q.y*24.-time*13.));if(q.y>.72&&t<(q.y-.72)*2.6)discard;float f=smoothstep(.56,.80,s*.6+t*.45);gl_FragColor=vec4(mix(core*(.62+.5*s),edge,f),.88-.35*q.y);}` }));
  m.frustumCulled = false; m.renderOrder = 4; m.visible = false; m.userData.painted = true; scene.add(m); let want = false, k = 0; const c = Array.from({ length: N }, () => new T.Vector3());
  const J = { live: false, on(v) { want = v; }, end: s => c[Math.min(N - 1, 9 + Math.floor(s * 7))],
    update(dt, from, face, long) { u.time.value += dt; k = Math.max(0, Math.min(1, k + dt * (want ? 4 : -5))); m.visible = k > .01; J.live = k > .6; u.reach.value = k; if (!m.visible) return; const s = Math.sin(face), co = Math.cos(face), wob = u.time.value * 9;
      for (let j = 0; j < N; j++) { const a = j / (N - 1), d = a * long, y = Math.max(.12, from.y + .35 * Math.sin(a * 2.2) - from.y * a * a * .95), sw = Math.sin(wob - a * 6) * .12 * a; c[j].set(from.x + s * d + co * sw, y, from.z + co * d - s * sw); const r = .12 + .62 * a ** 1.3; for (let i = 0; i < K; i++) { const b = i / K * 6.283, o = (j * K + i) * 3, w = r * (1 + .18 * Math.sin(b * 3 + wob * 1.7 - a * 9)); pos[o] = c[j].x + co * Math.cos(b) * w; pos[o + 1] = Math.max(.05, y + Math.sin(b) * w * .7); pos[o + 2] = c[j].z - s * Math.cos(b) * w; } } g.attributes.position.needsUpdate = true; },
    dispose() { m.removeFromParent(); g.dispose(); m.material.dispose(); } }; return J;
}
