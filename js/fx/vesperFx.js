// VESPERLOCK'S LOOKS: stained glass, old brass and mint light. Every number is in the look's settings (js/data/animations.js), the glass
// itself is js/fx/vesperGlass.js.
//   vesperKey    a great key of light on the floor. It winds back with his shoulder, then turns through the whole fan
//   vesperSweep  the claw: talons of light around the fan, glass flying off them
//   vesperStab   the plain claw: straight streaks
//   vesperBars   two doors that stand up beside you and slam together, with arrows on the floor toward the open ends
//   vesperLatch  the lock springs: a keyhole of light, as tall as he is
//   vesperShards a burst of colored glass
// Local +Z = the aim direction.
import * as T from 'three';
import { sat, ease } from './bossFx.js';
import { glassPlane } from './vesperGlass.js';
import { VESPER_LOOK } from '../data/vesperlock.js';

const smooth = (a, b, x) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const set = (m, k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; };
const flat = (group, r, body, more, order = 4, y = .14) => { const m = glassPlane(r * 2, r * 2, body, more, { flat: true, order }); m.position.y = y; group.add(m); return m; };

// pieces of glass that fly, turn and fall. from(i, rnd) -> { at: [x, y, z], v: [x, y, z] }
const PANE = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([0, .62, 0, -.42, -.30, 0, .36, -.42, .05], 3)); return g; })();
const TINTS = ['mint', 'rose', 'amber', 'mint', 'plum', 'light'].map(n => new T.Color(...VESPER_LOOK.glass[n]));
export function shards(group, n, size, seconds, from) {
  const geo = PANE.clone(), mat = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, transparent: true, depthWrite: false, toneMapped: false }), m = new T.InstancedMesh(geo, mat, n), q = new T.Object3D(); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const list = Array.from({ length: n }, (_, i) => { m.setColorAt(i, TINTS[i % TINTS.length]); return { ...from(i, rnd), r: [rnd() * 6, rnd() * 6, rnd() * 6], w: 5 + rnd() * 9, s: size * (.5 + rnd() * .9) }; });
  m.frustumCulled = false; m.renderOrder = 6; group.add(m);
  return u => {   // u = seconds since they broke loose
    m.visible = u >= 0 && u < seconds; if (!m.visible) return; mat.opacity = 1 - smooth(.62, 1, u / seconds);
    list.forEach((p, i) => { const g = 11, y = p.at[1] + p.v[1] * u - g * u * u / 2, low = Math.max(.08, y), slide = y < .08 ? .55 : 1; q.position.set(p.at[0] + p.v[0] * u * slide, low, p.at[2] + p.v[2] * u * slide); const still = y < .08 ? .25 : 1; q.rotation.set(p.r[0] + p.w * u * still, p.r[1] + p.w * .7 * u * still, p.r[2]); q.scale.setScalar(p.s); q.updateMatrix(); m.setMatrixAt(i, q.matrix); }); m.instanceMatrix.needsUpdate = true;
  };
}

const KEY = `float seg(vec2 p,vec2 a,vec2 b,float r){vec2 q=p-a,l=b-a;return length(q-l*clamp(dot(q,l)/dot(l,l),0.,1.))-r;}
  float box(vec2 p,vec2 c,vec2 r){vec2 d=abs(p-c)-r;return length(max(d,0.))+min(max(d.x,d.y),0.);}`;
function vesperKey({ group, s }) {
  const R = s.radius, hit = s.hit, mid = s.turn, half = s.span / 2;
  // p turned so that the key lies along +y; angles grow toward his left (+x)
  const m = flat(group, R, `vec2 q=vec2(p.x*cos(way)-p.y*sin(way),p.x*sin(way)+p.y*cos(way))/${R.toFixed(2)};
    float bow=abs(length(q-vec2(0.,.20))-.115)-.034, shaft=box(q,vec2(0.,.60),vec2(.026,.29)), bit=min(box(q,vec2(.085,.83),vec2(.075,.030)),box(q,vec2(.070,.73),vec2(.060,.026))), col=box(q,vec2(0.,.37),vec2(.052,.022));
    float leaf=abs(length(q-vec2(0.,.045))-.050)-.018, d=min(min(min(bow,shaft),min(bit,col)),leaf); if(d>.10) discard;
    float on=smoothstep(.006,-.006,d), ink=smoothstep(.040,.018,d); c=mix(g_ink,mix(g_mint*.85,g_light,smoothstep(0.,-.030,d)),on); c+=g_gleam*.55*on*smoothstep(.10,.0,abs(fract(q.y*1.1-t*1.2)-.5));
    a=max(on,ink*.85)*smoothstep(0.,.07,k)*(1.-smoothstep(${(hit + .10).toFixed(3)},1.,k)); a=max(a,smoothstep(.10,.0,d)*.26*(1.-smoothstep(${hit.toFixed(3)},1.,k)));`, { way: { value: 0 } }, 5, .17);
  m.material.fragmentShader = m.material.fragmentShader.replace('void main(){', KEY + '\nvoid main(){'); m.material.needsUpdate = true;
  return (k, t) => {
    const u = k / hit, back = ease(sat(u * 1.25)), go = k < hit ? 0 : ease(sat((k - hit) / .10)), snap = u > .9 && u < 1 ? (u - .9) / .1 : 0;
    // lies at the far edge of the fan, winds a little further back, then turns through it all
    const a = mid + half - .10 + .22 * back - .1 * snap - go * (half * 2 - .05); m.material.uniforms.way.value = a; set(m, k, t); m.scale.setScalar(.72 + .28 * back);
  };
}

function vesperSweep({ group, s }) {
  const R = s.radius, A = s.turn, H = s.span / 2;
  const m = flat(group, R, `float r=length(p)/${R.toFixed(2)}, g=atan(p.x,p.y)-(${A.toFixed(3)}); g=atan(sin(g),cos(g)); float run=1.-pow(1.-clamp(k*2.3,0.,1.),2.), front=${H.toFixed(3)}-run*${(H * 2).toFixed(3)}, behind=(g-front)/${(H * 2).toFixed(3)}; if(behind<0.||abs(g)>${H.toFixed(3)}||r>1.||r<.10) discard;
    float tail=exp(-behind*mix(2.6,.6,k)); a=0.; float grain=vn(vec2(g*11.,r*26.));
    // three talons, thick at the front and drawn out thin behind, each a blade of dark glass with a bright cutting edge
    for(int i=0;i<3;i++){ float f=float(i), at=.46+f*.225+.09*behind*(f-1.), w=(.075+.012*f)*pow(clamp(1.-behind*1.12,0.,1.),1.1)*smoothstep(0.,.10,behind)+.002, d=(r-at)/w; float on=smoothstep(1.,.86,abs(d)); vec3 q=mix(f==1.?g_rose:g_mint*.8,g_plum*.7,smoothstep(.35,-.7,d)); q=mix(q,g_light,smoothstep(.55,.95,d)); q*=.7+.6*grain; c=mix(c,q,on); a=max(a,on*.97); }
    vec3 wash=mix(g_plum,g_teal,grain); float wa=(.50+.25*grain)*smoothstep(.10,.35,r)*smoothstep(1.,.93,r); wash*=.6; c=mix(wash,c,step(.5,a)); a=max(a,wa*.9); c=mix(c,g_light,smoothstep(.035,.0,behind)*.9); a*=tail*(1.-smoothstep(.5,1.,k));`, {}, 5, .30);
  const fly = shards(group, 40, .34, s.duration * .95, (i, rnd) => { const a = A + H - H * 2 * rnd(), r = R * (.35 + .6 * rnd()); return { at: [Math.sin(a) * r, .5, Math.cos(a) * r], v: [-Math.cos(a) * (4 + 5 * rnd()), 2 + 4 * rnd(), Math.sin(a) * (4 + 5 * rnd())] }; });
  return (k, t) => { set(m, k, t); fly(t - .04); };
}

function vesperStab({ group, s }) {
  const L = s.radius, m = flat(group, L, `float run=1.-pow(1.-clamp(k*3.4,0.,1.),2.), z=p.y/${L.toFixed(2)}; a=0.; if(z<.06) discard; for(int i=0;i<3;i++){ float f=float(i)-1., x=p.x-f*(.36+.62*z), len=run*(1.-.12*abs(f)), w=(.27-.05*abs(f))*smoothstep(.06,.4,z)*smoothstep(len+.02,len*.62,z)+.003, d=x/w; float on=smoothstep(1.,.82,abs(d))*step(z,len); vec3 q=mix(f==0.?g_mint:g_rose,g_ink,smoothstep(0.,1.,d)*.55); q=mix(q,g_light,smoothstep(-.35,-.9,d)); c=mix(c,q,on); a=max(a,on); } a*=1.-smoothstep(.4,1.,k-.2*z);`, {}, 5, .32);
  const fly = shards(group, 16, .26, .6, (i, rnd) => ({ at: [(rnd() - .5) * 2, .6, L * (.55 + .4 * rnd())], v: [(rnd() - .5) * 6, 2 + 3 * rnd(), 3 + 4 * rnd()] }));
  return (k, t) => { set(m, k, t); fly(t - .05); };
}

function vesperBars({ group, s }) {
  const FOOT = 1.75, L = s.length, W = s.half, H = s.height, hit = s.hit, D = s.duration, parts = [];
  // the floor of the lane: arrows that run to both open ends
  const lane = glassPlane(W * 2, L + 3.4, `float z=abs(p.y), far=z-abs(p.x)*.75; float row=fract((far-t*2.6)/1.25), ar=smoothstep(.10,.16,row)*smoothstep(.46,.40,row)*step(abs(p.x),1.15)*smoothstep(.5,1.3,z)*smoothstep(${(L / 2 + 1.6).toFixed(2)},${(L / 2).toFixed(2)},z); c=mix(g_gleam,g_light,.35); a=ar*(.62+.3*k)*smoothstep(0.,.10,k)*(1.-smoothstep(${(hit - .04).toFixed(3)},${(hit + .03).toFixed(3)},k));`, {}, { flat: true, order: 5 }); lane.position.y = .18; group.add(lane);
  for (const side of [-1, 1]) {
    // a leaf that stands along the lane. up = how far it has grown out of the floor
    const lean = new T.Group(), m = glassPlane(L, H, `float up=smoothstep(0.,.22,k); vec2 q=vec2(p.x,p.y+(1.-up)*${H.toFixed(2)}); vec4 d=door(q,${(L / 2).toFixed(2)},${H.toFixed(2)},t); float hitk=${hit.toFixed(3)}, hot=smoothstep(hitk-.10,hitk,k)*(1.-smoothstep(hitk,hitk+.16,k)); c=d.rgb*(1.+.35*hot)+g_light*hot*.16; c+=g_light*.4*smoothstep(.3,0.,p.y)*(1.-smoothstep(hitk,1.,k)); float gone=smoothstep(hitk+.06,1.,k); a=d.a*smoothstep(gone-.03,gone+.08,vn(q*2.1)+.03);`, {}, { order: 6 });
    m.rotation.y = Math.PI / 2; lean.add(m); group.add(lean); parts.push([m, side, false, lean]);
    // its light on the floor, on the side it will come from
    const glow = glassPlane(1.7, L, `float x=(p.x*(${side}.)+.85)/1.7; c=mix(g_mint,g_light,x*x); a=.62*x*x*smoothstep(${(L / 2).toFixed(2)},${(L / 2 - .6).toFixed(2)},abs(p.y))*smoothstep(0.,.15,k)*(1.-smoothstep(${(hit + .02).toFixed(3)},${(hit + .2).toFixed(3)},k));`, {}, { flat: true, order: 5 }); glow.position.y = .16; group.add(glow); parts.push([glow, side, true]);
  }
  // the blow: the whole lane flares once
  const flare = glassPlane(W * 2, L, `float u=(k-${hit.toFixed(3)})/${(1 - hit).toFixed(3)}; if(u<0.) discard; float x=abs(p.x)/${W.toFixed(2)}, cells=pieces(p*.55).y; c=mix(g_mint,g_rose,x); c=mix(c,g_light,smoothstep(.10,.03,cells)); a=(1.-smoothstep(0.,.75,u))*(.30+.55*smoothstep(.10,.03,cells))*smoothstep(1.,.82,x)*smoothstep(${(L / 2).toFixed(2)},${(L / 2 - .7).toFixed(2)},abs(p.y))*step(x,.25+u*7.);`, {}, { flat: true, order: 4 }); flare.position.y = .17; group.add(flare);
  const fly = shards(group, 54, .42, Math.max(.3, D * (1 - hit) * 1.1), (i, rnd) => { const z = (rnd() - .5) * L, a = i % 2 ? 1 : -1; return { at: [0, .4 + rnd() * H * .8, z], v: [a * (1 + 4 * rnd()), 1 + 5 * rnd(), (rnd() - .5) * 5] }; });
  return (k, t) => {
    // they draw back a hand's breadth, then slam
    const u = k / hit, wind = .55 * smooth(.45, .86, u), go = u < .86 ? 0 : Math.min(1, (u - .86) / .14) ** 2.4, x = (W + wind) * (1 - go) + FOOT * go, tilt = -.30 * (1 - go) * ease(sat(u * 3)) + go * Math.asin(FOOT / H * .96), jolt = k > hit ? .10 * Math.exp(-(k - hit) * 40) * Math.sin((k - hit) * 260) : 0;
    for (const [m, side, floor, lean] of parts) { set(m, k, t); if (floor) m.position.x = side * Math.max(.1, x - .85); else { lean.position.x = side * (x + jolt); lean.rotation.z = side * tilt; } } set(lane, k, t); set(flare, k, t); fly((k - hit) * D);
  };
}

const ringOf = (group, r) => flat(group, r, `float r=length(p)/${r.toFixed(2)}, e=1.-pow(1.-k,2.2), d=(r-e*.95), w=.10*(1.-k)+.012; float notch=step(.30,fract(atan(p.x,p.y)*3.8197)); float on=smoothstep(w,w*.7,abs(d)); c=mix(g_mint,g_light,smoothstep(-w,w,d)); c=mix(c,g_brass,(1.-notch)*.8); float veil=smoothstep(-.42,0.,d)*step(d,0.)*.42; a=max(on,veil*vn(p*3.))*(1.-k*k);`, {}, 4, .2);
function vesperRing({ group, s }) { const m = ringOf(group, s.radius); return (k, t) => set(m, k, t); }
function vesperRoad({ group, s }) {
  const L = s.length, W = s.width, m = glassPlane(W, L, `float z=(p.y+${(L / 2).toFixed(1)}), x=abs(p.x)/${(W / 2).toFixed(2)}, e=(1.-x)*${(W / 2).toFixed(2)}, fill=smoothstep(.0,.05,k*1.06-z/${L.toFixed(1)}); vec3 red=vec3(.52,.008,.075);
    float rail=smoothstep(.20,.12,abs(e-.32)), ink=smoothstep(.75,.5,e); float bar=fract(z/2.4-t*1.5), slat=smoothstep(.0,.08,bar)*smoothstep(.62,.5,bar); float ray=pow(.5+.5*cos(p.x*2.1),6.);
    c=mix(g_ink,g_plum*1.1,.5); c=mix(c,mix(g_plum*1.5,red,.35+.5*k),fill*(.55+.45*slat)); c=mix(c,red*1.2,fill*slat*ray*.8); c=mix(c,g_ink,ink*(1.-rail)); c=mix(c,mix(red*1.35,g_gleam,.25+.25*sin(t*9.)),rail);
    a=(.50+.30*fill)*smoothstep(0.,.08,k); a=max(a,max(rail,ink*.8)*smoothstep(0.,.08,k)); a*=smoothstep(0.,.03,1.-x+.02)*smoothstep(${L.toFixed(1)},${(L - 5).toFixed(1)},z)*smoothstep(0.,1.2,z);`, {}, { flat: true, order: 3 }); m.position.set(0, .12, L / 2); group.add(m);
  return (k, t) => set(m, k, t);
}

function vesperLatch({ group, s }) {
  const H = s.height, m = glassPlane(H * 1.5, H * 1.35, `vec2 q=(p-vec2(0.,${(H * .52).toFixed(2)}))/${(H * .52).toFixed(2)}; float grow=.35+.75*(1.-pow(1.-k,3.)), d=keyhole(q/grow)*grow; float core=smoothstep(.04,-.05,d), rimm=smoothstep(.10,.0,abs(d)); c=mix(g_mint,g_light*.95,rimm); a=(core*.42+rimm*.85+.22*smoothstep(.5,.0,d))*(1.-smoothstep(.2,1.,k));`, {}, { order: 7 }); group.add(m); m.position.z = 1.3;
  const ring = ringOf(group, s.radius);
  const fly = shards(group, 26, .22, s.duration, (i, rnd) => { const a = (rnd() - .5) * 2.2; return { at: [(rnd() - .5) * 2, 1 + rnd() * 2.6, 1.2], v: [Math.sin(a) * 9 * rnd(), 1 + 4 * rnd(), Math.cos(a) * (5 + 8 * rnd())] }; });
  return (k, t) => { set(m, k, t); set(ring, k, t); fly(t); };
}

function vesperShards({ group, s }) {
  const fly = shards(group, s.count, s.size, s.duration, (i, rnd) => { const a = rnd() * 6.283, v = s.spread * (.4 + .8 * rnd()); return { at: [Math.sin(a) * s.radius * .3, s.height * rnd(), Math.cos(a) * s.radius * .3], v: [Math.sin(a) * v, s.lift * (.5 + rnd()), Math.cos(a) * v] }; });
  return (k, t) => fly(t);
}
export const vesperFx = { vesperKey, vesperSweep, vesperStab, vesperRing, vesperRoad, vesperBars, vesperLatch, vesperShards };
