// ELITES: rare, tougher versions of normal enemies (numbers in js/data/elites.js).
// main.js calls: maybe(e) after a wave spawn, blocks(e) / afterHit(e) in damageEnemy, onHitPlayer(e, dmg) when an
// enemy's hit lands, onKill(e), update(dt, t) every frame, clear() when a run resets.
// Game rules (traits, health, splitting, fire damage) live here next to the looks; all state sits on the enemy (e.elite).
import { healOf } from './roundUp.js';
import { plainInk } from './photo/ui.js';   // PHOTO
import { heightOn } from './land/lift.js';
import * as THREE from 'three';
import { ELITE_RULES as K, ELITE_TRAITS as TRAITS, ELITE_TITLES, TRAIT_ORDER } from './data/elites.js';
import { MODELS } from './models.js';
import { OL_FULL, OL_GLSL } from './core.js';
import { status, HERO } from './status/store.js';   // STATUS
import { NEW } from './data/newLooks.js';
export const named = def => (NEW.openCamera && def.level > 0 ? 'Lv ' + Math.round(def.level) + ' · ' : '') + def.name;   // LEVELS: with the camera behind the hero everybody shows his level (js/marks/levels.js)

// SPEED: one ring and one bubble shape for all of them, not new ones for every elite of the evening
const RING = new THREE.RingGeometry(.7, .92, 40).rotateX(-Math.PI / 2), BUBBLE = new THREE.SphereGeometry(1, 28, 18);
export function createElites(ctx) {
  const { scene, glowTex, groundY, player, st, enemies, sfx, burst, ringFx, num, rng } = ctx;
  const patches = [], live = [];
  const camDir = new THREE.Vector3();
  let burnT = 0;
  const slow = { t: 0, f: 0, base: 1, wrote: null };

  // ---------- materials (one per trait color) ----------
  const olW = { value: OL_FULL * K.skinOutline };
  const skinMats = new Map(), shapeMats = new Map(), barMat = new THREE.SpriteMaterial({ color: '#ffb02e', depthTest: false });
  function skinOutline(hex) {
    if (skinMats.has(hex)) return skinMats.get(hex);
    const m = new THREE.MeshBasicMaterial({ color: hex, side: THREE.BackSide });
    // Like the normal skinned outline (js/core.js), but pushed 0.3 m back in depth: only the outer silhouette shows
    // in the trait color, not the busy inner fold lines.
    m.onBeforeCompile = sh => {
      sh.uniforms.olW = olW;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float olW;').replace('#include <project_vertex>', OL_GLSL + `
  vec4 olB=projectionMatrix*vec4(mvPosition.xyz-vec3(0.0,0.0,0.3),1.0); gl_Position.z=olB.z/olB.w*gl_Position.w;`);
    };
    skinMats.set(hex, m); return m;
  }
  function shapeOutline(hex, th) {
    const key = hex + th; if (shapeMats.has(key)) return shapeMats.get(key);
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { th: { value: th }, col: { value: new THREE.Color(hex) } },
      vertexShader: 'uniform float th;void main(){vec3 p=position+normalize(normal)*th;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}',
      fragmentShader: 'uniform vec3 col;void main(){gl_FragColor=vec4(col,1.0);}' });
    shapeMats.set(key, m); return m;
  }
  // Warded (shielded): a soft golden bubble, bright at the rim and clear in the middle (fresnel), so the enemy stays readable.
  function shieldMat() {
    return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { col: { value: new THREE.Color(TRAITS.shielded.color) }, a: { value: .55 } },
      vertexShader: 'varying float f;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vec3 n=normalize(normalMatrix*normal);f=1.0-abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform vec3 col;uniform float a;varying float f;void main(){gl_FragColor=vec4(col*.85,pow(f,2.6)*a);}' });
  }
  function recolorOutline(e, hex) {
    e.g.traverse(o => {
      if (!o.userData.ol) return;
      if (!plainInk.has(o)) plainInk.set(o, o.material);   // PHOTO: no colored rim in a saved picture
      if (o.isSkinnedMesh) o.material = skinOutline(hex);
      else if (o.material?.uniforms?.th) o.material = shapeOutline(hex, o.material.uniforms.th.value * K.outlineWidth);
    });
  }

  // ---------- name label (gold name, traits under it) ----------
  function label(name, traits) {
    const c = document.createElement('canvas'); c.width = 640; c.height = 150; const g = c.getContext('2d');
    g.textAlign = 'center'; g.lineJoin = 'round';
    let fs = 58; do { g.font = `bold ${fs}px Fraunces, Georgia, serif`; fs -= 2; } while (g.measureText(name).width > 600 && fs > 30); g.lineWidth = 10; g.strokeStyle = '#21102a'; g.strokeText(name, 320, 62);
    g.fillStyle = '#ffd36a'; g.fillText(name, 320, 62);
    g.font = 'bold 36px Nunito, Arial, sans-serif'; g.lineWidth = 8;
    const parts = traits.map(id => TRAITS[id]);
    const w = parts.map(p => g.measureText(p.name).width), gap = 34, total = w.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
    let x = 320 - total / 2;
    parts.forEach((p, i) => { g.textAlign = 'left'; g.strokeText(p.name, x, 120); g.fillStyle = p.color; g.fillText(p.name, x, 120);
      if (i < parts.length - 1) { g.fillStyle = '#ffe9b8'; g.strokeText('·', x + w[i] + 10, 120); g.fillText('·', x + w[i] + 10, 120); } x += w[i] + gap; });
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    g.font = `bold ${fs + 2}px Fraunces, Georgia, serif`; sp.userData.half = g.measureText(name).width / 640 * 1.55; sp.userData.line = .16;   // MARKS: half as wide as the name, and how far it stands over the middle (meters)
    sp.scale.set(3.1, .73, 1); sp.renderOrder = 12; return sp;
  }

  function pickTraits() {
    const pool = [...TRAIT_ORDER], out = [];
    const n = rng() < K.twoTraitChance ? 2 : 1;
    while (out.length < n) out.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
    return out;
  }
  const heightOf = e => (e.def.tall/* LAND: */ || (e.type === 'crab' && !e.def.model ? 1.6 : MODELS[e.def.model || 'sailor']?.height || 1.8)) * (e.elite?.scale || 1);
  function resize(e, k) {
    for (const c of e.g.children) { if (c.isSprite) c.position.y *= k; else c.scale.multiplyScalar(k); }
    if (e.crab?.userData.flipY) e.crab.userData.flipY *= k;
    e.def.size = (e.def.size || 1) * k; e.elite.scale *= k;
  }

  // Turn enemy e into an elite. opts.traits forces traits; opts.child = a split half (no drops, no flare). opts.quiet = no flare (it was standing there already).
  function makeElite(e, opts = {}) {
    if (!e || e.elite || e.rare || e.def?.boss) return;   // RARES: a rare is never also an elite
    const traits = opts.traits || pickTraits(), main = TRAITS[traits[0]];
    e.elite = { traits, color: main.color, shield: opts.shield ?? (traits.includes('shielded') ? TRAITS.shielded.hits : 0), child: !!opts.child,
      split: !!opts.child, moltenT: 0, lx: e.g.position.x, lz: e.g.position.z, scale: 1, ph: rng() * 6 };
    e.def.name = `${main.name} ${ELITE_TITLES[e.type] || e.def.name}`;
    e.max = e.hp = Math.round(e.max * K.hp * (e.def.eliteHp || 1)/* LAND: already tough */);
    e.def.dmg = Math.round(e.def.dmg * K.dmg); e.def.xp = Math.round((e.def.xp || 12) * K.xp);
    if (traits.includes('frenzied')) { e.def.atkCd *= TRAITS.frenzied.atkCd; e.spd *= TRAITS.frenzied.speed; }
    resize(e, K.size);
    recolorOutline(e, main.color);
    e.fg.material = barMat;
    const h = heightOf(e), bar = e.fg.position.y;
    // slow pulsing glow + a ground ring
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: main.color, transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending }));
    scene.add(glow); live.push(e);   // a backlight: placed behind the enemy (away from the camera) every frame
    const ring = new THREE.Mesh(RING, new THREE.MeshBasicMaterial({ color: main.color, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending }));
    ring.position.y = .07; ring.scale.setScalar(e.def.size); e.g.add(ring);
    const tag = label(named(e.def), traits); tag.position.y = bar + .62; e.g.add(tag);
    Object.assign(e.elite, { glow, ring, tag });
    if (e.elite.shield) {
      const bub = new THREE.Mesh(BUBBLE, shieldMat());
      bub.position.y = h * .5; bub.scale.set(h * .42 + .35, h * .58, h * .42 + .35); e.g.add(bub); e.elite.bubble = bub;
    }
    if (!opts.child && !opts.quiet) flare(e, main.color, h);
  }
  // Spawn flare: a burst of light, a pillar, a ring and a warning sound.
  function flare(e, hex, h) {
    const x = e.g.position.x, z = e.g.position.z, y = groundY(x, z), col = new THREE.Color(hex);
    sfx('eliteSpawn');
    burst(x, 1.2, z, col.clone().multiplyScalar(1.3), 30);
    ringFx(x, z, .4, 5.5, col.clone().multiplyScalar(1.2), .8, y + .12);
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col.clone().lerp(new THREE.Color('#fff4d0'), .3).multiplyScalar(1.5), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    fl.position.set(x, y + h * .55, z); ctx.addFx(fl, .7, (f, k) => { const s = 2 + k * 9; fl.scale.set(s, s, 1); fl.material.opacity = (1 - k) * .95; });
    const pil = new THREE.Mesh(new THREE.CylinderGeometry(.35, .9, 9, 18, 1, true), new THREE.MeshBasicMaterial({ color: col.clone().multiplyScalar(1.2), transparent: true, opacity: .75, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
    pil.position.set(x, y + 4.5, z); ctx.addFx(pil, .9, (f, k) => { pil.scale.set(1 - k * .7, 1, 1 - k * .7); pil.material.opacity = .75 * (1 - k); });
    ctx.toast?.(`An elite ${e.def.name} appears!`);
  }

  // SPEED: things drawn once under the loading screen (js/game/warmFight.js), so the first elite doesn't stutter
  function warm(bodies) {
    const color = TRAITS[TRAIT_ORDER[0]].color, out = [new THREE.Mesh(BUBBLE, shieldMat()), new THREE.Mesh(new THREE.BoxGeometry(), shapeOutline(color, .05))];
    // the colored line around every kind of body: how a model is built decides which program it needs
    for (const body of bodies) { const skins = []; body.traverse(o => { if (o.isSkinnedMesh && o.userData.ol) skins.push(o); });
      for (const skin of skins) { const ud = skin.userData; skin.userData = {}; const o = skin.clone(false); skin.userData = ud; o.material = skinOutline(color); o.castShadow = false; o.bind(skin.skeleton, skin.bindMatrix); out.push(o); } }
    return out;
  }

  // Roll a wave spawn. ?elite makes every normal spawn an elite.
  function maybe(e) { if (e && !e.def?.boss && !e.lab && (ctx.all || rng() < K.chance)) makeElite(e); }

  // ---------- combat hooks ----------
  // Warded (shielded): blocks the first few hits. Returns true when the hit is blocked.
  function blocks(e) {
    const el = e.elite; if (!el || el.shield <= 0) return false;
    el.shield--; num('Blocked', e.g.position, 'big'); sfx('blockNew|block');
    const col = new THREE.Color(TRAITS.shielded.color);
    burst(e.g.position.x, heightOf(e) * .5, e.g.position.z, col, 8);
    if (el.bubble) { el.bubble.material.uniforms.a.value = 1.6; if (el.shield <= 0) { sfx('shatter'); burst(e.g.position.x, heightOf(e) * .5, e.g.position.z, col, 22); e.g.remove(el.bubble); el.bubble.material.dispose(); el.bubble = null; } }
    return true;
  }
  // Splitting: at half health it splits into two smaller ones (the second half drops nothing).
  function afterHit(e) {
    const el = e.elite; if (!el || el.split || !el.traits.includes('splitting') || e.hp <= 0 || e.hp > e.max * TRAITS.splitting.at) return;
    el.split = true;
    const x = e.g.position.x, z = e.g.position.z, side = rng() < .5 ? 1 : -1;
    ctx.makeEnemy(e.type, x + side * .9, z + .4);
    const c = enemies[enemies.length - 1];
    makeElite(c, { traits: el.traits, child: true, shield: el.shield });
    if (!c.elite) return;
    c.max = e.max = Math.round(e.max * .5); c.hp = e.hp; c.spawn = .55;
    resize(e, TRAITS.splitting.childSize); resize(c, TRAITS.splitting.childSize);
    c.kb.set(side * 6, 0, 2); e.kb.set(-side * 6, 0, -2);
    sfx('eliteSplit'); burst(x, 1, z, new THREE.Color(TRAITS.splitting.color), 24);
    ringFx(x, z, .3, 3, new THREE.Color(TRAITS.splitting.color), .5, groundY(x, z) + .1);
    num('Split!', e.g.position, 'big'); ctx.split?.(e);
  }
  // An elite's hit landed on the hero (d = damage taken).
  function onHitPlayer(e, d) {
    const el = e?.elite; if (!el || !(d > 0)) return;
    const pp = player.position;
    if (el.traits.includes('frost')) {
      if (slow.t <= 0) { slow.base = st.slowMul ?? 1; slow.wrote = null; }
      slow.t = TRAITS.frost.slowSeconds; slow.f = TRAITS.frost.slow;
      status.set(HERO, 'chill', { left: () => slow.t, slow: () => 1 - (st.slowMul ?? 1), from: e.def.name });   // STATUS
      burst(pp.x, 1, pp.z, new THREE.Color('#7fdcff'), 12); sfx('freeze');
    }
    if (el.traits.includes('vampiric') && !e.dead) {
      const h = healOf(d * TRAITS.vampiric.heal, e.hp, e.max);
      if (h > 0) { e.hp = Math.min(e.max, e.hp + h); ctx.healed?.(e, h); num('+' + h, e.g.position, 'heal'); burst(e.g.position.x, heightOf(e) * .6, e.g.position.z, new THREE.Color(TRAITS.vampiric.color), 10); }
    }
  }
  // Kill: extra gold, and a Tidestone about 1 in 4 (the Tidestones system plugs in through ctx.onEliteStone).
  function onKill(e) {
    const el = e.elite; if (!el) return;
    const x = e.g.position.x, z = e.g.position.z;
    burst(x, 1.2, z, new THREE.Color(el.color).multiplyScalar(1.2), 26);
    ringFx(x, z, .4, 4, new THREE.Color(el.color), .6, groundY(x, z) + .1);
    el.tag.material.map.dispose(); el.tag.material.dispose(); el.tag.visible = el.ring.visible = false; dropGlow(el);
    if (el.child) return;
    for (let i = 1; i < K.gold; i++) ctx.dropGold?.(x + (rng() - .5) * 1.2, z + (rng() - .5) * 1.2, e);   // SCALING: e = coin value follows its level
    // TODO(lead): Tidestones merge -> ctx.onEliteStone should call rollTidestone(...) and drop it here.
    if (rng() < K.stoneChance) ctx.onEliteStone?.(e, x, z);
  }

  // ---------- every frame ----------
  const patchGeo = new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2);
  // lava puddle picture: hot yellow core, orange, dark crust edge, a few cracks
  const lavaTex = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, '#fff0a0'); gr.addColorStop(.3, '#ffb238'); gr.addColorStop(.62, '#f05a12'); gr.addColorStop(.85, '#6a1c0c'); gr.addColorStop(1, 'rgba(40,10,6,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill();
    g.strokeStyle = 'rgba(70,18,8,.55)'; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + .3; g.beginPath(); g.moveTo(64 + Math.cos(a) * 18, 64 + Math.sin(a) * 18); g.lineTo(64 + Math.cos(a + .25) * 40, 64 + Math.sin(a + .25) * 40); g.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  function addPatch(x, z, dmg) {   // dmg = the burn at this elite's level and room
    const m = new THREE.Mesh(patchGeo, new THREE.MeshBasicMaterial({ map: lavaTex, transparent: true, opacity: .9, depthWrite: false }));
    m.renderOrder = 1; m.rotation.y = rng() * 6.28;
    m.position.set(x, groundY(x, z) + .1, z); m.scale.setScalar(.2); scene.add(m);
    patches.push({ m, x, z, dmg, t: 0, ph: rng() * 6 });
    if (patches.length > 48) dropPatch(0);
  }
  function dropPatch(i) { const p = patches[i]; scene.remove(p.m); p.m.material.dispose(); patches.splice(i, 1); }
  function update(dt, t) {
    olW.value = ctx.olWidth.value * K.skinOutline;
    ctx.camera.getWorldDirection(camDir); camDir.y = 0; camDir.normalize();
    for (let i = live.length - 1; i >= 0; i--) {
      const e = live[i], el = e.elite;
      if (e.dead || !enemies.includes(e)) { dropGlow(el); el.tag.material.map?.dispose(); live.splice(i, 1); continue; }
      const pulse = .5 + .5 * Math.sin(t * 2.4 + el.ph), h = heightOf(e) * Math.min(1, e.spawn);
      el.glow.material.opacity = .42 + .38 * pulse;
      el.glow.scale.setScalar(h * (1.5 + .3 * pulse) + .01);
      const gx = e.g.position.x + camDir.x * h * .45, gz = e.g.position.z + camDir.z * h * .45;
      el.glow.position.set(gx, e.g.position.y + h * .55 + heightOn(e.g.position.x, e.g.position.z) - heightOn(gx, gz), gz);          // LAND: it stands as high as HE does. Behind him the ground may be the top of a cliff: there it hung over him like a fireball (the owner, Dec 29)
      el.ring.material.opacity = .3 + .35 * pulse; el.ring.rotation.y += dt * .6;
      if (el.bubble) { const u = el.bubble.material.uniforms.a; u.value += (.55 + .1 * pulse - u.value) * Math.min(1, dt * 4); }
      if (el.traits.includes('molten')) {
        el.moltenT -= dt;
        const x = e.g.position.x, z = e.g.position.z;
        if (el.moltenT <= 0 && Math.hypot(x - el.lx, z - el.lz) > .5) { el.moltenT = TRAITS.molten.every; el.lx = x; el.lz = z; addPatch(x, z, Math.round(TRAITS.molten.damage * (e.def.specialScale || 1))); }
      }
    }
    // fire patches: grow in, flicker, fade; standing in one burns the hero
    const M = TRAITS.molten, pp = player.position; let burn = 0;
    for (let i = patches.length - 1; i >= 0; i--) {
      const p = patches[i]; p.t += dt;
      const k = p.t / M.life, r = M.radius * Math.min(1, p.t * 4) * (1 - Math.max(0, k - .8) * 2.5);
      p.m.scale.setScalar(Math.max(.01, r * 1.25)); p.m.material.opacity = (.8 + .15 * Math.sin(t * 9 + p.ph)) * Math.min(1, (1 - k) * 4);
      if (k >= 1) { dropPatch(i); continue; }
      if (k < .9 && Math.hypot(pp.x - p.x, pp.z - p.z) < r * .95) burn = Math.max(burn, p.dmg);
    }
    if (burn && !st.jump) status.set(HERO, 'burn', { hold: true, hurt: burn, every: M.tick, from: TRAITS.molten.name + ' ground' });   // STATUS: only while standing in it
    burnT = Math.max(0, burnT - dt);
    if (burn && burnT <= 0 && !st.jump) { burnT = M.tick; ctx.hurt(burn); burst(pp.x, .5, pp.z, new THREE.Color(M.color), 6); }
    // Frostbound slow on the hero: scale whatever st.slowMul other systems set (e.g. the Captain's flood), then restore it.
    if (slow.t > 0) {
      if (slow.wrote !== null && st.slowMul !== slow.wrote) slow.base = st.slowMul ?? 1;
      slow.t -= dt;
      if (slow.t > 0) { st.slowMul = slow.base * (1 - slow.f); slow.wrote = st.slowMul; }
      else { st.slowMul = slow.base; slow.wrote = null; }
    }
  }
  function dropGlow(el) { if (el.glow.parent) { scene.remove(el.glow); el.glow.material.dispose(); } }
  function clear() { for (const e of live) dropGlow(e.elite); live.length = 0; while (patches.length) dropPatch(0); if (slow.t > 0) { st.slowMul = slow.base; slow.t = 0; slow.wrote = null; } burnT = 0; }

  return { sizeTo: (e, s) => resize(e, s / (e.def.size || 1)),   // CO-OP: match the size the host's browser says
    warm, maybe, makeElite, blocks, afterHit, onHitPlayer, onKill, update, clear, slowed: () => slow.t > 0, patches: () => patches.length };
}
