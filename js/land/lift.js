// REAL HEIGHTS, the drawing side. The game plays flat: every hero, enemy, hit and effect lives at y = 0 on (x, z).
// While a frame is being drawn, and only then, this file raises everything to the ground it stands on, and puts it back after.
//
// Who is raised how (decided once per object, see `sort`):
//   rigid   bodies, weapons, health bars, coins, chests, arrows. The whole thing moves by the height under its middle. Nothing bends,
//           not even beside a cliff. Done by changing its matrix, so culling, shadows and outlines are right by themselves.
//   drape   rings, warning circles, slashes, dust: things that lie on the ground. The graphics card moves every corner by the height
//           under that corner, so a ring follows a slope or a stair. Never more than 1.6 m from its middle, so nothing pours down a cliff.
//   free    sparks and trails that keep world positions in their corners: every corner by its own ground.
// The land itself (root.userData.tfLand) is modeled at true heights and simply moves up and down by the hero's height.
//
// The note for the graphics card travels in a corner of the object's own matrix that is always exactly 1 (row 4, column 4):
// 1 + note x 2^-20. That is less than a quarter millimeter of error across the whole land, it needs no second set of
// materials, and any new effect, whoever writes it, is lifted without knowing about heights.
import { NEW } from '../data/newLooks.js';
import * as THREE from 'three';

let live = null;                                  // the lift of this page's land; stays null in every flat zone
// SPEED (Dec 29): three.js works out the place of every single thing in every picture, seen or not, and more than half of a land is always hidden (behind a hill, the simple far shape of a near cliff). A hidden thing waits
// until it is shown: the picture it comes back in works out its place first.
function placeSeen() {
  if (this.matrixAutoUpdate) this.updateMatrix(); if (this.matrixWorldAutoUpdate) { if (this.parent) this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); else this.matrixWorld.copy(this.matrix); }
  this.matrixWorldNeedsUpdate = false; const n = this.userData.placed = (this.userData.placed || 0) + 1, all = n < 600 /* while everything is still being put up */; for (const c of this.children) if (c.visible || all) c.updateMatrixWorld(true);
}
export const onLand = g => { if (live) live.addLand(g); return !!live; };           // something modeled at true heights, like the land itself
export const heightOn = (x, z) => live ? live.H.heightAt(x, z, live.hero.under) : 0; // the true height there
export const raise = (x, z) => live ? live.raise(x, z) : 0;                 // for names and numbers drawn over the 3D
export const airOver = (x, z) => live && live.air != null ? Math.max(0, live.air - live.H.heightAt(x, z, live.hero.under)) : 0;   // how high over the ground the hero is while he jumps or is carried
export const pick = (ray, out) => live ? live.pick(ray, out) : undefined;   // for the mouse

const NOTE = 2 ** -20, DRAPE = 1, FREE = 2, UNDER = 4;
const MOST = 1.6, CLIMB = 15;                     // meters a draped corner may leave its middle · fastest rise of a body, m/s
const RIGID = 1, LAY = 2, LOOSE = 3, GLOW = 4;    // sorts
const GLSL = 1 / NOTE;

export function createLift({ renderer, scene, heights: H, player, st }) {
  const gl = renderer.getContext();
  const unit = gl.getParameter(gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS) - 1;   // three.js hands out units from 0 up and never gets here
  const real = v => Number(v).toFixed(5);
  const reader = `
uniform highp sampler2D tfLand;
float tfRead(vec2 w,bool under){
  vec2 g=clamp((w-vec2(${real(H.x0)},${real(H.z0)}))*${real(1 / H.step)},vec2(0.),vec2(${real(H.nx - 1.01)},${real(H.nz - 1.01)}));
  ivec2 i=ivec2(g); vec2 f=g-vec2(i);
  vec2 a=texelFetch(tfLand,i,0).rg,b=texelFetch(tfLand,i+ivec2(1,0),0).rg,c=texelFetch(tfLand,i+ivec2(0,1),0).rg,d=texelFetch(tfLand,i+ivec2(1,1),0).rg;
  vec2 h=mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
  return under?h.r:h.g;
}
`;
  const lifter = own => `
  if(modelMatrix[3][3]>1.0){
    int tfNote=int((modelMatrix[3][3]-1.0)*${GLSL.toFixed(1)}+.5);
    bool tfUnder=(tfNote&${UNDER})!=0,tfFree=(tfNote&${FREE})!=0;
    ${own ? 'vec3 tfW=(modelMatrix*instanceMatrix[3]).xyz;' : `
    vec3 tfV=projectionMatrix[2][3]<-.5?vec3(gl_Position.x/projectionMatrix[0][0],gl_Position.y/projectionMatrix[1][1],-gl_Position.w)
      :vec3((gl_Position.x-projectionMatrix[3][0])/projectionMatrix[0][0],(gl_Position.y-projectionMatrix[3][1])/projectionMatrix[1][1],(gl_Position.z-projectionMatrix[3][2])/projectionMatrix[2][2]);
    vec3 tfW=transpose(mat3(viewMatrix))*(tfV-viewMatrix[3].xyz);`}
    float tfRise=tfRead(tfW.xz,tfUnder)-tfRead(modelMatrix[3].xz,tfUnder);
    if(!tfFree)tfRise=clamp(tfRise,-${real(MOST)},${real(MOST)})*(1.-smoothstep(.8,3.2,tfW.y-modelMatrix[3].y));
    vec4 tfUp=viewMatrix*vec4(0.,tfRise,0.,0.);
    gl_Position+=projectionMatrix*tfUp;
    if(!tfFree&&projectionMatrix[2][3]<-.5)gl_Position.z-=.00018*gl_Position.w;
  }
`;
  // ---- every program that places something in the world learns to read the heights ----
  const taught = new WeakSet(), told = new WeakSet(), source = gl.shaderSource.bind(gl), attach = gl.attachShader.bind(gl), use = gl.useProgram.bind(gl);
  gl.shaderSource = (shader, text) => {
    // SPEED: only vertex shaders hold that line, so the 300 others are not read any further (this took over a second behind the loading screen)
    if (text.includes('uniform mat4 modelMatrix;') && !text.includes('tfLand') && gl.getShaderParameter(shader, gl.SHADER_TYPE) === gl.VERTEX_SHADER && /(?<!uniform mat4 )\bmodel(?:View)?Matrix\b/.test(text)) {
      const main = text.search(/void\s+main\s*\(/), end = text.lastIndexOf('}');
      const own = /#define USE_INSTANCING\b/.test(text) && /instanceMatrix/.test(text.slice(main));
      if (main > 0) { text = text.slice(0, main) + reader + text.slice(main, end) + lifter(own) + text.slice(end); taught.add(shader); }
    }
    source(shader, text);
  };
  gl.attachShader = (program, shader) => { if (taught.has(shader)) taught.add(program); attach(program, shader); };
  gl.useProgram = program => {
    use(program);
    if (program && taught.has(program) && !told.has(program)) { told.add(program); gl.uniform1i(gl.getUniformLocation(program, 'tfLand'), unit); }
  };

  // ---- the heights as a picture: red = ground, green = the deck where there is one ----
  let repaint = null;          // NEWKEEP: (i, j, w, h, numbers) paints a part of it again, for a building with floors above each other (js/openCamera/deepKeep.js)
  {
    const px = new Float32Array(H.nx * H.nz * 2);
    for (let j = 0, k = 0; j < H.nz; j++) for (let i = 0; i < H.nx; i++, k++) {
      px[k * 2] = (H.low || H.ground)[k] /* NEWVALE: the floors of caves, js/land/tunnels.js */; px[k * 2 + 1] = H.bridges.length ? H.deckAt(H.x0 + i * H.step, H.z0 + j * H.step) ?? H.ground[k] : H.ground[k];
    }
    const was = gl.getParameter(gl.ACTIVE_TEXTURE), tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG32F, H.nx, H.nz, 0, gl.RG, gl.FLOAT, px);
    for (const p of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, p, gl.NEAREST);
    for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE);
    gl.activeTexture(was); repaint = (i, j, w, h, px) => { const at = gl.getParameter(gl.ACTIVE_TEXTURE); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage2D(gl.TEXTURE_2D, 0, i, j, w, h, gl.RG, gl.FLOAT, px); gl.activeTexture(at); };
  }

  // ---- how high everybody stands ----
  const hero = H.follow();
  let base = null, heroY = 0, now = 0, last = 0;
  const lands = new Set(), marks = new WeakMap(), sorts = new WeakMap(), split = new WeakMap();
  // one body at the top of the scene: its height moves smoothly, so nobody blinks down a wall
  function stand(root, x, z) {
    let m = marks.get(root);
    if (!m) { m = H.follow(); m.y = null; marks.set(root, m); }
    const dx = x - m.x, dz = z - m.z, far = m.y === null || dx * dx + dz * dz > 9 || now - m.seen > .4, dt = Math.min(.1, now - m.seen);
    if (far) m.h = null;
    m.to(x, z, hero.under && m.h === null && Math.hypot(x - hero.x, z - hero.z) < 12); m.seen = now;
    m.y = far ? m.h : m.y + Math.max(-CLIMB * dt, Math.min(CLIMB * dt, m.h - m.y));
    return m;
  }
  // after movement, before the camera
  function update(dt) {
    now += dt;
    const p = player.position, j = st.jump;
    if (j) {                                                              // a leap goes in one line from height to height
      if (last !== j) { last = j; j.y0 = heroY; const to = H.follow(); to.h = hero.h; j.y1 = to.to(j.to.x, j.to.z).h; }
      hero.to(p.x, p.z); heroY = j.y0 + (j.y1 - j.y0) * Math.min(1, j.t);
    } else {
      const far = base === null || me.snap /* NEWKEEP: put on another floor right above or below */ || Math.hypot(p.x - hero.x, p.z - hero.z) > 6;
      if (far) hero.h = null;                                            // put somewhere else: forget the old height (on a bridge = on its deck, unless asked)
      hero.to(p.x, p.z, me.under); if (far) me.under = me.snap = false;
      heroY = far ? hero.h : heroY + Math.max(-CLIMB * dt, Math.min(CLIMB * dt, hero.h - heroY));
      if (far) base = null;
    }
    if (me.air != null) heroY = me.air;                                    // BLOOM: carried by a seed (js/land/bloom/rides.js): the height is told
    base = base === null ? heroY : base + (heroY - base) * (1 - Math.exp(-dt * 9));
    for (const g of lands) g.position.y = -base;
  }

  // ---- deciding once how a thing is raised ----
  const box = new THREE.Box3(), size = new THREE.Vector3();
  function sort(o, body) {
    if (o.isSprite || o.isPointLight || o.isSpotLight) return RIGID;
    if (o.isPoints) return LOOSE;
    if (!(o.isMesh || o.isLine)) return 0;
    if (o.isSkinnedMesh) return RIGID;
    const m = Array.isArray(o.material) ? o.material[0] : o.material, airy = m && m.transparent && !m.depthWrite;
    if (o.isInstancedMesh) return airy ? LAY : RIGID;
    if (!airy) return RIGID;
    const geo = o.geometry; if (!geo.attributes.position) return 0;
    box.setFromBufferAttribute(geo.attributes.position).getSize(size);
    const flat = size.y < .16 * Math.max(size.x, size.z);
    if (body) return flat && o.parent === body && size.x > .5 ? LAY : RIGID;     // on a body only the ring at its feet lies down
    if (flat && !o.isLine) o.geometry = finer(geo);
    return LAY;
  }
  // A big flat picture with only a few corners can't bend: cut it into smaller pieces, once per shape.
  function finer(geo) {
    if (split.has(geo)) return split.get(geo);
    let g = geo;
    const P = geo.attributes.position, most = Math.max(size.x, size.z) * .16;
    if (P.count < 400 && !Object.keys(geo.morphAttributes).length && P.usage !== THREE.DynamicDrawUsage) {
      const names = Object.keys(geo.attributes), src = geo.index ? geo.toNonIndexed() : geo;
      const read = i => names.map(n => { const a = src.attributes[n]; return Array.from({ length: a.itemSize }, (_, c) => a.array[i * a.itemSize + c]); });
      const p = names.indexOf('position'), mid = (a, b) => a.map((v, n) => v.map((q, c) => (q + b[n][c]) / 2)), out = [];
      const long = (a, b) => Math.hypot(a[p][0] - b[p][0], a[p][1] - b[p][1], a[p][2] - b[p][2]);
      const cut = (a, b, c, left) => {
        const ab = long(a, b), bc = long(b, c), ca = long(c, a), m = Math.max(ab, bc, ca);
        if (m <= most || !left) { out.push(a, b, c); return; }
        if (m === ab) { const q = mid(a, b); cut(a, q, c, left - 1); cut(q, b, c, left - 1); }
        else if (m === bc) { const q = mid(b, c); cut(a, b, q, left - 1); cut(a, q, c, left - 1); }
        else { const q = mid(c, a); cut(a, b, q, left - 1); cut(q, b, c, left - 1); }
      };
      for (let i = 0; i < src.attributes.position.count; i += 3) cut(read(i), read(i + 1), read(i + 2), 8);
      if (out.length > src.attributes.position.count && out.length < 9000) {
        g = new THREE.BufferGeometry();
        names.forEach((n, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(out.flatMap(v => v[k]), src.attributes[n].itemSize)));
      }
    }
    split.set(geo, g); split.set(g, g);
    return g;
  }

  // ---- one frame: raise, draw, put back ----
  const list = [], old = [];
  let kind, bodyY, bodyUnder, anchored, body;
  function lift(e, y, note) { list.push(e); old.push(e[13], e[15]); e[13] += y; if (note) e[15] = 1 + note * NOTE; }
  function visit(o) {
    if (!o.visible) return;
    kind = sorts.get(o);
    if (kind === undefined) {
      kind = o.geometry || o.isLight || o.isSprite ? sort(o, body) : 0; sorts.set(o, kind);
      if (kind === LOOSE || (kind === LAY && !anchored)) o.frustumCulled = false;
    }
    if (kind) {
      const e = o.matrixWorld.elements;
      if (kind === RIGID) lift(e, anchored ? bodyY : H.heightAt(e[12], e[14], hero.under) - base, 0);
      else {
        const under = anchored ? bodyUnder : hero.under;
        lift(e, H.heightAt(e[12], e[14], under) - base, DRAPE | (anchored ? 0 : FREE) | (under ? UNDER : 0));
      }
    }
    for (const c of o.children) visit(c);
  }
  function up() {
    if (base === null) update(0);
    for (const root of scene.children) {
      if (!root.visible || root.userData.tfLand || root.isDirectionalLight || root.isHemisphereLight || root.isAmbientLight || root.userData.tfSky) continue;
      if (!root.children.length && !root.geometry && !root.isSprite && !root.isPointLight) continue;
      const e = root.matrixWorld.elements, x = e[12], z = e[14];
      const mine = root === player || root.name === 'weaponLook' || root.name === 'heroShadow';          // the hero's flames and sword trail go with him, and his shadow lies on the same floor
      anchored = mine || x !== 0 || z !== 0;
      if (mine) { bodyY = heroY - base; bodyUnder = hero.under; }
      else if (anchored) { const m = stand(root, x, z); bodyY = m.y - base; bodyUnder = m.under; }
      let b = sorts.get(root.children); if (b === undefined) { b = false; root.traverse(o => { if (o.isSkinnedMesh) b = true; }); if (b || !root.children.length || now > 1) sorts.set(root.children, b); }
      body = b || mine ? root : null;
      visit(root);
    }
  }
  function down() { for (let i = 0; i < list.length; i++) { list[i][13] = old[i * 2]; list[i][15] = old[i * 2 + 1]; } list.length = old.length = 0; }
  const before = scene.onBeforeRender, after = scene.onAfterRender;
  scene.onBeforeRender = function (...a) { before.apply(this, a); down(); up(); };
  scene.onAfterRender = function (...a) { down(); after.apply(this, a); };

  // ---- the mouse: walk along the ray until it goes into the ground ----
  const at = new THREE.Vector3(), seenAt = new THREE.Vector3();
  function pickAt(ray, out) {
    const { origin: o, direction: d } = ray, top = 60, B = base ?? 0;
    const over = t => { at.copy(d).multiplyScalar(t).add(o); return at.y + B - H.heightAt(at.x, at.z, hero.under || (hero.bridge && hero.under)); };
    let a = 0, t = 0;
    if (NEW.smallFixes || me.outOfHills) { while (t < 60 && over(t) <= 0) t += .35; if (t >= 60) t = 0; a = t; }   // the camera stands inside a hill: first out of it, or every click lands on the camera and he walks into the rock
    for (; t < 220; a = t, t += .35) if (over(t) <= 0) break;
    if (t >= 220) return null;
    if (d.y > 0 && t > top) return null;
    // VEIL: a hill that is only mist in the picture lets the click through to the ground behind it (js/land/bloom/veil.js)
    if (me.through && base !== null) for (let k = 0; k < 3; k++) { over(t); if (!me.through(seenAt.copy(at).setY(at.y + B))) break; let u = t; while (u < 220 && over(u) <= 0) u += .35; let e = u; while (e < 220 && over(e) > 0) e += .35; if (e >= 220) break; a = e - .35; t = e; }
    for (let n = 0, b = t; n < 12; n++) { const m = (a + b) / 2; if (over(m) <= 0) t = b = m; else a = m; }
    over(t); return out.set(at.x, 0, at.z);
  }
  const me = {
    hero, update, repaint, pick: pickAt, H, outOfHills: false, through: null, under: false,     // outOfHills, through: how clicks deal with a hill in front of the camera (js/land/bloom/index.js) · under: true just before moving the hero = he arrives below the bridge there
    get base() { return base ?? 0; }, get heroY() { return heroY; },
    raise: (x, z) => H.heightAt(x, z, hero.under) - (base ?? 0),
    addLand(g) { g.userData.tfLand = true; g.updateMatrixWorld = placeSeen; lands.add(g); g.position.y = -(base ?? 0); scene.add(g); },
    stop() { gl.shaderSource = source; gl.attachShader = attach; gl.useProgram = use; scene.onBeforeRender = before; scene.onAfterRender = after; live = null; },
  };
  live = me;
  return me;
}
