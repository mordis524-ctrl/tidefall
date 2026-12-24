// THE LIGHT OF THE LIGHTHOUSE CRAB, all of it drawn here:
//   beams    lanes of light on the ground around him, with a hot edge where it hurts, and the shadows the pearl shells throw into them (one draw);
//            the same beams in the air near his lamp (one draw)
//   dark     the beach goes dark. The heroes and his lamp stay lit, and the floor never goes under about a fifth of its light
//   halo     the glow around his lamp; from phase 2 shafts of light out of the holes of his tower, and sparks
// Rules live in js/boss/lighthouseCrab.js (`light.set`), numbers in js/data/lighthouseCrab.js. Looks only.
import * as THREE from 'three';
import { NOISE } from '../fx/lookKit.js';
import { CRAB_LOOK as LOOK, CRAB_WOUND, CRAB_KIT } from '../data/lighthouseCrab.js';
import { crabSkin } from '../fx/crabSkin.js';

const MAX = 5, W = CRAB_KIT.W, col = a => ({ value: new THREE.Color(...a) }), v = new THREE.Vector3(), q = new THREE.Object3D(), OUT = `\n#include <colorspace_fragment>\n`;
const CORE = LOOK.beam, vec4s = n => Array.from({ length: n }, () => new THREE.Vector4());
export function crabLight({ scene, camera, groundY }) {
  let built = null, t = 0, dark = 0, darkTo = 0, darkSpeed = 1; const lampAt = new THREE.Vector3(0, -99, 0);
  // beams[i] = { ang, lit 0..1, aim 0..1 (the warning, how full it is), reach }
  const beams = Array.from({ length: MAX }, () => ({ ang: 0, lit: 0, aim: 0, reach: W.lengthM }));

  function build() {
    if (built) return built;
    const R = W.lengthM + .5, U = { t: { value: 0 }, b: { value: vec4s(MAX) }, s: { value: vec4s(6) }, body: col(CORE.body), core: col(CORE.core), hot: col(CORE.hot), ink: col(CORE.ink), near: { value: W.near }, widen: { value: W.widen }, len: { value: W.lengthM }, wound: crabSkin.colors.crabWound, power: { value: 1 }, glow: crabSkin.colors.crabLight };
    // ---------- on the ground ----------
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: U,
      vertexShader: 'varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 p; uniform float t,near,widen,len; uniform vec4 b[${MAX}],s[6]; uniform vec3 body,core,hot,ink,glow; uniform float wound,power; ${NOISE}
        void main(){
          float r=length(p); if(r>len) discard; vec3 c=body; float a=0.;
          // from phase 2 on the light that breaks out of his tower lies on the sand around him, in patches like light through a broken wall
          if(wound>.01){ float g=atan(p.x,p.y), gap=smoothstep(.36,.66,n(vec2(g*2.3+t*.10,1.7))*.62+n(vec2(g*5.-t*.17,4.))*.38), far=(2.6+3.2*wound)*(.62+.5*gap); float pool=smoothstep(far,far*.18,r)*(.42+.58*gap)*(.92+.08*sin(t*11.)*wound); c=mix(glow*.82,body*.9,smoothstep(far*.6,.8,r)*.35); a=pool*(.44+.46*wound)*power; }
          // the shadows of the shells, the same as in the rules
          float sh=0.; for(int i=0;i<6;i++){ if(s[i].w<.5) continue; float u=dot(s[i].xy,p)/max(dot(p,p),.01); if(u>.04&&u<1.){ float d=length(s[i].xy-p*u); sh=max(sh,smoothstep(s[i].z+.06,s[i].z-.16,d+.10*(n(p*2.)-.5))); } }
          for(int i=0;i<${MAX};i++){
            float lit=b[i].z, aim=b[i].w; if(lit<.004&&aim<.004) continue; vec2 dir=b[i].xy; float along=dot(p,dir); if(along<0.) continue; float x=p.x*dir.y-p.y*dir.x, hw=near+widen*along;
            float d=abs(x)/hw+.13*(n(vec2(along*.9-t*.7,x*1.4+float(i)*7.))-.5), ends=smoothstep(len,len-3.2,along)*smoothstep(.7,1.9,r);
            if(aim>.004){   // before it is lit: a dim lane that fills from him outward, its two edges run ahead
              float in_=smoothstep(1.02,.92,d), run=smoothstep(.10,.32,abs(fract(along*.42-t*1.3+abs(x)*.35)-.5)), e=smoothstep(.72,.90,d)*in_, fill=smoothstep(aim*len+.2,aim*len-1.6,along);
              float k=ends*aim_(aim); c=mix(c,ink,in_*k*(1.-lit)*step(a,.01)); a=max(a,in_*.34*k); c=mix(c,mix(body*.8,hot,.45),fill*in_*k*.75); a=max(a,fill*in_*.42*k*(.6+.4*run)); c=mix(c,hot,e*k*(.35+.65*run)); a=max(a,e*k*(.30+.62*run)); }
            if(lit>.004){
              float L=lit*ends*(1.-sh), in_=smoothstep(1.02,.93,d), grain=n(vec2(along*1.7-t*2.4,x*5.5)), wave=n(vec2(along*.55-t*1.1,x*1.6+9.)), ripple=smoothstep(.55,.80,n(vec2(along*2.6+wave*2.,x*1.1)));
              vec3 li=mix(body,core,smoothstep(.95,.15,d)*(.45+.55*wave)); li=mix(li,core*1.08,ripple*.45*smoothstep(.9,.3,d)); li=mix(li,body*.72,smoothstep(.52,.28,wave)*.45*smoothstep(.95,.4,d)); float rim=smoothstep(.66,.86,d+.10*(grain-.5));
              li=mix(li,hot,rim*.94); float A=in_*L*mix(.60+.18*grain+.10*ripple,.96,rim); c=mix(c,li,step(.001,A)*clamp(A*2.4,0.,1.)); a=max(a,A);
              float glow=exp(-max(0.,d-1.)*2.6)*(1.-in_)*L*.34; c=mix(c,hot*.8,step(a,glow)); a=max(a,glow);
              // where a shell takes the light away: a cool shade with a clear border
              float cut=in_*lit*ends*sh; c=mix(c,vec3(.02,.035,.12),smoothstep(.15,.6,sh)*in_*ends); a=mix(a,cut*.40,smoothstep(.15,.6,sh)*in_*ends); }
          }
          if(a<.006) discard; gl_FragColor=vec4(c,clamp(a,0.,.97));${OUT}
        }`.replace('void main(){', 'float aim_(float k){ return smoothstep(0.,.08,k); }\n void main(){') }));
    floor.renderOrder = 2; floor.frustumCulled = false;
    // ---------- in the air: a thin veil from the lamp down to the whole lane, so that lamp and lane are one thing. Two sheets: one stands over
    // the middle of the lane, one lies on its slant (for a beam that points at the camera) ----------
    const nu = 7, nv = 9, pos = [], idx = []; for (let k = 0; k < MAX; k++) for (let h = 0; h < 2; h++) { const o = pos.length / 3; for (let j = 0; j <= nu; j++) for (let i = 0; i <= nv; i++) pos.push(j / nu, i / nv, k + h * 10); for (let j = 0; j < nu; j++) for (let i = 0; i < nv; i++) { const a = o + j * (nv + 1) + i, c = a + nv + 1; idx.push(a, c, a + 1, c, c + 1, a + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const A = { t: U.t, b: U.b, body: U.body, core: U.core, lamp: { value: new THREE.Vector3() }, reach: { value: new Array(MAX).fill(W.lengthM) }, base: { value: 0 }, near: U.near, widen: U.widen };
    const air = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending, uniforms: A,
      vertexShader: `uniform vec4 b[${MAX}]; uniform vec3 lamp; uniform float reach[${MAX}],base,near,widen; varying float u,v,lit,flat_; void main(){ flat_=step(9.,position.z); int i=int(position.z-flat_*10.+.5); vec4 B=b[i]; u=position.x; v=position.y; lit=B.z; vec3 dir=vec3(B.x,0.,B.y), side=vec3(B.y,0.,-B.x); float far=min(reach[i],13.), al=mix(1.6,far,v); vec3 end=vec3(lamp.x,base+.15,lamp.z)+dir*mix(al,far,flat_)+side*(v*2.-1.)*flat_*(near+widen*far); vec3 p=mix(lamp,end,u); if(lit<.01) p=vec3(0.,-99.,0.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying float u,v,lit,flat_; uniform float t; uniform vec3 body,core; ${NOISE} void main(){ float m=n(vec2(v*5.+t*.15,u*3.-t*1.3))*.6+n(vec2(v*13.-t*.3,u*7.-t*2.2))*.4, side=mix(smoothstep(1.,.55,v)*smoothstep(-.1,.25,v),smoothstep(1.,.35,abs(v*2.-1.)),flat_); float a=lit*side*(pow(1.-u,1.5)*.62+.10*(1.-u))*(.45+.75*m)*mix(1.,.72,flat_)*smoothstep(.02,.10,u); gl_FragColor=vec4(mix(body,core,pow(1.-u,2.)*.7)*clamp(a,0.,.62)*.62,1.);${OUT}} ` }));
    air.frustumCulled = false; air.renderOrder = 6;
    // ---------- the dark ----------
    const D = { k: { value: 0 }, wash: col(LOOK.dark), at: { value: vec4s(5) }, aspect: { value: 1 } };
    const night = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: D,
      vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `varying vec2 q; uniform float k,aspect; uniform vec3 wash; uniform vec4 at[5]; void main(){ float open=0.; for(int i=0;i<5;i++){ if(at[i].w<.01) continue; vec2 d=(q-at[i].xy)*vec2(aspect,1.); d.y*=1.15; open=max(open,at[i].w*smoothstep(at[i].z,at[i].z*(i==4?.62:.18),length(d))); } gl_FragColor=vec4(wash,k*(1.-open));${OUT}}` }));
    night.frustumCulled = false; night.renderOrder = -100;
    // ---------- around him ----------
    const bill = (r, body, order, near = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { t: U.t, w: { value: 0 }, p: { value: 1 }, heart: crabSkin.colors.crabHeart, light: crabSkin.colors.crabLight },
        vertexShader: 'varying vec2 q; void main(){ q=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: `varying vec2 q; uniform float t,w,p; uniform vec3 heart,light; ${NOISE} void main(){ float r=length(q), g=atan(q.x,q.y), a=0.; vec3 c=light; ${body} if(a<.01) discard; gl_FragColor=vec4(c,clamp(a,0.,.95));${OUT}}` }));
      m.onBeforeRender = (rr, sc, cam) => { m.quaternion.copy(cam.quaternion); m.updateMatrixWorld(); if (near) { v.copy(m.position).sub(cam.position).setLength(near); const e = m.matrixWorld.elements; e[12] += v.x; e[13] += v.y; e[14] += v.z; } m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); }; m.frustumCulled = false; m.renderOrder = order; return m; };
    // the lamp: a small heart, a painted glow, a few soft rays that turn slowly
    const halo = bill(2.2, `float ray=pow(.5+.5*cos(g*5.+t*.35+.8*sin(t*.5)),3.)*.6+pow(.5+.5*cos(g*8.-t*.5),5.)*.4, soft=pow(max(0.,1.-r),2.2); float hrt=smoothstep(.17,.10,r+.012*sin(g*6.+t*2.)); c=mix(light,heart,smoothstep(.42,.10,r)); a=p*(soft*(.60+.34*ray)+hrt*.55); a*=1.-.5*hrt*(1.-p);`, 7, -1.1);
    // light out of the holes and cracks of the tower, behind him
    const pour = bill(1, `float ray=n(vec2(g*2.2+3.,t*.25))*.55+n(vec2(g*6.-t*.2,t*.4))*.45, len=mix(.45,1.,ray); float shaft=smoothstep(.42,.70,ray)*smoothstep(len,len*.2,r)*smoothstep(.08,.26,r), glow=pow(max(0.,1.-r*1.12),1.5); c=mix(light,heart,clamp(shaft*.35+glow*.35,0.,1.)); a=w*min(1.,p)*(shaft*.62+glow*.60)*(.93+.07*sin(t*9.));`, -.4, 1.2);
    const N = CRAB_WOUND.embers[2], embers = new THREE.InstancedMesh(new THREE.SphereGeometry(.036, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, .55, .10), transparent: true, opacity: .95, depthWrite: false, toneMapped: false }), N); embers.frustumCulled = false; embers.renderOrder = 6;
    const all = [floor, air, night, halo, pour, embers]; for (const m of all) { m.visible = false; m.userData.painted = true; scene.add(m); }
    return built = { floor, air, night, halo, pour, embers, U, A, D, all, bits: Array.from({ length: N }, (_, i) => ({ i, t: i / N * 1.4, x: 0, y: 0, z: 0, vx: 0, vz: 0, on: false })) };
  }

  const lampPos = e => { const b = e?.mdl?.body.getObjectByName('lamp'); if (b) b.getWorldPosition(lampAt); return lampAt; };
  // e = him, props = the shells, heroes = the places that stay lit in the dark
  function update(dt, e, props, heroes = []) {
    t += dt; dark += Math.sign(darkTo - dark) * Math.min(Math.abs(darkTo - dark), darkSpeed * dt); const on = !!e && e.g.visible !== false; if (!on && !built) return; const B = build(), { floor, air, night, halo, pour, embers, U, A, D } = B; U.t.value = t % 600;
    if (!on) { for (const m of B.all) m.visible = false; if (dark > .003) { night.visible = true; D.k.value = dark; } return; }
    const p = e.g.position, y = groundY(p.x, p.z), lit = beams.some(b => b.lit > .004), warn = beams.some(b => b.aim > .004); lampPos(e);
    const pw = crabSkin.level, w = crabSkin.open; U.power.value = Math.min(1.1, pw); floor.visible = lit || warn || w > .02 && pw > .05; air.visible = lit; floor.position.set(p.x, y + .11, p.z); beams.forEach((b, i) => { U.b.value[i].set(Math.sin(b.ang), Math.cos(b.ang), b.lit, b.aim); A.reach.value[i] = b.reach; }); A.lamp.value.copy(lampAt); A.base.value = y;
    for (let i = 0; i < 6; i++) { const s = props.list[i]; if (s && !s.gone) U.s.value[i].set(s.x - p.x, s.z - p.z, s.r, 1); else U.s.value[i].w = 0; }
    halo.visible = pw > .04; halo.position.copy(lampAt); halo.material.uniforms.p.value = Math.min(1.15, pw); halo.scale.setScalar(.72 + .34 * pw + .55 * w);
    pour.visible = w > .02 && !e.dying; if (pour.visible) { const o = e.mdl?.body.getObjectByName('shell'); if (o) { o.getWorldPosition(pour.position); pour.position.y += 1.5; pour.position.lerp(lampAt, .35); } pour.material.uniforms.w.value = Math.min(1, .35 + w * .75) * Math.min(1, w * 6); pour.material.uniforms.p.value = pw; pour.scale.setScalar(CRAB_WOUND.shine[1] + (CRAB_WOUND.shine[2] - CRAB_WOUND.shine[1]) * Math.max(0, (w - .55) / .45)); }
    // sparks fly up out of the broken dome
    const live = pw < .3 ? 0 : Math.round(w <= .55 ? CRAB_WOUND.embers[1] * w / .55 : CRAB_WOUND.embers[1] + (CRAB_WOUND.embers[2] - CRAB_WOUND.embers[1]) * (w - .55) / .45); embers.visible = live > 0;
    if (live) { for (const d of B.bits) { d.t += dt; if (d.t > 1.4 || !d.on) { d.on = d.i < live; d.t %= 1.4; const a = d.i * 2.4 + t; d.x = lampAt.x + Math.sin(a) * .35; d.y = lampAt.y + .35; d.z = lampAt.z + Math.cos(a) * .35; d.vx = Math.sin(a * 1.7) * .9; d.vz = Math.cos(a * 1.3) * .9; } const u = d.t / 1.4; q.position.set(d.x + d.vx * d.t + .15 * Math.sin(d.t * 7 + d.i), d.y + 2.4 * d.t - .5 * d.t * d.t, d.z + d.vz * d.t); q.rotation.set(d.t * 6, d.i, 0); q.scale.setScalar(d.on && d.i < live ? (1 - u) * (1 + (d.i % 3) * .5) : 0); q.updateMatrix(); embers.setMatrixAt(d.i, q.matrix); } embers.instanceMatrix.needsUpdate = true; }
    night.visible = dark > .003; if (night.visible) { D.k.value = dark; D.aspect.value = camera.aspect; const spot = (i, x, yy, z, r, k) => { v.set(x, yy, z).project(camera); D.at.value[i].set(v.x, v.y, r, k); }; for (let i = 0; i < 3; i++) { const h = heroes[i]; if (h) spot(i, h.x, y + .8, h.z, .34, .62); else D.at.value[i].w = 0; } v.set(p.x, y, p.z).project(camera); const foot = v.y; v.set(p.x, y + 6.5, p.z).project(camera); spot(4, p.x, y + 2.6, p.z, .30 + .55 * Math.abs(v.y - foot), dark < .45 ? 1 : .30);   // he himself never goes gray in the evening of the later phases
      spot(3, lampAt.x, lampAt.y - .5, lampAt.z, .30, .55 * Math.min(1, pw)); }
  }
  return {
    beams, lampPos, update, build, get dark() { return dark; },
    set(i, ang, lit, aim = 0, reach = W.lengthM) { const b = beams[i]; b.ang = ang; b.lit = lit; b.aim = aim; b.reach = reach; },
    off() { for (const b of beams) b.lit = b.aim = 0; },
    night(k, seconds) { darkTo = k; darkSpeed = Math.abs(k - dark) / Math.max(.05, seconds); },
    clear(keep) { this.off(); darkTo = 0; darkSpeed = 2; if (!keep) { dark = 0; if (built) for (const m of built.all) m.visible = false; } },
    warm() { const B = build(); for (const m of B.all) m.visible = true; B.U.b.value[0].set(0, 1, 1, 0); return () => { for (const m of B.all) m.visible = false; B.U.b.value[0].set(0, 1, 0, 0); }; },
  };
}
