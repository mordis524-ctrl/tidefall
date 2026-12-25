// SKILL EFFECTS that match the marble buttons (switch `skillEffects` in js/data/newLooks.js): Bone Armor, Bone Rush, Briar Lash.
// Drawing only, no rules. Colors, sizes and times: js/data/animationsSkills.js. The models: js/fx/skillShapes.js.
// Everything that moves is worked out on the graphics card: one draw per model, no new geometry during a fight.
import * as T from 'three';
import { graphics } from '../graphics/preferences.js';
import { lightNow } from './ultimates.js';   // lands that glow by themselves hold bright colors back
import { VINE, boneSpear, looseBone, ribCage, vine } from './skillShapes.js';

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

export const skillFx = { boneCage, boneBurst, boneThrow, vineWhip, vineCoil };
