// The rocks that lie in the meadows: four shapes made in Blender (tools/atelier/bloomland/rocks.py) in the same layers of color as the cliffs, grass on their heads.
import { shadeUniforms, shadeFor } from './shade.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { grain } from './ground.js';
import { ROCK, rockColors } from './rock.js';
import { FLORA as F } from '../../data/land/bloomColors.js';
import { ground, inland, FORDS } from '../../data/land/bloomland.js';
import { SCREE, CLIFFS } from '../../data/land/bloomCliffs.js';
const FILE = new URL('../../../assets/models/blender/bloomland/rocks.glb', import.meta.url).href, SQUARE = 60;
// soil = the painting of the whole land (index.js): grass on this rock then has the color of the ground right there
// cut = the pieces of cliff: which stone and how near the upper edge is painted into their corners (tools/atelier/bloomland/cliffs.py), so every ledge is one clean layer
export function rockPaint(land, layers = .16, soil = null, cut = false) {
  const C = rockColors(land), m = new THREE.MeshLambertMaterial(), [x0, z0, x1, z1] = land.bounds; m.customProgramCacheKey = () => 'tf-bloom-rock' + (soil ? '-soil' : '') + (cut ? '-cut' : '');
  m.onBeforeCompile = sh => { if (soil) Object.assign(sh.uniforms, { soil: { value: soil }, field: { value: new THREE.Vector4(x0, z0, x1 - x0, z1 - z0) } }); Object.assign(sh.uniforms, C, { ...shadeUniforms, grain: { value: grain() }, layers: { value: layers }, bareAt: { value: new THREE.Vector2(...land.bosses[1].at) }, g0: { value: new THREE.Color(F.hat[0]) }, g1: { value: new THREE.Color(F.hat[2]) } });
    sh.vertexShader = 'attribute vec4 color; varying vec4 vK; varying vec3 vP,vU;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vK=color; vP=position; vU=normal;
      #ifdef USE_INSTANCING
        vP=(instanceMatrix*vec4(position,1.)).xyz; { mat3 I=mat3(instanceMatrix); vU=I*(normal/vec3(dot(I[0],I[0]),dot(I[1],I[1]),dot(I[2],I[2]))); }
      #endif`);
    sh.fragmentShader = `${shadeFor(land)} varying vec4 vK; varying vec3 vP,vU; uniform float layers; uniform vec2 bareAt; uniform vec3 g0,g1; ${soil ? 'uniform sampler2D soil; uniform vec4 field;' : ''} uniform sampler2D grain; uniform vec3 ${Object.keys(C).join(',')};\n${ROCK}` + sh.fragmentShader.replace('#include <map_fragment>', `
      { vec3 U=normalize(vU); ${cut ? 'float away=smoothstep(38.,120.,length(vViewPosition)); float st=floor(vK.b*3.999),dice=fract(vK.b*3.999); float al=abs(U.x)>abs(U.z)?vP.z:vP.x,br=texture2D(grain,vec2(al*.11,vP.y*.42+dice)).g,fine=texture2D(grain,vec2(al*.43,vP.y*1.1)).g; vec3 c=st<.5?c_low:st<1.5?c_body:st<2.5?c_light:c_band; vec4 cut=tfHewn(vec2(al*.55+st*3.,vP.y*.80)); c=mix(c,c_body,.34)*(.93+.12*dice)*(.78+.44*br)*(.88+.24*fine)*(.93+.14*cut.z-.10*cut.y)*(1.-.10*(1.-smoothstep(.0,.10,cut.w+.08*(fine-.5)))); c*=mix(vec3(.60,.52,.66),vec3(1.04),smoothstep(0.,.55,vK.a+.25*(br-.5))); c+=c_band*.24*smoothstep(.72,.98,vK.a+.12*(fine-.5))*smoothstep(-.2,.5,U.y); c=mix(c,mix(c_body,c_light,.35)*(.72+.5*br),away*.66);' : 'vec3 c=tfRock(vP,U,layers);'} float b=texture2D(grain,vP.xz*.31).g,bl=texture2D(grain,vP.xz*.6).r,g=smoothstep(.38,.60,vK.g+.55*(b-.5)+.35*(bl-.5)); vec3 lawn=mix(g0,g1,clamp(.45+.9*(b-.5)+.5*(bl-.5)+.25*(U.y-.6),0.,1.)); ${soil ? 'vec2 sq=(vP.xz-field.xy)/field.zw; lawn=textureLod(soil,vec2(sq.x,1.-sq.y),2.).rgb*(.80+.9*(bl-.5)+.55*(b-.5)+.24*U.y);' : ''} ${cut ? 'lawn=mix(c_dead*(.9+.8*bl),lawn,smoothstep(25.,37.,length(vP.xz-bareAt)));' : ''} c=mix(c*(1.-.45*smoothstep(.0,.5,g)*(1.-g)),lawn*.90,g); diffuseColor.rgb=c*tfShade(vP)*mix(mix(.46,1.04,vK.r),.90,${cut ? 'away*.8' : '0.'})${soil ? '*(1.+.38*g)' : ''}; }`); };
  return m;
}
export function createRocks({ land, H, root, wide }) {
  createLips({ land, H, root, wide });
  let ready = false; const far = [], m = rockPaint(land), list = land.plants.filter(p => p.kind === 'rock');
  new GLTFLoader().load(FILE, ({ scene }) => {
    const G = {}; scene.traverse(o => { if (o.isMesh) G[o.name.replace(/\W.*/, '')] = o.geometry; }); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), sets = new Map();
    list.forEach((p, i) => { const k = ['rockA', 'rockB', 'rockC', 'rockD'][(p.v * 7 + i) % 4] + ':' + Math.floor(p.x / SQUARE) + ',' + Math.floor(p.z / SQUARE); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(p); });
    for (const [k, L] of sets) { const o = new THREE.InstancedMesh(G[k.slice(0, 5)], m, L.length); L.forEach((p, i) => o.setMatrixAt(i, M.compose(new THREE.Vector3(p.x, H.groundAt(p.x, p.z) - .10 * p.s, p.z), q.setFromAxisAngle(up, p.a), new THREE.Vector3(p.s, p.s, p.s)))); o.computeBoundingSphere(); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.matrixAutoUpdate = false; o.name = 'rocks'; root.add(o); }
    // rock that breaks out of the cliffs
    { const S2 = new Map(), tip = new THREE.Quaternion(), ax = new THREE.Vector3(); SCREE.forEach(([x, z, y, s, a], i) => { const k = ['screeB', 'screeA', 'screeC', 'screeB'][i % 4] + ':' + Math.floor(x / SQUARE) + ',' + Math.floor(z / SQUARE); if (!S2.has(k)) S2.set(k, []); S2.get(k).push([x, y, z, a, s, i]); });
      for (const [k, L] of S2) { const o = new THREE.InstancedMesh(G[k.split(':')[0]], m, L.length); L.forEach(([x, y, z, a, s, i], n) => { ax.set(Math.cos(a), 0, -Math.sin(a)); o.setMatrixAt(n, M.compose(new THREE.Vector3(x, y - .38 * s, z), tip.setFromAxisAngle(ax, -.22).multiply(q.setFromAxisAngle(up, i * 2.4)), new THREE.Vector3(s * 1.15, s * (.95 + .5 * ((i * 7) % 5) / 5), s * 1.15))); }); o.computeBoundingSphere(); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.matrixAutoUpdate = false; o.name = 'scree'; root.add(o); far.push(o); } }
    // wet rocks where the falls come down
    { const L = [[63.0, -30.6, 1.25, .4], [62.2, -33.4, 1.6, 2], [62.9, -36.2, 1.9, 4], [70.4, -30.9, 1.15, 1], [71.2, -33.6, 1.7, 3], [70.7, -36.6, 1.9, 5], [64.6, -29.4, .62, 2.2], [69.3, -29.5, .7, .7], [66.0, -29.0, .42, 4.4], [60.2, -28.4, .9, 1.7], [72.4, -28.6, 1.0, 2.9]], K = [G.screeA, G.screeB, G.screeC]; for (let n = 0; n < 3; n++) { const Q = L.filter((_, i) => i % 3 === n), o = new THREE.InstancedMesh(K[n], m, Q.length); Q.forEach(([x, z, s, a], i) => o.setMatrixAt(i, M.compose(new THREE.Vector3(x, Math.max(6.1, Math.min(9.5, H.groundAt(x, z))) - .25 * s, z), q.setFromAxisAngle(up, a), new THREE.Vector3(s, s * 1.15, s)))); o.computeBoundingSphere(); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.name = 'wetRocks'; root.add(o); } }
    // stepping stones where a path meets the brook
    { const L = []; for (const [x, z, turn] of FORDS) for (let i = 0; i < 6; i++) for (const e of [-1, 1]) { const a = (i - 2.5) * 1.02 + e * .22, b = e * (.70 + .14 * Math.sin(i * 2.3 + e)), u = x + Math.cos(turn) * b + Math.sin(turn) * a, w = z - Math.sin(turn) * b + Math.cos(turn) * a; L.push([u, H.groundAt(x, z) + .02, w, i * 2.4 + e, .56 + .12 * Math.sin(i * 3 + e * 2)]); }
      const bare = G.rockD.clone(), K = bare.attributes.color.clone(); for (let i = 0; i < K.count; i++) K.setY(i, 0); bare.setAttribute('color', K); const o = new THREE.InstancedMesh(bare, m, L.length); L.forEach(([x, y, z, a, s], i) => o.setMatrixAt(i, M.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, a), new THREE.Vector3(s, .62, s)))); o.computeBoundingSphere(); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.name = 'fords'; root.add(o); }
    ready = true;
  }, undefined, e => { console.warn('rocks:', e.message); ready = true; });
  // SPEED: the shadow of a painted creature is a program of its own. One tiny stand-in per kind is drawn under the loading screen, so the first blowball in a fight builds nothing
  const warm = () => { const g = new THREE.PlaneGeometry(1, 1), n = g.attributes.position.count, bone = new THREE.Bone(), pic = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); pic.needsUpdate = true; g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(n * 4), 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Float32Array.from({ length: n * 4 }, (_, i) => i % 4 ? 0 : 1), 4)); return [[2, null], [0, null], [2, 0]].flatMap(([side, shadowSide]) => { const o = new THREE.SkinnedMesh(g, new THREE.MeshLambertMaterial({ map: pic, side, shadowSide })), b = bone.clone(); o.add(b); o.bind(new THREE.Skeleton([b])); o.castShadow = true; const plain = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), o.material); plain.castShadow = true; return [plain, o]; /* one without bones before each: three.js only looks for another program when bones come or go */ }); };
  return { ready: () => ready, warm, frame(cam) { for (const o of far) { const c = o.boundingSphere.center; o.visible = Math.hypot(c.x - cam.position.x, c.z - cam.position.z) < 135; } } };       // small rocks are not worth their price from far away
}
// THE EDGE OF THE WORLD: the ground is a grid of heights, so where it drops 40 meters its edge would be a stair. A rounded lip of turf over rock runs along the
// whole rim and round the bare hill and hides it. Worked out from the shape of the land.
function createLips({ land, H, root, wide }) {
  const m = rockPaint(land, .8, wide), wob = (a, b) => .5 * Math.sin(a * .83 + b) + .3 * Math.sin(a * 2.1 + b * 2) + .2 * Math.sin(a * 4.7 + b), SHAPE = [[-1.7, .02, 1, 1], [-.7, .11, 1, 1], [.15, .10, 1, 1], [.62, -.16, 1, .95], [.80, -.62, 1, .5], [.62, -1.5, .92, 0], [.35, -2.8, .84, 0], [-.5, -5.2, .72, 0]];
  function rim(points) {                                 // points = [x, z, outward x, outward z] all the way round
    const N = points.length, W = SHAPE.length; let P = [], K = [], I = []; const flush = () => { if (I.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I); g.computeVertexNormals(); g.computeBoundingSphere(); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.userData.painted = true; o.matrixAutoUpdate = false; o.name = 'lip'; root.add(o); } P = []; K = []; I = []; };
    let was = null; for (let i = 0; i <= N; i++) { const [x, z, u, v] = points[i % N], y = H.groundAt(x - u * 1.5, z - v * 1.5), near = H.groundAt(x - u * .6, z - v * .6), ok = points[i % N][4] && y > -6 && Math.abs(near - y) < 3.2 && was && Math.hypot(was[0] - x, was[1] - z) < 5 && Math.abs(was[2] - y) < 3.4, b = P.length / 3;
      SHAPE.forEach(([o, d, a, g], q) => { const w = o + (q > 1 ? .42 * wob(i * 1.3, q * .5) : 0), top = q < 2 ? H.groundAt(x + u * w, z + v * w) : y; P.push(x + u * w, (q < 2 ? Math.max(top, y - .4) : y) + d + (q > 3 ? .3 * wob(i * .9, q) : 0), z + v * w); K.push(a, g, 0, 1); }); if (ok && b) for (let q = 0; q < W - 1; q++) { const A = b - W + q, B = b + q; I.push(A, A + 1, B, B, A + 1, B + 1); }
      was = [x, z, y]; }
    flush();
  }
  const face = L => L.map(([x, z], i) => { const a = L[(i + L.length - 2) % L.length], b = L[(i + 2) % L.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [x, z, (b[1] - a[1]) / l, -(b[0] - a[0]) / l, L[i][2] ?? true]; });
  const smooth = L => L.map(([x, z], i) => { const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length]; return [(a[0] + 2 * x + b[0]) / 4, (a[1] + 2 * z + b[1]) / 4, L[i][2] ?? true]; });
  { const L = [], C = [0, -20]; for (let i = 0; i < 1150; i++) { const a = -i / 1150 * 6.28318, s = Math.sin(a), c = Math.cos(a); let r = 236; while (r > 20 && inland(C[0] + s * r, C[1] + c * r) < 4.0) r -= .35; L.push([C[0] + s * r, C[1] + c * r]); } rim(face(smooth(smooth(L)))); }
  { const L = [], C = land.bosses[1].at, top = ground(...C); for (let i = 0; i < 170; i++) { const a = -i / 170 * 6.28318, s = Math.sin(a), c = Math.cos(a); let r = 20; while (r < 34 && top - ground(C[0] + s * r, C[1] + c * r) < 1.1) r += .15; L.push([C[0] + s * r, C[1] + c * r, r < 31 && !CLIFFS.some(q => Math.hypot(q[0] - C[0] - s * r, q[2] - C[1] - c * r) < 3) && !(s < -.75 && Math.abs(C[1] + c * r + 125) < 8.5)]);      // open where the ridge arrives
    } rim(face(smooth(L))); }
}
