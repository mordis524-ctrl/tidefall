// THE NEW BELLWAKE VALE, what grows and lies inside the hill: grass, ferns, small flowers, the lilac caps of the grotto, ivy, roots, old beams, and what drifts in the air: water, light, slivers, dust.
// Shapes: caves.glb (tools/atelier/newvale/caveThings.py). Where: CAVEPLANTS in js/data/land/newvale/cavePlants.js. Colors: CAVETHINGS, CAVEWATER, CAVES. Every plant carries the light of its own spot.
import * as THREE from 'three';
import { grain } from '../bloom/ground.js';
import { CAVEPLANTS } from '../../data/land/newvale/cavePlants.js';
import { CAVETHINGS, CAVEWATER, CAVES } from '../../data/land/newvale/colors.js';
import { LIGHT, caveColors, heroAt } from './cavePaint.js';

const C = v => new THREE.Color(v), N = Object.keys(CAVETHINGS).length, lo = { value: Object.values(CAVETHINGS).map(q => C(q[0])) }, hi = { value: Object.values(CAVETHINGS).map(q => C(q[1])) }, glow = { value: Object.values(CAVETHINGS).map(q => q[2]) };
// one paint for all of it. A plant (instanced) has its own light in `lit`, single things take the soft light of where they stand
function thingPaint(id, clock, single) {
  const m = new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), K = caveColors(id); m.name = 'cave things'; m.customProgramCacheKey = () => 'tf-newvale-cavethings' + (single ? '-one' : '');
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, K, { lo, hi, glow, hero: heroAt, tTime: clock });
    sh.vertexShader = `attribute vec4 color; ${single ? '' : 'attribute vec3 lit;'} varying vec4 vK; varying vec3 vLit,vP,vU; uniform float tTime;\n` + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vK=color; ${single ? 'vLit=vec3(.62,.10,.16); vP=position; vU=normal;' : `vLit=lit; { vec3 o=instanceMatrix[3].xyz; float a=tTime*1.1+o.x*.7+o.z*.9; transformed.xz+=color.a*color.a*.055*vec2(sin(a)+.4*sin(a*2.3),cos(a*.8)); vP=(instanceMatrix*vec4(transformed,1.)).xyz; vU=normalize(mat3(instanceMatrix)*normal); }`}`);
    sh.fragmentShader = `varying vec4 vK; varying vec3 vLit,vP,vU; uniform vec3 lo[${N}],hi[${N}],${Object.keys(K).join(',')}; uniform float glow[${N}]; ${LIGHT} vec3 tfIn; float tfSun;\n` + sh.fragmentShader.replace('#include <map_fragment>', `
      { int s=int(vK.g*255./8.); vec3 U=normalize(vU)*(gl_FrontFacing?1.:-1.); vec3 c=mix(lo[s],hi[s],vK.b)*(.45+.55*vK.r); tfSun=smoothstep(.90,.985,vLit.y); diffuseColor.rgb=c; tfIn=tfCaveLight(c,vP,U,max(vLit.x,.25),vLit.y*(1.-tfSun),vLit.z)+c*glow[s]*(.5+.8*vK.b); }`)
      .replace('#include <opaque_fragment>', 'outgoingLight=mix(tfIn,outgoingLight,tfSun);\n#include <opaque_fragment>'); };
  return m;
}
export const zoneOf = (id, z) => id !== 'cave' ? '' : z > 6 ? 'Low' : z > -56 ? 'Hall' : 'High';          // the long cave in three parts, so not all of it is drawn at once
export function plants(P, clock) {
  const out = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), at = new THREE.Vector3(), S = new THREE.Vector3();
  for (const [id, kinds] of Object.entries(CAVEPLANTS)) { const m = thingPaint(id, clock);
    for (const [kind, all] of Object.entries(kinds)) { const sets = new Map(); for (const p of all) { const k = zoneOf(id, p[2]); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(p); }
      for (const [zone, L] of sets) { const g = P['thing_' + kind].clone(); g.setAttribute('lit', new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(p => p.slice(5, 8))), 3)); const o = new THREE.InstancedMesh(g, m, L.length); L.forEach(([x, y, z, a, s], i) => o.setMatrixAt(i, M.compose(at.set(x, y - (kind === 'ivy' || kind.startsWith('root') ? 0 : .02), z), q.setFromAxisAngle(up, a), S.setScalar(s)))); o.computeBoundingSphere(); o.boundingSphere.radius += 1; o.name = `nv:cave ${kind}${zone}`; o.userData.painted = true; o.matrixAutoUpdate = false; out.push({ o, id, zone }); } } }
  const old = new THREE.Mesh(P.thing_old, thingPaint('cave', clock, true)); old.name = 'nv:cave old'; old.userData.painted = true; old.matrixAutoUpdate = false; out.push({ o: old, id: 'cave', zone: 'old' }); return out;
}
// ---- water that stands or trickles. shapes: [x, z, rx, rz, height, how much deeper the middle is]; flat ones on the floor are puddles
const SEE = { transparent: true, depthWrite: false }, NOISE = 'float tfN(vec2 p){ return texture2D(grain,p).g; }';
export function water(id, list, clock, fog) {
  const P = [], Q = [], I = []; for (const [n, [x, z, rx, rz, y, deep]] of list.entries()) { const b = P.length / 3; P.push(x, y, z); Q.push(0, deep, n); for (let r = 1; r <= 3; r++) for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28318, w = 1 + (deep ? 0 : .16 * Math.sin(a * 2 + n) + .10 * Math.sin(a * 3 + n * 2)); P.push(x + Math.cos(a) * rx * w * r / 3, y, z + Math.sin(a) * rz * w * r / 3); Q.push(r / 3, deep, n); const j = (i + 1) % 24; if (r === 1) I.push(b, b + 1 + j, b + 1 + i); else { const A = b + 1 + (r - 2) * 24, B = A + 24; I.push(A + i, A + j, B + i, B + i, A + j, B + j); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('q', new THREE.Float32BufferAttribute(Q, 3)); g.setIndex(I); g.computeBoundingSphere(); const K = CAVES[id], W = CAVEWATER;
  const m = new THREE.ShaderMaterial({ ...SEE, side: THREE.DoubleSide, uniforms: { grain: { value: grain() }, tTime: clock, hero: heroAt, deep: { value: C(W.deep) }, body: { value: C(id === 'grotto' ? W.body : W.still) }, shine: { value: C(W.shine) }, roof: { value: C(K.dim) }, beam: { value: C(K.beam) } },
    vertexShader: 'attribute vec3 q; varying vec3 vQ,vP; void main(){ vQ=q; vP=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }'.replace('vP=position', 'vP=(modelMatrix*vec4(position,1.)).xyz').replace('viewMatrix*vec4(position,1.)', 'viewMatrix*vec4(vP,1.)'),
    fragmentShader: `varying vec3 vQ,vP; uniform sampler2D grain; uniform float tTime; uniform vec3 deep,body,shine,roof,beam,hero; ${NOISE}
      void main(){ vec3 V=normalize(cameraPosition-vP); vec2 p=vP.xz; float t=tTime,pool=step(.01,vQ.y),a=tfN(p*.13+vec2(t*.010,t*.006)),b=tfN(p*.21-vec2(t*.012,-t*.007)),w=a+b-1.; vec3 n=normalize(vec3(w*.9*(.3+.7*pool)+.06*sin(p.x*3.+t*1.3),1.,(a-b)*.9*(.3+.7*pool)+.06*sin(p.y*3.4-t))); float f=pow(1.-max(0.,dot(V,n)),3.); vec3 R=reflect(-V,n);
        float dark=tfN(R.xz/max(.25,R.y)*.05+p*.004); vec3 up=mix(roof*.10,roof*.55,smoothstep(.40,.62,dark)); vec3 c=mix(mix(body*.62,deep*.42,smoothstep(1.,.2,vQ.x)*pool),up,.25+.65*f); c=mix(c,body*.55+up*.4,.35*(1.-pool));
        float web=pow(max(0.,1.-abs(a-b)*7.),6.); c+=body*web*.30*pool; float sp=pow(max(0.,1.-abs(w)*5.),14.)*step(.62,tfN(p*.9+t*.02)); c+=shine*sp*(.5+.7*pool); c+=shine*.35*pool*smoothstep(.90,.97,vQ.x+.05*sin(t*.8+p.x*2.))*(.5+a);
        c+=shine*.10*exp(-distance(vP,hero)*.35); gl_FragColor=vec4(c,(1.-smoothstep(.86,1.,vQ.x+.10*(a-.5)*(1.-pool)))*mix(.80,.93,pool)); #include <tonemapping_fragment>\n#include <colorspace_fragment>\n }`.replace('; #include', ';\n#include') });
  const o = new THREE.Mesh(g, m); o.name = 'nv:cave water ' + id; o.renderOrder = 1; o.userData.painted = true; o.matrixAutoUpdate = false; return o;
}
// a thin thread of water down a wall. from the top: [x, y, z] ... , width
export function trickle(id, lines, clock) {
  const P = [], U = [], I = []; for (const [pts, w, sx, sz] of lines) { let run = 0; pts.forEach((p, i) => { if (i) run += Math.hypot(...p.map((v, k) => v - pts[i - 1][k])); const b = P.length / 3; for (const e of [-1, 1]) { P.push(p[0] + sx * w * e * (.7 + .3 * i / pts.length), p[1], p[2] + sz * w * e * (.7 + .3 * i / pts.length)); U.push(e, run); } if (i) I.push(b - 2, b, b - 1, b - 1, b, b + 1); }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere();
  const m = new THREE.ShaderMaterial({ ...SEE, side: THREE.DoubleSide, uniforms: { grain: { value: grain() }, tTime: clock, a: { value: C(CAVEWATER.body) }, b: { value: C(CAVEWATER.shine) } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D grain; uniform float tTime; uniform vec3 a,b; void main(){ float n=texture2D(grain,vec2(v.x*.10+.2,v.y*.045-tTime*.16)).g,k=texture2D(grain,vec2(v.x*.23,v.y*.11-tTime*.33)).r; float s=smoothstep(.40,.62,n+.35*(k-.5)); vec3 c=mix(a*.55,b*.85,s); float e=1.-smoothstep(.35,1.,abs(v.x)+.5*(n-.5)); gl_FragColor=vec4(c,e*(.45+.5*s)*smoothstep(0.,.5,v.y));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` });
  const o = new THREE.Mesh(g, m); o.name = 'nv:cave trickle ' + id; o.renderOrder = 2; o.userData.painted = true; o.matrixAutoUpdate = false; return o;
}
// ---- light that falls through a crack: a soft slanting column, and the bright gap itself. crack = [x, z, half long, half wide, turn, lean x, lean z], from the floor up to the gap
export function shaft(id, [x, z, rx, rz, turn, lx, lz], y0, y1, yc, clock) {
  const P = [], N = [], U = [], I = [], n = 40, c = Math.cos(turn), s = Math.sin(turn), spot = (a, y, k) => { const u = Math.cos(a) * rx * k, v = Math.sin(a) * rz * k; return [x + u * c - v * s + lx * (y - yc), y, z + u * s + v * c + lz * (y - yc)]; };
  for (let i = 0; i <= n; i++) { const a = i / n * 6.28318, u = Math.cos(a) / rx, v = Math.sin(a) / rz, l = Math.hypot(u, v); for (const [y, k] of [[y0, 1.12], [y1, .92]]) { P.push(...spot(a, y, k)); N.push((u * c - v * s) / l, 0, (u * s + v * c) / l); U.push(i / n, (y - y0) / (y1 - y0)); } if (i) { const b = i * 2; I.push(b - 2, b, b - 1, b - 1, b, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere();
  const m = new THREE.ShaderMaterial({ ...SEE, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { grain: { value: grain() }, tTime: clock, c: { value: C(CAVES[id].beam) } }, vertexShader: 'varying vec2 v; varying vec3 vN,vP; void main(){ v=uv; vN=normal; vP=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }',
    fragmentShader: `varying vec2 v; varying vec3 vN,vP; uniform sampler2D grain; uniform float tTime; uniform vec3 c; void main(){ vec3 V=cameraPosition-vP; float d=length(V); V.y=0.; float e=pow(abs(dot(normalize(V),normalize(vN))),2.2),n=texture2D(grain,vec2(v.x*1.7+tTime*.004,v.y*.05)).g,q=texture2D(grain,vec2(v.x*4.,v.y*.12-tTime*.006)).g; float k=e*(.45+.55*smoothstep(.38,.66,n*.6+q*.4))*(.30+.70*v.y)*smoothstep(0.,.10,v.y)*smoothstep(1.,4.,d); gl_FragColor=vec4(c*k*.17,1.);\n#include <colorspace_fragment>\n }` });
  const o = new THREE.Mesh(g, m); o.name = 'nv:cave light ' + id; o.renderOrder = 3; o.userData.painted = true; o.matrixAutoUpdate = false;
  const sg = new THREE.CircleGeometry(1, 24).rotateX(Math.PI / 2), gap = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: C(CAVES[id].beam).multiplyScalar(1.5), side: THREE.DoubleSide, fog: false })), t = spot(0, y1, 0); gap.position.set(t[0], y1, t[2]); gap.scale.set(rx * 2.6, 1, rz * 3.4); gap.rotation.y = -turn; gap.updateMatrix(); gap.matrixAutoUpdate = false; gap.name = 'nv:cave gap ' + id; gap.userData.painted = true; return [o, gap];
}
// ---- what drifts in the air. n of them in a box [x0, y0, z0, wide, high, deep]; sizes in meters. sliver = turning splinters, else specks of dust
export function drift(id, n, [x, y, z, w, h, d], size, colors, clock, sliver) {
  const base = sliver || new THREE.OctahedronGeometry(.5, 0), g = new THREE.InstancedBufferGeometry(); g.index = base.index; g.setAttribute('position', base.attributes.position); g.instanceCount = n; const A = new Float32Array(n * 4), K = new Float32Array(n * 3), col = colors.map(C); let s = 9; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { A.set([R(), R(), R(), R()], i * 4); col[i % col.length].toArray(K, i * 3); } g.setAttribute('seed', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('tint', new THREE.InstancedBufferAttribute(K, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(x + w / 2, y + h / 2, z + d / 2), Math.hypot(w, h, d) / 2 + 1);
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { tTime: clock, at: { value: new THREE.Vector3(x, y, z) }, box: { value: new THREE.Vector3(w, h, d) }, size: { value: size } },
    vertexShader: `attribute vec4 seed; attribute vec3 tint; varying vec3 vC; uniform float tTime,size; uniform vec3 at,box; void main(){ float t=tTime,k=seed.w; vec3 q=fract(seed.xyz+vec3(.006*sin(k*40.),.010+.012*k,.006*cos(k*31.))*t); vec3 c=at+q*box+vec3(sin(t*.31+k*20.),0.,cos(t*.27+k*17.))*.5; float a=t*(.5+k)+k*50.,s=size*(.55+.9*seed.x)*smoothstep(0.,.08,q.y)*smoothstep(1.,.92,q.y)*smoothstep(.8,3.,distance(cameraPosition,c)); vec3 p=position*vec3(.55,1.,.55)*s; p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz; a=a*.6; p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy; vC=tint*(.75+.5*sin(a*2.+position.y*3.)); gl_Position=projectionMatrix*viewMatrix*vec4(c+p,1.); }`,
    fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' });
  const o = new THREE.Mesh(g, m); o.name = 'nv:cave drift ' + id; o.userData.painted = true; o.matrixAutoUpdate = false; return o;
}
