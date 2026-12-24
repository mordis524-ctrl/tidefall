// THE HUSH'S LOOKS: black ice, white frost and the one cold light that is in her. Every number is in the look's settings (js/data/animations.js).
//   blackIce   her warning on the floor: the ground turns to black ice, and frost grows in from the rim until the blow (circle, lane or fan)
//   cutLine    a cut through the whole room: a blade of light in the air, a split in the floor, frost that shoots up along it
//   greatCut   the same as wide as a street, with the ghost of her blade running down it
//   bladeSweep the air her glaive leaves behind: thin, bright on the outer edge, torn at the end. span 6.28 = all the way round
//   iceFall    where something heavy or sharp lands: a star of cracks, a ring of crystals       puff      she is gone, or there again: snow and feathers
//   frostLane  ground that stays frozen (it slows)       wake   light gathers behind the mask     maskHit   her own feather in her mask
// SPEED: sizes go into the shaders as uniforms (`more`), never as text: see js/fx/tollFx.js.
// Local +Z = the aim direction. Low on purpose: nothing here is taller than a hero's hip in front of him.
import * as T from 'three';
import { sat, ease } from './bossFx.js';
import { flatPlane, lookShader as shader } from './lookKit.js';

const set = (m, k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; };
let seed = 1; const R = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };

// ---------- crystals: many in one mesh. uv = (how light this side is, how high up), normal = (foot x, its own number, foot z) ----------
function crystals(group, s, list, { order = 5, life = 'vec2(.10,.62)', more = {} } = {}) {
  const pos = [], nor = [], uv = [];
  for (const c of list) {
    const a0 = R(0, 6.28), foot = [0, 1, 2, 3].map(i => { const a = a0 + i * 1.571, r = c.w * (i % 2 ? .55 : 1); return [c.x + Math.cos(a) * r, 0, c.z + Math.sin(a) * r]; }), top = [c.x + c.lx * c.h, c.h, c.z + c.lz * c.h], mid = foot.map(f => [f[0] * .72 + top[0] * .28 + (f[0] - c.x) * .55, c.h * .30, f[2] * .72 + top[2] * .28 + (f[2] - c.z) * .55]), id = R();
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, l = [.15, .95, .55, .35][i]; for (const [p, v] of [[foot[i], 0], [foot[j], 0], [mid[i], .3], [foot[j], 0], [mid[j], .3], [mid[i], .3], [mid[i], .3], [mid[j], .3], [top, 1]]) { pos.push(...p); nor.push(c.x, id, c.z); uv.push(l, v); } }
  }
  const g = new T.BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(n, new T.Float32BufferAttribute(a, k));
  return shader(group, g, s, `float l=q.x, v=q.y; c=mix(deep,body,smoothstep(.0,.55,l*.7+v*.35)); c=mix(c,lit,smoothstep(.45,1.,l*.55+v*.62)); c=mix(c,foam,smoothstep(.72,1.,v)*.9+smoothstep(.85,.95,l)*.35); a=smoothstep(1.,.86,k);`, { order, more,
    vertex: `vec3 b=vec3(normal.x,0.,normal.z); float z=normal.y; vec2 lf=${life}; float g=min(1.,max(0.,k-z*lf.x*.8)/lf.x); g=1.-(1.-g)*(1.-g)*(1.-g); g*=1.+.12*sin(min(1.,k*7.)*3.14); float down=smoothstep(lf.y+z*.12,.97,k); p=b+(position-b)*vec3(g*(1.-.5*down),g*(1.-down),g*(1.-.5*down));` });
}

// ---------- the warning ----------
// s.soon = only the last seconds are strong (many marks at once: the next one stands out). s.drape = see js/fx/bossFx.js
function blackIce({ group, s }) {
  const shape = ['circle', 'line', 'cone'].indexOf(s.shape || 'circle'), len = s.length || 1, pad = .55, w = shape === 1 ? s.width / 2 + pad : (shape ? len : s.radius) + pad, z0 = shape ? -pad : -w, z1 = shape ? len + pad : w, n = s.drape ? 36 : 1;
  const geo = new T.PlaneGeometry(w * 2, z1 - z0, n, n).rotateX(-Math.PI / 2).translate(0, 0, (z0 + z1) / 2); if (s.drape) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, s.drape(p.getX(i), p.getZ(i))); }
  const m = shader(group, geo, s, `vec2 p=P.xz; float r=length(p), g=atan(p.x,p.y+.00001), d, along, deepest;
    if(kind<.5){ d=rad-r; along=g*rad; deepest=rad; } else if(kind<1.5){ d=min(half_-abs(p.x),min(p.y,len-p.y)); along=p.y+p.x; deepest=min(half_,len*.5); } else { float side=p.y*sin(ang)-abs(p.x)*cos(ang); d=min(len-r,side); along=side<len-r?r:g*len; deepest=len*sin(ang)/(1.+sin(ang)); }
    float big=n(p*1.15+7.), mid=n(p*3.1), fine=n(p*8.5), brush=n(vec2(along*4.2,d*.9)), hair=n(vec2(along*13.,d*2.2)); float late=soon>0.?smoothstep(0.,1.,(k-1.)*dur/soon+1.):1., heat=smoothstep(.50,.98,k)*late;
    // a shadow of black ice first: dim, but whole and easy to see on pale and on dark ground
    float in_=smoothstep(-.02,.10,d+.10*(hair-.5)), crk=abs(n(p*1.7+.8*vec2(mid,fine))-.5); vec3 night=mix(deep,body,.10+.55*big); c=mix(hot*.03+deep,hot*.07+body*.6,smoothstep(.45,.75,brush)); a=in_*(.62+.16*hair);
    // then the ground itself turns black, from the rim inward, in torn strokes with a cold light at their front
    float edge=deepest*(k*k*.35+k*.65), f=d+.55*(brush-.5)*(.4+edge*.5)+.18*(hair-.5), fr=(1.-smoothstep(edge-.14,edge+.05,f))*in_, wall=smoothstep(.20,.0,abs(f-edge))*in_; vec3 ice=mix(night,body*1.7+.02,smoothstep(.52,.76,brush)*.55); ice=mix(ice,lit*.55,smoothstep(.026,.004,crk)*(.25+.35*k)); c=mix(c,ice,fr); a=max(a,fr*.90); c=mix(c,lit,wall*.85*smoothstep(.30,.6,hair)); a=max(a,wall*.8*smoothstep(.30,.6,hair));
    // the rim: a torn white line, needles of frost outside of it. It turns hot at the end
    float w=.055+.05*brush, line=smoothstep(w,w*.35,abs(d-.02+.05*(hair-.5))), out_=smoothstep(-.46*smoothstep(.45,.85,brush)-.05,.0,d)*(1.-in_); vec3 rim=mix(hot*vec3(.62,.9,1.05),hot,heat);   // a danger is never white: rose from its first moment, white is hers
     c=mix(c,rim,line); a=max(a,line*.97); c=mix(c,mix(hot*.55,hot,heat),step(d,.0)*out_); a=max(a,out_*.62*smoothstep(.4,.62,hair)); c=mix(c,hot,heat*smoothstep(.75,.0,d)*in_*.45);
    a*=mix(.55,1.,late)*smoothstep(0.,.05,k*dur); if(a<.01) discard;`, { order: 2, more: { kind: { value: shape }, rad: { value: s.radius || 1 }, half_: { value: (s.width || 1) / 2 }, len: { value: len }, ang: { value: (s.span || 1) / 2 }, soon: { value: s.soon || 0 }, dur: { value: s.duration }, hot: { value: new T.Vector3(...s.hot) } } });
  m.position.y = .10; return (k, t) => set(m, k, t);
}

// ---------- ground that stays frozen ----------
function frostLane({ group, s }) {
  const m = shader(group, new T.PlaneGeometry(s.width + .8, s.length + .8).rotateX(-Math.PI / 2).translate(0, 0, s.length / 2), s, `vec2 p=P.xz; float d=min(half_-abs(p.x),min(p.y,len-p.y)), brush=n(vec2(p.y*3.,d*.8)), hair=n(vec2(p.y*11.,d*2.)), fine=n(p*7.); float in_=smoothstep(-.32,.22,d+.8*(brush-.5)); float fern=abs(fract(p.y*.9+abs(p.x)*1.1+.25*n(p*2.))-.5); c=mix(body,lit,.35+.5*brush); c=mix(c,foam,smoothstep(.10,.02,fern)*.7+smoothstep(.66,.8,fine)*.5); a=in_*(.30+.34*smoothstep(.14,.02,fern)+.22*hair)*smoothstep(0.,.05,k)*smoothstep(1.,.82,k+.12*(hair-.5));`, { order: 1, more: { half_: { value: s.width / 2 }, len: { value: s.length } } });
  m.position.y = .075; return (k, t) => set(m, k, t);
}

// ---------- the cut ----------
function cutLine(ctx) {
  const { group, s } = ctx, L = s.length, W = s.width, more = { len: { value: L }, wide: { value: W } };
  // the floor splits: a black wedge with light in it, thin at both ends, and a breath of frost to both sides
  const split = shader(group, new T.PlaneGeometry(W * 1.7, L).rotateX(-Math.PI / 2).translate(0, 0, L / 2), s, `float u=P.z/len, x=P.x+.05*(n(vec2(P.z*1.1,3.))-.5), run=smoothstep(0.,.10,k*1.0-u*.055), thin=pow(sin(3.1416*clamp(u,0.,1.)),.42), w=wide*.10*thin*run*(1.-.35*smoothstep(.5,1.,k))*(.45+1.1*h(vec2(floor(P.z*2.6+sign(x)*.5),sign(x)))*(1.-abs(fract(P.z*2.6+sign(x)*.5)-.5))+.3*n(vec2(P.z*7.,sign(x)))), d=abs(x); if(run<.02) discard;   // before the cut has come this far there is nothing: a width of 0 would paint the whole strip
    float brush=n(vec2(P.z*3.4,x*1.1)), hair=n(vec2(P.z*10.,x*2.4)); float fr=smoothstep(wide*max(.13,(.36+.14*brush)*run),wide*.10,d+.10*(hair-.5)); c=mix(body*1.6,lit,.3+.6*hair); c=mix(c,foam,smoothstep(.55,.8,brush)*.6); a=fr*(.62*smoothstep(1.,.45,k)+.0)*(.45+.55*hair);
    float ink=smoothstep(w*1.25,w*.85,d); c=mix(c,deep*.5,ink); a=max(a,ink*.95); float glow=smoothstep(w*.55,w*.05,d); c=mix(c,mix(lit,foam,.35),glow*(1.-smoothstep(.45,.95,k))); a*=1.-smoothstep(.80,1.,k);`, { order: 3, more }); split.position.y = .11;
  // the blade of light: a long lens at knee height, there for a blink
  const flash = shader(group, new T.PlaneGeometry(W * 1.5, L * 1.02).rotateX(-Math.PI / 2).translate(0, 0, L / 2), s, `float u=P.z/len, kk=min(1.,k*dur/.34), lens=pow(max(0.,sin(3.1416*clamp(u,0.,1.))),.6), front=smoothstep(0.,.03,kk*3.2-u), w=wide*.34*lens*(1.-kk*kk)*front+.0005, d=abs(P.x+.10*(n(vec2(P.z*.9,k*4.))-.5)); float br=n(vec2(P.x*9.,P.z*.7-k*6.)); a=smoothstep(w,w*.35,d)*(.40+.45*br)*step(.004,w); c=mix(body*2.4+vec3(0.,.12,.2),foam,smoothstep(w*.55,w*.12,d)); a*=step(kk,.999); if(a<.01) discard;`, { order: 7, more: { ...more, dur: { value: s.duration } } }); flash.position.y = s.height;
  const list = []; for (let z = 1.2; z < L - .4; z += s.every) for (const side of [-1, 1]) if (R() < .82) { const thin = Math.sin(Math.PI * z / L) ** .4, h = s.shardSize * R(.55, 1.35) * thin; list.push({ x: side * W * R(.10, .30), z: z + R(-.3, .3), h, w: h * R(.13, .2), lx: side * R(.35, .85), lz: R(-.1, .5) }); }
  const ice = crystals(group, s, list);
  return (k, t) => { for (const m of [split, flash, ice]) set(m, k, t); };
}
function greatCut(ctx) {
  const { group, s } = ctx, L = s.length, cut = cutLine(ctx), H = s.moon;
  // the ghost of her blade, bigger than the room, running down the line. A see-through crescent standing on its edge
  const moon = shader(group, new T.PlaneGeometry(H * 1.5, H * 1.25).rotateY(Math.PI / 2), s, `vec2 p=vec2(-(q.x-.5)*1.5*1.25,(q.y-.5)*1.25)*2./1.25; float o=length(p-vec2(-.10,0.)), i=length(p-vec2(-.52,.05)); float body_=smoothstep(.86,.83,o)*smoothstep(.77,.80,i), rim_=smoothstep(.10,.0,.85-o)*body_, brush=n(vec2(atan(p.y,p.x)*7.,o*5.-k*7.)); if(body_<.01) discard; c=mix(body*1.6,lit,smoothstep(.35,.8,brush)*.6+rim_*.6); c=mix(c,foam,smoothstep(.45,1.,rim_)); a=body_*(.26+.30*brush+.42*rim_)*smoothstep(0.,.05,kk)*(1.-smoothstep(.75,1.,kk));`, { order: 8, more: { kk: { value: 0 } } });
  return (k, t) => { cut(k, t); const kk = Math.min(1, k * s.duration / .42); moon.visible = kk < 1; moon.material.uniforms.kk.value = kk; set(moon, k, t); moon.position.set(0, H * .36, L * (-.02 + 1.04 * kk)); };
}

// ---------- the air behind the blade ----------
function bladeSweep({ group, s }) {
  const half = s.span / 2, seg = Math.round(28 + s.span * 14), rows = 7, pos = [], uv = [], idx = [], nor = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) { const u = i / seg, v = j / rows, a = (-half + 2 * half * u) * (s.side || 1), r = s.radius * (.46 + .54 * v), y = s.height * (1 - .55 * v) + .18 * Math.sin(u * 3.14); pos.push(Math.sin(a) * r, y, Math.cos(a) * r); uv.push(u, v); nor.push(0, 1, 0); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  const m = shader(group, g, s, `float u=q.x, v=q.y, f=1.12*(1.-pow(1.-min(1.,k/.55),1.35)), back=f-u; if(back<0.) discard; float len=tail_*(1.-.4*smoothstep(.5,1.,k)), tail=1.-smoothstep(0.,len,back), w=mix(.10,.98,pow(tail,.75)), low=1.-w, rag=n(vec2(u*15.*run,v*3.+k*3.)), line=n(vec2(v*7.+2.4*rag,u*7.*run-k*2.));
    float in_=smoothstep(low-.02,low+.16,v+.10*(rag-.5)); float lip=smoothstep(.86,.97,v+.05*(rag-.5)); c=mix(deep,body*1.5,smoothstep(low,1.,v)); c=mix(c,lit,smoothstep(.48,.72,line)*.75*v); c=mix(c,foam,max(lip*.8,smoothstep(.06,.0,back)*.9)); a=in_*(.16+.50*line*v+.60*lip*(.55+.45*rag))*smoothstep(0.,.18,tail)*(1.-smoothstep(.72,1.,k));`, { order: 6, more: { tail_: { value: s.span > 5 ? .62 : .9 }, run: { value: s.span / 2.4 } } });
  return (k, t) => set(m, k, t);
}
// a full circle: the sweep, a split ring in the floor and crystals that lean outward
function reap(ctx) {
  const { group, s } = ctx, sw = bladeSweep({ group, s: { ...s, span: 6.283, height: s.lift } }), rr = s.radius;
  const ring = shader(group, flatPlane(rr * 1.25), s, `float r=length(P.xz), g=atan(P.x,P.z), brush=n(vec2(g*9.,r*2.)), hair=n(vec2(g*31.,r*3.)), run=smoothstep(0.,.2,k), d=abs(r-rad*.93+.10*(brush-.5)), w=(.07+.16*h(vec2(floor(g*14.),2.))*(1.-abs(fract(g*14.)-.5)))*(1.-.4*k); float ink=smoothstep(w,w*.6,d), glow=smoothstep(w*.45,.0,d)*(1.-smoothstep(.2,.7,k))*.7; float fr=smoothstep(rad*(.93+.07*brush),rad*.88,r)*smoothstep(rad*(.55-.2*brush),rad*.95,r); c=mix(body*1.6,lit,hair); c=mix(c,foam,smoothstep(.6,.8,brush)*.7); a=fr*.62*(.4+.6*hair)*run; c=mix(c,deep*.5,ink); a=max(a,ink*.92*run); c=mix(c,lit,glow); a*=1.-smoothstep(.7,1.,k);`, { order: 3, more: { rad: { value: rr } } }); ring.position.y = .11;
  const ice = crystals(group, s, Array.from({ length: s.count }, (_, i) => { const a = i / s.count * 6.283 + R(-.06, .06), h = s.shardSize * R(.6, 1.3), r = rr * R(.90, .97), x = Math.sin(a), z = Math.cos(a), o = R(-.3, .1); return { x: x * r, z: z * r, h, w: h * R(.14, .2), lx: x * o, lz: z * o }; }));
  return (k, t) => { sw(Math.min(1, k * 1.9), t); for (const m of [ring, ice]) set(m, k, t); };
}

// ---------- where something lands ----------
function iceFall(ctx) {
  const { group, s } = ctx, rr = s.radius * 1.08;
  const star = shader(group, flatPlane(rr), s, `vec2 p=P.xz/rad; float r=length(p), g=atan(p.x,p.y)*(cnt/6.2832)+(.10*floor(4.*n(p*3.))+.10*(n(p*13.)-.5))*smoothstep(.1,.4,r), id=floor(g), f=fract(g)-.5, far=.48+.45*h(vec2(id,5.)), open=min(1.,k*10.), w=.34*(1.-r/(far*open+.001)); float away=abs(f)*r*(6.2832/cnt), ck=smoothstep(w*.34,w*.14,away)*step(0.,w), glow=smoothstep(w*.15,w*.02,away)*step(0.,w), pit=smoothstep(.20,.10,r+.08*(n(p*14.)-.5));
    float brush=n(vec2(g*2.6,r*3.)), hair=n(vec2(g*9.,r*5.)), fr=smoothstep(.98,.35,r+.40*(brush-.5))*(.45+.55*hair); c=mix(body*1.7,lit,.25+.6*hair); c=mix(c,foam,smoothstep(.55,.78,brush)*.7); a=fr*.66*open*(1.-smoothstep(.45,.95,k)); float ink=max(ck,pit); c=mix(c,deep*.5,ink); a=max(a,ink*.95); c=mix(c,mix(lit,foam,.5),glow*(1.-smoothstep(.35,.9,k)));
    float e=1.-pow(1.-min(1.,k*2.1),2.4), wave=smoothstep(.10*(1.-k)+.02,.0,abs(r-e*.96+.05*(brush-.5)))*(1.-smoothstep(.3,.5,k))*(.5+.5*hair); c=mix(c,foam,wave); a=max(a,wave); a*=1.-smoothstep(.78,1.,k);`, { order: 3, more: { rad: { value: rr }, cnt: { value: s.count } } }); star.position.y = .11;
  const ice = crystals(group, s, Array.from({ length: s.shards }, (_, i) => { const a = i / s.shards * 6.283 + R(-.2, .2), out = i % 3 ? R(.34, .52) : R(.10, .24), h = s.shardSize * (i % 3 ? R(.55, .9) : R(.9, 1.35)), x = Math.sin(a), z = Math.cos(a), o = i % 3 ? R(.6, 1) : R(.15, .5); return { x: x * out * s.radius, z: z * out * s.radius, h, w: h * R(.13, .19), lx: x * o, lz: z * o }; }));
  const fly = flakes(ctx);
  return (k, t) => { for (const m of [star, ice]) set(m, k, t); fly(k, t); };
}
// small feathers and flakes that fly out and come down turning
function flakes({ group, s }) {
  const n = s.flakes || 14, g = new T.BufferGeometry(), pos = [], nor = [], uv = [];
  for (let i = 0; i < n; i++) { const a = R(0, 6.283), id = R(); for (const [x, y] of [[0, -1], [.26, 0], [0, 1], [0, -1], [0, 1], [-.26, 0]]) { pos.push(x, y, id); nor.push(a, R(), i / n); uv.push(x < 0 ? 0 : 1, y * .5 + .5); } }
  for (const [k, a, c] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(a, c));
  const m = shader(group, g, s, `c=mix(body*1.6,lit,q.x*.6+q.y*.5); c=mix(c,foam,smoothstep(.6,1.,q.y)); a=1.-smoothstep(.65,1.,k);`, { order: 6, more: { far: { value: s.spread }, high: { value: s.lift }, big: { value: s.flake || .16 } },
    vertex: `float a_=normal.x, id=position.z, e=1.-pow(1.-k,2.2), sp=id*9.+k*(9.+id*8.); vec2 l=position.xy*big*(.6+id*.8)*smoothstep(0.,.05,k); vec3 dir=vec3(sin(a_),0.,cos(a_)); float r=far*(.25+.75*id)*e; vec3 mid=dir*r+vec3(0.,.25+high*(.35+.65*fract(id*7.3))*4.*e*(1.-e*.86)*(1.-.3*k),0.); p=mid+vec3(l.x*cos(sp)+l.y*sin(sp)*dir.x,l.y*cos(sp*.7),l.x*sin(sp)+l.y*sin(sp)*dir.z);` });
  return (k, t) => set(m, k, t);
}

// ---------- gone, or there again ----------
function puff(ctx) {
  const { group, s } = ctx, H = s.height, m = shader(group, new T.CylinderGeometry(s.radius * .62, s.radius, H, 40, 10, true).translate(0, H / 2, 0), s, `float g=q.x*6.2832, v=q.y, tw=g*2.-v*5.+k*9.*way, a1=n(vec2(tw*1.3,v*3.-k*3.)), a2=n(vec2(tw*3.7,v*7.-k*5.)); float w=a1*.65+a2*.35, rag=smoothstep(.42+.40*k,.62+.40*k,w+.18*(1.-v)); c=mix(body*1.5,lit*.9,smoothstep(.4,.7,a2)); c=mix(c,foam*.92,smoothstep(.60,.82,w)*.75); a=rag*.62*smoothstep(0.,.08,k)*(1.-smoothstep(.55,1.,k))*smoothstep(1.,.62,v)*smoothstep(0.,.22,v+.10*(a2-.5));`, { order: 7, more: { way: { value: s.way || 1 } }, vertex: `p.xz*=.75+.75*(1.-pow(1.-k,2.));` });
  const low = shader(group, flatPlane(s.radius * 2), s, `vec2 p=P.xz/rad; float r=length(p), g=atan(p.x,p.y), e=.35+.65*(1.-pow(1.-k,2.6)), b=n(vec2(g*4.+r*3.-k*3.,r*3.)), h_=n(vec2(g*13.,r*5.)); a=smoothstep(e,e-.35,r+.35*(b-.5))*smoothstep(e-.75,e-.2,r)*(.35+.6*h_)*(1.-smoothstep(.4,1.,k)); c=mix(lit,foam,b);`, { order: 3, more: { rad: { value: s.radius * 2 } } }); low.position.y = .12;
  const fly = flakes(ctx); return (k, t) => { set(m, k, t); set(low, k, t); fly(k, t); };
}

// ---------- the light behind the mask ----------
// Frost is drawn into it in soft strokes and a pale star grows around it, never over it. Faces the camera, follows her head (s.anchor)
const spot = new T.Vector3(), turn = new T.Quaternion();
const faceCam = (group, m, anchor) => { m.material.depthTest = false; m.onBeforeRender = (r, sc, cam) => { if (anchor) { anchor.getWorldPosition(spot); m.position.copy(group.worldToLocal(spot)); } m.quaternion.copy(group.getWorldQuaternion(turn).invert().multiply(cam.quaternion)); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); }; };
function wake({ group, s }) {
  const m = shader(group, new T.PlaneGeometry(s.radius * 2, s.radius * 2), s, `vec2 p=(q-.5)*2.; float r=length(p), g=atan(p.y,p.x), pw=k*k, on=smoothstep(0.,.1,k)*(1.-smoothstep(.93,1.,k)); float br=n(vec2(g*3.2,r*3.+t*3.)), ha=n(vec2(g*9.,r*5.+t*5.)); float ray=smoothstep(.07,.0,abs(p.x))*smoothstep(1.,.25,abs(p.y))+.8*smoothstep(.05,.0,abs(p.y))*smoothstep(.95,.2,abs(p.x)); float hole=smoothstep(.22,.44,r), stroke=smoothstep(.45,.75,br*.6+ha*.4)*smoothstep(1.,.35,r)*hole; c=mix(body,lit,clamp(stroke*.7+pw*.4,0.,1.)); c=mix(c,foam,ray*pw*.8); a=on*(stroke*(.05+.24*k)+pow(max(0.,1.-r),2.)*hole*(.20+.6*pw)+ray*pw*.5*hole)*smoothstep(1.,.6,r); a=min(a,.6); if(a<.01) discard;`, { order: 8 });
  m.position.y = s.height; faceCam(group, m, s.anchor); return (k, t) => set(m, k, t);
}
// the shadow of her blade: a crescent of cold light that grows out of the real one while she winds up. It looks the way the blade looks
// (s.anchor = its head, s.hand = the fist that holds it) and is gone the moment she strikes
const tip = new T.Vector3(), fist = new T.Vector3(), out = new T.Vector3(), side = new T.Vector3(), look = new T.Vector3(), face = new T.Matrix4();
function loom({ group, s }) {
  const m = shader(group, new T.PlaneGeometry(2, 2), s, `vec2 p=(q-.5)*2.; float o=length(p-vec2(0.,-.02)), i=length(p-vec2(0.,.42)); float body_=smoothstep(.90,.86,o)*smoothstep(.70,.75,i), lip=smoothstep(.16,.0,i-.72)*body_, back=smoothstep(.10,.0,.88-o)*body_, g=atan(p.x,-p.y), br=n(vec2(g*7.,o*6.-t*1.4)), ha=n(vec2(g*19.,o*9.-t*2.6)); float on=smoothstep(0.,.30,k)*(1.-smoothstep(.965,1.,k)), hot=smoothstep(.40,1.,k); vec3 night=mix(deep*.7,body*.55,smoothstep(.52,.80,br)); c=mix(night,lit*.9,smoothstep(.55,.90,ha)*.26*(.3+.7*hot)); c=mix(c,mix(lit,foam,hot*.8),clamp(lip*1.1+back*.55,0.,1.)); a=body_*(.62+.16*hot); a=max(a,(lip+back*.7)*.95); float veil=pow(max(0.,1.-abs(o-.80)*3.2),2.)*(1.-body_)*(.10+.30*hot)*smoothstep(1.,.90,length(p)); c=mix(c,body*1.7,1.-step(.001,body_)); a=max(a,veil)*on; if(a<.012) discard;`, { order: 7 });
  let k_ = 0; m.material.depthTest = true; m.onBeforeRender = (r, sc, cam) => {
    if (!s.anchor || !s.hand) return; s.anchor.getWorldPosition(tip); s.hand.getWorldPosition(fist); out.copy(tip).sub(fist).normalize(); look.copy(cam.position).sub(tip); look.addScaledVector(out, -look.dot(out)); if (look.lengthSq() < 1e-4) return; look.normalize(); side.crossVectors(out, look);
    const R_ = s.radius * (.28 + .72 * ease(k_)); tip.addScaledVector(out, R_ * .34).addScaledVector(look, -.5); face.makeBasis(side.multiplyScalar(R_), out.clone().multiplyScalar(R_), look).setPosition(tip); m.matrixWorld.copy(face); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); };
  return (k, t) => { k_ = k; set(m, k, t); };
}
function maskHit(ctx) {
  const { group, s } = ctx, m = shader(group, new T.PlaneGeometry(s.radius * 2, s.radius * 2), s, `vec2 p=(q-.5)*2.; float r=length(p), g=atan(p.y,p.x)*(17./6.2832), id=floor(g), z=h(vec2(id,2.)), f=abs(fract(g)-.5+.25*(z-.5)), grow=min(1.,k*8.), in0=.12+.55*k, len=(.35+.60*z)*grow; float w=.13*(1.-smoothstep(in0,len,r))*smoothstep(in0-.10,in0+.05,r); float ray=smoothstep(w+.001,.0,f)*step(.004,w); float br=n(vec2(g*2.,r*6.-k*3.)); float ring=smoothstep(.10,.0,abs(r-(.15+.72*(1.-pow(1.-k,2.5)))+.07*(br-.5)))*(1.-k)*smoothstep(.3,.7,br); c=mix(body*1.8,lit,ray*(1.-r)+.3*br); c=mix(c,foam*.95,ray*smoothstep(.55,.12,r)*.8); a=ray*.80*(1.-smoothstep(.35,.85,k))+ring*.7+pow(max(0.,1.-r*1.6),2.)*.35*(1.-smoothstep(.1,.5,k)); if(a<.01) discard;`, { order: 9 });
  m.position.y = s.height; faceCam(group, m, s.anchor); const up = new T.Group(); up.position.y = s.height - .3; group.add(up); const fly = flakes({ group: up, s }); return (k, t) => { set(m, k, t); fly(k, t); };
}

export const hushFx = { blackIce, frostLane, cutLine, greatCut, bladeSweep, reap, iceFall, puff, wake, loom, maskHit };
