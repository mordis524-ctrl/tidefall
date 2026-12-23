// VESPERLOCK. Entrance: hands on the door, it gives way a hand's breadth, and stops. The keyhole opens like an eye, looks around, finds
// you. Then the door takes itself off its hinges and stands up. Death: he folds shut again, the arch comes up around him, the three
// pairs of prints light up on their way home, and the eye closes.
// Everything seen is his real body and the real door (js/boss/door.js).   Tools: `S` in js/boss/entrance.js. Seconds and metres.
import { glassPlane } from '../../fx/vesperGlass.js';
import { VESPER_PLACE as AT } from '../../data/vesperlock.js';

const LOCK = 1.40, FRONT = .60, WAKE = 1.75, BEHIND = -2.23;   // the height of the keyhole, how far in front of his middle it lies, when he starts to move, how far behind the door he crouches so that his wings are its leaves
// the eye in the lock. open 0 to 1, at = where it looks (-1 to 1), slit = how narrow the pupil is, seam = light from between the leaves
function eye(S) {
  const V = S.THREE.Vector2, m = S.add(glassPlane(1.9, 1.9, `vec2 q=p/.62; float lid=.62*open*sqrt(max(0.,1.-q.x*q.x*.98)); float up=lid*1.02-q.y, lo=q.y+lid*.86, in_=min(up,lo); if(abs(q.x)>1.02) in_=-1.;
    vec2 e=q-at*vec2(.30,.13); float r=length(e), g=atan(e.x,e.y); float rays=vn(vec2(g*7.,r*3.))*.6+vn(vec2(g*17.,r*5.))*.4;
    vec3 iris=mix(g_teal*.9,g_mint,smoothstep(.15,.42,r+.18*rays)); iris=mix(iris,g_light,smoothstep(.52,.85,rays)*smoothstep(.5,.2,r)); iris=mix(iris,g_gleam,smoothstep(.10,.0,abs(r-.20-.05*rays))*.75); iris=mix(iris,g_ink,smoothstep(.46,.55,r));
    vec3 white=mix(g_plum*.55,g_ink,smoothstep(.3,1.,abs(q.x))); c=mix(iris,white,smoothstep(.52,.57,r)); float pup=length(vec2(e.x/(.055+.15*(1.-slit)),e.y/.40)); c=mix(c,g_ink*.5,smoothstep(1.08,.92,pup)); c=mix(c,vec3(1.3),smoothstep(.09,.05,length(e-vec2(-.15,.18))));
    c*=smoothstep(-.02,.16,in_)*.75+.25; float edge=smoothstep(.075,.03,abs(in_)); c=mix(c,mix(g_brass,g_gleam,smoothstep(-.3,.6,q.y)),edge*open); a=smoothstep(-.09,-.05,in_)*smoothstep(0.,.08,open); float halo=.55*open*smoothstep(1.5,.55,length(q)); c=mix(g_mint,c,step(halo*.6,a)); a=max(a,halo*halo);`,
    { open: { value: 0 }, at: { value: new V() }, slit: { value: 0 } }, { order: 9 }));
  m.geometry.translate(0, -.95, 0); return m;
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
  const FOLD = 1.35, SHUT = 3.3; E.position.set(S.at.x + dx, S.y0 + LOCK, S.at.z + dz + FRONT); glow.position.set(S.at.x + dx, S.y0 + LOCK, S.at.z + dz + 1.2); glow.renderOrder = 8; D?.leaves(false); D?.ready(false); D?.show(true); D?.sink(1); S.cue(null); e.stun = 9; const done = {};
  const once = (k, f) => { if (!done[k]) { done[k] = true; f(); } }, dn = [dx, dz], cam = (x, y, z) => [dn[0] + x, y, dn[1] + z];
  return {
    camera: [
      [0, [1.9, 1.5, 6.8], [0, 2.3, .4]], [1.3, [.9, 1.5, 6.0], [0, 2.1, .4]], [2.6, cam(1.4, 2.0, 9.4), cam(0, 2.5, 0)], [3.4, cam(.9, 1.9, 8.6), cam(0, 2.2, 0)],
      [3.75, cam(-2.6, 4.7, 16.2), cam(-.7, .5, 4.2)], [4.8, cam(-1.0, 2.7, 11.4), cam(-.1, 1.1, 1.5)], [5.3, cam(.2, 1.5, 4.0), cam(0, 1.3, 0)], [6.2, cam(.1, 1.6, 4.5), cam(0, 1.5, 0)],
    ],
    events: [
      [.02, () => { S.sfx('bossFall'); S.sfx('kneel'); S.shake(.4); S.play('vesperShards', 0, 0, { overrides: { count: 60, height: 3.5, spread: 8, lift: 6, duration: 1.4 } }); }],
      [FOLD, () => S.sfx('foldShut')], [2.0, () => { S.sfx('archSink'); S.shake(.3); for (const x of [-3.4, 0, 3.4]) S.burst(S.at.x + dx + x, S.y0 + .3, S.at.z + dz + .4, dust, 14); }],
      [3.0, () => { S.sfx('doorsSlam'); S.shake(.35); }],
      ...[0, 1, 2].map(i => [3.6 + i * .42, () => { S.sfx('footBell' + i); D?.tracks?.glow(i); }]),
      [5.45, () => S.sfx('eyeClose')], [5.75, () => S.sfx('latch')],
    ],
    update(t) {
      if (t > FOLD) once('fold', () => { e.stun = 0; S.cue('fold'); }); if (t > FOLD + 1.85) once('sleep', () => S.cue('sleep'));
      const go = smooth((t - FOLD) / 1.45), y = yaw0 * (1 - smooth((t - FOLD) / .8)); S.put(dx * go, (dz + BEHIND) * go, .7 * Math.sin(Math.PI * go), y); D?.sink(1 - ease((t - 1.95) / .95));
      if (t > SHUT) once('swap', () => { e.g.visible = false; D?.leaves(true); D?.open(0); });
      const open = t < 3.05 ? 0 : t < 5.4 ? .85 * smooth((t - 3.05) / .3) : .85 * (1 - smooth((t - 5.4) / .55)); u(E).open.value = open; u(E).t.value = t; u(E).slit.value = .25; u(E).at.value.set(t < 3.6 ? 0 : -.55 * smooth((t - 3.6) / .3) * (1 - smooth((t - 4.4) / .4)), -.9 * smooth((t - 3.6) / .3) * (1 - .5 * smooth((t - 4.7) / .5))); E.visible = open > .01;
      glow.scale.setScalar(4.6); glow.material.opacity = .5 * open; S.light(1 - .5 * smooth((t - .6) / 1.2) * (1 - smooth((t - 5.6) / .6)));
    },
    end() { e.g.visible = false; e.lift = 0; e.stun = 0; S.put(dx, dz, 0, 0); D?.show(true); D?.leaves(true); D?.open(0); D?.sink(0); D?.ready(false); D?.tracks?.home(); },
  };
}
