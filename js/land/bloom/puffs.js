// THE TALL DANDELIONS of the Dandledown, from knee-high clocks to giants as tall as towers. Where: land.plants, kind 'clock' and 'gold' (js/data/land/bloomPlants.js).
// A white clock is a ball and looks the same from every side, so it is one picture that faces the camera, and all of them together are one draw, sorted from
// the back to the front. The picture (assets/models/blender/bloomland/puff.webp, made by tools/atelier/bloomland/puff_art.py) holds no colors: this shader
// lights every hair with the real sun and lets the golden heart shine through. Stalks and yellow flowers are real shapes.
// Nothing here ever turns invisible or breaks open: a flower that hangs between the camera and the hero bows aside on its stalk, and straightens up again behind him.
import { CLIFFS } from '../../data/land/bloomCliffs.js';
import { shadeUniforms, shadePuffs, shadeK, shadeSun, PUFFS, shadeFor } from './shade.js';
import * as THREE from 'three';
import { breeze } from '../../graphics/materials.js';
import { seen } from '../looks.js';
import { FLORA as F, AIR } from '../../data/land/bloomColors.js';
import { pot, ramp, stream } from './flora.js';
import { NEW } from '../../data/newLooks.js';
import { heroFar } from './cover.js';
import { VEIL } from '../../data/land/bloomVeil.js';
import { COLOSSI } from '../../data/land/bloomFar.js';

// OPENCAM: a head that stands right between the camera and him turns almost clear. In the camera's own space he is always in the same place
const LANE = 'uniform float tfHero; float tfLane(vec3 v,float R){ float d=-v.z; return d>tfHero-.4||d<.1?1.:.10+.90*smoothstep(.15,1.3,length(v.xy-vec2(0.,-.17*d))-R); }';
const TAU = Math.PI * 2, shown = c => new THREE.Color(c).convertLinearToSRGB(), col = v => ({ value: shown(v) }), pal = P => P.map(shown);      // the heads are mixed in the colors of the screen, because light that is laid over half-clear hairs has to add up there
// how far the top of a stalk leans, in meters: the same gusts as in the grass (cover.js), slow for the big ones
export const LEAN = `uniform float gustT;
vec2 tfLean(vec2 at,float h){ float gust=smoothstep(.2,1.,sin(at.x*.09-gustT*1.1+sin(at.y*.07)*2.)*.5+.5),slow=1./(1.+h*.05),w=sin(gustT*1.5*slow+at.x*.7+at.y*.4); return h*vec2(.030*gust+.012*w,.010*sin(gustT*1.1*slow+at.x*.3+at.y*.9)); }`;
const URL_ = new URL('../../../assets/models/blender/bloomland/puff.webp', import.meta.url).href;
let shared = null;
export function puffArt() { if (!shared) { shared = new THREE.TextureLoader().load(URL_); shared.colorSpace = THREE.NoColorSpace; shared.anisotropy = 8; shared.premultiplyAlpha = false; } return shared; }
export const puffReady = () => !!puffArt().image;

export function createPuffs({ land, H, root, sunDir, views = () => null }) {
  const inRock = p => p.h < 4 && CLIFFS.some(([x, , z, u, , v]) => { const a = u - x, b = v - z, t = Math.min(1, Math.max(0, ((p.x - x) * a + (p.z - z) * b) / (a * a + b * b))); return Math.hypot(p.x - x - a * t, p.z - z - b * t) < 1.5 + p.R; });          // no little flower grows out of a wall
  const all = land.plants.filter(p => p.h && !inRock(p)).map(p => ({ ...p, y: p.y ?? H.groundAt(p.x, p.z) - .06 })).concat(COLOSSI.map(([x, y, z, h, R, v], i) => ({ kind: 'clock', x, y, z, h, R, v, bx: h * .05 * Math.cos(i * 2.4), bz: h * .05 * Math.sin(i * 2.4), k: (i * .37) % 1 }))), white = all.filter(p => p.kind === 'clock'), KINDS = ['gold', 'poppy0', 'poppy1', 'poppy2', 'poppy3'], kindOf = p => p.kind === 'poppy' ? 'poppy' + p.v : p.kind, count = Object.fromEntries(KINDS.map(k => [k, all.filter(p => kindOf(p) === k).length]));
  shadeSun.value.copy(sunDir).normalize();
  const sunV = { value: new THREE.Vector3() }, sun = sunDir.clone().normalize();
  const fill = (g, n) => { const A = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4), B = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); A.setUsage(THREE.DynamicDrawUsage); B.setUsage(THREE.DynamicDrawUsage); g.setAttribute('stem', A); g.setAttribute('head', B); return [A, B]; };
  const sent = (list, n) => { for (const a of list) { a.clearUpdateRanges(); a.addUpdateRange(0, Math.max(1, n) * 4); a.needsUpdate = true; } };       // only what is drawn goes to the graphics card
  const put = (A, B, n, p) => { const u = p.push || 0; A.setXYZW(n, p.x, p.y, p.z, u ? Math.sqrt(Math.max(p.h * p.h * .3, p.h * p.h - u * u * .8)) : p.h); B.setXYZW(n, p.R, p.bx + u, p.bz, (p.kind === 'clock' ? p.v : 0) + p.k * .5); };       // v = which picture, k = a dice roll 0..1
  // ---------- the white heads ----------
  const hg = new THREE.InstancedBufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); hg.setIndex([0, 1, 2, 0, 2, 3]); const [hA, hB] = fill(hg, white.length);
  const W = pal(F.clock), hm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { ...shadeUniforms, map: { value: puffArt() }, tfHero: heroFar, gustT: breeze, sunV, haze: col(AIR.low), c0: { value: W[0] }, c1: { value: W[1] }, c2: { value: W[2] }, c3: { value: W[3] }, h0: col(F.heart[0]), h1: col(F.heart[1]), h2: col(F.heart[2]), glowC: col(F.clockGlow) },
    vertexShader: `${LEAN}${shadeFor(land)}
      attribute vec4 stem,head; varying vec3 dim; varying vec2 u; varying vec3 mid,here; varying vec4 k; void main(){ dim=mix(vec3(1.),vec3(.62,.74,1.),tfDeep(stem.y+stem.w)); dim*=min(vec3(1.),mix(vec3(1.),mix(vec3(1.),vec3(.42,.54,.84),.84*tfCloud(stem.xz))*vec3(1.12,1.04,.96),.68*smoothstep(26.,8.,stem.w)));
      vec3 c=stem.xyz+vec3(head.y,stem.w,head.z); vec2 l=tfLean(stem.xz,stem.w); c.xz+=l; float R=head.x; vec4 v=viewMatrix*modelMatrix*vec4(c,1.); mid=v.xyz;
      float turn=l.x*.10/max(1.,R*.4)+.05*sin(gustT*.9+stem.x); vec2 q=position.xy*1.42; v.xy+=q*R; u=mat2(cos(turn),-sin(turn),sin(turn),cos(turn))*q; here=v.xyz; v.z+=R*.55; k=vec4(floor(head.w),fract(head.w)*2.,R,stem.w); gl_Position=projectionMatrix*vec4(here,1.); vec4 nearer=projectionMatrix*v; gl_Position.z=nearer.z/max(.05,nearer.w)*gl_Position.w; }`,        // drawn at the front of the ball, so the stalk ends inside it
    fragmentShader: `${NEW.openCamera ? LANE : ''} uniform sampler2D map; uniform vec3 c0,c1,c2,c3,h0,h1,h2,glowC,haze,sunV; uniform float gustT; varying vec3 dim; varying vec2 u; varying vec3 mid,here; varying vec4 k;
      void main(){ vec2 p=u; float kind=floor(k.x+.5);          // which picture. Rounded: on its way from the corners 2 can arrive as 1.9999, and then the head was gone for one frame (the blinking dandelions, Dec 25)
        float r=length(p); vec4 t=vec4(0.); if(max(abs(p.x),abs(p.y))<.995){ vec2 cell=vec2(mod(kind,2.),1.-floor(kind/2.)); vec2 flip=vec2(k.y<.5?1.:-1.,1.); if(kind>1.5) flip.x=1.; t=texture2D(map,(p*flip*.5+.5+cell)*.5); }
        float z=t.b*2.-1.; vec3 n=normalize(vec3(p,z*.9+.1)); float day=dot(n,sunV)*.5+.5, back=max(0.,-sunV.z), rim=smoothstep(.35,1.,r);
        float v=clamp(day*.80+.55*(t.r-.72)+.10*rim*back,0.,1.); vec3 c=v<.38?mix(c0,c1,v/.38):v<.72?mix(c1,c2,(v-.38)/.34):mix(c2,c3,(v-.72)/.28);
        c=mix(c,mix(h0,h1,clamp(t.r*1.5-.1,0.,1.))*mix(.72,1.08,day),t.g*.95); float core=exp(-r*r*5.5); c=mix(c,glowC*.98,core*.55*(1.-t.g*.9)); c+=glowC*back*pow(rim,1.5)*.22; c=min(c,vec3(.985));
        float a=clamp(t.a*1.12,0.,1.), ball=sqrt(max(0.,1.-r*r)); vec3 milk=mix(mix(c1,c2,.5+.5*dot(normalize(vec3(p,ball+.05)),sunV)),glowC,.55*core); float m=mix(.40,.90,smoothstep(26.,12.,-mid.z-k.z)*smoothstep(1.2,2.6,k.z))*smoothstep(0.,.8,ball)*(kind>1.5?.45:1.);      // the soft body between the hairs
        vec3 rgb=(c*a+milk*m*(1.-a))*dim; a=a+m*(1.-a);
        float halo=exp(-max(0.,r-.55)*3.4)*smoothstep(1.40,.85,r); rgb+=glowC*halo*(.17+.12*back+.03*sin(gustT*.8+k.y*20.))*(1.-a);       // light around it
        float near=smoothstep(3.2,7.5,-mid.z-k.z*.3)${NEW.openCamera ? '*tfLane(mid,k.z)' : ''}, dist=smoothstep(70.,420.,-mid.z); rgb=mix(rgb,haze*a,dist*.62);
        a*=near; rgb*=near; if(a<.004&&rgb.r<.004) discard; gl_FragColor=vec4(rgb,a);
      }` });
  const heads = new THREE.Mesh(hg, hm); heads.frustumCulled = false; heads.renderOrder = 4; heads.name = 'clocks'; heads.userData.painted = true; root.add(heads);
  { const k = hm.clone(); k.uniforms = hm.uniforms; k.colorWrite = false; k.depthWrite = true; k.transparent = true; k.fragmentShader = hm.fragmentShader.replace('if(a<.004&&rgb.r<.004) discard;', 'if(a<.42||r>.97||near<.9) discard;'); const o = new THREE.Mesh(hg, k); o.frustumCulled = false; o.renderOrder = 4.5; o.name = 'clocksDepth'; o.userData.painted = true; root.add(o); }          // so the contact shade of what stands behind a head is not drawn across it
  // ---------- stalks: a unit tube, `own` = (0: thick as the stalk, 1: as big as the head, how high above the head) ----------
  function stalkShape(rings, sides, leaves) {
    const b = pot(), own = [], P = F.clockStalk, v = (x, y, z, c, nx, ny, nz, o, up) => { own.push(o, up); return b.v(x, y, z, c, nx, ny, nz); };
    for (let i = 0; i <= rings; i++) { const t = i / rings; for (let j = 0; j <= sides; j++) { const a = j / sides * TAU, k = (1.25 - .55 * t + .9 * Math.exp(-t * 26)) * (sides > 6 ? 1 + .07 * Math.cos(a * 6) : 1); v(Math.cos(a) * k, t, Math.sin(a) * k, ramp(P, Math.min(1, t * 2.2) ** .55 * .75 + t * .25 + (sides > 6 ? .06 * Math.cos(a * 6) : 0)), Math.cos(a), 0, Math.sin(a), 0, 0); } }
    for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const k = i * (sides + 1) + j; b.idx.push(k, k + sides + 1, k + 1, k + 1, k + sides + 1, k + sides + 2); }
    for (let i = 0; i < leaves; i++) { const a = i / leaves * TAU, c = Math.cos(a), s = Math.sin(a), B = b.n, n = 4; for (let q = 0; q <= n; q++) { const t = q / n, out = .06 + .20 * Math.sin(t * 2.0), y = -.10 - .30 * t * t, w = .05 * (1 - t) + .004; for (const e of [-1, 1]) v(c * out - s * w * e, 1, s * out + c * w * e, ramp(F.leaf, .25 + t * .6), c, .4, s, 1, y); } for (let q = 0; q < n; q++) { const o = B + q * 2; b.idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } }        // the green collar under the head, bent down
    const g = b.done(), I = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'color', 'normal']) I.setAttribute(k, g.attributes[k]); I.setAttribute('own', new THREE.Float32BufferAttribute(own, 2)); I.setIndex(g.index); return I;
  }
  const cloud = { value: new THREE.Color(AIR.sea[0]) };
  const onStalk = (m, body, key) => { m.customProgramCacheKey = () => 'tf-puff-' + key + (NEW.softHills ? '-lens' : ''); m.onBeforeCompile = sh => { sh.uniforms.gustT = breeze; sh.uniforms.tfHero = heroFar; Object.assign(sh.uniforms, shadeUniforms); if (!key.endsWith('dark')) { sh.vertexShader = shadeFor(land) + 'varying float vBelow;\n' + sh.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nvBelow=tfDeep(stem.y+' + (key === 'stalk' ? 'position.y*stem.w' : key === 'leaves' ? '0.' : 'stem.w') + '); vColor.rgb*=mix(vec3(1.),vec3(.42,.54,.84),.84*tfCloud(stem.xz));');  sh.fragmentShader = 'varying float vBelow;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,vec3(.42,.56,.86),vBelow);\n#include <opaque_fragment>'); }
    if (key === 'leaves') { sh.vertexShader = 'varying vec2 lie;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nlie=own;'); sh.fragmentShader = 'varying vec2 lie;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      { float e=abs(lie.y),w=fwidth(lie.y)+.02,mid=1.-smoothstep(.05,.05+w,e*(.45+.9*lie.x)),s=lie.x*15.-e*2.1,f=abs(fract(s)-.5)*2.,fw=fwidth(s)*2.+.06,vein=(1.-smoothstep(.10,.10+fw,1.-f))*smoothstep(.98,.55,e)*(1.-smoothstep(.35,.9,fw)); diffuseColor.rgb*=1.-.20*smoothstep(.0,.6,f)*(1.-e*.5)*(1.-smoothstep(.35,.9,fw)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.86,.30),mid*.75+vein*.34); diffuseColor.rgb+=vec3(.10,.13,.01)*smoothstep(.90,1.,e); }`); }          // a midrib and side veins, sharp because they are worked out here
    if (key === 'stalk') { sh.uniforms.cloudC = cloud; sh.vertexShader = 'varying float vDeep;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvDeep=transformed.y;'); sh.fragmentShader = 'varying float vDeep; uniform vec3 cloudC;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight=mix(outgoingLight,cloudC,(1.-smoothstep(-21.,-5.,vDeep)));\n#include <opaque_fragment>\ngl_FragColor.a=clamp(smoothstep(-27.,-17.,vDeep)*1.30-.08,0.,1.)' + (NEW.softHills ? `*smoothstep(${VEIL.lens.map(v => v.toFixed(1)).join(',')},length(vViewPosition))` : '') + '; if(gl_FragColor.a<.02) discard;'); }          // those rooted down in the clouds melt into them
    sh.vertexShader = `${LEAN}\n${key.endsWith('dark') ? '' : LENS}attribute vec4 stem,head; attribute vec2 own;\n` + sh.vertexShader.replace('#include <begin_vertex>', body); }; return m; };
  // OPENCAM: what comes too close to a camera that stands among them goes away as a whole, stalk and head together, and a thick stalk never fills the picture
  const LENS = NEW.openCamera ? LANE + '\nfloat tfLens(vec3 at,float h,float R,float w){ vec3 c=(modelMatrix*vec4(at+vec3(0.,h,0.),1.)).xyz; vec4 V=viewMatrix*vec4(c,1.); float v_=-V.z,a=smoothstep(3.2,7.5,v_-R*.3)*tfLane(V.xyz,R),b=smoothstep(w+.7,w+2.3,distance(cameraPosition.xz,c.xz)); return min(a,b); }\n' : '';
  const STALK = `vec3 transformed; { float R=head.x,h=stem.w,t=position.y,thick=.030*h*.55+.045*R*.6+.02; thick=min(thick,max(.62,h*.013)); LENS_STALK vec2 l=tfLean(stem.xz,h)*t*t+head.yz*t*t;
      transformed=stem.xyz+vec3(l.x,t*h,l.y)+(own.x<.5?vec3(position.x*thick,0.,position.z*thick):vec3(position.x*R,own.y*R,position.z*R)); }`;
  const stalkMat = onStalk(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, alphaToCoverage: true }), STALK.replace('LENS_STALK', LENS ? 'float L=tfLens(stem.xyz,h,R,thick); L=L<.3?0.:L; thick*=L; R*=L;' : ''), 'stalk'), stalkDark = onStalk(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), STALK.replace('LENS_STALK', ''), 'stalk-dark');
  const stalks = [[11, 11, 8], [6, 5, 0]].map(([a, b, c], i) => { const g = stalkShape(a, b, c), at = fill(g, all.length), o = new THREE.Mesh(g, stalkMat); o.customDepthMaterial = stalkDark; o.castShadow = !i; o.frustumCulled = false; o.userData.painted = true; o.name = 'stalks' + i; g.instanceCount = 0; root.add(o); return { g, at }; });
  // ---------- the leaves round the foot of a tall one: long, toothed, lying low. slope = how the ground leans there ----------
  const tall = all.filter(p => p.h > 3 && p.h < 40), lg = (() => { const lie = [], b = pot(), r = stream(9), E = [-1, -.52, 0, .52, 1]; for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + r() * .35, L = .80 + r() * .34, n = 25, B = b.n, c = Math.cos(q), s = Math.sin(q), up = .15 + .13 * r(), side = (r() - .5) * .22, lobes = 5 + (r() * 2 | 0), dark = r() * .12; for (let k = 0; k <= n; k++) { const t = k / n, body = Math.pow(Math.sin(Math.min(1, t * .94 + .03) * Math.PI) , .75) * (.55 + .6 * t), f = (t * lobes) % 1, tooth = t > .90 ? 1 - (t - .90) * 5 : .46 + .54 * Math.pow(Math.sin(Math.min(1, f * 1.25) * Math.PI * .5 + (f > .8 ? (f - .8) * 7.8 : 0)), 1.2), w = .02 + .165 * body * Math.max(.3, tooth), d = .04 + t * L, y = .012 + up * Math.sin(t * 2.7) * (1 - t * .25), bend = side * t * t; for (const e of E) { lie.push(t, e); const rim = Math.abs(e), back = rim * rim * .035 * tooth; b.v(c * (d - back) - s * (w * e + bend), y + (rim > .5 ? .010 + .020 * rim : -.012), s * (d - back) + c * (w * e + bend), ramp(F.leaf, .16 - dark + t * .46 + (rim < .2 ? .42 * (1 - t * .5) : rim > .9 ? .22 : .04)), -c * .25 + s * e * .35, 1, -s * .25 - c * e * .35); } } for (let k = 0; k < n; k++) for (let e = 0; e < 4; e++) { const o = B + k * 5 + e; b.idx.push(o, o + 1, o + 5, o + 1, o + 6, o + 5); } } const g = b.done(), I = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'color', 'normal']) I.setAttribute(k, g.attributes[k]); I.setAttribute('own', new THREE.Float32BufferAttribute(lie, 2)); I.setIndex(g.index); return I; })();
  
  const lAt = fill(lg, 26), LEAF = `vec3 transformed; { float L=1.1+head.x*.58,a=head.w*6.2832; vec3 p=vec3(position.x*cos(a)-position.z*sin(a),position.y,position.x*sin(a)+position.z*cos(a))*L; p.y+=dot(p.xz,head.yz)+.05*L*length(position.xz)*sin(gustT*1.7+a*3.+position.x*5.); transformed=stem.xyz+p*smoothstep(3.,7.,distance(cameraPosition,(modelMatrix*vec4(stem.xyz,1.)).xyz)+L*.0)+vec3(0.,.05,0.); }`;
  const leaves = new THREE.Mesh(lg, onStalk(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), LEAF, 'leaves')); leaves.frustumCulled = false; leaves.receiveShadow = true; leaves.userData.painted = true; leaves.name = 'puffLeaves'; root.add(leaves);
  for (const p of tall) { const e = 1.2; p.sx = (H.groundAt(p.x + e, p.z) - H.groundAt(p.x - e, p.z)) / (2 * e); p.sz = (H.groundAt(p.x, p.z + e) - H.groundAt(p.x, p.z - e)) / (2 * e); const l = Math.hypot(p.sx, p.sz); if (l > .7) { p.sx *= .7 / l; p.sz *= .7 / l; } }
  // ---------- yellow flowers: five wreaths of narrow petals, a flat dome that looks up ----------
  function flowerShape(near) {
    const b = pot(), r = stream(31), P = F.gold, W = near ? [[44, 1, .10], [40, .86, .26], [34, .70, .40], [27, .53, .50], [18, .35, .55], [11, .18, .54]] : [[13, 1, .10], [11, .74, .36], [7, .44, .50]], n = near ? 3 : 2;
    W.forEach(([k, L, up], w) => { for (let i = 0; i < k; i++) { const a = (i + r() * .5) / k * TAU + w, c = Math.cos(a), s = Math.sin(a), l = L * (.92 + r() * .14), B = b.n, wide = (near ? 1.9 : 2.5) * L / k * 1.45, sunny = .10 * (s - c * .8); for (let q = 0; q <= n; q++) { const t = q / n, d = .06 + (l - .06) * t, y = up * .62 * Math.sin(t * 1.9) + .05 * r() - (w ? 0 : .16 * t * t), e0 = wide * (.55 + .75 * Math.sin(Math.min(1, t * 1.05) * 2.5)) * (q === n ? (near ? .34 : .62) : 1); for (const e of [-1, 0, 1]) b.v(c * d - s * e0 * e, y + (e ? 0 : .03), s * d + c * e0 * e, ramp(P, .10 + .09 * w + .52 * t * (1 - .06 * w) + sunny + (e ? 0 : .07)), 0, 1, 0); } for (let q = 0; q < n; q++) for (const e of [0, 1]) { const o = B + q * 3 + e; b.idx.push(o, o + 1, o + 3, o + 1, o + 4, o + 3); } } });
    const g = b.done(), I = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'color', 'normal']) I.setAttribute(k, g.attributes[k]); I.setIndex(g.index); return I;
  }
  // giant poppies: two rings of wide, ruffled petals round a green pod
  function poppyShape(v, near) {
    const b = pot(), P = F.poppies[v], N = near ? 14 : 4, W = near ? 18 : 4, Q = .667;
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 4; i++) { const q0 = i / 4 * TAU + ring * .79 + .2, B = b.n, L = ring ? 1.18 : 1.5, up = ring ? .95 : .52;
      for (let k = 0; k <= N; k++) for (let w = 0; w <= W; w++) { const t = k / N, e = w / W * 2 - 1, q = q0 + e * .92 * Math.sin(Math.min(1, t * 1.25 + .1) * 1.62), edge = 1 - .13 * e * e, d = Math.sin(t * 1.5) * L * edge, y = .1 + (t ** 1.7) * up * L + (.10 * Math.sin(e * 7 + i * 2 + ring) + (near ? .045 * Math.sin(e * 17 + i * 3) : 0)) * t * t; b.v(Math.cos(q) * d * Q, y * Q, Math.sin(q) * d * Q, ramp(P, .04 + t * .80 + (near ? .07 * Math.sin(e * 23 + i) + .05 * Math.sin(e * 41 + 2) : .07 * Math.sin(e * 16)) * t * (1.1 - t * .5) + .16 * t ** 8 + (ring ? .05 : 0) - .12 * Math.sin(q)), 0, 1, 0); }
      for (let k = 0; k < N; k++) for (let w = 0; w < W; w++) { const o = B + k * (W + 1) + w; b.idx.push(o, o + 1, o + W + 1, o + 1, o + W + 2, o + W + 1); } }
    const h = new THREE.IcosahedronGeometry(.30, 1).attributes.position, hb = b.n; for (let i = 0; i < h.count; i++) { const y = h.getY(i); b.v(h.getX(i) * Q, (.3 + y * .8) * Q, h.getZ(i) * Q, ramp(F.pod, .5 + y * 1.5)); b.idx.push(hb + i); }
    if (near) { const crown = new THREE.Color('#e8f0a0'), dark = new THREE.Color('#3a1030'), gold = new THREE.Color('#ffd84a'), pale = new THREE.Color('#fff0a0'), bead = new THREE.OctahedronGeometry(1, 0).attributes.position;
      for (let i = 0; i < 9; i++) { const q = i / 9 * TAU, o = b.n; for (const [d, w, y] of [[.03, .02, .58], [.24, .035, .47], [.24, -.035, .47]]) b.v((Math.cos(q) * d - Math.sin(q) * w) * Q, y * Q, (Math.sin(q) * d + Math.cos(q) * w) * Q, crown); b.idx.push(o, o + 1, o + 2); }          // the star on the pod
      for (let i = 0; i < 34; i++) { const q = i * 2.39996, d = .40 + .26 * ((i * 7) % 10) / 10, y = .40 + .16 * ((i * 3) % 5) / 5, o = b.n, c = Math.cos(q), s = Math.sin(q); for (const [u, w, h, k] of [[.22, -.012, .10, dark], [.22, .012, .10, dark], [d, .010, y, dark], [d, -.010, y, dark]]) b.v((c * u - s * w) * Q, h * Q, (s * u + c * w) * Q, k); b.idx.push(o, o + 1, o + 2, o, o + 2, o + 3); const p = b.n; for (let k = 0; k < bead.count; k++) { b.v((c * d + bead.getX(k) * .036) * Q, (y + bead.getY(k) * .030) * Q, (s * d + bead.getZ(k) * .036) * Q, bead.getY(k) > .5 ? pale : gold); b.idx.push(p + k); } } }          // threads with golden beads on them
    const g = b.done(), I = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'color', 'normal']) I.setAttribute(k, g.attributes[k]); I.setIndex(g.index); return I;
  }
  const FLOWER = `vec3 transformed; { float R=head.x,h=stem.w,a=fract(head.w)*12.; vec2 l=tfLean(stem.xz,h); vec3 p=vec3(position.x*cos(a)-position.z*sin(a),position.y,position.x*sin(a)+position.z*cos(a)); vec2 tip=(l+head.yz)*.9/h+vec2(-.10,.16);
      p.y-=dot(p.xz,tip); p.xz+=tip*p.y*.6; p.y+=.03*sin(gustT*2.6+a+p.x*4.)*length(p.xz); LENS_FLOWER transformed=stem.xyz+vec3(head.y+l.x,h,head.z+l.y)+p*R; }`;
  const flowerMat = onStalk(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, toneMapped: false }), FLOWER.replace('LENS_FLOWER', LENS ? 'R*=tfLens(stem.xyz,h,R,0.);' : ''), 'flower'), flowerDark = onStalk(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }), FLOWER.replace('LENS_FLOWER', ''), 'flower-dark');
  const flowers = [true, false].map(near => Object.fromEntries(KINDS.filter(k => count[k]).map(k => { const g = k === 'gold' ? flowerShape(near) : poppyShape(+k[5], near), at = fill(g, count[k]), o = new THREE.Mesh(g, flowerMat); o.customDepthMaterial = flowerDark; o.castShadow = near; o.frustumCulled = false; o.userData.painted = true; o.name = k + (near ? '' : ' far'); g.instanceCount = 0; root.add(o); return [k, { g, at, n: 0 }]; })));
  // ---------- the shade of the little white clocks. The big ones are worked out in shade.js, soft like light through down ----------
  const sg = new THREE.InstancedBufferGeometry(), ball = new THREE.IcosahedronGeometry(1, 2); sg.setAttribute('position', ball.attributes.position); const sAt = fill(sg, 90); sg.instanceCount = 0;
  const sd = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); sd.customProgramCacheKey = () => 'tf-puff-shade'; sd.onBeforeCompile = sh => { sh.uniforms.gustT = breeze; sh.vertexShader = `${LEAN}\nattribute vec4 stem,head; \n` + sh.vertexShader.replace('#include <begin_vertex>', 'vec2 l=tfLean(stem.xz,stem.w); vec3 transformed=stem.xyz+vec3(head.y+l.x,stem.w,head.z+l.y)+position*head.x*.62;'); };
  const shade = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); shade.customDepthMaterial = sd; shade.castShadow = true; shade.frustumCulled = false; shade.userData.painted = true; shade.name = 'clockShade'; root.add(shade);

  // ---------- who is drawn: sorted anew whenever the camera has moved a little ----------
  const at = new THREE.Vector3(1e9, 0, 0), look = new THREE.Vector3(), d = new THREE.Vector3(), was = new THREE.Vector3(), rest = new THREE.Vector3(1e9, 0, 0), turned = new THREE.Vector3(), list = white.map(p => ({ p, d: 0 }));
  // bowing aside: who hangs on the line from the camera to the hero (only in the game's own view), and how far to which side
  const near = [], C = new THREE.Vector3(), him = new THREE.Vector3(); let nx = 1e9, nz = 1e9;
  function bow(cam, dt, away) {
    const h = seen.value, base = root.position.y; if (Math.hypot(h.x - nx, h.z - nz) > 3) { nx = h.x; nz = h.z; const was = near.splice(0); for (const p of all) if (Math.hypot(p.x - h.x, p.z - h.z - 6) < 19 + p.R || (p.push && was.includes(p))) near.push(p); }
    him.set(h.x, h.y + 1, h.z).sub(cam.position); const l2 = him.lengthSq(); let moved = false;
    for (const p of near) {
      C.set(p.x + p.bx, p.y + p.h + base, p.z + p.bz).sub(cam.position); const u = C.dot(him) / l2, dx = C.x - him.x * u, dy = C.y - him.y * u, dz = C.z - him.z * u, off = Math.hypot(dy, dz), rr = p.R * .92 + 1.25 * Math.max(.2, u), inWay = !away && u > .08 && u < .965 && off < rr; let goal = 0;
      if (inWay) { const need = Math.sqrt(rr * rr - off * off); if (!p.side) { if (Math.abs(dx) < need) p.side = dx < 0 ? -1 : 1; } if (p.side) goal = p.side * dx >= need ? 0 : p.side * need - dx; goal = Math.max(-1, Math.min(1, goal / (p.h * .86))) * p.h * .86; } else if (Math.abs(p.push || 0) < .06) p.side = 0;
      const d = goal - (p.push || 0); if (Math.abs(d) > .004) { p.push = (p.push || 0) + d * (1 - Math.exp(-dt * (goal ? 6.5 : 2.6))); moved = true; } else if (!goal) p.push = 0;
    }
    return moved;
  }
  function frame(cam, dt = 0) {
    shadeUniforms.shY.value = seen.value.y - root.position.y; shadeUniforms.shD.value = 1 - Math.min(1, (views()?.far || 0) * 3);
    const moved = bow(cam, Math.min(dt, .1), views()?.far > .02);
    cam.getWorldDirection(look); sunV.value.copy(sun).transformDirection(cam.matrixWorldInverse); if (!moved && at.distanceToSquared(cam.position) < .12 && was.dot(look) > .9998) return; at.copy(cam.position); was.copy(look);
    const base = root.position.y, far = p => { d.set(p.x + p.bx + (p.push || 0) - at.x, p.y + p.h + base - at.y, p.z + p.bz - at.z); return d.dot(look); };
    for (const o of list) o.d = far(o.p); list.sort((a, b) => b.d - a.d); let n = 0; for (const o of list) if (o.d > -o.p.R * 1.4) put(hA, hB, n++, o.p); hg.instanceCount = n; sent([hA, hB], n); if (!moved && rest.distanceToSquared(cam.position) < 2.2 && turned.dot(look) > .995) return; rest.copy(cam.position); turned.copy(look);          // stalks, leaves and shade need no order, so they change less often
    const k = [0, 0]; for (const f of flowers) for (const q of Object.values(f)) q.n = 0; let s = 0; for (const p of all) { const q = Math.hypot(p.x - at.x, p.z - at.z), front = far(p) > -16, i = q < 27 + p.h * .8 ? 0 : 1; if (front) { put(...stalks[i].at, k[i]++, p); if (p.kind !== 'clock') { const f = flowers[i][kindOf(p)]; put(...f.at, f.n++, p); } } if (p.kind === 'clock' && p.R < 1.2 && q < 46 && s < 90) put(...sAt, s++, p); }
    { const L = shadeSun.value, X = seen.value.x, Z = seen.value.z, big = []; for (const p of all) if (p.kind === 'clock' && p.R >= 1.2) { const t = Math.max(0, p.y + p.h + base - (seen.value.y - 1)) / L.y, m = Math.hypot(p.x + p.bx - L.x * t - X, p.z + p.bz - L.z * t - Z) - p.R; if (m < 36) big.push([m, p]); } big.sort((a, b) => a[0] - b[0]); const last = Math.min(36, big[PUFFS]?.[0] ?? 36);
      for (let i = 0; i < PUFFS; i++) { const b = big[i]; shadeK.value[i] = b ? Math.min(1, Math.max(0, (last - b[0]) / 6)) : 0; if (b) shadePuffs.value[i].set(b[1].x + b[1].bx + (b[1].push || 0), b[1].y + b[1].h, b[1].z + b[1].bz, b[1].R); } }
    let v = 0; for (const p of tall) { if (v < 26 && Math.hypot(p.x - at.x, p.z - at.z) < 26 + p.R && far(p) > -17) { lAt[0].setXYZW(v, p.x, p.y, p.z, p.h); lAt[1].setXYZW(v++, p.R, p.sx, p.sz, p.k); } } lg.instanceCount = v; sent(lAt, v);
    for (const i of [0, 1]) { stalks[i].g.instanceCount = k[i]; sent(stalks[i].at, k[i]); for (const f of Object.values(flowers[i])) { f.g.instanceCount = f.n; sent(f.at, f.n); } } sg.instanceCount = s; sent(sAt, s);
  }
  return { all, frame, ready: puffReady };
}
