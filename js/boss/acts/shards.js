// Broken pieces for the boss scenes: chunks that fly out, bounce once and lie still, and a crack that runs along the floor. Looks only.
import * as THREE from 'three';
import { toonOf } from '../../core.js';

// list = [{ x, y, z, vx, vy, vz, s: [x, y, z] size, at: when it lets go (seconds after go()) }]   color = one or several
export function pieces(S, list, colors, { geo = new THREE.DodecahedronGeometry(1, 0), glow = null, floor = S.y0, sink = 0 } = {}) {
  const mat = toonOf(new THREE.MeshStandardMaterial({ color: '#ffffff' })); if (glow) { mat.emissive.set(glow); mat.emissiveIntensity = 1; }
  const m = new THREE.InstancedMesh(geo, mat, list.length), o = new THREE.Object3D(), c = new THREE.Color(); m.castShadow = true; m.frustumCulled = false; S.add(m);
  list.forEach((q, i) => { q.r = [Math.random() * 6, Math.random() * 6, Math.random() * 6]; q.w = [(Math.random() - .5) * 9, (Math.random() - .5) * 9]; m.setColorAt(i, c.set(colors[i % colors.length])); });
  let t = -1;
  const place = dt => {
    if (t >= 0) t += dt;
    list.forEach((q, i) => {
      if (t > (q.at || 0) && !q.still) {
        q.vy -= 17 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r[0] += q.w[0] * dt; q.r[2] += q.w[1] * dt;
        const low = floor + q.s[1] * .45; if (q.y < low) { q.y = low; if (Math.abs(q.vy) > 3) { q.vy *= -.28; q.vx *= .45; q.vz *= .45; q.w[0] *= .3; q.w[1] *= .3; } else q.still = true; }
      }
      const k = sink && t > sink ? Math.max(.001, 1 - (t - sink) / .9) : 1;
      o.position.set(q.x, q.y, q.z); o.rotation.set(...q.r); o.scale.set(q.s[0] * k, q.s[1] * k, q.s[2] * k); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    }); m.instanceMatrix.needsUpdate = true;
  };
  m.visible = false;
  return { m, go() { t = 0; m.visible = true; }, update(dt) { if (t >= 0) place(dt); } };
}

// A jagged crack on the floor from a to b ([x, z] in the world). k = how far it has run (0 to 1), hot = how bright it still is.
export function floorCrack(S, a, b, width, color, dark) {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), n = Math.round(L / .55), pos = [], uv = [], idx = [], nx = -dz / L, nz = dx / L;
  let side = 0; for (let i = 0; i <= n; i++) {
    const k = i / n; side += (Math.random() - .5) * 1.1; side *= .82; const off = side * Math.sin(k * Math.PI) + (i % 2 ? .13 : -.13), w = width * (1 - k * .55) * (.7 + Math.random() * .6) * (i === n ? 0 : 1), x = a[0] + dx * k + nx * off, z = a[1] + dz * k + nz * off, y = S.groundY(x, z) + .055;
    pos.push(x + nx * w, y, z + nz * w, x - nx * w, y, z - nz * w); uv.push(k, 0, k, 1); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, uniforms: { k: { value: 0 }, hot: { value: 1 }, a: { value: 1 }, col: { value: new THREE.Color(...color) }, dark: { value: new THREE.Color(dark) } },
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 v; uniform float k,hot,a; uniform vec3 col,dark; void main(){ if(v.x>k) discard; float e=abs(v.y-.5)*2.; float core=1.-smoothstep(.1,.62,e); vec3 c=mix(dark,col*(.35+1.1*hot),core); c+=col*1.6*smoothstep(k-.09,k,v.x)*hot; gl_FragColor=vec4(c,a*(1.-smoothstep(.86,1.,e))); \n#include <colorspace_fragment>\n}' }));
  m.renderOrder = 2; m.frustumCulled = false; S.add(m);
  return { m, set k(v) { m.material.uniforms.k.value = v; }, set hot(v) { m.material.uniforms.hot.value = v; }, set alpha(v) { m.material.uniforms.a.value = v; } };
}
