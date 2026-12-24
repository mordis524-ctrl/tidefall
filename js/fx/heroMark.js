// THE HERO'S MARK: what makes him easy to find in a pile. Three things, all of them only as strong as `k` says:
//   1. what covers him gives way to him: his own body, in his own paint, with a thin veil of light where he was covered
//   2. one clean bright line round his whole shape, with a dark one outside it, drawn over everything
//   3. a ring and a pool of light on the ground, which shows through the feet that stand on it
// Nothing that covers him is made see-through or changed: he is drawn after it, with the stencil keeping track of where he is.
//   const mark = createHeroMark({ scene, colors, bit });   mark.update({ body, x, y, z, k, cover }, t)   mark.hide()
//   far = meters to the camera: from far away his lines get thinner
// bit = 0 for your hero, 3 for a friend's (each needs three stencil bits of his own). Numbers: js/data/heroMark.js
import * as T from 'three';
import { HERO_MARK as M } from '../data/heroMark.js';
import { OL_FULL, OL_GLSL } from '../core.js';

const C = c => new T.Color(c);
// Drawn among the solid things (so in a fixed order after them), but still able to blend.
const solidBlend = { transparent: false, blending: T.CustomBlending, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor };
const NEARER = .14;   // meters he is moved toward the camera while we ask "is he covered": blades of grass and his own boots don't count

export function createHeroMark({ scene, colors, bit = 0, order = 900 }) {
  const HID = 1 << bit, SEEN = 2 << bit, LINE = 4 << bit, ALL = HID | SEEN | LINE;
  const u = { hmK: { value: 0 }, hmCover: { value: 0 }, hmW: { value: 0 }, hmT: { value: 0 }, hmVeil: { value: C(colors.veil) } };
  const nearer = d => `#include <project_vertex>
    { vec4 hmP=projectionMatrix*vec4(mvPosition.xyz+normalize(-mvPosition.xyz)*${d.toFixed(3)},1.); gl_Position.z=hmP.z/hmP.w*gl_Position.w; }`;

  // 1a. where something else is in front of him: note it, and open the depth there, so his own body can be drawn
  const open = new T.MeshBasicMaterial({ colorWrite: false, depthFunc: T.GreaterDepth, side: T.DoubleSide, stencilWrite: true, stencilRef: HID, stencilFuncMask: HID, stencilWriteMask: HID, stencilZPass: T.ReplaceStencilOp });
  open.onBeforeCompile = sh => { sh.uniforms.hmCover = u.hmCover; sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', nearer(NEARER));
    sh.fragmentShader = 'uniform float hmCover;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>=hmCover)discard;'); };
  open.customProgramCacheKey = () => 'heroMarkOpen';
  // 1b. after his body: a veil of light on the part that was covered, strongest on the edges
  const veil = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, fog: false, depthWrite: false, ...solidBlend, stencilWrite: true, stencilFunc: T.EqualStencilFunc, stencilRef: HID, stencilFuncMask: HID });
  veil.onBeforeCompile = sh => { sh.uniforms.hmVeil = u.hmVeil; sh.uniforms.hmCover = u.hmCover;
    sh.vertexShader = 'varying vec3 hmN,hmV;\n' + sh.vertexShader.replace('#include <project_vertex>', nearer(NEARER + .03) + '\nhmN=normalize(normalMatrix*objectNormal);hmV=normalize(-mvPosition.xyz);');
    // MeshBasicMaterial has the normal only when it needs it: ask for it
    sh.vertexShader = sh.vertexShader.replace(/#if defined \( USE_ENVMAP \) \|\| defined \( USE_SKINNING \)/, '#if 1');
    sh.fragmentShader = 'varying vec3 hmN,hmV;uniform vec3 hmVeil;uniform float hmCover;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'float hmE=pow(1.-abs(dot(normalize(hmN),normalize(hmV))),2.6);outgoingLight=hmVeil;diffuseColor.a=hmCover*(.02+.22*hmE);\n#include <opaque_fragment>').replace('#include <opaque_fragment>', 'gl_FragColor=vec4(outgoingLight,diffuseColor.a);'); };
  veil.customProgramCacheKey = () => 'heroMarkVeil';
  // 2. the two lines: only where his body is not, whatever stands there
  const line = (color, wide, a, marks) => {
    const m = new T.MeshBasicMaterial({ color: C(color), side: T.BackSide, toneMapped: false, fog: false, depthTest: false, depthWrite: false, ...solidBlend, stencilWrite: true, stencilFunc: T.EqualStencilFunc, stencilRef: 0, stencilFuncMask: ALL, stencilWriteMask: LINE, stencilZPass: marks ? T.InvertStencilOp : T.KeepStencilOp });
    m.onBeforeCompile = sh => { sh.uniforms.olW = { get value() { return OL_FULL * wide * u.hmW.value; } }; sh.uniforms.hmK = u.hmK;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float olW;').replace('#include <project_vertex>', OL_GLSL + nearer(NEARER).replace('#include <project_vertex>', '')).replace(/#if defined \( USE_ENVMAP \) \|\| defined \( USE_SKINNING \)/, '#if 1');
      sh.fragmentShader = 'uniform float hmK;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `gl_FragColor=vec4(outgoingLight,${a.toFixed(2)}*min(1.,hmK*1.6));`); };
    m.customProgramCacheKey = () => 'heroMarkLine' + a; return m;
  };
  const bright = line(colors.line, M.line.bright, 1, true), dark = line(M.ink, M.line.ink, .88, false);

  // 3. the ring and its pool. Two draws: on the ground, and the part hidden behind whoever stands on it
  const R = M.ring.r, size = 2.05, quad = new T.PlaneGeometry(size * 2, size * 2).rotateX(-Math.PI / 2);
  const ringPaint = (through, func, blend) => new T.ShaderMaterial({ depthWrite: false, depthFunc: func, toneMapped: false, ...blend,
    uniforms: { k: u.hmK, t: u.hmT, amount: { value: through }, lamp: { value: through < 1 ? .3 : 1 }, ring: { value: C(colors.ring) }, pool: { value: C(colors.pool) }, hot: { value: C(colors.line) }, ink: { value: C(M.ink) } },
    vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform float k,t,amount,lamp;uniform vec3 ring,pool,hot,ink;
      float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
      float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}
      void main(){
        float R=${R.toFixed(2)}*(.80+.20*k),r=length(p),a=atan(p.x,p.y);vec2 way=p/max(r,.001);
        float brush=n(way*2.3+vec2(t*.10,3.))*.6+n(way*7.)*.4;                      // a line drawn with a wet brush: here thicker, there thinner
        float w=.050+.045*brush,d=abs(r-R-(brush-.5)*.035);
        float core=1.-smoothstep(w*.55,w,d),glow=1.-smoothstep(0.,.30,d),edge=1.-smoothstep(w+.02,w+.085,d);
        // eight petals of light round it, turning slowly
        float s=a*8./6.28318+t*.16,c=fract(s)-.5,big=mod(floor(s),2.),far=R+.27+.07*big,len=.115+.075*big;
        float pet=1.-smoothstep(.55,1.,length(vec2(c*6.28318/8.*r/(.055+.035*big)*(1.+1.1*(r-far)/len),(r-far)/len)));
        float petInk=1.-smoothstep(.9,1.5,length(vec2(c*6.28318/8.*r/(.055+.035*big),(r-far)/len)));
        float light=(1.-smoothstep(.0,R*1.25,r))*.34+(1.-smoothstep(R*.2,R*1.7,r))*.20;
        vec3 col=pool;float al=light*lamp;
        float dk=max(edge*.72,petInk*.5);col=mix(col,ink,dk/max(.001,dk+al*(1.-dk)));al=dk+al*(1.-dk);
        col=mix(col,ring,glow*.8*(1.-dk));al=max(al,glow*.55);
        float li=max(core,pet*.92);col=mix(col,mix(ring,hot,smoothstep(.55,1.,core)*.7+pet*.25)*1.02,li);al=max(al,li);
        gl_FragColor=vec4(col,al*amount*min(1.,k*1.5));
        #include <colorspace_fragment>
      }` });
  const disc = new T.Mesh(quad, ringPaint(1, T.LessEqualDepth, { transparent: true })), under = new T.Mesh(quad, ringPaint(M.ring.through, T.GreaterDepth, solidBlend));
  disc.renderOrder = 1; under.renderOrder = order + 1;   // the first with the other see-through things on the floor (over painted floors), the second before his body
  const ground = new T.Group(); ground.name = 'heroRing'; ground.add(disc, under); ground.visible = false; scene.add(ground);
  for (const m of [disc, under]) { m.frustumCulled = false; m.raycast = () => {}; m.userData.ol = m.userData.painted = true; }

  // ---------- his body ----------
  let body = null, key = '', wait = 0, extra = [], own = [];
  const solid = o => o.isMesh && !o.isInstancedMesh && !o.userData.ol && !o.userData.wfx && !o.userData.rareFx && !Array.isArray(o.material) && (o.material?.isMeshToonMaterial || o.material?.isMeshStandardMaterial) && !o.material.transparent;
  // While his own body is drawn it writes down where he is. Set for just that draw: he shares his paint with others.
  const before = (r, s, c, g, m) => { m.stencilWrite = true; m.stencilRef = SEEN; m.stencilWriteMask = SEEN; m.stencilZPass = T.ReplaceStencilOp; };
  const after = (r, s, c, g, m) => { m.stencilWrite = false; m.stencilRef = 0; m.stencilWriteMask = 255; m.stencilZPass = T.KeepStencilOp; };
  const none = T.Object3D.prototype.onBeforeRender;
  function drop() { for (const o of extra) o.removeFromParent(); for (const o of own) { o.renderOrder = o.userData.hmWas || 0; o.onBeforeRender = none; o.onAfterRender = none; } extra = []; own = []; body = null; key = ''; }
  function twin(o, paint, at, kind) {
    const ud = o.userData; o.userData = {}; const m = o.clone(false); o.userData = ud;   // clone() copies the notes as text
    m.material = paint; m.userData = { ol: true, heroMark: kind }; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; m.renderOrder = at; m.raycast = () => {}; m.onBeforeRender = m.onAfterRender = none;
    if (o.isSkinnedMesh) m.bind(o.skeleton, o.bindMatrix); o.parent.add(m); extra.push(m); return m;
  }
  function dress(b) {
    const all = [], ink = []; b.traverse(o => { if (o.userData.heroMark) return; if (solid(o)) all.push(o); else if (o.isMesh && o.userData.ol && !o.userData.shine && o.visible) ink.push(o); });
    const now = all.map(o => o.uuid).join() + '|' + ink.length; if (b === body && now === key && extra.every(o => o.parent)) return;
    drop(); body = b; key = now; let held = null, most = 200; for (const o of all) { const n = o.geometry.index?.count || o.geometry.attributes.position.count; if (!o.isSkinnedMesh && n > most) { most = n; held = o; } }   // the weapon: its biggest piece gets the line too
    for (const o of all) { twin(o, open, order + 2, 'cover'); twin(o, veil, order + 5, 'cover'); if (o.isSkinnedMesh || o === held) { twin(o, bright, order + 6, 'line'); twin(o, dark, order + 7, 'line'); } }
    for (const o of [...all, ...ink]) { o.userData.hmWas = o.renderOrder; o.renderOrder = order + (all.includes(o) ? 3 : 4); o.onBeforeRender = before; o.onAfterRender = after; own.push(o); }
  }
  return {
    colors, ground,
    // k = how much of a mark he needs, cover = how much something stands in front of him (both 0 to 1), feet = height of the ground under him
    update({ body: b, x, y, z, k, cover, far = 16 }, t, dt = 0) {
      const on = !!b && (k > .02 || cover > .02), wall = k <= .02;   // wall: only a thing of the place may cover him. Then his line shows just where he is hidden, and no ring
      ground.visible = on && !wall; bright.depthTest = dark.depthTest = wall; bright.depthFunc = dark.depthFunc = wall ? T.GreaterDepth : T.LessEqualDepth;
      if (!on) { if (extra.length) for (const o of extra) o.visible = false; if (own.length && !b) drop(); return; }
      if (b !== body || (wait -= dt) <= 0) { wait = .4; dress(b); }
      u.hmK.value = wall ? cover * .8 : k; u.hmCover.value = cover; u.hmW.value = Math.min(1, .35 + u.hmK.value) * Math.min(1, Math.max(.6, 18 / far)); u.hmT.value = t;
      for (const o of extra) o.visible = o.userData.heroMark === 'line' ? k > .02 || cover > .02 : cover > .02;
      ground.position.set(x, y + .065, z);
    },
    hide() { ground.visible = false; drop(); },
    get draws() { return (ground.visible ? 2 : 0) + extra.filter(o => o.visible).length; }, get parts() { return extra.length; },
  };
}
