// THE SOUL FIGHT, Nell's wave: the flood that drowned her, worn as a cape. It hangs from both shoulders and breaks at the hem. One sheet of water with a thick rim of foam, made once behind the loading screen.
//   const w = createNellWave(scene, { low })      w.step(dt, { at, yaw, vx, vz, eye, a, time })   w.away(dir) thrown at the enemies   w.rise(seconds) stands up huge   w.kick(k)   w.calm(down)
// How it moves: the shader does the water (a swell that climbs up through it, foam that runs along the edge, the lip that rolls), four slow springs here do the weight.
// It never covers a warning: it writes no depth, and warnings are drawn after it (ORDER). So that it still doesn't look through itself, its triangles lie sorted from far to near,
// once for each of `turns` directions one can look from; a turn of the camera only picks another part of the list, nothing is sorted or sent while playing.
import * as THREE from 'three';
import { WAVE as K } from '../data/soulBodies.js';
import { ORDER } from '../data/soulDemo.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), soft = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a)), V = (x, y, z) => new THREE.Vector3(x, y, z);
const cat = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function line(L, x, get) { const n = L.length - 1, i = Math.min(n - 1, Math.floor(x)), t = x - i, p = k => get(L[clamp(k, 0, n)]), a = p(i), d = p(i + 2), b = p(i), c = p(i + 1), z = i > 0 ? p(i - 1) : [2 * b[0] - c[0], 2 * b[1] - c[1], 2 * b[2] - c[2]], e = i + 2 <= n ? d : [2 * c[0] - b[0], 2 * c[1] - b[1], 2 * c[2] - b[2]]; return [0, 1, 2].map(k => cat(z[k], b[k], c[k], e[k], t)); }
const spot = (net, u, v) => { const R = net.length - 1, C = net[0].length - 1; return line(net.map(r => line(r, u * C, q => q)), v * R, q => q); };

function shape(D) {
  const P = [], N = [], S = [], F = [], B = [], I = [], anchor = V(...K.anchor), rows = K.net.length - 1, vc = K.crestTo / rows, far = 1.55;
  const at = (net, u, v) => V(...spot(net, clamp(u), clamp(v))), normal = (net, u, v) => { const e = .012, a = at(net, u + e, v).sub(at(net, u - e, v)), b = at(net, u, v + e).sub(at(net, u, v - e)); return a.cross(b).normalize(); };
  // hang = how freely it swings (0 at the shoulders), crest = how much it belongs to the hem that breaks
  const say = (p, n, b, u, v, foam, s, r) => { const crest = soft(vc, vc * .35, v), hang = soft(.97, vc, v); P.push(p.x, p.y, p.z); N.push(n.x, n.y, n.z); B.push(b.x, b.y, b.z); S.push(u, v, hang, crest); F.push(foam, s, clamp(p.distanceTo(anchor) / far), r); return P.length / 3 - 1; };
  function sheet(net, U, W) { const id = []; for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) { const u = i / U, v = j / W, n = normal(net, u, v); id.push(say(at(net, u, v), n, n, u, v, 0, 0, 0)); } for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { const a = id[j * (U + 1) + i], b = id[j * (U + 1) + i + 1], c = id[(j + 1) * (U + 1) + i + 1], d = id[(j + 1) * (U + 1) + i]; I.push([a, b, c], [a, c, d]); } }
  // the rim: a thick, lumpy roll of foam that follows the edge all the way around
  function rim(path, thick, offset = 0) {
    const pts = [], fine = 240; let L = 0; const raw = []; for (let i = 0; i <= fine; i++) { const [net, u, v] = path(i / fine), p = at(net, u, v); if (i) L += p.distanceTo(raw[i - 1].p); raw.push({ p, u, v, l: L, k: i / fine, net }); }
    const n = Math.max(6, Math.round(L / D.step)); let j = 0; for (let i = 0; i <= n; i++) { const l = L * i / n; while (j < fine - 1 && raw[j + 1].l < l) j++; const a = raw[j], b = raw[j + 1], t = clamp((l - a.l) / (b.l - a.l || 1)); const k = a.k + (b.k - a.k) * t, [net, u, v] = path(k); pts.push({ net, p: at(net, u, v), u, v, k, l, b: normal(net, u, v) }); }
    let last = null; pts.forEach((q, i) => { const d = (pts[i + 1] || q).p.clone().sub((pts[i - 1] || q).p).normalize(), out = V().crossVectors(d, q.b).normalize(), mid = at(q.net, q.u + (.5 - q.u) * .1, q.v + (.5 - q.v) * .1); if (out.dot(mid.sub(q.p)) > 0) out.negate(); const end = Math.min(1, Math.min(i, n - i) / 2.5), r = thick(q.k) * (.12 + .88 * Math.sqrt(end)), ring = []; for (let a = 0; a <= D.ring; a++) { const w = (a / D.ring * 2 + 1) * Math.PI, m = out.clone().multiplyScalar(Math.cos(w)).addScaledVector(q.b, Math.sin(w) * .86).normalize(); ring.push(say(q.p.clone().addScaledVector(m, r), m, q.b, q.u, q.v, 1 + a / D.ring * .9999, q.l + offset, r)); } if (last) for (let a = 0; a < D.ring; a++) { const b = a + 1; I.push([last[a], ring[a], ring[b]], [last[a], ring[b], last[b]]); } last = ring; });
  }
  const T = K.foam, mixr = (a, b, k) => a + (b - a) * k, side = k => mixr(T.crest, T.side, soft(.12, vc * 1.25, k)) * (1 - .35 * soft(.10, 0, k)); sheet(K.net, D.u, D.v);
  rim(k => [K.net, k, 0], k => T.lip * (.62 + .5 * Math.sin(k * Math.PI)), 13); rim(k => [K.net, 0, k], side, 3); rim(k => [K.net, 1, k], side, 7); rim(k => [K.net, k, 1], k => T.collar * (.75 + .35 * Math.sin(k * Math.PI)), 23);
  // the claws: they go on where the water was going, bend down and thin out
  K.claws.forEach(([u, long, thick, hook], c) => { const e = .02, p0 = at(K.net, u, 0), d = p0.clone().sub(at(K.net, u, e * 2)).normalize(), b = normal(K.net, u, .01), side = V().crossVectors(d, b), n = Math.max(5, Math.round(long / D.step)); let last = null, q = p0.clone().addScaledVector(d, -.03); const g = d.clone();
    for (let i = 0; i <= n; i++) { const k = i / n, r = thick * (.55 + .75 * k) * Math.sqrt(1 - k * k * .97), ring = [], a1 = V().crossVectors(g, b).normalize(), a2 = V().crossVectors(g, a1).normalize(); for (let a = 0; a <= D.ring; a++) { const w = a / D.ring * Math.PI * 2, m = a1.clone().multiplyScalar(Math.cos(w)).addScaledVector(a2, Math.sin(w)); ring.push(say(q.clone().addScaledVector(m, r), m, b, clamp(u), 0, 1 + a / D.ring * .9999, c * 1.7 + 30 + k * long, r)); } if (last) for (let a = 0; a < D.ring; a++) I.push([last[a], ring[a], ring[a + 1]], [last[a], ring[a + 1], last[a + 1]]); last = ring; g.addScaledVector(V(0, -1, 0), hook * 1.9 / n).normalize(); q = q.clone().addScaledVector(g, long / n); } });
  // sorted from far to near, once for each direction
  const mid = I.map(t => { const m = [0, 0, 0]; for (const i of t) for (let k = 0; k < 3; k++) m[k] += P[i * 3 + k] / 3; return m; }), G = [], tilt = .22, idx = new Uint16Array(I.length * 3 * D.turns); let o = 0;
  for (let d = 0; d < D.turns; d++) { const a = d / D.turns * Math.PI * 2, x = Math.sin(a) * Math.cos(tilt), y = Math.sin(tilt), z = Math.cos(a) * Math.cos(tilt), dep = mid.map(m => m[0] * x + m[1] * y + m[2] * z), order = I.map((_, i) => i).sort((p, q) => dep[p] - dep[q]); G.push(o); for (const i of order) { idx.set(I[i], o); o += 3; } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('sheet', new THREE.Float32BufferAttribute(B, 3)); g.setAttribute('where', new THREE.Float32BufferAttribute(S, 4)); g.setAttribute('foam', new THREE.Float32BufferAttribute(F, 4)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return { g, starts: G, count: I.length * 3 };
}

const NOISE = `float h1(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float ns(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}`;
const VERT = `attribute vec3 sheet;attribute vec4 where,foam;uniform float time,grow,huge,tall,fly,curl,floorY,drop,kick;uniform vec2 twist;uniform vec3 anchor,axis,lag1,lag2,push,offL,offR,hips;varying vec4 q,f;varying vec3 nn,vv;varying float hy,front,lump;${NOISE}
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,c*p.y-s*p.x);}
void main(){q=where;f=foam;float u=where.x,v=where.y,hang=where.z,crest=where.w;vec3 p=position,n=normal;
  // the rim swells and sinks: thick rolls of foam run along it. The small round puffs are painted (fragment shader)
  lump=0.;if(foam.x>.5){float an=(foam.x-1.)*6.28318,s=foam.y;vec2 ca=vec2(cos(an),sin(an))*.8;float big=ns(vec2(s*4.2-time*1.05,2.)),l=ns(vec2(s*11.-time*1.7,ca.x+4.)+ca.y*1.3),l2=ns(vec2(s*11.+.6-time*1.7,ca.x+4.)+ca.y*1.3);lump=l;p+=n*foam.w*(big*1.5-.70+(l-.5)*.95);n=normalize(n+normalize(cross(n,sheet)+1e-4)*(l2-l)*.8);}
  p+=sheet*sin(u*13.+v*2.-time*.5)*.036*hang*hang;
  // a heavy swell climbs up through the sheet
  float free=.25+.75*max(hang,crest),ph=v*8.5-time*2.1+u*1.7;p+=sheet*(sin(ph)*.040+sin(ph*1.7+u*4.+1.3)*.017)*free*(foam.z*.8+.25);p.x+=sin(v*5.-time*1.3)*.022*hang;
  // the hem rolls over and back, like a small wave on a beach
  float c=crest*crest,ro=c*(curl+.13*sin(time*1.05+u*2.4)+.06*sin(time*2.3+u*5.));vec3 d=p-axis;d.yz=vec2(cos(ro)*d.y+sin(ro)*d.z,cos(ro)*d.z-sin(ro)*d.y);p=vec3(p.x,axis.yz+d.yz);n.yz=vec2(cos(ro)*n.y+sin(ro)*n.z,cos(ro)*n.z-sin(ro)*n.y);
  // its upper edge lies on her two shoulders, wherever they are, and it falls over her hips when she crouches
  float top=1.-smoothstep(0.,.75,hang);p+=mix(offR,offL,smoothstep(0.,1.,u))*top;p+=hips*smoothstep(1.30,.86,position.y)*(1.-top);
  vec3 r=p-anchor;
  // it stands up huge: the whole sheet swings up behind her, grows, and its hem becomes the crest that leans over her
  if(huge>0.){float far=smoothstep(.02,.9,foam.z),b=huge*(2.75*smoothstep(0.,.30,foam.z)+.75*far*far),cb=cos(b),sb=sin(b);r.yz=vec2(cb*r.y-sb*r.z,sb*r.y+cb*r.z);n.yz=vec2(cb*n.y-sb*n.z,sb*n.y+cb*n.z);r*=1.+huge*tall*vec3(1.05,1.,.8)*far;}
  // weight: the sheet follows her turn late, and trails behind when she runs
  float w1=smoothstep(0.,.55,hang),w2=smoothstep(.25,1.,hang),a=mix(0.,twist.x,w1)+(twist.y-twist.x)*w2;r.xz=rot(r.xz,a);n.xz=rot(n.xz,a);
  r+=lag1*w1+lag2*w2;r.y+=(length(lag1.xz)*.30*w1+length(lag2.xz)*.34*w2);
  // when she kneels the sheet folds up instead of going into the ground
  r.y=r.y<0.?r.y*drop:r.y;
  // thrown: it whips up over her shoulders and away
  if(fly>0.){float k=fly*(.35+.65*foam.z),b=k*2.3;r.yz=vec2(cos(b)*r.y+sin(b)*r.z*-1.,sin(b)*r.y+cos(b)*r.z*1.)*vec2(1.,1.);r=mix(r,r*.8+push*(.5+foam.z),fly*fly);}
  // it grows back out of her shoulders, down to the hem
  front=0.;if(grow<1.){float g=grow*1.45,k=smoothstep(0.,1.,(g-foam.z)/.45);front=smoothstep(0.,.25,k)*(1.-smoothstep(.55,1.,k));r*=mix(.02,1.,k)*(1.+.12*front);}
  p=anchor+r;float over=p.y-floorY;p.y=over>1.?p.y:floorY+log(1.+exp(over*16.))/16.;hy=mix(.55,.30,smoothstep(1.,.55,v))+1.65*smoothstep(.52,.10,v);
  vec4 m=modelViewMatrix*vec4(p,1.);nn=normalMatrix*n;vv=-m.xyz;gl_Position=projectionMatrix*m;}`;
const FRAG = high => `uniform float time,a,huge,grow,hot;uniform vec3 deep,body,bright,light,vein,f0,f1,f2,sunV,upV;varying vec4 q,f;varying vec3 nn,vv;varying float hy,front,lump;${NOISE}
// a field of soft round puffs: (away from the middle of the nearest ones, how high)
vec3 puff(vec2 q){vec2 i=floor(q),f=fract(q);vec3 r=vec3(0.);float all=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),c=i+g,d=f-g-(vec2(h1(c),h1(c+19.7))*.6+.2);float k=exp(-7.5*dot(d,d));r.xy+=d*k;all+=k;}return vec3(r.xy/all,clamp(1.+log(all)/7.5,0.,1.2));}
void main(){vec3 n=normalize(nn),v=normalize(vv);float face=dot(n,v);if(face<0.){n=-n;}face=abs(face);float s=dot(n,sunV)*.5+.5,up=dot(n,upV)*.5+.5,rim=pow(1.-face,2.4);vec3 c;float al;
  if(f.x>.5){ // foam: round puffs of two sizes run along the rim, painted in three tones: white, a pale shadow, a blue one in the gaps
    float w=max(f.w,.018),an=f.x-1.;vec2 k=vec2(f.y,an*6.28318*w);vec3 dp1=-dFdx(vv),dp2=-dFdy(vv),a1=cross(dp2,n),a2=cross(n,dp1);vec2 d1=dFdx(k),d2=dFdy(k);vec3 T=a1*d1.x+a2*d2.x,B=a1*d1.y+a2*d2.y;float im=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-12));T*=im;B*=im;
    vec2 k0=vec2(f.y,(an-.5)*6.28318*w);vec3 A=puff(k0*vec2(9.,11.)-vec2(time*1.4,0.));${high ? 'vec3 A2=puff(k0*vec2(21.,24.)-vec2(time*2.6,3.));' : 'vec3 A2=vec3(0.,0.,.6);'}
    vec3 m=normalize(n*.62+T*(A.x*1.5+A2.x*.6)+B*(A.y*1.5+A2.y*.6));float l=(dot(m,sunV)*.5+.5)*.55+(dot(m,upV)*.5+.5)*.45,gap=smoothstep(.86,.62,A.z*.75+A2.z*.25);l-=gap*.20;
    c=mix(f2,f1,smoothstep(.30,.46,l));c=mix(c,f0,smoothstep(.50,.64,l));c=mix(c,bright,smoothstep(.6,1.,gap)*.30);al=1.;
  }else{
    // u across, v along the water. Long strokes of the brush climb up with it
    float u=q.x,w=q.y,t=time*.16;vec2 g=vec2(u*7.+sin(w*5.+time*.35)*.55,w*4.2-t*3.);float a1=ns(g*vec2(1.7,.9)),a2=ns(g*vec2(4.6,1.5)+7.);
    ${high ? 'float a3=ns(g*vec2(9.5,2.4)-3.);' : 'float a3=.5;'}float k=a1*.55+a2*.30+a3*.15,h=smoothstep(.15,2.35,hy)+(k-.5)*.42+q.w*.10;
    c=mix(deep,body,smoothstep(.12,.48,h));c=mix(c,bright,smoothstep(.50,.80,h));c=mix(c,light,smoothstep(.86,1.25,h)*.62);
    c=mix(c,light,.36*exp(-dot(vec2(u-.52,(w-.30)*2.6),vec2(u-.52,(w-.30)*2.6))*9.)*(.55+.75*k));c*=.74+.42*s+.10*up;                                                                   // shape
    c+=bright*.34*smoothstep(.60,.70,a2)*smoothstep(.35,.6,a1);c*=1.-.24*smoothstep(.42,.30,a2)*(1.-q.w*.5);          // light and dark strokes, with an edge like a brush
    float side=min(u,1.-u),thin=abs(ns(vec2(u*16.+sin(w*9.)*.6,w*9.-t*5.))-.5),lace=smoothstep(.050,.012,thin)*smoothstep(.24,.05,min(side,w*2.2));${high ? 'float thin2=abs(ns(vec2(u*30.,w*17.-t*8.)+4.)-.5);lace=max(lace,smoothstep(.07,.02,thin2)*smoothstep(.12,.03,min(side,w*1.6))*.8);' : ''}
    float ed=min(min(u,1.-u)*1.15,min(w*2.6,(1.-w)*1.5)),reach=mix(.075,.150,q.w),tear=ns(vec2(u*15.,w*24.-t*5.))*.62+ns(vec2(u*37.,w*58.-t*11.))*.38;
    float on=smoothstep(reach,reach*.12,ed),web=smoothstep(.10,.03,abs(ns(vec2(u*21.+w*3.,w*34.-t*8.))-.5)*(.35+ed*7.));float foamy=smoothstep(.56,.64,on*mix(.60,.72,q.w)+tear*.58);c=mix(c,bright,on*.30);float long1=abs(ns(vec2(u*7.+sin(w*7.)*.5,w*3.2-t*3.4)+11.)-.5),long2=.8*smoothstep(.020,.006,long1)*smoothstep(.45,.65,ns(vec2(u*9.,w*11.-t*7.)));
    c=mix(c,vein,clamp(max(max(lace*.85,long2*mix(.35,.85,q.w)),max(foamy,web*on*.9)),0.,1.));
    c+=light*rim*.55+vein*pow(max(0.,dot(reflect(-v,n),sunV)),24.)*.55;al=mix(.93,.985,smoothstep(.2,1.2,hy));c=mix(c,vein,front*.75);
  }
  c=mix(c,vein,hot*.09);al*=a;if(al<.004)discard;gl_FragColor=vec4(c,al);
  #include <colorspace_fragment>
}`;

export function createNellWave(scene, { low = false } = {}) {
  const made = {}, C = Object.fromEntries(Object.entries(K.colors).filter(([k]) => k !== 'foam').map(([k, v]) => [k, { value: new THREE.Color(v) }]));
  const u = { time: { value: 0 }, a: { value: 0 }, grow: { value: 1 }, huge: { value: 0 }, tall: { value: K.huge }, fly: { value: 0 }, curl: { value: 0 }, floorY: { value: K.floor }, drop: { value: 1 }, kick: { value: 0 }, hot: { value: 0 }, twist: { value: new THREE.Vector2() }, anchor: { value: V(...K.anchor) }, axis: { value: V(...K.curl) }, lag1: { value: V() }, lag2: { value: V() }, offL: { value: V() }, offR: { value: V() }, hips: { value: V() }, push: { value: V(0, .1, 1.6) }, ...C, f0: { value: new THREE.Color(K.colors.foam[0]) }, f1: { value: new THREE.Color(K.colors.foam[1]) }, f2: { value: new THREE.Color(K.colors.foam[2]) }, sunV: { value: V() }, upV: { value: V() } };
  const root = new THREE.Group(); root.userData.company = root.userData.keep = true; scene.add(root);
  for (const [k, D] of [['full', K.full], ['low', K.low]]) { const s = shape(D), m = new THREE.Mesh(s.g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG(k === 'full'), transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false })); m.frustumCulled = false; m.renderOrder = ORDER.effect; m.raycast = () => {}; m.userData.painted = m.userData.noOutline = m.userData.ol = m.userData.keep = m.userData.company = true; root.add(m); made[k] = { m, ...s }; }
  // four springs: [angle, speed] for two parts of the sheet, and two places that trail behind her shoulder
  const S = K.swing, t1 = [0, 0], t2 = [0, 0], p1 = V(), v1 = V(), p2 = V(), v2 = V(), D = V(), AT = V(), sun = V(.42, .66, .52).normalize(); let yaw = null, state = null, age = 0, long = 1, bump = 0, sag = 0, clear = 1, then = null, big0 = 0, slow = 1;
  const spring = (p, v, to, [w, z], h) => { v.x += ((to.x - p.x) * w * w - 2 * z * w * v.x) * h; v.z += ((to.z - p.z) * w * w - 2 * z * w * v.z) * h; p.x += v.x * h; p.z += v.z * h; };
  const G = V();
  return {
    root, u, made,
    get state() { return state; },
    away(dir) { state = 'away'; age = 0; big0 = 0; slow = 1; const a = turn(yaw || 0, dir); u.push.value.set(Math.sin(a) * 1.7, .05, Math.cos(a) * 1.7); },
    // into: a direction. Then it doesn't sink back, it throws itself forward with the sea and grows again
    rise(seconds, into = null, slower = 1) { state = 'rise'; age = 0; long = seconds; then = into; slow = slower; },
    clear() { state = null; big0 = bump = sag = 0; yaw = null; clear = 1; },
    kick(k) { bump = Math.max(bump, k); },
    // s: at, left, right = where it hangs now, hips = what it falls over (world), yaw, vx, vz, eye, a, down
    step(dt, s) {
      const h = Math.min(.05, dt), n = Math.max(1, Math.ceil(h / .0125)), e = h / n; if (yaw === null || s.jump) { yaw = s.yaw; t1.fill(0); t2.fill(0); for (const q of [p1, v1, p2, v2]) q.set(0, 0, 0); } const dy = turn(yaw, s.yaw); yaw = s.yaw;
      // she turns, the water stays where it was for a moment
      t1[0] = clamp(t1[0] - dy, -S.most, S.most); t2[0] = clamp(t2[0] - dy, -S.most * 1.35, S.most * 1.35); const c = Math.cos(-dy), q = Math.sin(-dy); for (const p of [p1, v1, p2, v2]) { const x = p.x * c + p.z * q; p.z = p.z * c - p.x * q; p.x = x; }
      const cy = Math.cos(yaw), sy = Math.sin(yaw), lx = s.vx * cy - s.vz * sy, lz = s.vx * sy + s.vz * cy, l = Math.hypot(lx, lz), k = l > .01 ? Math.min(S.out, l * S.per) / l : 0; G.set(-lx * k, 0, Math.min(.05, -lz * k));
      for (let i = 0; i < n; i++) { const [w, z] = S.turn, [w2, z2] = S.tail; t1[1] += (-t1[0] * w * w - 2 * z * w * t1[1]) * e; t1[0] += t1[1] * e; t2[1] += ((t1[0] * 1.15 - t2[0]) * w2 * w2 - 2 * z2 * w2 * t2[1]) * e; t2[0] += t2[1] * e; spring(p1, v1, D.copy(G).multiplyScalar(.62), S.pull, e); spring(p2, v2, D.copy(p1).multiplyScalar(1.2), S.end, e); }
      u.twist.value.set(t1[0], t2[0]); u.lag1.value.set(clamp(p1.x, -.5, .5), 0, Math.min(.06, p1.z)); u.lag2.value.set(clamp(p2.x, -.6, .6), 0, Math.min(.10, p2.z));
      // thrown, standing up, growing back
      age += dt; bump *= Math.exp(-dt * 5); sag += ((s.down ? 1 : 0) - sag) * (1 - Math.exp(-dt * 5)); u.fly.value = 0; let big = 0, g = 1, hot = 0, al = 1;
      if (state === 'away') { const f = age / (K.away * (1 + big0 * .8)); if (f < 1) { u.fly.value = f * f * (3 - 2 * f); al = 1 - soft(.62, 1, f); big = big0; } else { g = clamp((age - K.away * (1 + big0 * .8) - .10) / (K.grow * slow)); if (g >= 1) state = null; hot = .5 * (1 - g); } }
      if (state === 'rise') { const up = soft(0, K.rise, age) * (then === null ? 1 - soft(long, long + K.calm, age) : 1); big = up; hot = up * .8; if (then !== null && age > long) { const a = turn(yaw, then); state = 'away'; age = 0; big0 = up; u.push.value.set(Math.sin(a) * 3.2, -.3, Math.cos(a) * 3.2); } else if (age > long + K.calm) state = null; }
      u.grow.value = g; u.huge.value = big * (1 - sag); u.hot.value = hot; u.curl.value = bump * .6 - big * .2 + sag * .3; u.time.value += dt * (1 + big * 1.2 + bump);
      root.position.set(s.at.x - (K.anchor[0] * cy + K.anchor[2] * sy), s.at.y - K.anchor[1], s.at.z - (-K.anchor[0] * sy + K.anchor[2] * cy)); root.rotation.y = yaw; if (s.left) { const O = K.sides; for (const [k, w] of [['offL', s.left], ['offR', s.right], ['hips', s.hips]]) { const x = w.x - root.position.x, z = w.z - root.position.z, o = O[k], t = u[k].value; AT.set(x * cy - z * sy - o[0], w.y - root.position.y - o[1], x * sy + z * cy - o[2]); if (k === 'hips') AT.set(AT.x * .6, 0, Math.min(.02, AT.z)); t.lerp(AT.clampLength(0, .45), s.jump ? 1 : 1 - Math.exp(-dt * 22)); } } const ground = (s.ground || 0) - root.position.y; u.floorY.value = ground + K.floor; u.drop.value = clamp((K.anchor[1] - ground - K.floor) / (K.anchor[1] - .20), .25, 1);
      clear += ((s.clear ? K.behind.a : 1) - clear) * (1 - Math.exp(-dt * 10)); u.a.value = s.a * al * clear; const show = made[s.low ? 'low' : 'full'], other = made[s.low ? 'full' : 'low']; other.m.visible = false; show.m.visible = u.a.value > .01;
      const N = show.starts.length, a = Math.atan2(s.eye.x - root.position.x, s.eye.z - root.position.z) - yaw, i = ((Math.round(a / (Math.PI * 2) * N) % N) + N) % N; show.g.setDrawRange(show.starts[i], show.count);
    },
    // the light, as this camera sees it
    frame(cam) { u.sunV.value.copy(sun).transformDirection(cam.matrixWorldInverse); u.upV.value.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); },
    warm() { for (const k in made) made[k].m.visible = true; },
  };
}
