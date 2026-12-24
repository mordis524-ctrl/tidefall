// THE LIGHTHOUSE CRAB. Entrance: an old broken lighthouse on a beach at night, its lamp out. The lamp flickers, once, twice, and stays. The
// sand around the tower trembles and runs off, and the lighthouse stands up, because somebody lives in it. Death: two steps that don't
// hold him, one last time up toward his own light, then his legs slide apart and the tower leans. The lamp goes around once more, over
// you and out to sea, and is dark.
// Everything seen is his real body.   Tools: `S` in js/boss/entrance.js. Times in seconds (clips `rise` and `fall` in tools/blender-kit/boss_moves.py), metres.
import { crabInk, crabSkin as skin } from '../../fx/crabSkin.js';
import { NOISE } from '../../fx/lookKit.js';
import { CRAB_LOOK, CRAB_UNIT } from '../../data/lighthouseCrab.js';

const DEEP = 1.05 * CRAB_UNIT, SAND = [.95, .82, .84];   // DEEP = how far he stands in the sand while he is only a lighthouse
// the hill of sand around the foot of the tower. It cracks open when he gets up and slides away
function hill(S) {
  const T = S.THREE, L = CRAB_LOOK.sand, g = new T.SphereGeometry(1, 60, 14, 0, 6.2832, 0, 1.5708), p = g.attributes.position, c = new Float32Array(p.count * 3), col = new T.Color(), a = new T.Color(L.light), b = new T.Color(L.mid), d = new T.Color(L.dark);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.atan2(x, z), k = 1 + .09 * Math.sin(q * 3 + 1) + .05 * Math.sin(q * 8) + .03 * Math.sin(q * 17), r = Math.hypot(x, z); p.setXYZ(i, x * k, y * (.80 + .16 * Math.sin(q * 5 + r * 4)) + .03 * Math.sin(q * 23 + r * 19), z * k); col.copy(d).lerp(b, y * 2.4).lerp(a, Math.max(0, y - .32) * 1.5 + (Math.sin(q * 13 + r * 21) > .55 ? .22 : 0)); col.toArray(c, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeVertexNormals(); const m = S.add(new T.Mesh(g, new T.MeshToonMaterial({ vertexColors: true, transparent: true }))); m.receiveShadow = true; return m;
}
// sand that runs off the balcony, the claws and the roof: heavy clumps that break up as they fall, veils of fine sand between them, and dust that
// rolls away over the ground where they land. All of it one draw of painted cards that face the camera.
function runs(S, n = 190) {
  const T = S.THREE, g = new T.InstancedBufferGeometry(), card = new T.PlaneGeometry(2, 2), L = CRAB_LOOK.sand, seed = new Float32Array(n * 2), col = h => ({ value: new T.Color(h).multiplyScalar(.86) });
  g.index = card.index; g.setAttribute('position', card.attributes.position); g.instanceCount = n; for (let i = 0; i < n; i++) seed.set([i, i % 10 < 5 ? 0 : i % 10 < 8 ? 1 : 2], i * 2); g.setAttribute('seed', new T.InstancedBufferAttribute(seed, 2));
  const U = { t: { value: 0 }, on: { value: 0 }, high: { value: 4 }, at: { value: new T.Vector3(S.at.x - Math.sin(S.toHero()) * .7, S.y0, S.at.z - Math.cos(S.toHero()) * .7) }, front: { value: S.toHero() }, light: col(L.light), mid: col(L.mid), dark: col(L.dark) };
  const m = S.add(new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
    vertexShader: `attribute vec2 seed; uniform float t,on,high,front; uniform vec3 at; varying vec2 q; varying float kind,a,id; ${NOISE}
      void main(){ q=position.xy; id=seed.x; kind=seed.y; float r1=h(vec2(id,1.)), r2=h(vec2(id,2.)), r3=h(vec2(id,3.)), s1=floor(r1*9.)/9.*6.283+.25*r2, u=fract(t*(kind>1.5?.62:1.05)+r3); vec3 p; vec2 z;
        if(kind<1.5){ float r=.75+1.15*r2, y=high*(.38+.44*r1)-4.6*u*u-.35*u; p=vec3(sin(s1)*(r+.4*u),max(y,.05),cos(s1)*(r+.4*u)); a=step(.05,y)*smoothstep(0.,.08,u); float big=.07+.13*r2; z=kind<.5?vec2(big)*(1.-.35*u):vec2(.17+.12*r2,.55+.75*r1)*(.6+u); }
        else { float r=1.3+2.6*(1.-(1.-u)*(1.-u)); p=vec3(sin(s1)*r,.18+.55*u*r2,cos(s1)*r); z=vec2(.55+.75*u)*(.8+.5*r1); a=(1.-u)*smoothstep(0.,.12,u); }
        a*=smoothstep(r2*.6,r2*.6+.4,on); if(kind<1.5&&cos(s1-front)>.55) a=0.; if(a<.01) p.y=-50.; float sp=kind<.5?u*5.*(r1-.5)+id:0.; vec2 w=q*z; w=vec2(w.x*cos(sp)-w.y*sin(sp),w.x*sin(sp)+w.y*cos(sp)); vec4 mv=viewMatrix*vec4(at+p,1.); mv.xy+=w; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec2 q; varying float kind,a,id; uniform vec3 light,mid,dark; ${NOISE}
      void main(){ float r=length(q), k=n(q*1.9+id*3.1), f=n(q*5.+id*1.7), up=q.y*.55-q.x*.35+.6*(k-.5); vec3 c; float o;
        if(kind<.5){ if(r+.55*(k-.5)>.78) discard; c=mix(dark,mid,smoothstep(-.35,.10,up)); c=mix(c,light,smoothstep(.15,.45,up)); o=1.; }
        else if(kind<1.5){ float x=abs(q.x)+.5*(n(vec2(q.x*3.+id,q.y*3.5))-.5); o=smoothstep(.95,.1,x)*smoothstep(1.,.2,abs(q.y))*(.35+.55*f)*.62; c=mix(mid,light,.35+.5*f); }
        else { float b=r+.50*(k-.5)+.2*(f-.5); o=smoothstep(.95,.35,b)*.55; c=mix(mix(dark,mid,.45),light,smoothstep(-.3,.6,up)); }
        o*=a; if(o<.01) discard; gl_FragColor=vec4(c,o);
        #include <colorspace_fragment>
      }` }))); m.frustumCulled = false; m.renderOrder = 4;
  return (t, from, to, top) => { U.t.value = t; U.high.value = top; U.on.value = t > from && t < to ? Math.min(1, (t - from) * 3, (to - t) * 1.6) : 0; m.visible = U.on.value > 0; };
}
// Bones an act bends by itself, on top of the clip and of crabPose. Everything is put back before the next pose: three.js writes a bone only when its clip moves it
function bent(S) {
  const was = new Map(), q = new S.THREE.Quaternion(), e = new S.THREE.Euler();
  const keep = n => { const o = S.bone(n); if (o && !was.has(o)) was.set(o, o.quaternion.clone()); return o; };
  return { back() { for (const [o, q] of was) o.quaternion.copy(q); was.clear(); }, keep, to(n, x, y, z, k) { if (k <= 0) return; const o = keep(n); if (o) o.quaternion.slerp(q.setFromEuler(e.set(x, y, z)), Math.min(1, k)); } };
}

export function enter(S) {
  const { THREE, sat, smooth, ease } = S, yaw = S.toHero(), c = Math.cos(yaw), s = Math.sin(yaw), at = (side, out) => [side * c + out * s, -side * s + out * c], cam = (side, up, out, ls, lu, lo) => { const [x, z] = at(side, out), [a, b] = at(ls, lo); return [[x, up, z], [a, lu, b]]; };
  crabInk(S.e.mdl?.body);   // here, so that his ink line with the window in it is drawn once under the loading screen too
  const mound = hill(S), sand = runs(S), pose = bent(S), puff = (n, y = .3) => S.burst(S.at.x, S.y0 + y, S.at.z, new THREE.Color(...SAND), n); if (S.first) S.cue('rise', 4.3); else S.cue('riseLate');
  return {
    camera: [
      // it stands well to one side: the hero looks at him from the front, and must not stand in the picture
      [0, ...cam(7.4, .75, 6.6, -.4, 2.6, 0)], [1.25, ...cam(6.0, .95, 5.4, -.2, 2.9, 0)],
      [1.8, ...cam(5.9, 1.0, 5.4, -.1, 2.7, 0)], [2.8, ...cam(8.0, 1.2, 6.6, 0, 2.4, 0)], [3.5, ...cam(8.4, 1.2, 6.9, 0, 2.3, 0)],
      [4.2, ...cam(10.2, 1.1, 8.2, .9, 1.75, -1.2)], [4.45, ...cam(10.7, 1.0, 8.6, 1.0, 1.45, -1.4)], [6, ...cam(11.2, 1.1, 8.9, 1.0, 1.45, -1.4)],   // far enough that he stands over his name
    ],
    events: [
      [.34, () => S.sfx('lampFlick')], [.80, () => S.sfx('lampFlick')], [1.22, () => { S.sfx('lampOn'); }], [1.34, () => { S.sfx('towerTurn'); S.shake(.10); puff(8); }], [1.50, () => S.sfx('sandRun')], [1.62, () => { S.sfx('towerTurn'); S.shake(.16); puff(20); }],
      [2.02, () => { S.sfx('crabRise'); S.shake(.34); puff(40, .5); }], [2.35, () => puff(30, 1.2)], [2.72, () => { S.sfx('crabThud'); S.shake(.3); puff(26); }], [3.3, () => { S.sfx('sandRun'); puff(24, 2.6); }], [3.62, () => { S.sfx('sandRun'); puff(18, 3); }],
      [4.24, () => { S.sfx('crabRoar'); S.shake(.4); skin.flash(1); }],
    ],
    update(t) {
      pose.back();
      // wait, is that lighthouse moving? It looks out to sea, and turns to you: a jolt, nothing, another jolt
      const turn = -.95 * (1 - .40 * smooth((t - 1.34) / .11) - .60 * smooth((t - 1.62) / .20));
      const up = smooth((t - 1.98) / .72), open = smooth((t - 1.95) / 1.0); S.light(.60 + .40 * smooth((t - 3.6) / 1.4));
      S.put(0, 0, -DEEP * (1 - up) + (t > 1.5 && t < 2.6 ? .025 * Math.sin(t * 47) : 0), yaw + turn);
      // out, a spark, out, a spark, and then it holds
      const blip = (a, l, k) => t > a && t < a + l ? k * (S.still() ? .7 : .65 + .35 * Math.sin(t * 60)) : 0; skin.force(t < 1.2 ? Math.max(blip(.34, .13, .55), blip(.52, .06, .3), blip(.80, .22, .75)) : t < 4.2 ? .25 + .65 * ease((t - 1.2) / .5) : 1.25 - .4 * smooth((t - 4.4) / 1));
      mound.position.set(S.at.x, S.y0 - .06 - .75 * open, S.at.z); const w = 2.5 + 1.5 * open; mound.scale.set(w, 1.05 * (1 - .55 * open), w); mound.material.opacity = 1 - smooth((t - 2.7) / 1.0); mound.visible = t < 3.75; mound.rotation.y = .02 * Math.sin(t * 50) * sat((t - 1.3) * 3) * (1 - open);
      sand(t, 1.36, 3.95, 3.4 + 2.2 * up);
    },
    // while he heaves himself up his small claw stays low and out of the way: under the roof two sleepy eyes come out and look at you
    after(t) {
      const low = smooth((t - 2.02) / .22) * (1 - smooth((t - 3.15) / .4)), f = [Math.sin(yaw), Math.cos(yaw)], l = [Math.cos(yaw), -Math.sin(yaw)]; if (low > 0) { for (const n of ['arm1L', 'arm2L', 'clawL']) pose.keep(n); S.aim('arm1L', 'arm2L', l[0] * .9 + f[0] * .2, -.35, l[1] * .9 + f[1] * .2, low); S.aim('arm2L', 'clawL', l[0] * .8 + f[0] * .5, -.45, l[1] * .8 + f[1] * .5, low); S.aim('clawL', 'fingL', l[0] * .5 + f[0] * .8, -.5, l[1] * .5 + f[1] * .8, low); }
      const look = smooth((t - 2.08) / .26) * (1 - smooth((t - 3.2) / .3)); pose.to('eyeL', -.10, .12, 0, look); pose.to('eyeR', -.10, -.12, 0, smooth((t - 2.2) / .24) * (1 - smooth((t - 3.2) / .3))); const lid = .42 - .55 * smooth((t - 2.5) / .3) + .8 * Math.max(0, 1 - Math.abs(t - 2.95) / .10); pose.to('lidL', lid, -.12, 0, look); pose.to('lidR', lid, .12, 0, look);
    },
    end() { pose.back(); skin.force(null); S.put(0, 0, 0, yaw); S.cue(null); },
  };
}

// the last light of the lamp: one long beam that goes around, over whoever looks and out to sea. (from, direction, how bright)
function sweep(S) {
  const T = S.THREE, L = CRAB_LOOK.beam, pos = [], idx = []; for (let i = 0; i <= 32; i++) for (let w = 0; w <= 8; w++) pos.push(i / 32, w / 8, 0); for (let i = 0; i < 32; i++) for (let w = 0; w < 8; w++) { const a = i * 9 + w; idx.push(a, a + 1, a + 9, a + 1, a + 10, a + 9); } for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) pos.push(x, y, 1); idx.push(297, 298, 299, 298, 300, 299);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const U = { t: { value: 0 }, on: { value: 0 }, A: { value: new T.Vector3() }, D: { value: new T.Vector3(0, 0, 1) }, body: { value: new T.Color(...L.body) }, core: { value: new T.Color(...L.core) } };
  const m = S.add(new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, toneMapped: false, blending: T.AdditiveBlending, uniforms: U,
    vertexShader: `uniform vec3 A,D; varying vec2 q; varying float id,face; void main(){ q=position.xy; id=position.z; vec3 to=normalize(cameraPosition-A); face=max(0.,dot(normalize(D),to)); if(id<.5){ float u=q.x*q.x*.9+q.x*.1; vec3 p=A+D*34.*u, s=cross(D,cameraPosition-p); p+=normalize(s+vec3(0.,.001,0.))*(q.y*2.-1.)*mix(.22,6.2,u); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }
        else { vec4 v=viewMatrix*vec4(A+to*.9,1.); v.xy+=(q*2.-1.)*(1.5+8.*pow(face,14.)); gl_Position=projectionMatrix*v; } }`,
    fragmentShader: `varying vec2 q; varying float id,face; uniform float t,on; uniform vec3 body,core; ${NOISE} void main(){ vec3 c; float a; if(id<.5){ float s=abs(q.y*2.-1.), dust=n(vec2(q.x*3.-t*.6,q.y*4.))*.6+n(vec2(q.x*7.-t*1.1,q.y*9.))*.4; a=smoothstep(1.,.25,s)*(1.-smoothstep(.45,1.,q.x))*(.45+.7*dust)*.50*smoothstep(0.,.03,q.x)*(1.-smoothstep(.93,.995,face)); c=mix(body*vec3(1.,.74,.42),core*vec3(1.,.82,.52),smoothstep(.6,.1,s)*(1.-q.x)); }
        else { vec2 p=q*2.-1.; float r=length(p), g=atan(p.x,p.y); a=pow(max(0.,1.-r),2.6)*(.16+.50*pow(face,14.))+pow(max(0.,1.-r),2.)*pow(.5+.5*cos(g*6.+.5),8.)*.14; c=mix(body,core,smoothstep(.5,.0,r)); }
        a*=on; if(a<.004) discard; gl_FragColor=vec4(c*a,1.);
        #include <colorspace_fragment>
      }` }))); m.frustumCulled = false; m.renderOrder = 7;
  return (from, x, y, z, on, t) => { m.visible = on > .003; U.on.value = on; U.t.value = t; U.A.value.copy(from); U.D.value.set(x, y, z).normalize(); };
}

export function die(S) {
  const { THREE, smooth, ease, e } = S, yaw = S.toHero(), c = Math.cos(yaw), s = Math.sin(yaw), at = (side, out) => [side * c + out * s, -side * s + out * c], cam = (side, up, out, ls, lu, lo) => { const [x, z] = at(side, out), [a, b] = at(ls, lo); return [[x, up, z], [a, lu, b]]; };
  const sand = runs(S, 150), pose = bent(S), last = sweep(S), lampAt = new THREE.Vector3(), puff = (n, y = .3, k = SAND) => S.burst(S.at.x, S.y0 + y, S.at.z, new THREE.Color(...k), n), hot = [1.4, .7, .2]; S.cue('fall', 7);
  return {
    camera: [
      [0, ...cam(8.4, 1.9, 7.0, 0, 2.7, 0)], [1.1, ...cam(7.6, 1.7, 6.6, 0, 2.6, 0)], [1.9, ...cam(6.8, 1.2, 6.2, 0, 3.0, 0)], [2.2, ...cam(6.8, 1.15, 6.2, 0, 3.1, 0)],
      [2.65, ...cam(7.0, 1.1, 6.6, -.2, 2.2, 0)], [4.2, ...cam(6.6, 1.0, 6.4, -.2, 2.0, 0)], [5.6, ...cam(6.1, .95, 6.2, -.2, 2.0, 0)], [7.2, ...cam(5.8, .95, 6.1, -.2, 2.0, 0)],   // the last picture still has all of him in it: tower, lamp, closed eyes, open claw
    ],
    events: [
      [.02, () => { S.sfx('crabHurt'); S.shake(.35); puff(26, 3, hot); }], [.56, () => { S.sfx('crabThud'); S.shake(.22); puff(16); }], [1.02, () => { S.sfx('crabThud'); S.shake(.22); puff(16); }], [1.1, () => puff(16, 4, hot)],
      [1.75, () => S.sfx('lampDraw')], [2.05, () => S.sfx('crabRoar')], [2.5, () => { S.sfx('towerFall'); S.shake(.6); puff(46, .4); puff(26, 3.4, hot); }], [2.72, () => { S.sfx('towerCrack'); S.shake(.25); puff(18, .3); }], [3.3, () => S.sfx('sandRun')], [3.9, () => S.sfx('lampFlick')], [4.3, () => S.sfx('lampFlick')], [4.55, () => S.sfx('lampDraw')], [4.95, () => S.sfx('beamOn')], [6.55, () => S.sfx('lampDie')],
    ],
    update(t) {
      pose.back(); if (e.sm?.cur?.name === 'fall') e.sm.cur.a.time = Math.min(e.sm.cur.a.time, 6.8);   // the clip is over a moment before the scene: he must not get up again
      S.put(0, 0, 0, yaw); S.light(1 - .34 * smooth((t - 2.6) / 1.8) - .34 * smooth((t - 6.5) / .55)); sand(t, 2.5, 4.3, 4.4);
      // the lamp gutters, gathers all that is left in it, goes around once more, and is dark
      const f = S.still() ? 1 : .72 + .28 * Math.sin(t * 34) * Math.sin(t * 7.3 + 1), one = smooth((t - 4.55) / .4) * (1 - smooth((t - 6.45) / .6));
      skin.dim(.46 * smooth((t - 3.8) / .8) + .32 * smooth((t - 6.45) / .5)); skin.force(t < 1.7 ? .75 * f : t < 2.4 ? .75 + .75 * ease((t - 1.7) / .45) : Math.max(.04, (1.5 - 1.08 * smooth((t - 2.45) / .5) - (t > 3 ? .36 * (1 - f) : 0)) * (1 - smooth((t - 4.2) / .3)), .72 * one));
    },
    after(t) {
      const b = S.bone('lamp'); if (b) b.getWorldPosition(lampAt); const on = smooth((t - 4.8) / .25) * (1 - smooth((t - 6.6) / .45)), phi = 2.3 - 3.75 * smooth((t - 4.75) / 2.1), [x, z] = at(Math.sin(phi), Math.cos(phi)); last(lampAt, x, .10 + .05 * Math.cos(phi), z, on * (S.still() ? .5 : 1), t);
      // his lids sink like those of somebody who falls asleep, the outer corners first. They never quite shut: one still sees where he looks
      const k = smooth((t - 2.9) / .5); if (k > 0) { const lid = .72 - .40 * smooth((t - 4.6) / .4) + .36 * smooth((t - 5.6) / 1.1); pose.to('lidL', lid, .30, 0, k); pose.to('lidR', lid, -.30, 0, k); pose.to('eyeL', .10 - .16 * smooth((t - 5.6) / 1), .22, 0, k); pose.to('eyeR', .10 - .16 * smooth((t - 5.6) / 1), .10, 0, k); }
    },
    end() { pose.back(); skin.dim(null); skin.force(null); e.g.visible = false; e.lift = 0; },
  };
}
