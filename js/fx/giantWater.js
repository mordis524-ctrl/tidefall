// WATER of the Longlegs Arch: the stream in the channel on its back, and the falls at both ends. Built every frame from places on its
// skeleton (sock_*), so the water stays water however the giant tilts: it leaves the lip, and then it only knows gravity.
import * as T from 'three';

const SHADE = `varying vec2 q;varying float born;uniform float time,on,off,glow;uniform vec3 deep,body,foam;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const material = (look, frag) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
  uniforms: { time: { value: 0 }, on: { value: 99 }, off: { value: -1 }, glow: { value: look.glow ?? 0 }, deep: { value: new T.Color(look.deep) }, body: { value: new T.Color(look.body) }, foam: { value: new T.Color(look.foam) } },
  vertexShader: 'attribute vec2 way;attribute float age;varying vec2 q;varying float born;void main(){q=way;born=age;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: SHADE + frag });

// A ribbon of w x n points whose corners are set in the world by `put`.
function ribbon(mat, w, n) {
  const g = new T.BufferGeometry(), count = w * n, pos = new Float32Array(count * 3), way = new Float32Array(count * 2), age = new Float32Array(count), ix = [];
  for (let j = 0; j < n; j++) for (let i = 0; i < w; i++) { way[(j * w + i) * 2] = i / (w - 1); way[(j * w + i) * 2 + 1] = j / (n - 1); if (i < w - 1 && j < n - 1) { const a = j * w + i; ix.push(a, a + 1, a + w, a + 1, a + w + 1, a + w); } }
  g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('way', new T.BufferAttribute(way, 2)); g.setAttribute('age', new T.BufferAttribute(age, 1).setUsage(T.DynamicDrawUsage)); g.setIndex(ix);
  const m = new T.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 3; m.userData.painted = true;
  return { m, put(i, j, x, y, z, a = 0) { const k = j * w + i; pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; age[k] = a; }, done() { g.attributes.position.needsUpdate = true; g.attributes.age.needsUpdate = true; } };
}

export function archWater(scene, body, look, U) {
  const root = new T.Group(); root.name = 'archWater'; scene.add(root);
  const find = n => body.getObjectByName(n), S = Object.fromEntries(['sock_lip', 'sock_chanf', 'sock_chanb', 'sock_tail', 'sock_drip'].map(n => [n, find(n)]));
  const P = Object.fromEntries(Object.keys(S).map(k => [k, new T.Vector3()])), side = new T.Vector3(), fwd = new T.Vector3(), up = new T.Vector3(), q = new T.Quaternion(), v = new T.Vector3(), last = new T.Vector3(), vel = new T.Vector3();
  const fallMat = () => material(look, `void main(){float x=q.x,edge=smoothstep(0.,.10,x)*smoothstep(1.,.90,x);if(born>on||born<off)discard;
     float s=n(vec2(x*9.,born*3.2-time*5.4)),t=n(vec2(x*23.,born*6.-time*9.)),f=smoothstep(.50,.80,s*.6+t*.45+q.y*.12);float a=edge*(.62+.34*f)*(1.-.35*smoothstep(.55,1.,q.y)*step(t,.45));
     vec3 c=mix(deep,body,.2+.75*s);c=mix(c,foam,f*.72);c+=glow*body*.18;gl_FragColor=vec4(c,a);}`);
  const mats = [fallMat(), fallMat(), fallMat()], N = 13, W = 6, falls = mats.map(m => ribbon(m, W, N));
  const stream = ribbon(material(look, `void main(){float d=abs(q.y-.5)*2.,dir=sign(q.y-.5);float s=n(vec2(q.x*8.,q.y*11.-dir*time*1.5)),f=smoothstep(.66,.86,s*.7+.42*n(vec2(q.x*19.,q.y*20.-dir*time*3.2)));float e=smoothstep(0.,.08,q.x)*smoothstep(1.,.92,q.x);vec3 c=mix(deep,body,.3+.5*s);c=mix(c,foam,max(f*.5,(1.-e)*.45));c+=glow*body*.12;gl_FragColor=vec4(c,.86*on/99.);}`), 2, 9);
  for (const r of [...falls, stream]) root.add(r.m);
  let part = 0, flow = 1, since = 99, time = 0, first = true, burst = 0;
  const landings = [{ x: 0, z: 0, on: false }, { x: 0, z: 0, on: false }, { x: 0, z: 0, on: false }];
  // one fall: from the lip (its middle, its half width, its speed over the edge, how far it is pushed aside) down to the ground
  function fall(r, at, half, shift, out, aside, k, wind) {
    const y0 = at.y; const g = 9.8, total = (out.y + Math.sqrt(out.y * out.y + 2 * g * Math.max(.1, y0))) / g;
    for (let j = 0; j < N; j++) { const t = total * (j / (N - 1)) ** .8; for (let i = 0; i < W; i++) { const u = (i / (W - 1) * 2 - 1), w = half * (1 + .30 * t * k), sx = shift + u * w + aside * (t * 1.15) * (1 + u * .25);
      r.put(i, j, at.x + side.x * sx + (out.x + wind.x) * t, Math.max(.07, y0 + side.y * (shift + u * half) + out.y * t - g / 2 * t * t - .05 * Math.abs(u) * j / N), at.z + side.z * sx + (out.z + wind.z) * t, t); } }
    r.done(); return [at.x + side.x * (shift + aside * total * 1.15) + (out.x + wind.x) * total, at.z + side.z * (shift + aside * total * 1.15) + (out.z + wind.z) * total, total];
  }
  return { root, landings,
    // want = 1 the falls run, 0 they stop (what is already in the air still comes down). parted: 0 a curtain over the face, 1 a mane beside it
    set(want, parted) { if (want !== flow) { flow = want; since = 0; } part = parted; }, burst(k) { burst = k; },
    update(dt, share = 1) {
      time += dt; since += dt; burst = Math.max(0, burst - dt); body.updateWorldMatrix(true, true); for (const k in S) S[k].getWorldPosition(P[k]); S.sock_lip.getWorldQuaternion(q); side.set(1, 0, 0).applyQuaternion(q); fwd.copy(P.sock_chanf).sub(P.sock_chanb).normalize();
      if (first) { last.copy(P.sock_lip); first = false; } v.copy(P.sock_lip).sub(last).divideScalar(Math.max(dt, 1e-3)); if (v.length() < 12) vel.lerp(v, Math.min(1, dt * 6)); last.copy(P.sock_lip);
      for (const m of mats) { m.uniforms.time.value = time; m.uniforms.on.value = flow ? since : 99; m.uniforms.off.value = flow ? -1 : since; } stream.m.material.uniforms.time.value = time;
      const wet = flow || since < 2.2; for (const f of falls) f.m.visible = wet; const lv = stream.m.material.uniforms.on; lv.value += ((flow ? 99 : 0) - lv.value) * Math.min(1, dt * 2.2); stream.m.visible = lv.value > 2;
      const wide = 1.4 - part * .4, push = 1.5 + burst * 3.5, half = .27 * U * share, drag = { x: vel.x * .35, z: vel.z * .35 };
      up.set(fwd.x * push, fwd.y * push + burst * 3, fwd.z * push);
      const a1 = fall(falls[0], P.sock_lip, half * wide * .52, half * wide * .5 + part * .16 * U, up, part * 1.35, 1, drag), a2 = fall(falls[1], P.sock_lip, half * wide * .52, -half * wide * .5 - part * .16 * U, up, -part * 1.35, 1, drag);
      up.set(-fwd.x * push, -fwd.y * push + burst * 3, -fwd.z * push); const a3 = fall(falls[2], P.sock_tail, half * .95, 0, up, 0, 1, drag);
      [a1, a2, a3].forEach(([x, z, t], i) => { const L = landings[i]; L.x = x; L.z = z; L.on = flow ? since > t : since < t; });
      for (let j = 0; j < 9; j++) { const k = j / 8, b = P.sock_tail, c = P.sock_chanb, d = P.sock_chanf, e = P.sock_lip; if (k < .1) v.copy(b).lerp(c, k / .1); else if (k > .86) v.copy(d).lerp(e, (k - .86) / .14); else v.copy(c).lerp(d, (k - .1) / .76); const w = .275 * U * share; stream.put(0, j, v.x - side.x * w, v.y - side.y * w + .02, v.z - side.z * w); stream.put(1, j, v.x + side.x * w, v.y + side.y * w + .02, v.z + side.z * w); } stream.done();
    },
    dispose() { root.removeFromParent(); for (const r of [...falls, stream]) { r.m.geometry.dispose(); r.m.material.dispose(); } } };
}
