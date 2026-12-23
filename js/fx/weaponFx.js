// STONEWORD WEAPON LOOKS: what a weapon looks like while a stoneword is awake in it (Wildfire = flames licking up the
// blade, Frostbite Edge = frosted edge dropping snow sparkles, Thunderspin = arcs crawling along it...).
// Rendering only. The look's numbers live in js/data/stonewords.js (each stoneword's `weaponLook`); js/stones/weaponLooks.js
// puts a look on the hero's held weapon, and weapons-fx-test.html shows every look on several weapon types.
//
//   const fx = createWeaponLook({ pivot, look, scene, bow });   // bow: held in the middle (WEAPONS hold 'middle')   // pivot = a weapon pivot from js/weapons.js (grip at its
//                                                          // origin, blade or shaft along +Y), already loaded
//   fx.update(dt, { root, boost });   // every frame. root = the hero group (swing trails measure hand speed against it)
//   fx.flash();                       // the "it just woke" flourish (bright flash + burst)
//   fx.dispose();
//
// Pieces, all fitted to the weapon's own shape (so swords, axes, staffs, bows, daggers and maces all work):
//  - shell: a slightly larger copy of the weapon's meshes (same geometry) with an additive shader: tint + glowing rim,
//    animated per element (fire licks upward, frost glints, storm veins flicker, water bands flow, crown sheen).
//    The hilt / lower grip stays plain.
//  - motes: light particle emitters in world space, born on random points of the blade (embers, snow, drips, bubbles).
//  - arcs: little jagged lightning arcs that crawl between points on the blade (storm looks).
//  - crown: gold sparks circling the weapon tip that zap down into it (Stormcaller's Crown).
//  - trail: a soft ribbon behind the blade, only while it swings fast.
// Colors stay around 0.3-1.5 per channel: brighter than that the bloom washes them white.
import * as T from 'three';

const UP = new T.Vector3(0, 1, 0);
const rnd = (a, b) => a + Math.random() * (b - a);
const sat = x => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const k = sat((x - a) / (b - a)); return k * k * (3 - 2 * k); };
// premultiplied alpha: color adds light, alpha hides a little of what is behind (reads on bright floors and metal)
const PREMUL = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const MODES = { fire: 0, frost: 1, storm: 2, water: 3, crown: 4 };

const NOISE = /* glsl */`
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + vec2(1., 1.)), f.x), f.y); }`;

// ---------- shell ----------
function shellMaterial(shared, toPivot) {
  return new T.ShaderMaterial({
    uniforms: { ...shared, uToPivot: { value: toPivot } },
    ...PREMUL,
    vertexShader: /* glsl */`
      uniform mat4 uToPivot; uniform float uTime, uThick, uTop, uSym, uMode, uFlash;
      varying vec3 vPiv, vN, vV; varying float vAlong, vFar;
      ${NOISE}
      void main(){
        vec3 piv = (uToPivot * vec4(position, 1.)).xyz; vPiv = piv;
        float along = uSym > .5 ? abs(piv.y) / uTop : piv.y / uTop; vAlong = along;
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        vec3 n = normalize(normalMatrix * normal);
        float th = uThick * (1. + uFlash * .8);
        if (uMode < .5) th *= .5 + 2.2 * vnoise(vec2((piv.x + piv.z) * 9., piv.y * 7. - uTime * 4.5));   // fire: the shell licks outward
        else if (uMode > 2.5 && uMode < 3.5) th *= .8 + .5 * sin(piv.y * 28. + uTime * 3.);   // water: ripples run down
        vFar = smoothstep(4., 11., -mv.z); th *= mix(.24, 1., vFar);   // up close (the Bag) the shell hugs the blade, from the game camera it stands out
        mv.xyz += n * th;
        vN = n; vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      uniform float uTime, uStart, uMode, uFlash, uBase, uStrength, uBoost, uTint;
      uniform vec3 uColor, uRim;
      varying vec3 vPiv, vN, vV; varying float vAlong, vFar;
      ${NOISE}
      void main(){
        float blade = smoothstep(uStart, uStart + .22, vAlong);
        float fres = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.);
        vec3 col;
        if (uMode < .5) {            // FIRE: hot bands rise up the blade, brighter toward the tip
          float f = vnoise(vec2((vPiv.x + vPiv.z) * 16., vPiv.y * 10. - uTime * 6.)) * .65 + vnoise(vec2((vPiv.x - vPiv.z) * 7., vPiv.y * 4. - uTime * 3.)) * .35;
          float flame = smoothstep(.35, .85, f + vAlong * .25);
          col = mix(uColor, uRim, flame * .8) * (uBase + fres * .7 + flame * .5);
        } else if (uMode < 1.5) {    // FROST: frosted patches, a crisp white rim and tiny glints that wink on and off
          float patchy = smoothstep(.45, .8, vnoise(vPiv.xy * 34. + vPiv.z * 20.));
          float glint = step(.985, h21(floor(vPiv.xy * 70. + vPiv.z * 50.) + floor(uTime * 2.5)));
          col = mix(uColor, uRim, fres) * (uBase + fres * .9 + patchy * .3) + uRim * glint * .9;
        } else if (uMode < 2.5) {    // STORM: electric veins race along the blade, the whole shell flickers
          float flick = .55 + .45 * step(.4, h21(vec2(floor(uTime * 22.), 3.)));
          float v = abs(vnoise(vec2(vPiv.y * 14. - uTime * 11., (vPiv.x + vPiv.z) * 22.)) - .5);
          float vein = smoothstep(.06, .0, v);
          col = (uColor * (uBase + fres * .8) + uRim * vein * (.75 + uBoost * .5)) * flick;
        } else if (uMode < 3.5) {    // WATER: bands of sea water flow down toward the hilt, with foam crests
          float w = .5 + .5 * sin(vPiv.y * 30. + uTime * 3.2 + vnoise(vPiv.xz * 12. + uTime * .5) * 3.);
          float foam = smoothstep(.86, 1., w);
          col = mix(uColor, uRim, max(foam, fres * .5)) * (uBase + fres * .7 + foam * .45);
        } else {                     // CROWN: storm-blue heart, gold rim, a royal sheen sweeping up
          float sheen = pow(.5 + .5 * sin(vPiv.y * 12. - uTime * 2.6), 8.);
          float flick = .85 + .15 * step(.5, h21(vec2(floor(uTime * 14.), 7.)));
          col = (mix(uColor, uRim, smoothstep(.08, .45, fres)) * (uBase + fres * .8) + uRim * sheen * .45) * flick;
        }
        float near = mix(.42 + .58 * smoothstep(.1, .75, fres), 1., vFar), k = blade * uStrength * near;   // and lets the painted weapon show through
        col *= k * (1. + uFlash * 2.2);
        // alpha covers the bare metal a little (premultiplied), so the blade takes the color instead of washing white
        gl_FragColor = vec4(col, k * clamp(uTint + fres * .35, 0., .9));
      }`,
  });
}

// ---------- edge light ----------
// Two outlines behind the weapon: a thin bright one and a wider soft one. Both are the weapon's own shape, a little bigger, so
// the light follows every curve of it. Measured on the screen, so it can be seen from the game camera and stays thin up close.
//   edge: { color, soft: color of the wider one, width: share of half the screen height, near: the same up close }
// The models have hard edges with split normals, which would tear the outline into strips: every point gets one shared direction.
const roundCache = new WeakMap();
function roundNormals(geo) {
  if (geo.attributes.edgeN) return; let out = roundCache.get(geo); const p = geo.attributes.position, n = geo.attributes.normal;
  if (!out) {
    out = new Float32Array(p.count * 3); const sum = new Map(), key = i => Math.round(p.getX(i) * 4000) + ',' + Math.round(p.getY(i) * 4000) + ',' + Math.round(p.getZ(i) * 4000);
    for (let i = 0; i < p.count; i++) { const k = key(i), a = sum.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); sum.set(k, a); }
    for (let i = 0; i < p.count; i++) out.set(sum.get(key(i)), i * 3); roundCache.set(geo, out);
  }
  geo.setAttribute('edgeN', new T.BufferAttribute(out, 3));
}
function edgeMaterial(shared, toPivot, color, wide, alpha) {
  return new T.ShaderMaterial({ uniforms: { uTop: shared.uTop, uSym: shared.uSym, uStart: shared.uStart, uFlash: shared.uFlash, uTime: shared.uTime, uToPivot: { value: toPivot }, uCol: { value: new T.Color(...color) }, uWide: { value: new T.Vector2(...wide) }, uA: { value: alpha } },
    ...PREMUL, side: T.BackSide, toneMapped: false,
    vertexShader: `attribute vec3 edgeN; uniform mat4 uToPivot; uniform float uTop, uSym, uStart, uFlash; uniform vec2 uWide; varying float vK, vY;
      void main(){ vec3 piv = (uToPivot * vec4(position, 1.)).xyz; vY = piv.y / uTop; float along = uSym > .5 ? abs(vY) : vY; vK = smoothstep(uStart - .04, uStart + .14, along);
        vec4 mv = modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * edgeN + vec3(1e-5)); gl_Position = projectionMatrix * mv; vec2 d = (projectionMatrix * vec4(n, 0.)).xy; vec2 asp = vec2(projectionMatrix[1][1] / projectionMatrix[0][0], 1.); d *= asp;
        if (dot(d, d) > 1e-8) gl_Position.xy += normalize(d) / asp * mix(uWide.x, uWide.y, smoothstep(4., 11., -mv.z)) * projectionMatrix[1][1] * .414 * vK * (1. + uFlash) * gl_Position.w;
        vec4 back = projectionMatrix * vec4(mv.xyz - vec3(0., 0., .07), 1.); gl_Position.z = back.z / back.w * gl_Position.w; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uA, uFlash, uTime; varying float vK, vY; void main(){ if (vK < .02) discard; float a = uA * vK * (.88 + .12 * sin(uTime * 3. - vY * 5.)); gl_FragColor = vec4(linearToOutputTexel(vec4(uCol, 1.)).rgb * a * (1. + uFlash), a * .92); }` });
}

// ---------- particles (world space) ----------
// shape: 'dot' soft glow, 'star' four-point sparkle, 'ring' bubble, 'flame' a teardrop tongue pointing up.
const SHAPES = { dot: 0, star: 1, ring: 2, flame: 3 };
const _v2 = new T.Vector2();
function pointsMaterial(shape, occ, minPx, near = [0, 0]) {
  return new T.ShaderMaterial({
    uniforms: { uHalfH: { value: 400 }, uShape: { value: SHAPES[shape] ?? 0 }, uOcc: { value: occ }, uMinPx: { value: minPx }, uNear: { value: new T.Vector2(...near) } },
    ...PREMUL,
    vertexShader: /* glsl */`
      attribute vec3 aColor; attribute float aSize; uniform float uHalfH, uMinPx; uniform vec2 uNear; varying vec3 vC;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
        float px = aSize * projectionMatrix[1][1] * uHalfH / max(.05, -mv.z), minPx = uMinPx * uHalfH / 380.;
        vC = aColor * min(1.5, max(1., minPx / max(px, .01)) * .8 + .2);   // a little brighter when held at its smallest size
        if (uNear.y > 0.) vC *= smoothstep(uNear.x, uNear.y, -mv.z);   // fades out when the camera is close (Bag close-up)
        gl_PointSize = max(px, aSize > 0. ? minPx : 0.); }`,
    fragmentShader: /* glsl */`
      uniform float uShape, uOcc; varying vec3 vC;
      void main(){ vec2 p = gl_PointCoord * 2. - 1.; float r = length(p), a;
        if (uShape < .5) a = exp(-r * r * 2.6) * (1. - smoothstep(.7, 1., r));
        else if (uShape < 1.5) a = max(exp(-r * r * 14.), max(exp(-abs(p.x) * 16.) * (1. - abs(p.y)), exp(-abs(p.y) * 16.) * (1. - abs(p.x))));
        else if (uShape < 2.5) a = exp(-pow((r - .68) * 7., 2.)) * .9 + exp(-r * r * 5.) * .12 + exp(-dot(p - vec2(-.3, -.3), p - vec2(-.3, -.3)) * 40.) * .7;
        else { float y = gl_PointCoord.y, w = .08 + .5 * y * y;   // flame: narrow tip at the top, round belly low
          a = exp(-p.x * p.x / (w * w) * 1.4) * smoothstep(0., .45, y) * smoothstep(1., .72, y); }
        if (a < .01) discard;
        gl_FragColor = vec4(vC * a, a * uOcc * min(1., max(vC.r, max(vC.g, vC.b)))); }`,
  });
}
function emitter(group, e) {
  const max = Math.min(80, Math.ceil(e.rate * (e.life[1] + .1)) + (e.burst || 0) + 6);
  const pos = new Float32Array(max * 3), col = new Float32Array(max * 3), size = new Float32Array(max);
  const P = Array.from({ length: max }, () => ({ on: false, p: new T.Vector3(), v: new T.Vector3(), age: 0, life: 1, s: .1, seed: 0 }));
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('aColor', new T.BufferAttribute(col, 3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('aSize', new T.BufferAttribute(size, 1).setUsage(T.DynamicDrawUsage));
  const mat = pointsMaterial(e.shape, e.occ ?? .5, e.minPx ?? 5, e.near), pts = new T.Points(geo, mat);
  pts.frustumCulled = false; pts.renderOrder = 3;
  pts.onBeforeRender = r => { mat.uniforms.uHalfH.value = r.getDrawingBufferSize(_v2).y / 2; };
  group.add(pts);
  const c0 = new T.Color(...e.c0), c1 = new T.Color(...(e.c1 || e.c0)), c = new T.Color();
  let acc = 0;
  function spawn(at, push) {
    const q = P.find(x => !x.on); if (!q) return;
    q.on = true; q.age = 0; q.life = rnd(...e.life); q.s = rnd(...e.size); q.seed = Math.random() * 100;
    q.p.copy(at).add(new T.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(e.jitter ?? .02));
    q.v.set(rnd(-1, 1), rnd(-.3, 1), rnd(-1, 1)).normalize().multiplyScalar(e.spread ?? .2).addScaledVector(UP, e.up ?? 0);
    if (push) q.v.add(push);
  }
  return {
    // pick(): a random world point on the blade
    update(dt, pick, mul = 1) {
      acc += e.rate * mul * dt;
      while (acc >= 1) { acc--; spawn(pick()); }
      let n = 0;
      for (const q of P) {
        if (!q.on) continue;
        q.age += dt; if (q.age >= q.life) { q.on = false; continue; }
        const k = q.age / q.life;
        q.v.y -= (e.gravity ?? 0) * dt;
        if (e.drag) q.v.multiplyScalar(Math.exp(-e.drag * dt));
        if (e.wander) { q.v.x += Math.sin(q.seed + q.age * 7) * e.wander * dt; q.v.z += Math.cos(q.seed * 1.3 + q.age * 6) * e.wander * dt; }
        q.p.addScaledVector(q.v, dt);
        let bright = Math.min(1, k * 8) * (1 - k) ** (e.fade ?? 1);
        if (e.twinkle) bright *= .45 + .55 * Math.max(0, Math.sin(q.seed * 3 + q.age * 13));
        c.copy(c0).lerp(c1, k).multiplyScalar(bright * (e.power ?? 1.25));
        const s = q.s * (e.grow ? 1 + k * e.grow : 1) * (e.shrink ? 1 - k * e.shrink : 1);
        pos[n * 3] = q.p.x; pos[n * 3 + 1] = q.p.y; pos[n * 3 + 2] = q.p.z;
        col[n * 3] = c.r; col[n * 3 + 1] = c.g; col[n * 3 + 2] = c.b; size[n] = s; n++;
      }
      geo.setDrawRange(0, n);
      for (const a of ['position', 'aColor', 'aSize']) geo.attributes[a].needsUpdate = true;
    },
    burst(n, pick, speed) { for (let i = 0; i < n; i++) spawn(pick(), new T.Vector3(rnd(-1, 1), rnd(-.2, 1), rnd(-1, 1)).normalize().multiplyScalar(speed)); },
    clear() { for (const q of P) q.on = false; geo.setDrawRange(0, 0); },
    geo,
  };
}

// ---------- lightning arcs ----------
// Box segments between jagged points, a thin bright core + a wider soft glow. Points are in the parent's space.
function arcSet(parent, maxArcs, segs, core, glow, coreW, glowW) {
  const box = new T.BoxGeometry(1, 1, 1);
  const mCore = new T.MeshBasicMaterial({ color: new T.Color(...core), transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  const mGlow = new T.MeshBasicMaterial({ color: new T.Color(...glow), transparent: true, opacity: .55, depthWrite: false, blending: T.AdditiveBlending });
  const n = maxArcs * segs;
  const iCore = new T.InstancedMesh(box, mCore, n), iGlow = new T.InstancedMesh(box, mGlow, n);
  for (const m of [iCore, iGlow]) { m.frustumCulled = false; m.renderOrder = 4; m.count = 0; m.userData.wfx = true; parent.add(m); }
  const arcs = Array.from({ length: maxArcs }, () => ({ life: 0, a: new T.Vector3(), b: new T.Vector3(), jag: .1, pts: [], t: 0 }));
  const o = new T.Object3D(), d = new T.Vector3(), side = new T.Vector3();
  function rejag(A) {
    A.pts.length = 0; d.subVectors(A.b, A.a);
    side.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1));
    for (let i = 0; i <= segs; i++) {
      const p = A.a.clone().lerp(A.b, i / segs);
      if (i > 0 && i < segs) p.add(new T.Vector3(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(A.jag)).addScaledVector(side, A.jag * .6 * Math.sin(Math.PI * i / segs));
      A.pts.push(p);
    }
  }
  return {
    fire(a, b, jag, life = .12) { const A = arcs.find(x => x.life <= 0); if (!A) return; A.a.copy(a); A.b.copy(b); A.jag = jag; A.life = life; A.t = 0; rejag(A); },
    get active() { return arcs.filter(x => x.life > 0).length; },
    update(dt, bright = 1) {
      let k = 0;
      for (const A of arcs) {
        if (A.life <= 0) continue;
        A.life -= dt; A.t += dt; if (A.t > .04) { A.t = 0; rejag(A); }
        for (let i = 0; i < segs; i++) {
          const p = A.pts[i], q = A.pts[i + 1]; d.subVectors(q, p); const len = d.length() || 1e-4;
          o.position.copy(p).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(UP, d.divideScalar(len));
          o.scale.set(coreW, len + coreW, coreW); o.updateMatrix(); iCore.setMatrixAt(k, o.matrix);
          o.scale.set(glowW, len + glowW * .5, glowW); o.updateMatrix(); iGlow.setMatrixAt(k, o.matrix); k++;
        }
      }
      iCore.count = iGlow.count = k; iCore.instanceMatrix.needsUpdate = iGlow.instanceMatrix.needsUpdate = true;
      mCore.opacity = bright; mGlow.opacity = .55 * bright;
    },
    clear() { for (const A of arcs) A.life = 0; iCore.count = iGlow.count = 0; },
  };
}

// ---------- swing trail (world space) ----------
function trailRibbon(group, t) {
  if (t.feather) return softTrail(group, t);
  const N = 18, pos = new Float32Array(N * 2 * 3), col = new Float32Array(N * 2 * 3), idx = [];
  for (let i = 0; i < N - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('color', new T.BufferAttribute(col, 3).setUsage(T.DynamicDrawUsage));
  geo.setIndex(idx);
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }));
  mesh.frustumCulled = false; mesh.renderOrder = 2; group.add(mesh);
  const hist = [], cBase = new T.Color(...t.color), cEdge = new T.Color(...t.edge), c = new T.Color();
  let str = 0;
  return {
    get strength() { return str; },
    update(dt, base, tip, speed) {
      const want = smooth(t.minSpeed ?? 3, (t.minSpeed ?? 3) * 2.2, speed);
      str += (want - str) * (1 - Math.exp(-dt * (want > str ? 30 : 7)));
      hist.unshift({ b: base.clone(), t: tip.clone(), age: 0 });
      for (const h of hist) h.age += dt;
      while (hist.length > N || (hist.length > 2 && hist[hist.length - 1].age > t.life)) hist.pop();
      mesh.visible = str > .02 && hist.length > 2;
      if (!mesh.visible) return;
      for (let i = 0; i < N; i++) {
        const h = hist[Math.min(i, hist.length - 1)], k = sat(1 - h.age / t.life) * (i < hist.length ? 1 : 0);
        const a = str * k * k * (t.power ?? .7);
        pos.set([h.b.x, h.b.y, h.b.z], i * 6); pos.set([h.t.x, h.t.y, h.t.z], i * 6 + 3);
        c.copy(cBase).multiplyScalar(a * .25); col.set([c.r, c.g, c.b], i * 6);
        c.copy(cEdge).lerp(cBase, 1 - k).multiplyScalar(a); col.set([c.r, c.g, c.b], i * 6 + 3);
      }
      geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
    },
  };
}

// The same ribbon with soft edges on all sides: five points across it, dark at both rims, brightest just inside the tip.
function softTrail(group, t) {
  const N = 20, A = [[0, 0], [.35, .12], [.72, .55], [.93, 1], [1.12, 0]], M = A.length, pos = new Float32Array(N * M * 3), col = new Float32Array(N * M * 4), idx = [];
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < M - 1; j++) { const a = i * M + j; idx.push(a, a + 1, a + M, a + 1, a + M + 1, a + M); }
  const geo = new T.BufferGeometry(), P = new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage), C = new T.BufferAttribute(col, 4).setUsage(T.DynamicDrawUsage); geo.setAttribute('position', P); geo.setAttribute('color', C); geo.setIndex(idx);
  const mesh = new T.Mesh(geo, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide })); mesh.frustumCulled = false; mesh.renderOrder = 2; group.add(mesh);
  const hist = [], base0 = new T.Color(...t.color), edge0 = new T.Color(...t.edge), c = new T.Color(), v = new T.Vector3(); let str = 0;
  return { get strength() { return str; }, update(dt, base, tip, speed) {
    const want = smooth(t.minSpeed ?? 3, (t.minSpeed ?? 3) * 2.2, speed); str += (want - str) * (1 - Math.exp(-dt * (want > str ? 22 : 7)));
    hist.unshift({ b: base.clone(), t: tip.clone(), age: 0 }); for (const h of hist) h.age += dt; while (hist.length > N || (hist.length > 2 && hist.at(-1).age > t.life)) hist.pop();
    mesh.visible = str > .02 && hist.length > 2; if (!mesh.visible) return;
    const end = Math.max(hist.at(-1).age, dt * 2);
    for (let i = 0; i < N; i++) { const h = hist[Math.min(i, hist.length - 1)], k = i < hist.length ? sat(1 - (h.age - dt) / Math.max(dt, end - dt)) : 0, a = str * (t.power ?? .7) * k * k * (.35 + .65 * (1 - smooth(.7, 1, k)));
      A.forEach(([x, light], j) => { const n = (i * M + j) * 3; v.lerpVectors(h.b, h.t, x); pos[n] = v.x; pos[n + 1] = v.y; pos[n + 2] = v.z; c.copy(base0).lerp(edge0, light * k).multiplyScalar(1.05); const q = (i * M + j) * 4; col[q] = c.r; col[q + 1] = c.g; col[q + 2] = c.b; col[q + 3] = Math.min(1, a * light * 2.8); }); }
    P.needsUpdate = C.needsUpdate = true;   // laid over the floor, not added to it, so it keeps its color on bright stone
  } };
}

// ---------- the whole look ----------
export function createWeaponLook({ pivot, look, scene, bow = false, from }) {   // from = where the blade starts on this weapon (0 = hand, 1 = tip)
  const L = look;
  pivot.updateWorldMatrix(true, true);
  const inv = pivot.matrixWorld.clone().invert();
  const meshes = [];
  pivot.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.userData.ol && !o.userData.wfx && !o.material?.isShaderMaterial) meshes.push(o); });

  // the weapon's shape in pivot space (grip at 0, blade toward +Y): a cloud of surface points
  const all = [], v = new T.Vector3(), m4 = new T.Matrix4();
  let total = 0; for (const m of meshes) total += m.geometry.attributes.position.count;
  const stride = Math.max(1, Math.floor(total / 2400));
  for (const m of meshes) {
    m4.multiplyMatrices(inv, m.matrixWorld); const p = m.geometry.attributes.position;
    for (let i = 0; i < p.count; i += stride) all.push(v.fromBufferAttribute(p, i).applyMatrix4(m4).clone());
  }
  const box = new T.Box3().setFromPoints(all.length ? all : [new T.Vector3(), new T.Vector3(0, 1, 0)]);
  const sym = bow;   // bows are held in the middle: both limbs count as "blade" (staffs only glow above the hand)
  const top = Math.max(1e-3, sym ? Math.max(box.max.y, -box.min.y) : box.max.y);
  const start = L.start ?? from ?? (sym ? .08 : .2);   // below this fraction of the length (hilt, grip) nothing glows
  const alongOf = p => (sym ? Math.abs(p.y) : p.y) / top;
  // emission points on the blade, picked more often toward the tip (sword tips, axe and mace heads, staff tops)
  const samples = all.filter(p => alongOf(p) > start + .12);
  if (!samples.length) samples.push(new T.Vector3(0, top * .7, 0));
  const cum = []; let sum = 0; for (const p of samples) { sum += .35 + alongOf(p); cum.push(sum); }
  const pickLocal = () => { const r = Math.random() * sum; let lo = 0, hi = cum.length - 1; while (lo < hi) { const mid = (lo + hi) >> 1; if (cum[mid] < r) lo = mid + 1; else hi = mid; } return samples[lo]; };
  const scale = new T.Vector3(); pivot.matrixWorld.decompose(new T.Vector3(), new T.Quaternion(), scale);
  const worldLen = (sym ? top * 2 : top - box.min.y) * scale.x;

  // shell
  const shared = {
    uTime: { value: 0 }, uFlash: { value: 0 }, uStrength: { value: L.strength ?? 1 }, uBoost: { value: 0 },
    uThick: { value: (L.thick ?? .018) * Math.min(worldLen, .95) }, uTop: { value: top }, uSym: { value: sym ? 1 : 0 }, uStart: { value: start },
    uMode: { value: MODES[L.mode] ?? 0 }, uBase: { value: L.base ?? .3 }, uTint: { value: L.tint ?? .45 },
    uColor: { value: new T.Color(...L.color) }, uRim: { value: new T.Color(...L.rim) },
  };
  const shells = meshes.map(m => {
    const s = new T.Mesh(m.geometry, shellMaterial(shared, new T.Matrix4().multiplyMatrices(inv, m.matrixWorld)));
    s.userData.wfx = true; s.userData.ol = true; s.renderOrder = 1; s.castShadow = false; s.raycast = () => {};
    m.add(s); return s;
  });
  if (L.edge) for (const m of meshes) for (const [col, k, a, order] of [[L.edge.soft, 2.1, .3, .8], [L.edge.color, 1, .95, .9]]) {
    roundNormals(m.geometry); const s = new T.Mesh(m.geometry, edgeMaterial(shared, new T.Matrix4().multiplyMatrices(inv, m.matrixWorld), col, [L.edge.near * k, L.edge.width * k], a));
    s.userData.wfx = true; s.userData.ol = true; s.renderOrder = order; s.castShadow = false; s.raycast = () => {}; m.add(s); shells.push(s);
  }

  // world-space pieces (particles, trail, crown) live in one group in the scene
  const world = new T.Group(); world.name = 'weaponLook'; world.userData.stageKeep = true; scene.add(world);   // stageKeep: the hero window (js/heroStage.js) shows the flames and trail too
  const emitters = (L.motes || []).map(e => emitter(world, e));
  const flashFx = emitter(world, { shape: 'star', rate: 0, life: [.4, .75], size: [.09, .16], burst: 28, drag: 3, gravity: -.4, c0: L.rim, c1: L.color, power: 1.1 });
  const trail = L.trail ? trailRibbon(world, L.trail) : null;
  const A = L.arcs;
  const bladeArcs = A ? arcSet(pivot, A.max ?? 3, 5, A.core, A.glow, (A.coreW ?? .011) / scale.x * worldLen, (A.glowW ?? .04) / scale.x * worldLen) : null;
  const C = L.crown;
  const crownPts = C ? emitter(world, { shape: 'star', rate: 0, life: [1, 1], size: [C.size, C.size], c0: C.color }) : null;
  const crownArcs = C ? arcSet(world, 3, 5, C.arcCore, C.arcGlow, .016, .06) : null;
  const crownGeo = crownPts?.geo;
  // halo: a few big soft glows along the blade, so the weapon's color still reads from the overhead game camera
  const Hl = L.halo || {}, haloN = Hl.count ?? (sym ? 6 : 4), haloSize = (Hl.size ?? .36) * worldLen;
  const haloCol = Hl.color || L.color.map(c => c * .9);
  const halo = emitter(world, { shape: 'dot', rate: 0, life: [1, 1], size: [1, 1], c0: haloCol, occ: Hl.occ ?? .5, minPx: 0, near: [3, 9] });   // only needed far away
  const haloY = Array.from({ length: haloN }, (_, i) => top * (start + .12 + (sym ? .82 : .78 - start) * (i + .5) / haloN));
  function haloUpdate() {
    const geo = halo.geo, pos = geo.attributes.position.array, col = geo.attributes.aColor.array, size = geo.attributes.aSize.array;
    const fl = L.mode === 'fire' ? .2 : L.mode === 'storm' ? .3 : .08;
    for (let i = 0; i < haloN; i++) {
      const sgn = sym && i % 2 ? -1 : 1;
      pivot.localToWorld(tmp.set(0, haloY[i] * sgn, 0));
      pos.set([tmp.x, tmp.y, tmp.z], i * 3);
      const k = (1 - fl + fl * Math.sin(t * (L.mode === 'storm' ? 31 : 9) + i * 2.3)) * (1 + flash * 1.5) * (1 + shared.uBoost.value * .5);
      col.set([haloCol[0] * k, haloCol[1] * k, haloCol[2] * k], i * 3);
      size[i] = haloSize * (1 + .08 * Math.sin(t * 2 + i));
    }
    geo.setDrawRange(0, haloN); for (const a of ['position', 'aColor', 'aSize']) geo.attributes[a].needsUpdate = true;
  }   // the crown's sparks are fixed particles, placed by hand every frame

  let t = 0, flash = 0, arcT = 0, crownT = 0;
  const tip = new T.Vector3(), base = new T.Vector3(), lastTip = new T.Vector3(), tmp = new T.Vector3();
  let hadTip = false;
  const pick = () => pivot.localToWorld(tmp.copy(pickLocal()));
  const shown = () => { for (let o = pivot; o; o = o.parent) if (!o.visible) return false; return true; };

  function crownUpdate(dt, center) {
    // C.count gold sparks circling above the tip, bobbing like the points of a crown
    const geo = crownGeo, pos = geo.attributes.position.array, col = geo.attributes.aColor.array, size = geo.attributes.aSize.array;
    for (let i = 0; i < C.count; i++) {
      const a = t * C.speed + i * Math.PI * 2 / C.count;
      pos[i * 3] = center.x + Math.cos(a) * C.radius; pos[i * 3 + 1] = center.y + Math.sin(t * 3 + i * 2.1) * .03 + (i % 2 ? C.radius * .35 : 0); pos[i * 3 + 2] = center.z + Math.sin(a) * C.radius;
      const tw = .75 + .25 * Math.sin(t * 9 + i * 1.7);
      col[i * 3] = C.color[0] * tw; col[i * 3 + 1] = C.color[1] * tw; col[i * 3 + 2] = C.color[2] * tw; size[i] = C.size * (1 + flash);
    }
    geo.setDrawRange(0, C.count); for (const k of ['position', 'aColor', 'aSize']) geo.attributes[k].needsUpdate = true;
    crownT -= dt;
    if (crownT <= 0) {
      crownT = C.arcEvery * rnd(.6, 1.4);
      const i = Math.floor(Math.random() * C.count), a = t * C.speed + i * Math.PI * 2 / C.count;
      crownArcs.fire(new T.Vector3(center.x + Math.cos(a) * C.radius, center.y + (i % 2 ? C.radius * .35 : 0), center.z + Math.sin(a) * C.radius), pick(), .05, .11);
    }
    crownArcs.update(dt);
  }

  return {
    look: L,
    update(dt, { root, boost = false } = {}) {
      t += dt; flash = Math.max(0, flash - dt * 1.3);
      const vis = shown(); world.visible = vis;
      if (!vis) { hadTip = false; return; }
      pivot.updateWorldMatrix(true, false);
      shared.uTime.value = t; shared.uFlash.value = flash * flash; shared.uBoost.value += ((boost ? 1 : 0) - shared.uBoost.value) * Math.min(1, dt * 6);
      const mul = 1 + shared.uBoost.value * (L.boostMul ?? 1);
      haloUpdate();
      for (const e of emitters) e.update(dt, pick, mul);
      flashFx.update(dt, pick);
      if (bladeArcs) {
        arcT -= dt * mul;
        if (arcT <= 0) {
          arcT = A.every * rnd(.5, 1.5);
          for (let n = 0; n < (boost ? 2 : 1); n++) {
            const a = pickLocal(); let b;
            if (Math.random() < .5) {   // a spark that leaps off the blade into the air
              b = a.clone().add(new T.Vector3(rnd(-1, 1), rnd(-.3, 1), rnd(-1, 1)).normalize().multiplyScalar(top * rnd(.18, .34)));
            } else {                    // an arc that jumps between two points of the blade, bowing out
              b = pickLocal(); for (let k = 0; k < 4 && b.distanceTo(a) < top * .15; k++) b = pickLocal();
            }
            bladeArcs.fire(a, b, top * (A.jag ?? .045), A.life ?? .1);
          }
        }
        bladeArcs.update(dt);
      }
      pivot.localToWorld(tip.set(0, sym ? top : top * .98, 0));
      pivot.localToWorld(base.set(0, top * Math.max(start + .1, .3), 0));
      if (crownPts) crownUpdate(dt, tmp.copy(tip).addScaledVector(UP, C.lift ?? .08).clone());
      if (trail) {
        // hand speed against the hero (running alone doesn't draw a trail; a swing does)
        const local = root ? root.worldToLocal(tip.clone()) : tip.clone();
        const speed = hadTip && dt > 0 ? local.distanceTo(lastTip) / dt : 0;
        lastTip.copy(local); hadTip = true;
        trail.update(dt, base, tip, speed);
      }
    },
    flash() {
      flash = 1;
      flashFx.burst(24, pick, 1.6);
      if (bladeArcs) for (let i = 0; i < 3; i++) { const a = pickLocal(), b = pickLocal(); bladeArcs.fire(a, b, top * .06, .25); }
    },
    get trailStrength() { return trail?.strength ?? 0; },
    get arcs() { return bladeArcs?.active ?? 0; },
    // for automated checks: what is showing right now
    world,
    info() { return { visible: world.visible, motes: world.children.filter(o => o.isPoints).map(o => o.geometry.drawRange.count), samples: samples.length, top, sym, worldLen, trail: trail?.strength ?? 0, arcs: bladeArcs?.active ?? 0 }; },
    dispose() {
      for (const s of shells) { s.parent?.remove(s); s.material.dispose(); }
      scene.remove(world);
      world.traverse(o => { if (o.isInstancedMesh) o.dispose(); o.material?.dispose?.(); o.geometry?.dispose?.(); });
      if (bladeArcs) for (const c of [...pivot.children]) if (c.userData.wfx) { pivot.remove(c); c.dispose?.(); c.material?.dispose?.(); c.geometry?.dispose?.(); }
    },
  };
}
