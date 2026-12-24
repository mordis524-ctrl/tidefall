// VESPERLOCK. Entrance: hands on the door, it gives way a hand's breadth, and stops. The keyhole opens like an eye, looks around, finds
// you. Then the door takes itself off its hinges and stands up. Death: the blow throws him back, his knees give way and his wings drop.
// Then he drags himself home: he folds shut again, the arch comes up around him, the three
// pairs of prints light up on their way home, and the eye closes.
// Everything seen is his real body and the real door (js/boss/door.js).   Tools: `S` in js/boss/entrance.js. Seconds and metres.
import { glassPlane } from '../../fx/vesperGlass.js';
import { VESPER_PLACE as AT } from '../../data/vesperlock.js';

const LOCK = 1.49, FRONT = .50, WAKE = 1.75, BEHIND = -2.23;   // the height of the keyhole, how far in front of his middle it lies, when he starts to move, how far behind the door he crouches so that his wings are its leaves
// THE EYE IN THE LOCK. The keyhole itself stretches open, and behind it, a hand deep, an eyeball rolls: it is lit from above, wet, and in the
// shade of the lock around it. The disc of the lock is drawn whole, so no seam runs through it.
// open 0 to 1 (0 = the plain keyhole, .3 = a wide keyhole, 1 = lids apart), at = where it looks (-1 to 1), slit = how narrow the pupil is
const DISC = .44, DEEP = .17;
function eye(S) {
  const V = S.THREE.Vector2, m = S.add(glassPlane(1.2, 1.2, `vec2 q=p/${DISC}; float R=length(q); if(R>1.) discard;
    // the hole: from a keyhole to two lids
    float wide=smoothstep(.12,.55,open), lh=.80*wide*smoothstep(.0,1.,open)+.02; float lensU=length(vec2(q.x,q.y+(.92*.92-lh*lh)/(2.*lh)))-(.92*.92+lh*lh)/(2.*lh), lensD=length(vec2(q.x,q.y-(.92*.92-lh*lh*.72)/(2.*lh*.85)))-(.92*.92+lh*lh*.72)/(2.*lh*.85);
    float key=keyhole(q*vec2(1.18,1.02)/(1.+.35*open))*.8, hole=mix(key,max(lensU,lensD),wide);
    // the lids: dark lacquer around the hole, creased like skin, a brass lip on the edge
    float lit=clamp(.55+.45*q.y,0.,1.), crease=smoothstep(.05,.0,abs(hole-.16-.03*sin(q.x*5.)))+.6*smoothstep(.04,.0,abs(hole-.30)); vec3 lid=mix(g_ink*1.6,g_plum*.95,lit*.8+.25*vn(p*vec2(9.,26.))); lid=mix(lid,g_rose*.55,.28*smoothstep(.4,.0,hole)); lid*=1.-.55*crease; lid*=1.-.6*smoothstep(.75,1.,R);
    vec3 lip=mix(g_brass*.45,g_gleam,smoothstep(-.5,.7,q.y*sign(hole+.02)+.5*vn(p*24.)-.1)); c=mix(lid,lip,smoothstep(.095,.075,hole)*smoothstep(-.005,.012,hole)); c=mix(c,g_ink,smoothstep(.022,.0,abs(hole-.10))*.8);
    if(hole<.0){
      // look past the edge: the ball lies deeper than the lock
      vec3 view=normalize(W-cameraPosition); vec2 s=q+view.xy/max(.2,abs(view.z))*${(DEEP / DISC).toFixed(3)}; float ball=1.12; float rr=min(length(s)/ball,.999); vec3 N=vec3(s/ball,sqrt(1.-rr*rr)), G=normalize(vec3(at.x*.62,at.y*.45,1.)), X=normalize(cross(vec3(0.,1.,0.),G)), Y=cross(G,X); vec2 e=vec2(dot(N,X),dot(N,Y)); float ang=length(e), g=atan(e.x,e.y);
      float fib=vn(vec2(g*9.,ang*5.))*.55+vn(vec2(g*23.,ang*9.))*.45, veins=smoothstep(.62,.9,vn(vec2(g*6.,ang*3.+4.))*.6+vn(vec2(g*17.,ang*11.))*.4)*smoothstep(.55,.95,ang);
      vec3 white=mix(vec3(.62,.55,.72),vec3(.34,.20,.46),smoothstep(.55,1.,ang)); white=mix(white,g_rose*.8,veins*.55);
      vec3 iris=mix(g_mint*1.1,g_teal*1.1,smoothstep(.28,.52,ang)); iris=mix(iris,g_light*.95,smoothstep(.52,.80,fib)*smoothstep(.50,.24,ang)); iris=mix(iris,g_gleam*.95,smoothstep(.09,.0,abs(ang-.23-.07*fib))*.85); iris*=.55+.75*smoothstep(.55,-.35,e.y)*smoothstep(.0,.35,ang)+.12; c=mix(iris,g_ink*1.2,smoothstep(.45,.53,ang)); c=mix(c,white,smoothstep(.53,.57,ang));
      float pw=.05+.17*(1.-slit); float pup=length(vec2(e.x/pw,e.y/.36)); c=mix(c,vec3(.004,.0,.012),smoothstep(1.10,.90,pup)); c+=g_mint*.35*smoothstep(1.5,1.05,pup)*step(1.05,pup)*.6;
      // light from above left, the shade of the upper lid, a wet window of light and a small second one
      float lam=clamp(dot(N,normalize(vec3(-.35,.55,.75))),0.,1.); c*=.30+.95*lam; float sh=smoothstep(-.02,-.30,lensU*wide+key*(1.-wide)); c*=mix(.18,1.,sh); c*=mix(.45,1.,smoothstep(0.,-.16,hole));
      vec2 hl=N.xy-vec2(-.27,.34); c=mix(c,vec3(1.25,1.3,1.3),smoothstep(.02,-.02,max(abs(hl.x+.25*hl.y)-.105,abs(hl.y)-.085))*(1.-.0)); c+=vec3(.5,.62,.62)*smoothstep(.12,.0,length(N.xy-vec2(.33,-.36)))*.55;
      float glowIn=1.-wide; c=mix(c,g_light,glowIn*.55);
    }
    a=smoothstep(1.,.965,R)*smoothstep(0.,.05,open);`,
    { open: { value: 0 }, at: { value: new V() }, slit: { value: 0 } }, { order: 9 }));
  m.geometry.translate(0, -.6, 0); m.material.depthWrite = true; return m;   // it writes depth, or the soft shadows of the seam behind it would show on it
}
// light through a crack: from between the leaves, as tall as the door
function seam(S) { const m = S.add(glassPlane(3.4, 5, `float w=wide*(.55+.45*sin(p.y*.9+.7)); float d=abs(p.x)-w; float tall=smoothstep(4.35,3.7,p.y)*smoothstep(0.,.15,p.y); c=mix(g_light*1.05,g_mint,smoothstep(0.,.35,d)); a=tall*(smoothstep(.02,-.02,d)+.7*exp(-max(d,0.)*5.))*k;`, { wide: { value: 0 } }, { order: 8 })); return m; }
const u = m => m.material.uniforms;

export function enter(S) {
  const { THREE, sat, smooth, ease, first } = S, D = S.door, E = eye(S), L = seam(S), h = S.hero, from = [h.x - S.at.x, h.z - S.at.z], to = [-2.0, 5.6], mint = new THREE.Color(.5, 1.5, 1.3), dust = new THREE.Color(.75, .68, .9);
  E.position.set(S.at.x, S.y0 + LOCK, S.at.z + FRONT); L.position.set(S.at.x, S.y0, S.at.z + FRONT - .04); D?.leaves(false); D?.open(0); D?.ready(false); if (first) S.cue('sleep', 0); else S.cue('wakeLate');
  const fell = (n, y) => { for (const x of [-3.4, 0, 3.4]) S.burst(S.at.x + x, S.y0 + y, S.at.z + .4, dust, n); };
  return {
    camera: [
      [0, [.75, 2, 4.5], [0, 2.4, -.5]], [.7, [.55, 1.6, 2.9], [0, 1.42, .4]], [1.7, [.15, 1.48, 2.5], [0, 1.41, .4]],
      [2.25, [.3, 1.3, 4.4], [0, 1.9, .2]], [3.1, [1.7, 1.15, 9.3], [0, 2.55, .6]], [3.85, [.9, 1.05, 9.9], [-.1, 3.0, 1.2]], [5.7, [.2, 1.5, 10.8], [0, 2.9, 1.4]],
    ],
    events: [
      [.05, () => { S.sfx('lockGroan'); S.shake(.10); }], [.72, () => S.sfx('eyeOpen')], [1.52, () => S.sfx('eyeFind')],
      [2.2, () => { S.sfx('latch'); S.sfx('lockBreak'); S.shake(.3); S.burst(S.at.x, S.y0 + 1.3, S.at.z + 1, mint, 20); }], [2.35, () => { S.sfx('archSink'); S.shake(.35); fell(14, .3); }], [2.8, () => { S.shake(.3); fell(12, .3); }],
      [3.72, () => { S.sfx('vesperRoar'); S.shake(.6); S.play('vesperLatch', 0, AT.start); S.play('vesperShards', 0, AT.start, { overrides: { count: 60, height: 3.5, spread: 9, lift: 6, duration: 1.4 } }); }],
    ],
    update(t) {
      const open = t < 2.2 ? smooth((t - .74) / .24) * (1 - .92 * Math.max(0, 1 - Math.abs(t - 1.42) / .07)) : 0; Object.assign(u(E).open, { value: open }); u(E).t.value = t;
      u(E).at.value.set(t < 1.05 ? .1 : t < 1.24 ? .1 + .85 * smooth((t - 1.05) / .1) : t < 1.44 ? .95 - 1.8 * smooth((t - 1.24) / .13) : -.85 + .55 * smooth((t - 1.46) / .08), t < 1.44 ? 0 : -.05); u(E).slit.value = t < 1.52 ? .1 : smooth((t - 1.52) / .12);
      E.visible = t < 2.22; const w = t < 2.2 ? 0 : t < 2.6 ? .05 + .5 * ease((t - 2.2) / .4) : .55 * (1 - smooth((t - 2.6) / .45)); u(L).wide.value = w; u(L).k.value = t < 2.2 ? 0 : 1 - smooth((t - 2.65) / .4); u(L).t.value = t; L.visible = t > 2.2 && t < 3.1;
      if (first && !this.up && t >= WAKE) { this.up = true; S.cue('wake'); }
      D?.sink(smooth((t - 2.3) / .75) ** 1.3); S.put(0, BEHIND * (1 - smooth((t - 2.3) / .75)) + AT.start * smooth((t - 2.9) / .8), 0, AT.facing);
      S.light(1 - .55 * smooth(t / .6) * (1 - smooth((t - 3.5) / .7)));
      const go = first ? ease((t - .25) / .45) : 1; h.x = S.at.x + from[0] + (to[0] - from[0]) * go; h.z = S.at.z + from[1] + (to[1] - from[1]) * go;
    },
    end() { D?.sink(1); S.put(0, AT.start, 0, AT.facing); S.cue(null); h.x = S.at.x + to[0]; h.z = S.at.z + to[1]; },
  };
}

export function die(S) {
  const { THREE, sat, smooth, ease, e } = S, D = S.door, dx = AT.door[0] - S.at.x, dz = AT.door[1] - S.at.z, yaw0 = Math.atan2(Math.sin(e.g.rotation.y), Math.cos(e.g.rotation.y)), E = eye(S), dust = new THREE.Color(.75, .68, .9), mint = new THREE.Color(.5, 1.5, 1.3), glow = S.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: S.glow, color: new THREE.Color(.35, 1.15, 1), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));
  const HURT = 1.2, FOLD = 1.35, SHUT = 3.3, DOWN = 1.14, KNEEL = .92;   // HURT = how long the last blow hurts before he goes home. All times after it count from there
  E.position.set(S.at.x + dx, S.y0 + LOCK, S.at.z + dz + FRONT); glow.position.set(S.at.x + dx, S.y0 + LOCK, S.at.z + dz + 1.2); glow.renderOrder = 8; D?.leaves(false); D?.ready(false); D?.show(true); D?.sink(1); S.cue(null); e.stun = 0; const done = {};
  { const h = S.hero, hx = h.x - S.at.x, hz = h.z - S.at.z; if (hz > -.5 && hz < 10 && hx > -3.2 && hx < 4.6) { h.x = S.at.x - 3.5; h.z = S.at.z + Math.min(3.2, Math.max(1.6, hz)); } }   // you watch from his side, never from in front of the camera
 
  const once = (k, f) => { if (!done[k]) { done[k] = true; f(); } }, dn = [dx, dz], cam = (x, y, z) => [dn[0] + x, y, dn[1] + z];
  return {
    camera: [
      [0, [2.4, 1.5, 7.2], [0, 2.7, .2]], [.35, [2.6, 1.6, 7.9], [0, 2.7, 0]], [1.25, [2.1, 2.0, 7.3], [0, 1.5, .5]], [2.35, [1.5, 2.1, 6.7], [0, 1.3, .5]],
      ...[[2.6, cam(1.4, 2.0, 9.4), cam(0, 2.5, 0)], [3.4, cam(.9, 1.9, 8.6), cam(0, 2.2, 0)],
      [3.75, cam(-2.6, 4.7, 16.2), cam(-.7, .5, 4.2)], [4.8, cam(-1.0, 2.7, 11.4), cam(-.1, 1.1, 1.5)], [5.3, cam(.2, 1.5, 4.0), cam(0, 1.3, 0)], [6.2, cam(.1, 1.6, 4.5), cam(0, 1.5, 0)]].map(([t, a, b]) => [t + HURT, a, b]),
    ],
    events: [
      [.02, () => { S.sfx('bossFall'); S.sfx('kneel'); S.shake(.4); S.play('vesperShards', 0, 0, { overrides: { count: 60, height: 3.5, spread: 8, lift: 6, duration: 1.4 } }); }],
      [.62, () => { S.sfx('lockGroan'); S.shake(.12); }], [DOWN, () => { S.sfx('stampDown'); S.shake(.5); S.play('vesperStamp', 0, .9, { overrides: { duration: 2.2, radius: 2.4 } }); for (const x of [-2.6, 0, 2.6]) S.burst(S.at.x + x, S.y0 + .2, S.at.z + .8, dust, 14); S.burst(S.at.x, S.y0 + 1.4, S.at.z + 1, mint, 10); }],
      ...[[FOLD, () => S.sfx('foldShut')], [2.0, () => { S.sfx('archSink'); S.shake(.3); for (const x of [-3.4, 0, 3.4]) S.burst(S.at.x + dx + x, S.y0 + .3, S.at.z + dz + .4, dust, 14); }],
      [3.0, () => { S.sfx('doorsSlam'); S.shake(.35); }],
      ...[0, 1, 2].map(i => [3.6 + i * .42, () => { S.sfx('footBell' + i); D?.tracks?.glow(i); }]),
      [5.45, () => S.sfx('eyeClose')], [5.75, () => S.sfx('latch')]].map(([t, f]) => [t + HURT, f]),
    ],
    update(real) {
      const t = real - HURT;
      if (t > FOLD) once('fold', () => { e.stun = 0; S.cue('fold'); }); if (t > FOLD + 1.85) once('sleep', () => S.cue('sleep'));
      const go = smooth((t - FOLD) / 1.45), y = yaw0 * (1 - smooth(real / .9)); { const down = smooth((real - .74) / (DOWN - .74)) ** 1.4 * (1 - smooth((real - HURT - FOLD + .15) / .5)), hit = ease(real / .3); S.put(dx * go - .45 * hit * Math.sin(yaw0) * (1 - go), (dz + BEHIND) * go - .45 * hit * Math.cos(yaw0) * (1 - go), .7 * Math.sin(Math.PI * go) - KNEEL * down, y); } D?.sink(1 - ease((t - 1.95) / .95));
      if (t > SHUT) once('swap', () => { e.g.visible = false; D?.leaves(true); D?.open(0); });
      const open = t < 3.05 ? 0 : t < 5.4 ? .85 * smooth((t - 3.05) / .3) : .85 * (1 - smooth((t - 5.4) / .55)); u(E).open.value = open; u(E).t.value = t; u(E).slit.value = .25; u(E).at.value.set(t < 3.6 ? 0 : -.55 * smooth((t - 3.6) / .3) * (1 - smooth((t - 4.4) / .4)), -.9 * smooth((t - 3.6) / .3) * (1 - .5 * smooth((t - 4.7) / .5))); E.visible = open > .01;
      glow.scale.setScalar(4.6); glow.material.opacity = .5 * open; S.light(1 - .5 * smooth((t - .6) / 1.2) * (1 - smooth((t - 5.6) / .6)));
    },
    // the last blow: thrown back with his wings torn open, one step to catch himself, then down on both knees, and his doors hang to the ground
    after(real) {
      if (real > HURT + FOLD + .5) return; const yaw = e.g.rotation.y, r = [Math.cos(yaw), 0, -Math.sin(yaw)], f = [Math.sin(yaw), 0, Math.cos(yaw)], T = (n, ax, a) => S.turn(n, ...ax, a);
      const back = ease(real / .13) * (1 - smooth((real - .34) / .34)), reel = smooth((real - .3) / .3) * (1 - smooth((real - .82) / .3)), down = smooth((real - .74) / (DOWN - .74)) ** 1.4 * (1 - smooth((real - HURT - FOLD + .15) / .5)), pant = down * Math.sin(real * 7.5) * .035, quake = back * Math.sin(real * 58) * .05;
      T('Mantle', r, -.46 * back + .28 * reel + .92 * down + pant); T('Mantle', f, .24 * reel - .10 * down + quake); T('Mask', r, -.70 * back + .35 * reel + .42 * down); T('Mask', f, .30 * back - .22 * down);
      for (const d of [-1, 1]) {
        T('Arm' + d, f, d * (.80 * back + .15 * down)); T('Arm' + d, r, -.25 * back - (d > 0 ? .62 : .1) * reel - 1.18 * down); T('Claw' + d, r, -.25 * back - (d > 0 ? .55 : .15) * reel + .30 * down);
        T('Case' + d, f, -d * (.42 * back + .10 * reel) - d * .50 * down); T('Case' + d, r, -.22 * back + .34 * down); T('Case' + d, [0, 1, 0], d * .35 * back);
        const drop = Math.min(1.5, KNEEL * down + .10 * back), a = Math.acos(Math.max(.05, 1 - drop / 1.58)); T('Hip' + d, r, -a); T('Knee' + d, r, a * 2); T('Boot' + d, r, -a);
      }
    },
    end() { e.g.visible = false; e.lift = 0; e.stun = 0; S.put(dx, dz, 0, 0); D?.show(true); D?.leaves(true); D?.open(0); D?.sink(0); D?.ready(false); D?.tracks?.home(); },
  };
}
