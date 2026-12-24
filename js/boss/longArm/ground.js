// WHAT THE LONG ARM DOES TO THE GROUND: the glowing furrow his fist leaves, the shadows of his ribs when the heart flares, and the night he comes in.
import * as T from 'three';
const DIR = new URL('../../../assets/models/blender/longarm/', import.meta.url).href;
// ---- the furrow: a ribbon behind the fist, white-hot where it is new, black where it is old
export function furrow(scene, { most = 120, life = 7 } = {}) {
  const pos = new Float32Array(most * 6), dat = new Float32Array(most * 6), idx = []; for (let i = 0; i < most - 1; i++) { const k = i * 2; idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('dat', new T.BufferAttribute(dat, 3).setUsage(T.DynamicDrawUsage)); g.setIndex(idx);
  const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { now: { value: 0 }, life: { value: life } }, vertexShader: 'attribute vec3 dat;varying vec3 v;varying vec2 w;void main(){v=dat;w=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 v;varying vec2 w;uniform float now,life;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float age=now-v.y,s=abs(v.x),k=v.z;if(k<=0.||age>life)discard;float r=n(w*6.)*.5+n(w*17.)*.3,edge=1.-smoothstep(.55,1.,s+r*.45);float hot=exp(-age*.9)*(1.-smoothstep(.05,.75,s+r*.5))*k;hot+=.35*exp(-age*.35)*smoothstep(.62,.8,n(w*9.)+.25*(1.-s))*k;
      vec3 c=vec3(1.5,.13,.03)*hot*1.5+vec3(1.6,.75,.2)*pow(hot,3.)*1.6;float a=edge*.72*(1.-smoothstep(life*.6,life,age))*min(1.,k*2.);gl_FragColor=vec4(mix(vec3(.03,.02,.05),c+vec3(.03,.02,.05),1.),a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  m.frustumCulled = false; m.renderOrder = 1; scene.add(m); let i = 0, last = null, now = 0;
  const write = (at, x, z, nx, nz, w, k, t) => { const o = at * 6; pos.set([x + nx * w, .022, z + nz * w, x - nx * w, .022, z - nz * w], o); dat.set([1, t, k, -1, t, k], o); };
  return { mesh: m, add(x, z, wide, heat) { if (last) { const dx = x - last[0], dz = z - last[1], d = Math.hypot(dx, dz); if (d < .22) return; const nx = dz / d, nz = -dx / d; if (last[2]) write(last[2] - 1, last[0], last[1], nx, nz, wide, last[3], last[4]);
      if (i >= most) { pos.copyWithin(0, 6 * 20); dat.copyWithin(0, 6 * 20); i -= 20; } write(i++, x, z, nx, nz, wide, heat, now); last = [x, z, i, heat, now]; g.attributes.position.needsUpdate = g.attributes.dat.needsUpdate = true; } else { if (i >= most) { pos.copyWithin(0, 6 * 20); dat.copyWithin(0, 6 * 20); i -= 20; } write(i++, x, z, 1, 0, 0, 0, now); last = [x, z, i, 0, now]; } g.setDrawRange(0, Math.max(0, (i - 1) * 6)); },
    lift() { if (last && i < most) { write(i++, last[0], last[1], 1, 0, 0, 0, now); } last = null; }, update(dt) { now += dt; m.material.uniforms.now.value = now; }, clear() { i = 0; last = null; g.setDrawRange(0, 0); }, dispose() { m.removeFromParent(); g.dispose(); m.material.dispose(); } };
}
// ---- the bars of his cage on the ground, thrown there by the heart
export function ribShadows(scene) {
  const u = { lamp: { value: new T.Vector3() }, back: { value: new T.Matrix4() }, k: { value: 0 }, open: { value: 0 } };
  const m = new T.Mesh(new T.CircleGeometry(9, 48).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, uniforms: u, vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `varying vec3 w;uniform vec3 lamp;uniform mat4 back;uniform float k,open;float aa_(float a){return 3.1416-abs(a);}void main(){vec3 d=w-lamp;float D=length(d);vec3 q=(back*vec4(d,0.)).xyz;float flat_=length(q.xz)+1e-4,a=atan(q.x,q.z),up=q.y/flat_*.62,s=1.;float soft=.012+.012*D*.25;
      float front=.5+.5*cos(a),wob=.05*sin(a*3.+1.)+.03*sin(a*7.);for(int i=0;i<4;i++){float y=-.30-.21*float(i)-.05*float(i*i)-.34*front+wob;s*=1.-smoothstep(.040+soft*2.,.030-soft,abs(up-y))*(.62-.10*float(i))*smoothstep(.02,.30,abs(aa_(a)));}
      float aa=abs(a);s*=1.-smoothstep(.035+soft*1.6,.030-soft,abs(aa-.13-open*1.1))*.75;s*=1.-smoothstep(.035+soft*2.,.03-soft,abs(aa-1.45))*.7;s*=1.-smoothstep(2.80,2.94,aa)*.85;float R=length(w.xz-lamp.xz);float l=k*1.35*exp(-R*R*.075)*(.75+.25*sin(w.x*3.1)*sin(w.z*2.7));gl_FragColor=vec4(vec3(1.,.13,.035)*l*s,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` }));
  m.position.y = .016; m.frustumCulled = false; scene.add(m); const q = new T.Quaternion(), M = new T.Matrix4();
  return { mesh: m, update(body) { u.lamp.value.copy(body.heartAt); body.bones.chest.getWorldQuaternion(q); M.makeRotationFromQuaternion(q.multiply(new T.Quaternion().setFromRotationMatrix(body.bones2.chest).invert())); u.back.value.copy(M).invert(); m.position.x = body.heartAt.x; m.position.z = body.heartAt.z; u.k.value = body.flare * (.35 + .65 * body.beat) * 1.1; u.open.value = body.cage; }, dispose() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } };
}
// ---- the night: moonlight from behind him, a cold sky, old stone
export async function nightField(core, size = 60) {
  const { scene, sun, hemi } = core, tex = await new T.TextureLoader().loadAsync(DIR + 'floor.webp'); tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.repeat.set(size / 4.5, size / 4.5); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const floor = new T.Mesh(new T.CircleGeometry(size, 64).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: tex, roughness: .78, metalness: 0, envMapIntensity: .25 })); floor.receiveShadow = true; scene.add(floor); const fill = new T.DirectionalLight('#ffdcc0', 1.4); fill.position.set(5, 9, 10); scene.add(fill);
  let lit = 1; const set = () => { sun.color.set('#b9ccff'); sun.intensity = 2.4 * lit; fill.intensity = 1.4 * (.2 + .8 * lit); hemi.color.set('#5a68b8'); hemi.groundColor.set('#2a1c3c'); hemi.intensity = 1.9 * (.3 + .7 * lit); if (scene.fog) { scene.fog.color.set('#171a3e'); } if (scene.background?.isColor) scene.background.set('#171a3e'); scene.environmentIntensity = .25; }; set();
  return { floor, set, light(v) { lit = v; set(); floor.material.color.setScalar(.45 + .55 * v); } };
}
