// WHAT IS NOT REALLY THERE (switch `newCaptain`): his thirty guests and his flying silver. One picture (material) for both, one drawing for each shape. Looks only, the rules: js/boss/captainOwn.js, his end: js/boss/acts/captainHost.js.
//   createGuests(scene)   G.set(i, x, y, z, yaw, { size, lean, seen 0..1, hot 0..1 }, cheers)   G.show(run, cheer) how many are drawn   G.at(x, z)   G.tick(dt)   G.hide()
//   createSilver(scene)   S.set(i, position, quaternion, size, seen, hot)   S.show(n)   S.kind(i)
import * as THREE from 'three';
import { LOOK } from '../data/captainOwn.js';
import { needTable, TABLE } from './captainCandles.js';

function thin(P) {          // corners' colors: red = deep in a fold, green = eyes, blue = down the tail
  const c = h => ({ value: new THREE.Color(h) });
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: true, toneMapped: false, fog: false, uniforms: { t: { value: 0 }, deep: c(P.deep), body: c(P.body), rim: c(P.rim), eye: c(P.eye), alpha: { value: P.alpha }, solid: { value: P.solid || 0 } },
    vertexShader: `attribute vec4 color; attribute vec2 state; uniform float t; varying vec4 vc; varying vec3 n,w,o; varying vec2 st;
      void main(){ vc=color; st=state; vec3 p=position; float tail=color.b*color.b; p.x+=tail*.16*sin(t*4.+p.y*5.+float(gl_InstanceID)*1.7); p.z+=tail*.12*sin(t*3.3+p.y*4.+float(gl_InstanceID)); o=p+vec3(float(gl_InstanceID)*3.1);
        vec4 q=modelViewMatrix*instanceMatrix*vec4(p,1.); w=q.xyz; n=normalMatrix*mat3(instanceMatrix)*normal; gl_Position=projectionMatrix*q; }`,
    fragmentShader: `uniform vec3 deep,body,rim,eye; uniform float t,alpha,solid; varying vec4 vc; varying vec3 n,w,o; varying vec2 st;
      float h(vec3 p){return fract(sin(dot(p,vec3(41.3,289.1,97.7)))*43758.5);} float no(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){ float m=no(o*vec3(5.,3.,5.)-vec3(0.,t*1.3,0.)); if(m<vc.b*1.15-.12) discard; if(m*.92+.04>st.x) discard;          // mist: thin at the tail, and how he comes and goes
        vec3 N=normalize(n),V=normalize(-w); float f=pow(1.-abs(dot(N,V)),1.7), up=.5+.5*N.y;
        vec3 c=mix(deep,body,clamp(.30+.62*up-.75*vc.r,0.,1.)); c=mix(c,rim,clamp(f*.95+smoothstep(.0,.12,st.x-m*.92-.04)*0.,0.,1.)); c=mix(rim,c,smoothstep(.0,.10,st.x-(m*.92+.04)+step(.999,st.x)));
        c+=rim*st.y*.55; c=mix(c,eye,vc.g); float a=alpha*(.62+.38*max(f,solid))*(1.-.55*vc.b); a=mix(a,1.,vc.g); a=min(1.,a+st.y*.3); gl_FragColor=vec4(c,a);
        #include <colorspace_fragment>
      }` });
}
const pose = new THREE.Object3D(), OUT = new THREE.Matrix4().makeScale(0, 0, 0);
function crowd(name, n, mat) {
  const own = () => { const g = new THREE.BufferGeometry(), s = TABLE[name]; for (const k of ['position', 'normal', 'color']) g.setAttribute(k, s.attributes[k]); if (s.index) g.setIndex(s.index); const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('state', a); return g; };
  const m = new THREE.InstancedMesh(own(), mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.renderOrder = 4; m.userData.painted = m.userData.noOutline = true; m.visible = false; m.name = 'captain_' + name; for (let i = 0; i < n; i++) m.setMatrixAt(i, OUT); needTable(() => { m.geometry = own(); }); return m;
}
const put = (m, i, seen, hot) => { const s = m.geometry.attributes.state; pose.updateMatrix(); m.setMatrixAt(i, seen > 0 ? pose.matrix : OUT); m.instanceMatrix.needsUpdate = true; s.setXY(i, seen >= 1 ? 1.01 : seen, hot || 0); s.needsUpdate = true; };

let last = null; export const theGuests = () => last;          // the ones of his fight also come to his end (js/boss/acts/captainHost.js)
export function createGuests(scene) {
  const mat = thin(LOOK.ghost), run = crowd('guest', 30, mat), cheer = crowd('guest_cheers', 30, mat); scene.add(run, cheer);
  return last = {
    meshes: [run, cheer], at(x, z) { run.position.set(x, 0, z); cheer.position.set(x, 0, z); },
    set(i, x, y, z, yaw, { size = 1, lean = 0, seen = 1, hot = 0, long = 1 } = {}, cheers) { const m = cheers ? cheer : run; pose.position.set(x, y, z); pose.rotation.set(lean, yaw, 0, 'YXZ'); pose.scale.set(size, size, size * long); put(m, i, seen, hot); m.visible = true; },
    tick(dt) { mat.uniforms.t.value += dt; }, hide() { for (const m of [run, cheer]) { m.visible = false; for (let i = 0; i < 30; i++) m.setMatrixAt(i, OUT); m.instanceMatrix.needsUpdate = true; } },
  };
}
export function createSilver(scene, most = 8) {
  const mat = thin(LOOK.silver), KIND = ['knife', 'fork', 'knife', 'fork', 'spoon'], sets = { knife: crowd('knife', most, mat), fork: crowd('fork', most, mat), spoon: crowd('spoon', most, mat) }; for (const k in sets) scene.add(sets[k]);
  return {
    meshes: Object.values(sets), kind: i => KIND[i % KIND.length], at(x, z) { for (const k in sets) sets[k].position.set(x, 0, z); },
    set(i, p, q, size, seen, hot) { const m = sets[KIND[i % KIND.length]]; pose.position.copy(p); pose.quaternion.copy(q); pose.scale.set(size * 1.55, size * 1.55, size); put(m, i, seen, hot); m.visible = true; },
    tick(dt) { mat.uniforms.t.value += dt; }, hide() { for (const k in sets) { const m = sets[k]; m.visible = false; for (let i = 0; i < most; i++) m.setMatrixAt(i, OUT); m.instanceMatrix.needsUpdate = true; } },
  };
}
