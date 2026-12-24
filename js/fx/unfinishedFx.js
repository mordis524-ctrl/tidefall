// THE UNFINISHED'S LOOKS: molten iron, soot and fire in torn bands of dark red, orange and yellow. Numbers are in the look's settings
// (js/data/animations.js). The many small flames are not here: js/boss/unfinishedBlaze.js.
//   hotMark    every "get out of here": a circle, a fan or a lane. Rose red with a dark rim, so it is never taken for fire that burns already
//   seams      Quench: the ways between the tiles light up, then fire runs along them      flight   where his plate will fly, and back
//   cleave     the sword in the floor: one long scar with molten iron in it                gush     fire thrown up around a blow
//   sweep      the fan of fire behind the blade                                            scorch   the burnt half ring it leaves
//   blast      the heat of the furnace runs out, not behind an anvil                       cough    he swallows his own fire
//   clang      sparks where the plate bites into an anvil
// SPEED: sizes and counts go into the shaders as uniforms, never into their text. Local +Z = the aim direction.
import * as T from 'three';
import { lookShader as shader } from './lookKit.js';
import { UNFIN_LOOK as LOOK } from '../data/unfinished.js';

// where the hero stands: fire that stands up is thin around them, so nobody is ever hidden by it (the brain moves it, js/boss/unfinished.js)
export const HERO_SPOT = { value: new T.Vector3(0, -99, 0) };
export const FLOOR = { at: { value: new T.Vector3(0, 0, 0) }, tile: { value: 1.55 } };   // his floor: its middle and one side of a tile (js/boss/unfinishedProps.js)
const F = LOOK.fire, V = a => new T.Vector3(...a), FIRE = { fA: { value: V(F.deep) }, fB: { value: V(F.low) }, fC: { value: V(F.mid) }, fD: { value: V(F.hot) } };
const ramp = `vec3 fr; { float x=clamp(fx,0.,1.); fr=x<.30?mix(fA,fB,x/.30):x<.66?mix(fB,fC,(x-.30)/.36):mix(fC,fD,(x-.66)/.34); }`;
// adds the hero's place to a look and thins it out there
function clear(m) { const f = m.material; f.uniforms.heroAt = HERO_SPOT; f.vertexShader = 'varying vec3 wP;\n' + f.vertexShader.replace('P=p;', 'P=p; wP=(modelMatrix*vec4(p,1.)).xyz;'); f.fragmentShader = 'varying vec3 wP; uniform vec3 heroAt;\n' + f.fragmentShader.replace('gl_FragColor=vec4(c,clamp(a,0.,1.));', 'a*=.16+.84*smoothstep(.75,1.75,length((wP-heroAt)*vec3(1.,.55,1.))); gl_FragColor=vec4(c,clamp(a,0.,1.));'); return m; }
// gives a look its place in the world, and the distance to the next seam between his tiles
function placed(m) { const f = m.material; Object.assign(f.uniforms, { floorAt: FLOOR.at, tileS: FLOOR.tile }); f.vertexShader = 'varying vec3 wP;\n' + f.vertexShader.replace('P=p;', 'P=p; wP=(modelMatrix*vec4(p,1.)).xyz;'); f.fragmentShader = `varying vec3 wP; uniform vec3 floorAt; uniform float tileS;
  float seamAt(){ vec2 p=wP.xz-floorAt.xz, r=vec2(1.7320508,3.)*tileS, h2=r*.5, a=mod(p,r)-h2, b=mod(p-h2,r)-h2, g=dot(a,a)<dot(b,b)?a:b; g=abs(g); return tileS*.8660254-max(g.x,g.x*.5+g.y*.8660254); }\n` + f.fragmentShader; return m; }
const tick = (...list) => (k, t) => { for (const m of list) { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; } };
const cutPlane = (w, l, z0, drape) => { const n = drape ? 40 : 1, g = new T.PlaneGeometry(w, l, n, n).rotateX(-Math.PI / 2).translate(0, 0, z0); if (drape) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, drape(p.getX(i), p.getZ(i))); } return g; };

// ---------- warnings ----------
function hotMark({ group, s }) {
  const kind = s.shape === 'line' ? 2 : s.shape === 'cone' ? 1 : 0, L = kind ? s.length : s.radius, pad = .5;
  const m = placed(shader(group, kind === 2 ? cutPlane(s.width + 2 * pad, L + 2 * pad, L / 2, s.drape) : cutPlane((L + pad) * 2, (L + pad) * 2, 0, s.drape), s, `
    float d, on, g=atan(P.x,P.z), r=length(P.xz);
    if(knd<.5){ d=L-r; on=r/L; } else if(knd<1.5){ float off=halfA-abs(g); d=min(L-r,off>1.5708?r:r*sin(clamp(off,-1.5708,1.5708))); d=min(d,r-inn); on=(r-inn)/(L-inn); } else { d=min(wid-abs(P.x),min(P.z,L-P.z)); on=P.z/L; }
    float br=n(P.xz*2.3), fine=n(P.xz*8.+3.), wob=.07*(n(P.xz*3.1)-.5); d+=wob; if(d<-.20) discard;
    float front=smoothstep(.0,.05,k*1.06-on), last=smoothstep(.80,1.,k), born=smoothstep(0.,.06,k);
    // his own floor heats up under you: a dark red glaze you can see the tiles through, and their seams begin to glow from him to the rim
    float sd=seamAt(), seam=smoothstep(.115,.035,sd+.05*(fine-.5)), halo=smoothstep(.62,.0,sd), cool=.30+.22*br; c=mix(deep,body,cool); a=mix(.42,.50,br);
    vec3 heat=mix(body*(.95+.35*br),lit*.62,halo*(.20+.35*last)+.14*fine*fine); c=mix(c,heat,front); a=mix(a,.60+.12*last,front); c=mix(c,mix(body*1.2,mix(lit,foam,.08+.45*last),front),seam*(.45+.55*front)); a=max(a,seam*(.55+.40*front)); a*=smoothstep(-.02,.05,d);
    float run=smoothstep(.075,.0,abs(k*1.06-on))*step(0.,d); c=mix(c,mix(lit,foam,.4),run*.75); a=max(a,.85*run);
    // the rim: hot coral, a dark line outside of it, its glow inside
    float rimm=smoothstep(.12,.085,d)*smoothstep(-.01,.02,d), ink=smoothstep(-.17,-.10,d)*smoothstep(.02,-.02,d), under=smoothstep(.75,.10,d)*step(.09,d); c=mix(c,mix(body*1.5,lit*.7,.35),under*under*.75); a=max(a,under*under*.72); c=mix(c,mix(lit,foam,.10+.80*last*step(.5,fract(t*9.))),rimm); a=max(a,rimm); c=mix(c,deep*.5,ink); a=max(a,ink*.9); a*=born;`,
  { order: 2, more: { knd: { value: kind }, L: { value: L }, wid: { value: (s.width || 1) / 2 }, halfA: { value: (s.span || 6.283) / 2 }, inn: { value: s.inner || 0 } } })); m.position.y = .11;
  return tick(m);
}

// ---------- a band along a way of points: uv = (metres along it, -1 to 1 across) ----------
function band(ways, half, lift = 0) {
  const pos = [], uv = [], nor = [], idx = []; for (const w of ways) { let run = 0; const k0 = pos.length / 3; for (let i = 0; i < w.length; i++) { const a = w[Math.max(0, i - 1)], b = w[i], c = w[Math.min(w.length - 1, i + 1)]; if (i) run += Math.hypot(b[0] - a[0], b[1] - a[1]); let dx = c[0] - a[0], dz = c[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const s1x = b[0] - a[0], s1z = b[1] - a[1], q = Math.hypot(s1x, s1z), cs = q > .01 ? Math.max(.6, (s1x * dx + s1z * dz) / q) : 1, h = half / cs; for (const e of [-1, 1]) { pos.push(b[0] - dz * h * e, lift, b[1] + dx * h * e); uv.push(run, e); nor.push(0, 1, 0); } if (i) { const j = k0 + (i - 1) * 2; idx.push(j, j + 2, j + 1, j + 1, j + 2, j + 3); } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
// Quench. s.ways = [[[x, z], ...], ...] from the middle of the look, s.hit = seconds until the sword is in the floor, s.speed, s.width, s.burn
function seams({ group, s }) {
  const m = shader(group, band(s.ways || [[[0, 0], [0, 6]]], (s.width || .8) * 1.25), s, `float x=q.x, v=abs(q.y), since=t-hit, front=since*spd, wob=.20*(n(vec2(x*2.6,q.y*1.5+7.))-.5); v+=wob;
    float warned=clamp(t/hit,0.,1.), show=smoothstep(0.,.5,warned*(len+3.)-x), pulse=smoothstep(.35,.0,abs(fract(x*.16-t*1.15)-.5)-.12);
    // before: a cut of rose light in a dark seam, light runs outward along it
    float core=smoothstep(.17,.06,v), seam=smoothstep(.46,.10,v), side=smoothstep(.66,.56,v), rimm=smoothstep(.050,.02,abs(v-.59)); c=mix(deep,body,.35+.65*seam); a=side*mix(.46,.66,seam); c=mix(c,body*2.1,seam*pulse*.8); c=mix(c,mix(lit*.62,mix(lit,foam,.25),pulse),core); a=max(a,core*.95); c=mix(c,lit,rimm); a=max(a,rimm*.95); float ink=smoothstep(.80,.70,v)*step(.60,v); c=mix(c,deep*.4,ink); a=max(a,ink*.75); a*=show;
    // after: the fire has passed: molten iron between torn black edges, cooling from the far sides inward
    if(since>0.){ float b=front-x; if(b>0.){ float old=clamp((b/spd)/burn,0.,1.), nn=n(vec2(x*2.2-t*.6,q.y*2.2)), fine=n(vec2(x*7.,q.y*6.+t*2.)); float wide=(.78-.40*old)*smoothstep(0.,.55,b); float run=n(vec2(x*1.1-t*3.2,q.y*3.4+5.)), lick=n(vec2(x*3.4-t*5.,q.y*2.)); float d=wide-v+.34*(nn-.5)+.16*(lick-.5); float fx=clamp(d*.95+.80*(run-.46)+.34*(fine-.5)+(.42*exp(-b*1.6)-.10)*smoothstep(1.,4.,x)-.60*old-.10*smoothstep(3.5,.5,x),0.,1.); ${ramp} float char_=smoothstep(-.20,-.02,d); c=mix(deep*.35,fr,smoothstep(0.,.05,d)); a=max(char_*.85,smoothstep(0.,.05,d)); a*=1.-smoothstep(.82,1.,old); }
      else { a*=smoothstep(1.4,0.,since); } }
    if(a<.01) discard;`, { order: 3, more: { hit: { value: s.hit ?? 1 }, spd: { value: s.speed || 12 }, len: { value: s.length || 14 }, burn: { value: s.burn || 1.6 }, ...FIRE } }); m.position.y = .13;
  return tick(m);
}
// The way of his plate: out and back. s.out, s.back = points; s.hit = when it leaves his hand; s.outFor, s.hang, s.backFor = seconds
function flight({ group, s }) {
  if (!s.out) s = { ...s, out: [[0, 0], [0, 6]], back: [[0, 6], [1, 3], [0, 0]], apart: true };   // the warm-up behind the loading screen draws it without a way
  const one = (pts, at, dur, order) => { const L = pts.reduce((n, p, i) => i ? n + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0, 0), m = shader(group, band([pts], s.width / 2 + .22), s, `float w=(wid+.22)/wid, v=abs(q.y)*w, x=q.x; v+=.05*(n(vec2(x*2.,q.y*2.))-.5); float d=(1.-v)*wid, gone=(t-at)/dur*len-x; if(gone>.4) discard;
      float near=smoothstep(at-1.1,at,t), arrow=smoothstep(.60,.46,abs(fract((x+v*wid*.9)*.42-t*1.5)-.5)*2.), br=n(vec2(x*1.4,q.y*3.)); vec3 ground=mix(deep,body*.62,.25+.45*br); c=mix(ground,mix(body,lit*.7,.4),arrow*(.35+.65*near)); a=(.42+.26*near+.16*arrow)*smoothstep(-.02,.05,d);
      float rimm=smoothstep(.13,.09,d)*smoothstep(-.01,.02,d), ink=smoothstep(-.16,-.09,d)*smoothstep(.02,-.02,d); c=mix(c,lit*(.6+.4*near),rimm); a=max(a,rimm); c=mix(c,deep*.5,ink); a=max(a,ink*.85); float ends=smoothstep(0.,.35,x)*smoothstep(0.,.35,len-x); a*=ends*smoothstep(0.,.10,t)*smoothstep(.4,-.3,gone)*soft;`,
    { order, more: { wid: { value: s.width / 2 }, len: { value: L }, at: { value: at }, dur: { value: dur }, soft: { value: order === 2 ? 1 : .80 } } }); m.position.y = order === 2 ? .12 : .10; return m; };
  const a = s.out ? one(s.out, s.hit, s.outFor, 2) : null, b = s.back && s.apart ? one(s.back, s.hit + s.outFor + s.hang, s.backFor, 1.9) : null; return tick(...[a, b].filter(Boolean));
}

// ---------- the sword goes into the floor ----------
// A scar along the blade (local +z, s.length long, its middle in the middle of the look), cracks to both sides, molten iron in them; a ring of dust
function cleave({ group, s }) {
  const R = Math.max(s.radius * 1.35, s.length * .62), m = shader(group, cutPlane(R * 2, R * 2, 0), s, `vec2 p=P.xz; float r=length(p)/Rz, z=p.y/(hl), open=1.-pow(1.-min(1.,k*7.),3.); float jag=.16*(n(vec2(p.y*2.4,1.))-.5)+.07*(n(vec2(p.y*7.,4.))-.5);
    float w=.44*(1.-z*z*.9)*step(abs(z),1.)*open, main=w-abs(p.x+jag); float br=1e3; for(float i=0.;i<9.;i++){ float zz=(i/8.*2.-1.)*hl*.86, sd=mod(i,2.)<.5?1.:-1., ln=(.7+.9*h(vec2(i,3.)))*open*Rz*.36; vec2 o=p-vec2(-.0,zz); float along=o.x*sd, slope=(h(vec2(i,9.))-.4)*.9; float off=abs(o.y-along*slope-.18*(n(vec2(along*3.,i*5.))-.5)); br=min(br,off-.24*clamp(1.-along/ln,0.,1.)+smoothstep(ln*.75,ln,along)*.4+step(along,0.)*9.); }
    float d=max(main,-br); float ink=smoothstep(-.13,-.02,d), fx=clamp(d*3.4+.35*n(p*5.+t)-.55*k+.36,0.,1.); ${ramp} float wet=smoothstep(1.,.55,r+.22*(n(p*2.1)-.5)); c=deep*.7; a=wet*.50; c=mix(c,deep*.25,ink); a=max(a,ink*.95); float mol=smoothstep(.02,.07,d); c=mix(c,mix(fr,deep*.4,smoothstep(.65,.95,k)),mol); a=max(a,mol);
    float e=1.-pow(1.-min(1.,k*2.6),2.2), q2=e-r+.06*(n(p*3.+2.)-.5), dust=smoothstep(0.,.02,q2)*smoothstep(.12*(1.-k)+.02,.02,q2)*(1.-smoothstep(.20,.36,k))*smoothstep(.40,.56,n(vec2(atan(p.x,p.y)*4.,3.))); c=mix(c,mix(fB,fC,.55),dust*.9); a=max(a,dust*.8); a*=1.-smoothstep(.74,1.,k);`,
  { order: 3, more: { Rz: { value: R }, hl: { value: s.length / 2 }, ...FIRE } }); m.position.y = .12; return tick(m);
}
// Fire thrown up around a blow: a torn wall of flames that leans outward, open at the foot
function gush({ group, s }) {
  const prof = [[.02, 0], [0, .08], [-.02, .25], [.02, .5], [.12, .75], [.28, 1]].map(([o, y]) => new T.Vector2(1 + o, y)), m = clear(shader(group, new T.LatheGeometry(prof, 96), s, `float g=q.x*6.2832, v=q.y; float w=g+.16*sin(v*7.-t*9.+g*3.); float ton=n(vec2(w*2.1,v*1.3-t*2.6+3.))*.60+n(vec2(w*5.3,v*3.-t*5.2))*.40; float up=sin(3.1416*min(1.,k*1.15+.10)), top=.18+up*(.35+1.05*ton), d=top-v; if(d<0.) discard;
    float fx=clamp(d*1.55+.30*(ton-.4)-.75*k*k+.02,0.,1.); ${ramp} c=fr; a=smoothstep(0.,.05,d)*smoothstep(.02,.34,v+.30*(ton-.35))*(1.-smoothstep(.62,1.,k))*.93; if(!gl_FrontFacing) c*=.80;`,
  { order: 5, more: { Rz: { value: s.radius }, Hz: { value: s.height }, ...FIRE }, vertex: `float fl=position.y; p.xz*=Rz*(.62+.44*(1.-pow(1.-k,3.))+.12*fl*k); p.y=fl*Hz*(.35+.65*sin(min(1.,k*1.3+.12)*3.1416*.5))+.04;` })); return tick(m);
}
// The fan of fire the blade drags behind it. s.side = 1: from his right to his left, -1 back. s.inner = where it begins
function sweep({ group, s }) {
  const half = s.span / 2, seg = 72, rows = 9, pos = [], uv = [], idx = [], nor = []; for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) { const u = i / seg, v = j / rows, an = (-half + 2 * half * u) * (s.side || 1), r = s.inner + (s.radius - s.inner) * v; pos.push(Math.sin(an) * r, s.height * (1 - .72 * v), Math.cos(an) * r); uv.push(u, v); nor.push(0, 1, 0); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = clear(shader(group, g, s, `float u=q.x, v=q.y, f=1.10*(1.-pow(1.-min(1.,k/.46),1.4)), back=f-u; if(back<0.) discard; float arc=u*lenA, len=.70*(1.-.30*k), along=clamp(back/len,0.,1.); float tail=1.-along;
    // one clean crescent: a point at the tip of the blade, full behind it, thin again at its end. No straight edge anywhere
    float body_=smoothstep(0.,.16,along)*pow(1.-along,.8), lip=.985-.05*along, foot=lip-.80*body_; if(v>lip||v<foot) discard; float cut=min(lip-v,v-foot);
    // streaks that follow the blade, torn at the outer rim into tongues
    float st=n(vec2(v*9.,arc*.7-t*1.2))*.55+n(vec2(v*24.,arc*1.7-t*3.))*.45, ton=n(vec2(arc*1.5+t*2.,2.))*.6+n(vec2(arc*4.+t*4.,6.))*.4; float d=cut-.10*ton*along; float x=tail*.80+.42*(st-.5)+smoothstep(foot,lip,v)*.34-.02; if(d<0.||x<.10) discard;
    float fx=clamp((x-.10)*.86+.18*(ton-.5),0.,1.); ${ramp} c=mix(fr,fD*1.12,smoothstep(.10,.02,lip-v)*(1.-along)); a=smoothstep(0.,.025,d)*smoothstep(.10,.22,x)*(1.-smoothstep(.60,1.,k))*.94;`,
  { order: 6, more: { lenA: { value: s.span * s.radius * .5 }, ...FIRE } })); return tick(m);
}
// What the wide swing leaves on the floor: a half ring of coal with embers in its cracks. The flames on it are unfinishedBlaze's
function scorch({ group, s }) {
  const R = s.radius + .4, m = shader(group, cutPlane(R * 2, R * 2, 0), s, `float r=length(P.xz), g=atan(P.x,P.z), off=halfA-abs(g), d=min(min(Ro-r,r-Ri),off>1.5708?9.:r*sin(clamp(off,-1.5708,1.5708))), nn=n(P.xz*1.5), f2=n(P.xz*4.2+t*.25); d+=.55*(nn-.5)+.18*(f2-.5); if(d<-.05) discard; float grow=smoothstep(0.,.05,k), old=smoothstep(.70,1.,k);
    // coals: cells with glowing cracks
    vec2 ce=P.xz*2.1, id=floor(ce), fc=fract(ce); float d1=9., d2=9.; for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 o=vec2(float(x),float(y)); vec2 pt=o+vec2(h(id+o),h(id+o+7.))-fc; float q2=dot(pt,pt); if(q2<d1){ d2=d1; d1=q2; } else if(q2<d2) d2=q2; } float crack=smoothstep(.22,.02,sqrt(d2)-sqrt(d1)), breath=.55+.45*n(P.xz*.8+vec2(t*.7,0.));
    float big=smoothstep(.40,.72,n(P.xz*.62+vec2(t*.22,4.))), glowing=smoothstep(.75,.05,sqrt(d1))*big; float fx=clamp(crack*(1.05*breath-.28)*(.22+.80*big)+glowing*.60*(.5+.6*f2)-.40*old,0.,1.); ${ramp} vec3 coal=mix(deep*.25,vec3(.13,.030,.045),smoothstep(.10,.55,sqrt(d1))); c=mix(coal,fr,smoothstep(.10,.50,fx)); float lip=smoothstep(.24,.05,d); c=mix(c,mix(fB,fC,smoothstep(.35,.7,f2)),lip*(1.-old)*.9); a=smoothstep(-.05,.03,d)*grow*(1.-old)*.95;`,
  { order: 2.5, more: { Ro: { value: s.radius }, Ri: { value: s.inner }, halfA: { value: s.span / 2 }, ...FIRE } }); m.position.y = .10; return tick(m);
}

// ---------- The Last Blow ----------
// A wall of fire that runs out from him over the whole floor. Behind an anvil there is none. s.anvils = [[x, z, how wide], ...] from the middle of the look
function blast({ group, s }) {
  const A = Array.from({ length: 6 }, (_, i) => { const a = (s.anvils || [])[i]; return new T.Vector3(a ? a[0] : 0, a ? a[1] : 0, a ? a[2] : -1); }), U = { rad: { value: 1 }, Hz: { value: s.height }, ...FIRE }, seg = 160, prof = [[-4.4, 0], [-3.0, .22], [-1.7, .50], [-.55, .80], [.1, 1], [.5, .78], [.8, .52], [1.0, .26], [1.1, .02]], pos = [], uv = [], idx = [], nor = [];
  prof.forEach(([o, y], j) => { for (let i = 0; i <= seg; i++) { pos.push(o, y, i / seg * 2 * Math.PI); uv.push(i / seg, j / (prof.length - 1)); nor.push(0, 1, 0); } }); for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = clear(shader(group, g, s, `float shade=0.; for(int i=0;i<6;i++){ vec3 an=anv[i]; if(an.z<0.) continue; float cd=length(an.xy), u=dot(P.xz,an.xy)/cd, o=abs(P.x*an.y-P.z*an.x)/cd; shade=max(shade,smoothstep(cd-.6,cd+.1,u)*smoothstep(.25,-.10,o-an.z*u/cd)); }
    float gg=q.x*6.2832, v=q.y, arc=abs(gg-3.14159)*max(rad,2.);   // mirrored, so its two ends meet without a seam
     float side=v<.5?v*2.:(1.-v)*2., up=v<.5?1.:.0; float w1=arc+.5*sin(side*5.-t*8.+arc*.7), ton=n(vec2(w1*.75,side*1.1-t*2.6))*.55+n(vec2(w1*2.1,side*2.6-t*5.))*.30+n(vec2(w1*5.2,side*5.-t*8.))*.15; float tooth=1.-abs(fract(w1*.42+.35*n(vec2(arc*.6,2.)))*2.-1.);
    float d=.52+.62*ton+.34*tooth*ton*2.-side-.60*max(0.,k-.55); d-=.14*smoothstep(.55,.35,n(vec2(arc*.9+7.,side*2.-t*2.)))*side; if(d<0.||shade>.95) discard; float fx=clamp(d*1.25+.45*(ton-.5)-.22*(1.-up),0.,1.); ${ramp} c=fr; a=smoothstep(0.,.07,d)*(1.-shade)*(1.-smoothstep(.70,1.,k))*mix(1.,smoothstep(.02,.30,v+.35*(ton-.45)),up)*.95;`,
  { order: 5, more: U, vertex: `float g=position.z, r=max(.2,rad+position.x*(1.+.22*sin(g*9.+t*5.))), hh=1.+.30*sin(g*11.-t*7.)+.20*sin(g*23.+t*11.); p=vec3(sin(g)*r,position.y*Hz*hh*(1.-smoothstep(.6,1.,k)*.6)+.05,cos(g)*r);` })); m.material.uniforms.anv = { value: A }; m.material.fragmentShader = 'uniform vec3 anv[6];\n' + m.material.fragmentShader;
  return (k, t) => { const u = m.material.uniforms; u.k.value = k; u.t.value = t; U.rad.value = s.from + (s.radius - s.from) * (1 - (1 - k) ** 1.15); };
}
// He swallows it: a ball of soot with fire inside, thrown out of his chest
function cough({ group, s }) {
  const m = shader(group, new T.PlaneGeometry(s.radius * 2, s.radius * 2), s, `vec2 p=(q-.5)*2.; float r=length(p), g=atan(p.x,p.y), e=.35+.62*(1.-pow(1.-k,2.6)); float lump=n(vec2(g*2.6+1.,t*.6))*.5+n(p*3.2-vec2(0.,t*1.1))*.5; float d=e*(.72+.42*lump)-r; if(d<0.) discard; float sh=clamp(.5+p.y*.6-p.x*.25+.5*(n(p*5.+t*.5)-.5),0.,1.); c=mix(deep*.35,vec3(.07,.048,.095),sh); c=mix(c,vec3(.15,.115,.19),smoothstep(.72,.9,sh)); float fx=clamp(1.15-r*1.9-k*1.6+.5*(lump-.4),0.,1.); ${ramp} c=mix(c,fr,smoothstep(.05,.3,fx)); a=smoothstep(0.,.05,d)*(1.-smoothstep(.55,1.,k))*.92;`, { order: 8, more: FIRE }); m.position.y = s.height; m.position.z = s.ahead || 0; m.material.depthTest = false; const tq = new T.Quaternion();
  m.onBeforeRender = (r, sc, cam) => { m.quaternion.copy(group.getWorldQuaternion(tq).invert().multiply(cam.quaternion)); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); }; return tick(m);
}
function clang({ group, s }) {
  const m = shader(group, new T.PlaneGeometry(s.radius * 2, s.radius * 2), s, `vec2 p=(q-.5)*2.; float r=length(p), g=atan(p.x,p.y)*cnt/6.2832, id=floor(g), f=abs(fract(g)-.5), z=h(vec2(id,4.)); float e=1.-pow(1.-min(1.,k*1.5),2.4), tip=e*(.45+.55*z), foot=tip*k*1.1; float w=.30*(1.-r/max(tip,.01)), ray=smoothstep(w,w*.35,f)*step(r,tip)*step(foot,r); float core=smoothstep(.22,.05,r)*(1.-smoothstep(.0,.35,k)); float fx=clamp(1.-r*.75-k*.5+.2*z,0.,1.); ${ramp} c=mix(fr,fD,core); a=max(ray,core)*(1.-smoothstep(.6,1.,k)); if(a<.01) discard;`, { order: 8, more: { cnt: { value: s.count || 17 }, ...FIRE } }); m.position.y = s.height; const tq = new T.Quaternion();
  m.onBeforeRender = (r, sc, cam) => { m.quaternion.copy(group.getWorldQuaternion(tq).invert().multiply(cam.quaternion)); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); }; return tick(m);
}
export const unfinFx = { unfMark: hotMark, unfSeams: seams, unfFlight: flight, unfCleave: cleave, unfGush: gush, unfSweep: sweep, unfScorch: scorch, unfBlast: blast, unfCough: cough, unfClang: clang };

