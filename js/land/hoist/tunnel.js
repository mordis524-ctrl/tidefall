// HOIST, the way out: the street leads into a tunnel through the rock. One only sees that it goes on into the dark.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { STREET, DEG, at } from '../../data/land/hoist/shape.js';
import { wallPaint, boxed } from './ground.js';
export function createTunnel({ root }) {
  const g = new THREE.Group(), [x, z] = at(STREET.deg, STREET.r1 + 1.2); g.position.set(x, STREET.h, z); g.rotation.y = -STREET.deg * DEG; root.add(g); const L = [], R = 3.1, n = 13;          // front (+z) looks back at the village
  for (let i = 0; i < n; i++) { const a = Math.PI * (i + .5) / n, b = boxed(.92, 1.25, 1.5); b.rotateZ(a - Math.PI / 2).translate(Math.cos(a) * (R + .5), 2.1 + Math.sin(a) * (R + .3), 0); L.push(b); } for (const e of [-1, 1]) for (let i = 0; i < 3; i++) L.push(boxed(1.15, .92, 1.6 + .1 * (i % 2)).translate(e * (R + .5), .3 + i * .86, 0));
  L.push(boxed(8.6, .5, 1.8).translate(0, -.28, 0)); const o = new THREE.Mesh(mergeGeometries(L), wallPaint()); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.name = 'nv:arch'; g.add(o);
  const s = new THREE.Shape(); s.moveTo(-R - .2, -.1); s.lineTo(R + .2, -.1); s.lineTo(R + .2, 2.1); s.absarc(0, 2.1, R + .2, 0, Math.PI); s.closePath(); const dark = new THREE.Mesh(new THREE.ShapeGeometry(s, 20), new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 p; void main(){ float d=length((p-vec2(0.,2.))*vec2(1.,.8))/3.4; gl_FragColor=vec4(mix(vec3(.018,.012,.035),vec3(.10,.07,.14),smoothstep(.35,1.05,d)),1.);\n#include <colorspace_fragment>\n}' })); dark.position.z = -.35; dark.userData.painted = true; dark.name = 'nv:dark'; g.add(dark);
  return {};
}
