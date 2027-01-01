// MINIONS: the looks. Reads the rules' minion list and events every frame and draws them; owns no game state.
// Skeleton model with the necromancy LOOK (green recolor, glow, motes: js/fx/enemyGlow.js), a green ground ring so they
// read as yours from the game camera, small green health bars, green rise / death / command / bone armor / army effects.
// Shared geometry and materials throughout; effects live in this file's own list (nothing shared gets disposed).
import * as THREE from 'three';
import { glowTex } from '../core.js';
import { NEW } from '../data/newLooks.js';
import { MINION_RULES } from '../data/minions.js';
import { chargeFires, spearSeconds } from '../fx/skillFx.js';   // SKILLS
import { SKILL_ANIMATIONS } from '../data/animationsSkills.js';

const GREEN = new THREE.Color('#5dff9a');
const hot = (hex, k = 1.6) => new THREE.Color(hex).multiplyScalar(k);   // above 1 = blooms

// ---------- shared pieces ----------
function runeTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.translate(128, 128); g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineCap = 'round';
  const ring = (r, w, a = 1) => { g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); };
  ring(120, 7); ring(104, 3, .8); ring(60, 3, .7);
  // runes between the two outer rings: little bone-like strokes
  g.globalAlpha = .95; g.lineWidth = 4;
  for (let i = 0; i < 14; i++) {
    g.save(); g.rotate(i / 14 * Math.PI * 2); g.translate(0, -112);
    g.beginPath();
    const k = i % 4;
    if (k === 0) { g.moveTo(-5, -5); g.lineTo(0, 5); g.lineTo(5, -5); }
    else if (k === 1) { g.moveTo(0, -6); g.lineTo(0, 6); g.moveTo(-5, 0); g.lineTo(5, -4); }
    else if (k === 2) { g.moveTo(-5, 5); g.lineTo(-5, -5); g.lineTo(5, 0); g.lineTo(-5, 5); }
    else { g.moveTo(-6, -4); g.lineTo(6, -4); g.moveTo(0, -4); g.lineTo(0, 6); }
    g.stroke(); g.restore();
  }
  // a five-point star inside
  g.globalAlpha = .75; g.lineWidth = 3; g.beginPath();
  for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * 4 * Math.PI / 5; const x = Math.cos(a) * 100, y = Math.sin(a) * 100; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let SH = null;
function shared() {
  if (SH) return SH;
  const rune = runeTexture();
  const flat = (geo) => geo.rotateX(-Math.PI / 2);
  SH = {
    ringGeo: flat(new THREE.RingGeometry(.4, .56, 28)),
    discGeo: flat(new THREE.PlaneGeometry(1, 1)),
    beamGeo: new THREE.CylinderGeometry(.5, .5, 1, 14, 1, true).translate(0, .5, 0),
    shardGeo: new THREE.OctahedronGeometry(.14, 0).scale(.75, 2.6, .75),
    thinRingGeo: flat(new THREE.RingGeometry(.93, 1, 64)),
    rune,
    ringMats: new Map(),
    runeMat: new THREE.MeshBasicMaterial({ map: rune, color: hot('#5dff9a', .9), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
    barBg: new THREE.SpriteMaterial({ color: '#0d1a12', transparent: true, opacity: .85, depthTest: false }),
    barFg: new THREE.SpriteMaterial({ color: '#3ee070', depthTest: false }),
    barShield: new THREE.SpriteMaterial({ color: hot('#e8fff0', 1.2), depthTest: false, toneMapped: false }),
    shardMat: new THREE.MeshToonMaterial({ color: '#f4f1e2', emissive: new THREE.Color('#d8f5dc'), emissiveIntensity: .4 }),
    // bone armor shell: a soft green rim (fresnel), clear in the middle so the hero underneath keeps its colors
    shellMat: new THREE.ShaderMaterial({ uniforms: { col: { value: new THREE.Color('#3dff86') }, a: { value: .5 } },
      vertexShader: 'varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform vec3 col;uniform float a;varying vec3 vN,vV;void main(){float f=pow(1.-abs(dot(vN,vV)),2.5);gl_FragColor=vec4(col*f*a,1.);}',
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }),
  };
  return SH;
}
function ringMat(hex) {
  const S = shared(); if (!S.ringMats.has(hex)) { const m = new THREE.MeshBasicMaterial({ color: hot(hex, 1.25), transparent: true, opacity: .7, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }); m.userData.shared = true; S.ringMats.set(hex, m); }
  return S.ringMats.get(hex);
}

export function createMinionView({ scene, spawnModel, MODELS, groundY, sfx, player, enemyPos, draw = null }) {
  const S = shared();
  const SPEAR = NEW.skillEffects && draw ? SKILL_ANIMATIONS.find(a => a.id === 'boneThrow').settings : null, charge = SPEAR && chargeFires(scene, SPEAR), backs = [];   // SKILLS: Bone Rush like its button
  const objs = new Map();     // minion id -> view object
  const fx = [];              // {obj, life, max, upd, own: [materials to dispose]}
  let armor = null;           // bone armor orbit around the hero
  const marks = [];           // command marks following an enemy

  const addFx = (obj, life, upd, own = []) => { obj.traverse(o => { o.userData.ol = true; }); obj.userData.company = true; scene.add(obj); fx.push({ obj, life, max: life, upd, own }); };
  const gy = (x, z) => groundY(x, z);

  // ---------- small effects ----------
  function motes(x, y, z, col, n = 12, up = 3, spread = 1.4, size = .35, life = .9) {
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) { pos.set([x + (Math.random() - .5) * .5, y, z + (Math.random() - .5) * .5], i * 3);
      vel.push([(Math.random() - .5) * spread * 2, up * (.4 + Math.random() * .8), (Math.random() - .5) * spread * 2]); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ map: glowTex, color: col, size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const p = new THREE.Points(geo, mat); p.frustumCulled = false;
    addFx(p, life, (k, dt) => { for (let i = 0; i < n; i++) { const v = vel[i]; v[1] -= 2.5 * dt; pos[i * 3] += v[0] * dt; pos[i * 3 + 1] += v[1] * dt; pos[i * 3 + 2] += v[2] * dt; v[0] *= .96; v[2] *= .96; }
      geo.attributes.position.needsUpdate = true; mat.opacity = 1 - k * k; }, [mat, geo]);
  }
  function smoke(x, z, size = 1, col = '#7dffae') {
    const grp = new THREE.Group(), parts = [], mats = [];
    for (let i = 0; i < 10; i++) {
      const m = new THREE.SpriteMaterial({ map: glowTex, color: i % 3 ? new THREE.Color(col).multiplyScalar(.75) : hot(col, 1.3), transparent: true, depthWrite: false, opacity: .85 });
      const sp = new THREE.Sprite(m), a = i / 10 * Math.PI * 2; sp.position.set(Math.cos(a) * .2 * size, (.3 + Math.random() * .9) * size, Math.sin(a) * .2 * size);
      grp.add(sp); mats.push(m); parts.push({ sp, vx: Math.cos(a) * (.8 + Math.random()) * size, vy: (.5 + Math.random()) * size, vz: Math.sin(a) * (.8 + Math.random()) * size, s: (.8 + Math.random() * .6) * size });
    }
    grp.position.set(x, gy(x, z), z);
    addFx(grp, .8, (k, dt) => { for (const p of parts) { p.sp.position.x += p.vx * dt; p.sp.position.y += p.vy * dt; p.sp.position.z += p.vz * dt; p.vx *= .9; p.vz *= .9;
      const s = p.s * (.6 + k * 1.5); p.sp.scale.set(s, s, 1); p.sp.material.opacity = .85 * (1 - k); } }, mats);
  }
  function runeCircle(x, z, radius, life = 1.3, spin = 1.2, col = '#5dff9a', bright = .95) {
    const mat = S.runeMat.clone(); mat.color = hot(col, bright);
    const m = new THREE.Mesh(S.discGeo, mat); m.position.set(x, gy(x, z) + .05, z); m.renderOrder = 3;
    addFx(m, life, (k, dt) => { const s = radius * 2 * (k < .15 ? .6 + k / .15 * .4 : 1); m.scale.set(s, 1, s); m.rotation.y += spin * dt;
      mat.opacity = (k < .15 ? k / .15 : 1 - Math.max(0, (k - .55) / .45)) * .85; }, [mat]);
  }
  function beam(x, z, radius, height, life, col = '#5dff9a') {
    const mat = new THREE.MeshBasicMaterial({ color: hot(col, .75), transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, side: THREE.DoubleSide });
    const m = new THREE.Mesh(S.beamGeo, mat); m.position.set(x, gy(x, z), z);
    addFx(m, life, k => { m.scale.set(radius * (1 - k * .5), height * (.4 + k), radius * (1 - k * .5)); mat.opacity = .3 * (1 - k); }, [mat]);
  }
  function pulseRing(x, z, from, to, life, col = '#5dff9a') {
    const mat = ringMat(col).clone();
    const thin = to > 1.5, m = new THREE.Mesh(thin ? S.thinRingGeo : S.ringGeo, mat); m.position.set(x, gy(x, z) + .06, z);   // big pulses: thin ring (no fat white band)
    addFx(m, life, k => { const s = (from + (to - from) * (1 - (1 - k) ** 2)) / (thin ? 1 : .5); m.scale.set(s, 1, s); mat.opacity = (thin ? .7 : .9) * (1 - k); }, [mat]);
  }
  // a quick green streak from a to b (command line)
  function streak(a, b, col = '#5dff9a') {
    const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1;
    const mat = new THREE.MeshBasicMaterial({ color: hot(col, 1.8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
    const m = new THREE.Mesh(S.discGeo, mat); m.position.set((a.x + b.x) / 2, gy(a.x, a.z) + .9, (a.z + b.z) / 2);
    m.rotation.y = Math.atan2(dx, dz); m.scale.set(.22, 1, d);
    addFx(m, .4, k => { mat.opacity = 1 - k; m.scale.x = .22 * (1 - k * .7); }, [mat]);
    const n = Math.min(14, Math.ceil(d * 1.2));
    for (let i = 0; i < n; i += 3) { const k = i / n; motes(a.x + dx * k, 1, a.z + dz * k, hot(col, 1.4), 3, 1.2, .5, .3, .5); }
  }

  // ---------- one minion's look ----------
  function make(m) {
    const def = m.def, body = spawnModel(def.model, def.look);
    if (!body) return null;   // model still loading: try again next frame
    const g = new THREE.Group(), h = (MODELS[def.model]?.height || 1.8) * (def.scale || 1);
    body.body.scale.setScalar(def.scale || 1); g.add(body.body);
    const ring = new THREE.Mesh(S.ringGeo, ringMat(def.ring || '#5dff9a')); ring.position.y = .05; ring.renderOrder = 2; ring.userData.ol = true;
    const bg = new THREE.Sprite(S.barBg), fg = new THREE.Sprite(S.barFg), sh = new THREE.Sprite(S.barShield);
    bg.scale.set(.82, .1, 1); fg.scale.set(.78, .065, 1); sh.scale.set(.78, .03, 1);
    fg.center.set(0, .5); sh.center.set(0, .5);
    bg.position.set(0, h + .35, 0); fg.position.set(-.39, h + .35, 0); sh.position.set(-.39, h + .42, 0);
    bg.renderOrder = 10; fg.renderOrder = 11; sh.renderOrder = 11;
    const bar = new THREE.Group(); bar.add(bg, fg, sh); bar.userData.ui = ring.userData.ui = true;   // PHOTO
    const root = new THREE.Group(); root.add(g, ring, bar);
    root.position.set(m.x, gy(m.x, m.z), m.z); g.rotation.y = m.face;
    root.userData.company = true; scene.add(root);
    const { mixer, acts } = body; mixer.stopAllAction();
    return { root, g, body, mixer, acts, ring, bar, fg, sh, h, now: null, atkT: 0, trailT: 0, sink: 0 };
  }
  function play(o, want, { once = false, speed = 1, fade = .15, restart = false } = {}) {
    const next = o.acts[want]; if (!next) return;
    if (o.now === want && !restart) { next.timeScale = speed; return; }
    const prev = o.now && o.acts[o.now]; if (prev && prev !== next) prev.fadeOut(fade);
    next.reset(); next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); next.clampWhenFinished = true;
    next.timeScale = speed; next.fadeIn(fade); next.play(); o.now = want;
  }
  function animate(o, m, dt) {
    const a = o.acts;
    if (m.dead) { play(o, a.dead ? 'dead' : 'idle', { once: true, speed: 1.6, fade: .08 }); }
    else if (m.rise > 0) { play(o, 'idle', { speed: .6 }); }
    else if (m.swing > 0 && o.atkT <= 0 && a.attack) {
      const dur = a.attack.getClip().duration, sp = Math.max(1, dur / (m.def.windSeconds + .45));
      play(o, 'attack', { once: true, speed: sp, fade: .08, restart: true }); o.atkT = dur / sp;
    }
    else if (o.atkT > 0) { /* let the swing finish */ }
    else if (m.mv) { if (m.speed > 4.2 && a.running) play(o, 'running', { speed: m.speed / 3.6 }); else play(o, a.walking ? 'walking' : 'running', { speed: Math.max(.6, m.speed / 2.2) }); }
    else play(o, 'idle');
    o.atkT = Math.max(0, o.atkT - dt);
    o.mixer.update(dt);
  }

  // ---------- events from the rules ----------
  function onEvent(ev) {
    const m = ev.m, o = m && objs.get(m.id);
    switch (ev.type) {
      case 'rise':
        runeCircle(m.x, m.z, m.group === 'army' ? .95 : .85, m.def.riseSeconds + .7, 1.6, m.def.ring);
        beam(m.x, m.z, .55, 2.4, m.def.riseSeconds + .3, m.def.ring);
        motes(m.x, gy(m.x, m.z) + .1, m.z, hot(m.def.ring, 1.4), 10, 3.2, .7, .32, 1);
        sfx('boneRise'); break;
      case 'riseHit':
        pulseRing(m.x, m.z, .3, 1.9, .5, m.def.ring); motes(m.x, gy(m.x, m.z) + .2, m.z, new THREE.Color(.8, .75, .6), 8, 4, 1.6, .28, .7); sfx('boneCrumble'); break;
      case 'hit':
        motes(ev.x, gy(ev.x, ev.z) + 1, ev.z, hot(ev.rush ? '#b8ffcf' : '#5dff9a', 1.5), ev.rush ? 8 : 5, 2, 1.2, .3, .45); break;
      case 'die':
        motes(m.x, gy(m.x, m.z) + 1, m.z, new THREE.Color(.9, .95, .85), 6, 2.5, 1.6, .25, .6); sfx('boneCrumble'); break;
      case 'expire': case 'replaced':
        if (o) o.sink = .001; sfx('boneCrumble'); break;
      case 'blinkOut': smoke(ev.x, ev.z, .7, m.def.ring); break;
      case 'blinkIn': smoke(m.x, m.z, .7, m.def.ring); if (o) { o.root.position.set(m.x, gy(m.x, m.z), m.z); } break;
      case 'gone': if (o) { scene.remove(o.root); objs.delete(m.id); } break;
      case 'mend': motes(m.x, gy(m.x, m.z) + 1, m.z, hot('#9dffb8', 1.3), 6, 1.5, .5, .3, .7); break;
    }
  }
  // ability looks the kit asks for directly (game.look in js/minions/necroKit.js)
  function look(type, d) {
    if (type === 'raiseCircle') { runeCircle(d.x, d.z, 1.4 + d.n * .2, 1.6, .9, '#3dff86', .7); pulseRing(d.x, d.z, .3, 1.8, .5); }
    else if (type === 'command') {
      let wait = 0;
      if (SPEAR) {   // SKILLS: a bone spear flies ahead, the mark appears where it lands
        const from = { x: player.position.x, z: player.position.z }; wait = spearSeconds(SPEAR, Math.hypot(d.x - from.x, d.z - from.z));
        draw('boneThrow', from, { aim: () => enemyPos(d.ref) }, { to: [+d.x.toFixed(2), +d.z.toFixed(2)] });
      } else {
        streak({ x: player.position.x, z: player.position.z }, d, '#8dffb0');
        for (const m of d.minions) { const o = objs.get(m.id); if (o) streak({ x: m.x, z: m.z }, d, '#5dff9a'); }
      }
      const mat = S.runeMat.clone(); mat.color = hot('#8dffb0', 1.7);
      const mk = new THREE.Mesh(S.discGeo, mat); mk.userData.ol = true; mk.renderOrder = 3; mk.userData.company = true; scene.add(mk);
      mat.opacity = 0; marks.push({ mk, mat, ref: d.ref, t: 0, life: d.seconds, wait });
      sfx('boneCommand');
    }
    else if (type === 'boneArmor') { if (!NEW.skillEffects || !NEW.statusLooks) startArmor(d.seconds); /* SKILLS: else the cage and the outline come with the shield itself (js/game/statusLooks.js) */ for (const m of d.minions) motes(m.x, gy(m.x, m.z) + 1, m.z, new THREE.Color(1, 1, .92), 5, 1.5, .6, .26, .6); sfx('boneArmor'); }
    else if (type === 'armyCircle') {
      if (NEW.bigUltimates) return;   // ULTIMATES: js/fx/ultimates.js draws it, with its own sound
      runeCircle(d.x, d.z, d.radius + .6, 2.4, .5, '#3dff86', .38); pulseRing(d.x, d.z, .5, d.radius + 1.5, .9); pulseRing(d.x, d.z, .2, d.radius * .6, .7, '#b8ffcf');
      sfx('armyRise');
    }
    else if (type === 'mend') onEvent({ type: 'mend', m: d.m });
  }

  // ---------- bone armor: shards circling the hero while the shield holds ----------
  function startArmor(seconds) {
    if (!armor) {
      const grp = new THREE.Group(), shards = [];
      for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(S.shardGeo, S.shardMat); s.userData.ol = true; grp.add(s); shards.push(s); }
      const shell = new THREE.Mesh(new THREE.SphereGeometry(.95, 20, 14), S.shellMat);
      shell.scale.y = 1.25; shell.position.y = 1; shell.userData.ol = true; grp.add(shell);
      grp.userData.company = true; scene.add(grp); armor = { grp, shards, shell, t: 0, on: 0, wasUp: false };
    }
    armor.on = seconds; armor.t = 0; armor.grp.visible = true;
    motes(player.position.x, player.position.y + 1, player.position.z, new THREE.Color(1, 1, .9), 14, 2, 1.4, .3, .7);
  }
  function updArmor(dt, shieldUp) {
    if (!armor || !armor.grp.visible) return;
    armor.t += dt;
    const p = player.position; armor.grp.position.set(p.x, p.y, p.z);
    const grow = Math.min(1, armor.t / .3);
    armor.shards.forEach((s, i) => {
      const lvl = i % 3, a = armor.t * (2.2 - lvl * .4) * (lvl === 1 ? -1 : 1) + i * 2.09;
      const r = (.85 + lvl * .12) * grow;
      s.position.set(Math.sin(a) * r, .55 + lvl * .5 + Math.sin(armor.t * 3 + i) * .06, Math.cos(a) * r);
      s.rotation.set(.3, -a, Math.PI / 2 + .35);
    });
    S.shellMat.uniforms.a.value = (.45 + .15 * Math.sin(armor.t * 4)) * grow;
    if (shieldUp) armor.wasUp = true;
    if (armor.t > .4 && !shieldUp) {   // shield broken or run out: shards burst off
      armor.grp.visible = false;
      motes(p.x, p.y + 1, p.z, new THREE.Color(1, 1, .9), 16, 2.5, 3, .3, .6); sfx('boneCrumble');
    }
  }

  // ---------- every frame ----------
  function update(rules, dt, { shieldUp = false } = {}) {
    for (const ev of rules.events) onEvent(ev);
    rules.events.length = 0;
    const seen = new Set();
    for (const m of rules.list) {
      let o = objs.get(m.id);
      if (!o) { o = make(m); if (!o) continue; objs.set(m.id, o); }
      seen.add(m.id);
      const y = gy(m.x, m.z);
      o.root.position.x += (m.x - o.root.position.x) * Math.min(1, dt * 20);
      o.root.position.z += (m.z - o.root.position.z) * Math.min(1, dt * 20);
      let da = m.face - o.g.rotation.y; da = Math.atan2(Math.sin(da), Math.cos(da)); o.g.rotation.y += da * Math.min(1, dt * 12);
      // rising: the body climbs out of the ground (the floor hides the part still under it)
      const riseK = m.rise > 0 ? 1 - m.rise / m.def.riseSeconds : 1;
      let lift = -((1 - Math.max(0, riseK)) ** 1.6) * o.h * 1.05;
      if (o.sink > 0) { o.sink += dt; lift = -(Math.min(1, o.sink / .8) ** 1.5) * o.h; if (Math.random() < dt * 14) motes(m.x, y + .1, m.z, hot(m.def.ring, 1.2), 2, 1.5, .4, .3, .6); }
      o.root.position.y = y; o.g.position.y = lift;
      o.g.rotation.x = m.rise > 0 ? .35 * (1 - riseK) : 0;
      o.bar.visible = !m.dead && m.rise <= 0;
      o.fg.scale.x = .78 * Math.max(0, m.hp / m.max);
      o.sh.visible = m.shield > 0; o.sh.scale.x = .78 * Math.min(1, m.shield / m.max);
      // ring: brighter while rushing or shielded, fades out on death
      const rm = o.ring.material, want = m.dead ? 0 : (m.rush > 0 ? 1 : m.shield > 0 ? .9 : .6);
      if (m.rush > 0 || m.shield > 0 || m.dead) { if (rm.userData.shared) { o.ring.material = rm.clone(); o.ring.material.userData = {}; } o.ring.material.opacity += (want - o.ring.material.opacity) * Math.min(1, dt * 8); }
      else if (o.ring.material !== ringMat(m.def.ring)) { o.ring.material.dispose(); o.ring.material = ringMat(m.def.ring); }
      o.ring.scale.setScalar(m.rush > 0 ? 1.15 + .1 * Math.sin(performance.now() / 90) : 1);
      if (charge) { o.fire = Math.min(1, Math.max(0, (o.fire || 0) + (m.rush > 0 && m.mv && !m.dead && m.rise <= 0 ? dt * 7 : -dt * 5))); if (o.fire > .02) backs.push({ x: o.root.position.x, y, z: o.root.position.z, yaw: o.g.rotation.y, k: o.fire }); }   // SKILLS
      else if (m.rush > 0 && m.mv && (o.trailT -= dt) <= 0) { o.trailT = .07; motes(o.root.position.x, y + .5, o.root.position.z, hot('#5dff9a', 1.3), 2, .8, .3, .3, .45); }
      if (m.hurtT > .2) o.g.position.y += .04;
      animate(o, m, dt);
    }
    for (const [id, o] of objs) if (!seen.has(id)) {   // corpse time over: green smoke and gone
      scene.remove(o.root);
      if (!o.ring.material.userData.shared) o.ring.material.dispose();   // a per-minion clone (rush/shield/death fade)
      if (!o.sink) smoke(o.root.position.x, o.root.position.z, 1);
      objs.delete(id);
    }
    if (charge) { charge.show(backs, dt); backs.length = 0; }
    // command marks over the rushed enemy
    for (let i = marks.length - 1; i >= 0; i--) {
      const k = marks[i]; k.t += dt; const p = enemyPos(k.ref), on = k.t - k.wait;
      if (!p || k.t > k.life) { scene.remove(k.mk); k.mat.dispose(); marks.splice(i, 1); continue; }
      k.mk.position.set(p.x, gy(p.x, p.z) + .07, p.z); k.mk.rotation.y -= dt * 2.5;
      const s = 2.1 + .15 * Math.sin(k.t * 8); k.mk.scale.set(s, 1, s); k.mat.opacity = Math.max(0, Math.min(1, on * 5, (k.life - k.t) * 2)); if (on >= 0 && k.wait) { k.wait = 0; sfx('boneCrumble'); }
    }
    updArmor(dt, shieldUp);
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.life -= dt; const k = Math.min(1, 1 - f.life / f.max); f.upd(k, dt);
      if (f.life <= 0) { scene.remove(f.obj); for (const r of f.own) r.dispose(); fx.splice(i, 1); }
    }
  }
  function clear() {
    for (const o of objs.values()) scene.remove(o.root); objs.clear();
    for (const k of marks) { scene.remove(k.mk); k.mat.dispose(); } marks.length = 0;
    if (armor) armor.grp.visible = false; charge?.show([], 0);
  }
  // SPEED: one of everything a necromancer draws, for the loading screen
  function warm(defs) {
    if (!defs.length) return []; const out = [];
    for (const def of defs) { const b = spawnModel(def.model, def.look); if (b) out.push(b.body); out.push(new THREE.Mesh(S.ringGeo, ringMat(def.ring || '#5dff9a'))); }
    for (const m of [S.runeMat, S.shardMat, S.shellMat]) out.push(new THREE.Mesh(m === S.shellMat ? new THREE.SphereGeometry(.95, 20, 14) : S.discGeo, m));
    return [...out, ...[S.barBg, S.barFg, S.barShield].map(m => new THREE.Sprite(m))];
  }
  return { update, look, clear, objs, warm };
}
