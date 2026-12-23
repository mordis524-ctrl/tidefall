// WHAT THE PHASES DO TO THE TOLLKEEPER'S BODY, so that everybody sees from above which phase it is. `open` = 0, .5, 1 (js/fx/tollSkin.js):
//   the two halves of his bell stand apart, light pours out between them, sea water runs off him, the head of his club glows.
// The crack, the wet edges and the club's carving are in the shader (js/fx/tollSkin.js). Looks only. Four draws, none in phase 1.
import * as THREE from 'three';
import { NOISE } from '../fx/lookKit.js';
import { TOLL_LOOK, TOLL_WOUND as W } from '../data/tollkeeper.js';

const N = W.drops, v = new THREE.Vector3(), q = new THREE.Object3D();
export function tollWounds({ scene, groundY }) {
  let built = null, t = 0;
  const bill = (r, body, order) => {   // a picture that always looks at the camera
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: order < 7, toneMapped: false,
      uniforms: { t: { value: 0 }, w: { value: 0 }, lit: { value: 0 }, light: { value: new THREE.Color(...TOLL_LOOK.crack.light) }, core: { value: new THREE.Color(...TOLL_LOOK.crack.core) } },
      vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 q; uniform float t,w,lit; uniform vec3 light,core; ${NOISE} void main(){ float r=length(q), g=atan(q.x,-q.y), a=0.; vec3 c=light; ${body} if(a<.01) discard; gl_FragColor=vec4(c,clamp(a,0.,.95));
      #include <colorspace_fragment>
      }` }));
    m.onBeforeRender = (rr, sc, cam) => { m.quaternion.copy(cam.quaternion); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); };
    m.frustumCulled = false; m.renderOrder = order; m.visible = false; scene.add(m); return m;
  };
  function build() {
    if (built) return built;
    // light that pours out of the open bell: broad soft shafts, brightest downward and forward, a glow that stands around the bell
    const pour = bill(W.shine, `float ray=n(vec2(g*2.6+3.,t*.22))*.55+n(vec2(g*7.-t*.16,t*.35))*.45, down=.45+.55*smoothstep(3.1,.5,abs(g)); float len=mix(.42,.98,ray)*down;
      float shaft=smoothstep(.40,.72,ray)*smoothstep(len,len*.25,r)*smoothstep(.10,.30,r), halo=pow(max(0.,1.-r*1.25),1.6)*smoothstep(.05,.30,r);
      c=mix(light,core,clamp(shaft*.6+halo*.5,0.,1.)); a=w*(shaft*(.50+.25*lit)+halo*(.55+.35*lit))*(.92+.08*sin(t*7.));`, 7);
    const ball = bill(W.clubGlow, `float f=n(vec2(g*4.+t,r*5.-t*1.6)); c=mix(light,core,smoothstep(.7,.1,r)*.7); a=w*pow(max(0.,1.-r),1.35)*smoothstep(.0,.42,r)*(.75+.5*f);`, 6);
    const run = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(.10, .74, .74), transparent: true, opacity: .85, depthWrite: false }), N); run.frustumCulled = false; run.renderOrder = 5; run.visible = false; scene.add(run);
    // between the halves: the light itself, a slab that sits inside the bell and shows only through the gap
    return built = { pour, ball, run, from: Array.from({ length: N }, (_, i) => ({ i, t: i / N, x: 0, y: -99, z: 0, vy: 0, vx: 0, vz: 0 })) };
  }
  const BONES = ['bellL', 'bellR', 'shL', 'shR', 'foreL', 'foreR', 'handL', 'chest', 'cf03', 'cb13'];
  // on top of the clip: the halves of the bell. The clip of his death opens them by itself
  const pose = open => e => { const b = e.mdl?.body; if (!b || !open()) return; for (const [n, k] of [['bellL', 1], ['bellR', -1]]) { const o = b.getObjectByName(n); if (o) { o.rotation.z += k * W.gap * open(); o.rotation.x -= .10 * open(); } } };
  function update(dt, e, skin) {
    const open = skin.open; if (!e || open < .02 || e.dying || !e.g.visible) { if (built) for (const m of [built.pour, built.ball, built.run]) m.visible = false; return; }
    t += dt; const { pour, ball, run, from } = build(), body = e.mdl?.body, bone = n => body?.getObjectByName(n), lit = Math.min(1, Math.max(0, skin.level - .6) * 1.6);
    const head = bone('head'); if (head) { head.getWorldPosition(pour.position); pour.position.y += W.up; } pour.visible = !!head;
    const tip = bone('head_club'); if (tip) tip.getWorldPosition(ball.position); ball.visible = !!tip;
    for (const m of [pour, ball]) { const u = m.material.uniforms; u.t.value = t; u.w.value = open; u.lit.value = lit; }
    const y0 = groundY(e.g.position.x, e.g.position.z), live = Math.round(N * open); run.visible = true; run.count = live;
    for (let i = 0; i < live; i++) {   // drops: they start on him wherever he is just now and fall
      const d = from[i]; d.t += dt; d.vy -= 9 * dt; d.x += d.vx * dt; d.z += d.vz * dt; d.y += d.vy * dt;
      if (d.y < y0 + .04 || d.y > 40) { const b = bone(BONES[(i * 7 + Math.floor(t * 3)) % BONES.length]); if (!b) continue; b.getWorldPosition(v); const a = Math.random() * 6.283, r = .25 + Math.random() * .45; d.x = v.x + Math.sin(a) * r; d.z = v.z + Math.cos(a) * r; d.y = v.y - .1 - Math.random() * .3; d.vx = Math.sin(a) * .35; d.vz = Math.cos(a) * .35; d.vy = -Math.random(); }
      q.position.set(d.x, d.y, d.z); const s = .036 + (i % 4) * .011; q.scale.set(s, s * (2.2 - d.vy * .75), s); q.updateMatrix(); run.setMatrixAt(i, q.matrix);
    } run.instanceMatrix.needsUpdate = true;
  }
  function warm() { const b = build(), all = [b.pour, b.ball, b.run]; for (const m of all) { m.visible = true; m.position.set(0, -60, 0); if (m.material.uniforms) m.material.uniforms.w.value = 1; } return () => { for (const m of all) m.visible = false; b.run.position.set(0, 0, 0); }; }
  const clear = () => { if (built) for (const m of [built.pour, built.ball, built.run]) m.visible = false; };
  return { update, pose, warm, clear };
}
