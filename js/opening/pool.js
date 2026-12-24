// THE TIDE POOL: a ring of stones with water in it that shows the hero as he really looks. The picture is the world itself, drawn a second
// time from under his chin, with ripples over it: whatever rises out of the sea behind him is in there too.
import * as T from 'three';
import { toonOf } from '../core.js';
import { PLACES } from '../data/opening.js';

export function createPool({ scene, renderer, groundY, player }) {
  const P = PLACES.pool, [x, z] = P.at, y = groundY(x, z), root = new T.Group(); root.position.set(x, y, z); scene.add(root);
  const rt = new T.WebGLRenderTarget(896, 896, { type: T.HalfFloatType, samples: 4 }), cam = new T.PerspectiveCamera(46, 1, .1, 3000), time = { value: 0 }, live = { value: 0 }, splash = { value: 0 }, dim = { value: 0 };
  const water = new T.Mesh(new T.CircleGeometry(P.r, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { pic: { value: rt.texture }, time, live, splash, dim, r: { value: P.r } },
    vertexShader: 'varying vec2 p;uniform float r;void main(){p=vec2(position.x,-position.z)/r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform sampler2D pic;uniform float time,live,splash,dim;
      void main(){float d=length(p);vec2 w=vec2(sin(p.y*9.+time*1.1)+.6*sin(p.x*13.-time*.9),cos(p.x*8.-time*.8)+.6*sin(p.y*15.+time*1.3))*.0042;
        float ring=sin(d*34.-time*7.)*splash*.030*(1.-d);w+=normalize(p+1e-4)*ring;
        vec2 uv=vec2(.5-p.x*.47,.5+p.y*.47)+w;vec3 seen=texture2D(pic,uv).rgb;seen=mix(seen,seen*vec3(.72,1.02,1.04)+vec3(.0,.035,.045),.55);
        seen*=mix(vec3(1.),vec3(.62,.70,.86),dim);vec3 deep=mix(vec3(.03,.30,.36),vec3(.10,.55,.56),smoothstep(.2,1.,d));vec3 c=mix(deep,seen,live*smoothstep(1.02,.80,d));
        float glint=smoothstep(.985,1.,sin(p.x*7.+p.y*3.+time*.6)*sin(p.y*9.-time*.5))*.35;c+=glint;c=mix(c,vec3(.80,.97,.93),smoothstep(.90,.99,d)*.75);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
  water.position.y = .05; water.userData.painted = true; root.add(water);
  const stone = ['#8f7bb8', '#a08cc4', '#7a68a4'].map(c => toonOf(new T.MeshStandardMaterial({ color: c, roughness: 1 }))), geo = [0, 1, 2].map(k => { const g = new T.IcosahedronGeometry(1, 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const f = 1 + .13 * Math.sin(a.getX(i) * 4 + k * 2) * Math.cos(a.getZ(i) * 5 + k) + .07 * Math.sin(a.getY(i) * 9 + k); a.setXYZ(i, a.getX(i) * f, a.getY(i) * f, a.getZ(i) * f); } g.computeVertexNormals(); return g; });
  for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283, s = .20 + .09 * Math.sin(i * 7.3), m = new T.Mesh(geo[i % 3], stone[i % 3]), near = Math.cos(a) > .75; m.position.set(Math.sin(a) * (P.r + .13), .03, Math.cos(a) * (P.r + .13)); m.scale.set(s * 1.25, s * (near ? .55 : .85), s); m.rotation.y = a * 1.7; m.castShadow = m.receiveShadow = true; root.add(m); }
  let on = false, peek = 0, want = 0;
  return { root, y, eye: [x, y + 1.62, z + .98], aim: [x, y, z - .10], splash,
    peek(v) { want = v; },   // look past him, at what is coming up behind
    on(v) { on = v; live.value = v ? live.value : 0; },
    update(dt) {
      time.value += dt; splash.value = Math.max(0, splash.value - dt * .5); if (!on) return; live.value = Math.min(1, live.value + dt * .9);
      const hy = groundY(...P.stand); cam.position.set(x, hy + .86, P.stand[1] - 1.72); peek += (want - peek) * (1 - Math.exp(-dt * 1.6)); dim.value = peek; cam.position.x += .12 * peek; cam.lookAt(x + .30 * peek, hy + 1.34, P.stand[1]);
      const held = []; player.traverse(o => { if (o.userData.weapon && o.visible) { held.push(o); o.visible = false; } });   // the weapon would hide the clothes he is choosing
      const ring = player.getObjectByName('footRing'), was = player.visible, r0 = ring?.visible, old = renderer.getRenderTarget(); root.visible = false; player.visible = true; if (ring) ring.visible = false;
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(old); root.visible = true; player.visible = was; for (const o of held) o.visible = true; if (ring) ring.visible = r0;
    } };
}
