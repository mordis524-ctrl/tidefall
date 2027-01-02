// THE RAIN ON THE ISLAND (switch `dayTwo`): streaks around the camera, rings where they hit the ground, a grey sky, and its sound. Free for any land: numbers STORM in js/data/dayTwo/story.js.
//   const storm = createStorm({ scene, root, air, sea, player, H })      storm.to(0..1, seconds) = how hard it rains      storm.set(k)      storm.thunder(k: 0 far .. 1 near)      storm.loud(0..1, seconds) = the sound alone, for the black
//   storm.frame(dt, cam) after the light of the hour has been painted      storm.forget() after the hour was set anew      storm.off() = everything as it was, silent
import * as T from 'three';
import { sun, hemi } from '../../core.js'; import { audioContext, getVolume, mixOut } from '../../audio.js'; import { STORM as N } from '../../data/dayTwo/story.js';
const DOME = ['top', 'mid', 'low', 'rose', 'warm', 'veil'], CLOUD = ['haze', 'rose', 'shade', 'lit', 'warm'], SEA = ['deep', 'body', 'near', 'light', 'foam', 'sky', 'high', 'sunC'], own = o => { o.userData.painted = true; o.frustumCulled = false; o.castShadow = o.receiveShadow = false; return o; };

// ---------- its sound: made of noise, nothing is loaded ----------
function createSound() {
  let on = null, level = 0, from = 0, goal = 0, t = 0, long = 1; const now = () => audioContext();
  function build() {
    const c = now(), out = mixOut(); if (!c || !out) return null; const long = 4, mk = soft => { const b = c.createBuffer(2, c.sampleRate * long, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let a = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a += (w - a) * soft; d[i] = soft < 1 ? a * 2.4 : w; } for (let i = 0, n = c.sampleRate * .2; i < n; i++) { const k = i / n, j = d.length - n + i | 0; d[j] = d[j] * (1 - k) + d[i] * k; } } return b; };          // its end runs into its beginning
    const all = c.createGain(); all.gain.value = 0; all.connect(out); const layer = (buf, type, f, q, g) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); s.buffer = buf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; v.gain.value = g; s.connect(b); b.connect(v); v.connect(all); s.start(0, Math.random() * 3); return { s, b, v }; };
    const white = mk(1), low = mk(.05); return { c, all, white, low, hiss: layer(white, 'bandpass', 5200, .35, .10), patter: layer(white, 'bandpass', 1500, .5, .05), body: layer(low, 'lowpass', 420, .3, .22), wind: layer(low, 'bandpass', 360, 1.3, .0) };
  }
  return {
    to(v, s) { from = level; goal = v; t = 0; long = Math.max(.01, s); },
    update(dt, clock) {
      t += dt; level = from + (goal - from) * Math.min(1, t / long); if (level < .002 && !goal) { if (on) { const o = on; on = null; try { for (const l of [o.hiss, o.patter, o.body, o.wind]) l.s.stop(); o.all.disconnect(); } catch { /* it has stopped already */ } } return; }
      on ??= build(); if (!on) return; const c = on.c.currentTime, set = (p, v) => p.setTargetAtTime(v, c, .12), gust = .5 + .5 * Math.sin(clock * .7) * Math.sin(clock * .43 + 1), k = Math.min(1.6, level);
      set(on.all.gain, getVolume() * Math.min(1.35, .25 + k)); set(on.hiss.v.gain, .055 + .085 * k); set(on.patter.v.gain, .03 + .06 * k); set(on.body.v.gain, .30 * k * k); set(on.wind.v.gain, Math.max(0, k - .45) * (.35 + .75 * gust)); set(on.wind.b.frequency, 260 + 330 * gust);
    },
    // a roll of thunder: a crack when it is near, then the low part that goes on
    thunder(near) {
      const c = now(), out = mixOut(); if (!c || !out) return; on ??= build(); if (!on) return; const v = getVolume() * (.5 + .7 * near), t0 = c.currentTime + .02, play = (buf, type, f0, f1, points, s) => { const a = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); a.buffer = buf; a.loop = true; b.type = type; b.frequency.setValueAtTime(f0, t0); b.frequency.exponentialRampToValueAtTime(f1, t0 + s); g.gain.setValueAtTime(0, t0); for (const [x, y] of points) g.gain.linearRampToValueAtTime(y * v, t0 + x); a.connect(b); b.connect(g); g.connect(out); a.start(t0, Math.random() * 2); a.stop(t0 + s + .1); a.onended = () => g.disconnect(); };
      play(on.low, 'lowpass', 190 + 260 * near, 70, [[.06 + .5 * (1 - near), 2.2], [.7, 1.3], [1.1, 1.9], [1.9, .9], [2.5, 1.3], [5.4, 0]], 5.4); if (near > .4) play(on.white, 'bandpass', 2600, 500, [[.01, .55 * near], [.10, .16 * near], [.17, .34 * near], [.6, .05], [1.2, 0]], 1.2);
    },
  };
}

export function createStorm({ scene, root, air, sea, player, H }) {
  // ---------- the streaks: one drawing. Each falls through a box that goes along with the camera ----------
  const u = { uT: { value: 0 }, uK: { value: 0 }, uBox: { value: new T.Vector3(...N.box) }, uWind: { value: new T.Vector3(...N.wind) }, uLong: { value: N.long }, uWide: { value: N.wide }, uColor: { value: new T.Color(N.color) }, uSee: { value: N.see } };
  const geo = new T.InstancedBufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0]), 3)); geo.setIndex([0, 1, 2, 0, 2, 3]); const seed = new Float32Array(N.drops * 4); for (let i = 0; i < seed.length; i++) seed[i] = Math.random(); geo.setAttribute('seed', new T.InstancedBufferAttribute(seed, 4)); geo.instanceCount = N.drops;
  const streaks = own(new T.Mesh(geo, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'attribute vec4 seed; uniform float uT,uK,uLong,uWide; uniform vec3 uBox,uWind; varying float vA; varying float vY; void main(){ float fall=.82+.36*seed.w; vec3 c=cameraPosition, p=mod(seed.xyz*uBox+uWind*uT*fall-c+uBox*.5,uBox)-uBox*.5; vec3 d=normalize(uWind), at=c+p, side=normalize(cross(d,p)); float far=length(p); at+=side*position.x*uWide*(1.+far*.055)+d*(position.y-.5)*uLong*fall; vY=position.y; vA=step(seed.w*.97,uK)*smoothstep(.8,2.6,far)*(1.-smoothstep(uBox.x*.34,uBox.x*.5,far)); gl_Position=vA>0.?projectionMatrix*viewMatrix*vec4(at,1.):vec4(0.,0.,-9.,1.); }',
    fragmentShader: 'uniform vec3 uColor; uniform float uSee; varying float vA; varying float vY; void main(){ gl_FragColor=vec4(uColor,vA*uSee*smoothstep(0.,.35,vY)*(1.-smoothstep(.8,1.,vY))); }' }))); streaks.name = 'day:rain'; streaks.visible = false; streaks.renderOrder = 7; scene.add(streaks);
  // ---------- rings on the ground around him ----------
  const rg = new T.InstancedBufferGeometry(), at = new Float32Array(N.rings * 4); rg.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), 3)); rg.setIndex([0, 2, 1, 0, 3, 2]); const born = new T.InstancedBufferAttribute(at, 4).setUsage(T.DynamicDrawUsage); rg.setAttribute('at', born); rg.instanceCount = N.rings; for (let i = 0; i < N.rings; i++) at[i * 4 + 3] = -9;
  const r = { uT: u.uT, uLife: { value: N.ringLife }, uSize: { value: N.ring }, uColor: u.uColor }, rings = own(new T.Mesh(rg, new T.ShaderMaterial({ uniforms: r, transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'attribute vec4 at; uniform float uT,uLife,uSize; varying vec2 vP; varying float vK; void main(){ vK=clamp((uT-at.w)/uLife,0.,1.); vP=position.xz; gl_Position=vK<1.&&at.w>-5.?projectionMatrix*modelViewMatrix*vec4(at.xyz+position*uSize*(.25+.75*vK),1.):vec4(0.,0.,-9.,1.); }',
    fragmentShader: 'uniform vec3 uColor; varying vec2 vP; varying float vK; void main(){ float d=length(vP),a=smoothstep(.62,.8,d)*(1.-smoothstep(.84,1.,d)); gl_FragColor=vec4(uColor,a*.55*(1.-vK)); }' }))); rings.name = 'nl:rainRings'; rings.visible = false; rings.renderOrder = 6; root.add(rings);

  let k = 0, from = 0, goal = 0, t = 0, long = 1, clock = 0, was = null, shown = -1, next = 0, slot = 0; const sound = createSound(), P = player.position, grey = new T.Color(N.grey), c = new T.Color(), lum = q => .2126 * q.r + .7152 * q.g + .0722 * q.b;
  const all = () => [[sun.color], [hemi.color], [hemi.groundColor], ...(scene.fog ? [[scene.fog.color]] : []), ...DOME.map(n => [air.dome[n].value]), ...CLOUD.map(n => [air.clouds[n].value]), ...(sea ? SEA.filter(n => sea[n]?.value?.isColor).map(n => [sea[n].value]) : [])];
  const learn = () => { was = { list: all().map(([q]) => [q, q.clone()]), sun: sun.intensity, fill: hemi.intensity }; }, paint = () => { for (const [q, w] of was.list) { const l = lum(w); q.copy(w).lerp(c.copy(grey).multiplyScalar(N.dim[0] + N.dim[1] * l), k * .82); } sun.intensity = was.sun * (1 + (N.sun - 1) * k); hemi.intensity = was.fill * (1 + (N.fill - 1) * k); };
  const me = {
    get k() { return k; }, rings, streaks, to(v, s) { from = k; goal = v; t = 0; long = Math.max(.01, s); sound.to(v * .85, s); }, set(v) { from = goal = k = v; t = 0; long = .01; sound.to(v * .85, .6); }, loud(v, s) { sound.to(v, s); }, thunder: n => sound.thunder(n),
    warm: () => [streaks, rings].map(m => { const q = m.clone(); q.visible = true; return q; }),
    forget() { if (was) { was = null; shown = -1; } },          // somebody has painted another hour: the grey is laid over that one
    off(s = 1.2) { from = goal = k = 0; sound.to(0, s); if (was) { paint(); was = null; } shown = -1; streaks.visible = rings.visible = false; },
    frame(dt) {
      clock += dt; u.uT.value = clock % 600; sound.update(dt, clock); if (k !== goal) { t += dt; const q = Math.min(1, t / long); k = q >= 1 ? goal : from + (goal - from) * q; } const on = k > .001; streaks.visible = rings.visible = on; if (!on && !was) return;
      if (!was) learn(); if (Math.abs(k - shown) > 1e-4) { shown = k; paint(); } u.uK.value = k;
      for (next += dt * k * N.rings / N.ringLife * .8; next > 1; next--) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * N.ringIn, x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d, i = (slot = (slot + 1) % N.rings) * 4; at[i] = x; at[i + 1] = Math.max(H.groundAt(x, z), .05) + .035; at[i + 2] = z; at[i + 3] = u.uT.value; born.needsUpdate = true; }
    },
  };
  return me;
}
