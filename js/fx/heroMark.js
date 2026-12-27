// THE HERO'S MARK: what makes him easy to find in a pile. What covers him gives way to him: his own body, in his own full paint,
// after everything else in the picture, so no bar, flash or bubble lies on him.
// NO CIRCLE AND NO GLOWING LINE around him or a friend (the owner, Dec 27): both made the world look like a game board. Don't add them back.
// Nothing that covers him is made see-through or changed: he is drawn after it, with the stencil keeping track of where he is.
//   const mark = createHeroMark({ scene, bit });   mark.update({ body, k, cover, far, late }, dt)   mark.hide()
//   far = meters to the camera, late = false: his body is drawn before the effects, as always
// bit = 0 for your hero, 1 for a friend's (each needs a stencil bit of his own). Numbers: js/data/heroMark.js
import * as T from 'three';
import { HERO_MARK as M } from '../data/heroMark.js';
import { NEW } from '../data/newLooks.js';
import { skinOlMat } from '../core.js';

const NEARER = .14;   // meters he is moved toward the camera while we ask "is he covered": blades of grass and his own boots don't count
const NOISE = `float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
      float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}`;

export function createHeroMark({ scene, bit = 0, order = 900 }) {
  const HID = 1 << bit, u = { hmCover: { value: 0 } };
  const nearer = `{ vec4 hmP=projectionMatrix*vec4(mvPosition.xyz+normalize(-mvPosition.xyz)*${NEARER.toFixed(3)},1.); gl_Position.z=hmP.z/hmP.w*gl_Position.w; }`;
  const blind = { colorWrite: false, transparent: true, fog: false, side: T.DoubleSide, forceSinglePass: true, stencilWrite: true, stencilRef: HID, stencilFuncMask: HID };

  // 1a. where something else is in front of him: note it
  const open = new T.MeshBasicMaterial({ ...blind, depthWrite: false, depthFunc: T.GreaterDepth, stencilWriteMask: HID, stencilZPass: T.ReplaceStencilOp });
  open.onBeforeCompile = sh => { sh.uniforms.hmCover = u.hmCover; sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' + nearer);
    sh.fragmentShader = 'uniform float hmCover;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=hmCover)discard;'); };
  open.customProgramCacheKey = () => 'heroMarkOpen';
  // 1b. and push the depth there all the way back, so his whole body fits in, legs and thin parts too
  const back = new T.MeshBasicMaterial({ ...blind, depthWrite: true, depthFunc: T.AlwaysDepth, stencilWriteMask: 0, stencilFunc: T.EqualStencilFunc });
  back.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z=gl_Position.w*.99999;'); };
  back.customProgramCacheKey = () => 'heroMarkBack';

  // ---------- his body ----------
  let body = null, key = '', wait = 0, extra = [], own = [], last = false;
  const solid = o => o.isMesh && !o.isInstancedMesh && !o.userData.ol && !o.userData.wfx && !o.userData.rareFx && !Array.isArray(o.material) && (o.material?.isMeshToonMaterial || o.material?.isMeshStandardMaterial) && !o.material.transparent;
  const none = T.Object3D.prototype.onBeforeRender;
  const ownInk = skinOlMat.clone(); ownInk.onBeforeCompile = skinOlMat.onBeforeCompile;   // everybody shares one ink line; while he is dressed he has his own
  // "last" = his paints count as see-through while the picture is sorted, so he comes after every effect. They stay solid: nothing blends.
  const turned = [], pre = scene.onBeforeRender, post = scene.onAfterRender;
  scene.onBeforeRender = function (...a) { pre.apply(this, a); if (!last) return; for (const o of own) { const m = o.material; if (!m || m.transparent || m.isShaderMaterial) continue; turned.push(m, m.forceSinglePass, m.blending); m.transparent = m.forceSinglePass = true; m.blending = T.NoBlending; } };
  scene.onAfterRender = function (...a) { for (let i = 0; i < turned.length; i += 3) { turned[i].transparent = false; turned[i].forceSinglePass = turned[i + 1]; turned[i].blending = turned[i + 2]; } turned.length = 0; post.apply(this, a); };
  function drop() { for (const o of extra) o.removeFromParent(); for (const o of own) { o.renderOrder = o.userData.hmWas || 0; if (o.material === ownInk) o.material = skinOlMat; } if (body) body.scale.setScalar(1); extra = []; own = []; body = null; key = ''; last = false; }
  function twin(o, paint, at) {
    const ud = o.userData; o.userData = {}; const m = o.clone(false); o.userData = ud;   // clone() copies the notes as text
    m.material = paint; m.userData = { ol: true, heroMark: true }; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; m.renderOrder = at; m.raycast = () => {}; m.onBeforeRender = m.onAfterRender = none;
    if (o.isSkinnedMesh) m.bind(o.skeleton, o.bindMatrix); o.parent.add(m); extra.push(m); return m;
  }
  function dress(b) {
    const all = [], ink = []; b.traverse(o => { if (o.userData.heroMark) return; if (solid(o)) all.push(o); else if (o.isMesh && o.userData.ol && !o.userData.shine && !o.userData.wfx && o.visible && !o.material?.transparent) ink.push(o); });
    const now = all.map(o => o.uuid).join() + '|' + ink.length; if (b === body && now === key && extra.every(o => o.parent)) return;
    drop(); body = b; key = now;
    // only his body shows through: a weapon hanging at his feet would spoil his shape
    for (const o of all) if (o.isSkinnedMesh) { twin(o, open, order + 1); twin(o, back, order + 2); }
    for (const o of [...all, ...ink]) { o.userData.hmWas = o.renderOrder; o.renderOrder = order + (all.includes(o) ? 3 : 4); if (o.material === skinOlMat) o.material = ownInk; own.push(o); }
  }
  return {
    // k = how much of a mark he needs, cover = how much something stands in front of him (both 0 to 1)
    update({ body: b, k, cover, far = 16, late = true }, dt = 0) {
      const on = !!b && (k > .02 || cover > .02);
      last = on && late; open.transparent = back.transparent = late;   // the room for his body is always made just before it, in the same list
      if (!on) { for (const o of extra) o.visible = false; if (body) body.scale.setScalar(1); if (own.length && !b) drop(); return; }
      if (b !== body || (wait -= dt) <= 0) { wait = .4; dress(b); }
      const F = M.far, off = Math.max(1, far / F.from); u.hmCover.value = cover;
      b.scale.setScalar(NEW.smallFixes ? 1 /* the owner: growing in a crowd looks like a bug. Kept for a buff one day (docs/NEXT_PLAN.md) */ : 1 + (Math.min(F.body, off) - 1) * Math.min(1, k * 1.2));
      for (const o of extra) o.visible = cover > .02;
    },
    hide() { drop(); },
    get draws() { return extra.filter(o => o.visible).length; }, get parts() { return extra.length; },
  };
}
