// THE DROWNED CAPTAIN'S PROPS: things in his fight that are part of the world, not just effects.
//  - barnacle columns (real colliders: they block you, enemies and the tide wave). The new Captain has giant candles instead (js/boss/captainCandles.js)
//  - his thrown anchor on a chain
//  - the phase 3 flood water
// Rules live in js/boss/drownedCaptain.js.
import * as THREE from 'three';
import { NEW } from '../data/newLooks.js';
import { toonOf, outline } from '../core.js';
import { createCandles } from './captainCandles.js';   // NEWCAPTAIN
import { LOOK } from '../data/captainOwn.js';

const toon = c => toonOf(new THREE.MeshStandardMaterial({ color: c, roughness: .85 }));
const MAT = {
  base: toon('#414264'), trim: toon('#b5a6a3'), shaft: toon('#9089a0'), top: toon('#7d7892'),
  barnacle: toon('#d9e6df'), weed: new THREE.MeshStandardMaterial({ color: '#2f8f6a', roughness: 1, side: THREE.DoubleSide }),
  link: toon('#3d4250'), ring: toon('#5a4a48'),
};
const GEO = {
  base: new THREE.CylinderGeometry(.95, 1.02, .38, 10).translate(0, .19, 0),
  trim: new THREE.CylinderGeometry(.84, .86, .2, 10).translate(0, .48, 0),
  shaft: new THREE.CylinderGeometry(.62, .68, 2.3, 10).translate(0, 1.73, 0),
  top: new THREE.CylinderGeometry(.35, .62, .5, 7).translate(0, 3.1, 0),
  barnacle: new THREE.SphereGeometry(.11, 6, 4),
  weed: new THREE.PlaneGeometry(.18, .9).translate(0, .45, 0),
  link: new THREE.TorusGeometry(.09, .03, 5, 8),
  ring: new THREE.TorusGeometry(.12, .030, 5, 10).scale(.60, 1, 1).rotateX(Math.PI / 2),          // NEWCAPTAIN: long links, one flat, one upright
};

export function captainProps({ scene, groundY, circles, burst, sfx, makeAnchor, eye, hero }) {
  const columns = [], candles = NEW.newCaptain ? createCandles({ scene, groundY, burst, sfx, eye, hero }) : null, MELT = candles ? LOOK.candle.melt : .5;          // MELT = the end of its life, no wall anymore

  // ---------- barnacle columns ----------
  function column(x, z, r, rise) {
    if (candles) { const c = { x, z, r: .85, t: 0, rise, life: Infinity, gone: false, collider: { x, z, r: .85 } }; candles.make(c); circles.push(c.collider); columns.push(c); return c; }
    const g = new THREE.Group();
    for (const k of ['base', 'trim', 'shaft', 'top']) { const m = new THREE.Mesh(GEO[k], MAT[k]); m.castShadow = true; g.add(m); }
    g.children[3].rotation.y = Math.random() * 6;
    for (let i = 0; i < 14; i++) {
      const b = new THREE.Mesh(GEO.barnacle, MAT.barnacle), a = Math.random() * 6.28, y = .6 + Math.random() * 1.9;
      b.position.set(Math.sin(a) * .64, y, Math.cos(a) * .64); b.scale.set(1, .6 + Math.random() * .6, 1); g.add(b);
    }
    for (let i = 0; i < 6; i++) {
      const w = new THREE.Mesh(GEO.weed, MAT.weed), a = i / 6 * 6.28 + Math.random();
      w.position.set(Math.sin(a) * .7, .5 + Math.random() * .5, Math.cos(a) * .7); w.rotation.set(.15, a, .2); g.add(w);
    }
    outline(g, .03);
    g.scale.setScalar(r / .7);
    g.position.set(x, groundY(x, z) - 3.6 * (r / .7), z); g.rotation.y = Math.random() * 6;
    scene.add(g);
    const c = { x, z, r, g, t: 0, rise, life: Infinity, gone: false, collider: { x, z, r } };
    circles.push(c.collider);
    burst(x, .4, z, new THREE.Color(.5, 1.6, 1.4), 14); sfx('land');
    columns.push(c); return c;
  }
  function crumble(c, dx, dz) {          // dx, dz = which way the blow goes
    if (c.gone) return; c.gone = true; c.life = c.t + (candles ? 1.1 + MELT : .5); if (candles) candles.fell(c, dx ?? Math.random() - .5, dz ?? Math.random() - .5);
    const i = circles.indexOf(c.collider); if (i >= 0) circles.splice(i, 1);
    if (!candles) burst(c.x, 1.2, c.z, new THREE.Color(.9, .9, 1), 18); sfx('shatter');
  }

  // ---------- thrown anchor + chain ----------
  let thrown = null;
  function throwAnchor() {
    if (NEW.newCaptain && thrown?.a.userData.stand && makeAnchor.real?.()) { scene.remove(thrown.a, thrown.links); thrown.links.dispose(); thrown = null; }          // NEWCAPTAIN: under the loading screen he isn't there yet, so a stand-in was made
    if (!thrown) {
      const a = makeAnchor(); a.scale.setScalar(1.6);
      const links = new THREE.InstancedMesh(NEW.newCaptain ? GEO.ring : GEO.link, NEW.newCaptain ? MAT.ring : MAT.link, 40); links.frustumCulled = false;
      scene.add(a, links); thrown = { a, links, pose: new THREE.Object3D() };
    }
    thrown.a.visible = thrown.links.visible = true; return thrown;
  }
  // put the anchor at p (with a spin while flying) and run the chain from the hand to it
  function placeAnchor(hand, p, spin) {
    const T = throwAnchor(), { a, links, pose } = T;
    a.position.copy(p); a.rotation.set(spin ? spin : Math.PI, spin * .7, spin ? 0 : .3);
    const n = links.count, d = hand.distanceTo(p), sag = Math.min(1.2, d * .08);
    for (let i = 0; i < n; i++) {
      const k = (i + .5) / n;
      pose.position.lerpVectors(hand, p, k); pose.position.y -= sag * 4 * k * (1 - k);
      pose.rotation.set(0, Math.atan2(p.x - hand.x, p.z - hand.z), i % 2 ? Math.PI / 2 : 0, 'YXZ');
      pose.scale.setScalar(d / n / .13 > 1.6 ? 1.6 : 1);
      pose.updateMatrix(); links.setMatrixAt(i, pose.matrix);
    }
    links.instanceMatrix.needsUpdate = true;
  }
  function stowAnchor() { if (thrown) thrown.a.visible = thrown.links.visible = false; }

  // ---------- flood water ----------
  let flood = null;
  function startFlood(half, rise) {
    if (flood) return;
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { t: { value: 0 }, alpha: { value: 0 }, deep: { value: new THREE.Color(.03, .3, .32) }, foam: { value: new THREE.Color(.45, .85, .8) } },
      vertexShader: `varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 p; uniform float t,alpha; uniform vec3 deep,foam;
        void main(){
          float w=sin(p.x*.9+t*1.7)*sin(p.y*.8-t*1.3)+.6*sin((p.x+p.y)*1.7-t*2.4)+.4*sin(p.x*3.1-p.y*2.3+t*3.);
          float v=w*.25+.5, lines=smoothstep(.86,.93,v)*(1.-smoothstep(.96,1.,v));
          vec3 col=mix(deep,foam,.12+.7*lines);
          gl_FragColor=vec4(col,alpha*(.38+.3*lines));
          #include <colorspace_fragment>
        }`,
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, half * 2, 1, 1).rotateX(-Math.PI / 2), mat);
    m.renderOrder = 1; m.position.set(0, -.2, 0); scene.add(m);
    flood = { m, mat, t: 0, rise, half };
  }
  // SPEED: a column, the chain and the flood, drawn once under the loading screen (js/game/warmFight.js)
  function warm() {
    const n = columns.length, wax = candles?.warm(), c = candles ? { g: new THREE.Group() } : column(0, 0, .7, 1); columns.length = n; const i = circles.indexOf(c.collider); if (i >= 0) circles.splice(i, 1);
    c.g.position.set(0, -60, 0); throwAnchor(); thrown.a.position.set(0, -60, 0); const l = thrown.links; l.setMatrixAt(0, new THREE.Matrix4().makeTranslation(0, -60, 0)); l.instanceMatrix.needsUpdate = true;
    startFlood(1, 1); flood.m.position.y = -60; for (const o of [c.g, thrown.a, flood.m]) o.traverse(m => { m.frustumCulled = false; });
    return () => { wax?.(); scene.remove(c.g); stowAnchor(); thrown.a.traverse(m => { m.frustumCulled = true; }); stopFlood(); };
  }
  function stopFlood() { if (!flood) return; scene.remove(flood.m); flood.m.geometry.dispose(); flood.mat.dispose(); flood = null; }
  const inFlood = (x, z) => !!flood && flood.t > flood.rise * .5 && Math.abs(x) < flood.half && Math.abs(z) < flood.half;

  function update(dt) {
    for (let i = columns.length - 1; i >= 0; i--) {
      const c = columns[i]; c.t += dt;
      if (candles) {
        if (!c.gone && c.t >= c.life - MELT) { c.gone = true; candles.out(c); const j = circles.indexOf(c.collider); if (j >= 0) circles.splice(j, 1); }
        candles.giveWay(c, dt); candles.frame(c, dt, c.gone ? Math.max(0, Math.min(1, (c.t - (c.life - MELT)) / MELT)) : 0); if (c.t >= c.life) { candles.drop(c); columns.splice(i, 1); } continue;
      }
      const s = c.r / .7, up = Math.min(1, c.t / c.rise), e = 1 - (1 - up) ** 3;
      let y = groundY(c.x, c.z) - 3.6 * s * (1 - e);
      // time is up: it sinks, and its wall goes with it (the wall used to stay behind, unseen, for the rest of the fight)
      if (!c.gone && c.t >= c.life - .5) { c.gone = true; const j = circles.indexOf(c.collider); if (j >= 0) circles.splice(j, 1); }
      if (c.gone) { const k = Math.min(1, (c.t - (c.life - .5)) / .5); y -= 3.6 * s * k * k; }
      c.g.position.y = y + (up < 1 ? Math.sin(c.t * 60) * .03 : 0);
      if (c.t >= c.life) { scene.remove(c.g); columns.splice(i, 1); }
    }
    if (flood) {
      flood.t += dt; const k = Math.min(1, flood.t / flood.rise);
      flood.m.position.y = -.2 + .34 * k; flood.mat.uniforms.t.value = flood.t; flood.mat.uniforms.alpha.value = k;
    }
  }
  function clear() {
    for (const c of columns) { const i = circles.indexOf(c.collider); if (i >= 0) circles.splice(i, 1); if (candles) candles.drop(c); else scene.remove(c.g); }
    columns.length = 0; stowAnchor(); stopFlood();
  }
  return { column, crumble, columns, candles, makeAnchor, placeAnchor, stowAnchor, startFlood, stopFlood, inFlood, warm, update, clear };
}
