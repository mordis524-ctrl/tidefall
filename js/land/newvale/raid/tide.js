// WHAT SHOWS THAT THEY COME OUT OF WATER: two cold lights under the surface before anybody is there, rings around everybody who stands in it, and dark wet footprints behind them that dry slowly.
//   tide.update(dt, clock, crew)      crew = [{ e, tall, eyes (bone) }]. Three draws in all. At true heights, the sea is 0.
import * as THREE from 'three';
const RINGS = 18, EYES = 18, STEPS = 150;
export function createTide({ root, H }) {
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Z = new THREE.Vector3(), quad = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), time = { value: 0 }, own = (o, n, r) => { o.name = 'nv:raid' + n; o.userData.painted = true; o.frustumCulled = false; o.renderOrder = r; o.count = 0; root.add(o); return o; };
  const inst = (n, size) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size); a.setUsage(THREE.DynamicDrawUsage); return a; };
  // rings: foam that opens around legs and chests
  const rg = quad.clone(), rk = inst(RINGS, 2); rg.setAttribute('k', rk); const rings = own(new THREE.InstancedMesh(rg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: time }, vertexShader: 'attribute vec2 k; varying vec2 p,q; void main(){ p=uv*2.-1.; q=k; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p,q; uniform float t; float h(vec2 x){ return fract(sin(dot(x,vec2(12.9,78.2)))*43758.5); } float n(vec2 x){ vec2 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float r=length(p),a=atan(p.y,p.x),w=.10*(n(vec2(a*2.5+q.y*9.,t*.7))-.5); float u=fract(t*.42+q.y),v=fract(t*.42+q.y+.5); float one=smoothstep(.055,.0,abs(r+w-.30-.62*u))*(1.-u),two=smoothstep(.055,.0,abs(r+w-.30-.62*v))*(1.-v),rim=smoothstep(.09,.0,abs(r+w-.29))*.95; float al=max(rim,max(one,two)*.75)*q.x*smoothstep(1.,.8,r); if(al<.01) discard; gl_FragColor=vec4(vec3(.86,.97,1.),al);
      #include <colorspace_fragment>
      }` }), RINGS), 'Rings', 4);
  // eyes: the light of them, bigger and dimmer the deeper they are
  const eg = new THREE.PlaneGeometry(1, 1), ek = inst(EYES, 1); eg.setAttribute('k', ek); const eyes = own(new THREE.InstancedMesh(eg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { t: time }, vertexShader: 'attribute float k; varying vec2 p; varying float a; void main(){ p=uv*2.-1.; a=k; vec4 c=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.); float s=length(instanceMatrix[0].xyz); c.xy+=position.xy*vec2(s,s*mix(.55,1.,step(1.,abs(k)))); c.z+=.25; gl_Position=projectionMatrix*c; }',
    fragmentShader: `varying vec2 p; varying float a; void main(){ float x=abs(p.x)-.26; vec2 q=vec2(x,p.y); float d=length(q*vec2(1.,1.35)); float g=.95*exp(-d*d*46.)+.34*exp(-d*4.6)*smoothstep(1.,.35,length(p)); g*=abs(a)>1.?abs(a)-1.:abs(a); if(g<.004) discard; gl_FragColor=vec4(vec3(.30,1.,.92)*g,g);
      #include <colorspace_fragment>
      }` }), EYES), 'Eyes', 7);
  // footprints
  const sg = quad.clone(), sk = inst(STEPS, 1); sg.setAttribute('k', sk); const steps = own(new THREE.InstancedMesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'attribute float k; varying vec2 p; varying float a; void main(){ p=uv*2.-1.; a=k; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; varying float a; void main(){ float d=min(length((p-vec2(0.,.30))*vec2(1.35,1.6)),length((p+vec2(0.,.55))*vec2(1.7,2.1))); float al=smoothstep(1.,.55,d)*a*.46; if(al<.01) discard; gl_FragColor=vec4(.10,.13,.24,al);
      #include <colorspace_fragment>
      }` }), STEPS), 'Steps', 2); const trail = []; let next = 0;
  function step(e, m) { const p = e.g.position, f = e.g.rotation.y, d = m.last ? Math.hypot(p.x - m.last[0], p.z - m.last[1]) : 9; if (d < .62) return; m.last = [p.x, p.z]; m.side = -(m.side || 1); const x = p.x + Math.cos(f) * .19 * m.side * m.wide, z = p.z - Math.sin(f) * .19 * m.side * m.wide, y = H.groundAt(x, z); if (y < .05) return; const q = trail[next] ??= {}; next = (next + 1) % STEPS; Object.assign(q, { x, z, y, f, t: 0, s: m.wide }); }
  const marks = new Map();
  return {
    rings, eyes, steps, clear() { trail.length = 0; next = 0; marks.clear(); rings.count = eyes.count = steps.count = 0; },
    update(dt, clock, crew, glow, below) {          // below = the picture itself is under water
      time.value = clock; let r = 0, n = 0;
      for (const c of crew) {
        const e = c.e; if (e.dead || !e.g.visible) continue; const p = e.g.position, y = H.groundAt(p.x, p.z), m = marks.get(e) || (marks.set(e, { wide: c.kind === 'hauler' ? 1.5 : 1 }), marks.get(e)); if (e.g.scale.x > .5) step(e, m);
        if (y < -.03 && y + c.tall > .08 && r < RINGS) { const w = (c.kind === 'hauler' ? 2.5 : c.kind === 'cook' ? 2.0 : 1.55) * (y < -.25 ? 1 : .5 + 2 * -y); M.compose(V.set(p.x, .035, p.z), Q.identity(), Z.set(w, 1, w)); rings.setMatrixAt(r, M); rk.setXY(r, Math.min(1, (y + c.tall) / .4) * Math.min(1, -y * 5), c.ph); r++; }
        if (glow > .02 && n < EYES && c.head) { c.head.getWorldPosition(V); const hy = y + V.y + .14 * c.tall / 1.8, f = e.g.rotation.y, under = Math.max(0, .10 - hy), x = V.x + Math.sin(f) * .2, z = V.z + Math.cos(f) * .2; if (below) { const s = .5 * (c.kind === 'hauler' ? 1.25 : 1); M.compose(V.set(x, hy, z), Q.identity(), Z.set(s, s, s)); eyes.setMatrixAt(n, M); ek.setX(n, glow * below); n++; } else if (under < 1.5) { const s = (.62 + under * 1.35) * (c.kind === 'hauler' ? 1.25 : 1); M.compose(V.set(x, Math.max(hy, .10), z), Q.identity(), Z.set(s, s, s)); eyes.setMatrixAt(n, M); ek.setX(n, glow * (under ? .85 * (1 - under / 1.5) * (.75 + .25 * Math.sin(clock * 3 + c.ph * 9)) : .62)); n++; } }
      }
      rings.count = r; eyes.count = n; for (const q of [rings.instanceMatrix, eyes.instanceMatrix, rk, ek]) q.needsUpdate = true;
      let s = 0; for (const q of trail) { q.t += dt; const a = Math.min(1, (15 - q.t) / 6); if (a <= 0) continue; M.compose(V.set(q.x, q.y + .03, q.z), Q.setFromAxisAngle(Z.set(0, 1, 0), q.f + Math.PI), Z.set(.21 * q.s, 1, .30 * q.s)); steps.setMatrixAt(s, M); sk.setX(s++, a); } steps.count = s; steps.instanceMatrix.needsUpdate = sk.needsUpdate = true;
    },
  };
}
