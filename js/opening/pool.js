// THE TIDE POOL: boulders round a hollow full of clear water that shows the hero as he really looks. The picture is the world itself, drawn a
// second time from in front of him and turned round like a mirror, with ripples over it: whatever stands behind him is in there too.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PLACES } from '../data/opening.js';
import { toLinear } from '../island/paint.js';
import { boulder, rockMesh, ROCK } from './rock.js';
import { mold } from '../demo/finds/tools.js';

// the mirror's own camera: beside the middle (+ = his left), height over the sand, how far in front of him, where it looks, lens
const SHOTS = { face: { x: 0, y: 1.42, z: 2.0, lx: 0, ly: 1.36, fov: 46 }, behind: { x: -.75, y: .82, z: 2.2, lx: -.62, ly: 1.62, fov: 64 } };

export function createPool({ scene, renderer, groundY, player }) {
  const P = PLACES.pool, [x, z] = P.at, [rx, rz] = P.r, y = groundY(x, z), root = new T.Group(); root.position.set(x, y, z); scene.add(root);
  const rt = new T.WebGLRenderTarget(1152, 768, { type: T.HalfFloatType, samples: 4 }), cam = new T.PerspectiveCamera(46, 1.5, .1, 3000), time = { value: 0 }, live = { value: 0 }, splash = { value: 0 }, dim = { value: 0 };
  // the edge of the water is not a circle
  const edge = a => 1 + .055 * Math.sin(a * 3 + .6) + .035 * Math.sin(a * 5 + 2.1), shape = new T.Shape(Array.from({ length: 72 }, (_, i) => { const a = i / 72 * 6.2832; return new T.Vector2(Math.sin(a) * rx * edge(a) * 1.06, Math.cos(a) * rz * edge(a) * 1.06); }));
  const water = new T.Mesh(new T.ShapeGeometry(shape, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { pic: { value: rt.texture }, time, live, splash, dim, r: { value: new T.Vector2(rx, rz) } },
    vertexShader: 'varying vec2 p;uniform vec2 r;void main(){p=vec2(position.x,-position.z)/r;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform sampler2D pic;uniform float time,live,splash,dim;${toLinear}
      float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      float net(vec2 q){q*=3.4;q+=.55*vec2(n(q+time*.35),n(q.yx-time*.3+9.));vec2 i=floor(q),f=fract(q);float a=9.,b=9.;for(int k=0;k<9;k++){vec2 o=vec2(float(k%3-1),float(k/3-1)),c=o+vec2(h(i+o),h(i+o+7.3))-f;float d=dot(c,c);if(d<a){b=a;a=d;}else if(d<b)b=d;}return smoothstep(.16,.0,sqrt(b)-sqrt(a));}
      void main(){float d=length(p);vec2 w=vec2(sin(p.y*9.+time*1.1)+.6*sin(p.x*13.-time*.9),cos(p.x*8.-time*.8)+.6*sin(p.y*15.+time*1.3))*.0046;
        float ring=sin(d*30.-time*9.)*splash*.010*smoothstep(1.05,.2,d);w*=1.+2.6*smoothstep(.0,.85,p.y);w+=normalize(p+1e-4)*ring;
        vec2 uv=clamp(vec2(.5-p.x*.47,.5+p.y*.47)+w,0.,1.);vec3 seen=texture2D(pic,uv).rgb;seen=mix(seen,seen*vec3(.74,1.02,1.07)+vec3(.0,.028,.042),.6+.4*smoothstep(-.1,.9,p.y));
        float vig=smoothstep(.35,1.05,d);seen*=mix(vec3(1.),vec3(.40,.62,.78),vig*.75);
        // the hollow itself: sand under clear water, light nets on it, dark weed at the rim
        vec2 q=p*vec2(1.5,1.);float peb=smoothstep(.62,.70,n(q*9.));vec3 bed=mix(vec3(.93,.80,.62),vec3(.72,.60,.70),peb*.6)*(.86+.2*n(q*4.));vec3 deep=mix(bed*vec3(.30,.84,.84),vec3(.05,.45,.58),smoothstep(.95,.05,d)*.80);deep+=vec3(.55,.75,.62)*net(q)*.42*smoothstep(1.,.5,d);
        float through=smoothstep(.70,1.0,d);seen=mix(seen,seen*vec3(.86,1.03,1.04),.5);vec3 c=mix(toLinear(deep),seen,live*(1.-.82*through));c+=toLinear(vec3(.55,.75,.62))*net(q)*.045*live*(1.-through);
        float rim=d+.02*sin(time*.9+p.x*6.)+.05*(n(p*7.)-.5);c*=1.-.42*smoothstep(.90,1.04,rim);float foam=smoothstep(.018,.006,abs(rim-.955+.025*n(p*9.)));c=mix(c,vec3(.86,.98,.95),foam*.75);c+=splash*.22*smoothstep(.75,1.,sin(d*30.-time*9.))*smoothstep(1.,.3,d);
        c+=vec3(.5)*smoothstep(.986,1.,sin(p.x*7.+p.y*3.+time*.6)*sin(p.y*9.-time*.5));
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
  water.position.y = .06; water.userData.painted = true; root.add(water);
  // ---- the boulders: two rows, big ones behind, low ones where he kneels ----
  { const parts = [], M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), put = (a, out, s, h, seed, sink = .30) => { const g = boulder([s * 1.22, h, s], seed, s > .3 ? 9 : 6); parts.push(g.applyMatrix4(M.compose(new T.Vector3(Math.sin(a) * (rx * edge(a) + out), h * (1 - 2 * sink), Math.cos(a) * (rz * edge(a) + out)), Q.setFromEuler(E.set(0, a, 0)), new T.Vector3(1, 1, 1)))); };
    const N = 17; for (let i = 0; i < N; i++) { const a = i / N * 6.2832 + .09 * Math.sin(i * 5.1), front = Math.cos(a) > .55, s = .26 + .12 * Math.sin(i * 7.3 + 1) + (front ? 0 : .06); put(a, s * .62, s, s * (front ? .58 : .95), i * 1.37); }
    for (const [a, o, s] of [[2.5, .72, .30], [3.3, .80, .42], [4.3, .85, .27], [5.2, .72, .22], [1.6, .80, .25], [.95, .74, .16], [5.65, .7, .14]]) put(a, o, s, s * .8, a * 3);
    const m = rockMesh(mergeGeometries(parts)); m.receiveShadow = true; root.add(m); for (const g of parts) g.dispose(); }
  root.add(mold(({ put, taper, r }) => {
    for (let k = 0; k < 6; k++) { const a = [2.05, 2.8, 3.75, 4.6, 5.45, 1.15][k], X = Math.sin(a) * (rx + .38), Z = Math.cos(a) * (rz + .40), n = 5 + k % 3; for (let i = 0; i < n; i++) { const b = i * 2.4 + k, h = .22 + .20 * r(), l = .07 + .10 * r(), fx = X + Math.sin(b) * .08, fz = Z + Math.cos(b) * .08; taper(ROCK.stem, [[fx, .02, fz], [fx + Math.sin(b) * l * .5, h * .6, fz + Math.cos(b) * l * .5], [fx + Math.sin(b) * l * 1.6, h, fz + Math.cos(b) * l * 1.6]], .024, .004, 6, 5); } }
    // two sea flowers in the shallow end, a starfish that came to look
    for (const [ax, az, s, col] of [[-1.20, -.38, .15, ['#c9307c', '#ff9ec6']], [-.98, -.56, .10, ['#e0602e', '#ffc36b']], [1.28, -.28, .12, ['#c9307c', '#ff9ec6']]]) { put('ball', col, ax, .05, az, s * .75, s * .5, s * .75); for (let i = 0; i < 14; i++) { const b = i * .4488; taper(col, [[ax + Math.sin(b) * s * .45, .08, az + Math.cos(b) * s * .45], [ax + Math.sin(b) * s * .85, .15, az + Math.cos(b) * s * .85], [ax + Math.sin(b) * s * 1.35, .10, az + Math.cos(b) * s * 1.35]], s * .13, s * .07, 5, 5); } }
    for (let i = 0; i < 5; i++) { const b = i * 1.2566 + .3, cx = 1.52, cz = .92; taper(ROCK.star, [[cx, .30, cz], [cx + Math.sin(b) * .12, .29, cz + Math.cos(b) * .12], [cx + Math.sin(b) * .25, .22, cz + Math.cos(b) * .25]], .062, .02, 6, 6); }
  }, { seed: 11, line: .008, cast: true }));

  let on = false, at = 0, want = 0, rate = 1.6;
  return { root, y, eye: [x, y + 2.05, z + 1.28], aim: [x, y, z + .02], splash,
    // 0 = his face, 1 = past him, at what is coming up behind
    peek(v, speed = 1.6) { want = v; rate = speed; }, on(v) { on = v; if (!v) live.value = 0; },
    update(dt) {
      time.value += dt; splash.value = Math.max(0, splash.value - dt * .55); if (!on) return; live.value = Math.min(1, live.value + dt * .9); at += (want - at) * (1 - Math.exp(-dt * rate)); dim.value = at;
      const hy = groundY(...P.stand), A = SHOTS.face, B = SHOTS.behind, mix = k => A[k] + (B[k] - A[k]) * at; cam.fov = mix('fov'); cam.updateProjectionMatrix(); cam.position.set(x + mix('x'), hy + mix('y'), P.stand[1] - mix('z')); cam.lookAt(x + mix('lx'), hy + mix('ly'), P.stand[1]);
      const held = []; player.traverse(o => { if (o.userData.weapon && o.visible) { held.push(o); o.visible = false; } });   // the weapon would hide the clothes he is choosing
      const ring = player.getObjectByName('footRing'), was = player.visible, r0 = ring?.visible, old = renderer.getRenderTarget(); root.visible = false; player.visible = true; if (ring) ring.visible = false;
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, cam); renderer.setRenderTarget(old); root.visible = true; player.visible = was; for (const o of held) o.visible = true; if (ring) ring.visible = r0;
    } };
}
