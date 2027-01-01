import { actorMaterial } from './graphics/actors.js';  // GRAPHICS
// THE HERO'S 3D MODEL: shows the model of the hero's current class form (js/data/classLines.js: your class is your
// look; gear never changes the body), plays run / idle / sword slash, puts the weapon in the right hand
// (js/weapons.js), and paints the hair color and the dye (js/looks/dye.js). The old code-built hero is hidden from
// the start and only comes back if the model file fails to load.
// The old outfit-armor graft (js/outfitGraft.js, js/armorDye.js, js/data/armor.js) is retired: armor no longer
// shows on the hero. Those files stay for reference only.
import * as THREE from 'three';
import { idleArms } from './looks/idleArms.js';
import { stand, bigOne, START } from './looks/stand.js';
import { whirl, fit } from './looks/whirl.js';   // NEAR: his spin winds up and settles
import { NEW } from './data/newLooks.js';
import { MODELS, needModel, spawnModel } from './models.js';
import { WEAPONS, equipWeapon, equipOffhand, clearHands, fistOf } from './weapons.js';
import { GRIPS, rad, fistFor, offFistFor, typeOf } from './data/grips.js';
import { POSES } from './data/poses.js';
import { createPoser } from './poser.js';
import { createTwoHands, twoGrip } from './looks/twoHands.js';
import { RAR } from './data/items.js';
import { TWO, twoFist, twoHold } from './data/twoHands.js';
import { DUAL } from './data/dualWield.js';   // DUAL
import { createDual } from './looks/dualWield.js';
import { bowString } from './looks/bowString.js';
import { twoHanded } from './equip.js'; import { ONE } from './data/oneHand.js';   // ONEHAND
import { createBothHands } from './looks/bothHands.js';   // NEAR: every weapon is swung with both hands
import { bareRun, createBare } from './looks/bareHands.js';   // TOWNCALM: nothing in his hands
import { CALM } from './data/calm.js';
import { createDrag } from './looks/drag.js';   // NEAR: a giant sword drags behind the new Warrior
import { dyeMap, dyeReady, markHead, lookMaterial, tickDyes } from './looks/dye.js';

const NO_POSE = {};
export const HAIR_COLORS = [null, '#2b1d16', '#5a3418', '#c2552a', '#e8c06a', '#f2efe6', '#3a6fd8', '#c04fd0'];

export function createHero(player) {
  const bare = createBare(); const hero = { mdl: null, key: null, look: null, swingPrev: 0, weights: { run: 0, idle: 1, slash: 0 } };
  const keep = o => o.userData.keep;
  const oldHero = show => { for (const c of player.children) if (c !== hero.mdl?.body && !keep(c)) c.visible = show; };

  // CASTER POSE (Mage, Summoner): the staff is held upright at the side, and each cast thrusts it forward and up.
  // Applied on top of the animation, after the mixer, as extra bone turns (radians, bone's own axes).
  function pose(body, dt) {
    const arm = body.getObjectByName('mixamorigRightArm'), fore = body.getObjectByName('mixamorigRightForeArm');
    if (!arm || !fore) return;
    const C = GRIPS.cast, R = rad;
    hero.castT = Math.max(0, (hero.castT || 0) - dt);
    const k = hero.castT > 0 ? Math.sin(Math.PI * (1 - hero.castT / C.seconds)) : 0;
    for (let i = 0; i < 3; i++) {
      const a = R(C.holdArm[i] + k * C.castArm[i]), f = R(C.holdFore[i] + k * C.castFore[i]);
      if (i === 0) { arm.rotateX(a); fore.rotateX(f); } else if (i === 1) { arm.rotateY(a); fore.rotateY(f); } else { arm.rotateZ(a); fore.rotateZ(f); }
    }
  }
  // SHIELD GUARD: with a shield equipped, the left arm holds it out in front (bone turns after the animation, so
  // running and swinging barely move it). Numbers in GRIPS.guard (js/data/grips.js).
  function guard(body) {
    const arm = body.getObjectByName('mixamorigLeftArm'), fore = body.getObjectByName('mixamorigLeftForeArm');
    if (!arm || !fore) return;
    const G = GRIPS.guard, a = rad(G.arm), f = rad(G.fore);
    arm.rotateX(a[0]); arm.rotateY(a[1]); arm.rotateZ(a[2]);
    fore.rotateX(f[0]); fore.rotateY(f[1]); fore.rotateZ(f[2]);
  }
  // HELD GEAR: the equipped weapon's model (falls back to the class weapon, then the Oathblade) and the off-hand.
  function holdGear() {
    const body = hero.mdl?.body; if (!body) return;
    clearHands(body);
    const w = WEAPONS[hero.gear?.weapon] ? hero.gear.weapon : WEAPONS[hero.look.weapon] ? hero.look.weapon : 'oathblade';
    // TWO HANDS: the weapon decides, not the class. Until the moves are loaded the old ones play.
    const hold = WEAPONS[hero.gear?.off] ? null : twoHold(w, WEAPONS[w].name, hero.key), was = hero.two;
    // DUAL: a weapon in each hand has moves of its own
    const pair = hero.gear?.dual && WEAPONS[hero.gear.off] && WEAPONS[hero.gear.off].hold !== 'off' && DUAL.bodies[hero.key] ? { right: w, left: hero.gear.off } : null;
    hero.drag?.gone(); hero.drag = null;
    hero.two = hold ? createTwoHands(body, hero.mdl.mixer, hero.key, hold) : pair ? createDual(body, hero.mdl.mixer, hero.key, pair) : null; was?.stop();
    const both = MODELS[hero.key].both && !hero.gear?.dual && !WEAPONS[hero.gear?.off]; hero.one = !!both && NEW.oneHand && NEW.openCamera && !hold && WEAPONS[w].length <= ONE.most && !twoHanded({ slot: 'weapon', name: WEAPONS[w].name });          // ONEHAND: a small weapon, the other arm keeps its place (js/looks/freeArm.js)
    hero.both = both && !hero.one ? createBothHands(body) : null;
    if (hero.two) hero.two.onLand = (at, color) => hero.onLand?.(at, color);
    equipWeapon(body, w, 'Right', hold ? { hold, grip: twoGrip(hero.key, 'Right') } : {});
    if (WEAPONS[hero.gear?.off]) equipOffhand(body, hero.gear.off);
    hero.pair = !WEAPONS[hero.gear?.off] && !hero.gear?.dual/* DUAL: her left hand is really empty */ && MODELS[hero.key].pair === typeOf(w) ? w : null;   // the Rogue holds her dagger in both hands
    if (hero.pair) equipWeapon(body, w, 'Left');
  }
  // Hair color and dye: every skinned mesh gets its own material patched for this look (cached, js/looks/dye.js).
  function paint() {
    const look = hero.look, map = dyeMap(hero.key);
    hero.mdl.body.traverse(o => {
      if (!o.isSkinnedMesh || o.userData.ol) return;
      o.userData.baseMat ??= o.material;
      o.material = lookMaterial(o.userData.baseMat, look, map);
      actorMaterial(o.material, 'hero');   // GRAPHICS
    });
  }
  function build() {
    const look = hero.look;
    const key = MODELS[look.model] ? look.model : 'heroM';
    const def = MODELS[key];
    needModel(key);
    if (!def || def.failed) { oldHero(true); hero.fallback = true; return true; }   // no model file: fall back to the code-built hero
    if (!def.ready || !dyeReady(key)) return false;   // wait for the model and its dye map (if it has one)
    if (hero.mdl && hero.key === key) { paint(); return true; }   // same body: only the hair or dye changed
    if (hero.mdl) player.remove(hero.mdl.body);
    markHead(def);
    const mdl = spawnModel(key); if (!mdl) return false;
    mdl.body.traverse(o => { if (o.isMesh) o.castShadow = true; });
    player.add(mdl.body); hero.mdl = mdl; hero.key = key; hero.poser = null; hero.string = null;
    paint();
    oldHero(false);   // hide the old code-built hero (keeps the ground ring)
    holdGear();   // weapon glued into the fist by the grip rule, off-hand on the left hand (js/weapons.js)
    hero.fist = fistOf(mdl.body, 'Right'); hero.fistL = fistOf(mdl.body, 'Left');
    for (const k in mdl.acts) { const a = mdl.acts[k]; a.enabled = true; a.setEffectiveWeight(k === 'idle' || (!mdl.acts.idle && k === 'run') ? 1 : 0); a.play(); }
    if (mdl.acts.slash) { const s = mdl.acts.slash; s.setLoop(THREE.LoopOnce, 1); s.clampWhenFinished = true; s.stop(); }
    // HEROCLIPS: ability moves (ab_*) play once on demand; walking and other extra clips stay off
    // a clip can sit under two names ("running" and "run" are ONE action): never stop the idle, run or slash that way, or the hero glides
    if (NEW[CALM.need] && mdl.acts.runown && !mdl.acts.runbare) mdl.acts.runbare = mdl.mixer.clipAction(bareRun(mdl.acts.runown.getClip()));   // TOWNCALM
    const core = new Set([mdl.acts.idle, mdl.acts.run, mdl.acts.slash]);
    for (const k in mdl.acts) if ((k.startsWith('ab_') || !['idle', 'run', 'slash'].includes(k)) && !core.has(mdl.acts[k])) { const a = mdl.acts[k]; a.setLoop(k === 'ab_spin' ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = true; a.stop(); }
    hero.oneShot = null;
    hero.freeze = !mdl.acts.idle && !!mdl.acts.run;
    return true;
  }

  return {
    // look = { model: MODELS key of the class form (js/data/classLines.js), hair: '#hex' | null, hair2: second hair color,
    //          dye: { main, trim, metal } dye ids (js/data/dyes.js) or null, weapon: class weapon id, caster: bool }
    setLook(look) {
      hero.look = { model: 'heroM', hair: null, dye: null, ...look };
      if (!hero.mdl) oldHero(false);
      hero.pending = !build();
    },
    // which model the hero shows right now (MODELS key), and the root of the hero's model (null until loaded)
    get modelKey() { return hero.key; },
    // Grip Editor helpers: pause the animation on its current frame, rebuild the held gear, reach the model.
    set paused(v) { hero.paused = !!v; },
    get paused() { return !!hero.paused; },
    regear() { holdGear(); },
    // TOWNCALM: he stands and walks as if his hands were empty (js/looks/bareHands.js, rule js/places/calm.js)
    empty() { bare.empty(); }, get bare() { return bare.on; }, set bare(v) { bare.turn(!!v); },
    // the model that plays the animations and holds the gear
    get body() { return hero.mdl?.body || null; },
    get over() { return hero.over || null; }, set over(o) { hero.over = o; },          // BENCHES: a motion laid over everything he does: { before() when his bones are to be as his clips left them, after(body, dt) } (js/town/benches.js)
    runClip() { return hero.mdl?.acts.run?.getClip() || null; },   // DODGE: the lunge is a stride of his own run
    get mixer() { return hero.mdl?.mixer || null; },   // SCENE VIEWER
    // the weapon model in the hero's hand right now (WEAPONS id), for look-alike previews (js/looks/puppet.js)
    get weaponId() { return WEAPONS[hero.gear?.weapon] ? hero.gear.weapon : WEAPONS[hero.look?.weapon] ? hero.look.weapon : 'oathblade'; },
    // NEAR: this body's hit of an ability waits until the blade is there (seconds, 0 = at once). striking = he is in the middle of such a blow
    blowIn(id) { return MODELS[hero.key]?.blow?.[id] || 0; },
    get striking() { const o = hero.oneShot; return !!(o?.blow && o.t > 0 && o.long - o.t < o.blow + .16); },
    get cutting() { const o = hero.oneShot, t = o ? o.long - o.t : 0; return !!(o?.blow && o.t > 0 && t > o.blow - .05 && t < o.blow + .14); },          // the blade is on its way up (its ribbon: js/openCamera/body.js)
    cast() { hero.castT = GRIPS.cast.seconds; },
    // HEROCLIPS: play this model's move for an ability (MODELS[key].abilities, e.g. the Warrior's Sword Shout on War
    // Cry). seconds = the ability's own duration, used when the model doesn't set one. Spin loops while spinning.
    ability(id, seconds) {
      const mdl = hero.mdl, spec = MODELS[hero.key]?.abilities?.[id]; if (!mdl || !spec) return;
      const own2 = hero.both && mdl.acts[spec[0] + '2'], A = own2 || mdl.acts[spec[0]]; if (!A || spec[0] === 'ab_spin') return;
      const dur = spec[1] || seconds || A.getClip().duration;
      if (hero.oneShot && hero.oneShot.A !== A) hero.oneShot.A.stop();
      A.reset(); A.setEffectiveTimeScale(A.getClip().duration / dur); A.setEffectiveWeight(1); A.play();
      hero.oneShot = { A, t: dur, long: dur, blow: this.blowIn(id), both: !!own2, fresh: true };
    },
    // gear = { weapon: WEAPONS id or null, off: WEAPONS id or null } from the equipped items (js/data/gear.js modelFor).
    // gear.armor is ignored: armor never changes the hero's body.
    setGear(gear) {
      const key = (gear.weapon || '') + '|' + (gear.off || '') + (gear.dual ? '|2' : '');
      if (hero.gear && gear.weapon === hero.gear.weapon) { hero.gear.rar = gear.rar; hero.gear.offRar = gear.offRar; }
      if (key === hero.gearKey) return; hero.gearKey = key; hero.gear = gear;
      holdGear();
    },
    // TWO HANDS: the basic attack asks when the blade will land (js/game/heroUpdate.js). beat = seconds until the next strike.
    // null = not a two-handed weapon: the swing and its hit stay as they are.
    // hand (DUAL) = whose turn it is: right, left or both
    heavyHit(beat, big, hand) { hero.beat = beat; hero.big = big; hero.hand = hand; return !hero.two?.ready ? null : hero.two.dual ? hero.two.hitIn(beat) : TWO.hit / Math.min(2.4, Math.max(1, TWO.beat / beat)); },
    // the slash of a two-handed weapon has the color of its rarity; a color set here wins (War Cry). onLand(at, color) = the overhead swing comes down
    set slashColor(c) { hero.slash = c; }, set onLand(f) { hero.onLand = f; },
    get two() { return hero.two || null; },
    // NEAR: puts the left hand on the handle (js/looks/bothHands.js). grip = how much of it he needs right now for what this file plays: an ability, or a weapon he always holds with both
    get one() { return !!hero.one && !bare.on; }, get both() { return bare.on ? null : hero.both || null; }, get grip() { return bare.on ? 0 : hero.grip || 0; },
    // TRUEHOLD: the ability he is showing right now: its clip, how far it is (0 to 1), how much of him it moves
    get showing() { const o = hero.oneShot; return o ? { clip: o.A.getClip().name, at: Math.min(1, (o.long - o.t) / o.long), k: o.A.getEffectiveWeight(), on: o.t > 0 } : null; },
    get ready() { return !!hero.mdl || !!hero.fallback; },
    update(dt, { walking, speed = 1, swing = 0, spin = 0, air = false }) {
      tickDyes(dt);
      if (hero.pending && hero.look) hero.pending = !build();
      if (!hero.mdl) return;
      const mdl = hero.mdl, two = hero.two?.ready && !bare.on ? hero.two : null; hero.over?.before(); bare.before(mdl.body); stand(mdl, bare.on ? null : hero.gear?.weapon || hero.look?.weapon, hero.key, bare.on);
      const A = two ? { ...mdl.acts, idle: null, run: null, slash: null } : mdl.acts;   // TWO HANDS: its own idle, run and swings
      if (two && !hero.wasTwo) for (const k of ['idle', 'run', 'slash']) mdl.acts[k]?.setEffectiveWeight(0);
      if (hero.wasTwo && !two) for (const k of ['idle', 'run']) mdl.acts[k]?.setEffectiveWeight(hero.weights[k]);
      hero.wasTwo = !!two;
      // start a sword slash when the attack timer starts (swing jumps up from zero)
      const caster = !!hero.look?.caster && !MODELS[hero.key]?.spellClips;   // a model with its own spell casts plays them instead of the staff raise
      if (caster && swing > hero.swingPrev + .1) hero.castT = GRIPS.cast.seconds;   // casters raise the staff instead of slashing
      const own = !!MODELS[hero.key]?.ownHold, fresh = own && hero.oneShot?.fresh; if (hero.oneShot) hero.oneShot.fresh = false;   // an ability with its own move doesn't also swing
      if (!caster && swing > hero.swingPrev + .1 && A.slash && !fresh) { if (own) { if (hero.oneShot) hero.oneShot.t = 0; hero.weights.run *= .3; hero.weights.idle *= .3; } A.slash.reset(); A.slash.setEffectiveTimeScale(1.6); A.slash.setEffectiveWeight(1); A.slash.play(); hero.slashT = A.slash.getClip().duration / 1.6; }
      hero.sinceSwing = (hero.sinceSwing ?? 9) + dt;
      if (two && swing > hero.swingPrev + .1 && !hero.oneShot && spin <= 0) { two.swing(hero.beat || (hero.sinceSwing < 1 ? hero.sinceSwing : undefined), two.dual ? hero.hand : hero.big ? 'over' : undefined); hero.hand = null; hero.big = false; hero.beat = 0; hero.sinceSwing = 0; }   // (a friend's hero: the beat is the time since their last swing)
      hero.swingPrev = swing;
      if (hero.slashT > 0) hero.slashT -= dt;
      const slashing = hero.slashT > 0 && A.slash;
      // HEROCLIPS: a playing ability move or the spin loop takes over the body
      if (hero.oneShot) { hero.oneShot.t -= dt; if (hero.oneShot.blow && walking && hero.oneShot.long - hero.oneShot.t > hero.oneShot.blow + .20) hero.oneShot.t = 0;/* he runs on: out of the pose */ if (hero.oneShot.t <= 0) { const o = hero.oneShot.A; o.setEffectiveWeight(Math.max(0, o.getEffectiveWeight() - dt * 8)); if (o.getEffectiveWeight() <= 0) { o.stop(); hero.oneShot = null; } } }
      const spinning = spin > 0 && A.ab_spin; const near = !!MODELS[hero.key]?.near; if (near) whirl(mdl, spin, hero.paused ? 0 : dt, player);
      if (spinning) { if (near) fit(mdl, A.ab_spin); else if (!A.ab_spin.isRunning()) { A.ab_spin.reset(); A.ab_spin.play(); } A.ab_spin.setEffectiveWeight(1); }
      else if (A.ab_spin?.isRunning() || near && A.ab_spin?.getEffectiveWeight() > 0) { const w = A.ab_spin.getEffectiveWeight() - dt * (near ? 5 : 8); if (w <= 0) A.ab_spin.stop(); else A.ab_spin.setEffectiveWeight(w); }
      const busy = spinning || (hero.oneShot && hero.oneShot.t > 0);
      const target = { run: walking ? 1 : 0, idle: walking ? 0 : 1, slash: slashing ? 1 : 0 };
      if (slashing) { target.run *= .25; target.idle *= .25; }
      if (busy) { target.run = 0; target.idle = 0; if (A.slash && !slashing) A.slash.setEffectiveWeight(0); }
      const k = 1 - Math.exp(-dt * 12);
      for (const n of ['run', 'idle']) {
        if (!A[n]) continue; hero.weights[n] += (target[n] - hero.weights[n]) * k; A[n].setEffectiveWeight(hero.weights[n]);
      }
      if (A.slash && !slashing) A.slash.setEffectiveWeight(Math.max(0, A.slash.getEffectiveWeight() - dt * 8));
      if (two) {
        for (const n of ['run', 'idle']) hero.weights[n] += ((n === 'run' ? walking : !walking) - hero.weights[n]) * k;
        const o = hero.oneShot?.A.getEffectiveWeight() || 0, s = A.ab_spin?.isRunning() ? A.ab_spin.getEffectiveWeight() : 0;
        two.update(dt, { run: hero.weights.run, speed: walking ? speed : 1, other: Math.min(1, Math.max(o, s)) });
      }
      if (A.run) {
        if (!A.idle) { A.run.setEffectiveWeight(1); A.run.paused = !walking && !spin; if (!walking) A.run.time = .1; }   // no idle clip yet: stand on a run frame
        if (NEW.heroRuns && mdl.acts.runown && A.idle && hero.weights.run < .02) A.run.time = START * A.run.getClip().duration;   // RUNS: every run starts with the same step
        A.run.setEffectiveTimeScale(walking ? speed : 1);
      }
      if (!hero.poser || hero.poser.root !== mdl.body) { hero.poser = createPoser(mdl.body, () => MODELS[hero.key]?.ownHold || hero.wasTwo ? NO_POSE : POSES.hero); hero.poser.root = mdl.body; }
      hero.poser.before();   // undo last frame's Pose Editor corrections (js/data/poses.js)
      mdl.mixer.update(hero.paused ? 0 : dt);   // paused (Grip Editor): hold the current frame, but keep re-posing it
      if (A.idle) idleArms(mdl.body, hero.weights.idle - (A.slash?.getEffectiveWeight() || 0));   // lower Idle_4's half-raised arms
      // close the hands over the grips (the animations keep them open); each item can have its own finger curl
      const wId = WEAPONS[hero.gear?.weapon] ? hero.gear.weapon : hero.look?.weapon || 'oathblade';
      hero.fist?.apply(two && !two.dual ? twoFist(hero.key) : fistFor(wId, hero.key));
      const offFist = !bare.on && hero.gear?.off && offFistFor(hero.gear.off, hero.key);
      if (offFist) hero.fistL?.apply(offFist); else if (hero.pair && !bare.on) hero.fistL?.apply(fistFor(hero.pair, hero.key, 'Left'));
      if (caster && !two && !bare.on) pose(mdl.body, dt);
      if (two) { const c = r => hero.slash || RAR[r]?.c || '#ffffff'; two.color = two.dual ? [c(hero.gear?.rar), c(hero.gear?.offRar)] : c(hero.gear?.rar); }
      two?.lead(hero.paused ? 0 : dt); two?.grab(hero.paused ? 0 : dt, !busy);
      if (WEAPONS[hero.gear?.off]?.shield && !bare.on && !MODELS[hero.key]?.ownHold) guard(mdl.body);   // the new bodies carry it on the hanging arm
      if (MODELS[hero.key]?.draw && !bare.on) (hero.string ??= bowString(mdl.body, MODELS[hero.key].draw, fistOf(mdl.body, 'Left'))).update(A, dt);
      if (MODELS[hero.key]?.drag && !hero.two && bigOne(wId)) {   // NEAR: only once the sword's model is in his hand
        const at = mdl.body.getObjectByName('mixamorigRightHand')?.children.find(c => c.userData.weapon && c.children.length);
        if (at && !hero.drag) hero.drag = createDrag(mdl.body, at, WEAPONS[wId]);
        hero.dragOn = (hero.dragOn || 0) + ((walking && !bare.on && !air && !busy && !slashing ? hero.weights.run : 0) - (hero.dragOn || 0)) * (1 - Math.exp(-dt * 14)); hero.drag?.update(hero.paused ? 0 : dt, hero.dragOn, player.position.y);
      }
      hero.poser.after();    // Pose Editor corrections on top of everything
      bare.after(mdl.body, hero.fist, hero.fistL, hero.paused ? 0 : dt);   // TOWNCALM
      if (hero.both && !bare.on) { const o = hero.oneShot, want = o?.both ? (o.t > .2 ? 1 : 0) : two && !two.dual && !busy ? 1 : 0; hero.gripT = Math.max(0, Math.min(1, (hero.gripT || 0) + (want ? dt / .08 : -dt / .2))); hero.grip = hero.gripT * hero.gripT * (3 - 2 * hero.gripT); hero.both.take(hero.grip); }
      hero.over?.after(mdl.body, hero.paused ? 0 : dt);   // BENCHES
    },
  };
}
