// THE SOFT DARK SHADOW under a hero's feet, yours and a friend's: one small flat picture each, no light and no shadow map, so it costs next to nothing.
// It lies on the ground, follows slopes (js/land/lift.js) and stays there when he jumps, a little smaller and fainter the higher he is.
// It took the place of the circle the owner had removed on Dec 27, 2026. Numbers: HERO_SHADOW in js/data/heroMark.js
import * as THREE from 'three';
import { HERO_SHADOW as S } from '../data/heroMark.js';
import { airOver } from '../land/lift.js';
import { scene } from '../core.js';
import { groundY } from '../world.js';
import { coop } from '../coop/state.js';   // CO-OP
import { G, heroModel, player, st, stage } from './index.js';

export const heroShadow = { warm: false };   // warm: drawn once behind the loading screen (js/game/warmFight.js)
const shape = new THREE.PlaneGeometry(1, 1, 6, 6).rotateX(-Math.PI / 2);   // some corners, so it can bend over a slope
function create(name) {
  const paint = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { col: { value: new THREE.Color(S.color) }, a: { value: S.dark } },
    vertexShader: 'varying vec2 p;void main(){p=position.xz*2.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 p;uniform vec3 col;uniform float a;void main(){float k=1.-smoothstep(.12,1.,length(p));gl_FragColor=vec4(col,a*k);\n#include <colorspace_fragment>\n}' });
  const root = new THREE.Group(), m = new THREE.Mesh(shape, paint); root.name = name; root.visible = false; root.add(m);
  m.renderOrder = .5; m.raycast = () => {}; m.userData.ol = m.userData.painted = true; m.scale.set(S.wide, 1, S.long); scene.add(root);
  return (on, p, yaw, up = 0) => {
    root.visible = on; if (!on) return; const k = Math.min(1, Math.max(0, up) / S.up.gone); root.visible = k < 1 || heroShadow.warm;
    root.position.set(p.x, groundY(p.x, p.z) + .05, p.z); root.rotation.y = yaw; root.scale.setScalar(1 - (1 - S.up.small) * k); paint.uniforms.a.value = S.dark * (1 - k);
  };
}
const mine = create('heroShadow'), friend = coop.on ? create('friendShadow') : null;
const height = p => p.y - groundY(p.x, p.z);
// once a frame, after the camera
export function updateHeroShadow() {
  const p = player.position, w = heroShadow.warm;
  mine(w || !!G.hero && !G.showcase && !stage.on && !st.dead && player.visible && heroModel.body?.visible !== false, p, player.rotation.y, Math.max(height(p), airOver(p.x, p.z)));
  if (friend) { const r = coop.friendBody?.()?.parent, f = coop.friend; friend(!!r && !!f && !f.dead && r.visible && !stage.on, r?.position || p, r?.rotation.y || 0, r ? height(r.position) : 0); }
}
