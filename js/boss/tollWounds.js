// WHAT THE PHASES DO TO THE TOLLKEEPER'S BODY, so that everybody sees from above which phase it is. `open` = 0, .66, 1 (js/fx/tollSkin.js):
//   his bell breaks (it never bends: pieces of it are missing), light pours out of the holes, sea water runs off him, the head of his club glows.
// The holes, the wet edges and the club's carving are in the shader (js/fx/tollSkin.js). Looks only. Six draws, none in phase 1.
import * as THREE from 'three';
import { NOISE } from '../fx/lookKit.js';
import { TOLL_LOOK, TOLL_BITES, TOLL_WOUND as W } from '../data/tollkeeper.js';

const N = W.drops, v = new THREE.Vector3(), q = new THREE.Object3D();
export function tollWounds({ scene, groundY }) {
  let built = null, t = 0; const parts = () => [built.pour, built.ball, built.run, built.rays, built.heart];
  const bill = (r, body, order, back = 0) => {   // a picture that always looks at the camera
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false,
      uniforms: { t: { value: 0 }, w: { value: 0 }, lit: { value: 0 }, light: { value: new THREE.Color(...TOLL_LOOK.crack.light) }, core: { value: new THREE.Color(...TOLL_LOOK.crack.core) } },
      vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 q; uniform float t,w,lit; uniform vec3 light,core; ${NOISE} void main(){ float r=length(q), g=atan(q.x,-q.y), a=0.; vec3 c=light; ${body} if(a<.01) discard; gl_FragColor=vec4(c,clamp(a,0.,.95));
      #include <colorspace_fragment>
      }` }));
    m.onBeforeRender = (rr, sc, cam) => { const on = m.userData.on; if (on) { on.getWorldPosition(m.position); m.position.y += m.userData.up || 0; }   // read here, not in update(): his clip moves the bone after that
      m.quaternion.copy(cam.quaternion); m.updateMatrixWorld(); if (back) { v.copy(m.position).sub(cam.position).setLength(back); m.matrixWorld.elements[12] += v.x; m.matrixWorld.elements[13] += v.y; m.matrixWorld.elements[14] += v.z; } m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); };
    m.frustumCulled = false; m.renderOrder = order; m.visible = false; scene.add(m); return m;
  };
  function build() {
    if (built) return built;
    // light that pours out of the open bell: broad soft shafts, brightest downward and forward, a glow that stands around the bell
    const pour = bill(W.shine, `float ray=n(vec2(g*2.6+3.,t*.22))*.55+n(vec2(g*7.-t*.16,t*.35))*.45, down=.45+.55*smoothstep(3.1,.5,abs(g)); float len=mix(.42,.98,ray)*down;
      float shaft=smoothstep(.40,.72,ray)*smoothstep(len,len*.25,r)*smoothstep(.10,.30,r), halo=pow(max(0.,1.-r*1.1),1.35);
      c=mix(light,core,clamp(shaft*.6+halo*.5,0.,1.)); a=w*(shaft*(.62+.25*lit)+halo*(.70+.25*lit))*(.92+.08*sin(t*7.));`, 6, 1.0);   // 1 m behind him: it shines around him and never lies over his armor like fog
    const ball = bill(W.clubGlow, `float f=n(vec2(g*4.+t,r*5.-t*1.6)); c=mix(light,core,smoothstep(.7,.1,r)*.7); a=w*pow(max(0.,1.-r),1.2)*(.85+.5*f);`, 6, .45);
    const run = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(.10, .74, .74), transparent: true, opacity: .85, depthWrite: false }), N); run.frustumCulled = false; run.renderOrder = 5; run.visible = false; scene.add(run);
    return built = { pour, ball, run, rays: rays(), heart: heart(), from: Array.from({ length: N }, (_, i) => ({ i, t: i / N, x: 0, y: -99, z: 0, vy: 0, vx: 0, vz: 0 })) };
  }
  const BONES = ['bellL', 'bellR', 'shL', 'shR', 'foreL', 'foreR', 'handL', 'chest', 'cf03', 'cb13'];
  // shafts of light that stand out of the crack and of the two bites. They live on the head bone, in the model's own space (the bone sits at .555)
  const WALL = [[.55, .235], [.60, .220], [.64, .188], [.70, .170], [.78, .147], [.86, .135], [.92, .065]], BACK = -.025, at = (pts, y, c = 1) => { let i = 1; while (i < pts.length - 1 && y > pts[i][0]) i++; const [a, b] = [pts[i - 1], pts[i]], k = Math.min(1, Math.max(0, (y - a[0]) / (b[0] - a[0]))); return a[c] + (b[c] - a[c]) * k; };
  function rays() {
    const o = [], d = [], q2 = [], idx = [], add = (x, y, z, dx, dy, dz, wide, long, from, seed) => { const n = o.length / 3; for (const [side, far] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { o.push(x, y - .555, z + BACK); d.push(dx * long, dy * long, dz * long); q2.push(side * wide, far, from, seed); } idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); };
    const h = i => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
    for (let i = 0; i < 15; i++) { const y = .565 + i / 14 * .30, x = at(TOLL_BITES.crack, y), z = at(WALL, y) * .9, a = (h(i) - .5) * 1.5; add(x, y, z, Math.sin(a), (y - .70) * 1.7 + (h(i + 40) - .5) * .5, Math.cos(a), .020 + .5 * at(TOLL_BITES.crack, y, 2), .55 + .6 * h(i + 20), y > .80 ? .7 : 0, h(i + 60)); }
    TOLL_BITES.rim.forEach(([g, wide, tall, from], j) => { for (let i = 0; i < 6; i++) { const u = (i + .5) / 6 * 2 - 1, a = g + u * wide * .75, y = .565 + tall * .35 * (1 - Math.abs(u)), r = at(WALL, y) * .9, b = a + u * .35; add(Math.sin(a) * r, y, Math.cos(a) * r, Math.sin(b), -.25 + (h(i + j * 9) - .5) * .5, Math.cos(b), .040, .6 + .5 * h(i + 7 + j * 5), from, h(i + 80 + j * 11)); } });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(o, 3)); geo.setAttribute('out_', new THREE.Float32BufferAttribute(d, 3)); geo.setAttribute('q2', new THREE.Float32BufferAttribute(q2, 4)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, uniforms: { t: { value: 0 }, w: { value: 0 }, lit: { value: 0 }, reach: { value: W.beam }, light: { value: new THREE.Color(...TOLL_LOOK.crack.light) }, core: { value: new THREE.Color(...TOLL_LOOK.crack.core) } },
      vertexShader: `attribute vec3 out_; attribute vec4 q2; uniform float t,w,lit,reach; varying float u,v,s; void main(){ u=q2.y; v=sign(q2.x); s=q2.w; float on=smoothstep(q2.z,q2.z+.3,w), wave=.72+.28*sin(t*(1.1+s)+s*40.);
        vec4 a=modelViewMatrix*vec4(position,1.), b=modelViewMatrix*vec4(position+out_*reach*(.55+.45*w)*wave*on*(1.+.35*lit),1.); vec2 d=b.xy-a.xy; float l=length(d); vec2 n=l>1e-4?vec2(-d.y,d.x)/l:vec2(1.,0.); float size=length(modelViewMatrix[0].xyz);
        vec4 p=mix(a,b,u); p.xy+=n*q2.x*size*(1.+1.9*u)*on; gl_Position=projectionMatrix*p; }`,
      fragmentShader: `uniform float t,w,lit; uniform vec3 light,core; varying float u,v,s; void main(){ float e=1.-abs(v); float a=smoothstep(0.,.75,e)*pow(1.-u,1.2)*smoothstep(0.,.30,u)*1.5*(.46+.18*sin(t*(2.+3.*s)+s*50.))*(1.+.4*lit); vec3 c=mix(light,core,clamp((1.-u)*e*1.1,0.,1.)*.75); gl_FragColor=vec4(c,clamp(a,0.,.9)*min(1.,w*1.6));
      #include <colorspace_fragment>
      }` }));
    m.frustumCulled = false; m.renderOrder = 6; m.visible = false; scene.add(m); return m;
  }
  // what lives in the bell: a flame of sea light on the neck, solid, so nothing behind it has to be drawn clean
  function heart() {
    const m = new THREE.Mesh(new THREE.LatheGeometry([[0, .50], [.150, .515], [.158, .56], [.146, .62], [.118, .69], [.080, .76], [.040, .82], [0, .86]].map(([r, y]) => new THREE.Vector2(r, y - .555)), 28).translate(0, 0, BACK), new THREE.ShaderMaterial({ toneMapped: false, uniforms: { t: { value: 0 }, w: { value: 0 }, lit: { value: 0 }, light: { value: new THREE.Color(...TOLL_LOOK.crack.light) }, core: { value: new THREE.Color(...TOLL_LOOK.crack.core) } },
      vertexShader: 'uniform float t,w; varying vec3 N,P; void main(){ P=position; N=normalize(normalMatrix*normal); vec3 p=position; float up=clamp((p.y+.055)/.36,0.,1.); p.xz+=vec2(sin(t*3.1+p.y*14.),cos(t*2.6+p.y*11.))*.018*up; p.xz*=.55+.45*w; p.y=(p.y+.055)*(.6+.4*w)-.055; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }',
      fragmentShader: `varying vec3 N,P; uniform float t,w,lit; uniform vec3 light,core; ${NOISE} void main(){ float f=clamp(normalize(N).z,0.,1.), g=atan(P.x,P.z), y=(P.y+.055)/.36, s=n(vec2(g*2.4+t*.3,y*4.-t*1.9))*.6+n(vec2(g*5.,y*9.-t*3.1))*.4; float v=f*(.75+.5*s)*(.80+.30*lit)-.25*y; vec3 c=mix(vec3(.004,.10,.15),light,smoothstep(.10,.50,v)); c=mix(c,core*.96,smoothstep(.46,.80,v)); gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }` })); m.frustumCulled = false; m.visible = false; scene.add(m); return m;
  }
  // light gathers in his club while he lifts it for a slam (every phase)
  let up = 0, upFor = 0; const lift = seconds => { up = upFor = seconds; };
  function update(dt, e, skin) {
    up = Math.max(0, up - dt); const club = up > 0 ? (1 - up / upFor) ** 1.6 : 0, open = skin.open; if (!e || open < .02 && !club || e.dying || !e.g.visible) { if (built) for (const m of parts()) m.visible = false; return; }
    t += dt; const { pour, ball, run, rays, heart, from } = build(), body = e.mdl?.body, bone = n => body?.getObjectByName(n), lit = Math.min(1, Math.max(0, skin.level - .6) * 1.6);
    const head = bone('head'); pour.userData.on = head; pour.userData.up = W.up; pour.visible = !!head;
    const tip = bone('head_club'); ball.userData.on = tip; ball.visible = !!tip;
    if (head && rays.parent !== head) head.add(rays, heart); rays.visible = heart.visible = !!head;
    if (open < .02) pour.visible = rays.visible = heart.visible = false;
    for (const m of [pour, ball, rays, heart]) { const u = m.material.uniforms; u.t.value = t; u.w.value = m === ball ? Math.max(open, club * 1.15) : open; u.lit.value = lit; } ball.scale.setScalar(1 + club * W.clubLift);
    const y0 = groundY(e.g.position.x, e.g.position.z), live = Math.round(N * open); run.visible = live > 0; run.count = live;
    for (let i = 0; i < live; i++) {   // drops: they start on him wherever he is just now and fall
      const d = from[i]; d.t += dt; d.vy -= 9 * dt; d.x += d.vx * dt; d.z += d.vz * dt; d.y += d.vy * dt;
      if (d.y < y0 + .04 || d.y > 40) { const b = bone(BONES[(i * 7 + Math.floor(t * 3)) % BONES.length]); if (!b) continue; b.getWorldPosition(v); const a = Math.random() * 6.283, r = .25 + Math.random() * .45; d.x = v.x + Math.sin(a) * r; d.z = v.z + Math.cos(a) * r; d.y = v.y - .1 - Math.random() * .3; d.vx = Math.sin(a) * .35; d.vz = Math.cos(a) * .35; d.vy = -Math.random(); }
      q.position.set(d.x, d.y, d.z); const s = .017 + (i % 4) * .006; q.scale.set(s, s * (1.8 - d.vy * .85), s); q.updateMatrix(); run.setMatrixAt(i, q.matrix);
    } run.instanceMatrix.needsUpdate = true;
  }
  function warm() { const b = build(), all = parts(); for (const m of all) { m.userData.on = null; m.visible = true; m.position.set(0, -60, 0); if (m.material.uniforms) m.material.uniforms.w.value = 1; } return () => { for (const m of all) m.visible = false; for (const m of [b.run, b.rays, b.heart]) m.position.set(0, 0, 0); }; }
  const clear = () => { up = 0; if (built) for (const m of parts()) m.visible = false; };
  return { update, warm, lift, clear, get parts() { return built; } };
}
