// CO-OP LOOKS: the friend's hero (same model and animations as yours), the name over their head, and what a hero who is
// down looks like: lying in a pool that suits the land, with a soul light floating above so friends can find them.
import * as THREE from 'three';
import { createHero } from '../heroModel.js';
import { NEW } from '../data/newLooks.js';
import { HERO_MARK } from '../data/heroMark.js';
import { COOP } from '../data/coop.js';

// a hero who is down lies on their back, head to the left of the screen (straight up it looks like standing); x, z = from the feet to the middle of the body
export const LYING = { x: -.84, z: -.33, turn: [-Math.PI / 2, 0, 1.2] };
const flat = g => g.rotateX(-Math.PI / 2);

// The pool, ripples, soul light and the ring that fills while someone raises you. colors = COOP.down[zone].
export function createDownLook({ scene, glowTex, groundY, colors }) {
  const root = new THREE.Group(); root.visible = false; root.userData.coop = root.userData.company = true; scene.add(root);
  const add = (color, opacity, extra = {}) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false, ...extra });
  const pool = new THREE.Mesh(flat(new THREE.CircleGeometry(1.55, 48)), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { col: { value: new THREE.Color(colors.pool) }, rim: { value: new THREE.Color(colors.ring) }, t: { value: 0 }, a: { value: 0 } },
    vertexShader: 'varying vec2 p;void main(){p=position.xz/1.55;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 p;uniform vec3 col,rim;uniform float t,a;void main(){float ang=atan(p.y,p.x),r=length(p)*(1.+.05*sin(ang*5.+t*.8)+.035*sin(ang*9.-t*1.1));float w=.5+.5*sin(r*15.-t*2.4);float edge=smoothstep(.8,.93,r)*(1.-smoothstep(.93,1.,r));float body=1.-smoothstep(.9,1.,r);gl_FragColor=vec4(mix(col,rim,edge*.9+w*.16),a*(body*.62+edge*.5));}' }));
  pool.renderOrder = 1;
  const ripples = [0, 1].map(() => { const m = new THREE.Mesh(flat(new THREE.RingGeometry(.93, 1, 64)), add(colors.ring, 0, { blending: THREE.AdditiveBlending })); root.add(m); return m; });
  const fill = new THREE.Mesh(flat(new THREE.RingGeometry(1.7, 1.95, 72)), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { k: { value: 0 }, col: { value: new THREE.Color(colors.core) } },
    vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 p;uniform float k;uniform vec3 col;void main(){float a=fract(atan(p.x,-p.y)/6.28318+1.);gl_FragColor=vec4(col,a<k?.95:.16);}' }));
  fill.renderOrder = 2; fill.visible = false;
  const sprite = (color, size, opacity) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(size); root.add(s); return s; };
  const halo = sprite(colors.soul, 1.5, .6), core = sprite(colors.core, .55, .95), motes = [0, 1, 2, 3].map(() => sprite(colors.soul, .22, .7));
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.05, .3, 5, 14, 1, true).translate(0, 2.5, 0), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { col: { value: new THREE.Color(colors.soul) }, a: { value: .3 } },
    vertexShader: 'varying float h;void main(){h=position.y/5.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 col;uniform float a;varying float h;void main(){gl_FragColor=vec4(col,a*pow(1.-h,1.6));}' }));
  root.add(pool, fill, beam);
  let t = 0;
  return {
    show(on) { root.visible = on; t = 0; fill.visible = false; },
    progress(k) { fill.visible = k > 0; fill.material.uniforms.k.value = k; },
    update(dt, x, z) {
      if (!root.visible) return; t += dt; const y = groundY(x, z), up = Math.min(1, t * 2);
      root.position.set(x, y, z); pool.position.y = .05; fill.position.y = .08;
      pool.material.uniforms.t.value = t; pool.material.uniforms.a.value = up;
      ripples.forEach((m, i) => { const k = (t * .4 + i * .5) % 1; m.position.y = .06; m.scale.setScalar(.6 + k * 1.7); m.material.opacity = .5 * (1 - k) * up; });
      const h = 1.55 + Math.sin(t * 1.8) * .14, pulse = .5 + .5 * Math.sin(t * 3);
      core.position.y = halo.position.y = h; halo.material.opacity = (.42 + .25 * pulse) * up; core.material.opacity = .95 * up; beam.material.uniforms.a.value = (.22 + .1 * pulse) * up;
      motes.forEach((s, i) => { const k = (t * .35 + i * .25) % 1, a = i * 1.7 + t; s.position.set(Math.cos(a) * .55 * (1 - k), .3 + k * 1.3, Math.sin(a) * .55 * (1 - k)); s.material.opacity = .8 * Math.sin(k * Math.PI) * up; });
    },
  };
}

export function createFriendView({ scene, glowTex, groundY, colors }) {
  const root = new THREE.Group(); root.name = 'friend'; root.visible = false; scene.add(root);
  const ring = new THREE.Mesh(flat(new THREE.RingGeometry(.58, .7, 40)), new THREE.MeshBasicMaterial({ color: NEW.heroMark ? HERO_MARK.friend.foot : '#ffb27a', transparent: true, opacity: .6, depthWrite: false }));
  ring.position.y = .04; ring.userData.keep = true; root.add(ring);
  const model = createHero(root), down = createDownLook({ scene, glowTex, groundY, colors });

  // name and health over the head (its own group, so it stays upright when the hero lies down)
  const head = new THREE.Group(); head.visible = false; head.userData.company = true; scene.add(head);
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true })); tag.scale.set(3, .75, 1); tag.position.y = .33; tag.renderOrder = 12;
  const bar = (color, order) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ color, depthTest: false })); s.scale.set(1.2, .1, 1); s.renderOrder = order; return s; };
  const back = bar('#1a1024', 10), front = bar('#57d6c8', 11); back.scale.set(1.26, .16, 1); front.center.set(0, .5); front.position.x = -.6;
  head.add(back, front, tag);
  let shown = '', lines = [];
  function write(top, bottom, color) {
    const key = top + '|' + bottom; if (key === shown) return; shown = key; lines = [top, bottom];
    g.clearRect(0, 0, 512, 128); g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = '#1c1030'; g.fillStyle = color;
    g.font = 'bold 44px Fraunces, Georgia, serif'; g.lineWidth = 9; g.strokeText(top, 256, bottom ? 48 : 84); g.fillText(top, 256, bottom ? 48 : 84);
    if (bottom) { g.font = 'bold 34px Nunito, Arial, sans-serif'; g.lineWidth = 8; g.fillStyle = '#fff4e2'; g.strokeText(bottom, 256, 98); g.fillText(bottom, 256, 98); }
    tex.needsUpdate = true;
  }
  let t = 0;
  return {
    root, model,
    show(on) { root.visible = head.visible = on; if (!on) down.show(false); },
    // f = the friend ({ name, x, y, z, rot, walk, spin, swing, dodge, dead, hp, max, speed, raising })
    update(f, dt) {
      t += dt; root.position.set(f.x, f.y, f.z);
      if (f.dead !== this.dead) { this.dead = f.dead; down.show(!!f.dead); model.paused = !!f.dead; }
      if (f.dead) { root.rotation.set(...LYING.turn); root.position.y = groundY(f.x, f.z) + .22; down.progress(f.raising || 0); down.update(dt, f.x + LYING.x, f.z + LYING.z); }
      else root.rotation.set(f.dodge ? .5 : 0, f.rot, 0);
      ring.visible = !f.dead;
      model.update(dt, { walking: f.walk && !f.dead, speed: f.speed, swing: f.swing, spin: f.spin && !f.dead ? .2 : 0 });
      head.position.set(f.dead ? f.x + LYING.x : f.x, (f.dead ? groundY(f.x, f.z) + 2.5 : f.y + 2.35), f.dead ? f.z + LYING.z : f.z);
      back.visible = front.visible = !f.dead; front.scale.x = Math.max(.001, 1.2 * Math.max(0, f.hp / f.max));
      if (f.dead) write(f.name + ' is down', f.raising ? 'Hold still…' : 'Click to raise', COOP.tagDown); else write(f.name, f.menu ? 'in a menu' : '', COOP.tag);
    },
  };
}
