// SPEED: a room piece made of many little parts, drawn as ONE. A column with barnacles, weed, bands and an ink line used to cost
// 40 draws; four of them built here cost three together (paint, ink line, shadow).
//   merged([[geometry, color, matrix?, uv?], ...])   one geometry. color = '#hex' or a function (x, y, z) -> [r, g, b] in linear light;
//                                                    uv = [u0, v0, u1, v1]: the part of the picture this piece uses (atlas)
//   herd(scene, geometry, material, n, ink)          n copies of it. put(i, matrix) moves one, hide(i), done() after a round of moves
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { OUTLINE_COL } from '../core.js';

export function merged(parts) {
  const v = new THREE.Vector3(), c = new THREE.Color(), list = parts.map(([geo, color, matrix, uv]) => {
    let g = geo.index ? geo.toNonIndexed() : geo.clone(); if (matrix) g.applyMatrix4(matrix); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    const p = g.attributes.position, a = new Float32Array(p.count * 3), fixed = typeof color === 'function' ? null : c.set(color).toArray();
    for (let i = 0; i < p.count; i++) a.set(fixed || color(...v.fromBufferAttribute(p, i).toArray()), i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    if (uv) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, uv[0] + (uv[2] - uv[0]) * u.getX(i), uv[1] + (uv[3] - uv[1]) * u.getY(i)); }
    return g;
  });
  const g = mergeGeometries(list, false); for (const l of list) l.dispose(); return g;
}
const inks = new Map();
const inkMat = th => { if (!inks.has(th)) inks.set(th, new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { th: { value: th }, col: { value: OUTLINE_COL } },
  vertexShader: 'uniform float th; void main(){ vec4 p=vec4(position+normalize(normal)*th,1.); gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*p; }', fragmentShader: 'uniform vec3 col; void main(){ gl_FragColor=vec4(col,1.); }' })); return inks.get(th); };
const NONE = new THREE.Matrix4().makeScale(0, 0, 0);
export function herd(scene, geometry, material, n, ink = .03) {
  const body = new THREE.InstancedMesh(geometry, material, n), line = ink ? new THREE.InstancedMesh(geometry, inkMat(ink), n) : null, all = line ? [body, line] : [body];
  body.castShadow = body.receiveShadow = true; for (const m of all) { m.frustumCulled = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, NONE); if (scene) scene.add(m); } if (line) { line.instanceMatrix = body.instanceMatrix; line.userData.ol = true; }
  return { body, line, all, put(i, m) { body.setMatrixAt(i, m); }, hide(i) { body.setMatrixAt(i, NONE); }, done() { body.instanceMatrix.needsUpdate = true; } };
}
