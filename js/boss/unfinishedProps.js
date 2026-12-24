// THE UNFINISHED'S PROPS: the parts of his fight that belong to the room.
//   floor     the round casting floor: dark blue six-sided tiles in an iron ring. Its seams warm up with every phase. While his furnace roars
//             it shows the heat, and the cold shadow behind every anvil
//   anvils    four great anvils with real colliders. Heat, and his thrown shoulder plate, stop at them
//   plate     his rough shoulder plate while it flies (cut out of his own body, js/models.js)
// Where they stand: ZONE.forgeRoom ({ anvils: [[x, z, turn]], floor: { x, z, r } }) when the room has its own places, else UNFIN_ROOM in
// js/data/unfinished.js. Rules live in js/boss/unfinished.js.
import * as THREE from 'three';
import { toonOf } from '../core.js';
import { herd, merged } from './oneMesh.js';
import { NOISE } from '../fx/lookKit.js';
import { UNFIN_LOOK as LOOK } from '../data/unfinished.js';
import { FLOOR } from '../fx/unfinishedFx.js';

export const TILE = 1.55;   // one side of a tile
const V = a => new THREE.Vector3(...a), M4 = (x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));

// ---------- the picture of the floor, painted once ----------
function paintFloor(R) {
  const S = 2048, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), C = LOOK.floor, px = S / (2 * R), s = TILE * px, Q = Math.sqrt(3) / 2; let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.translate(S / 2, S / 2); g.fillStyle = C.seam; g.fillRect(-S / 2, -S / 2, S, S);
  const hex = (x, y, r, wob = 0) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832 + .5236, k = r * (1 + (wob ? (rnd() - .5) * wob : 0)); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); };
  for (let j = -9; j <= 9; j++) for (let i = -14; i <= 14; i++) {
    const x = (i + j / 2) * 2 * Q * s, y = j * 1.5 * s; if (Math.hypot(x, y) > S / 2 + s) continue; const base = C.tile[Math.floor(rnd() * C.tile.length)], r = s * .915;
    g.save(); g.fillStyle = C.ink; hex(x + 3, y + 7, r); g.fill(); g.fillStyle = base; hex(x, y, r); g.fill(); g.clip();
    // light from above left, worn brighter toward the middle; blows of the hammer; scratches
    const l = g.createLinearGradient(x - s * .7, y - s, x + s * .6, y + s); l.addColorStop(0, C.light + 'aa'); l.addColorStop(.35, C.light + '22'); l.addColorStop(.7, C.ink + '11'); l.addColorStop(1, C.ink + 'aa'); g.fillStyle = l; g.fillRect(x - s, y - s, 2 * s, 2 * s);
    for (let k = 0; k < 7; k++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * s * .74, q = s * (.05 + rnd() * .10), hx = x + Math.cos(a) * d, hy = y + Math.sin(a) * d; g.globalAlpha = .16; g.fillStyle = C.ink; g.beginPath(); g.ellipse(hx, hy, q, q * .82, rnd() * 3, 0, 7); g.fill(); g.globalAlpha = .26; g.strokeStyle = C.worn; g.lineWidth = 2; g.beginPath(); g.ellipse(hx + 1, hy + 2, q * .86, q * .7, 0, .3, 2.2); g.stroke(); }
    g.globalAlpha = .26; for (let k = 0; k < 4; k++) { const a = rnd() * 3.14, d = (rnd() - .5) * s, w = s * (.2 + rnd() * .5); g.strokeStyle = rnd() < .5 ? C.worn : C.ink; g.lineWidth = 1.5 + rnd() * 2; g.beginPath(); g.moveTo(x + d - Math.cos(a) * w, y + d * .6 - Math.sin(a) * w); g.lineTo(x + d + Math.cos(a) * w, y + d * .6 + Math.sin(a) * w); g.stroke(); }
    if (rnd() < .16) { g.globalAlpha = .8; g.strokeStyle = C.ink; g.lineWidth = 5; let a = rnd() * 6.28, qx = x + Math.cos(a) * s * .8, qy = y + Math.sin(a) * s * .8; g.beginPath(); g.moveTo(qx, qy); for (let k = 0; k < 5; k++) { a += 3.14 / 5 * (rnd() - .5); qx -= Math.cos(a) * s * .22; qy -= Math.sin(a) * s * .22; g.lineTo(qx, qy); } g.stroke(); }
    g.restore(); g.globalAlpha = 1; g.lineWidth = 5; g.strokeStyle = C.worn; g.globalAlpha = .55; g.beginPath(); for (let i2 = 2; i2 <= 5; i2++) { const a = i2 / 6 * 6.2832 + .5236; g[i2 === 2 ? 'moveTo' : 'lineTo'](x + Math.cos(a) * r * .965, y + Math.sin(a) * r * .965); } g.stroke(); g.globalAlpha = 1;
    if (rnd() < .5) for (let k = 0; k < 6; k += 2) { const a = k / 6 * 6.2832 + .5236, hx = x + Math.cos(a) * r * .80, hy = y + Math.sin(a) * r * .80; g.fillStyle = C.ink; g.beginPath(); g.arc(hx + 1, hy + 2, 8, 0, 7); g.fill(); g.fillStyle = C.brass; g.beginPath(); g.arc(hx, hy, 6, 0, 7); g.fill(); g.fillStyle = '#e2b36c'; g.beginPath(); g.arc(hx - 2, hy - 2, 2.4, 0, 7); g.fill(); }
  }
  // the iron ring around it, riveted
  const ring = (r, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }, E = S / 2; ring(E - 34, 68, C.ink); ring(E - 36, 54, LOOK.steel.mid); ring(E - 50, 12, LOOK.steel.light); ring(E - 17, 8, C.ink); ring(E - 57, 4, LOOK.steel.worn);
  for (let i = 0; i < 72; i++) { const a = i / 72 * 6.2832, x = Math.cos(a) * (E - 33), y = Math.sin(a) * (E - 33); g.fillStyle = C.ink; g.beginPath(); g.arc(x + 1, y + 2, 11, 0, 7); g.fill(); g.fillStyle = LOOK.steel.brass; g.beginPath(); g.arc(x, y, 8.5, 0, 7); g.fill(); g.fillStyle = LOOK.steel.gleam; g.beginPath(); g.arc(x - 2, y - 3, 3.2, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- a great anvil: 2.7 m from heel to horn, 1.45 m high, standing on a block of slag stone ----------
function anvilShape() {
  const C = LOOK.steel, col = h => new THREE.Color(h), dark = col(C.dark), mid = col(C.mid), light = col(C.light), worn = col(C.worn), m = new THREE.Color();
  const steel = (hot = 0) => (x, y, z) => { const n = Math.sin(x * 9.1 + z * 4.3) * Math.sin(z * 11.7 - y * 6.1) * .5 + .5; m.copy(dark).lerp(mid, Math.min(1, .10 + y * .42 + n * .20)); if (y > 1.445) m.copy(mid).lerp(light, .12 + .35 * n); else if (y > 1.36) m.lerp(worn, .85); else if (y > 1.05) m.lerp(light, .10 + .22 * n); if (x > .84 && y < 1.36 && y > 1.0) m.lerp(light, Math.min(.8, (x - .84) * .7)); return m.toArray(); };   // worn bright along the rim of its face and at the point of the horn
  const side = new THREE.Shape([[-.72, 0], [.72, 0], [.72, .20], [.50, .30], [.34, .46], [.33, .74], [.52, .92], [.86, 1.02], [.86, 1.40], [-.98, 1.40], [-1.12, 1.30], [-1.12, 1.12], [-.62, 1.02], [-.40, .84], [-.34, .56], [-.46, .34], [-.72, .20]].map(p => new THREE.Vector2(...p)));
  const body = new THREE.ExtrudeGeometry(side, { depth: .62, bevelEnabled: true, bevelThickness: .09, bevelSize: .06, bevelSegments: 2, curveSegments: 1 }).translate(0, 0, -.31);
  // the horn: a cone that bends up a little
  const horn = new THREE.ConeGeometry(.36, 1.1, 14, 6).rotateZ(-Math.PI / 2).translate(1.42, 1.14, 0); { const p = horn.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), u = (x - .87) / 1.1; p.setY(i, 1.18 + (p.getY(i) - 1.14) * (.72) + .20 * u * u + (u < .05 ? -.02 : 0)); } horn.computeVertexNormals(); }
  const slag = new THREE.CylinderGeometry(1.22, 1.42, .26, 9, 1).translate(0, .13, 0), stone = (x, y, z) => { m.set('#2c2440').lerp(col('#5c5078'), Math.max(0, Math.min(1, y * 2.6 + .25 * Math.sin(x * 7 + z * 5)))); return m.toArray(); }, step = new THREE.CylinderGeometry(1.02, 1.10, .12, 9, 1).translate(0, .32, 0);
  const strap = new THREE.TorusGeometry(.40, .055, 6, 18).scale(1.0, 1, 1.12).rotateX(Math.PI / 2).translate(0, .98, 0), nail = new THREE.SphereGeometry(.055, 7, 5), up = M4(0, .36, 0);
  const brass = (x, y, z) => { m.set(C.brass).lerp(col(C.gleam), Math.max(0, Math.sin(x * 6 + 1) * .5)); return m.toArray(); };
  return merged([[slag, stone], [step, stone], [body, steel(), up], [horn, steel(), up], [strap, brass], ...[-.62, .62].flatMap(x => [-.36, .36].map(z => [nail, brass, M4(x, .36 + .12, z, 1.3)])), [new THREE.BoxGeometry(.10, .02, .10), '#120b22', M4(-.86, .36 + 1.465, 0)]]);
}

export function unfinishedProps({ scene, groundY, circles, burst, sfx, room, K }) {
  const spots = room(), anvils = [], F = spots.floor, cover = K.R.coverM; let floor = null, built = false, herdA = null, plate = null, y0 = 0, seam = 0, seamTo = 0, hush = 1, hushTo = 1, t = 0, cool = 0;
  const U = { ufT: { value: 0 }, ufSrc: { value: new THREE.Vector3() }, ufHeat: { value: 0 }, ufFront: { value: -9 }, ufSeam: { value: 0 }, ufAnvil: { value: Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, -1)) }, ufMid: { value: new THREE.Vector2(F.x, F.z) }, ufA: { value: V(LOOK.fire.low) }, ufB: { value: V(LOOK.fire.mid) }, ufC: { value: V(LOOK.fire.hot) } };
  function build() {
    if (built) return; built = true; y0 = groundY(F.x, F.z); FLOOR.at.value.set(F.x, y0, F.z); FLOOR.tile.value = TILE;
    const m = toonOf(new THREE.MeshStandardMaterial({ color: '#ffffff', map: paintFloor(F.r), roughness: .9, emissive: '#6b62a8', emissiveIntensity: .10 })); m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -1;
    m.customProgramCacheKey = () => 'unfinfloor'; m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = 'varying vec3 ufP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n ufP=(modelMatrix*vec4(position,1.)).xyz;');
      sh.fragmentShader = `varying vec3 ufP; uniform float ufT,ufHeat,ufFront,ufSeam; uniform vec3 ufSrc,ufAnvil[6],ufA,ufB,ufC; uniform vec2 ufMid; ${NOISE}
        // how far it is to the next seam between the tiles, in metres
        float seamOf(vec2 p){ const float S=${TILE.toFixed(3)}; vec2 r=vec2(1.7320508,3.)*S, h2=r*.5; vec2 a=mod(p,r)-h2, b=mod(p-h2,r)-h2; vec2 g=dot(a,a)<dot(b,b)?a:b; g=abs(g); return S*.8660254-max(g.x,g.x*.5+g.y*.8660254); }\n` + sh.fragmentShader.replace('#include <opaque_fragment>', `
        { vec2 p=ufP.xz-ufMid; float sd=seamOf(p), r=length(p), br=n(p*1.7+vec2(0.,ufT*.25)), fine=n(p*5.3-ufT*.35);
          float inside=smoothstep(${(F.r - .75).toFixed(2)},${(F.r - 1.0).toFixed(2)},r);
          // the seams hold more heat with every phase, in patches that breathe
          float warm=smoothstep(1.10-ufSeam*.62,1.42-ufSeam*.62,br+.35*sin(ufT*.8+p.x*.35)*.5+.25), line=smoothstep(.115,.03,sd)*inside; outgoingLight=mix(outgoingLight,mix(ufA*.55,ufB*.95,smoothstep(.07,.0,sd)*fine),line*warm*clamp(ufSeam*1.2,0.,1.)*.85); outgoingLight+=ufA*.10*smoothstep(.55,.0,sd)*warm*ufSeam*inside;
          // his furnace: the light it throws, and the shadows that stay cold
          if(ufHeat>.003){ vec2 s=ufP.xz-ufSrc.xz; float d=length(s), lit=1., rim=0.;
            for(int i=0;i<6;i++){ vec3 a=ufAnvil[i]; if(a.z<0.) continue; vec2 c=a.xy-ufSrc.xz; float cd=length(c), u=dot(s,c)/cd, off=abs(s.x*c.y-s.y*c.x)/cd, wide=a.z*u/max(cd,.1); float beyond=smoothstep(-.15,.35,u-cd+a.z*.2); float e=wide-off+.10*(n(vec2(u*1.4,off*2.)+ufT*.6)-.5); lit=min(lit,1.-beyond*smoothstep(-.10,.16,e)); rim=max(rim,beyond*smoothstep(.20,.05,abs(e+.02))*step(0.,u)); }
            float g=atan(s.x,s.y), ray=n(vec2(g*7.,d*.35-ufT*2.4))*.6+n(vec2(g*19.,d*.9-ufT*4.))*.4, band=smoothstep(.30,.42,ray)*.5+smoothstep(.52,.62,ray)*.5, near=smoothstep(17.,2.,d);
            vec3 hotc=mix(ufA*.42,mix(ufA*1.05,mix(ufB*.92,ufC*.85,smoothstep(.62,1.,near)*band),clamp(near*1.25,0.,1.)),clamp(band*.75+near*.55,0.,1.)); hotc*=.62+.38*smoothstep(.02,.16,sd);
            vec3 cold=mix(vec3(.012,.018,.075),vec3(.045,.095,.27),smoothstep(.02,.2,sd)*(.40+.60*br)); outgoingLight=mix(outgoingLight,cold,(1.-lit)*clamp(ufHeat*1.6,0.,1.)*.92);
            float reach=ufHeat*58., here=smoothstep(0.,4.5,reach-d-3.5*(1.-ray)); outgoingLight=mix(outgoingLight,hotc,lit*here*mix(.80,.94,clamp(ufHeat,0.,1.))); outgoingLight=mix(outgoingLight,vec3(.35,.85,1.25),rim*clamp(ufHeat*1.5,0.,1.)*.85); } }
        #include <opaque_fragment>`); };
    floor = new THREE.Mesh(new THREE.CircleGeometry(F.r, 96).rotateX(-Math.PI / 2), m); floor.position.set(F.x, y0 + .045, F.z); floor.receiveShadow = true; floor.renderOrder = -1; { const u = floor.geometry.attributes.uv, p = floor.geometry.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, .5 + p.getX(i) / F.r / 2, .5 - p.getZ(i) / F.r / 2); } scene.add(floor);
    const mat = toonOf(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .6, emissive: LOOK.steel.mid, emissiveIntensity: .05, vertexColors: true })); herdA = herd(scene, anvilShape(), mat, spots.anvils.length, .03);
    spots.anvils.forEach(([x, z, turn = 0], i) => { const a = { x, z, r: 1.28, cover, y: groundY(x, z) }; a.collider = { x, z, r: a.r }; circles.push(a.collider); anvils.push(a); a.m = M4(x, a.y - .02, z, 1.06, 1, 1.06, 0, turn, 0); herdA.put(i, a.m); U.ufAnvil.value[i].set(x, z, cover); }); herdA.done();
  }
  // a scene's camera must not stand in an anvil: those near the way from him to a place are gone for that long. null = all back
  function makeWay(x, z, ways) { if (!herdA) return; anvils.forEach((a, i) => { const near = ways?.some(([cx, cz]) => { const vx = cx - x, vz = cz - z, l2 = vx * vx + vz * vz || 1, u = Math.max(.1, Math.min(1.15, ((a.x - x) * vx + (a.z - z) * vz) / l2)); return Math.hypot(a.x - x - vx * u, a.z - z - vz * u) < 2.7; }); if (near) herdA.hide(i); else herdA.put(i, a.m); }); herdA.done(); }
  // behind an anvil, seen from a spot: no heat comes there
  const cold = (sx, sz, x, z) => anvils.some(a => { const cx = a.x - sx, cz = a.z - sz, cd = Math.hypot(cx, cz), px = x - sx, pz = z - sz, u = (px * cx + pz * cz) / cd; return u > cd - .1 && Math.abs(px * cz - pz * cx) / cd < a.cover * u / cd - .05; });
  // the first anvil a way of points runs into: [index of the point, anvil]
  const inTheWay = (pts, wide) => { for (let i = 2; i < pts.length; i++) for (const a of anvils) if (Math.hypot(pts[i][0] - a.x, pts[i][1] - a.z) < a.r + wide) return [i, a]; return null; };
  const inRoom = (x, z) => Math.hypot(x - F.x, z - F.z) < F.r + .6;

  // ---------- his plate in the air ----------
  // cut out of his body once: the same metal, the same paint
  function makePlate(body, scale) {
    if (plate || !body) return plate; const b = body.getObjectByName('plate'); let skin = null; body.traverse(o => { if (o.isSkinnedMesh && !o.userData.ol && o.material.map) skin ??= o; }); if (!b || !skin) return null;
    const idx = skin.skeleton.bones.findIndex(o => o.name === 'plate'), g = skin.geometry, si = g.attributes.skinIndex, I = g.index.array, keep = []; for (let i = 0; i < I.length; i += 3) if (si.getX(I[i]) === idx && si.getX(I[i + 1]) === idx && si.getX(I[i + 2]) === idx) keep.push(I[i], I[i + 1], I[i + 2]);
    const o = new THREE.BufferGeometry(), map = new Map(), out = { p: [], n: [], u: [] }, ids = keep.map(v => { if (!map.has(v)) { map.set(v, map.size); out.p.push(g.attributes.position.getX(v), g.attributes.position.getY(v), g.attributes.position.getZ(v)); out.n.push(g.attributes.normal.getX(v), g.attributes.normal.getY(v), g.attributes.normal.getZ(v)); out.u.push(g.attributes.uv.getX(v), g.attributes.uv.getY(v)); } return map.get(v); });
    o.setAttribute('position', new THREE.Float32BufferAttribute(out.p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(out.n, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(out.u, 2)); o.setIndex(ids); o.computeBoundingBox(); const c = o.boundingBox.getCenter(new THREE.Vector3()); o.translate(-c.x, -c.y, -c.z);
    const inner = new THREE.Group(), mesh = new THREE.Mesh(o, new THREE.MeshToonMaterial({ map: skin.material.map, gradientMap: skin.material.gradientMap, color: '#ffb48c', emissive: '#ff4c0c', emissiveMap: skin.material.map, emissiveIntensity: 2.1, side: THREE.DoubleSide })); mesh.castShadow = true; mesh.scale.setScalar(scale * 1.75); const ink = new THREE.Mesh(o, new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'void main(){ gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*.010,1.); }', fragmentShader: 'void main(){ gl_FragColor=vec4(.006,.003,.012,1.); }' })); ink.scale.copy(mesh.scale); inner.add(mesh, ink); inner.rotation.z = .9; mesh.frustumCulled = ink.frustumCulled = false;
    const wrap = new THREE.Group(); wrap.add(inner); wrap.position.y = -60; scene.add(wrap); plate = { g: wrap, inner, mesh, first: 4 }; return plate;   // drawn a few times far below the floor while he walks in: nothing is built when he throws it
  }
  function placePlate(x, y, z, spin) { if (!plate) return; plate.first = 0; plate.g.visible = true; plate.g.position.set(x, y, z); plate.g.rotation.y = spin; }
  function stowPlate() { if (plate) plate.g.visible = false; }

  function update(dt) {
    if (!built) return; if (plate?.first && !--plate.first) stowPlate(); t += dt; U.ufT.value = t; seam += Math.sign(seamTo - seam) * Math.min(Math.abs(seamTo - seam), dt * .6); hush += Math.sign(hushTo - hush) * Math.min(Math.abs(hushTo - hush), dt * 5); U.ufSeam.value = seam * hush; if (cool > 0 && U.ufHeat.value > 0) { U.ufHeat.value = Math.max(0, U.ufHeat.value - cool * dt); }
  }
  // the light of the furnace on the floor: from where, how strong (0 to 1). null = it goes out within `seconds`
  function heat(x, z, k) { cool = 0; U.ufSrc.value.set(x, 0, z); U.ufHeat.value = k; }
  function coolDown(seconds) { cool = 1 / Math.max(.05, seconds); }
  function warm() { build(); U.ufHeat.value = .01; return () => { U.ufHeat.value = 0; }; }
  function clear() { U.ufHeat.value = 0; seam = seamTo = 0; stowPlate(); }
  return { build, warm, makeWay, anvils, cold, inTheWay, inRoom, makePlate, placePlate, stowPlate, heat, coolDown, seams(v) { seamTo = v; },
    quiet(on) { hushTo = on ? .30 : 1; },   // while a warning is out the seams of the floor step back: only one thing glows in the color of danger
    get plate() { return plate; }, plateHot(on) { if (plate) { const m = plate.mesh.material; m.color.set(on ? '#ffb48c' : '#ffffff'); m.emissive.set(on ? '#ff4c0c' : '#4a4a55'); m.emissiveIntensity = on ? 2.1 : .8; } }, update, clear, get floor() { return F; }, get mesh() { return floor; }, get y() { return y0; } };
}
