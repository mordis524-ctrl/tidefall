// THE NEW ORREN (switch `newOrren`). Entrance: he hangs in front of the gate on his two swords, and in his chest it is night, with stars. One bird chirps. He twitches, like birds do. Then the
// sun comes up in there. His head finds you, he lifts off the ground and opens his arms. Death: something in there wants out. The cage bursts, the birds go home, the stolen sun rises out of him and for a
// moment it is day up here. Then nobody is left to hold the armor up. It is quiet. Then, behind the gate, somebody puts out the lights, one by one. The gate does not move.
// Tools: `S` in js/boss/entrance.js. Seconds and meters; the clips are tools/atelier/orren_new/moves.py ('wake', 'roar', 'undone').
import { ACTS, NAME_LOOK } from '../../data/bossEntrances.js';
import { duskPlane, larks, set } from '../../fx/orrenPaint.js';
import { orrenLight as light, birdsGone } from '../../fx/orrenCage.js';
import { NEW_ORREN } from '../../data/orrenNow.js';
import { ORREN_PLACE as AT } from '../../data/duskGuardian.js';

// HOLD = nothing happens at all · DAWN = the sun catches · UP = his arms are open
const HOLD = .9, STIR = HOLD + 1.25, DAWN = HOLD + 1.45, SEES = HOLD + 2.85, UP = HOLD + 4.1, AGAIN = UP - 1.1;
if (NEW_ORREN) { delete ACTS.orren.pace; Object.assign(ACTS.orren, { seconds: 7.6, from: AGAIN, again: 2.7, name: 5.35, die: 11 }); NAME_LOOK.orren.cage = true; /* the O of his name: a birdcage, no dial (js/boss/nameArt.js) */ }
const u = m => m.material.uniforms, one = v => ({ value: v });
const wave = S => { const m = S.add(duskPlane(28, 28, 'float r=length(p)/14., d=abs(r-e); a=(smoothstep(.05,.0,d)+smoothstep(.40,0.,e-r)*step(r,e)*.28)*(1.-e); c=mix(d_gold,d_light,smoothstep(.05,0.,d));', { e: one(0) }, { order: 5, y: .2 })); m.position.set(S.at.x, S.y0 + .2, S.at.z); m.visible = false; return m; };

export function enter(S) {
  const { THREE, smooth, ease, sat, first } = S, h = S.hero, from = [h.x - S.at.x, h.z - S.at.z], to = [-.6, 15.2] /* behind the camera: nobody sees the hero in his scenes */, ring = wave(S), dust = new THREE.Color(.55, .52, .8);
  let woke = false; S.cue(first ? 'asleep' : null, 0); S.put(0, 0, 0, 0); light.pose({ open: 0, bent: 0, panic: 0 }); light.force(first ? .05 : .8);
  return {
    camera: [
      [0, [1.5, 3.5, 6.4], [0, 4.3, .4]], [HOLD, [1.15, 3.8, 4.9], [0, 4.35, .5]], [DAWN, [.65, 4.25, 3.05], [0, 4.55, .5]], [DAWN + 1.0, [.32, 4.35, 2.7], [0, 4.62, .5]],
      [SEES + .1, [.5, 4.3, 4.5], [0, 5.3, .4]], [SEES + .5, [.7, 3.4, 6.2], [0, 5.2, .2]], [UP, [1.5, .8, 9.6], [0, 5.3, 0]], [UP + .7, [1.1, 1.0, 10.6], [0, 4.7, 0]], [UP + 2.4, [.4, 1.7, 11.6], [0, 3.9, 0]],
    ],
    events: [
      [.02, () => { if (first) S.play('arenaTint', 0, 0, { overrides: { color: [.010, .012, .06], strength: .45, fadeIn: .6, hold: SEES - .4, fadeOut: .6 } }); }],
      [HOLD * .6, () => S.sfx('ornCreak')], [HOLD + .55, () => S.sfx('ornStir')], [STIR, () => { S.sfx('ornStir'); S.shake(.04); }], [DAWN, () => S.sfx('orrenKindle')], [HOLD + 2.28, () => S.sfx('ornStir')], [SEES, () => { S.sfx('ornWarn'); S.shake(.05); }],
      [SEES + .45, () => { S.sfx('ornRise'); for (const x of [-1.8, 0, 1.8]) S.burst(S.at.x + x, S.y0 + .2, S.at.z + .5, dust, 9); }],
      [UP, () => { S.sfx('ornFree'); S.shake(.6); light.flash(1); }],
    ],
    update(t) {
      if (!woke && t >= (first ? HOLD : AGAIN)) { woke = true; S.cue(first ? 'wake' : 'roar', first ? 0 : 1.1); }
      const up = smooth((t - UP + .3) / .4) * (1 - smooth((t - UP - .5) / 1.2));
      light.force(first ? t < DAWN ? .05 : t < DAWN + .25 ? .05 + .30 * smooth((t - DAWN) / .25) : t < UP - .3 ? .35 + .70 * smooth((t - DAWN - .25) / 1.0) : 1.05 + .45 * up : .8 + .3 * smooth((t - AGAIN) / .6) + .4 * up); light.pose({ open: up, bent: 0, panic: .15 + .5 * up });
      const e = sat((t - UP) / 1.1); ring.visible = e > 0 && e < 1; u(ring).e.value = ease(e); u(ring).t.value = t;
      S.light(first ? 1 - .62 * smooth(t / .5) * (1 - smooth((t - UP + .3) / .5)) : 1);
      const g = ease(t / .8); h.x = S.at.x + from[0] + (to[0] - from[0]) * g; h.z = S.at.z + from[1] + (to[1] - from[1]) * g;
    },
    end() { S.put(0, 0, 0, 0); S.cue(null); light.force(null); light.pose(null); h.x = S.at.x + to[0]; h.z = S.at.z + to[1]; },
  };
}

export function die(S) {
  const { THREE, smooth, ease, sat, e } = S, yaw0 = Math.atan2(Math.sin(e.g.rotation.y), Math.cos(e.g.rotation.y)), POP = 1.75, DOWN = 5.0, OUT = 7.0, QUIET = 7.5;   // POP = the cage bursts, DOWN = the armor lies there, OUT = he is gone, QUIET = the camera is at the gate
  const gate = AT.open ? [AT.gate[0] - S.at.x, -143.7 - S.at.z] /* Halfstorm's own gate, measured */ : [AT.gate[0] - S.at.x, AT.gate[1] - S.at.z], G = (x, y, z) => [gate[0] + x, y, gate[1] + z], ring = wave(S), dust = new THREE.Color(.55, .52, .8), body = e.mdl?.body, was = light.bentNow || 0, chest = new THREE.Vector3(0, 5.4, .4);
  // forty birds out of the cage, once around the court and up over the towers
  const flock = S.add(larks(40, 'float q=clamp(go*1.35-seat.x*.35,0.,1.), w=seat.y*6.2832+q*(5.+2.*seat.z); float r=.3+q*(4.5+4.*seat.z); at=vec3(sin(w)*r,5.2+q*q*(11.+5.*seat.w)+.3*sin(t*4.+seat.z*6.),cos(w)*r); dir=vec3(cos(w),.35+q*.5,-sin(w)); size=(.42+.34*seat.w)*smoothstep(0.,.04,q)*smoothstep(1.,.9,q);', { go: one(0) })); flock.position.set(S.at.x, S.y0, S.at.z);
  // the stolen sun goes back up
  const sun = S.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, uniforms: { k: one(0), t: one(0) },
    vertexShader: 'varying vec2 v; uniform float k; void main(){ v=position.xy; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); c.xy+=position.xy*(3.2+4.*k); gl_Position=projectionMatrix*c; }',
    fragmentShader: 'varying vec2 v; uniform float k,t; void main(){ float r=length(v), a=atan(v.y,v.x), ray=.5+.5*sin(a*9.+t*.4+1.4*sin(a*4.-t*.3)); float R=.085; float d=smoothstep(R,R*.85,r), g=pow(max(0.,1.-r),3.)*.55+smoothstep(.62,.06,r)*ray*.22; vec3 c=vec3(1.,.55,.18)*g+vec3(1.3,1.05,.6)*d; gl_FragColor=vec4(c*k,1.);\n#include <colorspace_fragment>\n}' }))); sun.frustumCulled = false; sun.renderOrder = 8; sun.visible = false;
  // a light behind the gate: it shines under it and through the crack between its two halves. Somebody walks past, and then it goes out, a bit at a time
  const crack = AT.open ? S.add(duskPlane(7, 7.4, 'float x=abs(p.x), y=p.y; float who=smoothstep(.28,.0,abs(p.x-(1.9-3.6*fract(go*.62)))); float seam=exp(-x*26.)*1.2+exp(-x*3.4)*.20; seam*=smoothstep(6.3,5.2,y)*smoothstep(0.,.3,y); float low=(exp(-y*15.)*1.1+exp(-y*2.6)*.26)*smoothstep(2.75,2.2,x)*(1.-.85*who); c=mix(d_gold,d_light,clamp(seam+low-.5,0.,1.)); a=clamp(seam+low,0.,1.)*k*(.94+.06*sin(t*11.));', { k: one(0), go: one(0) }, { flat: false, order: 7 })) : null; let glow = 1; if (crack) { crack.position.set(S.at.x + gate[0], S.y0 + .05, S.at.z + gate[1] + .32); crack.visible = false; }
  S.cue('undone'); e.stun = 0; { const h = S.hero, hx = h.x - S.at.x, hz = h.z - S.at.z; if (Math.hypot(hx, hz) < 5) { const k = Math.atan2(hx || 1, Math.max(.4, hz)); h.x = S.at.x + Math.sin(k) * 5.2; h.z = S.at.z + Math.cos(k) * 5.2; } }
  return {
    camera: [
      [0, [2.4, 2.4, 9.4], [0, 4.3, 0]], [.5, [1.8, 3.2, 7.6], [0, 4.5, .3]], [POP - .06, [1.2, 3.6, 6.4], [0, 4.7, .4]], [POP + .35, [1.6, 1.6, 11], [0, 5.8, 0]], [3.3, [1.0, 1.1, 12.4], [0, 7.6, -.5]], [4.3, [.8, 1.6, 11.2], [0, 4.2, 0]], [DOWN + .3, [.6, 1.7, 9.6], [0, 2.0, .3]],
      [OUT + .3, [.4, 1.9, 8.6], [0, 1.7, .3]], [OUT + .31, G(1.8, 1.7, 10.2), G(0, 3.0, 0), 'cut'], [QUIET, G(1.4, 1.6, 9.4), G(0, 2.9, 0)], [QUIET + 2.4, G(.5, 1.4, 7.8), G(0, 2.6, 0)], [QUIET + 3.5, G(.3, 1.3, 7.2), G(0, 2.4, 0)],
    ],
    events: [
      [.02, () => { S.sfx('bossFall'); S.shake(.5); }], [.25, () => S.sfx('ornBend')], [1.05, () => S.shake(.2)], [POP, () => { S.sfx('ornBurst'); S.sfx('orrenFree'); S.shake(.8); light.flash(1); birdsGone(body, true); }],
      [3.7, () => S.sfx('ornTurnUp')], [DOWN - .1, () => { S.sfx('ornFall'); S.shake(.5); for (const x of [-1.8, 0, 1.8]) S.burst(S.at.x + x, S.y0 + .2, S.at.z + .6, dust, 12); }],
      [OUT - 1.0, () => S.play('arenaTint', 0, 0, { overrides: { color: [.012, .012, .07], strength: .42, fadeIn: 1.2, hold: 4.2, fadeOut: .8 } })], [OUT - .1, () => { for (const y of [.5, 1.4, 2.4]) S.burst(S.at.x, S.y0 + y, S.at.z + .3, new THREE.Color(.30, .34, .85), 16); S.play('vesperShards', 0, 0, { overrides: { count: 40, height: 3, spread: 4, lift: 4, duration: 1.2 } }); }],
      ...[0, 1, 2, 3].map(i => [QUIET + .35 + i * .5, () => { S.sfx('orrenCandle'); glow = (3 - i) / 4; S.door?.lights?.(3 - i); }]), [QUIET + 2.9, () => { S.sfx('orrenKnock'); S.shake(.05); }],
    ],
    update(t) {
      e.mv = false; if (t > OUT) e.g.visible = false;   // nothing is left of him but dusk
      S.put(0, 0, 0, yaw0 * (1 - smooth(t / .9))); const pop = ease((t - POP) / .28), gone = smooth((t - POP - .35) / 1.1);
      light.force(t < POP ? 1 + .7 * smooth(t / POP) + .12 * Math.sin(t * 38) * smooth((t - .4) / .8) : 1.7 * (1 - gone) + .04); light.pose({ open: t < POP ? .05 * smooth((t - .5) / 1) * (1 + Math.sin(t * 31)) : 1.2 * pop, bent: was + (1.25 - was) * smooth(t / POP), burst: .55 * pop, panic: 1 });
      const k = sat((t - POP) / 1.2); ring.visible = k > 0 && k < 1; u(ring).e.value = ease(k); u(ring).t.value = t; set(flock, { t, go: sat((t - POP - .05) / 3.5) });
      if (crack) { crack.visible = t > OUT + .3; const K = u(crack); K.t.value = t; K.go.value = t; K.k.value += (glow - K.k.value) * Math.min(1, .16); }
      const s = sat((t - POP - .15) / 3.0), rise = s * s * (3 - 2 * s); sun.visible = s > 0 && s < 1; sun.position.set(S.at.x + chest.x, S.y0 + chest.y + 13 * rise, S.at.z + chest.z - 3 * rise); u(sun).k.value = smooth(s / .12) * (1 - smooth((s - .72) / .28)); u(sun).t.value = t;
      const day = smooth((t - POP) / .5) * (1 - smooth((t - 3.9) / 1.2)); S.light(1 + .85 * day - .45 * smooth((t - OUT + .6) / 1.2) * (1 - smooth((t - QUIET - 3.0) / .5)));
    },
    end() { light.force(null); light.pose(null); birdsGone(body, false); S.door?.lights?.(0); e.stun = 0; e.g.visible = false; },
  };
}
