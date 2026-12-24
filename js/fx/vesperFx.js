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
  const m = flat(group, R, `float r=length(p)/${R.toFixed(2)}, g=atan(p.x,p.y)-(mid0); g=atan(sin(g),cos(g)); float run=1.-pow(1.-clamp(k*2.3,0.,1.),2.), front=half0-run*(half0*2.), behind=(g-front)/(half0*2.); if(behind<0.||abs(g)>half0||r>1.||r<.10) discard;
    float tail=exp(-behind*mix(2.6,.6,k)); a=0.; float grain=vn(vec2(g*11.,r*26.));
    // three talons, thick at the front and drawn out thin behind, each a blade of dark glass with a bright cutting edge
    for(int i=0;i<3;i++){ float f=float(i), at=.46+f*.225+.09*behind*(f-1.), w=(.075+.012*f)*pow(clamp(1.-behind*1.12,0.,1.),1.1)*smoothstep(0.,.10,behind)+.002, d=(r-at)/w; float on=smoothstep(1.,.86,abs(d)); vec3 q=mix(f==1.?g_rose:g_mint*.8,g_plum*.7,smoothstep(.35,-.7,d)); q=mix(q,g_light,smoothstep(.55,.95,d)); q*=.7+.6*grain; c=mix(c,q,on); a=max(a,on*.97); }
    vec3 wash=mix(g_plum,g_teal,grain); float wa=(.50+.25*grain)*smoothstep(.10,.35,r)*smoothstep(1.,.93,r); wash*=.6; c=mix(wash,c,step(.5,a)); a=max(a,wa*.9); c=mix(c,g_light,smoothstep(.035,.0,behind)*.9); a*=tail*(1.-smoothstep(.5,1.,k));`, { mid0: { value: A }, half0: { value: H } }, 5, .30);
  const fly = shards(group, 40, .34, s.duration * .95, (i, rnd) => { const a = A + H - H * 2 * rnd(), r = R * (.35 + .6 * rnd()); return { at: [Math.sin(a) * r, .5, Math.cos(a) * r], v: [-Math.cos(a) * (4 + 5 * rnd()), 2 + 4 * rnd(), Math.sin(a) * (4 + 5 * rnd())] }; });
  return (k, t) => { set(m, k, t); fly(t - .04); };
}

// three slashes, one brush stroke each: curved, thick in the middle, torn at the edges, with stained glass showing in the cut
function vesperStab({ group, s }) {
  const L = s.radius, m = flat(group, L, `float run=1.-pow(1.-clamp(k*4.2,0.,1.),2.), z=p.y/${L.toFixed(2)}; a=0.; if(z<.02) discard; float gone=smoothstep(.45,1.,k);
    for(int i=0;i<3;i++){ float f=float(i)-1., b=.06+.07*abs(f), e=1.04-.11*abs(f), u=(z-b)/(e-b); if(u<0.||u>1.||z>run*1.05) continue;
      float cx=f*(.55+.85*z)+1.25*u*u-.80*u-.10, w=1.05*pow(u,.75)*pow(1.-u,1.15)+.02, tear=(vn(vec2(z*15.,f*7.+3.))-.5)*.20+(vn(vec2(z*46.,f*3.))-.5)*.10, x=p.x-cx, d=abs(x+tear*.5)-w-tear*w;
      // the scar around it: turned earth and a soft dark edge
      float scar=smoothstep(.20,.0,d)*(.55+.35*vn(p*9.)); if(scar>a){ a=scar*(1.-.6*gone); c=mix(g_ink,g_plum*.6,vn(p*5.)); }
      float on=smoothstep(.02,-.02,d); vec2 cell=pieces(vec2(x*2.0+f*3.+p.y*.5,p.y*.95)); vec3 q=mix(g_rose,g_plum*1.5,step(.55,cell.x)); q=mix(q,g_mint*.9,step(.86,cell.x)); q*=.55+.75*vn(p*6.+cell.x*9.)+.35*smoothstep(0.,.25,cell.y); q=mix(q,g_ink,smoothstep(.055,.025,cell.y));
      q=mix(q,g_light*.95,smoothstep(.075,.015,abs(d+.035))*smoothstep(-.02,.10,-x)*.9); q=mix(q,g_ink,smoothstep(.10,.03,abs(d+.02))*smoothstep(-.02,.10,x)*.8); q=mix(q,g_light,(1.-smoothstep(0.,.22,abs(z-run)))*(1.-gone)*.8);
      c=mix(c,q,on); a=max(a,on*(.97)); }
    // bristles: thin scratches beside the strokes
    float br=smoothstep(.80,.92,vn(vec2(p.x*13.-p.y*.8,p.y*.7+4.)))*smoothstep(1.35+.7*z,.3,abs(p.x))*smoothstep(.12,.3,z)*smoothstep(1.,.75,z)*step(z,run); if(a<.3){ c=mix(c,g_mint,br); a=max(a,br*.55); }
    a*=1.-smoothstep(.0,1.,gone+gone*(vn(p*7.)-.5));`, {}, 5, .2);
  const fly = shards(group, 22, .28, .7, (i, rnd) => ({ at: [(rnd() - .5) * 2, .6, L * (.35 + .55 * rnd())], v: [(rnd() - .5) * 7, 2 + 3 * rnd(), 2 + 4 * rnd()] }));
  return (k, t) => { set(m, k, t); fly(t - .05); };
}

// a leaf cut into pieces that can fly: every piece keeps its bit of the picture. mid = the middle of the piece, rnd = its own dice
function cutLeaf(w, h, nx, ny) {
  let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pt = [], pos = [], mid = [], rnd = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) pt.push([(i / nx - .5) * w + (i && i < nx ? (R() - .5) * w / nx * .75 : 0), j / ny * h + (j && j < ny ? (R() - .5) * h / ny * .75 : 0)]);
  const tri = (a, b, c) => { const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3], r = [R(), R(), R()]; for (const v of [a, b, c]) { pos.push(v[0], v[1], 0); mid.push(m[0], m[1], 0); rnd.push(...r); } };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = pt[j * (nx + 1) + i], b = pt[j * (nx + 1) + i + 1], c = pt[(j + 1) * (nx + 1) + i], d = pt[(j + 1) * (nx + 1) + i + 1]; if (R() < .5) { tri(a, b, d); tri(a, d, c); } else { tri(a, b, c); tri(b, d, c); } }
  const g = new T.BufferGeometry(); for (const [n, l] of [['position', pos], ['mid', mid], ['rnd', rnd]]) g.setAttribute(n, new T.Float32BufferAttribute(l, 3)); return g;
}

function vesperBars({ group, s }) {
  const FOOT = 1.75, L = s.length, W = s.half, H = s.height, hit = s.hit, D = s.duration, parts = [];
  // the floor of the lane: arrows that run to both open ends
  const lane = glassPlane(W * 2, L + 3.4, `float z=abs(p.y), far=z-abs(p.x)*.75; float row=fract((far-t*2.6)/1.25), ar=smoothstep(.10,.16,row)*smoothstep(.46,.40,row)*step(abs(p.x),1.15)*smoothstep(.5,1.3,z)*smoothstep(${(L / 2 + 1.6).toFixed(2)},${(L / 2).toFixed(2)},z); c=mix(g_gleam,g_light,.35); a=ar*(.62+.3*k)*smoothstep(0.,.10,k)*(1.-smoothstep(${(hit - .04).toFixed(3)},${(hit + .03).toFixed(3)},k));`, {}, { flat: true, order: 5 }); lane.position.y = .18; group.add(lane);
  for (const side of [-1, 1]) {
    // a leaf that stands along the lane. up = how far it has grown out of the floor
    const lean = new T.Group(), m = glassPlane(L, H, `float up=smoothstep(0.,.18,k); vec2 q=vec2(p.x,p.y+(1.-up)*${H.toFixed(2)}); vec4 d=door(q,${(L / 2).toFixed(2)},${H.toFixed(2)},t); float hitk=${hit.toFixed(3)}, hot=smoothstep(hitk-.10,hitk,k)*(1.-smoothstep(hitk,hitk+.16,k)); c=d.rgb*(1.+.35*hot)+g_light*hot*.16; c+=g_light*.4*smoothstep(.3,0.,p.y)*(1.-smoothstep(hitk,1.,k)); a=d.a*(1.-smoothstep(.80,1.,k));`, { secs: { value: D } }, { order: 6, see: .93, shape: cutLeaf(L, H, 9, 4), move: `
      { float s0=max(0.,(k-${hit.toFixed(3)})*secs-.07-.05*rnd.y); if(s0>0.){ vec3 vel=vec3((rnd.x-.5)*3.2+mid.x*.35,1.2+3.4*rnd.y,${side.toFixed(1)}*(2.4+4.6*rnd.z)); float land=(vel.y+sqrt(vel.y*vel.y+26.*max(.05,mid.y)))/13., u=min(s0,land), an=(3.+7.*rnd.x)*u; vec3 ax=normalize(rnd-.5+vec3(.01)), o=v-mid; o=o*cos(an)+cross(ax,o)*sin(an)+ax*dot(ax,o)*(1.-cos(an)); if(s0>=land)o.y*=.15; v=mid+o*.96+vel*u-vec3(0.,6.5*u*u,0.); v.y=max(v.y,.05); } }` });
    m.rotation.y = Math.PI / 2; lean.add(m); group.add(lean); parts.push([m, side, false, lean]);
    // its light on the floor, on the side it will come from
    const glow = glassPlane(1.7, L, `float x=(p.x*(${side}.)+.85)/1.7; c=mix(g_mint,g_light,x*x); a=.62*x*x*smoothstep(${(L / 2).toFixed(2)},${(L / 2 - .6).toFixed(2)},abs(p.y))*smoothstep(0.,.15,k)*(1.-smoothstep(${(hit + .02).toFixed(3)},${(hit + .2).toFixed(3)},k));`, {}, { flat: true, order: 5 }); glow.position.y = .16; group.add(glow); parts.push([glow, side, true]);
  }
  // the blow: the whole lane flares once
  const flare = glassPlane(W * 2, L, `float u=(k-${hit.toFixed(3)})/${(1 - hit).toFixed(3)}; if(u<0.) discard; float x=abs(p.x)/${W.toFixed(2)}, cells=pieces(p*.55).y; c=mix(g_mint,g_rose,x); c=mix(c,g_light,smoothstep(.10,.03,cells)); a=(1.-smoothstep(0.,.75,u))*(.30+.55*smoothstep(.10,.03,cells))*smoothstep(1.,.82,x)*smoothstep(${(L / 2).toFixed(2)},${(L / 2 - .7).toFixed(2)},abs(p.y))*step(x,.25+u*7.);`, {}, { flat: true, order: 4 }); flare.position.y = .17; group.add(flare);
  const fly = shards(group, 26, .34, Math.max(.3, D * (1 - hit) * 1.1), (i, rnd) => { const z = (rnd() - .5) * L, a = i % 2 ? 1 : -1; return { at: [0, .4 + rnd() * H * .8, z], v: [a * (1 + 4 * rnd()), 1 + 5 * rnd(), (rnd() - .5) * 5] }; });
  return (k, t) => {
    // they draw back a hand's breadth, then slam
    const u = k / hit, wind = .55 * smooth(.45, .86, u), go = u < .86 ? 0 : Math.min(1, (u - .86) / .14) ** 2.4, x = (W + wind) * (1 - go) + FOOT * go, tilt = -.30 * (1 - go) * ease(sat(u * 3)) + go * Math.asin(FOOT / H * .96), jolt = k > hit ? .10 * Math.exp(-(k - hit) * 40) * Math.sin((k - hit) * 260) : 0;
    for (const [m, side, floor, lean] of parts) { set(m, k, t); if (floor) m.position.x = side * Math.max(.1, x - .85); else { lean.position.x = side * (x + jolt); lean.rotation.z = side * tilt; } } set(lane, k, t); set(flare, k, t); fly((k - hit) * D);
  };
}

// a ring of light that runs out: a band of glass pieces with a bright front, painted, not ruled
const ringOf = (group, r) => flat(group, r, `float r=length(p)/size, g=atan(p.x,p.y), e=1.-pow(1.-k,2.2), wob=.025*(vn(vec2(g*4.+9.,2.))-.5)+.02*(vn(vec2(g*15.+40.,5.))-.5), d=r-e*.93+wob, w=.17*(1.-k)+.01; vec2 cell=pieces(vec2(g*2.6+20.,(r-e*.93)*9.)); float band=smoothstep(-w,-w*.55,d)*smoothstep(.012,-.004,d); c=mix(g_mint,g_teal*1.5,step(.5,cell.x)); c=mix(c,g_amber,step(.86,cell.x)); c*=.6+.7*vn(p*4.); c=mix(c,g_ink,smoothstep(.06,.02,cell.y)*.75); float lip=smoothstep(.030*(1.-k)+.006,.0,abs(d)); c=mix(c,g_light,lip); float veil=smoothstep(-.5,0.,d)*step(d,0.)*.30*vn(p*2.6); a=max(max(band*.9,lip),veil)*(1.-k*k); if(band<.02&&lip<.02)c=g_mint;`, { size: { value: r } }, 4, .2);
function vesperRing({ group, s }) { const m = ringOf(group, s.radius); return (k, t) => set(m, k, t); }
// the way of the wall: a church window laid on the ground, red and plum, that fills with light from his lock. Painted edges, no ruler
function vesperRoad({ group, s }) {
  const L = s.length, W = s.width, m = glassPlane(W + 1.6, L, `float z=(p.y+${(L / 2).toFixed(1)}), wob=.34*(vn(vec2(z*.55,p.x>0.?3.:11.))-.5)+.20*(vn(vec2(z*2.3,p.x>0.?7.:19.))-.5), e=${(W / 2).toFixed(2)}-abs(p.x)+wob; if(e<-.75) discard;
    vec3 red=vec3(.62,.012,.075); float grain=vn(vec2(p.x*3.4,z*.42))*.6+vn(vec2(p.x*9.,z*1.3))*.4, front=k*1.08*${L.toFixed(1)}+1.6*(vn(vec2(p.x*.9,k*3.))-.5), fill=smoothstep(front,front-1.8,z);
    vec2 cell=pieces(vec2(p.x*.36,z*.30)+vec2(5.,2.)); float lead=smoothstep(.050,.022,cell.y);
    // each piece its own red or plum; a slow light walks behind the window toward you
    vec3 q=mix(red*.62,g_plum*1.25,smoothstep(.45,.62,cell.x)); q=mix(q,red*1.15,step(.84,cell.x)); q*=.62+.62*grain+.30*smoothstep(0.,.3,cell.y); float walk=smoothstep(.55,1.,vn(vec2(p.x*.30,z*.34-t*2.4))); q+=red*walk*.75*fill; q=mix(g_ink*1.6+q*.35,q,.35+.65*fill); q=mix(q,g_ink,lead*.85); c=q; a=(.40+.36*fill)*(.86+.2*grain); a=max(a,lead*.66);
    // the edge: one long brush stroke, dark underneath, hot on top, dry in places
    float dry=smoothstep(.22,.42,vn(vec2(z*1.1,p.x>0.?2.:5.))+.35*grain), ink=smoothstep(.95,.35,e)*smoothstep(-.55,-.05,e); c=mix(c,g_ink,ink*.72); a=max(a,ink*.62); float w=.15+.09*vn(vec2(z*1.7,3.)), rail=smoothstep(w,w*.55,abs(e-.22+.05*sin(z*3.1)))*dry; c=mix(c,mix(red*1.5,g_gleam,.22+.40*grain+.15*sin(t*7.-z*.5)),rail); a=max(a,rail*.96);
    a*=smoothstep(-.6,.05,e)*smoothstep(0.,.08,k)*smoothstep(${L.toFixed(1)},${(L - 6).toFixed(1)},z+2.*grain)*smoothstep(.2,2.2,z+.8*grain);`, {}, { flat: true, order: 3 }); m.position.set(0, .12, L / 2); group.add(m);
  return (k, t) => set(m, k, t);
}

// where he stamps down: the ground splits. Painted cracks: thick at the plate, torn, forked, thin at the ends, with light deep in them for a moment
const KINK = `float kn(float x,float s){float i=floor(x);return mix(vh(vec2(i,s)),vh(vec2(i+1.,s)),fract(x));}`;
function vesperCracks({ group, s }) {
  const R = s.radius * 1.55, N = s.count, m = flat(group, R, `float r=length(p), g=atan(p.x,p.y)+3.14159, open=1.-pow(1.-clamp(k*9.,0.,1.),3.); a=0.; float n=forks, best=9., lip=9., deep=0.;
    for(int j=-1;j<=1;j++){ float i=mod(floor(g/6.28318*n)+float(j)+n,n), h1=vh(vec2(i,3.)), h2=vh(vec2(i,8.)), h3=vh(vec2(i,15.)), at=(i+.5+.55*(h1-.5))/n*6.28318, reach=long0*(.52+.48*h2)*open;
      for(int b=0;b<2;b++){ float fork=float(b), r0=1.15+1.1*h3, turn=fork*(h1>.5?1.:-1.)*.34*max(0.,r-r0), jag=(kn(r*1.7+i*7.,i+fork*5.)-.5)*.72+(kn(r*5.3+i*3.,i*2.+fork)-.5)*.22; if(b==1&&r<r0) continue;
        float da=g-at-turn-jag/max(r,.8); da=atan(sin(da),cos(da)); float far=reach*(b==1?.80:1.), taper=clamp(1.-r/max(far,.01),0.,1.); if(taper<=0.) continue; float w=(b==1?.075:.155)*pow(taper,.85)*(.45+1.1*kn(r*4.+i,i*4.+fork)), x=da*r, d=abs(x)-w; if(d<best){best=d; lip=x+w; deep=taper;} } }
    float ink=smoothstep(.035,-.02,best), edge=smoothstep(.17,.02,best)*(1.-ink); vec3 lit=mix(g_brass*.9,g_gleam,.35+.4*vn(p*5.)); c=mix(g_ink*1.3,g_plum*.35,smoothstep(0.,-.12,best)*.6);
    float glow=exp(-k*13.)*smoothstep(-.02,-.10,best)*(.5+.5*deep); c=mix(c,g_light,glow); a=ink*.96;
    float up=step(lip,0.); vec3 rimC=mix(g_ink,lit*.8,up); if(edge*.8>a){ c=rimC; a=edge*(up>.5?.75:.5); }
    // broken earth close to the plate
    float dirt=smoothstep(2.6,1.4,r)*smoothstep(.45,.75,vn(p*3.1+7.))*.55; if(dirt>a){ c=mix(g_ink,g_brass*.35,vn(p*8.)); a=dirt; }
    a*=1.-smoothstep(.62,1.,k+.12*(vn(p*3.)-.5));`, { forks: { value: N }, long0: { value: R * .98 } }, 2, .10); m.material.fragmentShader = m.material.fragmentShader.replace('void main(){', KINK + '\nvoid main(){');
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
export const vesperFx = { vesperKey, vesperSweep, vesperStab, vesperRing, vesperRoad, vesperCracks, vesperBars, vesperLatch, vesperShards };
