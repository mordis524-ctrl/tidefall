// THE FORGE TYRANT. Entrance: he is at his anvil with his back to you, hammering. He stops, turns, and brings the hammer down on the
// floor: every tile lights in a wave that runs out from him. Death: his fire is spent. He raises the hammer once more, the furnace in
// his chest flares, then goes out, and he cools to black iron from the feet up. Then the cold
// iron gives way: a heap of slag with his crown and his hammer on it, and one last ember that dies in the furnace mouth.
import { ACTS } from '../../data/bossEntrances.js';
import { pieces } from './shards.js';
import { chunk, forgeFire, steam, tumble, tyrantPieces } from './props.js';

const HOT = [2.6, 1.15, .28];

function anvil(S) {
  const { THREE } = S, g = new THREE.Group(), t = c => new THREE.MeshToonMaterial({ color: c }), iron = t('#5b4a66'), top = t('#8d7486'), wood = t('#7a3b28');
  const box = (m, w, h, d, y, x = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, 0); o.castShadow = true; g.add(o); return o; };
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(.95, 1.1, .9, 9), wood); stump.position.y = .45; g.add(stump);
  box(iron, 1.9, .3, 1.05, 1.02); box(iron, .95, .5, .62, 1.36); box(top, 2.3, .46, .98, 1.8); const horn = new THREE.Mesh(new THREE.ConeGeometry(.4, 1.25, 7).rotateZ(Math.PI / 2), top); horn.position.set(-1.72, 1.84, 0); g.add(horn);
  const work = new THREE.Mesh(new THREE.BoxGeometry(1.35, .16, .34), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.1, .3), toneMapped: false })); work.position.y = 2.1; g.add(work); g.userData.work = work;
  for (const o of [...g.children]) if (o !== work) { const k = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ color: '#1a0a12', side: THREE.BackSide })); k.position.copy(o.position); k.scale.setScalar(1.05); g.add(k); }
  return g;
}

// The fire balls in his elbows are one flat color, which shows when the camera is close: here they get a crust, cracks and light from above
function shadeElbows(S) {
  const was = []; S.e.mdl.body.traverse(o => {
    if (!o.isMesh || o.userData.ol || o.isInstancedMesh || !o.material || o.material.map || o.material.isShaderMaterial) return; const old = o.material, m = old.clone(), hook = old.onBeforeCompile; was.push([o, old, m]);
    m.onBeforeCompile = (sh, r) => { hook?.call(m, sh, r); sh.vertexShader = 'varying vec3 eB;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n eB=position;');
      sh.fragmentShader = `varying vec3 eB; float eh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float en(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(eh(i),eh(i+vec2(1,0)),f.x),mix(eh(i+vec2(0,1)),eh(i+vec2(1,1)),f.x),f.y);}\n` + sh.fragmentShader.replace('#include <opaque_fragment>', `if(abs(eB.x)>1.3){ vec3 n=normalize(vec3(abs(eB.x)-1.94,eB.y-1.98,eB.z+.16)); vec2 q=n.zy*3.4+n.x*1.7; float a=en(q)*.6+en(q*2.3+4.)*.4, crack=1.-smoothstep(.02,.1,abs(a-.5)); float l=.5+.5*n.y;
        vec3 k=mix(vec3(.03,.008,.02),vec3(.17,.045,.04),smoothstep(.35,.95,l)); k=mix(k,vec3(.4,.06,.01),.55*smoothstep(.6,.1,l)); outgoingLight=mix(k,mix(vec3(.9,.2,.02),vec3(1.2,.42,.06),1.-l),crack); }\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'bossElbow' + (old.customProgramCacheKey?.() || ''); o.material = m;
  });
  return () => { for (const [o, old, m] of was) { if (o.material === m) o.material = old; m.dispose(); } was.length = 0; };
}
const CAPE = ['cape0', 'cape1', 'cape2', 'cape3'], HEM = ['cape0b', 'cape1b', 'cape2b', 'cape3b'];

export function enter(S) {
  const { THREE, sat, smooth, e } = S, first = S.first, hot = new THREE.Color(...HOT), hit = 3.2, face = S.toHero(), F = S.floor(), HOME = 1.85, undress = shadeElbows(S);   // HOME = he works a little way out from the forge, so that the anvil stands free of it
  const fire = forgeFire(S, 5.9, 3.45), G = ACTS.emberTyrant.forge; fire.m.position.set(G[0], S.groundY(G[0], G[1]), G[1]);
  const block = S.add(anvil(S)); block.position.set(S.at.x + .75, S.y0 - .55, S.at.z - 2.75 + HOME - .3); block.rotation.y = .1;
  const strike = n => () => { const y = S.y0 + 1.75; S.sfx('anvil', { volume: .8 + n * .12 }); S.shake(.14 + n * .05); for (let i = 0; i < 3; i++) S.burst(S.at.x + .8 + i * .3, y + i * .2, S.at.z - 2.75 + HOME - .5, hot, 26 + n * 8); block.userData.work.material.color.setRGB(3.2, 2, .9); };
  const at = [.4, 1.05, 1.7];
  // the wave of light over the floor: each tile lights when the ring reaches it, for a moment
  function wave() {
    const t0 = F.now(); S.sfx('forgeWave'); F.tiles.forEach((k, i) => { const d = Math.hypot(k.x - S.at.x, k.z - S.at.z - 2 - HOME); F.glow(i, t0 + d * .034, .34 + d * .012); });
    S.shake(.8); S.sfx('slam', { big: true, echo: .5, duck: 1 }); S.burst(S.at.x, S.y0 + .5, S.at.z + 3 + HOME, hot, 46); S.ring(S.at.x, S.at.z + 2.6 + HOME, .5, 12, new THREE.Color(2.2, .8, .2), .8, S.y0 + .2);
  }
  if (first) S.cue('melee', at[0]); else S.cue('E', hit - 3);
  return {
    camera: [
      [0, [6.9, 2.2, -.05], [-.2, 2.3, .25]], [1.95, [6.3, 1.95, .5], [-.2, 2.35, .45]], [2.6, [1.9, 1.4, 9.2], [0, 3.1, 1.85]],
      [3.2, [2.2, 1.25, 10.3], [0, 2.8, 1.85]], [3.75, [1.8, 1.9, 11.3], [0, 2.5, 2.6]], [4.6, [1.5, 1.75, 10.1], [0, 2.7, 2.4]],
    ],
    events: [
      [at[0], strike(0)], [at[0] + .1, () => S.cue('melee', at[1] - at[0] - .1)], [at[1], strike(1)], [at[1] + .1, () => S.cue('melee', at[2] - at[1] - .1)], [at[2], strike(2)],
      [2.12, () => { S.cue(null); S.sfx('heatUp'); }],
      [2.55, () => S.cue('E', hit - 2.55)],
      [hit, wave], [hit + .5, () => S.cue('roar', .5)],
    ],
    update(t, dt) {
      const w = block.userData.work.material.color; fire.tick(t); w.lerp(new THREE.Color(2.1, .85, .2), Math.min(1, dt * 5));
      const turn = first ? smooth((t - 2.05) / .6) : 1; S.put(0, HOME, 0, Math.PI + (face - Math.PI) * turn);
      if (first && t > 3.4) block.position.y = S.y0 - .55 - 3 * smooth((t - 3.4) / .9);   // the anvil sinks into the floor: it must not stand in the fight
      else if (!first) block.position.y = S.y0 - 6;
    },
    after(t) { if (first) { const k = 1 - smooth((t - 1.9) / .4); CAPE.forEach((n, i) => S.turn(n, 1, 0, 0, k * (.12 + (i % 2) * .22))); HEM.forEach((n, i) => S.turn(n, 1, 0, 0, k * (.3 - (i % 2) * .45))); } S.folds(CAPE, t, .2, .09); S.folds(HEM, t + .5, -.24, .16); },
    end() { undress(); S.put(0, HOME, 0, face); S.cue(null); },
  };
}

export function die(S) {
  const { THREE, sat, smooth, e } = S, yaw = S.toHero(), c = Math.cos(yaw), s = Math.sin(yaw), at = (side, out) => [side * c + out * s, -side * s + out * c], R = (a, b) => a + Math.random() * (b - a);
  const cam = (side, up, out, lu) => { const [x, z] = at(side, out); return [[x, up, z], [0, lu, 0]]; };
  const uni = { line: { value: -1 }, heart: { value: 1 }, flare: { value: 0 } }, made = [], was = [];
  // his paint goes black below a glowing line that climbs; the fire parts (materials that glow) go dark with it
  e.mdl.body.traverse(o => {
    if (!o.isMesh || o.userData.ol || !o.material || o.material.isShaderMaterial || o.isInstancedMesh) return; const old = o.material, m = old.clone(), hook = old.onBeforeCompile, fire = /glow/.test(old.name); was.push([o, old, m]);
    m.onBeforeCompile = (sh, r) => { hook?.call(m, sh, r); sh.uniforms.cLine = uni.line; sh.uniforms.cFlare = uni.flare;
      sh.vertexShader = 'varying vec3 cW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n cW=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader = 'varying vec3 cW; uniform float cLine,cFlare;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `float ce=cLine-cW.y+.22*sin(cW.x*6.+cW.z*4.)+.13*sin(cW.x*15.-cW.y*11.); float ck=smoothstep(0.,.3,ce); float cl=dot(outgoingLight,vec3(.3,.6,.1));
        outgoingLight*=1.+cFlare*${fire ? '1.6' : '.35'}; outgoingLight=mix(outgoingLight,${fire ? 'vec3(.03,.015,.03)' : 'mix(vec3(.035,.025,.055),vec3(.3,.25,.36),smoothstep(.05,.7,cl))'},ck); outgoingLight+=vec3(2.2,.75,.12)*(1.-smoothstep(0.,.34,abs(ce-.1)))*step(-.24,ce);\n#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'bossCool' + fire + (old.customProgramCacheKey?.() || ''); o.material = m; made.push(m);
  });
  const ember = S.add(new THREE.Sprite(new THREE.SpriteMaterial({ color: new THREE.Color(2.2, .8, .2), map: S.glow, transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false })));
  const fire = forgeFire(S, 5.9, 3.45), G = ACTS.emberTyrant.forge; fire.m.position.set(G[0], S.groundY(G[0], G[1]), G[1]);
  const slag = pieces(S, Array.from({ length: 26 }, () => { const a = R(0, 6.3), r = R(.5, 1.5); return { x: S.at.x + Math.cos(a) * r, y: S.y0 + R(1, 4.4), z: S.at.z + Math.sin(a) * r, vx: Math.cos(a) * R(.6, 3), vy: R(0, 1.8), vz: Math.sin(a) * R(.6, 3), s: [R(.07, .2), R(.07, .18), R(.07, .2)], at: R(0, .25) }; }), ['#4a3650', '#5d4458', '#33253c'], {});
  // the heap: slabs of cold iron, their broken edges still hot for a moment
  const go = 3.35, parts = tyrantPieces(), SLAG = [['#5a3a4c', '#2a1a2c', '#0f0914'], ['#4a3042', '#221626', '#0c0711'], ['#6a4048', '#341f2c', '#150a13']], blocks = [];
  const drop = (o, side, up, out, from, late, rest) => { const [x, z] = at(side, out), [a, b] = at(side * .5, out * .4); return { o, from: [a, from, b], to: [x, up, z], at: go + late, spin: [R(-3, 3), R(-3, 3), R(-3, 3)], rest }; }, calm = q => ({ ...q, spin: [-1.1, .7, .9] });
  const heap = tumble(S, [
    ...[[-.3, .5, -.5, 1.05], [1.1, .42, -.25, .92], [-1.35, .36, -.1, .78], [.35, 1.15, -.55, .85], [-.75, 1.05, -.45, .66], [1.35, .95, -.5, .6], [2.05, .26, .45, .55], [-2.1, .22, .5, .46], [-1.35, .2, 1.05, .38], [1.5, .2, 1.25, .36], [2.6, .14, .95, .24], [-2.55, .12, 1.15, .22], [.3, .12, 1.95, .2]].map(([a, u, o, k], i) => { const c = chunk(k, SLAG[i % 3], [1.2, .36, .05], i + 5, i % 3 === 1 ? 1.45 : .9); blocks.push(c); return drop(c, a, u, o, .9 + (12 - i) * .28, i * .014, [R(-.4, .4), R(0, 6), R(-.45, .45)]); }),
    calm(drop(parts.maw, .1, .78, .95, 2.2, .02, [-.16, yaw, .07])), calm(drop(parts.crown, -.5, 1.62, -.3, 4.3, .1, [.2, yaw, .24])),
  ]);
  const held = S.held('hammer'), hammer = held?.clone(true), hFrom = new THREE.Vector3(), hTo = new THREE.Vector3(), qFrom = new THREE.Quaternion(), qTo = new THREE.Quaternion(); let fell = false;
  if (hammer) { hammer.userData.borrowed = true; hammer.visible = false; S.add(hammer); hammer.traverse(o => { if (!o.isMesh) return; const w = was.find(([, , m]) => m === o.material); if (w) o.material = w[1]; if (o.userData.ol && o.material.uniforms?.th) { o.material = o.material.clone(); o.material.uniforms.th.value *= .45; made.push(o.material); } }); }
  const puff = steam(S, [[-1.1, 2.6, 1.2, 0], [1.2, 2.9, 1, .08], [0, 3.9, 1.1, .16], [-1.9, 1.7, .7, .22], [1.9, 1.6, .8, .3], [-.6, 4.4, .6, .4], [.7, 3.3, 1.4, .52], [-1.3, 3.3, 1, .7], [1.5, 4, .6, .8]], { tint: '#d9c3cf', size: 1.55, life: 1.7, rise: 2.4 });
  const dust = steam(S, [[-1.9, .4, 1.3, 0], [1.9, .4, 1.4, .03], [-.9, .3, 2.1, .06], [1, .3, 2.2, .08], [-2.7, .5, .3, .1], [2.8, .5, .3, .12]], { tint: '#a3808e', size: 1.35, life: .95, rise: .9 });
  return {
    camera: [[0, ...cam(2.9, 1.5, 8.6, 2.9)], [1.4, ...cam(1.6, 1.3, 7.4, 3.1)], [2.3, ...cam(1.2, 1.3, 6.9, 3)], [3.3, ...cam(1, 1.4, 6.9, 2.6)], [3.8, ...cam(.9, 1.75, 6.9, 1.45)], [5.2, ...cam(.5, 1.5, 5.6, 1.3)]],
    events: [
      [.02, () => { S.sfx('bossFall'); S.shake(.4); S.burst(S.at.x, S.y0 + 2.6, S.at.z, new THREE.Color(...HOT), 34); S.cue(null); e.stun = .7; }],
      [.75, () => { e.stun = 0; S.cue('R', 2.2); S.sfx('heatUp'); }],     // one more blow, and he never brings it down
      [1.75, () => { S.sfx('fireOut'); S.shake(.35); S.burst(S.at.x, S.y0 + 3, S.at.z, new THREE.Color(...HOT), 40); puff.go(1.75); }],
      [2.4, () => S.sfx('coolIron')], [3.1, () => { S.sfx('coolIron'); S.shake(.12); }],
      [go, () => {
        if (hammer) { held.updateWorldMatrix(true, false); held.matrixWorld.decompose(hammer.position, hammer.quaternion, hammer.scale); hFrom.copy(hammer.position); qFrom.copy(hammer.quaternion); const [x, z] = at(2.35, .75), [a, b] = at(-.66, -.32); hTo.set(S.at.x + x, S.y0 + .5, S.at.z + z); const d = new THREE.Vector3(a, .74, b).normalize(), n = new THREE.Vector3(...[at(0, 1)].map(([p, q]) => [p, 0, q])[0]), X = d.clone().cross(n).normalize(); qTo.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, d, X.clone().cross(d))); hammer.visible = true; fell = true; }
        e.g.visible = false; slag.go(); dust.go(go); S.sfx('slam', { big: true, echo: .3 }); S.shake(.6); S.burst(S.at.x, S.y0 + 1.6, S.at.z + 1, new THREE.Color(...HOT), 40);
      }],
      [go + .5, () => { S.sfx('coolIron'); S.shake(.14); }],
      [4.75, () => S.sfx('lampOut')],
    ],
    update(t, dt) {
      e.stun = Math.max(0, e.stun - dt); S.put(0, 0, 0, yaw); puff.update(t); dust.update(t); heap.update(t); slag.update(dt); parts.tick(t); fire.tick(t);
      uni.flare.value = S.still() ? 0 : Math.max(0, Math.sin(sat((t - 1) / .95) * Math.PI)) ** 2; uni.line.value = S.y0 - .6 + 6.6 * smooth((t - 1.8) / 1.35);
      e.mdl.mixer.timeScale = t < 1.5 ? 1 : Math.max(0, 1 - (t - 1.5) / .5);
      const cool = smooth((t - go - .25) / 1.1); for (const b of blocks) b.material.uniforms.edge.value.setRGB(1.3 - 1.08 * cool, .4 - .26 * cool, .05 + .15 * cool);
      const heat = 1 - .55 * smooth((t - go - .3) / .8) - .75 * smooth((t - 4.45) / .5); parts.heat = heat;
      if (fell) { const k = sat((t - go) / .42), u = k * k; hammer.position.lerpVectors(hFrom, hTo, k); hammer.position.y = hFrom.y + (hTo.y - hFrom.y) * u; hammer.quaternion.slerpQuaternions(qFrom, qTo, smooth(k)); if (t > go + .42) hammer.rotateZ(.05 * Math.exp(-(t - go - .42) * 6) * Math.sin((t - go) * 30)); }
      const [x, z] = at(.1, 1.5); ember.position.set(S.at.x + x, S.y0 + .8, S.at.z + z); ember.material.opacity = t > go + .3 ? .5 * Math.max(0, heat) * (.8 + .2 * Math.sin(t * 9)) : 0; ember.scale.setScalar(2.4);
    },
    end() { e.mdl.mixer.timeScale = 1; for (const [o, m] of was) o.material = m; for (const m of made) m.dispose(); e.g.visible = false; },
  };
}
