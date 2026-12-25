// SKILL EFFECTS that match the marble buttons (switch `skillEffects` in js/data/newLooks.js): Bone Armor, Bone Rush, Briar Lash,
// Pack Signal, Piercing Shot, Venom Cloud.
// Drawing only, no rules. Colors, sizes and times: js/data/animationsSkills.js. The models: js/fx/skillShapes.js.
// Everything that moves is worked out on the graphics card: one draw per model, no new geometry during a fight.
import * as T from 'three';
import { graphics } from '../graphics/preferences.js';
import { lightNow } from './ultimates.js';   // lands that glow by themselves hold bright colors back
import { VINE, boneSpear, bubble, chip, longArrow, looseBone, poisonNet, ribCage, splinter, vial, vine, wolf } from './skillShapes.js';

const TAU = Math.PI * 2, sat = x => Math.min(1, Math.max(0, x)), ease = x => 1 - (1 - sat(x)) ** 3, hump = x => Math.sin(Math.PI * sat(x));
const smooth = x => { x = sat(x); return x * x * (3 - 2 * x); }, back = x => { x = sat(x); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; };   // back = a little too far, then into place
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, C = c => new T.Vector3(...c), lit = c => C(c).multiplyScalar(lightNow());

// ---------- solid paint: three soft steps of light, a glowing edge, the ink line ----------
// how: what the vertex shader does with a point before it is placed (P = point, N = its direction, aux = the three tags)
const paint = (uniforms, how = '', more = '') => new T.ShaderMaterial({ transparent: true, toneMapped: false,
  uniforms: { alpha: { value: 1 }, glow: { value: C([.3, 1, .45]) }, rim: { value: .6 }, hot: { value: 0 }, ...uniforms },
  vertexShader: `attribute vec3 tone;attribute vec4 aux;varying vec3 c,n,v;varying float ink;${more}
    void main(){vec3 P=position,N=normal;c=tone;ink=step(.0001,aux.w);{${how}}
      P+=N*aux.w;
      #ifdef USE_INSTANCING
        P=(instanceMatrix*vec4(P,1.)).xyz;N=mat3(instanceMatrix)*N;
      #endif
      vec4 q=modelViewMatrix*vec4(P,1.);n=mat3(modelViewMatrix)*N;v=-q.xyz;gl_Position=projectionMatrix*q;}`,
  fragmentShader: `uniform float alpha,rim,hot;uniform vec3 glow;varying vec3 c,n,v;varying float ink;
    void main(){vec3 N=normalize(n),V=normalize(v);float k=dot(N,normalize(vec3(-.4,.8,.45))),e=pow(1.-abs(dot(N,V)),2.);
      vec3 q=c*mix(.42,1.,smoothstep(-.35,.05,k)*.55+smoothstep(.35,.6,k)*.45)+glow*(.10+e*rim);
      q=mix(q,c*.6+glow*1.1+.25,hot);if(ink>.5)q=mix(c,glow*.5,hot*.7);
      gl_FragColor=vec4(q,alpha);
      #include <colorspace_fragment>
    }` });
function put(group, geo, mat, order = 5, count = 0) {
  const m = count ? new T.InstancedMesh(geo, mat, count) : new T.Mesh(geo, mat);
  m.frustumCulled = false; m.renderOrder = order; m.userData.shared = true;   // shared = the model stays for the next cast
  group.add(m); return m;
}
function light({ group, texture }, color, order = 4) {   // one soft flash
  const m = new T.Sprite(new T.SpriteMaterial({ map: texture, color: new T.Color(...color), transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); m.renderOrder = order; group.add(m);
  return (size, a, x, y, z) => { m.visible = a > .01; m.position.set(x, y, z); m.scale.setScalar(size); m.material.opacity = a * (graphics.reduceFlash ? .5 : 1); };
}
// ---------- ghost fire: a flat flame with an ink edge, like the one behind the spear on the button ----------
// It lies on the picture (long side = its way), root at 0, tongues toward -z. Many at once are one draw.
let flameGeo = null; const flamePlane = () => flameGeo ??= new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 0, -.5);
const fire = (s, order) => { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false,
  uniforms: { t: { value: 0 }, alpha: { value: 1 }, inner: { value: C(s.fire[1]) }, outer: { value: C(s.fire[0]) }, dark: { value: C(s.fire[2]) } },
  vertexShader: `varying vec2 p;varying float seed;void main(){p=vec2(position.x*2.,-position.z);seed=0.;vec4 q=vec4(position,1.);
    #ifdef USE_INSTANCING
      seed=instanceMatrix[3].w-1.;mat4 M=instanceMatrix;M[3].w=1.;q=M*q;
    #endif
    gl_Position=projectionMatrix*modelViewMatrix*q;}`,
  fragmentShader: `uniform float t,alpha;uniform vec3 inner,outer,dark;varying vec2 p;varying float seed;
    // a leaf shape, round in front and drawn out behind, cut into five tongues of different length that flicker
    float edge(float x,float u,float s){x+=.10*u*sin(u*7.-t*24.+seed*6.);float v=(u-.03)/s,w=(v<.24?sqrt(max(0.,1.-pow(1.-v/.24,2.))):pow(max(0.,1.-(v-.24)/.80),.62))*.86*s;
      float y=x/s*2.4+.3,k=floor(y),f=abs(fract(y)-.5)*2.,len=.58+.36*fract(sin((k+seed)*47.3)*91.7)-.16*abs(k)*.5+.06*sin(t*29.+k*2.);
      return min(min(w-abs(x),(len*s-u+(1.-f)*.24*s)*.55),u*1.4);}
    void main(){float o=edge(p.x,p.y,1.),i=edge(p.x*1.05,p.y-.06,.74);if(o<=0.)discard;
      vec3 c=mix(dark,outer,smoothstep(.03,.05,o));c=mix(c,inner,smoothstep(.02,.06,i));
      gl_FragColor=vec4(c,alpha*smoothstep(0.,.02,o)*(1.-.45*smoothstep(.5,1.,p.y)));
      #include <colorspace_fragment>
    }` }); return m; };

// ---------- BONE ARMOR ----------
// The ghostly cage grows out of him with its halves open like two doors, snaps shut around his chest, holds, and melts into his outline.
const DOORS = `float a=open*aux.x;vec3 h=vec3(0.,0.,-.3);float ca=cos(a),sa=sin(a);
  P-=h;P=vec3(P.x*ca+P.z*sa,P.y,-P.x*sa+P.z*ca)+h;N=vec3(N.x*ca+N.z*sa,N.y,-N.x*sa+N.z*ca);P.z+=aux.y*open*.35;`;
function boneCage(ctx) {
  const { group, s } = ctx, own = { open: { value: 1 }, alpha: { value: 1 }, hot: { value: 0 }, rim: { value: 1.1 }, glow: { value: lit(s.glow) } };
  const depth = paint(own, DOORS, 'uniform float open;'); depth.colorWrite = false;   // first only its depth: so you see him through the ribs, but not ribs through ribs
  const body = paint(own, DOORS, 'uniform float open;'); body.depthFunc = T.LessEqualDepth;
  const cage = new T.Group(); group.add(cage); put(cage, ribCage(), depth, 5); put(cage, ribCage(), body, 5.1); const flash = light(ctx, s.glow); group.rotation.y = 0;   // it faces the camera: a chest, from every side
  cage.rotation.x = -s.lean;
  return (_, t) => {
    const grow = back(t / s.grow), shut = smooth((t - s.grow * .8) / s.shut), done = sat((t - s.duration + s.fade) / s.fade), snap = t - s.grow * .8 - s.shut;
    own.open.value = 1.35 * (1 - shut) + (snap > 0 ? .10 * Math.exp(-snap * 16) * Math.cos(snap * 40) : 0);
    cage.scale.setScalar(s.size * (.25 + .75 * grow) * (1 + .1 * Math.exp(-Math.max(0, snap) * 14) * (snap > 0 ? 1 : 0)) * (1 - .22 * done)); cage.position.y = s.height;
    own.hot.value = sat(snap > 0 ? Math.exp(-snap * 11) * .9 : .25 * (1 - shut)) + .5 * done; own.alpha.value = s.alpha * Math.min(1, t * 14) * (1 - done);
    flash(2.2 + 1.6 * ease(snap / .3), snap > 0 ? .55 * Math.exp(-snap * 9) : .22 * sat(t * 8), 0, s.height, 0);
  };
}
// The shield is gone: bones burst off him in every direction.
function boneBurst(ctx) {
  const { group, s } = ctx, u = { alpha: { value: 1 }, hot: { value: 0 }, rim: { value: .9 }, glow: { value: lit(s.glow) } }, bones = put(group, looseBone(), paint(u), 5, s.count), flash = light(ctx, s.glow), o = new T.Object3D(); bones.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.rotation.y = 0;
  return (k, t) => {
    for (let i = 0; i < s.count; i++) {
      const a = i / s.count * TAU + hash(i) * .5, far = s.start + s.radius * (.55 + .45 * hash(i + 9)) * ease(k * 1.15), y = s.height + (hash(i + 4) - .4) * .7 + s.lift * (.5 + .5 * hash(i + 2)) * t * 2 - 7.5 * t * t;
      o.position.set(Math.sin(a) * far, Math.max(.08, y), Math.cos(a) * far); o.rotation.set(t * (7 + 6 * hash(i)), a, t * 9 * (hash(i + 7) - .5) + i); o.scale.setScalar(s.size * (.8 + .5 * hash(i + 5)) * (1 - .5 * sat((k - .7) / .3))); o.updateMatrix(); bones.setMatrixAt(i, o.matrix);
    }
    bones.instanceMatrix.needsUpdate = true; u.hot.value = Math.exp(-t * 12); u.alpha.value = 1 - sat((k - .65) / .35); flash(1.6 + 3 * ease(k * 2), .6 * Math.exp(-t * 9), 0, s.height, 0);
  };
}

// ---------- BONE RUSH ----------
// s.to = [x, z] where the enemy stood; s.aim = () => where it is now (only on the caster's own screen).
function boneThrow(ctx) {
  const { group, s, origin, sparks } = ctx, u = { alpha: { value: 1 }, hot: { value: 0 }, rim: { value: .75 }, glow: { value: lit(s.glow) } }, to = s.to || [origin.x, origin.z + 5], end = new T.Vector3(to[0] - origin.x, 0, to[1] - origin.z);
  const holder = new T.Group(), spear = put(holder, boneSpear(), paint(u), 5), flame = put(holder, flamePlane(), fire(s), 4.6), flash = light(ctx, s.glow), shards = put(group, looseBone(), paint(u), 5, s.shards), o = new T.Object3D(); group.add(holder); group.rotation.y = 0;
  holder.rotation.order = 'YXZ'; shards.visible = false; shards.instanceMatrix.setUsage(T.DynamicDrawUsage); let landed = false;
  const F = flame.material.uniforms, at = new T.Vector3(), flight = spearSeconds(s, Math.hypot(end.x, end.z));
  return (_, t) => {
    const now = !landed && s.aim?.(); if (now) end.set(now.x - origin.x, 0, now.z - origin.z);
    const k = sat(t / flight), d = Math.hypot(end.x, end.z) || 1, x = end.x / d, z = end.z / d, after = t - flight, reach = Math.max(0, d - .1) * k;
    at.set(x * reach, s.height + (.75 - s.height) * k + .35 * hump(k) * Math.min(1, d / 8), z * reach); const melt = sat((after - s.stay) / s.fade);
    holder.position.copy(at); holder.rotation.set(.05 + .22 * k + (after > 0 ? .10 * Math.exp(-after * 9) * Math.sin(after * 60) : 0), Math.atan2(x, z), 0); holder.scale.setScalar(s.size * (.45 + .55 * sat(t / .09)));
    spear.rotation.z = after > 0 ? 0 : t * 5; u.hot.value = after > 0 ? Math.exp(-after * 10) + melt * .6 : .12 * (1 - k); u.alpha.value = 1 - melt; spear.visible = melt < 1;
    F.t.value = t; const burn = after > 0 ? Math.max(0, 1 - after / .22) : Math.min(1, t * 12); flame.visible = burn > .01; F.alpha.value = burn; flame.scale.set(1.5, 1, 3.7 * (.4 + .6 * burn)); flame.position.set(0, -.14, .05);
    if (after > 0 && !landed) { landed = true; shards.visible = true; if (graphics.high) sparks({ x: origin.x + end.x, z: origin.z + end.z }, s.burst); }
    if (landed) { const q = sat(after / .5); for (let i = 0; i < s.shards; i++) { const a = i / s.shards * TAU + hash(i), r = .3 + 1.5 * ease(q) * (.6 + .4 * hash(i + 3)); o.position.set(end.x + Math.sin(a) * r, Math.max(.06, .7 + 2.6 * (.5 + hash(i + 1)) * after - 8 * after * after), end.z + Math.cos(a) * r); o.rotation.set(after * 12, a, i); o.scale.setScalar(.75 * (1 - q)); o.updateMatrix(); shards.setMatrixAt(i, o.matrix); } shards.instanceMatrix.needsUpdate = true; shards.visible = q < 1; }
    flash(after > 0 ? 2.2 + 3 * ease(after / .25) : 1.6, after > 0 ? .8 * Math.exp(-after * 9) : .14, at.x, at.y, at.z);
  };
}
export const spearSeconds = (s, far) => Math.min(s.most, Math.max(.08, far / s.speed));   // the mark on the enemy waits for it (js/minions/minionView.js)
// The skeletons that charge behind it: a tongue of ghost fire on each back, all of them one draw. fires(list) with list = [{ x, y, z, yaw, k }]
export function chargeFires(scene, s, most = 18) {
  const mat = fire(s), m = put(scene, flamePlane(), mat, 4.6, most), o = new T.Object3D(); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.visible = false; m.userData.ol = m.userData.keep = true; m.raycast = () => {}; let t = 0;
  return { mesh: m, show(list, dt) { t = (t + dt) % 60; const n = m.count = Math.min(most, list.length); m.visible = n > 0; if (!n) return; mat.uniforms.t.value = t;
    for (let i = 0; i < n; i++) { const q = list[i]; o.position.set(q.x - Math.sin(q.yaw) * .28, q.y + .5, q.z - Math.cos(q.yaw) * .28); o.rotation.set(-.12, q.yaw, 0, 'YXZ'); o.scale.set(.66 * q.k, 1, (1.5 + .2 * Math.sin(t * 17 + i * 2)) * q.k); o.updateMatrix(); o.matrix.elements[15] = 1 + (i * .37) % 1; m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; } };
}

// ---------- BRIAR LASH ----------
let casters = {}; export const vineHands = b => { casters = b; };   // { me, friend }: functions that give the hero bodies (js/game/statusLooks.js)
const spot = new T.Vector3();
// whose hand threw it: the hero who stands where the cast began
function handAt(origin) {
  let best = null, near = 2.6; for (const f of Object.values(casters)) { const b = f?.(), h = b?.parent && b.getObjectByName('mixamorigRightHand'); if (!b?.parent) continue; const d = Math.hypot(b.parent.position.x - origin.x, b.parent.position.z - origin.z); if (d < near) { near = d; best = { h, root: b.parent }; } }
  return out => { if (best?.h) return out.setFromMatrixPosition(best.h.matrixWorld); if (best) return out.copy(best.root.position).setY(best.root.position.y + 1.1); return out.copy(origin).setY(origin.y + 1.1); };
}
// The vine is laid along a curve: `line(q)` gives the point at q (0 to 1), the shader finds its direction by itself.
const laid = line => [`float u=aux.x,q=(u-from)/max(.001,1.-from),up=smoothstep(0.,.05,u-from)*smoothstep(0.,.05,grown-q+.05);q=clamp(q,0.,min(1.,grown));
  vec3 A=line(q),D=normalize(line(q+.004)-line(q-.004)),X=normalize(cross(vec3(0.,1.,.02),D)),Y=cross(D,X);
  P=A+(X*P.x+Y*P.y)*thick*up+D*aux.y*up;N=normalize(X*N.x+Y*N.y+D*N.z)*up;`, `uniform float from,grown,thick,t;${line}`];
const WHIP = laid(`uniform vec3 hand,tip,side;uniform float wave,curl;
  vec3 line(float q){vec3 a=mix(hand,tip,q);float L=distance(hand,tip),b=sin(3.1416*clamp(q,0.,1.));a+=side*sin(q*7.5-t*24.)*wave*b;a.y+=b*.5*min(1.,L*.25)*(.4+wave);
    float m=min(3.6,L*.75),c=clamp((q*L-L+m)/m,0.,1.)*curl;vec3 d=normalize(tip-hand);float w=c*8.4,R=.62*(1.-.45*c);a+=d*(sin(w)*R-c*m*.62)+(side*.8+vec3(0.,.6,0.))*(1.-cos(w))*R;return a;}`);
const COIL = laid(`uniform float R,H,turns,seed;
  vec3 line(float q){float a=q*turns*6.2832+seed,r=R*(1.-.28*q+.10*sin(q*9.));return vec3(sin(a)*r,.10+H*q,cos(a)*r);}`);
function vineWhip(ctx) {
  const { group, s, actor, origin } = ctx, u = { from: { value: 1 }, grown: { value: 1 }, thick: { value: s.size }, t: { value: 0 }, hand: { value: new T.Vector3() }, tip: { value: new T.Vector3() }, side: { value: new T.Vector3(1, 0, 0) }, wave: { value: 0 }, curl: { value: 1 }, glow: { value: lit(s.glow) }, rim: { value: .35 }, hot: { value: 0 } };
  const hand = handAt(origin), world = new T.Group(); put(world, vine(), paint(u, ...WHIP), 5); group.add(world); let hit = -1; const end = new T.Vector3(), H = u.hand.value, P = u.tip.value;
  return (_, t) => {
    // the vine lives in the world, not on the flying point the group rides on
    group.rotation.y = 0; world.position.copy(group.position).negate(); hand(H); if (actor) { const a = actor.position; if (!actor.done || hit < 0) end.set(a.x, a.y + s.height, a.z); if (actor.done && hit < 0) hit = t; } else end.set(origin.x, origin.y + s.height, origin.z + 7 * sat(t / .4));
    const after = hit < 0 ? 0 : t - hit, home = hit < 0 ? 0 : smooth((after - s.hold) / s.pull); P.copy(end).lerp(H, home); P.y += 1.1 * hump(home);
    spot.copy(P).sub(H); const L = spot.length(); if (L < .01) spot.z = 1; u.side.value.set(spot.z, 0, -spot.x).normalize();
    u.from.value = 1 - Math.min(1, (L * 1.12 + 1.6) / VINE); u.wave.value = hit < 0 ? .62 * (1 - .35 * sat(t / .4)) : .5 * Math.exp(-after * 26) + .5 * hump(home); u.curl.value = hit < 0 ? 1 : home > 0 ? home : Math.exp(-after * 30); u.t.value = t; u.hot.value = hit < 0 ? 0 : .28 * Math.exp(-after * 20);
    world.visible = L > .25 && home < 1;
  };
}
// Three turns of thorny vine shoot up around an enemy, squeeze, and wither.
function vineCoil(ctx) {
  const { group, s, sparks, origin } = ctx, u = { from: { value: 0 }, grown: { value: 0 }, thick: { value: s.size }, t: { value: 0 }, R: { value: s.radius }, H: { value: s.height }, turns: { value: s.turns }, seed: { value: hash(origin.x * 3 + origin.z) * TAU }, glow: { value: lit(s.glow) }, rim: { value: .35 }, hot: { value: 0 }, alpha: { value: 1 } };
  put(group, vine(), paint(u, ...COIL), 5); if (graphics.high && s.burst) sparks(origin, s.burst); group.rotation.y = 0;
  return (_, t) => { const g = t / s.grow, off = sat((t - s.duration + s.fade) / s.fade); u.grown.value = ease(g); u.R.value = s.radius * (1.25 - .25 * smooth((t - s.grow) / .08) + .05 * hump((t - s.grow) / .2)); u.hot.value = .5 * Math.exp(-t * 14); u.thick.value = s.size * (1 - .8 * off); u.alpha.value = 1 - off * off; };
}

// ---------- what the last three share ----------
let land = { foes: () => [], ground: () => 0 }; export const skillWorld = o => { Object.assign(land, o); };   // foes() = [{ x, z, r }], ground(x, z) = how high the floor is there (js/game/statusLooks.js)
// Things that fly live in the world, not on the point that hits. go(t) says where that point is and which way it flies (found from its own movement, so the friend's screen needs nothing extra).
function flight({ group, actor, origin }, speed) {
  const world = new T.Group(), out = { x: origin.x, y: origin.y, z: origin.z, ux: 0, uz: 1, far: 0, done: false, end: -1 }; group.add(world); group.rotation.y = 0;
  return { world, go(t) {
    world.position.copy(group.position).negate(); if (actor) { const a = actor.position; if (out.end < 0) { out.x = a.x; out.y = a.y; out.z = a.z; } if (actor.done && out.end < 0) out.end = t; } else { out.z = origin.z + speed * Math.min(t, .5); if (t > .5 && out.end < 0) out.end = .5; }
    const dx = out.x - origin.x, dz = out.z - origin.z; out.far = Math.hypot(dx, dz); if (out.far > .02) { out.ux = dx / out.far; out.uz = dz / out.far; } out.done = out.end >= 0; out.after = out.done ? t - out.end : 0; return out; } };
}
// lands that glow by themselves (Ice Caverns, Ember Depths) wash light paint out: there the model's own colors are deeper
const deeper = () => ({ value: Math.min(1, (1 - lightNow()) / .36) }), DEEPER = 'c=pow(c,vec3(1.+.75*far))*(1.-.22*far);', dimmed = (s, k = lightNow()) => ({ ...s, fire: s.fire.map(c => c.map(v => v * k)) });
// a flat picture on the floor (or in the air) painted by a small shader; q = -1 to 1 across it, y = forward
let sheet = null; const flat = () => sheet ??= new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2).rotateY(Math.PI);
const picture = (uniforms, code) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, uniforms: { t: { value: 0 }, k: { value: 0 }, alpha: { value: 1 }, ...uniforms },
  vertexShader: `varying vec2 q;varying float a;void main(){q=vec2(-position.x,position.z);a=1.;vec4 p=vec4(position,1.);
    #ifdef USE_INSTANCING
      mat4 M=instanceMatrix;a=M[3].w-1.;M[3].w=1.;p=M*p;
    #endif
    gl_Position=projectionMatrix*modelViewMatrix*p;}`,
  fragmentShader: `uniform float t,k,alpha;varying vec2 q;varying float a;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    ${code}
    #include <colorspace_fragment>
    }`, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
// the paw of the button: four toes with claws and one big pad, pale at the upper left, jade at the lower right
const PAW = `uniform vec3 pale,jade,ink;
  vec4 blob(vec4 b,vec2 p,vec2 c,vec2 r,float w){p-=c;float x=cos(w),y=sin(w);p=vec2(p.x*x-p.y*y,p.x*y+p.y*x)/r;float d=(length(p)-1.)*min(r.x,r.y);return d<b.x?vec4(d,p,1.):b;}
  vec4 paw(vec2 p){vec4 b=vec4(9.);b=blob(b,p,vec2(-.20,.30),vec2(.165,.245),.08);b=blob(b,p,vec2(.20,.30),vec2(.165,.245),-.08);b=blob(b,p,vec2(-.56,.00),vec2(.155,.225),-.36);b=blob(b,p,vec2(.56,.00),vec2(.155,.225),.36);
    vec2 m=p-vec2(0.,-.46);float w=max(length((m-vec2(0.,.10))/vec2(.25,.27))-1.,-9.)*.25,e=(length((m-vec2(-.23,-.13))/vec2(.19,.17))-1.)*.17,f=(length((m-vec2(.23,-.13))/vec2(.19,.17))-1.)*.17,s=.12;
    float g=clamp(.5+.5*(e-w)/s,0.,1.),d=mix(e,w,g)-s*g*(1.-g);g=clamp(.5+.5*(f-d)/s,0.,1.);d=mix(f,d,g)-s*g*(1.-g);if(d<b.x)b=vec4(d,m/.42,1.);
    for(int i=0;i<4;i++){float s=i<2?-1.:1.,o=mod(float(i),2.);vec2 c=mix(vec2(.21,.65),vec2(.70,.29),o);vec2 z=(p-vec2(s*c.x,c.y));float r=s*mix(.08,.5,o);z=vec2(z.x*cos(r)-z.y*sin(r),z.x*sin(r)+z.y*cos(r));float d=(abs(z.x)/.055+abs(z.y)/.125-1.)*.05;if(d<b.x)b=vec4(d,-.7,.7,2.);}
    return b;}
  vec4 pawPaint(vec2 p){vec4 b=paw(p);float lit=clamp(.5+.42*(b.z-b.y),0.,1.);vec3 c=mix(jade,pale,smoothstep(.15,.9,lit));c=mix(c,pale*1.15,smoothstep(-.055,-.03,b.x)*.7);c=mix(c,ink,smoothstep(-.030,-.018,b.x));return vec4(c,smoothstep(.022,.006,b.x));}`;

// ---------- PACK SIGNAL ----------
// run = the beat of the gallop, leap = 0 on the ground, 1 stretched out in the air, fall = the front paws come down on the enemy
const WOLF = [`${DEEPER}float kind=aux.x;
  if(kind>.5&&kind<2.5){bool front=kind<1.5;float ph=run+aux.z,s=sin(front?ph:ph+2.5),up=max(0.,cos(front?ph:ph+2.5));
    float a=front?mix(.20+.95*s,1.35-fall*.8,leap):mix(-.15+.95*s,-1.25,leap),b=front?mix(-1.25*up,-.35,leap):mix(-.9*up,-.25,leap);
    vec3 hip=vec3(0.,.86,front?.40:-.56),knee=vec3(0.,.44,front?.36:-.52);float w=smoothstep(.56,.36,position.y)*b,c=cos(w),d=sin(w);
    vec3 r=P-knee;P=knee+vec3(r.x,r.y*c+r.z*d,r.z*c-r.y*d);N=vec3(N.x,N.y*c+N.z*d,N.z*c-N.y*d);w=a*smoothstep(1.02,.74,position.y);c=cos(w);d=sin(w);r=P-hip;P=hip+vec3(r.x,r.y*c+r.z*d,r.z*c-r.y*d);N=vec3(N.x,N.y*c+N.z*d,N.z*c-N.y*d);}
  else if(kind>2.5&&kind<3.5)P+=vec3(sin(t*17.+aux.z),sin(t*21.+aux.z*1.7),.0)*.055*aux.y;
  else if(kind>3.5){P.x+=sin(t*13.-aux.y*3.)*.20*aux.y;P.y+=(sin(run-aux.y*1.5)*.16+leap*.12)*aux.y;}
  float z=P.z-.05,g=sin(run+.9)*(1.-leap);P.y+=g*.13*(z*z-.35)+(1.-leap)*.05*cos(run);P.z*=1.+.07*g+.10*leap;`, 'uniform float run,leap,fall,t,far;'];
function wolfRun(ctx) {
  const { group, s, origin } = ctx, fly = flight(ctx, s.speed), u = { alpha: { value: 1 }, hot: { value: 0 }, rim: { value: .85 }, glow: { value: lit(s.glow) }, run: { value: 0 }, leap: { value: 0 }, fall: { value: 0 }, t: { value: 0 }, far: deeper() };
  const holder = new T.Group(); fly.world.add(holder); holder.rotation.order = 'YXZ'; put(holder, wolf(), paint(u, ...WOLF), 5); const flame = put(holder, flamePlane(), fire(dimmed(s)), 4.5), F = flame.material.uniforms, flash = light({ group: fly.world, texture: ctx.texture }, s.glow);
  const prints = put(fly.world, flat(), picture({ pale: { value: lit(s.pale) }, jade: { value: C(s.jade) }, ink: { value: C(s.ink) } }, `${PAW}void main(){vec4 c=pawPaint(q*.98);if(c.a*a<.01)discard;gl_FragColor=vec4(c.rgb,c.a*a*alpha);`), 2.2, s.prints), o = new T.Object3D(), steps = []; prints.instanceMatrix.setUsage(T.DynamicDrawUsage); prints.count = 0;
  const range = Math.max(1, (s.duration - (s.linger || 0) - .25) * s.speed); let goal = range, from = -1, last = 0;
  return (_, t) => {
    const p = fly.go(t); holder.visible = p.far > .02;
    // where he will land: on the first enemy in his way, or at the end of his run
    if (!p.done) { let best = range; for (const f of land.foes()) { const x = f.x - origin.x, z = f.z - origin.z, along = x * p.ux + z * p.uz, off = Math.abs(x * p.uz - z * p.ux), r = s.reach + f.r; if (off < r && along > p.far - .3) best = Math.min(best, Math.max(.1, along - Math.sqrt(r * r - off * off))); } goal = best; if (from < 0 && goal - p.far <= s.leap) from = p.far; }
    const k = from < 0 ? 0 : p.done ? 1 : sat((p.far - from) / Math.max(.2, goal - from)), air = from < 0 ? 0 : smooth(k / .22), out = sat((p.after - s.stay) / s.fade), on = sat(t / .09), over = s.over * ease(p.after / .16), nose = s.nose * smooth(p.far / 2.6);   // he springs out in front of the hero, not through him
    u.run.value = p.far * s.stride + 1.2; u.leap.value = air; u.fall.value = smooth((k - .55) / .45); u.t.value = t; u.hot.value = .7 * (1 - on) + (p.done ? .35 * Math.exp(-p.after * 14) : 0) + .8 * out; u.alpha.value = s.alpha * (1 - out);
    holder.position.set(p.x + p.ux * (over - nose), p.y + s.lift * Math.sin(Math.PI * Math.min(1, k * .86)) - .10 * out, p.z + p.uz * (over - nose)); holder.rotation.set(from < 0 ? .06 * Math.sin(u.run.value + .5) : (k < .5 ? -.40 : -.20) * Math.cos(Math.PI * Math.min(1, .08 + k * .92)) * air, Math.atan2(p.ux, p.uz), 0); holder.scale.setScalar(s.size * (.55 + .45 * back(on)) * (1 + .12 * out));
    const burn = Math.min(1, t * 10) * (1 - sat(p.after / .14)); flame.visible = burn > .01; F.t.value = t; F.alpha.value = burn * .92; flame.position.set(0, .45, -.1); flame.scale.set(.85, 1, 2.7 * (.4 + .6 * burn));
    // paw prints light up where he ran and stay a moment
    if (!p.done && !air && p.far - last > s.step) { last = p.far; const e = steps.length % 2 ? 1 : -1, x = p.x - p.uz * e * -.24 - p.ux * s.nose, z = p.z + p.ux * e * -.24 - p.uz * s.nose; if (steps.length < s.prints) steps.push({ x, z, y: land.ground(x, z) + .07, w: Math.atan2(p.ux, p.uz) + e * .12, t }); }
    prints.count = steps.length; prints.visible = steps.length > 0; steps.forEach((f, i) => { const a = t - f.t; o.position.set(f.x, f.y, f.z); o.rotation.set(0, f.w, 0); o.scale.setScalar(s.print * (.7 + .3 * back(a / .1))); o.updateMatrix(); o.matrix.elements[15] = 1 + sat(1 - (a - .25) / .35); prints.setMatrixAt(i, o.matrix); }); prints.instanceMatrix.needsUpdate = true;
    flash(2.6 + (p.done ? 2 * ease(p.after / .2) : 0), t < .15 ? .55 * (1 - t / .15) : p.done ? .5 * Math.exp(-p.after * 10) : .10, p.x, p.y + .9, p.z);
    lastWay.set(p.ux, 0, p.uz);
  };
}
const lastWay = new T.Vector3(0, 0, 1);
// He lands: a huge paw stamps into the floor, a ring of jade fur runs out to the edge of the splash, claws of light fly.
function pawStamp(ctx) {
  const { group, s, origin, sparks } = ctx, R = s.radius, yaw = Math.atan2(lastWay.x, lastWay.z); group.rotation.y = 0;
  const m = put(group, flat(), picture({ pale: { value: lit(s.pale) }, jade: { value: C(s.jade) }, ink: { value: C(s.ink) }, stamp: { value: s.paw / R }, off: { value: 0 } }, `${PAW}uniform float stamp,off;
    void main(){float r=length(q)*1.12,g=atan(q.x,q.y),f=1.-pow(1.-min(1.,k*1.25),3.);
      // the ring: tongues of fur that point outward
      float w=g*17./6.2832,j=floor(w),x=abs(fract(w)-.5)*2.,tip=.80+.20*h(vec2(j,3.)),R=f*mix(tip-.22,tip,1.-pow(x,1.5)),d=R-r,band=(.34*(1.-f)+.10)*(.5+.5*f);
      float v=smoothstep(0.,.012,d)*smoothstep(band,band*.35,d);vec3 c=mix(jade,pale,smoothstep(band*.8,.03,d));c=mix(c,ink,smoothstep(.030,.018,d));v*=1.-smoothstep(.45,1.,k);
      vec4 p=pawPaint(q/(stamp*(1.+.28*exp(-k*16.))));float on=(1.-off)*smoothstep(0.,.04,k);p.rgb+=pale*.9*exp(-k*14.);
      c=mix(c,p.rgb,p.a*on);v=max(v,p.a*on);if(v<.01)discard;gl_FragColor=vec4(c,v*alpha);`), 2.2);
  m.rotation.y = yaw; m.scale.setScalar(R * 1.12); m.position.y = .09; const u = m.material.uniforms, claws = put(group, chip(), paint({ alpha: { value: 1 }, hot: { value: .3 }, glow: { value: lit(s.glow) } }), 5, s.claws), flash = light(ctx, s.glow), o = new T.Object3D(); claws.instanceMatrix.setUsage(T.DynamicDrawUsage); if (graphics.high) sparks(origin, s.burst);
  return (k, t) => {
    u.k.value = k; u.t.value = t; u.off.value = smooth((k - .62) / .38); const q = sat(t / .5); claws.visible = q < 1;
    if (q < 1) { for (let i = 0; i < s.claws; i++) { const a = i / s.claws * TAU + hash(i) * .4, r = .5 + R * .72 * ease(q) * (.7 + .3 * hash(i + 3)); o.position.set(Math.sin(a) * r, .35 + 3.4 * (.6 + .4 * hash(i + 1)) * t - 8 * t * t, Math.cos(a) * r); o.position.y = Math.max(.1, o.position.y); o.rotation.set(-.5 + t * 3, a, 0, 'YXZ'); o.scale.setScalar(s.claw * (1 - q * q)); o.updateMatrix(); claws.setMatrixAt(i, o.matrix); } claws.instanceMatrix.needsUpdate = true; }
    flash(2.5 + 3.5 * ease(t / .25), .7 * Math.exp(-t * 9), 0, .7, 0);
  };
}

// ---------- PIERCING SHOT ----------
const shots = [];   // the newest arrows: { x, z, ux, uz } so a hit knows which way it went through
function longShot(ctx) {
  const { group, s, origin } = ctx, fly = flight(ctx, s.speed), u = { alpha: { value: 1 }, hot: { value: 0 }, rim: { value: .45 }, glow: { value: lit(s.glow) }, far: deeper() }, me = { x: origin.x, z: origin.z, ux: 0, uz: 1 }; shots.unshift(me); shots.length = Math.min(4, shots.length);
  const holder = new T.Group(), arrow = put(holder, longArrow(), paint(u, DEEPER, 'uniform float far;'), 5); fly.world.add(holder); holder.rotation.order = 'YXZ';
  // the trail: a white heart in lime, torn at its end, with thin lines of wind at both sides
  const trail = put(fly.world, flat(), picture({ hotC: { value: lit(s.white) }, lime: { value: lit(s.lime) }, deep: { value: C(s.deep) }, tail: { value: 0 }, L: { value: 1 } }, `uniform vec3 hotC,lime,deep;uniform float tail,L;
    void main(){float u=.5-.5*q.y,x=q.x,m=u*L;   // u = 0 at the arrow, 1 at the end; m in meters
      float w=(.50*pow(1.-u,.7)+.015)*smoothstep(-.01,.10,u),tear=.16*(n(vec2(m*1.6+t*11.,x*2.5+3.))-.5)*smoothstep(.1,.7,u),d=w-abs(x)+tear*w*2.;
      vec3 c=mix(deep,lime,smoothstep(.02,.09,d));c=mix(c,hotC,smoothstep(.10,.20,d+.05*(1.-u)));float v=smoothstep(0.,.03,d);
      float side=abs(abs(x)-.70),wind=smoothstep(.05,.02,side)*smoothstep(.5,.62,n(vec2(m*.7+t*14.,step(0.,x)*7.)))*(1.-u);c=mix(lime,c,step(.01,v));v=max(v,wind*.8);
      v*=smoothstep(1.,.75,u)*(1.-tail*tail);if(v<.01)discard;gl_FragColor=vec4(c,v*alpha);`), 4.6), W = trail.material.uniforms, flash = light({ group: fly.world, texture: ctx.texture }, s.lime);
  const bits = put(fly.world, chip(), paint({ alpha: { value: 1 }, hot: { value: .5 }, glow: { value: lit(s.lime) } }), 5, s.bits), o = new T.Object3D(); bits.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return (_, t) => {
    const p = fly.go(t), on = p.far > .02, glide = s.glide * ease(p.after / .12), gone = sat((p.after - .05) / .14), L = Math.min(s.trail, p.far + glide + .9), tail = sat(p.after / s.linger), y = p.y + s.height, x = p.x + p.ux * (glide + .6), z = p.z + p.uz * (glide + .6); Object.assign(me, { x: p.x, z: p.z, ux: p.ux, uz: p.uz });
    holder.visible = on && gone < 1; holder.position.set(x, y, z); holder.rotation.set(0, Math.atan2(p.ux, p.uz), t * 9); holder.scale.setScalar(s.size); holder.scale.z = s.size * (.75 + .25 * sat(t / .06)); u.alpha.value = 1 - gone; u.hot.value = .55 * Math.exp(-t * 26) + gone * .6;
    trail.visible = on && tail < 1; const len = L * (1 - .55 * tail); trail.position.set(x - p.ux * (s.size * .22 + len / 2), y - .04, z - p.uz * (s.size * .22 + len / 2)); trail.rotation.y = holder.rotation.y; trail.scale.set(s.wide * (1 - .5 * tail), 1, Math.max(.05, len / 2)); W.t.value = t; W.L.value = len; W.tail.value = tail;
    let n = 0; for (let i = 0; i < s.bits; i++) { const born = 1 + i * 1.25, e = (p.far - born) / s.speed + p.after; if (p.far < born || e > .34) continue; const e1 = i % 2 ? 1 : -1, r = e1 * (.18 + 1.5 * e * (.6 + hash(i))); o.position.set(origin.x + p.ux * born - p.uz * r, y + (hash(i + 5) - .3) * e * 2, origin.z + p.uz * born + p.ux * r); o.rotation.set(0, Math.atan2(p.ux, p.uz) + e1 * .5, e * 9, 'YXZ'); o.scale.setScalar(s.bit * (1 - e / .34)); o.updateMatrix(); bits.setMatrixAt(n++, o.matrix); } bits.count = n; bits.visible = n > 0; bits.instanceMatrix.needsUpdate = true;
    flash(1.5, on ? .32 * (1 - gone) : 0, x, y, z);
  };
}
// Punched through: a ring stands around the hole, splinters fly out at the back, a white star for one blink.
function punchThrough(ctx) {
  const { group, s, origin } = ctx; let way = shots[0], near = 9; for (const a of shots) { const d = Math.hypot(a.x - origin.x, a.z - origin.z); if (d < near) { near = d; way = a; } } const ux = way?.ux ?? 0, uz = way?.uz ?? 1, yaw = Math.atan2(ux, uz); group.rotation.y = 0;
  const holder = new T.Group(); holder.rotation.y = yaw; holder.position.y = s.height; group.add(holder);
  const ring = put(holder, flat(), picture({ white: { value: lit(s.white) }, lime: { value: lit(s.lime) }, deep: { value: C(s.deep) } }, `uniform vec3 white,lime,deep;
    void main(){float r=length(q),g=atan(q.x,q.y),f=1.-pow(1.-k,3.),j=g*8./6.2832,i=floor(j),x=abs(fract(j)-.5)*2.,lon=.55+.40*h(vec2(i,2.)),R=mix(.35,1.,f)*mix(.42,lon,pow(1.-x,1.4)),hole=.62*f*f,d=min(R-r,r-hole*mix(.6,1.,x));
      float v=smoothstep(0.,.03,d);vec3 c=mix(deep,lime,smoothstep(.02,.06,d));c=mix(c,white,smoothstep(.06,.14,d));v*=1.-smoothstep(.75,1.,k);if(v<.01)discard;gl_FragColor=vec4(c,v*alpha);`), 5.2);
  ring.rotation.set(-Math.PI / 2 + s.tilt, 0, 0); ring.scale.setScalar(s.radius); ring.position.z = .25; ring.material.depthTest = false;
  const bits = put(holder, chip(), paint({ alpha: { value: 1 }, hot: { value: .35 }, glow: { value: lit(s.lime) } }), 5.3, s.count), o = new T.Object3D(); bits.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return (k, t) => { ring.material.uniforms.k.value = k; const e = ease(k * 1.2); for (let i = 0; i < s.count; i++) { const a = i / s.count * TAU, r = .15 + s.spread * e * (.35 + .4 * hash(i)); o.position.set(Math.sin(a) * r, Math.cos(a) * r * .7 + .5 * t - 3 * t * t, .3 + s.throw * e * (.55 + .45 * hash(i + 4))); o.rotation.set(-Math.cos(a) * .4, Math.sin(a) * .5, t * 8); o.scale.setScalar(s.size * (1 - k * k)); o.updateMatrix(); bits.setMatrixAt(i, o.matrix); } bits.instanceMatrix.needsUpdate = true; };
}

// ---------- VENOM CLOUD ----------
// The poison is one skin over rolling lumps: drawn early and never written into the depth, so every enemy warning is painted on top of it.
const POISON = { vertexShader: `uniform float t,grow,off,R,H,beat;uniform vec2 slope;varying vec2 p;varying float up,edge;varying vec3 n,v;
    vec2 h2(vec2 c){return fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5);}
    float lumps(vec2 x,float s){vec2 c=floor(x),f=fract(x);float m=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 g=vec2(float(i),float(j)),o=h2(c+g+s);vec2 d=g+.5+.32*sin(t*(.8+o.y)+6.28*o)-f;float r=.62+.22*o.x,b=max(0.,1.-dot(d,d)/(r*r));m+=exp(13.*pow(b,.75)*(.55+.45*o.y));}return clamp((log(m)/13.-.17)*1.25,0.,1.);}
    float hill(vec2 x){float r=length(x)/max(.01,R*grow),w=.16*t;vec2 y=mat2(cos(w),-sin(w),sin(w),cos(w))*x;
      float wave=exp(-pow((r-beat*1.15)*5.,2.))*(1.-beat);return sqrt(max(0.,1.-pow(r,5.)))*(.10+.80*lumps(y*.95,0.)+.24*lumps(y*2.1+3.,7.)+.18*wave)*H*(1.-.55*off);}
    void main(){vec2 x=position.xz*R*grow;p=x;edge=length(position.xz);float a=hill(x),b=hill(x+vec2(.07,0.)),c=hill(x+vec2(0.,.07));up=a/H;
      vec4 q=modelViewMatrix*vec4(x.x,a+.05+dot(slope,x),x.y,1.);n=normalize(vec3(a-b,.07,a-c));v=normalize(cameraPosition-(modelMatrix*vec4(x.x,a,x.y,1.)).xyz);gl_Position=projectionMatrix*q;}`,
  fragmentShader: `uniform float t,off,alpha,beat,grow;uniform vec3 deep,mid,lime,pale;varying vec2 p;varying float up,edge;varying vec3 n,v;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    void main(){vec3 m=normalize(n);vec2 y=mat2(cos(.16*t),-sin(.16*t),sin(.16*t),cos(.16*t))*p;float w1=N(y*1.5+vec2(t*.3,-t*.2)),w2=N(y*3.1+w1*2.6),w3=N(y*vec2(6.5,6.)+w2*3.),w=w1*.40+w2*.38+w3*.22,k=dot(m,normalize(vec3(-.45,.75,-.30))),l=(k-.55)*.70+up*.62+(w-.5)*.75+.04;
      vec3 c=mix(deep,mid,smoothstep(.0,.30,l));c=mix(c,lime,smoothstep(.24,.62,l));c=mix(c,pale,smoothstep(.52,.92,l)*.9);
      float wave=exp(-pow((edge-beat*1.15)*6.,2.))*(1.-beat);c+=lime*wave*.30;
      float rim=1.-edge+(w-.5)*.34,a=smoothstep(.0,.14,rim);c=mix(c,mid,smoothstep(.22,.04,rim)*.45);
      a*=smoothstep(-.08,.22,.60+up*.45+(w-.5)*1.3-off*1.5)*mix(.72,1.,smoothstep(.1,.45,up));if(a<.01)discard;gl_FragColor=vec4(c,a*alpha);
      #include <colorspace_fragment>
    }` };
function venomVial(ctx) {
  const { group, s, origin, sparks } = ctx, R = s.radius; group.rotation.y = 0; const hand = handNear(s.from, origin), H = new T.Vector3(), a0 = new T.Vector3(); hand(H); H.sub(origin);
  const e = Math.min(1.2, R * .5), G = (x, z) => land.ground(origin.x + x, origin.z + z), steep = v => Math.max(-.35, Math.min(.35, v / (2 * e))), slope = new T.Vector2(steep(G(e, 0) - G(-e, 0)), steep(G(0, e) - G(0, -e)));
  const mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, side: T.DoubleSide, ...POISON, uniforms: { t: { value: hash(origin.x + origin.z) * 20 }, grow: { value: .01 }, off: { value: 0 }, alpha: { value: s.alpha }, R: { value: R }, H: { value: s.height }, beat: { value: 0 }, slope: { value: slope }, deep: { value: C(s.deep) }, mid: { value: C(s.mid) }, lime: { value: lit(s.lime) }, pale: { value: lit(s.pale) } } }), cloud = put(group, poisonNet(), mat, 1.4), u = mat.uniforms, seed = u.t.value;
  const pu = { alpha: { value: 1 }, hot: { value: 0 }, rim: { value: .7 }, glow: { value: C([.35, .8, .2]) } }, flask = put(group, vial(), paint(pu), 5), shards = put(group, splinter(), paint({ ...pu, alpha: { value: 1 }, glow: { value: C([.5, .45, .8]) } }), 5, s.shards), bubbles = put(group, bubble(), paint({ alpha: { value: .9 }, rim: { value: .9 }, glow: { value: lit([.45, .9, .15]) } }), 4.8, s.bubbles), flash = light(ctx, [.45, 1.0, .12]), o = new T.Object3D(); let broke = false;
  shards.instanceMatrix.setUsage(T.DynamicDrawUsage); bubbles.instanceMatrix.setUsage(T.DynamicDrawUsage);
  return (_, t) => {
    const f = t / s.flick, after = t - s.flick, off = sat((t - s.duration + s.fade) / s.fade); flask.visible = f < 1;
    if (f < 1) { a0.copy(H).multiplyScalar(1 - f); a0.y = H.y * (1 - f * f) + .8 * hump(f) + .15; flask.position.copy(a0); flask.rotation.set(-1.05 + f * .5, 0, .7 - f * 1.3); flask.scale.setScalar(s.flask); }
    if (after >= 0 && !broke) { broke = true; if (graphics.high) sparks(origin, s.burst); }
    cloud.visible = after >= 0; u.t.value = seed + t; u.grow.value = .12 + .88 * ease(after / s.grow); u.off.value = off; u.beat.value = after < .5 ? 0.99 : (t % s.every) / s.every; mat.uniforms.H.value = s.height * (1 + .5 * hump(after / .4));
    const g = sat(after / .8); shards.visible = after >= 0 && g < 1; if (shards.visible) { for (let i = 0; i < s.shards; i++) { const a = i / s.shards * TAU + hash(i) * .6, r = (.2 + 2.0 * (.45 + .55 * hash(i + 3))) * ease(after / .55), y = .3 + (3.4 + 2.2 * hash(i + 1)) * after - 9 * after * after; o.position.set(Math.sin(a) * r, Math.max(.35, y), Math.cos(a) * r); o.rotation.set(after * 11 + i, a, after * 7); o.scale.setScalar(s.shard * (.7 + .6 * hash(i + 6)) * (1 - g * g)); o.updateMatrix(); shards.setMatrixAt(i, o.matrix); } shards.instanceMatrix.needsUpdate = true; }
    bubbles.visible = after > .2; if (bubbles.visible) { for (let i = 0; i < s.bubbles; i++) { const T0 = 1.1 + .5 * hash(i), q = (after + hash(i + 2) * T0) / T0, n = Math.floor(q), k = q - n, a = hash(i * 7 + n * 3) * TAU, r = R * .82 * Math.sqrt(hash(i * 5 + n)), x = Math.sin(a) * r, z = Math.cos(a) * r; o.position.set(x, .25 + s.height * (.35 + 1.0 * k) + slope.x * x + slope.y * z, z); o.rotation.set(0, 0, 0); o.scale.setScalar(s.bubble * (.6 + .8 * hash(i + n)) * (k < .85 ? ease(k * 2.2) : 1 + (k - .85) * 3) * (k > .95 ? 0 : 1) * (1 - off)); o.updateMatrix(); bubbles.setMatrixAt(i, o.matrix); } bubbles.instanceMatrix.needsUpdate = true; }
    flash(2 + 3.2 * ease(after / .25), after >= 0 ? .75 * Math.exp(-after * 8) : 0, 0, .6, 0);
  };
}
// the hand of the hero who stands at `from`; without one the vial falls from above
function handNear(from, origin) { if (!from) return out => out.set(origin.x, origin.y + 2.6, origin.z + 2); return handAt(new T.Vector3(from[0], land.ground(from[0], from[1]), from[1])); }

export const skillFx = { boneCage, boneBurst, boneThrow, vineWhip, vineCoil, wolfRun, pawStamp, longShot, punchThrough, venomVial };
