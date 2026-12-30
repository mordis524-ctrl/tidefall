// THE WORLD BOSSES' BLOWS (Brasscap the Burrower, Mistralune): something really comes out of the ground or down from the sky.
// Colors and sizes: js/data/animations.js (ids "brass..." and "moon..."). When which one plays: `look` in js/data/valeGiants.js.
//   giantSpikes    basalt spikes with brass tips burst out of the floor in a wave, stand, crumble
//   giantMound     a hump of earth that races along (the caller moves it: `actor`), a furrow of broken turf behind it
//   giantBreakout  the floor bulges and cracks, then bursts: slabs, dirt, a torn hole
//   giantPlates    the plates of the floor heave up in a ring, molten light under them
//   giantStar      a star lights up in the sky, falls with a tail, sticks in a glowing crater and goes out
//   giantHalo      a ring of moonlight comes down and closes
//   giantSwipe     SWINGS: claws or antlers go across in front of him: furrows that glow and cool, or a crescent of moonlight
// Every look starts with the warning: s.hit = seconds until the blow lands, s.duration = everything.
// SPEED: each layer is one mesh whose pieces move in the shader, so a blow costs a handful of draw calls and no work per frame. Shapes are built
// once and kept. Sizes and counts go in as uniforms: another text would be another program, and the loading screen can only prepare what it knows.
import * as T from 'three';
import { NOISE, flatPlane, lookShader as shader } from './lookKit.js';
import { sat, ease, tint } from './bossFx.js';

const V3 = c => new T.Vector3(...c), TAU = 2 * Math.PI;
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const kept = new Map(), keep = (key, make) => { let g = kept.get(key); if (!g) kept.set(key, g = make()); return g; };

const SUN = '.68,.82';   // how far a shadow reaches for each metre of height (the sun of Bellwake)
// ---------- solid pieces: rock, brass, turf, glowing glass ----------
// One geometry of many pieces. Each corner knows its piece: at = [x, z, direction it leans or flies, lean], rnd = [delay 0..1, height, dice, radius].
// uv = [round it, height 0..1]. kind: 0 rises out of the floor and sinks again · 1 is thrown · 2 a plate that heaves
const MOVE = `
  vec3 roll(vec3 v,vec3 ax,float a){return v*cos(a)+cross(ax,v)*sin(a)+ax*dot(ax,v)*(1.-cos(a));}
  float back(float x){x=clamp(x,0.,1.);float y=x-1.;return 1.+2.4*y*y*y+1.4*y*y;}`;
const PLACE = `
  vec3 p=position; float D=rnd.x,H=rnd.y,Z=rnd.z; vec3 way=vec3(sin(at.z),0.,cos(at.z)),axis=vec3(way.z,0.,-way.x); vec3 fat=normalize(position-vec3(0.,H*.45*step(kind,.5)+H*.5*step(1.5,kind),0.)+1e-4)*ink;
  p+=fat; shown=1.; near=0.;
  if(kind<.5){ float b=hit-lead+D*wave, e=back((t-b)/rise), poke=.13*smoothstep(b-.42,b-.05,t)*(1.+.3*sin(t*70.+Z*40.)), c=clamp((t-hit-stand-Z*.35)/.55,0.,1.);
    float up=max(e*step(b,t),poke); p=roll(p,axis,at.w*(.6+.4*up)+c*.35*(Z-.3)); p.y+=-(1.-up)*H*1.08-c*c*H*1.15; p.xz+=at.xy+way.xz*(.05*sin(t*95.+Z*9.)*step(.001,c)*(1.-c)); near=1.-smoothstep(0.,.5,t-b); }
  else if(kind<1.5){ float u=t-hit-D*wave, on=step(0.,u), vy=up_*(.45+.75*Z), fall=2.*vy/g_, fly=min(u,fall), late=clamp((u-fall)/.16,0.,1.), far=out_*(.35+.8*fract(Z*7.3)); vec3 ax=normalize(vec3(sin(Z*50.),.4,cos(Z*31.)));
    p=roll(p,ax,(7.+9.*Z)*fly+late*.5); p*=on*(1.-smoothstep(stand,stand+.45,u-fall*.6)); float y=vy*fly-.5*g_*fly*fly; p.y+=max(y,0.)+rnd.w*.35; p.xz+=at.xy+way.xz*far*(fly+.10*late); near=1.-smoothstep(0.,.7,u); shown=on; }
  else { float b=hit-lead+D*wave, u=t-b, rise_=back(u/rise), down=smoothstep(stand,stand+.20,u), k=rise_*step(0.,u)*(1.-down*(.80+.16*Z)), rest=smoothstep(stand+.75,stand+1.15,u), hum=.5+.5*sin(t*40.+Z*30.); p=roll(p,axis,at.w*(k+.10*down)); p.y+=mix(-H-.02,up_*(.55+.75*Z),k)-rest*(H*.6+.5)+.05*sin(t*52.+Z*20.)*k*(1.-down); p.xz+=at.xy+way.xz*k*.25; near=1.-smoothstep(0.,1.1,u); shown=step(-.02,u)*step(u,stand+1.15); }
  if(shown<.5)p=vec3(0.,-9.,0.);`;
const PAINT = `
  vec3 nn=normalize(cross(dFdx(W),dFdy(W))); float g=n(W.xz*2.3+W.y*1.7), f=n(vec2(q.x*9.+Z_*31.,q.y*13.)), s=dot(nn,normalize(vec3(-.62,.70,.22)))*.5+.5, v=smoothstep(.22,.98,s+.20*(g-.5));
  vec3 rock=v<.5?mix(deep,body,v*2.):mix(body,lit,v*2.-1.); c=rock; float y=q.y;
  if(mat_<.5){ float zig=.52+.16*abs(fract(q.x*3.+Z_*3.)*2.-1.)+.05*(f-.5); float cap=step(zig,y); vec3 br=v<.45?mix(metal*.28,metal,v/.45):mix(metal,shine,(v-.45)/.55); br=mix(br,shine*1.05,smoothstep(.80,.95,n(vec2(q.x*7.+Z_*9.,y*2.5+W.y*.6)))*.7); c=mix(c,br,cap);
    float seam=smoothstep(.075,.0,abs(y-zig+.03)); float vein=smoothstep(.10,.02,abs(n(vec2(q.x*5.+Z_*17.,y*4.))-.5))*(1.-cap)*smoothstep(.75,.1,y); c=mix(c,glow,clamp(seam*.95+vein*(.25+.75*heat*near_),0.,1.)*(.35+.65*heat)); }
  else if(mat_<1.5){ float top=smoothstep(.55,.75,nn.y)*step(.93,y); vec3 turf_=mix(turf*vec3(.42,.72,1.15),turf*vec3(1.5,1.05,.75),smoothstep(.3,.7,n(W.xz*.45+4.))); turf_*=.80+.35*g; float bl=n(vec2(W.x*11.+W.z*2.,W.z*3.6)); turf_=mix(turf_,turf*vec3(2.2,1.45,1.),smoothstep(.62,.74,bl)*.6); turf_*=1.-.35*smoothstep(.72,.60,n(W.xz*2.9+7.)+.5*nn.y-.32); turf_*=.55+.55*smoothstep(.55,.95,nn.y); vec3 side=mix(rock,body*.8,step(.5,fract(y*3.+f*.4))*.35); side=mix(side,turf*.45,smoothstep(.80,.90,y+.10*(f-.5))); side=mix(glow,side,smoothstep(.02,.26+.16*(f-.5),y)); c=mix(side,turf_,top); if(!gl_FrontFacing)c=deep; }
  else if(mat_<2.5){ c=mix(c,turf*(.30+1.3*v),step(.55,Z_)*smoothstep(.45,.62,nn.y+.3*(g-.5))); if(!gl_FrontFacing)c=deep; c=mix(c,glow,near_*heat*smoothstep(.62,.80,g)); }
  else { float core=smoothstep(.15,.9,v); c=mix(body,lit,core); c=mix(c,shine,smoothstep(.78,.98,v)); c=mix(c,glow,(1.-y)*.35); }
  if(ink>0.)c=line;`;
function solid(group, geo, s, o) {
  const U = { k: 0, t: 0, hit: s.hit, lead: .14, wave: .26, rise: .15, stand: .9, up_: 6, out_: 4, g_: 17, heat: 1, kind: 0, mat_: 0, ...o };
  U.kind ??= 0; const cols = { deep: s.shadow, body: s.color, lit: s.edge, glow: s.foam, metal: s.metal || s.color, shine: s.shine || s.edge, turf: s.turf || s.color, line: s.ink || [.055, .018, .085], shade: s.shade || [.028, .30, .22], ...(o.colors || {}) }; delete U.colors; delete U.outline; delete U.shadow;
  const uniforms = {}; for (const n in U) uniforms[n] = { value: U[n] }; for (const n in cols) uniforms[n] = { value: V3(cols[n]) }; uniforms.you = { value: s.focus || new T.Vector3(0, -99, 0) };   // the hero: whatever stands in front of him breaks up into dots
  const head = Object.keys(U).map(n => `uniform float ${n};`).join('') + Object.keys(cols).map(n => `uniform vec3 ${n};`).join('') + 'uniform vec3 you;uniform float ink;varying vec2 q;varying vec3 W,off;varying float Z_,near_;';
  const make = (ink, side) => {
    const m = new T.Mesh(geo, new T.ShaderMaterial({ side, toneMapped: false, uniforms: { ...uniforms, ink: { value: ink } },
      vertexShader: head + 'attribute vec4 at,rnd;' + NOISE + MOVE + `void main(){ float shown,near; ${PLACE} q=uv; Z_=rnd.z; near_=near; vec4 w=modelMatrix*vec4(p,1.); W=w.xyz; vec4 mv=viewMatrix*w,hv=viewMatrix*vec4(you+vec3(0.,.9,0.),1.); off=vec3(mv.xy/mv.z*hv.z-hv.xy,mv.z-hv.z); gl_Position=projectionMatrix*mv; }`,
      fragmentShader: head + NOISE + `void main(){ if(off.z>.2){ vec2 z=mod(floor(gl_FragCoord.xy),4.); float d4=fract((z.x*5.+z.y*11.+mod(z.x*z.y,3.)*3.)/16.); if(smoothstep(.95,1.7,length(off.xy))<.18+.8*d4)discard; } vec3 c; ${PAINT} gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }` }));
    m.frustumCulled = false; m.userData.shared = true; m.userData.painted = true; group.add(m); return m;
  };
  if (o.shadow ?? (U.kind !== 1 || U.mat_ === 1)) {   // the shadow on the floor: the same pieces laid flat, away from the sun. The darker of two colors wins, so pieces never add up
    const m = new T.Mesh(geo, new T.ShaderMaterial({ side: T.DoubleSide, transparent: true, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendEquation: T.MinEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { ...uniforms, ink: { value: 0 } },
      vertexShader: head + 'attribute vec4 at,rnd;varying float high;' + NOISE + MOVE + `void main(){ float shown,near; ${PLACE} vec4 w=modelMatrix*vec4(p,1.); high=w.y; w.xz+=max(w.y,0.)*vec2(${SUN}); w.y=.13; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: head + 'varying float high;void main(){ if(high<0.)discard; gl_FragColor=vec4(mix(shade,vec3(.6),smoothstep(3.,8.,high)),1.); }' })); m.frustumCulled = false; m.userData.shared = m.userData.painted = true; m.renderOrder = 4; group.add(m);
  }
  make(0, T.DoubleSide); if (o.outline !== 0) make(o.outline || .055, T.BackSide);
  return (k, t) => { uniforms.k.value = k; uniforms.t.value = t; };
}
// list of { x, z, way, lean, delay, h, r, sides, rings: [[height 0..1, radius 0..1], ...] } -> geometry
function shapes(list, seed = 5) {
  const R = dice(seed), pos = [], uv = [], at = [], rnd = [];
  for (const o of list) {
    const z = o.z01 ?? R(), n = o.sides || 6, spin = R() * TAU, rings = o.rings.map(([y, r], j) => Array.from({ length: n }, (_, i) => { const a = spin + i / n * TAU + (R() - .5) * .35, q = r * o.r * (.82 + .36 * R()); return [Math.sin(a) * q * (o.wide || 1), (y + (j && j < o.rings.length - 1 ? (R() - .5) * .07 : 0)) * o.h, Math.cos(a) * q]; }));
    const put = (p, u, v) => { pos.push(...p); uv.push(u, v); at.push(o.x, o.zz, o.way || 0, o.lean || 0); rnd.push(o.delay || 0, o.h, z, o.r); };
    for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) { const b = (i + 1) % n, A = rings[j], B = rings[j + 1], y0 = o.rings[j][0], y1 = o.rings[j + 1][0], u0 = i / n, u1 = (i + 1) / n; put(A[i], u0, y0); put(A[b], u1, y0); put(B[i], u0, y1); put(B[i], u0, y1); put(A[b], u1, y0); put(B[b], u1, y1); }
    const last = rings.at(-1), c = last.reduce((s, p) => s.map((v, i) => v + p[i] / n), [0, 0, 0]); for (let i = 0; i < n; i++) { put(last[i], i / n, 1); put(last[(i + 1) % n], (i + 1) / n, 1); put(c, .5, 1); }
  }
  const g = new T.BufferGeometry(); for (const [name, l, k] of [['position', pos, 3], ['uv', uv, 2], ['at', at, 4], ['rnd', rnd, 4]]) g.setAttribute(name, new T.Float32BufferAttribute(l, k)); return g;
}
const SPIKE = [[-.12, 1.02], [.30, .92], [.62, .66], [.86, .30], [1, .02]], STUMP = [[-.2, 1], [.45, .92], [.8, .62], [1, .3]], LUMP = [[-.5, .45], [-.2, 1], [.25, .95], [.5, .4]];
const rubble = (n, size, spread, seed) => keep(['rubble', n, size, spread, seed].join(), () => { const R = dice(seed); return shapes(Array.from({ length: n }, (_, i) => { const a = i * 2.399 + R() * .5, d = spread * Math.sqrt(R()), q = size * (.45 + .9 * R() * R() + .2 * R()); return { x: Math.sin(a) * d, zz: Math.cos(a) * d, way: a, h: q * 1.3, r: q, sides: 5, delay: R() * .6, rings: LUMP, wide: .7 + R() * .7 }; }), seed); });
// a torn rim of broken pieces that lean outward, around a hole
const rimOf = (R0, n, h, seed) => keep(['rim', R0, n, h, seed].join(), () => { const R = dice(seed); return shapes(Array.from({ length: n }, (_, i) => { const a = (i + .7 * (R() - .5)) / n * TAU, d = R0 * (.94 + .16 * R()), q = R0 * TAU / n * (.42 + .28 * R()); return { x: Math.sin(a) * d, zz: Math.cos(a) * d, way: a, lean: .55 + .5 * R(), h: h * (.6 + .8 * R()), r: q, sides: 5, delay: R() * .3, rings: STUMP }; }), seed); });

// ---------- clouds of dust: thick, painted, with a lit side ----------
function dust(group, s, { n = 18, radius = 2, out = 2, up = 1.2, size = 1.5, at = s.hit, life = .9, wave = 0, colors, order = 6 }) {
  const geo = keep('dust' + n, () => { const R = dice(77), pos = [], uv = [], rnd = []; for (let i = 0; i < n; i++) { const z = [i / n * TAU + (R() - .5) * .6, R(), R(), R()]; for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) { pos.push(0, 0, 0); uv.push(x, y); rnd.push(...z); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('rnd', new T.Float32BufferAttribute(rnd, 4)); return g; });
  const c = colors || s.dust, U = { t: 0, start: at, life, R0: radius, far: out, up_: up, size, wave }, uniforms = {}; for (const k in U) uniforms[k] = { value: U[k] }; ['deep', 'body', 'lit'].forEach((k, i) => { uniforms[k] = { value: V3(c[i]) }; }); uniforms.you = { value: s.focus || new T.Vector3(0, -99, 0) };   // the hero: the dust thins out in front of him
  const head = Object.keys(U).map(k => `uniform float ${k};`).join('') + 'uniform vec3 deep,body,lit,you;varying vec2 q,off;varying vec3 z;';
  const m = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms, vertexShader: head + `attribute vec4 rnd; void main(){ q=uv; float d=.45+.6*sqrt(rnd.y), u=clamp((t-start-rnd.w*.12-wave*d)/(life*(.7+.5*rnd.z)),0.,1.), e=1.-pow(1.-u,3.); z=vec3(u,rnd.z,step(start+rnd.w*.12+wave*d,t)); vec3 p=vec3(sin(rnd.x),0.,cos(rnd.x))*(R0*d+far*e*(.5+.7*rnd.z)); float sz=size*(.55+.75*rnd.y)*(.35+.75*e); p.y=sz*.42+up_*e*(.4+rnd.w); vec4 mv=modelViewMatrix*vec4(p,1.); mv.xy+=uv*sz; vec4 hv=viewMatrix*vec4(you+vec3(0.,.9,0.),1.); off=mv.xy/mv.z*hv.z-hv.xy; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: head + NOISE + `void main(){ if(z.z<.5||z.x>=1.)discard; vec2 o=vec2(z.y*37.,z.y*11.); float w=n(q*1.9+o)*.6+n(q*4.3+o*2.)*.4, d=length(q)+.62*(w-.42), hole=smoothstep(.35,1.,z.x), a=smoothstep(.84,.58,d)*smoothstep(hole-.06,hole+.06,1.05-.75*n(q*2.6+o+3.)-.3*d*hole); if(a<.02)discard;
      float lite=q.y*.75-q.x*.50+1.1*(w-.5); vec3 c=mix(body,lit,smoothstep(-.35,.40,lite)); c=mix(mix(deep,body,.45),c,smoothstep(-.85,-.25,lite)); c=mix(c,lit*1.12,smoothstep(.40,.75,lite)*.6); a*=mix(.16,1.,smoothstep(.75,1.9,length(off))); gl_FragColor=vec4(c,a*.80);
      #include <colorspace_fragment>
    }` })); m.frustumCulled = false; m.renderOrder = order; m.userData.shared = true; group.add(m);
  return (k, t) => { uniforms.t.value = t; };
}

// ---------- on the floor ----------
// Cracks that run outward with light deep in them. open = how far they have run, heat = how bright, gone = fading out
function cracks(group, s, R, count, { order = 3, y = .17, hole = 0 } = {}) {
  const U = { Rz: { value: R }, cnt: { value: count }, open: { value: 0 }, heat: { value: 0 }, gone: { value: 0 }, hole: { value: hole } };
  const m = shader(group, flatPlane(R * 1.08), s, `vec2 p=P.xz/Rz; float r=length(p), g=atan(p.x,p.y)+3.14159, best=9., deepness=0.; a=0.;
    for(int j=-1;j<=1;j++){ float i=mod(floor(g/6.28318*cnt)+float(j)+cnt,cnt), h1=h(vec2(i,3.)), h2=h(vec2(i,8.)), h3=h(vec2(i,15.)), at=(i+.5+.6*(h1-.5))/cnt*6.28318, reach=(.62+.38*h2)*open;
      for(int b=0;b<2;b++){ float fk=float(b), r0=.26+.28*h3, turn=fk*(h1>.5?1.:-1.)*.55*max(0.,r-r0), jag=(n(vec2(r*9.+i*7.,i+fk*5.))-.5)*.30+(n(vec2(r*26.+i*3.,i*2.+fk))-.5)*.09; if(b==1&&r<r0)continue;
        float da=g-at-turn-jag/max(r*2.4,.55); da=atan(sin(da),cos(da)); float taper=clamp(1.-r/max(reach*(b==1?.86:1.),.01),0.,1.); if(taper<=0.)continue; float w=(b==1?.036:.062)*pow(taper,.7)*(.5+n(vec2(r*22.+i,i*4.+fk))), d=abs(da)*r-w; if(d<best){best=d;deepness=taper;} } }
    float ink=smoothstep(.012,-.004,best), rimm=smoothstep(.050,.006,best)*(1.-ink), core=smoothstep(.0,-.014,best); c=mix(deep*.5,foam,clamp(core*heat+heat*.35*ink,0.,1.)); a=ink*.97; if(rimm*.75>a){ c=mix(deep,mix(body,foam,heat*.8),.35+.5*heat); a=rimm*.75; }
    float hl=hole*(1.+.16*(n(vec2(g*4.,2.))-.5)+.10*(n(vec2(g*11.,5.))-.5)); if(hole>0.){ float pit=smoothstep(hl+.012,hl-.012,r); vec3 pc=mix(mix(foam,lit,.4),deep*.35,smoothstep(0.,.85,r/hl+.35*(n(p*9.+t*.5)-.5)+.9*(1.-heat))); c=mix(c,pc,pit); a=max(a,pit); float soil=smoothstep(hl+.28,hl+.02,r+.10*(n(p*14.)-.5))*(1.-pit); if(soil>a){ c=mix(deep,body,n(p*17.)); a=soil*.9; } }
    a*=1.-smoothstep(gone-.001,gone+.25,gone*1.25*(.6+.4*n(p*6.)))*step(.001,gone); a*=1.-gone*gone; if(a<.01)discard;`, { order, more: U }); m.position.y = y;
  return (t, open, heat, gone, hl = hole) => { U.open.value = open; U.heat.value = heat; U.gone.value = gone; U.hole.value = hl; m.material.uniforms.t.value = t; m.visible = gone < 1 && open > 0; };
}
// torn earth: a ragged patch of dark soil with clods in it. big = how far it has spread, gone = the grass closes over it again
function soil(group, s, R, { order = 2, y = .15, inner = 0 } = {}) {
  const U = { Rz: { value: R }, r0: { value: inner / R }, big: { value: 0 }, gone: { value: 0 } }, m = shader(group, flatPlane(R * 1.15), s, `vec2 p=P.xz/Rz; float r=length(p), w1=n(p*5.+3.), w2=n(p*15.), e=r+.20*(w1-.5)+.09*(w2-.5); a=smoothstep(big,big-.05,e)*smoothstep(r0-.10,r0,e+.02); float clod=smoothstep(.55,.72,n(p*24.)*.6+w2*.4); c=mix(deep*.8,body*.75,smoothstep(.3,.75,w1*.5+w2*.5)); c=mix(c,lit*.62,clod*.75); c=mix(c,deep*.5,smoothstep(big-.16,big-.04,e)*.6); a*=.93*smoothstep(gone*1.25-.2,gone*1.25,.12+n(p*7.+9.)+.001)*step(gone,.999); if(a<.01)discard;`, { order, more: U }); m.position.y = y;
  return (big, gone) => { U.big.value = big; U.gone.value = gone; m.visible = big > .01 && gone < 1; };
}
// a thick painted ring that runs out over the floor
function shock(group, s, R, { order = 5, y = .22, thick = .20 } = {}) {
  const m = shader(group, flatPlane(R * 1.06), s, `vec2 p=P.xz/Rz; float r=length(p), g=atan(p.x,p.y), u=1.-k, e=1.-u*u*u, w=thick*(.35+u), wob=.05*(n(vec2(g*4.+9.,1.))-.5)+.03*(n(vec2(g*13.+40.,3.))-.5), d=e-r+wob; float band=smoothstep(0.,.018,d)*smoothstep(w,w*.25,d), brush=n(vec2(g*9.,r*5.-k*3.)); a=band*(.35+.75*smoothstep(.25,.6,brush+.35*u)); float lip=smoothstep(.06*u+.012,.0,abs(d-.02)); c=mix(body,lit,smoothstep(w,.02,d)); c=mix(c,foam,lip); a=max(a,lip)*(1.-k*k); if(a<.01)discard;`, { order, more: { Rz: { value: R }, thick: { value: thick } } }); m.position.y = y;
  return u => { m.visible = u > 0 && u < 1; m.material.uniforms.k.value = sat(u); };
}
// light that faces the camera: a soft ball and a cross of rays
function flare(group, s, { order = 7 } = {}) {
  const U = { size: { value: 1 }, pw: { value: 0 }, rays: { value: 0 } }, m = shader(group, new T.PlaneGeometry(2, 2), s, `vec2 p=q*2.-1.; float r=length(p), x=abs(p.x), y=abs(p.y), ball=pow(max(0.,1.-r),2.6), ray=max(smoothstep(.055*(1.-y),0.,x),smoothstep(.055*(1.-x),0.,y))*pow(max(0.,1.-r),.6); vec2 o=vec2(p.x+p.y,p.x-p.y)*.7071; x=abs(o.x);y=abs(o.y); ray=max(ray,.8*max(smoothstep(.05*(.55-y),0.,x),smoothstep(.05*(.55-x),0.,y))*step(max(x,y),.55)); c=mix(body,foam,clamp(ball*1.6+ray*rays,0.,1.)); a=pw*clamp(ball+ray*rays*.95,0.,1.); if(a<.01)discard;`, { order, more: U });
  m.material.blending = T.AdditiveBlending; m.material.depthTest = false; const turn = new T.Quaternion();
  m.onBeforeRender = (r, sc, cam) => { m.quaternion.copy(group.getWorldQuaternion(turn).invert().multiply(cam.quaternion)); m.scale.setScalar(U.size.value); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); };
  return (at, size, power, rays = 0) => { m.position.set(...at); U.size.value = size; U.pw.value = power; U.rays.value = rays; m.visible = power > .005; };
}

// ====================================================== BRASSCAP ======================================================
function giantSpikes({ group, s, focus }) {
  s.focus = focus;
  const R = s.radius; group.rotation.y = 0;
  // rows of spikes from the middle outward; tall in the middle of the wave, a torn edge of small ones exactly at the rim
  const geo = keep('spikes', () => { const Q = dice(21), out = []; for (const [d, n, h, r, lean] of [[.40, 7, .44, .085, .20], [.60, 10, .60, .100, .26], [.80, 13, .68, .108, .31], [.95, 21, .30, .072, .42]]) for (let i = 0; i < n; i++) { const a = (i + .5 * (Q() - .5) + d * 3) / n * TAU, D = d + (Q() - .5) * .07, H = h * (.72 + .5 * Q()); out.push({ x: Math.sin(a) * D, zz: Math.cos(a) * D, way: a, lean: lean * (.7 + .6 * Q()), h: H, r: r * (.8 + .45 * Q()), sides: 5 + (i % 2), delay: d + Q() * .06, rings: SPIKE }); if (Q() > .35) out.push({ x: Math.sin(a + .13) * (D - .04), zz: Math.cos(a + .13) * (D - .04), way: a + .9, lean: .55, h: H * .42, r: r * .7, sides: 5, delay: d + .05, rings: SPIKE }); } return shapes(out, 9); });
  const body = new T.Group(); body.scale.set(R, R * .92, R); group.add(body);
  const lift = solid(body, geo, s, { lead: .17, wave: .24, rise: .13, stand: s.stand, outline: .05 / R }), stones = solid(group, rubble(34, .26, R * .8, 31), s, { kind: 1, mat_: 2, up_: 8.5, out_: 3.2, stand: .5, wave: .15 });
  const crack = cracks(group, s, R, 11), bed = soil(group, s, R), cloud = dust(group, s, { n: 20, radius: R * .95, out: 1.2, up: 1.0, size: 1.3, life: .85, wave: .16, at: s.hit - .13 }), late = dust(group, s, { n: 14, radius: R * .8, out: .6, up: .7, size: 1.2, life: .8, at: s.hit + s.stand + .22 }), ring = shock(group, s, R * 1.12);
  return (k, t) => { const u = t / s.hit, a = t - s.hit, end = sat((a - s.stand - .2) / .7); bed(1.02 * ease((a + .16) / .3), end); lift(k, t); stones(k, t); cloud(k, t); late(k, t); crack(t, ease(sat(u * 1.05)), u < 1 ? .25 + .75 * u * u : Math.max(0, 1 - a / 1.1), end); ring((a + .1) / .45); };
}

// the hump he pushes up from below. The caller moves the group; +Z is the way he goes
function mound(group, s, round = 0) {
  const R = s.radius, geo = keep('mound', () => { const g = new T.PlaneGeometry(2.9, 3.6, 46, 56).rotateX(-Math.PI / 2); g.translate(0, 0, -.35); const f = g.toNonIndexed(); g.dispose(); return f; }), U = { Rz: { value: R }, Hz: { value: s.height }, rise: { value: 0 }, turf: { value: V3(s.turf) }, far: { value: 0 }, round_: { value: round } };
  const m = shader(group, geo, s, `vec3 nn=normalize(cross(dFdx(W),dFdy(W))); float g=n(P.xz*1.7+far*vec2(0.,1.)), v=smoothstep(.2,.95,dot(nn,normalize(vec3(-.62,.7,.22)))*.5+.5+.18*(g-.5)); vec2 u=P.xz/Rz; float hh=P.y/(Hz*max(rise,.05)); if(P.y<.05)discard;
    vec3 soil=v<.5?mix(deep,body,v*2.):mix(body,lit,v*2.-1.), grass=turf*(.45+.75*v); vec2 w=vec2(u.x,u.y+far/Rz); float cell=9.,sec=9.; vec2 id=floor(w*2.6),fr=fract(w*2.6); for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 o=vec2(float(i),float(j)),z=o+vec2(h(id+o),h(id+o+7.))*.8+.1-fr;float d=dot(z,z);if(d<cell){sec=cell;cell=d;}else if(d<sec)sec=d;} float gap=sqrt(sec)-sqrt(cell); 
    float torn=smoothstep(.30,.75,hh+.35*(g-.5)); c=mix(grass,soil,torn); float open=smoothstep(.05+.16*torn,.02+.07*torn,gap); c=mix(c,mix(deep*.5,foam,smoothstep(.25,.8,hh)),open); a=1.;`, { side: T.DoubleSide, order: 0, more: U, vertex: `vec2 u=p.xz; float side=u.x/.98, along=u.y, nose=smoothstep(1.02,.15,along), tail=smoothstep(-2.15,-.5,along), dome=mix(pow(max(0.,1.-side*side),.8)*nose*tail,pow(max(0.,1.-dot(u,u)/.92),.75),round_); float l=n(p.xz*3.1+vec2(0.,far*.55))*.6+n(p.xz*7.+vec2(3.,far*.55))*.4; p.x*=Rz; p.z*=Rz; p.y=Hz*rise*dome*(.62+.75*l)-.02+.05*sin(t*60.+u.y*9.)*dome*rise;` });
  m.material.vertexShader = m.material.vertexShader.replace('varying vec3 P,N;', 'varying vec3 P,N,W;').replace('P=p;', 'P=p; W=(modelMatrix*vec4(p,1.)).xyz;'); m.material.fragmentShader = m.material.fragmentShader.replace('varying vec3 P,N;', 'varying vec3 P,N,W;'); m.material.transparent = false; m.material.depthWrite = true; m.userData.shared = m.userData.painted = true;
  return (t, rise, far) => { U.rise.value = rise; U.far.value = far; m.material.uniforms.t.value = t; m.visible = rise > .01; };
}
// s.path = [x, z] from where he dives (the middle of the look) to where he comes up; s.from, s.to = seconds he is on his way
function giantMound({ group, s, focus }) {
  s.focus = focus;
  const [px, pz] = s.path || [0, 6], L = Math.hypot(px, pz) || .01, yaw = Math.atan2(px, pz); group.rotation.y = yaw;
  const run = new T.Group(); group.add(run); const hump = mound(run, s), hole = cracks(group, s, s.radius * 1.9, 9, { hole: .5, y: .16 }), rim = solid(group, rimOf(1.5, 13, .75, 41), { ...s, hit: s.dive }, { mat_: 2, lead: .05, wave: .1, stand: s.duration - s.dive - .8 }), dig = solid(group, rubble(26, .24, 1.1, 43), { ...s, hit: s.dive }, { kind: 1, mat_: 2, up_: 7, out_: 3.4, stand: .4 }), puff = dust(group, s, { n: 12, radius: 1.5, out: 1.5, up: .8, size: 1.0, life: .65, at: s.dive - .05 });
  // broken turf left standing along his way: every piece comes up as he passes
  const way = new T.Group(); way.rotation.y = 0; group.add(way); const n = Math.max(3, Math.min(26, Math.round(L * 2.4))), furrow = solid(way, keep('furrow' + n, () => { const Q = dice(57); return shapes(Array.from({ length: n * 2 }, (_, i) => { const u = (Math.floor(i / 2) + .5) / n, sd = i % 2 ? 1 : -1; return { x: sd * (.62 + .3 * Q()), zz: 1.2 + u * .001 + Q() * .3, way: sd * (1.2 + .5 * Q()), lean: .5 + .5 * Q(), h: .55 + .5 * Q(), r: .32 + .2 * Q(), sides: 5, delay: u, rings: STUMP }; }), 8); }), { ...s, hit: s.from }, { mat_: 2, lead: 0, wave: s.to - s.from, rise: .12, stand: 1.0 });
  // the pieces are built in one spot and laid out along the path here, so any length can use the same shape
  way.children.forEach(m => { m.material.vertexShader = m.material.vertexShader.replace('if(shown<.5)', 'p.z+=D*path_;if(shown<.5)').replace('attribute vec4 at,rnd;', 'uniform float path_;attribute vec4 at,rnd;'); m.material.uniforms.path_ = { value: Math.max(0, L - 1.6) }; });
  const trail = dust(run, s, { n: 7, radius: 1.3, out: 1.0, up: .5, size: .7, life: .42, at: s.from });
  return (k, t) => {
    const u = sat((t - s.from) / (s.to - s.from)), e = u * u * (3 - 2 * u) * .6 + u * .4; run.position.z = L * e; hump(t, sat((t - s.from + .16) / .16) * (1 - sat((t - s.to + .06) / .16)), L * e);
    const loop = .34; trail(k, t < s.from ? 0 : s.from + ((t - s.from) % loop) * 1.2 * (t < s.to + .2)); const h = sat((t - s.dive + .06) / .16), end = sat((t - s.duration + .6) / .55); hole(t, h, .5 * (1 - sat((t - s.dive) / .8)), end, .5 * h * (1 - end * .4)); rim(k, t); dig(k, t); puff(k, t); furrow(k, t);
  };
}
function giantBreakout({ group, s, focus }) {
  s.focus = focus;
  const R = s.radius; group.rotation.y = 0; const S = { ...s }, crack = cracks(group, s, R * 1.02, 10), bump = new T.Group(); group.add(bump);
  // the floor swells: a round hump with the turf still on it, light in the seams
  const swell = mound(bump, { ...s, radius: R * .82, height: s.height * .72 }, 1);
  const slabs = solid(group, keep('slabs', () => { const Q = dice(63); return shapes(Array.from({ length: 13 }, (_, i) => { const a = (i + .5 * Q()) / 13 * TAU, d = 1.1 + .8 * Q(); return { x: Math.sin(a) * d, zz: Math.cos(a) * d, way: a, h: .34 + .2 * Q(), r: .62 + .42 * Q(), sides: 5, delay: Q() * .1, z01: .35 + .6 * Q(), rings: [[-.5, .8], [.2, 1], [.5, .96]] }; }), 12); }), S, { kind: 1, mat_: 1, up_: 9.5, out_: 4.0, stand: .45, wave: .1 });
  const stones = solid(group, rubble(40, .27, R * .5, 71), S, { kind: 1, mat_: 2, up_: 11, out_: 4.4, stand: .45, wave: .12 }), rim = solid(group, rimOf(R * .70, 15, 1.35, 73), S, { mat_: 2, lead: .06, wave: .12, rise: .11, stand: s.stand }), teeth = solid(group, rimOf(R * .97, 24, .62, 79), S, { mat_: 0, lead: .0, wave: .2, rise: .12, stand: s.stand * .8 });
  const cloud = dust(group, s, { n: 20, radius: R * .85, out: 1.5, up: 1.5, size: 1.4, life: .85, at: s.hit - .04 }), ring = shock(group, s, R * 1.2);
  return (k, t) => { const u = t / s.hit, a = t - s.hit, w = sat((u - .42) / .5), end = sat((a - s.stand - .15) / .6), swellUp = u < 1 ? w * w * (1 + .10 * Math.sin(t * 46)) : 0; swell(t, swellUp, 3.1); crack(t, ease(sat((u - .25) / .7)), u < 1 ? .2 + .8 * w : Math.max(0, 1 - a / .9), end, u < 1 ? 0 : .60 * ease(a / .12) * (1 - .3 * end)); slabs(k, t); stones(k, t); rim(k, t); teeth(k, t); cloud(k, t); ring((a + .03) / .45); };
}
// ---------- the plates of the floor ----------
function plates(R0, R1) {
  return keep(['plates', R0, R1].join(), () => {
    const Q = dice(91), pos = [], uv = [], at = [], rnd = [], rows = 3, W = (R1 - R0) / rows, seam = [];
    // rows of plates; the lines between rows wander, the cuts lie slanted, no two plates are alike. Inner and outer edge stay on the warning
    const bend = Array.from({ length: 4 }, () => [Q() * TAU, Q()]), line = (j, a) => R0 + W * j + (j % rows ? W * .30 * bend.reduce((v, [f, q], i) => v + Math.sin(a * (i + 3) + f + j * 2) * (.3 + .5 * q), 0) / 1.4 : 0);
    for (let j = 0; j < rows; j++) { const n = Math.round(TAU * (R0 + W * (j + .5)) / (W * 1.30)), off = Q() * TAU, cut = Array.from({ length: n }, (_, i) => [off + (i + .62 * (Q() - .5)) / n * TAU, (Q() - .5) * .62 / n * TAU]);
      for (let i = 0; i < n; i++) { const [c0, t0] = cut[i], [c1, t1] = i + 1 < n ? cut[i + 1] : [cut[0][0] + TAU, cut[0][1]], gap = .05 / (R0 + W * (j + .5)), am = (c0 + c1) / 2, rm = (line(j, am) + line(j + 1, am)) / 2, cx = Math.sin(am) * rm, cz = Math.cos(am) * rm, H = .75 + .55 * Q(), z = Q(), loop = [], st = 3; for (let q = 0; q <= st; q++) { const a = c0 + t0 + gap + (c1 + t1 - c0 - t0 - 2 * gap) * q / st; loop.push([a, line(j + 1, a) - .05 - .12 * Q()]); } for (let q = st; q >= 0; q--) { const a = c0 - t0 + gap + (c1 - t1 - c0 + t0 - 2 * gap) * q / st; loop.push([a, line(j, a) + .05 + .12 * Q()]); }
        const top = loop.map(([a, r]) => [Math.sin(a) * r - cx, H, Math.cos(a) * r - cz]), low = top.map(p => [p[0] * (.55 + .3 * Q()), 0, p[2] * (.55 + .3 * Q())]), put = (p, u, v) => { pos.push(...p); uv.push(u, v); at.push(cx, cz, am + .8 * (Q0(z) - .5), -(.26 + .40 * Q0(z * 3))); rnd.push(j / (rows - 1) * .82 + .18 * z, H, z, W / 2); }, m = top.length;
        for (let q = 0; q < m; q++) { const b = (q + 1) % m; put(low[q], q / m, 0); put(low[b], (q + 1) / m, 0); put(top[q], q / m, 1); put(top[q], q / m, 1); put(low[b], (q + 1) / m, 0); put(top[b], (q + 1) / m, 1); put(top[q], 0, 1); put(top[b], 0, 1); put([0, H, 0], .5, 1); const e = p => [p[0] + cx, 0, p[2] + cz]; seam.push([e(top[q]), e(top[b]), [cx, 0, cz], z, j]); } } }
    const g = new T.BufferGeometry(); for (const [name, l, k] of [['position', pos, 3], ['uv', uv, 2], ['at', at, 4], ['rnd', rnd, 4]]) g.setAttribute(name, new T.Float32BufferAttribute(l, k));
    const f = new T.BufferGeometry(), fp = [], fu = [], fn = []; for (const [a, b, c, z, j] of seam) { fp.push(...a, ...b, ...c); fu.push(1, z, 1, z, 0, z); for (let i = 0; i < 3; i++) fn.push(0, j, 0); } f.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); f.setAttribute('uv', new T.Float32BufferAttribute(fu, 2)); f.setAttribute('normal', new T.Float32BufferAttribute(fn, 3)); return { g, f };
  });
}
const Q0 = z => (z * 13.7) % 1;
function giantPlates({ group, s, focus }) {
  s.focus = focus;
  const R0 = s.inner, R1 = s.radius; group.rotation.y = 0; const { g, f } = plates(R0, R1), up = solid(group, g, s, { kind: 2, mat_: 1, lead: .15, wave: .30, rise: .15, stand: s.stand, up_: s.height });
  // before: the seams between the plates light up from the inside out. After: a bed of embers under them
  const U = { hot: { value: 0 }, bed: { value: 0 }, heat_: { value: 1 }, r0: { value: R0 }, r1: { value: R1 } }, seams = shader(group, f, s, `float r=length(P.xz), front=mix(r0-.8,r1+.6,hot), on=smoothstep(front,front-1.2,r+.5*(n(P.xz*1.4)-.5)), e=q.x+.05*(n(P.xz*5.)-.5); float ln=smoothstep(.80,.95,e), wide=smoothstep(.45,1.,e); c=mix(deep*.5,foam,ln); a=on*max(ln*.95,wide*.42); float grain=n(P.xz*1.7)*.6+n(P.xz*6.)*.4; vec3 bedc=mix(deep*.7,body*.8,grain); bedc=mix(bedc,foam,smoothstep(.45,1.,e+.35*(grain-.5))*heat_); c=mix(c,bedc,bed); a=mix(a,.97*smoothstep(0.,.35,bed*1.6-.35*n(P.xz*3.)),step(.001,bed)); if(a<.01)discard;`, { order: 3, more: U }); seams.position.y = .165; seams.userData.shared = true;
  const mid = (R0 + R1) / 2, stones = solid(group, keep('ringrub' + mid, () => { const Q = dice(97); return shapes(Array.from({ length: 46 }, (_, i) => { const a = i * 2.399, d = R0 + (R1 - R0) * Q(), z = .1 + .24 * Q(); return { x: Math.sin(a) * d, zz: Math.cos(a) * d, way: Q() * TAU, h: z * 1.3, r: z, sides: 5, delay: (d - R0) / (R1 - R0), rings: LUMP }; }), 4); }), s, { kind: 1, mat_: 2, up_: 8, out_: 1.4, stand: .4, wave: .24 });
  const cloud = dust(group, s, { n: 34, radius: R1 * .94, out: .9, up: .7, size: 1.05, life: .7, wave: .22, at: s.hit - .14 }), late = dust(group, s, { n: 34, radius: R1 * .97, out: .8, up: .4, size: 1.15, life: .75, wave: .25, at: s.hit + s.stand + .02 }), ring = shock(group, s, R1 * 1.05, { thick: .12 });
  return (k, t) => { const u = t / s.hit, a = t - s.hit, end = sat((a - s.stand - .95) / .45); up(k, t); stones(k, t); cloud(k, t); late(k, t); U.hot.value = ease(sat(u * 1.1)); U.bed.value = a > -.1 ? 1 - end : 0; U.heat_.value = Math.max(.25, 1 - sat((a - .4) / .9)); seams.material.uniforms.t.value = t; seams.visible = end < 1; ring((a + .1) / .5); };
}

// ====================================================== MISTRALUNE ======================================================
const STAR = () => keep('star5', () => { const pos = [], uv = [], p = i => { const a = i * Math.PI / 5, r = i % 2 ? .50 : 1; return [Math.sin(a) * r, Math.cos(a) * r, 0]; }; for (let i = 0; i < 10; i++) for (const f of [1, -1]) { const A = p(i), B = p(i + 1), C = [0, 0, .40 * f]; for (const [v, e] of f > 0 ? [[B, 1], [A, 1], [C, 0]] : [[A, 1], [B, 1], [C, 0]]) { pos.push(...v); uv.push(i % 2, e); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); return g; });
function starBody(group, s) {
  const U = { heat: { value: 1 }, eat: { value: 0 }, ink: { value: 0 } }, code = `float e=q.y; vec3 a0=mix(lit,foam,.35), b0=mix(body,lit,.35); c=mix(a0,b0,step(.5,q.x)); c=mix(c,foam,smoothstep(.62,.0,e)*(.25+.45*heat)); c=mix(c,body*.55,(1.-heat)*.65); c=mix(c,foam,smoothstep(.93,.99,e)*.8*heat); float w=n(P.xy*4.+3.); if(w<eat)discard; c=mix(c,foam,smoothstep(eat+.10,eat+.02,w)*step(.001,eat)); a=1.;`;
  const m = shader(group, STAR(), s, code, { more: U, order: 0 }); m.material.transparent = false; m.material.depthWrite = true;
  const rimm = shader(group, STAR(), s, `c=mix(body,lit,heat)*.9; a=1.; if(eat>.02)discard;`, { more: U, order: 0, side: T.BackSide, vertex: `p*=1.13; p.z*=1.2;` }); rimm.material.transparent = false; rimm.material.depthWrite = true;
  for (const x of [m, rimm]) x.userData.shared = x.userData.painted = true; return (heat, eat) => { U.heat.value = heat; U.eat.value = eat; m.visible = rimm.visible = eat < 1; };
}
// the tail: a torn sheath of light, bright inside, violet at the edges. +Y is where it comes from
function starTail(group, s) {
  const prof = [[0, -.95], [.42, -.86], [.78, -.55], [.95, -.10], [.92, .5], [.78, 1.5], [.58, 3], [.36, 5], [.16, 7], [.02, 8.6]], geo = keep('tail', () => new T.LatheGeometry(prof.map(p => new T.Vector2(...p)), 40)), U = { on: { value: 0 }, slim: { value: 1 } };
  const code = `float g=q.x*6.2832, v=clamp((P.y+.95)/9.5,0.,1.), f=abs(normalize(N).z), st=n(vec2(g*3.2+slim*9.,v*7.-t*9.))*.6+n(vec2(g*8.,v*15.-t*16.))*.4; float cut=smoothstep(.0,.12,st-v*1.02+.30); c=mix(body,lit,smoothstep(.40,.62,st)); c=mix(c,foam,smoothstep(.70,.05,v)*smoothstep(.60,.80,st+.15*(1.-slim))*.8); a=on*cut*smoothstep(.05,.55,f)*(1.-v*v)*mix(.80,.62,slim); if(a<.01)discard;`;
  const out = [1, .55].map((w, i) => { const M = { on: U.on, slim: { value: i ? 0 : 1 } }, m = shader(group, geo, i ? { ...s, color: s.edge, edge: s.foam } : s, code, { order: 5 + i, more: M, side: T.FrontSide, vertex: `p.xz*=${'mix(.52,1.,slim)'}*(1.+.10*sin(p.y*2.3-t*16.)*step(0.,p.y)); p.y*=mix(.78,1.,slim);` }); m.userData.shared = true; return m; });
  return (t, on, len) => { U.on.value = on; for (const m of out) { m.material.uniforms.t.value = t; m.visible = on > .01; m.scale.set(1, len, 1); } };
}
function giantStar({ group, s, focus }) {
  s.focus = focus;
  const R = s.radius, z = s.size, from = new T.Vector3(...(s.from || [-7.4, 9.4, -1.6])), dir = from.clone().normalize(), rest = new T.Vector3(0, z * .42, 0), spot = new T.Vector3(); group.rotation.y = 0;
  const fly = new T.Group(), spin = new T.Group(), tail = new T.Group(); group.add(fly); fly.add(spin, tail); spin.scale.setScalar(z); tail.scale.setScalar(z * .82); tail.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); const body = starBody(spin, s), train = starTail(tail, s), glow = flare(group, s);
  // its shadow on the floor: small and faint when it lights up, as wide as the star when it lands
  const U = { big: { value: 0 }, Rz: { value: R } }, shade = shader(group, flatPlane(R), s, `vec2 p=P.xz/Rz; float r=length(p), g=atan(p.x,p.y), e=big*(.80+.16*cos(g*5.)*smoothstep(0.,.4,big)), d=smoothstep(e,e*.62,r); c=deep*.4; a=d*(.30+.55*big); if(a<.01)discard;`, { order: 3, more: U }); shade.position.y = .16;
  const S = { ...s, color: s.rock[1], edge: s.rock[2], shadow: s.rock[0] }, rim = solid(group, rimOf(R * .58, 19, R * .24, 101), S, { mat_: 2, lead: .02, wave: .08, rise: .10, stand: s.stand, colors: { turf: s.turf } }), stones = solid(group, rubble(26, R * .062, R * .4, 103), S, { kind: 1, mat_: 2, up_: 8.5, out_: R * 1.0, stand: .4, colors: { turf: s.turf } }), bits = solid(group, keep('bits', () => { const Q = dice(107); return shapes(Array.from({ length: 24 }, (_, i) => { const a = i * 2.399, q = .10 + .13 * Q(); return { x: Math.sin(a) * .4, zz: Math.cos(a) * .4, way: a, h: q * 3.4, r: q, sides: 4, delay: 0, rings: [[-.5, .05], [0, 1], [.5, .05]] }; }), 6); }), s, { kind: 1, mat_: 3, up_: 11, out_: R * 1.25, stand: .25, outline: 0 });
  const pit = cracks(group, { ...s, shadow: s.rock[0], color: s.rock[1] }, R * .99, 11, { hole: .5 }), ring = shock(group, s, R * 1.22, { thick: .30 }), soft = s.puff ?? 1, cloud = dust(group, s, { n: 20, radius: R * .6, out: R * .42 * soft, up: 1.0, size: R * .36 * soft, life: .85 * (soft < 1 ? .6 : 1), at: s.hit - .02 });
  return (k, t) => {
    const lit = s.lit, w = sat((t - lit) / (s.hit - lit)), a = t - s.hit, f = w * w * (.55 + .45 * w), born = ease(sat(t / (lit * .8))), end = sat((a - s.stand) / .55), hot = a < 0 ? 1 : Math.max(0, 1 - a / (s.stand * 1.15)), hum = 1 + .05 * Math.sin(t * 30);
    spot.copy(from).lerp(rest, f); if (a > 0) spot.y -= end * z * .5; fly.position.copy(spot); spin.scale.setScalar(z * born * (a < 0 ? hum : 1)); if (a < 0) { spin.rotation.set(-.72, .25, t * (2.2 + 5 * w)); spin.stay = spin.rotation.z; } else { spin.rotation.set(-.52, .32, .35); spin.position.x = a < .35 ? .06 * Math.sin(a * 90) * (1 - a / .35) : 0; }
    body(hot, end * 1.05); train(t, a < 0 ? sat((w - .02) * 7) : 1 - sat(a / .20), (.30 + .70 * sat(w * 2.4)) * (a > 0 ? 1 - .5 * sat(a / .2) : 1)); U.big.value = a < 0 ? .10 + .50 * f + .06 * born : 0; shade.visible = a < 0;
    if (a < 0) glow([spot.x, spot.y, spot.z], z * (2.2 + 2.2 * Math.max(0, 1 - Math.abs(t - lit * .55) / (lit * .7))), (.16 + .34 * Math.max(0, 1 - Math.abs(t - lit * .55) / (lit * .7))) * born, Math.max(0, 1 - Math.abs(t - lit * .6) / (lit * .75))); else { const b = Math.max(0, 1 - a / .22); glow([0, z * .7, 0], R * (.75 + .75 * ease(a / .2)), Math.max(b * .62, hot * .14), b); }
    pit(t, a < 0 ? 0 : ease(a / .14), hot, end, .52 * ease((a + .02) / .1)); ring((a + .02) / .5); rim(k, t); stones(k, t); bits(k, t); cloud(k, t);
  };
}
// ---------- the ring of moonlight ----------
function giantHalo({ group, s, focus }) {
  s.focus = focus;
  const R0 = s.inner, R1 = s.radius; group.rotation.y = 0;
  // one shape: a crescent-cut hoop (v < .5) and the veil of light it drags behind it (v > .5)
  const geo = keep('halo', () => { const seg = 120, prof = [[.0, -.20, 0], [.46, -.05, .12], [.62, .22, .24], [.40, .50, .36], [.12, .26, .44], [0, -.20, .5], [.10, .20, .52], [.16, 2.2, .75], [.30, 4.6, 1]], pos = [], uv = [], idx = [], nor = []; prof.forEach(([o, y, v]) => { for (let i = 0; i <= seg; i++) { pos.push(o, y, i / seg * TAU); uv.push(i / seg, v); nor.push(0, 1, 0); } }); for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; });
  const U = { rad: { value: R1 }, low: { value: 9 }, tall: { value: 1 }, on: { value: 0 }, veil: { value: 1 } }, hoop = shader(group, geo, s, `float g=q.x*6.2832, v=q.y; if(v<=.5){ float u=v*2., mark=abs(fract(q.x*28.)-.5)*2., cres=smoothstep(.34,.26,length(vec2((fract(q.x*28.)-.5)*1.9,(u-.48)*2.6)))*smoothstep(.22,.30,length(vec2((fract(q.x*28.)-.38)*1.9,(u-.44)*2.6))); c=mix(body,lit,smoothstep(.05,.45,u)); c=mix(c,body*.8,smoothstep(.62,.95,u)); c=mix(c,foam,cres); c=mix(c,foam,smoothstep(.10,.0,abs(u-.50))*.6+smoothstep(.06,.0,u)); a=on; }
    else { float u=(v-.5)*2., st=n(vec2(g*26.,u*2.-t*2.))*.6+n(vec2(g*61.,u*5.-t*3.))*.4; c=mix(foam,lit,smoothstep(0.,.25,u)); c=mix(c,body,smoothstep(.2,.8,u)); a=on*veil*smoothstep(.30,.62,st+.42*(1.-u)-.15)*pow(1.-u,1.3)*.85; } if(a<.01)discard;`, { order: 6, more: U, vertex: `float g=position.z, r=rad+position.x*wide_, y=position.y; float vv=step(.5001,uv.y); y=mix(y*wide_,y*tall*(.75+.5*n(vec2(g*9.,t*1.5))),vv); p=vec3(sin(g)*r,low+y,cos(g)*r);`.replaceAll('wide_', '1.25') }); hoop.userData.shared = true;
  const M = { r0: { value: R0 }, r1: { value: R1 }, at: { value: R1 }, fill: { value: 0 }, line_: { value: 0 } }, floor = shader(group, flatPlane(R1 * 1.04), s, `float r=length(P.xz), g=atan(P.x,P.z), edge=smoothstep(r1,r1-.12,r)*smoothstep(r0,r0+.12,r), ln=smoothstep(.55,.0,abs(r-at))*line_; float lit_=smoothstep(at-.25,at+.15,r)*edge*step(.001,fill), cloud_=n(P.xz*.8+t*.25)*.6+n(P.xz*2.3-t*.3)*.4, gone=1.-fill; vec2 w=vec2(g*6.366,(r-(r0+r1)*.5)*.62); vec2 cell=vec2(fract(w.x*.32+.0)-.5,w.y*.5); float moon=smoothstep(.40,.36,length(cell*vec2(1.6,1.)))*smoothstep(.31,.36,length((cell-vec2(.10,.05))*vec2(1.6,1.)));
    c=mix(deep*1.4,body*.75,smoothstep(.28,.58,cloud_)); c=mix(c,lit,smoothstep(.58,.74,cloud_)*.75); vec2 sp=P.xz*1.9,si=floor(sp),sf=fract(sp)-.5-.6*(vec2(h(si),h(si+5.))-.5); float dots=step(.55,h(si+11.))*smoothstep(.13,.04,length(sf))*(.6+.4*sin(t*9.+h(si)*40.)); c=mix(c,foam*1.1,dots); c=mix(c,foam,moon*.85); float rims=smoothstep(.30,.05,min(abs(r-r1+.12),abs(r-r0-.12))); c=mix(c,foam,rims); a=lit_*smoothstep(gone-.12,gone+.12,.95-.55*cloud_+.10*max(rims,moon))*.86; c=mix(c,foam,ln*step(a,ln)); a=max(a,ln*.8); if(a<.01)discard;`, { order: 4, more: M }); floor.position.y = .19;
  // where it closes: blades of moon glass stand up behind it, row by row, from the rim inward
  const blades = solid(group, keep(['blades', R0, R1].join(), () => { const Q = dice(113), out = []; for (let j = 0; j < 4; j++) { const d = R1 - .45 - j * (R1 - R0 - .8) / 3, n = Math.round(d * 2.5); for (let i = 0; i < n; i++) { const a = (i + .6 * Q()) / n * TAU, e = d + (Q() - .5) * .7, h = (1.3 + 1.4 * Q()) * (1.15 - .12 * j); out.push({ x: Math.sin(a) * e, zz: Math.cos(a) * e, way: a + Math.PI, lean: .30 + .45 * Q(), h, r: .22 + .14 * Q(), sides: 4, delay: j / 3, rings: [[-.1, .7], [.30, 1], [1, .03]] }); } } return shapes(out, 15); }), s, { mat_: 3, lead: .12, wave: .24, rise: .12, stand: s.stand, outline: .05, shadow: false, colors: { line: s.shadow } });
  const cloud = dust(group, s, { n: 30, radius: (R0 + R1) / 2, out: 1.6, up: .7, size: 1.3, life: .85, at: s.hit - .02 }), glow = flare(group, s);
  return (k, t) => {
    const u = sat(t / s.hit), a = t - s.hit, fall = sat((t - .12) / (s.hit - .26)), drop = fall * fall * fall, close = sat((a + .14) / .30), e = close * close * (3 - 2 * close), end = sat((a - s.stand) / .6), on = ease(sat(t / .3));
    U.rad.value = R1 - .5 + 1.4 * (1 - drop) - (R1 - .5 - R0) * e; U.low.value = .15 + s.height * (1 - drop); U.tall.value = .80 + .30 * (1 - close); U.on.value = on * (1 - sat((a - .16) / .22)); U.veil.value = 1; hoop.material.uniforms.t.value = t; hoop.visible = U.on.value > .01;
    M.at.value = R1 - (R1 - R0) * e; M.line_.value = (a < -.14 ? .15 + .85 * drop : 1) * (1 - sat((a - .12) / .25)); M.fill.value = a > -.14 ? 1 - end : 0; floor.material.uniforms.t.value = t; blades(k, t); cloud(k, t); glow([0, .5, 0], R1 * 1.5, .10 * Math.max(0, 1 - Math.abs(a - .04) / .28));
  };
}
// ====================================================== SWINGS ======================================================
// The front of the blow runs from one side to the other while the claw or the antlers do (reachT seconds before and after it lands). way 1 = toward +x. claws 1 = three furrows in the ground, 0 = one broad crescent.
function giantSwipe({ group, s, focus }) {
  s.focus = focus; const R = s.radius, U = { Rz: { value: R }, half_: { value: s.half }, way: { value: s.way }, hit: { value: s.hit }, reachT: { value: s.reachT }, stand: { value: s.stand }, claws: { value: s.claws } };
  const floor = shader(group, flatPlane(R * 1.04), s, `float r=length(P.xz)/Rz, g=atan(P.x,P.z)*way, u=(g+half_)/(2.*half_), f=(t-hit)/(2.*reachT)+.5, since=(f-u)*2.*reachT; if(u<0.||u>1.||since<0.)discard; float ends=smoothstep(0.,.10,u)*smoothstep(1.,.86,u), w1=n(P.xz*3.1), w2=n(vec2(g*21.,r*9.));
    if(claws>.5){ float best=9.; for(int i=0;i<3;i++){ float at=.60+.145*float(i)-.05*u*u+.012*(n(vec2(g*8.,float(i)*5.))-.5); best=min(best,abs(r-at)*Rz); } float wide=.17*ends*(.65+.7*w1), d=best-wide, hot=exp(-since*2.4); c=mix(deep,body*.8,smoothstep(-.10,-.02,d)); c=mix(c,foam,hot*smoothstep(-.02,-.13,d)); a=smoothstep(.015,-.015,d)*.95; float lip=smoothstep(.13,.02,d)*step(0.,d)*(.55+.45*w2); if(lip*.8>a){ c=mix(body,lit,w2); a=lip*.8; } a*=1.-smoothstep(stand,stand+.35,since+.25*w1); }
    else { float in_=.40+.10*abs(u-.5)*2., b=smoothstep(in_,in_+.16,r)*smoothstep(1.,.95,r), k_=since/stand, thin=smoothstep(k_*1.15-.12,k_*1.15+.10,r*.55+.55*w2), head=exp(-since*13.); c=mix(body,lit,smoothstep(.35,.75,w2)*(1.-.6*k_)); c=mix(c,foam,clamp(head+smoothstep(.90,.95,r)*(1.-k_)+smoothstep(.70,.86,w2)*.6*(1.-k_),0.,1.)); a=b*ends*thin*(.30+.62*exp(-since*3.2)); }
    if(a<.01)discard;`, { order: 5, more: U }); floor.position.y = .2;
  const mid = new T.Group(); mid.position.z = R * .72; group.add(mid); const cloud = dust(mid, s, { n: 14, radius: R * .34, out: R * .16, up: .5, size: s.puff, life: .6, at: s.hit - .03 });
  return (k, t) => { floor.material.uniforms.t.value = t; cloud(k, t); };
}
export const valeGiantFx = { giantSwipe, giantSpikes, giantMound, giantBreakout, giantPlates, giantStar, giantHalo };
