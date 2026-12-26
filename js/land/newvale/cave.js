// THE NEW BELLWAKE VALE, the inside of the cave: one long hollow drawn from the same line the walking uses (js/land/tunnels.js), a rim of rock around each way in,
// and daylight that reaches in from both ends. It is a page of its own for the eye: from outside only its mouths can be seen, so far away it isn't drawn.
import * as THREE from 'three';
import { noise, MOUTHS } from '../../data/land/newvale/shape.js';
import { CAVEROCK as C } from '../../data/land/newvale/colors.js';
import { grain } from '../bloom/ground.js';

const RING = 22;
export function createCave({ root, H, lift, clock, player }) {
  const group = new THREE.Group(); group.name = 'nv:cave'; root.add(group);
  const parts = H.tunnels.caves.map(c => {
    const all = c.line, past = (p, m) => (p[0] - m.at[0]) * m.way[0] + (p[1] - m.at[1]) * m.way[1] > -.2, L = all.slice(all.findIndex(p => past(p, MOUTHS[0])), all.length - [...all].reverse().findIndex(p => past(p, MOUTHS[1]))), pos = [], day = [], idx = [], total = L.length - 1;
    L.forEach((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(total, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, [x, z, y, w, h] = p, end = Math.min(i, total - i), rough = Math.min(1, end / 7);
      for (let k = 0; k <= RING; k++) { const t = k / RING, side = t < .5 ? -1 : 1; let o, u;          // across the floor, then up one wall, over, and down the other
        if (k <= 6) { o = -1 + k / 3; u = 0; } else { const q = (k - 6) / (RING - 6) * Math.PI; o = Math.cos(q); u = Math.sin(q); u = Math.min(1, u * 1.08); o = Math.sign(o) * Math.abs(o) ** .72; }
        const s = i * .9, r = k <= 6 ? 0 : noise(s * .28 + k * .55, k * .8 + 3) * 1.3 * rough * Math.min(1, w / 5 + .3) * Math.min(1, u * 2.2), big = k <= 6 ? 1 : 1 + .10 * rough * Math.min(1, u * 3) * noise(s * .12, k * .3);
        pos.push(x + nx * o * (w + r + (u < .02 ? .5 : .12)) * big, y + (u > .02 ? u * h * big + r * .6 : -.02), z + nz * o * (w + r + (u < .02 ? .5 : .12)) * big); day.push(end); }
      if (i) for (let k = 0; k < RING; k++) { const A = (i - 1) * (RING + 1) + k, B = i * (RING + 1) + k; idx.push(A, B, A + 1, A + 1, B, B + 1); } });
    // a doorstep under each mouth, a hair below the grass outside, so ground and cave floor meet without a crack
    for (const m of MOUTHS) { const [dx, dz] = m.way, w = m.half + 1.4, n = pos.length / 3; for (const [s, o] of [[-3.4, -w], [-3.4, w], [1.4, -w], [1.4, w]]) { pos.push(m.at[0] + dx * s - dz * o, m.floor - .07, m.at[1] + dz * s + dx * o); day.push(0); } idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('day', new THREE.Float32BufferAttribute(day, 1)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    const col = v => ({ value: new THREE.Color(v) }), m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }); m.customProgramCacheKey = () => 'tf-newvale-cave';
    m.onBeforeCompile = sh => { Object.assign(sh.uniforms, { grain: { value: grain() }, cFloor: col(C.floor), cWall: col(C.wall), cHigh: col(C.high), cEdge: col(C.edge), hero: heroAt });
      sh.vertexShader = 'attribute float day; varying float tfDay; varying vec3 tfAt,tfN;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ntfAt=position; tfN=normal; tfDay=day;');
      sh.fragmentShader = 'varying float tfDay; varying vec3 tfAt,tfN; uniform sampler2D grain; uniform vec3 cFloor,cWall,cHigh,cEdge,hero;\n' + sh.fragmentShader.replace('#include <map_fragment>', `vec3 n=normalize(tfN); float flat_=smoothstep(.75,.95,abs(n.y)),side=abs(n.x)>abs(n.z)?tfAt.z:tfAt.x,a=texture2D(grain,vec2(side*.07,tfAt.y*.13)+.05*tfAt.y).b*.55+texture2D(grain,vec2(side,tfAt.y)*.045).g*.45,b=texture2D(grain,tfAt.xz/2.3).g,c=texture2D(grain,tfAt.xz/.9).r;
        vec3 wall=mix(cHigh,cWall,smoothstep(.34,.60,a)); wall=mix(wall,cEdge,.45*smoothstep(.56,.68,a)); diffuseColor.rgb=mix(wall,cFloor*(.75+.5*b)*(.8+.4*c),flat_);`)
        .replace('#include <opaque_fragment>', `{ float sun=exp(-max(0.,tfDay-2.)/9.),near=exp(-distance(tfAt,hero)/7.5); outgoingLight=mix(diffuseColor.rgb*(.58+.34*near)*(.82+.18*n.y*(gl_FrontFacing?1.:-1.)),outgoingLight,sun); }\n#include <opaque_fragment>`); };
    const tube = new THREE.Mesh(g, m); tube.name = 'nv:tube'; tube.userData.painted = true; tube.receiveShadow = true; group.add(tube);
    // the rim: rough blocks of rock around each mouth, so the hole in the hill has a thick edge
    const rp = [], add = (x, y, z, s, seed) => { const k = new THREE.IcosahedronGeometry(1, 1), P = k.attributes.position; for (let i = 0; i < P.count; i++) { const a = P.getX(i), b = P.getY(i), d = P.getZ(i), w = 1 + .35 * (noise(a * 2 + seed, b * 2 + d) - .5); rp.push(x + a * s * w, y + b * s * 1.1 * w, z + d * s * w); } };
    for (const [n, m] of MOUTHS.entries()) { const [dx, dz] = m.way; for (let k = 0; k <= 20; k++) for (const row of [0, 1]) { const a = (k + row * .5) / 20 * Math.PI, o = Math.cos(a) * (m.half + .9 + row * .9), u = Math.max(-.2, Math.sin(a) * (m.roof + .7 + row * .8)), s = .95 + .6 * noise(k * 2.3 + row * 7, n + 5), back = -.5 + row * .7 + .5 * noise(k * 1.7, n + row); add(m.at[0] - dz * o + dx * back, m.floor + u, m.at[1] + dx * o + dz * back, s, k + n + row * 3); } }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.computeVertexNormals(); const rim = new THREE.Mesh(rg, new THREE.MeshLambertMaterial({ color: '#a86f7c', flatShading: true })); rim.name = 'nv:rim'; rim.userData.painted = true; rim.castShadow = rim.receiveShadow = true; root.add(rim);
    return { c, tube, ends: [L[0], L.at(-1)] };
  });
  return { frame(cam) { heroAt.value.set(player.position.x, lift.heroY + 1.2, player.position.z); for (const p of parts) p.tube.visible = lift.hero.under || p.ends.some(e => Math.hypot(e[0] - cam.position.x, e[1] - cam.position.z) < 90); } };
}
const heroAt = { value: new THREE.Vector3() };
