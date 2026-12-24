// A SHUT DOOR IN THE VALE, and three pairs of small brass footprints that lead away from it (switch `vesperlock`). Where and how big:
// VESPER_PLACE in js/data/vesperlock.js. Nothing in the game points here: no mark on the map, no quest, no hint.
//   Walk over the prints the way they went home, the smallest first: each pair lights up. Then somebody small walks behind you. Step up
//   to the door, and the door scene starts (js/game/bossScene.js, js/boss/acts/vesperlock.js).
//   const gate = shutGate(env, state);   gate.update(dt)  gate.reset()  gate.again() (after you fell)  gate.beaten()
import * as THREE from 'three';
import { VESPER_PLACE as AT, VESPER_LOOK, VESPER_LOOT } from '../data/vesperlock.js';

const [DX, DZ] = AT.door, sat = x => Math.max(0, Math.min(1, x)), GEO = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
// the sole of a small shoe, drawn from two soft ovals and a heel. lit 0 = old brass, 1 = mint light; a = how much of it is there
const SOLE = `varying vec2 q; varying float vL,vA,vS; uniform float t,low; uniform vec3 mint,b0,b1,b2,ink;
  float ov(vec2 p,vec2 r){float k=length(p/r);return (k-1.)*min(r.x,r.y);} float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){ vec2 p=(q-.5)*vec2(2.,2.); p.x*=vS; float toe=ov(p-vec2(-.02,.30),vec2(.27,.38)), arch=ov(p-vec2(.03,-.10),vec2(.17,.36)), heel=ov(p-vec2(.02,-.52),vec2(.20,.21)); float d=min(toe,min(arch,heel));
    // two raised bars across the sole and a nail in the heel, so it reads as a shoe
    float bars=smoothstep(.045,.02,abs(abs(p.y-.30)-.12))*step(d,-.05), nail=smoothstep(.05,.03,length(p-vec2(.02,-.52)));
    float on=smoothstep(.012,-.012,d), rim=smoothstep(-.085,-.03,d), shade=smoothstep(.09,.0,d); float up=dot(normalize(p+.0001),vec2(-.45,.75));
    vec3 brass=mix(b0,b1,.45+.35*n(p*6.+vL)+.25*up); brass=mix(brass,b2,rim*smoothstep(-.2,.9,up)); brass=mix(brass,b0*.6,max(bars,nail)*.75); brass=mix(brass,b0*.5,rim*smoothstep(.1,-.9,up)*.7);
    float beat=.86+.14*sin(t*3.+vL*2.); vec3 glow=mix(mint*.8,vec3(.8,1.5,1.35),smoothstep(-.02,-.16,d))*beat; glow=mix(glow,mint*.45,max(bars,nail)*.7);
    float L=clamp(vL,0.,1.); vec3 c=mix(ink,mix(brass,glow,L),on); float halo=L*smoothstep(.55,.0,d)*.42; c=mix(mix(mint,c,step(d,.09)),c,step(L,.01)); float a=max(max(on,shade*.55),halo)*vA*low; if(a<.01) discard; gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
  }`;
function soles(n) {
  const c = v => new THREE.Color(v), B = VESPER_LOOK.brass, geo = GEO.clone(), lit = new THREE.InstancedBufferAttribute(new Float32Array(n), 1), alpha = new THREE.InstancedBufferAttribute(new Float32Array(n).fill(1), 1), side = new THREE.InstancedBufferAttribute(new Float32Array(n).map((_, i) => i % 2 ? 1 : -1), 1);
  geo.setAttribute('lit', lit); geo.setAttribute('alpha', alpha); geo.setAttribute('side', side);
  const m = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, low: { value: 1 }, mint: { value: new THREE.Color(...VESPER_LOOK.glass.mint) }, b0: { value: c(B[0]) }, b1: { value: c(B[2]) }, b2: { value: c(B[3]).multiplyScalar(1.15) }, ink: { value: c('#24102c') } },
    vertexShader: 'attribute float lit,alpha,side; varying vec2 q; varying float vL,vA,vS; void main(){ q=uv; vL=lit; vA=alpha; vS=side; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: SOLE }), n);
  m.frustumCulled = false; m.renderOrder = 2; m.userData.painted = true; const o = new THREE.Object3D();
  return { m, lit, alpha, put(i, x, y, z, size, turn) { o.position.set(x, y, z); o.rotation.set(0, turn, 0); o.scale.set(size * .92, 1, size * 1.0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.instanceMatrix.needsUpdate = true; } };
}

// grass that somebody trod down here every evening: a soft hollow under each foot, bent blades at its edge
const HOLLOW = `varying vec2 q; varying float vS; uniform float low; float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){ vec2 p=(q-.5)*2.; p.y*=1.05; float g=atan(p.x,p.y), r=length(p)+.26*(n(vec2(g*2.4+9.,vS))-.5)+.13*(n(vec2(g*11.+30.,vS))-.5); if(r>1.) discard; float blades=n(vec2(p.x*22.+p.y*4.,p.y*5.+vS)), clump=n(p*3.6+vS);
    vec3 earth=mix(vec3(.12,.075,.07),vec3(.33,.20,.095),smoothstep(.25,.85,clump+.25*blades)), bent=mix(vec3(.02,.13,.095),vec3(.13,.34,.13),blades); float core=smoothstep(.62,.18,r+.25*(blades-.5)); vec3 c=mix(bent,earth,core); c*=mix(1.,.62,smoothstep(.15,-.75,p.y)*core); float a=smoothstep(1.,.45,r+.2*(blades-.5))*.74*low; gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
  }`;
function hollows(n) {
  const geo = GEO.clone(); geo.setAttribute('side', new THREE.InstancedBufferAttribute(new Float32Array(n).map((_, i) => 3 + i * 7.3), 1));
  const m = new THREE.InstancedMesh(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { low: { value: 1 } }, vertexShader: 'attribute float side; varying vec2 q; varying float vS; void main(){ q=uv; vS=side; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: HOLLOW }), n); m.frustumCulled = false; m.renderOrder = 1; m.userData.painted = true; return m;
}

export function shutGate(env, state) {
  const { scene, player, st, sfx, circles, toast } = env, scenes = env.bossScene, door = scenes.door, Y = .05;
  // the prints lead away from the sill: toes to the south. Beaten: they have turned around
  const marks = soles(6), trail = soles(14), glow = [0, 0, 0], want = [0, 0, 0]; let done = 0, home = false, busy = false, t = 0, walked = 0, steps = 0, last = null, inScene = false, open = 1, reach = 0;
  const worn = hollows(6), spotAt = new THREE.Object3D();
  scene.add(marks.m, trail.m, worn); trail.alpha.array.fill(0); const born = new Float32Array(14).fill(-9);
  const wins = () => env.hero()?.worldBosses?.vesperlock || 0;
  const spot = p => [DX + p.side, DZ + p.at];
  function lay() { AT.prints.forEach((p, i) => { const [x, z] = spot(p), a = home ? Math.PI + p.turn : p.turn, c = Math.cos(a), s = Math.sin(a), wide = p.size * .34, gap = p.size * .42; for (const j of [0, 1]) { const k = j ? 1 : -1, f = k * gap; marks.put(i * 2 + j, x + k * wide * c + f * s, Y, z - k * wide * s + f * c, p.size, a + Math.PI); spotAt.position.set(x + k * wide * c + f * s, Y - .012, z - k * wide * s + f * c); spotAt.rotation.set(0, a, 0); spotAt.scale.set(p.size * 1.35, 1, p.size * 1.75); spotAt.updateMatrix(); worn.setMatrixAt(i * 2 + j, spotAt.matrix); } }); worn.instanceMatrix.needsUpdate = true; }
  // solid while it stands: the two pillars and the leaves between them
  const blocks = [-3.4, -2.5, -1.6, -.7, .2, 1.1, 2, 2.9, 3.6].map(x => ({ x: DX + x, z: DZ - .25, r: .85 })); let solid = false;
  function wall(on) { if (on === solid) return; solid = on; if (on) circles.push(...blocks); else for (const b of blocks) { const i = circles.indexOf(b); if (i >= 0) circles.splice(i, 1); } }
  const shut = () => { door.show(true); door.leaves(true); door.sink(0); door.open(0); door.ready(done === 3 && !home); wall(true); };
  door.tracks = { glow(i) { want[i] = 1; }, home() { home = true; done = 3; want.fill(1); lay(); wall(true); },
    keep() { const was = [done, home, [...glow], [...want], t, open, solid, inScene]; return () => { [done, home] = was; was[2].forEach((v, i) => { glow[i] = v; want[i] = was[3][i]; }); [t, open] = [was[4], was[5]]; inScene = was[7]; lay(); wall(was[6]); }; } };   // keep: SCENE VIEWER, puts the prints back to this moment
  function dark(sound) { if (done && sound) sfx('printsOut'); done = 0; want.fill(0); door.ready(false); }
  function reset() { busy = false; home = wins() > 0 && !VESPER_LOOT.again; done = home ? 3 : 0; want.fill(home ? 1 : 0); glow.fill(home ? 1 : 0); born.fill(-9); shut(); lay(); }
  function again() { busy = false; done = 3; want.fill(1); inScene = false; shut(); }
  let test = new URLSearchParams(location.search).get('bossTest') === 'vesperlock';   // the test link: he is up at once
  const range = (x, z) => Math.hypot(player.position.x - x, player.position.z - z);
  function update(dt) {
    t += dt; const far = range(DX, DZ), G = env.boss(), his = G?.type === 'vesperlock'; state.shut = his; if (his) { inScene = true; wall(false); }
    const near = far < 46; if (!inScene) door.show(near); marks.m.visible = trail.m.visible = worn.visible = near; if (!near) return;
    if (test && !G && !scenes.active) { test = false; scenes.wake(); return; }
    if (inScene && !G && !scenes.active) { inScene = false; busy = false; if (home) shut(); }
    if (!home && !his && !scenes.active && !busy && !st.dead) {
      if (done && far > AT.forget) dark(true);
      if (!env.enemies.some(e => !e.dead && !e.calm)) {
        const on = AT.prints.findIndex(p => range(...spot(p)) < AT.step * (p.at < 5 ? 1.05 : 1));
        if (on >= 0 && on !== last) {
          if (on === done) { want[done] = 1; sfx('footBell' + done); done++; if (done === 3) { door.ready(true); sfx('doorReady'); walked = 0; } }
          else if (on > done && done > 0 || on > done) { if (done) dark(true); }
        }
        last = on;
        if (done === 3 && !st.jump && !st.dodge && range(DX, DZ) < AT.sill) { busy = true; sfx('latch'); scenes.openDoor(() => scenes.wake()); }
      }
    }
    // somebody small walks behind you, all the way to the door
    const h = player.position; if (done === 3 && !home && !his && !scenes.active) { const m = lastPos ? Math.hypot(h.x - lastPos[0], h.z - lastPos[1]) : 0; walked += Math.min(m, .5); path.push([h.x, h.z]); if (path.length > 90) path.shift(); if (walked > .46 && path.length > 24) { walked = 0; const a = path[path.length - 24], b = path[path.length - 18], ang = Math.atan2(b[0] - a[0], b[1] - a[1]), k = steps % 2 ? 1 : -1, i = steps++ % 14; trail.put(i, a[0] + Math.cos(ang) * k * .13, Y + .01, a[1] - Math.sin(ang) * k * .13, .34, ang); born[i] = t; sfx('smallStep'); } } else path.length = 0;
    lastPos = [h.x, h.z];
    for (let i = 0; i < 14; i++) { const u = t - born[i]; trail.alpha.array[i] = u < 0 || u > 5 ? 0 : sat(u * 6) * sat((5 - u) / 2); trail.lit.array[i] = 1; trail.m.geometry.attributes.side.array[i] = i % 2 ? 1 : -1; } trail.alpha.needsUpdate = trail.lit.needsUpdate = true; trail.m.visible = t - Math.max(...born) < 5;
    for (let i = 0; i < 3; i++) { glow[i] += Math.sign(want[i] - glow[i]) * Math.min(Math.abs(want[i] - glow[i]), dt * 2.6); marks.lit.array[i * 2] = marks.lit.array[i * 2 + 1] = glow[i]; } marks.lit.needsUpdate = true;
    open += ((his && !scenes.active ? .35 : 1) - open) * Math.min(1, dt * 2); marks.m.material.uniforms.low.value = open; worn.material.uniforms.low.value = Math.max(0, (open - .35) / .65); marks.m.material.uniforms.t.value = trail.m.material.uniforms.t.value = t;
  }
  let lastPos = null; const path = [];
  lay(); reset();
  return { update, reset, again, get lit() { return done; }, get home() { return home; } };
}
