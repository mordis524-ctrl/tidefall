// The way the butterfly flew: small four-pointed stars that stay in the air behind it for a moment and sink. Painted, not added light: the sand is
// so bright that a plain glow would vanish on it. One draw, made once, nothing built later.
//   const w = sparkTrail(scene); w.update(dt, position, on)
import * as T from 'three';
import { toLinear } from '../island/paint.js';

export function sparkTrail(scene, n = 46) {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); g.instanceCount = n;
  const at = new T.InstancedBufferAttribute(new Float32Array(n * 4).fill(-99), 4).setUsage(T.DynamicDrawUsage), now = { value: 0 }; g.setAttribute('at', at);
  const o = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { now }, vertexShader: `attribute vec4 at;uniform float now;varying vec2 u;varying float k;varying float r;void main(){u=uv*2.-1.;k=(now-at.w)/1.7;r=fract(at.w*7.31);if(k<0.||k>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
      vec4 p=viewMatrix*vec4(at.xyz-vec3(0.,.55*k*k,0.),1.);float s=(.10+.13*r)*clamp(-p.z/12.,.30,1.5)*smoothstep(0.,.10,k)*(1.-k*k)*(.8+.2*sin(now*11.+r*30.)),a=r*3.+k*1.4,c=cos(a),d=sin(a);p.xy+=mat2(c,d,-d,c)*position.xy*2.*s;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec2 u;varying float k;varying float r;${toLinear}void main(){vec2 p=abs(u);float d=pow(p.x,.55)+pow(p.y,.55),px=fwidth(d);float body=1.-smoothstep(.86-px,.86,d),rim=1.-smoothstep(1.-px,1.,d);if(rim<.01)discard;vec3 c=mix(vec3(.10,.30,.86),mix(vec3(.45,.86,1.),vec3(1.),smoothstep(.75,.25,d)),body);gl_FragColor=vec4(toLinear(c),rim*(1.-smoothstep(.7,1.,k)));
      #include <colorspace_fragment>
      }` })); o.frustumCulled = false; o.renderOrder = 7; o.userData.painted = o.userData.ol = true; o.castShadow = o.receiveShadow = false; scene.add(o);
  let i = 0, wait = 0; const last = new T.Vector3(1e5, 0, 0);
  return { mesh: o, clear() { at.array.fill(-99); at.needsUpdate = true; } /* a cut of the camera */, update(dt, p, on) { now.value += dt; wait -= dt; if (!on || !p || wait > 0 || last.distanceTo(p) < .10) return; wait = .035; last.copy(p); const j = () => (Math.random() - .5) * .22; at.setXYZW(i, p.x + j(), p.y - .06 + j(), p.z + j(), now.value); at.needsUpdate = true; i = (i + 1) % n; } };
}
