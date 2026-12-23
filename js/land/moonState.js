// THE MOON AFTERWARD: puts the sky, the bay, the light and the rope of js/data/land/*After.js over the land, by what the hero answered.
//   const moon = createMoonState({ land, renderer, scene, root, clock, hero, get, set })      moon.update(dt, camera)      moon.state 'red' | 'free' | 'hold'
// A new sky takes a moment to paint, so it's swapped behind the dark of a door, a talk or the first minute of the sunrise.
import * as THREE from 'three';
import { createSky, moonRope } from './sky.js';
import { sun, hemi } from '../core.js';
import { REDMOON_AFTER, SUNRISE } from '../data/land/redmoonAfter.js';
import { night } from './dressPaint.js';

const mix = (a, b) => { const o = { ...a }; for (const k in b || {}) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? mix(a?.[k] || {}, b[k]) : b[k]; return o; }, screen = h => new THREE.Color(h).convertLinearToSRGB();
export function createMoonState({ land, renderer, scene, root, hero, get, set, extras, dress }) {
  let state = 'red', dawn = null, clock = 0, early = null, wink = null, sails = 0, whose = null; const base = { sun: sun.color.clone(), strength: sun.intensity, sky: hemi.color.clone(), ground: hemi.groundColor.clone(), fill: hemi.intensity, stone: night.moon.value.clone() };
  const glow = new THREE.Mesh(new THREE.SphereGeometry(700, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, defines: { TF_TRUE: '' }, uniforms: { at: { value: new THREE.Vector2(...SUNRISE.at).normalize() }, k: { value: 0 }, sun: { value: 1 }, low: { value: screen(SUNRISE.low) }, high: { value: screen(SUNRISE.high) } },
    vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float k,sun;uniform vec2 at;uniform vec3 low,high;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=max(d.y,0.),s=pow(max(dot(normalize(d.xz+1e-4),at),0.),3.);vec3 c=mix(low,high,smoothstep(0.,.5,h)*.6+s*.4);float a=k*(exp(-h*3.2)*.95+s*exp(-h*1.6)*.6+.18);float o=dot(d,normalize(vec3(at.x,.024,at.y)));float disc=sun*smoothstep(.99915,.99945,o);c=mix(mix(c,vec3(1.,.83,.76),sun*.55*pow(max(o,0.),260.)),vec3(1.25,1.08,.98),disc);gl_FragColor=vec4(c,clamp(a+k*disc,0.,.97));}' })); glow.renderOrder = -23; glow.frustumCulled = false; glow.visible = false; glow.userData.painted = true; glow.userData.tfSky = true; scene.add(glow);
  function light(A, k = 1) { const s = A?.sun || {}, f = A?.fill || {}; sun.color.copy(s.color ? new THREE.Color(s.color) : base.sun); sun.intensity = s.strength ?? base.strength; hemi.color.copy(f.sky ? new THREE.Color(f.sky) : base.sky); hemi.groundColor.copy(f.ground ? new THREE.Color(f.ground) : base.ground); hemi.intensity = f.strength ?? base.fill; if (base.stone) night.moon.value.copy(A?.moonOnStone ? new THREE.Color(A.moonOnStone) : base.stone); }
  // when he lets her go, the lamps leave a little later than she does (the step 'boats' of main quest 7)
  const waiting = () => { const q = hero()?.quests?.['redmoon.sayWhen']; return !!q && !q.out && ['free', 'boats'].includes(q.step); };
  function fleet(on) { extras?.show?.('lampBoats', on); dress?.hide('lamp_boat', !on); }
  function apply(next) {
    if (next === state) return; const A = REDMOON_AFTER[next] || null, old = get(), look = A ? mix(land.sky, A.sky) : land.sky; state = next;
    const sky = createSky(renderer, look); sky.root.userData.tfSky = true; sky.root.visible = old.sky.root.visible; scene.add(sky.root); old.sky.root.removeFromParent(); old.sky.root.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); old.sky.texture.dispose();
    old.rope?.root.removeFromParent(); let rope = null; if (land.bellTop && (!A || A.rope)) { rope = moonRope(look, sky, new THREE.Vector3(...land.bellTop), A?.rope || {}); root.add(rope.root); }
    const u = old.bay?.uniforms, B = mix(land.bay, A?.bay); if (u) { u.dome.value = sky.texture; for (const k of ['deep', 'mid', 'shallow', 'glow', 'foam', 'moonlit', 'path']) u['c_' + k].value.copy(screen(B[k])); }
    fleet(!A || A.lamps || waiting()); extras?.show?.('redRope', A ? A.redRope : true); light(A); set({ sky, rope });
  }
  // the answer is given a while before it happens: she stays as she was until the story has told it (turn), or that part is over
  const told = () => { const q = hero()?.quests?.['redmoon.sayWhen']; if (q && !q.out && !early && ['ask', 'free', 'hold'].includes(q.step)) return 'red'; const p = hero()?.story?.picks?.['redmoon.moon']; return p === 'free' || p === 'hold' ? p : 'red'; };
  return {
    get state() { return state; }, apply, sunrise() { dawn = { t: 0, turned: false }; },
    turn(to) { if (state !== to) { early = to; wink = { t: 0, to }; } }, sail() { sails = 1e-6; early = 'free'; extras?.sail(0); fleet(true); dress?.hide('lamp_boat', true); },
    update(dt, camera, inside) {
      clock += dt; if (hero() !== whose) { whose = hero(); early = wink = null; sails = 0; extras?.sail(0); }
      if (!dawn && !wink && !inside && hero() && told() !== state) apply(told());
      // the lamps wait for their own moment: they are still there while she turns around
      if (sails) { sails = Math.min(1, sails + dt / 34); extras?.sail(sails); if (sails >= 1) { sails = 0; fleet(false); extras?.sail(0); } }
      // she turns around: a breath of white, and in it the new sky
      if (wink) { const o = wink, before = o.t; o.t += dt; const e = o.t < .7 ? o.t / .7 : Math.max(0, 1 - (o.t - .7) / 1.6); if (before < .7 && o.t >= .7) { apply(o.to); o.t = .7; } glow.material.uniforms.low.value.copy(screen('#ffe9d8')); glow.material.uniforms.high.value.copy(screen('#fffaf0')); glow.visible = !inside && e > 0; glow.position.copy(camera.position); glow.material.uniforms.k.value = e * 1.4; glow.material.uniforms.sun.value = o.t > 2.3 ? 1 : 0; if (o.t > 2.3) { wink = null; glow.visible = false; glow.material.uniforms.low.value.copy(screen(SUNRISE.low)); glow.material.uniforms.high.value.copy(screen(SUNRISE.high)); } }
      if (dawn) { dawn.t += dt; const S = SUNRISE, t = dawn.t, k = Math.min(1, t / S.rise) * (1 - Math.max(0, Math.min(1, (t - S.rise - S.stay) / S.fade))), e = k * k * (3 - 2 * k); glow.visible = !inside && e > 0; glow.position.copy(camera.position); glow.material.uniforms.k.value = e;
        if (!dawn.turned && t > S.rise * .9) { dawn.turned = true; apply('free'); } if (!inside) { const A = REDMOON_AFTER[state === 'free' ? 'free' : 'none']; light(A); sun.color.lerp(new THREE.Color(S.sun), e); sun.intensity += (S.strength - sun.intensity) * e; } if (t > S.rise + S.stay + S.fade) { dawn = null; glow.visible = false; light(REDMOON_AFTER[state]); } }
      // the water comes back now: ankle deep on the lowest row, twice an hour
      const T = REDMOON_AFTER[state]?.tide, bay = get().bay; if (bay) bay.root.position.y = T ? T.high * Math.max(0, Math.sin(clock / (T.minutes * 60) * 6.283)) ** 2 : 0;
    },
    // rooms put their own light on: they come back to this one
    light: () => light(REDMOON_AFTER[state]), rope: () => REDMOON_AFTER[state]?.rope || null,
  };
}
