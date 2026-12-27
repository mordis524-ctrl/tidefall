// THE BIG GATE AT THE WATER in the new Drowned Keep (docs/NEWKEEP.md): shut until the Tollkeeper has fallen, then its two leaves swing out to the sea, and who walks through is outside.
// The leaves are parts of the stones (tools/atelier/newkeep/halls.py, seagate), the view is js/kit/deep/vista.js.
import * as T from 'three';
import { DEEP_VISTA as V } from '../../data/deepLooks.js';

const HINGE = { x: -26.55, z: -52, half: 3.3 }, WIDE = 1.92, SECONDS = 3.4;          // the west wall stands at x = -25.5, the leaves 1.05 m deeper
export function createSeaGate({ deep, layout: L }) {
  const { left, right, crack, outside } = deep.seaGate, up = new T.Vector3(0, 1, 0), pivot = new T.Vector3(); let k = 0, open = false;
  // the evening that falls in: a long soft light on the floor, and a few bright bands in the air. Already lit stones can't change, so it lies on top
  const mat = (fade) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { k: { value: 0 }, c: { value: new T.Color(V.sun.color) } }, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `varying vec2 q; uniform float k; uniform vec3 c; void main(){ float s=abs(q.x*2.-1.),a=smoothstep(1.,.35,s)*${fade}; gl_FragColor=vec4(c*a*k,1.);\n#include <colorspace_fragment>\n}` });
  const floor = new T.Mesh(new T.PlaneGeometry(6.4, 15).rotateX(-Math.PI / 2).rotateY(Math.PI / 2), mat('pow(1.-q.y,1.8)*smoothstep(0.,.06,q.y)*.13')), air = new T.Mesh(new T.PlaneGeometry(5.6, 12), mat('smoothstep(0.,.15,q.y)*pow(1.-q.y,1.3)*.10')), air2 = air.clone();
  floor.geometry.scale(-1, 1, 1); floor.position.set(-25.4 + 7.5, 1.03, -52); for (const m of [floor]) { m.userData.painted = m.userData.ol = true; m.userData.deep = 'seaGate'; m.renderOrder = 3; }
  const light = new T.Group(); light.userData.deep = 'seaGate'; light.add(floor); deep.root.add(light); outside.children.forEach(o => { o.visible = false; });
  function swing() {
    const e = k * k * (3 - 2 * k), a = WIDE * e + .03 * Math.sin(k * 20) * (1 - k) * k; for (const [m, s] of [[left, -1], [right, 1]]) {          // x of the wall runs along z here: left = its negative side
      pivot.set(HINGE.x, 0, HINGE.z - s * HINGE.half); m.quaternion.setFromAxisAngle(up, s * -a); m.position.copy(pivot).sub(pivot.clone().applyQuaternion(m.quaternion)); }
    crack.scale.setScalar(k < .01 ? 1 : 1e-4); for (const o of outside.children) o.visible = k > .001; floor.material.uniforms.k.value = e;
  }
  swing();
  return {
    set(on, now) { open = on; if (now) { k = on ? 1 : 0; swing(); } },
    update(dt) { const to = open ? 1 : 0; if (k === to) return; k = Math.max(0, Math.min(1, k + Math.sign(to - k) * dt / SECONDS)); swing(); },
    // he stands in the open arch
    through: p => open && k > .6 && p.x < -24.35 && Math.abs(p.z - HINGE.z) < 3.2 && L.roomAt(p.x, p.z)?.id === 'seaGate', near: p => Math.hypot(p.x + 25, p.z - HINGE.z) < 4.5 && L.roomAt(p.x, p.z)?.id === 'seaGate',
  };
}
