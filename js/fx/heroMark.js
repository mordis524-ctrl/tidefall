// THE HERO'S MARK: what makes him easy to find in a pile. Three things, all of them only as strong as `k` says:
//   1. what covers him gives way to him: his own body, in his own full paint, after everything else in the picture, so no bar, flash or bubble lies on him
//   2. a warm brush line round his whole shape with a soft dark one outside it
//   3. a few brush strokes and a little light on the ground, faint where somebody stands on them
// Nothing that covers him is made see-through or changed: he is drawn after it, with the stencil keeping track of where he is.
//   const mark = createHeroMark({ scene, colors, bit });   mark.update({ body, x, y, z, k, cover, far, size, late }, t)   mark.hide()
//   far = meters to the camera, size = how big the ring is (0 to 1: rim or middle of a pile), late = false: his body is drawn before the effects, as always
// bit = 0 for your hero, 3 for a friend's (each needs three stencil bits of his own). Numbers: js/data/heroMark.js
import * as T from 'three';
import { HERO_MARK as M } from '../data/heroMark.js';
import { NEW } from '../data/newLooks.js';
import { OL_FULL, OL_GLSL, skinOlMat } from '../core.js';

const C = c => new T.Color(c);
const NEARER = .14;   // meters he is moved toward the camera while we ask "is he covered": blades of grass and his own boots don't count
const NOISE = `float h(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);}
      float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}`;

export function createHeroMark({ scene, colors, bit = 0, order = 900 }) {
  const HID = 1 << bit, SEEN = 2 << bit, LINE = 4 << bit, ALL = HID | SEEN | LINE;
  const u = { hmK: { value: 0 }, hmCover: { value: 0 }, hmW: { value: 0 }, hmT: { value: 0 }, hmSize: { value: 1 } };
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
  // 2. the lines, from the inside out: only where neither his body nor an earlier line is. Their width wavers like a brush
  const line = (color, wide, a) => {
    const m = new T.MeshBasicMaterial({ color: C(color), side: T.BackSide, toneMapped: false, fog: false, transparent: true, depthTest: false, depthWrite: false, stencilWrite: true, stencilFunc: T.EqualStencilFunc, stencilRef: 0, stencilFuncMask: ALL, stencilWriteMask: LINE, stencilZPass: T.InvertStencilOp });
    m.onBeforeCompile = sh => { sh.uniforms.hmWide = { get value() { return OL_FULL * wide * u.hmW.value; } }; sh.uniforms.hmK = u.hmK;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float hmWide;').replace('#include <project_vertex>', OL_GLSL.replace('vec4 olN', 'vec2 hmQ=mvPosition.xy-modelViewMatrix[3].xy;float olW=hmWide*(1.+.30*sin(hmQ.x*7.+3.*sin(hmQ.y*4.3))*sin(hmQ.y*6.1+hmQ.x*2.));vec4 olN') + '\n' + nearer).replace(/#if defined \( USE_ENVMAP \) \|\| defined \( USE_SKINNING \)/, '#if 1');
      sh.fragmentShader = 'uniform float hmK;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `gl_FragColor=vec4(outgoingLight,${a.toFixed(2)}*min(1.,hmK*1.6));`); };
    m.customProgramCacheKey = () => 'heroMarkLine' + a; return m;
  };
  const lines = M.lines.map(([c, wide, a]) => line(c === 'ink' ? M.ink : colors[c], wide, a));

  // 3. on the ground: three uneven strokes of a wet brush, a few dabs beside them, and a little light. Two draws: on the floor, and what shows through whoever stands there
  const reach = 1.75, quad = new T.PlaneGeometry(reach * 2, reach * 2).rotateX(-Math.PI / 2);
  const ringPaint = (through, func) => new T.ShaderMaterial({ transparent: true, depthWrite: false, depthFunc: func, toneMapped: false,
    uniforms: { k: u.hmK, t: u.hmT, amount: { value: through }, ring: { value: C(colors.ring) }, pool: { value: C(colors.pool) }, hot: { value: C(colors.cream) }, ink: { value: C(M.ink) } },
    vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform float k,t,amount;uniform vec3 ring,pool,hot,ink;${NOISE}
      vec2 stroke(float a,float r,float mid,float half_,float R,float wide){               // x = paint, y = the dark wash under it
        float u=a-mid;u-=6.28318*floor(u/6.28318+.5);u/=half_;if(abs(u)>1.15)return vec2(0.);
        float body=pow(max(0.,1.-u*u),.42)*(.62+.38*u),at=R*(1.+.075*u*u-.05*u)+.03*(n(vec2(u*3.1+mid,mid*7.))-.5),w=max(.004,wide*body*(.72+.56*n(vec2(u*4.+mid*3.,2.))));
        float d=(r-at)/w,hair=n(vec2(d*3.4+mid*9.,u*5.)),dry=smoothstep(-.1,-.95,u);          // the brush runs dry toward its thin end
        float e=abs(d)+.42*(n(vec2(u*17.,d*2.+mid))-.5);float x=1.-smoothstep(.72,1.04,e);x*=1.-dry*smoothstep(.42,.60,hair)*.95;
        return vec2(x,(1.-smoothstep(.85,1.75,e))*step(abs(u),1.05)); }
      void main(){
        float r=length(p),a=atan(p.x,p.y)+t*.05;
        vec2 s=stroke(a,r,.55,1.12,1.,.125);vec2 q=stroke(a,r,2.62,.80,1.05,.100);s=max(s,q);q=stroke(a,r,-1.72,.98,.97,.115);s=max(s,q);
        q=stroke(a,r,-.32,.30,1.21,.046);s=max(s,q);q=stroke(a,r,1.95,.24,1.23,.040);s=max(s,q);q=stroke(a,r,-2.75,.34,1.21,.046);s=max(s,q);
        float grain=n(p*4.+7.)*.6+n(p*11.)*.4,light=(1.-smoothstep(.15,1.05+.25*(grain-.5),r))*(.20+.22*grain);
        float streak=n(vec2(r*46.,a*3.));vec3 paint=mix(ring,hot,smoothstep(.3,.75,streak)*.85);
        ${through < 1 ? 'float dk=s.y*.6*(1.-s.x);float al=max(dk,s.x*(.7+.3*streak));vec3 col=mix(ink,paint,s.x);' : 'float dk=s.y*.55*(1.-s.x);vec3 col=mix(pool,ink,dk/max(.001,dk+light*(1.-dk)));float al=dk+light*(1.-dk);col=mix(col,paint,s.x);al=max(al,s.x);'}
        gl_FragColor=vec4(col,al*amount*min(1.,k*1.5));
        #include <colorspace_fragment>
      }` });
  const disc = new T.Mesh(quad, ringPaint(1, T.LessEqualDepth)), under = new T.Mesh(quad, ringPaint(M.ring.through, T.GreaterDepth));
  disc.renderOrder = 1; under.renderOrder = order;   // the first with the other see-through things on the floor (over painted floors), the second just before his body
  const ground = new T.Group(); ground.name = 'heroRing'; ground.add(disc, under); ground.visible = false; scene.add(ground);
  for (const m of [disc, under]) { m.frustumCulled = false; m.raycast = () => {}; m.userData.ol = m.userData.painted = true; }

  // ---------- his body ----------
  let body = null, key = '', wait = 0, extra = [], own = [], last = false;
  const solid = o => o.isMesh && !o.isInstancedMesh && !o.userData.ol && !o.userData.wfx && !o.userData.rareFx && !Array.isArray(o.material) && (o.material?.isMeshToonMaterial || o.material?.isMeshStandardMaterial) && !o.material.transparent;
  // While his own body is drawn it writes down where he is. Set for just that draw: he shares his paint with others.
  const before = (r, s, c, g, m) => { m.stencilWrite = true; m.stencilRef = SEEN; m.stencilWriteMask = SEEN; m.stencilZPass = T.ReplaceStencilOp; };
  const after = (r, s, c, g, m) => { m.stencilWrite = false; m.stencilRef = 0; m.stencilWriteMask = 255; m.stencilZPass = T.KeepStencilOp; };
  const none = T.Object3D.prototype.onBeforeRender;
  const ownInk = skinOlMat.clone(); ownInk.onBeforeCompile = skinOlMat.onBeforeCompile;   // everybody shares one ink line; while he is dressed he has his own
  // "last" = his paints count as see-through while the picture is sorted, so he comes after every effect. They stay solid: nothing blends.
  const turned = [], pre = scene.onBeforeRender, post = scene.onAfterRender;
  scene.onBeforeRender = function (...a) { pre.apply(this, a); if (!last) return; for (const o of own) { const m = o.material; if (!m || m.transparent || m.isShaderMaterial) continue; turned.push(m, m.forceSinglePass, m.blending); m.transparent = m.forceSinglePass = true; m.blending = T.NoBlending; } };
  scene.onAfterRender = function (...a) { for (let i = 0; i < turned.length; i += 3) { turned[i].transparent = false; turned[i].forceSinglePass = turned[i + 1]; turned[i].blending = turned[i + 2]; } turned.length = 0; post.apply(this, a); };
  function drop() { for (const o of extra) o.removeFromParent(); for (const o of own) { o.renderOrder = o.userData.hmWas || 0; o.onBeforeRender = none; o.onAfterRender = none; if (o.material === ownInk) o.material = skinOlMat; } if (body) body.scale.setScalar(1); extra = []; own = []; body = null; key = ''; last = false; }
  function twin(o, paint, at, kind) {
    const ud = o.userData; o.userData = {}; const m = o.clone(false); o.userData = ud;   // clone() copies the notes as text
    m.material = paint; m.userData = { ol: true, heroMark: kind }; m.castShadow = m.receiveShadow = false; m.frustumCulled = false; m.renderOrder = at; m.raycast = () => {}; m.onBeforeRender = m.onAfterRender = none;
    if (o.isSkinnedMesh) m.bind(o.skeleton, o.bindMatrix); o.parent.add(m); extra.push(m); return m;
  }
  function dress(b) {
    const all = [], ink = []; b.traverse(o => { if (o.userData.heroMark) return; if (solid(o)) all.push(o); else if (o.isMesh && o.userData.ol && !o.userData.shine && !o.userData.wfx && o.visible && !o.material?.transparent) ink.push(o); });
    const now = all.map(o => o.uuid).join() + '|' + ink.length; if (b === body && now === key && extra.every(o => o.parent)) return;
    drop(); body = b; key = now;
    // only his body shows through and gets the line: a weapon hanging at his feet would spoil his shape
    for (const o of all) if (o.isSkinnedMesh) { twin(o, open, order + 1, 'cover'); twin(o, back, order + 2, 'cover'); lines.forEach((m, i) => twin(o, m, order + 6 + i, 'line')); }
    for (const o of [...all, ...ink]) { o.userData.hmWas = o.renderOrder; o.renderOrder = order + (all.includes(o) ? 3 : 4); o.onBeforeRender = before; o.onAfterRender = after; if (o.material === skinOlMat) o.material = ownInk; own.push(o); }
  }
  return {
    colors, ground,
    // k = how much of a mark he needs, cover = how much something stands in front of him (both 0 to 1), y = height of the ground under him
    update({ body: b, x, y, z, k, cover, far = 16, size = 1, late = true }, t, dt = 0) {
      const on = !!b && (k > .02 || cover > .02), wall = k <= .02;   // wall: only a thing of the place may cover him. Then his line shows just where he is hidden, and no ring
      ground.visible = on && !wall; for (const m of lines) { m.depthTest = wall; m.depthFunc = wall ? T.GreaterDepth : T.LessEqualDepth; }
      last = on && late; open.transparent = back.transparent = late; under.visible = late;   // the room for his body is always made just before it, in the same list. (Faint strokes over enemies only when he comes last: they would lie on him)
      if (!on) { for (const o of extra) o.visible = false; if (body) body.scale.setScalar(1); if (own.length && !b) drop(); return; }
      if (b !== body || (wait -= dt) <= 0) { wait = .4; dress(b); }
      const F = M.far, off = Math.max(1, far / F.from), kk = wall ? cover * .8 : k;
      u.hmK.value = kk; u.hmCover.value = cover; u.hmW.value = Math.min(1, .35 + kk) * Math.max(F.thin, off ** -1.25); u.hmT.value = t;
      b.scale.setScalar(NEW.smallFixes ? 1 /* the owner: growing in a crowd looks like a bug. Kept for a buff one day (docs/NEXT_PLAN.md) */ : 1 + (Math.min(F.body, off) - 1) * Math.min(1, k * 1.2));
      for (const o of extra) o.visible = o.userData.heroMark === 'line' ? true : cover > .02;
      ground.position.set(x, y + .065, z); ground.scale.setScalar(M.ring.r * (M.ring.edge + (1 - M.ring.edge) * size) * Math.min(F.ring, off));
    },
    hide() { ground.visible = false; drop(); },
    get draws() { return (ground.visible ? 2 : 0) + extra.filter(o => o.visible).length; }, get parts() { return extra.length; },
  };
}
