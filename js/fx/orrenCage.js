// WHAT IS INSIDE THE NEW ORREN (switch `newOrren`): a stolen morning. Looks only, no rule reads any of it. Numbers and colors: ORREN_CAGE in js/data/orrenNew.js.
//   the sky      the far side of his hollow chest. Not a picture: every eye looks into it at its own angle, so it is deep. The horizon always lies behind the sun. No light in him = night, with stars
//   the sun      hangs in the middle of the cage, bleeds a little over the bars, throws light on his armor from inside and stripes of light and shadow on the ground
//   four birds   real ones: they fly around the sun, sit on the swing, on a hoop or on the floor, look about, sleep while he sleeps, and throw themselves against the bars once he is hurt
//   the bars     bend with every phase, the two leaves swing open, his blades light up
//   paintOrren(material, name)     once per material while he loads (js/models.js)        dressOrren(inst, body)    for every copy of him
//   orrenLight                     what the fight and the scenes turn up and down: the same names as orrenSkin (js/fx/orrenSkin.js) and more        plain(body)   no light, no birds: the shape he leaves behind
import * as THREE from 'three';
import { createDrape } from '../looks/drape.js';
import { nearLight } from './nearFoes.js';
import { graphics } from '../graphics/preferences.js';
import { ORREN_CAGE as C, ORREN_DRAPE, ORREN_PAINT } from '../data/orrenNew.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), col = a => new THREE.Color(...a), sat = x => Math.max(0, Math.min(1, x)), smooth = x => (x = sat(x)) * x * (3 - 2 * x), TAU = Math.PI * 2, uni = v => ({ value: v }), mine = new WeakMap();
// ---------- the shape of his chest, the same numbers as in tools/atelier/orren_new/rig.py ----------
const S = 6.7, F0 = -.49976, HOME = [0, (.106 - F0) * S, .024 * S], BARS = 14, BA = i => (i + .5) * TAU / BARS;
const CY = [.098, .115, .150, .190, .225, .260, .290, .318, .335], CF = [.0975, .0985, .102, .1035, .1065, .1015, .0920, .0740, .0600], CB = [-.036, -.037, -.043, -.052, -.060, -.065, -.0625, -.0545, -.046], CW = [.0865, .0875, .0895, .0915, .0935, .0860, .0760, .0600, .0480];
const mix = (A, y) => { let i = 0; while (i < CY.length - 2 && y > CY[i + 1]) i++; const t = sat((y - CY[i]) / (CY[i + 1] - CY[i])); return A[i] + (A[i + 1] - A[i]) * t; };
const local = (x, y, z, out = V()) => out.set(x * S, (y - F0) * S - HOME[1], z * S - HOME[2]);
function cageAt(a, y, k = 1, out = V()) { const f = mix(CF, y), b = mix(CB, y), w = mix(CW, y), s = Math.sin(a), q = Math.cos(a), r = (Math.abs(s) ** 2.35 + Math.abs(q) ** 2.35) ** (-1 / 2.35); return local(w * s * r * k, y, (f + b) / 2 + (f - b) / 2 * q * r * k, out); }
const SUN = local(0, .205, .020), ROD = (.312 - .266) * S;

// ---------- what everybody shares: there is one Orren at a time ----------
const U = { ocSun: uni(V(0, -99, 0)), ocPw: uni(1), ocHeat: uni(col(C.sun.heat[0])), ocMoon: uni(col(C.armor.moon)), ocNear: uni(C.armor.near), ocFlash: uni(0), ocBladeA: uni(0), ocBladeB: uni(0), ocDark: uni(col(C.blades.dark)) };
const SKY = Object.fromEntries(['top', 'mid', 'low', 'line', 'cloud', 'shade'].map(k => ['s_' + k, uni(col(C.sky[k][0]))])); SKY.s_night = uni(col(C.sky.night)); SKY.s_star = uni(col(C.sky.star));
const T = uni(0), PW = uni(1), OUT = uni(C.out[0]), HEAT = U.ocHeat;
const NOISE = `float oh(vec2 q){return fract(sin(dot(q,vec2(41.3,289.1)))*43758.5);} float on(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(oh(i),oh(i+vec2(1,0)),f.x),mix(oh(i+vec2(0,1)),oh(i+1.),f.x),f.y);} float of(vec2 q){return .5*on(q)+.27*on(q*2.1+7.)+.15*on(q*4.3+3.)+.08*on(q*8.7);}`;

// ---------- his armor: the storm gives it a cold edge, the sun in his chest lights it from inside ----------
export function paintOrren(m, name = '', prop = '') {
  if (!m?.isMeshToonMaterial || m.userData.orrenNew) return; m.userData.orrenNew = true; const glow = /^glow/.test(name), broad = prop === 'broad';
  if (!glow) { m.userData.edge = ORREN_PAINT.rim; nearLight(m, ORREN_PAINT); }
  const before = m.onBeforeCompile, key = m.customProgramCacheKey(); m.customProgramCacheKey = () => (glow ? 'orrenBlade' + (broad ? 'B' : 'A') : key + '-orrenNew');
  m.onBeforeCompile = (sh, r) => {
    before?.call(m, sh, r); Object.assign(sh.uniforms, U); const H = 'uniform vec3 ocSun,ocHeat,ocMoon,ocDark; uniform float ocPw,ocNear,ocFlash,ocBladeA,ocBladeB;\n';
    sh.fragmentShader = H + sh.fragmentShader.replace('#include <opaque_fragment>', glow ? `{ float k=${broad ? 'ocBladeB' : 'ocBladeA'}; outgoingLight=mix(ocDark,ocHeat*1.25+vec3(.22,.14,.04)*k,clamp(k,0.,1.)); }\n#include <opaque_fragment>` : `{
      vec3 oS=(viewMatrix*vec4(ocSun,1.)).xyz+vViewPosition; float oD=length(oS), oN=dot(normalize(normal),oS/max(oD,.01)); float oA=ocPw*ocNear/(1.+1.5*oD*oD);
      outgoingLight+=(diffuseColor.rgb+.015)*ocHeat*oA*(2.1*smoothstep(-.12,.85,oN)+.08);
      float oE=1.-abs(dot(normalize(normal),normalize(vViewPosition))); outgoingLight+=ocMoon*oE*oE*oE*(.35+.65*smoothstep(-.2,.8,normal.y));
      outgoingLight*=1.+.35*ocFlash; }
      #include <opaque_fragment>`);
  };
}

// ---------- shapes, made once ----------
let shell = null, disc = null, shafts = null, bird = null, puff = null;
function shellGeo() {          // the inside of his chest, closed on top and below, a hair wider than the bars: so the far bars stand in front of the sky too
  if (shell) return shell; const R = 32, ys = [.1135, .128, .14, .175, .20, .225, .25, .275, .297, .315, .327], P = [], I = [], v = V(); for (const y of ys) for (let i = 0; i <= R; i++) { cageAt(i / R * TAU, y, y < .13 || y > .31 ? .955 : 1.055, v); P.push(v.x, v.y, v.z); }
  for (let j = 0; j < ys.length - 1; j++) for (let i = 0; i < R; i++) { const a = j * (R + 1) + i, b = a + R + 1; I.push(a, a + 1, b + 1, a, b + 1, b); }
  for (const [j, up] of [[0, -1], [ys.length - 1, 1]]) { const c = P.length / 3; cageAt(0, ys[j], 0, v); P.push(v.x, v.y, v.z); for (let i = 0; i < R; i++) { const a = j * (R + 1) + i; if (up > 0) I.push(c, a, a + 1); else I.push(c, a + 1, a); } }
  shell = new THREE.BufferGeometry(); shell.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); shell.setIndex(I); return shell;
}
function discGeo() { if (disc) return disc; const P = [], W = [], I = []; for (let i = 0; i < 2; i++) { for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x, y, 0); W.push(i); } I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); } disc = new THREE.BufferGeometry(); disc.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); disc.setAttribute('who', new THREE.Float32BufferAttribute(W, 1)); disc.setIndex(I); return disc; }
function shaftGeo() {          // a sheet of light out of every gap
  if (shafts) return shafts; const P = [], Q = [], N = [], I = [], a = V(), b = V(), n = V(); for (let i = 0; i < BARS; i++) { const g = i * TAU / BARS, k0 = P.length / 3; for (const u of [0, .34, 1]) for (const y of [.158, .205, .249]) { cageAt(g, y, 1.02, a); b.subVectors(a, SUN); a.copy(SUN).addScaledVector(b, 1 + u * 2.3); P.push(a.x, a.y, a.z); Q.push(u, y === .158 ? 0 : y === .205 ? .5 : 1, oh(i)); n.set(Math.cos(g), 0, -Math.sin(g)); N.push(n.x, n.y, n.z); } for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) { const q = k0 + u * 3 + v; I.push(q, q + 3, q + 4, q, q + 4, q + 1); } }
  shafts = new THREE.BufferGeometry(); shafts.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); shafts.setAttribute('q', new THREE.Float32BufferAttribute(Q, 3)); shafts.setAttribute('sheet', new THREE.Float32BufferAttribute(N, 3)); shafts.setIndex(I); return shafts;
}
const oh = i => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
function birdGeo() {          // a small round songbird, 40 cm on a man of seven meters. part: 0 back 1 breast 2 wing 3 beak and eyes 4 tail 5 the bars on its wing. +z = the way it looks
  if (bird) return bird; const P = [], N = [], K = [], a = V(), b = V(), n = V(), tri = (p, q, r, k, m) => { a.subVectors(q, p); b.subVectors(r, p); n.crossVectors(a, b).normalize(); [p, q, r].forEach((v, i) => { const o = m ? m[i] : n; P.push(v.x, v.y, v.z); N.push(o.x, o.y, o.z); K.push(k); }); };
  const rings = [[-.190, .006, .006, .004], [-.165, .022, .020, .004], [-.12, .044, .040, .002], [-.06, .068, .064, -.004], [0, .081, .076, -.006], [.05, .080, .075, .000], [.09, .069, .068, .018], [.120, .062, .061, .040], [.150, .058, .057, .057], [.178, .043, .043, .063], [.196, .020, .022, .062]], M = 12, last = rings.length - 1;
  const at = (j, i) => { const [z, w, h, y] = rings[j], g = i / M * TAU; return V(Math.sin(g) * w, y + Math.cos(g) * h, z); }, nor = (j, i) => { const g = i / M * TAU, A = rings[Math.max(0, j - 1)], B = rings[Math.min(last, j + 1)]; return V(Math.sin(g), Math.cos(g) + (A[3] - B[3]) * 0, -(B[1] - A[1]) / (B[0] - A[0])).normalize(); };
  for (let j = 0; j < last; j++) for (let i = 0; i < M; i++) { const p = at(j, i), q = at(j, i + 1), r = at(j + 1, i + 1), s = at(j + 1, i), np = nor(j, i), nq = nor(j, i + 1), nr = nor(j + 1, i + 1), ns = nor(j + 1, i), k = Math.cos((i + .5) / M * TAU) < (j > 6 ? -.05 : -.02) ? 1 : 0; tri(p, r, q, k, [np, nr, nq]); tri(p, s, r, k, [np, ns, nr]); }
  { const t = V(0, .050, .250), c = [V(-.017, .066, .186), V(.017, .066, .186), V(.011, .046, .188), V(-.011, .046, .188)]; for (let i = 0; i < 4; i++) tri(c[i], t, c[(i + 1) % 4], 3); }
  for (const s of [-1, 1]) { const c = V(s * .050, .076, .160), r = .014, q = [V(c.x + s * r * .8, c.y, c.z + r * .4)]; for (let i = 0; i < 6; i++) q.push(V(c.x, c.y + Math.cos(i / 6 * TAU) * r, c.z + Math.sin(i / 6 * TAU) * r)); for (let i = 0; i < 6; i++) { const x = q[1 + i], y = q[1 + (i + 1) % 6]; s > 0 ? tri(q[0], y, x, 3) : tri(q[0], x, y, 3); } }
  const feather = (p, q, t, w, k) => { const d = t.clone().sub(p.clone().lerp(q, .5)), side = q.clone().sub(p).normalize().multiplyScalar(w), m = p.clone().lerp(q, .5).addScaledVector(d, .82), e1 = m.clone().sub(side), e2 = m.clone().add(side); tri(p, e1, e2, k); tri(p, e2, q, k); tri(e1, t, e2, k); };          // broad, with a round end
  for (const s of [-1, 1]) {
    const A = V(s * .055, .040, .075), B = V(s * .055, .034, -.090), Cc = V(s * .185, .046, .080), D = V(s * .185, .036, -.105); tri(A, Cc, D, 2); tri(A, D, B, 2); { const y = .004, e = u => V(s * (.075 + .115 * u), .046 + y, .015 - .02 * u), f = u => V(s * (.075 + .115 * u), .046 + y, -.030 - .02 * u); tri(e(0), e(1), f(1), 5); tri(e(0), f(1), f(0), 5); }
    const tips = [[.405, .055], [.402, .005], [.380, -.045], [.345, -.092], [.300, -.130], [.248, -.155]]; for (let i = 0; i < 6; i++) { const u = i / 6, w = (i + 1) / 6, p = Cc.clone().lerp(D, u), q = Cc.clone().lerp(D, w); p.y += i * .0012; q.y += i * .0012; feather(p, q, V(s * tips[i][0], .040 + i * .001, tips[i][1]), .019, 2); } }
  for (const x of [-1.2, -.4, .4, 1.2]) feather(V(x * .010 - .010, .006, -.165), V(x * .010 + .010, .006, -.165), V(x * .036, .000, -.325 + .012 * Math.abs(x)), .015, 4);
  bird = { P: new Float32Array(P), N: new Float32Array(N), K: new Float32Array(K) }; return bird;
}
function puffGeo() { if (puff) return puff; puff = new THREE.PlaneGeometry(2, 2); return puff; }

// ---------- paints ----------
const LINEAR = '#include <colorspace_fragment>';
const skyMat = sun => new THREE.ShaderMaterial({ side: THREE.BackSide, toneMapped: false, fog: false, uniforms: { sun, t: T, pw: PW, ...SKY },
  vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: `varying vec3 vW; uniform vec3 sun,s_top,s_mid,s_low,s_line,s_cloud,s_shade,s_night,s_star; uniform float t,pw; ${NOISE}
    void main(){ vec3 d=normalize(vW-cameraPosition), o=cameraPosition-sun, s=-normalize(o); const float R=1.55; float b=dot(o,d); vec3 e=(o+d*(-b+sqrt(max(0.,b*b-dot(o,o)+R*R))))/R;          // where this eye meets a sky that hangs behind the sun
      float h=e.y-s.y*.92+.11, near=max(0.,dot(e,s)), g=pow(near,7.), day=smoothstep(.12,.80,pw);
      vec3 c=mix(s_line,s_low,smoothstep(-.03,.10,h)); c=mix(c,s_mid,smoothstep(.06,.24,h)); c=mix(c,s_top,smoothstep(.20,.58,h)); c*=1.-.18*smoothstep(.5,-.5,near-.5);
      float az=atan(e.x,e.z);
      // high thin clouds, combed by the wind
      vec2 q=e.xz/(max(h,0.)+.30); float v=of(vec2(q.x*2.2+q.y*.7,q.y*4.6)+vec2(t*.045,0.)); v=smoothstep(.50,.78,v)*smoothstep(.10,.32,h); c=mix(c,mix(s_cloud,s_line,.35),v*.72);
      // towers of cloud on the horizon, two rows, lit from the side of the sun
      for(int i=0;i<2;i++){ float f=float(i), k=mix(3.4,5.2,f), x=az*k+f*4.7+t*(.018+.014*f); float n=of(vec2(x,f*9.)), m=of(vec2(x*2.6,h*9.-t*.03+f*5.)), H=mix(.30,.13,f)*(.25+1.15*n)+.10*(m-.5); float on_=smoothstep(.012,-.012,h-H); float top=smoothstep(.17,.0,H-h), lit=clamp(top*.62+.9*(m-.42)+g*.45,0.,1.); vec3 cc=mix(s_shade,s_cloud,lit); cc=mix(cc,s_line,g*.42); c=mix(c,cc,on_*.96); }
      // below: a sea of clouds
      float sea=smoothstep(.015,-.035,h); vec2 w=e.xz/(max(-h,0.)+.10); float n1=of(w*1.5+vec2(t*.05,0.)), n2=of(w*1.5+vec2(t*.05,0.)+s.xz*.35); vec3 cs=mix(s_shade,s_cloud,clamp(.18+2.6*(n1-n2)+.62*n1,0.,1.)); cs=mix(cs,s_line,g*.65); c=mix(c,cs,sea);
      c+=s_line*g*.10;
      // rays of light that turn slowly
      vec3 r=normalize(cross(s,vec3(0.,1.,0.))), u=cross(r,s); vec2 pl=vec2(dot(e,r),dot(e,u)); float an=atan(pl.y,pl.x), ray=.5+.5*sin(an*9.+t*.13+1.7*sin(an*4.-t*.09)); c+=s_line*ray*ray*.10*smoothstep(.75,.10,length(pl));
      // no light: night, and stars
      vec2 sq=vec2(az*9.,h*11.), sc=floor(sq); float sp=step(.80,oh(sc))*smoothstep(.20,.03,length(fract(sq)-.5-.3*(vec2(oh(sc+3.),oh(sc+8.))-.5)))*(.55+.45*sin(t*2.2+oh(sc+1.)*40.)); vec3 nt=s_night*(1.+2.2*smoothstep(.25,-.05,h))+s_star*sp*1.05;
      gl_FragColor=vec4(mix(nt,c,day),1.);
      ${LINEAR}
    }` });
const sunMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { t: T, pw: PW, heat: HEAT, out_: OUT, core: uni(col(C.sun.core)), warm: uni(col(C.sun.warm)) },
  vertexShader: `attribute float who; uniform float pw,t; varying vec2 v; varying float id; void main(){ id=who; v=position.xy; vec4 c=viewMatrix*modelMatrix*vec4(0.,0.,0.,1.); float s=length(modelMatrix[0].xyz); c.xy+=position.xy*s*(who>.5?${C.sun.veil.toFixed(2)}:${C.sun.halo.toFixed(2)}); if(who>.5) c.z+=1.05*s; gl_Position=projectionMatrix*c; }`,
  fragmentShader: `varying vec2 v; varying float id; uniform float t,pw,out_; uniform vec3 heat,core,warm; void main(){ float r=length(v), k=smoothstep(.10,.85,pw); if(r>1.||k<.004) discard;
      if(id>.5){ float g=pow(1.-r,2.6)*.060*out_*k*min(pw,1.5); gl_FragColor=vec4(heat*g,0.); }
      else { float R=${(C.sun.size / C.sun.halo).toFixed(4)}*(.45+.55*k)*(1.+.025*sin(t*2.3)), a=atan(v.y,v.x), disc=smoothstep(R,R*.90,r); float fl=.5+.5*sin(a*7.+t*.5+1.3*sin(a*3.-t*.7)); float cor=pow(max(0.,1.-r),4.)*.17+.50*smoothstep(R*(1.55+.50*fl),R*.95,r); vec3 c=heat*cor*(1.-disc)*min(1.25,pw); vec3 b=mix(warm,core,smoothstep(R,R*.35,r)); gl_FragColor=vec4((c+b*disc)*k,disc*k); }
      ${LINEAR}
    }` });
const shaftMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { t: T, pw: PW, heat: HEAT, out_: OUT },
  vertexShader: 'attribute vec3 q,sheet; varying vec3 Q; varying float side; void main(){ Q=q; vec4 w=modelMatrix*vec4(position,1.); side=abs(dot(normalize(mat3(modelMatrix)*sheet),normalize(cameraPosition-w.xyz))); gl_Position=projectionMatrix*viewMatrix*w; }',
  fragmentShader: `varying vec3 Q; varying float side; uniform float t,pw,out_; uniform vec3 heat; ${NOISE} void main(){ float a=pow(1.-Q.x,1.7)*sin(3.14159*clamp(Q.y,0.,1.))*smoothstep(.08,.55,side)*smoothstep(0.,.05,Q.x); a*=.55+.75*on(vec2(Q.x*5.-t*.35+Q.z*9.,Q.y*4.+Q.z*30.)); a*=.11*out_*smoothstep(.2,1.,pw)*min(pw,1.6); if(a<.003) discard; gl_FragColor=vec4(heat,a); ${'\n'}${LINEAR}${'\n'} }` });
const birdMat = sun => new THREE.ShaderMaterial({ side: THREE.DoubleSide, toneMapped: false, fog: false, uniforms: { sun, pw: PW, heat: HEAT, s_shade: SKY.s_shade },
  // pose = how high the wings are, how far they are folded, the lean in a turn, size
  vertexShader: `attribute float part; attribute vec3 iPos,iDir,cA,cB,cC; attribute vec4 pose; varying vec3 vC,vN,vW; varying float vK;
    void main(){ vec3 p=position, n=normal; vK=part; float s=sign(p.x), x=abs(p.x);
      if(part>1.5&&part<2.5||part>4.5){ float f=pose.y, a=pose.x*(1.-f), a2=(pose.x*.55-.12)*(1.-f), in_=max(0.,x-.055), o=max(0.,x-.185); in_=min(in_,.13); vec2 w=vec2(.055+cos(a)*in_+cos(a+a2)*o, sin(a)*in_+sin(a+a2)*o); w=mix(w,vec2(.072+.010*sin(in_*20.),-.012),f); p.z=mix(p.z,p.z*.55-.02-x*.52,f); p.x=s*w.x; p.y=p.y+w.y; n=normalize(vec3(-s*sin(a+a2),cos(a+a2),0.)); if(f>.5) n=vec3(s,.35,0.); }
      p*=pose.w; vec3 z=normalize(iDir), r=normalize(cross(vec3(0.,1.,0.),z)), u=cross(z,r); float cb=cos(pose.z), sb=sin(pose.z); vec3 r2=r*cb+u*sb, u2=u*cb-r*sb; vec3 q=iPos+r2*p.x+u2*p.y+z*p.z; vN=mat3(modelMatrix)*(r2*n.x+u2*n.y+z*n.z); vec4 w=modelMatrix*vec4(q,1.); vW=w.xyz; vC=part<.5?cA:part<1.5?cB:part<2.5?cC:part<3.5?vec3(.03,.02,.028):part<4.5?cC:mix(cC,cB,.75); gl_Position=projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 vC,vN,vW; varying float vK; uniform vec3 sun,heat,s_shade; uniform float pw; void main(){ vec3 n=normalize(vN), l=sun-vW; float d=length(l); l/=d; vec3 v=normalize(cameraPosition-vW); if(!gl_FrontFacing&&vK>1.5) n=-n; float nl=dot(n,l), k=smoothstep(.1,.8,pw);
      float lit=smoothstep(-.25,.55,nl); vec3 c=vC*mix(s_shade*.62,vec3(1.08,.98,.84),lit*k+.10*(1.-k)); c*=mix(.16,1.,k); float back=max(0.,dot(-v,l)); if(vK>1.5&&vK<2.5||vK>3.5) c+=vC*heat*back*back*.75*k; float e=1.-abs(dot(n,v)); c+=heat*e*e*(.18+.8*back)*.6*k; gl_FragColor=vec4(c,1.);
      ${LINEAR}
    }` });
const mistMat = sun => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, fog: false, uniforms: { sun, t: T, pw: PW, s_cloud: SKY.s_cloud, s_shade: SKY.s_shade, heat: HEAT },
  // small clouds: they rise from the floor of the cage, roll out between the bars and are gone
  vertexShader: `attribute vec4 seat; attribute vec3 from,to; uniform float t,pw; varying vec2 v; varying float a,id; varying vec3 vW; void main(){ float u=fract(t*(.050+.03*seat.y)+seat.x); id=seat.z; vec3 c=mix(from,to,smoothstep(0.,1.,u)); c.y+=.10*sin(u*3.14159)-.12*u*u; vec4 w=modelMatrix*vec4(c,1.); vW=w.xyz; vec4 m=viewMatrix*w; float s=(.13+.15*seat.w)*(.6+.7*u); m.xy+=position.xy*s*vec2(1.25,.85); a=sin(u*3.14159)*.62*smoothstep(.25,.9,pw); v=position.xy; gl_Position=projectionMatrix*m; }`,
  fragmentShader: `varying vec2 v; varying float a,id; varying vec3 vW; uniform vec3 sun,s_cloud,s_shade,heat; uniform float t; ${NOISE} void main(){ float r=length(v), n=of(v*1.7+id*37.+vec2(0.,-t*.12)); float k=smoothstep(1.,.25,r+.55*(n-.5)*1.6); if(k*a<.01) discard; float lit=clamp(.55+.55*v.y+.6*(n-.5),0.,1.); gl_FragColor=vec4(mix(s_shade,s_cloud,lit)*.98+heat*.10,k*a);
      ${LINEAR}
    }` });
const floorMat = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { t: T, pw: PW, out_: OUT, heat: uni(col(C.floor.light)), H: uni(5), turn: uni(0), lean: uni(new THREE.Vector2()), bent: uni(0), b: uni(Array.from({ length: 4 }, () => new THREE.Vector2(0, -9))) },
  vertexShader: 'varying vec2 P; void main(){ P=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  // what a small sun at that height throws on the ground through bars and hoops. Shadows of the birds run through it
  fragmentShader: `varying vec2 P; uniform float t,pw,out_,H,turn,bent; uniform vec3 heat; uniform vec2 b[4],lean; ${NOISE} void main(){ vec2 p=P-lean; float r=length(p); float g=atan(p.x,p.y)-turn, dy=.62*H/max(r,.05);          // dy = how far below the sun this light left the cage
      float soft=.10+.018*r, cell=g/6.2831853*14., i=floor(cell), f=fract(cell); float wob=bent*(oh(vec2(mod(i,14.),3.))-.5)*.55; float bar=smoothstep(.11+soft,.05,abs(f-.5-wob)); 
      float hoop=smoothstep(.30,.08,abs(dy-.72)), rim=smoothstep(1.55,1.25,dy); float a=(1.-.88*bar)*(1.-.75*hoop)*rim; for(int k=0;k<4;k++){ float dg=atan(sin(g-b[k].x),cos(g-b[k].x)); float s=exp(-dg*dg*22.-(dy-b[k].y)*(dy-b[k].y)*9.); a*=1.-.8*s; }
      a*=pow(max(0.,1.-r/${(C.floor.size / 2).toFixed(1)}),1.5)*(1.+.05*sin(t*2.3)+.03*sin(t*7.1)); a*=.82+.3*on(P*1.3+t*.05); a*=${C.floor.strong.toFixed(3)}*out_*smoothstep(.15,1.,pw)*min(pw,1.6); if(a<.004) discard; gl_FragColor=vec4(heat,a);
      ${LINEAR}
    }` });

// ---------- a copy of him ----------
export function dressOrren(inst, body) {
  const bone = n => inst.getObjectByName(n), chest = bone('chest'); if (!chest || mine.has(body)) return; const drape = createDrape(inst, ORREN_DRAPE); if (!drape) return;
  const sun = uni(V(0, -99, 0)), box = new THREE.Group(), quiet = m => { m.frustumCulled = false; m.raycast = () => {}; m.castShadow = m.receiveShadow = false; m.userData.noOutline = m.userData.painted = true; return m; }; box.name = 'orrenMorning'; chest.add(box);
  const sky = quiet(new THREE.Mesh(shellGeo(), skyMat(sun))), orb = quiet(new THREE.Mesh(discGeo(), sunMat())), rays = quiet(new THREE.Mesh(shaftGeo(), shaftMat())); orb.position.copy(SUN); orb.renderOrder = 5; rays.renderOrder = 6; box.add(sky, orb, rays);
  // birds
  const B = birdGeo(), bg = new THREE.InstancedBufferGeometry(); bg.instanceCount = 4; bg.setAttribute('position', new THREE.BufferAttribute(B.P, 3)); bg.setAttribute('normal', new THREE.BufferAttribute(B.N, 3)); bg.setAttribute('part', new THREE.BufferAttribute(B.K, 1));
  const live = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(4 * k), k); a.setUsage(THREE.DynamicDrawUsage); bg.setAttribute(n, a); return a; }, iPos = live('iPos', 3), iDir = live('iDir', 3), iPose = live('pose', 4); ['cA', 'cB', 'cC'].forEach((n, k) => bg.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(C.birds.flatMap(b => b[k])), 3)));
  const birds = quiet(new THREE.Mesh(bg, birdMat(sun))); box.add(birds);
  // small clouds
  const mg = new THREE.InstancedBufferGeometry(), M = C.mist, P = puffGeo(); mg.index = P.index; mg.setAttribute('position', P.attributes.position); mg.instanceCount = M; const seat = [], from = [], to = [], v = V(); for (let i = 0; i < M; i++) { const a = (i % 2 ? 1 : -1) * (.1 + 1.25 * oh(i)) + (i % 5 === 4 ? Math.PI : 0); seat.push(i / M, oh(i + 9), oh(i + 20), oh(i + 31)); cageAt(a * .8, .121, .35 + .3 * oh(i + 5), v); from.push(v.x, v.y, v.z); cageAt(a, .118, 1.12 + .2 * oh(i + 3), v); to.push(v.x, v.y - .05, v.z); }
  mg.setAttribute('seat', new THREE.InstancedBufferAttribute(new Float32Array(seat), 4)); mg.setAttribute('from', new THREE.InstancedBufferAttribute(new Float32Array(from), 3)); mg.setAttribute('to', new THREE.InstancedBufferAttribute(new Float32Array(to), 3));
  const mist = quiet(new THREE.Mesh(mg, mistMat(sun))); mist.renderOrder = 7; box.add(mist);
  // the ground
  const plane = new THREE.PlaneGeometry(C.floor.size, C.floor.size); plane.rotateX(-Math.PI / 2); const floor = quiet(new THREE.Mesh(plane, floorMat())), F = floor.material.uniforms; floor.position.y = .10; floor.renderOrder = 2; body.add(floor);

  const rest = {}, leaf = { L: bone('doorL'), R: bone('doorR') }, swing = bone('swing'), bars = Array.from({ length: BARS }, (_, i) => bone('bar' + i)); bars.forEach((o, i) => { rest[i] = o.position.clone(); });
  const out = bars.map((_, i) => { const a = BA(i); return { r: V(Math.sin(a), 0, Math.cos(a)), t: V(Math.cos(a), 0, -Math.sin(a)) }; }), hit = new Float32Array(BARS), W = { q: new THREE.Quaternion(), q2: new THREE.Quaternion(), e: new THREE.Euler(), a: V(), b: V(), at: V(), was: V(), vel: V(), sway: V(), sv: V() };
  // every bird: where it is, where it wants to be, what it does
  const flock = C.birds.map((_, i) => ({ i, p: SUN.clone().add(V(.3 * Math.cos(i * 1.6), .1, .2 * Math.sin(i * 1.6))), v: V(), d: V(0, 0, 1), goal: V(), do: 'sit', where: i, left: 2 + i, fold: 1, flap: i, bank: 0, th: i * 1.57, look: 0, next: 1, hop: 0 }));
  const seats = [() => rod(-.17), () => rod(.17), () => cageAt(-.42, .1215, .72, W.at), () => cageAt(.55, .1215, .70, W.at), () => cageAt(-1.05, .1625, .90, W.at), () => cageAt(1.12, .1625, .90, W.at)];
  const rod = x => { W.at.set(x, -ROD + .055, 0).applyQuaternion(swing.quaternion).add(swing.position); W.at.y += 0; return W.at; };          // swing hangs from the chest bone, like the birds
  const free = b => { const t = [...seats.keys()].filter(k => !flock.some(o => o !== b && o.do !== 'fly' && o.where === k)); return t[Math.floor(Math.random() * t.length)] ?? 0; };
  function life(b, dt, clock) {
    const panic = L.panicNow, asleep = L.power < .22; b.left -= dt;
    if (b.do === 'sit') { if (!asleep && b.left <= 0 && !(L.power < .5 && b.i)) { b.do = 'fly'; b.left = 2.2 + 3.5 * Math.random() + panic * 3; b.v.y += .9; } }
    else if (b.do === 'fly') { if (asleep || b.left <= 0) { if (panic > .3 && !asleep && Math.random() < panic * .8) { b.do = 'bar'; b.where = Math.floor(Math.random() * BARS); b.left = .9; } else { b.do = 'land'; b.where = asleep ? b.i : free(b); b.left = 4; } } }
    else if (b.do === 'bar' && b.left <= 0) { b.do = 'fly'; b.left = .8 + Math.random() * 2; }
    const g = b.goal; let pull = 26, drag = 5.2, fast = 1;
    if (b.do === 'fly' || b.do === 'bar') { b.th += dt * (2.0 + 2.2 * panic) * (b.i % 2 ? -1 : 1); if (b.do === 'fly') g.set(Math.cos(b.th) * (.37 + .05 * Math.sin(b.th * .7)), .10 + .26 * Math.sin(b.th * .61 + b.i * 2.1) + .10 * panic * Math.sin(clock * 7 + b.i * 5), Math.sin(b.th) * .25).add(SUN); else { cageAt(BA(b.where), .205, .84, g); pull = 60; if (b.p.distanceTo(g) < .10) { hit[b.where] = 1; b.do = 'fly'; b.left = .5 + Math.random() * 1.6; b.v.multiplyScalar(-1.1); } } }
    else { g.copy(seats[b.where]()); if (b.do === 'land') { const far = b.p.distanceTo(g); if (far > .16) g.y += .06; if (far < .05) { b.do = 'sit'; b.left = asleep ? 1 : (2.5 + 5 * Math.random()) * (1 - .85 * panic); b.look = Math.random() * 2 - 1; } } else { pull = 160; drag = 22; } }
    W.a.subVectors(g, b.p).multiplyScalar(pull * dt); b.v.add(W.a).multiplyScalar(Math.exp(-drag * dt)); b.p.addScaledVector(b.v, dt);
    // out of the sun, and out of each other's way
    if (b.do !== 'sit') { W.a.subVectors(b.p, SUN); const r = W.a.length(), R = C.sun.size + .10; if (r < R) b.p.addScaledVector(W.a, (R - r) / Math.max(r, .01)); for (const o of flock) if (o !== b) { W.a.subVectors(b.p, o.p); const r = W.a.length(); if (r < .22 && r > .001) b.v.addScaledVector(W.a, dt * 14 * (.22 - r) / r); } }
    const flying = b.do !== 'sit', speed = b.v.length(); b.fold += ((flying ? 0 : 1) - b.fold) * Math.min(1, dt * (flying ? 14 : 8));
    if (flying) { W.a.copy(b.v); W.a.y *= .55; if (W.a.lengthSq() > .002) b.d.lerp(W.a.normalize(), Math.min(1, dt * 9)).normalize(); b.flap += dt * (24 + 10 * panic + (b.do === 'land' ? 12 : 0)); b.bank += (Math.max(-.7, Math.min(.7, -(b.i % 2 ? -1 : 1) * .45)) - b.bank) * Math.min(1, dt * 5); }
    else { if (!asleep && (b.next -= dt) <= 0) { b.next = .25 + Math.random() * 1.3; b.look = (Math.random() * 2 - 1) * 1.5; if (Math.random() < .3) b.hop = 1; } W.a.set(Math.sin(b.look), asleep ? -.35 : .10, Math.cos(b.look)).normalize(); b.d.lerp(W.a, Math.min(1, dt * 22)).normalize(); b.bank *= .9; }          // they look about in jerks, like birds do
    b.hop = Math.max(0, b.hop - dt * 5); const up = b.hop > 0 ? Math.sin(b.hop * Math.PI) * .05 : 0;
    iPos.setXYZ(b.i, b.p.x, b.p.y + up, b.p.z); iDir.setXYZ(b.i, b.d.x, b.d.y, b.d.z); iPose.setXYZW(b.i, Math.sin(b.flap) * 1.05 + .15, b.fold, b.bank, C.birdSize);
  }
  const me = { body, box, floor, drape, flock, off: false, sun: sun.value, sky, birds, bits: [sky, orb, rays, birds, mist, floor] }; mine.set(body, me); let clock = 0, first = true;
  drape.after = dt => {
    clock += dt; if (me.off) return; T.value = clock;
    orb.updateWorldMatrix(true, false); sun.value.setFromMatrixPosition(orb.matrixWorld); U.ocSun.value.copy(sun.value);
    // the two leaves and the bars
    const o = L.openNow, jolt = .03 * L.panicNow * Math.sin(clock * 31) * (Math.sin(clock * 2.7) > .75 ? 1 : 0); leaf.L.quaternion.setFromEuler(W.e.set(0, o * 2.15 + jolt, 0)); leaf.R.quaternion.setFromEuler(W.e.set(0, -o * 2.05 - jolt, 0));
    for (let i = 0; i < BARS; i++) { hit[i] = Math.max(0, hit[i] - dt * 4.5); const front = i < 3 || i > 10 ? 1 : .45, away = i < 4 || i > 9 ? 1 : -.12, side = i < 7 ? 1 : -1, w = L.bentNow * front * (.55 + .75 * oh(i + 2)), s = hit[i] * Math.sin(clock * 60) * .030; bars[i].position.copy(rest[i]).addScaledVector(out[i].r, w * .115 * away + s + L.burstNow * .5 * front).addScaledVector(out[i].t, (i === 0 || i === 13 ? side * .135 : side * .10 * (oh(i + 40) - .35)) * w); }
    // the swing hangs down, whatever he does, and is late in everything
    chest.getWorldQuaternion(W.q); W.at.setFromMatrixPosition(swing.matrixWorld); if (first || W.was.distanceToSquared(W.at) > 4) W.was.copy(W.at); W.vel.subVectors(W.was, W.at).multiplyScalar(.9 / Math.max(dt, .008)); W.was.copy(W.at); W.a.set(0, -1, 0).addScaledVector(W.vel, .16).normalize().applyQuaternion(W.q2.copy(W.q).invert()); W.sv.addScaledVector(W.b.subVectors(W.a, W.sway), 60 * dt).multiplyScalar(Math.exp(-2.6 * dt)); W.sway.addScaledVector(W.sv, dt); W.b.copy(W.sway); if (W.b.y > -.75) W.b.y = -.75; W.b.normalize(); swing.quaternion.setFromUnitVectors(W.a.set(0, -1, 0), W.b); if (first) W.sway.set(0, -1, 0);
    if (birds.visible) { for (const b of flock) life(b, dt, clock); iPos.needsUpdate = iDir.needsUpdate = iPose.needsUpdate = true; }
    // the light on the ground follows his chest, and the birds' shadows run through it
    if (floor.visible) { body.updateWorldMatrix(true, false); const y0 = drape.floor ?? body.matrixWorld.elements[13]; W.a.copy(sun.value); body.worldToLocal(W.a); F.lean.value.set(W.a.x, W.a.z); F.H.value = Math.max(1.5, sun.value.y - y0); W.b.set(0, 0, 1).applyQuaternion(W.q); body.getWorldQuaternion(W.q2).invert(); W.b.applyQuaternion(W.q2); F.turn.value = Math.atan2(W.b.x, W.b.z); F.bent.value = L.bentNow + o; flock.forEach((b, i) => { const x = b.p.x - SUN.x, z = b.p.z - SUN.z, r = Math.hypot(x, z) || .01; F.b.value[i].set(Math.atan2(x, z), birds.visible ? -(b.p.y - SUN.y) / r * .62 + .35 : -9); }); }
    first = false;
  };
}
export const drapeOf = body => mine.get(body)?.drape || null;
// the shape he leaves behind is only a shape
export function plain(body) { const M = mine.get(body); if (!M) return; M.off = true; for (const o of M.bits) o.visible = false; }
export const birdsGone = (body, gone) => { const M = mine.get(body); if (M) M.birds.visible = !gone; };
export const sunOf = body => mine.get(body)?.sun || null;

// ---------- what the fight turns up and down ----------
function control() {
  let n = 1, t = 0, power = 1, flash = 0, up = null, stop = 0, sing = 0, dark = false, forced = null, blades = [0, 0], want = [0, 0], held = null;
  const goal = new THREE.Color(), B = C.blades.rest, A = {
    openNow: 0, bentNow: 0, panicNow: C.panic[0], burstNow: 0,
    get power() { return power; }, get uniforms() { return U; },
    phase(p) { n = p; }, flash(k = 1) { flash = Math.max(flash, k); }, charge(s) { up = { t: 0, for: s }; },
    stop(s) { stop = s; up = null; dark = false; want = [0, 0]; },          // his cage swings open and the morning pours out
    sing(s) { sing = s; },                                                   // the leaves open for his birds and shut again
    night(on) { dark = on; },                                                // he shuts the sun away
    blade(a, b) { want = [a, b]; },                                          // light in the long and in the broad sword
    force(v) { forced = v; if (v !== null) power = v; },                     // the scenes: his light by hand
    pose(o) { held = o; if (o) { for (const k of ['open', 'bent', 'burst', 'panic']) if (o[k] !== undefined) A[k + 'Now'] = o[k]; } },
    clear(keep) { up = null; stop = sing = 0; flash = 0; dark = false; forced = null; held = null; want = [0, 0]; A.burstNow = 0; if (!keep) { n = 1; A.bentNow = 0; A.openNow = 0; paint(1); } },
    update(dt) {
      t += dt; const calm = graphics.reduceFlash; stop = Math.max(0, stop - dt); sing = Math.max(0, sing - dt); let to = stop > .2 ? 1.45 : dark ? .30 : 1 + (calm ? 0 : .05 * Math.sin(t * 2.1)); if (up) { up.t += dt; to += .4 * Math.min(1, up.t / up.for); if (up.t > up.for) up = null; }
      power += (to - power) * Math.min(1, dt * (stop > .2 ? 7 : dark ? 5 : 3)); if (forced !== null) power = forced; flash = Math.max(0, flash - dt * 2.2);
      if (!held) { const o = stop > .3 ? 1 : sing > .35 ? .82 : 0, k = n - 1; A.openNow += (o - A.openNow) * Math.min(1, dt * (o ? 11 : 5)); A.bentNow += (C.bent[k] - A.bentNow) * Math.min(1, dt * 6); A.panicNow += ((stop > .2 ? .7 : C.panic[k]) - A.panicNow) * Math.min(1, dt * 3); A.burstNow = 0; }
      for (const i of [0, 1]) blades[i] += (Math.max(B, want[i]) - blades[i]) * Math.min(1, dt * (want[i] > blades[i] ? 7 : 4)); U.ocBladeA.value = blades[0]; U.ocBladeB.value = blades[1]; U.ocFlash.value = calm ? flash * .3 : flash; paint(Math.min(1, dt * 2.5));
    },
  };
  function paint(k) { for (const c of ['top', 'mid', 'low', 'line', 'cloud', 'shade']) SKY['s_' + c].value.lerp(goal.setRGB(...C.sky[c][n - 1], THREE.LinearSRGBColorSpace), k); HEAT.value.lerp(goal.setRGB(...C.sun.heat[n - 1], THREE.LinearSRGBColorSpace), k); PW.value = U.ocPw.value = power; OUT.value += ((C.out[n - 1] + A.openNow * .7) - OUT.value) * k; }
  const force = A.force; A.force = v => { force(v); PW.value = U.ocPw.value = power; };
  return A;
}
export const orrenLight = control(), L = orrenLight;   // there is one Orren at a time
