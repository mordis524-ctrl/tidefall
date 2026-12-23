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
  const m = flat(group, R, `float r=length(p)/${R.toFixed(2)}, g=atan(p.x,p.y)-(${A.toFixed(3)}); g=atan(sin(g),cos(g)); float run=1.-pow(1.-clamp(k*2.6,0.,1.),2.), front=${H.toFixed(3)}-run*${(H * 2).toFixed(3)}, behind=(g-front)/${(H * 2).toFixed(3)}; if(behind<0.||abs(g)>${H.toFixed(3)}||r>1.) discard;
    float tail=exp(-behind*mix(3.2,1.1,k)); a=0.;
    for(int i=0;i<4;i++){ float f=float(i), at=.36+f*.185+.03*sin(g*2.+f), w=(.052-.006*f)*smoothstep(0.,.16,behind)*(1.-.75*behind)*(.6+.4*vn(vec2(g*9.,f*7.+r*30.))), d=abs(r-at); float on=smoothstep(w,w*.6,d), hot=smoothstep(w*.55,w*.1,d); vec3 q=mix(f<1.5?g_mint:g_rose,g_light,hot); c=mix(c,q,on); a=max(a,on); a=max(a,smoothstep(w*2.6,w,d)*.38); }
    float wash=.34*vn(vec2(g*5.,r*7.-t*3.))*smoothstep(.12,.5,r)*smoothstep(1.,.86,r); c=mix(mix(g_plum,g_teal,vn(p*.8)),c,step(.4,a)); a=max(a,wash); a*=tail*(1.-smoothstep(.45,1.,k));`, {}, 5, .30);
  const fly = shards(group, 34, .20, s.duration * .95, (i, rnd) => { const a = A + H - H * 2 * rnd(), r = R * (.35 + .6 * rnd()); return { at: [Math.sin(a) * r, .5, Math.cos(a) * r], v: [-Math.cos(a) * (4 + 5 * rnd()), 2 + 4 * rnd(), Math.sin(a) * (4 + 5 * rnd())] }; });
  return (k, t) => { set(m, k, t); fly(t - .04); };
}

function vesperStab({ group, s }) {
  const L = s.radius, m = flat(group, L, `float run=1.-pow(1.-clamp(k*3.4,0.,1.),2.), z=p.y/${L.toFixed(2)}; a=0.; if(z<0.) discard; for(int i=0;i<3;i++){ float f=float(i)-1., x=p.x-f*(.42+.55*z), w=(.20-.03*abs(f))*smoothstep(.05,.45,z)*smoothstep(1.,.72,z)*(.7+.3*vn(vec2(z*14.,f*5.))), d=abs(x), len=run*(1.-.12*abs(f)); float on=smoothstep(w,w*.6,d)*step(z,len); c=mix(c,mix(f==0.?g_mint:g_rose,g_light,smoothstep(w*.6,w*.1,d)),on); a=max(a,on); a=max(a,.4*smoothstep(w*2.4,w,d)*step(z,len)); } if(a<.45) c=mix(g_teal,g_plum,z); a*=1.-smoothstep(.35,1.,k-.25*z);`, {}, 5, .32);
  const fly = shards(group, 14, .16, .6, (i, rnd) => ({ at: [(rnd() - .5) * 2, .6, L * (.55 + .4 * rnd())], v: [(rnd() - .5) * 6, 2 + 3 * rnd(), 3 + 4 * rnd()] }));
  return (k, t) => { set(m, k, t); fly(t - .05); };
}

function vesperBars({ group, s }) {
  const L = s.length, W = s.half, H = s.height, hit = s.hit, D = s.duration, parts = [];
  // the floor of the lane: arrows that run to both open ends
  const lane = glassPlane(W * 2, L + 3.4, `float z=abs(p.y), out=z-abs(p.x)*.75; float row=fract((out-t*2.6)/1.25), ar=smoothstep(.10,.16,row)*smoothstep(.46,.40,row)*step(abs(p.x),1.15)*smoothstep(.5,1.3,z)*smoothstep(${(L / 2 + 1.6).toFixed(2)},${(L / 2).toFixed(2)},z); c=mix(g_gleam,g_light,.35); a=ar*(.62+.3*k)*smoothstep(0.,.10,k)*(1.-smoothstep(${(hit - .04).toFixed(3)},${(hit + .03).toFixed(3)},k));`, {}, { flat: true, order: 5 }); lane.position.y = .18; group.add(lane);
  for (const side of [-1, 1]) {
    // a leaf that stands along the lane. up = how far it has grown out of the floor
    const m = glassPlane(L, H, `float up=smoothstep(0.,.22,k); vec2 q=vec2(p.x,p.y+(1.-up)*${H.toFixed(2)}); vec4 d=door(q,${(L / 2).toFixed(2)},${H.toFixed(2)},t); float hitk=${hit.toFixed(3)}, hot=smoothstep(hitk-.10,hitk,k)*(1.-smoothstep(hitk,hitk+.16,k)); c=d.rgb*(1.05+.5*hot)+g_light*hot*.35; c+=g_light*.55*smoothstep(.35,0.,p.y)*(1.-smoothstep(hitk,1.,k)); float gone=smoothstep(hitk+.06,1.,k); a=d.a*smoothstep(gone-.03,gone+.08,vn(q*2.1)+.03);`, {}, { order: 6 });
    m.rotation.y = Math.PI / 2; group.add(m); parts.push([m, side]);
    // its light on the floor, on the side it will come from
    const glow = glassPlane(1.7, L, `float x=(p.x*(${side}.)+.85)/1.7; c=mix(g_mint,g_light,x*x); a=.62*x*x*smoothstep(${(L / 2).toFixed(2)},${(L / 2 - .6).toFixed(2)},abs(p.y))*smoothstep(0.,.15,k)*(1.-smoothstep(${(hit + .02).toFixed(3)},${(hit + .2).toFixed(3)},k));`, {}, { flat: true, order: 5 }); glow.position.y = .16; group.add(glow); parts.push([glow, side, true]);
  }
  const fly = shards(group, 46, .26, Math.max(.3, D * (1 - hit) * 1.1), (i, rnd) => { const z = (rnd() - .5) * L, a = i % 2 ? 1 : -1; return { at: [0, .4 + rnd() * H * .8, z], v: [a * (1 + 4 * rnd()), 1 + 5 * rnd(), (rnd() - .5) * 5] }; });
  return (k, t) => {
    // they draw back a hand's breadth, then slam
    const u = k / hit, wind = .55 * smooth(.45, .86, u), go = u < .86 ? 0 : Math.min(1, (u - .86) / .14) ** 2.4, x = (W + wind) * (1 - go) + .10 * go, jolt = k > hit ? .10 * Math.exp(-(k - hit) * 40) * Math.sin((k - hit) * 260) : 0;
    for (const [m, side, floor] of parts) { set(m, k, t); m.position.x = side * (floor ? Math.max(.1, x - .85) : x + jolt); } set(lane, k, t); fly((k - hit) * D);
  };
}

function vesperLatch({ group, s }) {
  const H = s.height, m = glassPlane(H * 1.5, H * 1.35, `vec2 q=(p-vec2(0.,${(H * .52).toFixed(2)}))/${(H * .52).toFixed(2)}; float grow=.35+.75*(1.-pow(1.-k,3.)), d=keyhole(q/grow)*grow; float core=smoothstep(.04,-.05,d), rimm=smoothstep(.20,.0,abs(d)); c=mix(mix(g_mint,g_light,.5),g_light*1.05,core); a=(core*.9+rimm*.5+.35*smoothstep(.55,.0,d))*(1.-smoothstep(.25,1.,k));`, {}, { order: 7 }); group.add(m); m.position.z = 1.3;
  const ring = flat(group, s.radius, `float r=length(p)/${s.radius.toFixed(2)}, e=1.-pow(1.-k,2.2), d=abs(r-e*.96), w=.05*(1.-k)+.008; float notch=step(.35,fract(atan(p.x,p.y)*3.8197)); c=mix(g_mint,g_light,smoothstep(w,.0,d)); a=smoothstep(w,w*.4,d)*(.55+.45*notch)*(1.-k*k);`, {}, 4, .2);
  const fly = shards(group, 26, .22, s.duration, (i, rnd) => { const a = (rnd() - .5) * 2.2; return { at: [(rnd() - .5) * 2, 1 + rnd() * 2.6, 1.2], v: [Math.sin(a) * 9 * rnd(), 1 + 4 * rnd(), Math.cos(a) * (5 + 8 * rnd())] }; });
  return (k, t) => { set(m, k, t); set(ring, k, t); fly(t); };
}

function vesperShards({ group, s }) {
  const fly = shards(group, s.count, s.size, s.duration, (i, rnd) => { const a = rnd() * 6.283, v = s.spread * (.4 + .8 * rnd()); return { at: [Math.sin(a) * s.radius * .3, s.height * rnd(), Math.cos(a) * s.radius * .3], v: [Math.sin(a) * v, s.lift * (.5 + rnd()), Math.cos(a) * v] }; });
  return (k, t) => fly(t);
}
export const vesperFx = { vesperKey, vesperSweep, vesperStab, vesperBars, vesperLatch, vesperShards };
