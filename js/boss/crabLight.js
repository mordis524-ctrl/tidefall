// THE LIGHT OF THE LIGHTHOUSE CRAB, all of it drawn here:
//   beams    lanes of light on the ground around him, with a hot edge where it hurts, and the shadows the pearl shells throw into them (one draw);
//            the same beams in the air near his lamp (one draw)
//   dark     the beach goes dark. The heroes and his lamp stay lit, and the floor never goes under about a fifth of its light
//   back     the shell trick: his beam, the shell, and the light that flies back into his eyes, one thing (one draw)
//   halo     the glow around his lamp; from phase 2 shafts of light out of the holes of his tower, and sparks
// Rules live in js/boss/lighthouseCrab.js (`light.set`), numbers in js/data/lighthouseCrab.js. Looks only.
import * as THREE from 'three';
import { NOISE } from '../fx/lookKit.js';
import { CRAB_LOOK as LOOK, CRAB_WOUND, CRAB_KIT } from '../data/lighthouseCrab.js';
import { crabSkin } from '../fx/crabSkin.js';

const MAX = 5, W = CRAB_KIT.W, col = a => ({ value: new THREE.Color(...a) }), v = new THREE.Vector3(), q = new THREE.Object3D(), OUT = `\n#include <colorspace_fragment>\n`;
const CORE = LOOK.beam, vec4s = n => Array.from({ length: n }, () => new THREE.Vector4());
export function crabLight({ scene, camera, groundY }) {
  let built = null, t = 0, trick = null, spin = 0, dark = 0, darkTo = 0, darkSpeed = 1; const lampAt = new THREE.Vector3(0, -99, 0);
  // beams[i] = { ang, lit 0..1, aim 0..1 (the warning, how full it is), reach }
  const beams = Array.from({ length: MAX }, () => ({ ang: 0, lit: 0, aim: 0, reach: W.lengthM }));

  function build() {
    if (built) return built;
    const R = W.lengthM + .5, U = { t: { value: 0 }, b: { value: vec4s(MAX) }, s: { value: vec4s(6) }, body: col(CORE.body), core: col(CORE.core), hot: col(CORE.hot), ink: col(CORE.ink), near: { value: W.near }, widen: { value: W.widen }, len: { value: W.lengthM }, wound: crabSkin.colors.crabWound, power: { value: 1 }, glow: crabSkin.colors.crabLight, turn: { value: 0 }, tired: { value: 0 }, safe: col(CRAB_KIT.colors.safe) };
    // ---------- on the ground ----------
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: U,
      vertexShader: 'varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec2 p; uniform float t,near,widen,len; uniform vec4 b[${MAX}],s[6]; uniform vec3 body,core,hot,ink,glow,safe; uniform float wound,power,turn,tired; ${NOISE}
        void main(){
          float r=length(p); if(r>len) discard; vec3 c=body; float a=0.;
          // from phase 2 on he warms the sand he stands on: a soft glow without a border, so nobody takes it for a danger
          if(wound>.01){ float pool=smoothstep(4.4,.4,r); pool*=pool; c=glow*.75; a=pool*(.26+.18*wound)*power*(.93+.07*sin(t*2.2)); }
          // open to every blow: strokes of cool light run toward him from all sides, a ring under him. The opposite of every warning
          if(tired>.01){ float g=atan(p.x,p.y)*1.2732, cell=abs(fract(g)-.5)*2.*.3927*r, u=r-2.55-cell*.62, mv=fract(-t*1.15), k=0.; for(int i=0;i<3;i++){ float q=(float(i)+mv)*.62; k=max(k,smoothstep(.17,.09,abs(u-q))*smoothstep(1.86,1.2,q)*smoothstep(0.,.25,q)); } k*=smoothstep(.74,.64,cell);
            float ring=smoothstep(.10,.03,abs(r-2.42-.04*sin(t*9.))), veil=smoothstep(2.4,.8,r)*.20+smoothstep(4.6,2.4,r)*step(2.4,r)*.16; float A=max(max(k*.96,ring*.95),veil)*tired; vec3 li=mix(safe*vec3(.42,.80,.76),vec3(.82,1.0,.94),max(k*(.25+.35*smoothstep(3.6,2.6,r)),ring*.35)); c=mix(c,li,step(a,A)); a=max(a,A); }
          // the shadows of the shells, the same as in the rules
          float sh=0.; for(int i=0;i<6;i++){ if(s[i].w<.5) continue; float u=dot(s[i].xy,p)/max(dot(p,p),.01); if(u>.04&&u<1.){ float d=length(s[i].xy-p*u); sh=max(sh,smoothstep(s[i].z+.06,s[i].z-.16,d+.10*(n(p*2.)-.5))); } }
          for(int i=0;i<${MAX};i++){
            float lit=b[i].z, aim=b[i].w; if(lit<.004&&aim<.004) continue; vec2 dir=b[i].xy; float along=dot(p,dir); if(along<0.) continue; float x=p.x*dir.y-p.y*dir.x, hw=near+widen*along;
            float d=abs(x)/hw+.13*(n(vec2(along*.9-t*.7,x*1.4+float(i)*7.))-.5), ends=smoothstep(len,len-3.2,along)*smoothstep(1.7,3.0,r), body_=smoothstep(2.6,5.4,r); float ahead=x*sign(turn)-hw, spin=abs(turn);
            if(aim>.004){   // before it is lit: a dim lane that fills from him outward, its two edges run ahead
              float in_=smoothstep(1.02,.92,d), run=smoothstep(.10,.32,abs(fract(along*.42-t*1.3+abs(x)*.35)-.5)), e=smoothstep(.72,.90,d)*in_, fill=smoothstep(aim*len+.2,aim*len-1.6,along);
              float k=ends*aim_(aim); c=mix(c,ink,in_*k*(1.-lit)*step(a,.01)); a=max(a,in_*.34*k); c=mix(c,mix(body*.8,hot,.45),fill*in_*k*.75); a=max(a,fill*in_*.42*k*(.6+.4*run)); c=mix(c,hot,e*k*(.35+.65*run)); a=max(a,e*k*(.30+.62*run)); }
            // which way it turns: arrows run ahead of the edge that comes, embers trail behind the other one
            if(spin>.05){ float on=max(lit,aim_(aim)*.85)*spin*ends; for(int j=0;j<3;j++){ float at=along-4.6-float(j)*3.5, m=fract(t*1.1+float(j)*.13), q=ahead-.25-m*1.25+abs(at)*.72; float ch=smoothstep(.15,.07,abs(q))*smoothstep(.66,.54,abs(at))*smoothstep(0.,.2,m)*smoothstep(1.,.6,m)*on; c=mix(c,mix(hot,core,.45),step(a,ch*.95)); a=max(a,ch*.95); }
              float back=-x*sign(turn)-hw, tw=along*.20*spin; if(lit>.004&&back>0.&&back<tw){ float u=back/tw, em=(1.-u)*(1.-u)*(.30+.45*smoothstep(.45,.75,n(vec2(along*2.2,back*1.3+t*2.))))*lit*ends*(1.-sh)*spin; c=mix(c,hot*.55,step(a,em*.55)); a=max(a,em*.55); } }
            if(lit>.004){
              float L=lit*ends*(1.-sh), in_=smoothstep(1.02,.93,d), grain=n(vec2(along*1.7-t*2.4,x*5.5)), wave=n(vec2(along*.55-t*1.1,x*1.6+9.)), ripple=smoothstep(.55,.80,n(vec2(along*2.6+wave*2.,x*1.1)));
              vec3 li=mix(body,core,smoothstep(.95,.15,d)*(.45+.55*wave)); li=mix(li,core*1.08,ripple*.45*smoothstep(.9,.3,d)); li=mix(li,body*.72,smoothstep(.52,.28,wave)*.45*smoothstep(.95,.4,d)); float rim=smoothstep(.66,.86,d+.10*(grain-.5));
              li=mix(li,hot,rim*.94); float A=in_*L*mix((.60+.18*grain+.10*ripple)*body_,.62+.34*body_,rim); c=mix(c,li,step(.001,A)*clamp(A*2.4,0.,1.)); a=max(a,A);
              float glow=exp(-max(0.,d-1.)*2.6)*(1.-in_)*L*.34; c=mix(c,hot*.8,step(a,glow)); a=max(a,glow);
              // where a shell takes the light away: a cool shade with a clear border
              float cut=in_*lit*ends*sh; c=mix(c,vec3(.02,.035,.12),smoothstep(.15,.6,sh)*in_*ends); a=mix(a,cut*.40,smoothstep(.15,.6,sh)*in_*ends); }
          }
          if(a<.006) discard; gl_FragColor=vec4(c,clamp(a,0.,.97));${OUT}
        }`.replace('void main(){', 'float aim_(float k){ return smoothstep(0.,.08,k); }\n void main(){') }));
    floor.renderOrder = 2; floor.frustumCulled = false;
    // ---------- in the air: a curtain of light between the lamp and the middle of its lane, so that lamp and lane are one thing. Two sheets: one
    // stands on the middle of the lane, one is the shaft itself, from the lamp to the spot where the lane begins, and always faces the camera. It lands where the lane begins and melts into it, and the shaft thins out
    // where it lies over his face ----------
    const nu = 7, nv = 9, pos = [], idx = []; for (let k = 0; k < MAX; k++) for (let h = 0; h < 2; h++) { const o = pos.length / 3; for (let j = 0; j <= nu; j++) for (let i = 0; i <= nv; i++) pos.push(j / nu, i / nv, k + h * 10); for (let j = 0; j < nu; j++) for (let i = 0; i < nv; i++) { const a = o + j * (nv + 1) + i, c = a + nv + 1; idx.push(a, c, a + 1, c, c + 1, a + 1); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
    const A = { t: U.t, b: U.b, body: U.body, core: U.core, lamp: { value: new THREE.Vector3() }, mid: { value: new THREE.Vector3() }, reach: { value: new Array(MAX).fill(W.lengthM) }, base: { value: 0 }, near: U.near, widen: U.widen };
    const air = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending, uniforms: A,
      vertexShader: `uniform vec4 b[${MAX}]; uniform vec3 lamp,mid; uniform float reach[${MAX}],base,near,widen; varying float u,v,lit,flat_,off,face; void main(){ flat_=step(9.,position.z); int i=int(position.z-flat_*10.+.5); vec4 B=b[i]; u=position.x; v=position.y; lit=B.z; vec3 dir=vec3(B.x,0.,B.y), side=vec3(B.y,0.,-B.x); float far=min(reach[i],9.), al=mix(2.4,far,v); vec3 end=vec3(mid.x,base+.12,mid.z)+dir*al, land=vec3(mid.x,base+.12,mid.z)+dir*min(far,4.2); vec3 p=mix(lamp,mix(end,land,flat_),u); if(flat_>.5) p+=normalize(cross(land-lamp,cameraPosition-p))*(v*2.-1.)*mix(.16,near+widen*4.2+.08,u); off=length(p.xz-lamp.xz); face=smoothstep(.25,.85,dot(dir.xz,normalize(cameraPosition.xz-mid.xz))); if(lit<.01) p=vec3(0.,-99.,0.); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying float u,v,lit,flat_,off,face; uniform float t; uniform vec3 body,core; ${NOISE} void main(){ float m=n(vec2(v*5.+t*.15,u*3.-t*1.3))*.6+n(vec2(v*13.-t*.3,u*7.-t*2.2))*.4, side=mix(smoothstep(1.,.10,v)*smoothstep(-.25,.10,v),smoothstep(1.,.35,abs(v*2.-1.)),flat_); float a=lit*side*(.55+.65*m); a*=flat_>.5?mix(.42,.20+.52*(1.-smoothstep(.02,.34,u))+.10*smoothstep(.70,.95,u),face)*smoothstep(1.,.78,u):(.26+.40*pow(1.-u,1.6))*(1.-face)*smoothstep(.12,.6,off); gl_FragColor=vec4(mix(body*vec3(1.05,.92,.60),core,pow(1.-u,2.)*.7)*clamp(a,0.,.62)*.72,1.);${OUT}} ` }));
    air.frustumCulled = false; air.renderOrder = 6;
    // ---------- the shell trick ----------
    // strip 0 = lamp to shell, a cone that fills the shell. strip 1 = shell to his eyes, drawn together to a point. 2 = the flash on the shell, 3 = the blow in his eyes
    const tp = [], ti = []; for (let k = 0; k < 4; k++) { const o = tp.length / 3, n = k < 2 ? 14 : 1; for (let i = 0; i <= n; i++) for (const w of [0, 1]) tp.push(i / n, w, k); for (let i = 0; i < n; i++) { const a = o + i * 2; ti.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setIndex(ti);
    const K = { t: U.t, T: { value: 0 }, hold: { value: 0 }, A: { value: new THREE.Vector3() }, B: { value: new THREE.Vector3() }, E: { value: new THREE.Vector3() }, body: U.body, core: U.core, pearl: col(CORE.pearl), mint: col(CORE.mint), rose: col(CORE.rose) };
    const ray = new THREE.Mesh(tg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide, toneMapped: false, uniforms: K,
      vertexShader: `uniform vec3 A,B,E; uniform float T; varying vec2 q; varying float id; void main(){ id=position.z; q=position.xy; vec3 p; if(id<1.5){ vec3 a=id<.5?A:B, b=id<.5?B:E; float u=position.x, w=id<.5?mix(.10,.62,u):mix(.60,.15,u); p=mix(a,b,u); p+=normalize(cross(b-a,cameraPosition-p))*(position.y*2.-1.)*w; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }
          else { p=id<2.5?B:E; vec4 m=viewMatrix*vec4(p,1.); m.xy+=(q*2.-1.)*(id<2.5?3.1:3.4); gl_Position=projectionMatrix*m; } }`,
      fragmentShader: `varying vec2 q; varying float id; uniform float t,T,hold; uniform vec3 body,core,pearl,mint,rose; ${NOISE} void main(){ vec3 c; float a=0.;
          if(id<1.5){ float s=abs(q.y*2.-1.)+.10*(n(vec2(q.x*9.-t*5.,q.y*3.+id*5.))-.5), run=n(vec2(q.x*7.-t*7.,q.y*5.)), end_=1.-smoothstep(.52,.74,T), on=id<.5?mix(hold*.85,1.,step(.0001,T))*end_:step(.0001,T)*smoothstep(T/.11+.02,T/.11-.06,q.x)*end_;
            float in_=smoothstep(1.,.86,s), heart=smoothstep(.62,.18,s), edge=smoothstep(.58,.78,s)*in_;
            if(id<.5){ c=mix(body*1.05,core,heart); c=mix(c,vec3(1.08,.98,.72),heart*run*.6); c=mix(c,body*.8,edge*.8); a=in_*(.62+.34*heart)*smoothstep(0.,.05,q.x); } else { float dash=smoothstep(.12,.0,abs(fract(q.x*3.2-t*4.2+abs(q.y*2.-1.)*.28)-.5)-.16); c=mix(pearl*.86,mix(rose,mint,smoothstep(.30,.70,q.y)),max(edge*.95,(1.-dash)*.45)); c=mix(c,vec3(1.08),dash*heart*.8); a=in_*(.80+.18*heart); }
            a*=on; }
          else { vec2 p=q*2.-1.; float r=length(p), g=atan(p.x,p.y), T0=id<2.5?T:T-.10; if(id<2.5&&T<=.0){ a=hold*pow(max(0.,1.-r*1.7),2.)*.8; c=mix(body,core,smoothstep(.5,.1,r)); } else if(T0>0.){
            float grow=1.-exp(-T0*22.), out_=1.-smoothstep(.30,id<2.5?.70:.85,T0), ry=pow(.5+.5*cos(g*(id<2.5?6.:9.)+(id<2.5?.3:1.1)+.25*sin(t*3.)),7.), r2=pow(.5+.5*cos(g*(id<2.5?10.:14.)+2.),4.); float len=grow*(.20+.70*ry+.14*r2);
            float star=smoothstep(len,len*.30,r)*out_, ring=smoothstep(.07,.0,abs(r-(1.-exp(-T0*7.))*.92))*(1.-smoothstep(.10,.45,T0)), heart=smoothstep(.17,.07,r)*out_*(id<2.5?1.:1.-smoothstep(.10,.30,T0)); c=mix(id<2.5?mix(core,rose,.45*smoothstep(.2,.7,r)):mix(pearl,mint,smoothstep(.15,.7,r)*.8),vec3(1.12,1.08,1.0),smoothstep(.34,.08,r)); if(id>2.5) star*=.45+.55*smoothstep(.10,.34,r); a=max(max(star*.94,ring*.9),heart); c=mix(c,id<2.5?rose:mint,ring*.5*step(star,ring)); } }
          if(a<.01) discard; gl_FragColor=vec4(c,clamp(a,0.,.97));${OUT}}` }));
    ray.frustumCulled = false; ray.renderOrder = 8;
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
    // the lamp: a small heart, a painted glow, a few soft rays that turn slowly. The hotter he gets (w), the longer and brighter they are
    const halo = bill(2.2, `float ray=pow(.5+.5*cos(g*5.+t*(.35+w)+.8*sin(t*.5)),3.)*.6+pow(.5+.5*cos(g*8.-t*(.5+w)),5.)*.4, soft=pow(max(0.,1.-r),2.2); float hrt=smoothstep(.17+.08*w,.10,r+.012*sin(g*6.+t*2.)); c=mix(light,heart,smoothstep(.42+.15*w,.10,r)); a=p*(soft*(.60+.34*ray)+hrt*(.55+.4*w)+w*.55*smoothstep(.95*ray+.12,.1,r)*ray); a*=1.-.5*hrt*(1.-p);`, 7, -1.1);
    // heat that rises from the broken tower, behind him: tongues that go up, no rays to the sides (those looked like an attack)
    const pour = bill(1, `vec2 z=vec2(q.x*1.55,q.y>0.?q.y*.92:q.y*1.9); r=length(z); float lick=n(vec2(q.x*4.5,q.y*2.6-t*1.7))*.6+n(vec2(q.x*10.,q.y*5.-t*2.9))*.4, up=smoothstep(-.25,.55,q.y); float glow=pow(max(0.,1.-r),1.5), tongue=smoothstep(.40+.30*up,.70,lick+.30*glow)*smoothstep(1.,.25,r)*up; c=mix(light,heart,clamp(glow*.45+tongue*.25,0.,1.)); a=w*min(1.,p)*(glow*.62+tongue*.40)*(.92+.08*sin(t*2.2));`, -.4, 1.2);
    const N = CRAB_WOUND.embers[2], embers = new THREE.InstancedMesh(new THREE.SphereGeometry(.036, 6, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, .55, .10), transparent: true, opacity: .95, depthWrite: false, toneMapped: false }), N); embers.frustumCulled = false; embers.renderOrder = 6;
    const all = [floor, air, ray, night, halo, pour, embers]; for (const m of all) { m.visible = false; m.userData.painted = true; scene.add(m); }
    return built = { floor, air, ray, K, night, halo, pour, embers, U, A, D, all, bits: Array.from({ length: N }, (_, i) => ({ i, t: i / N * 1.4, x: 0, y: 0, z: 0, vx: 0, vz: 0, on: false })) };
  }

  const lampPos = e => { const b = e?.mdl?.body.getObjectByName('lamp'); if (b) b.getWorldPosition(lampAt); return lampAt; };
  const eyes = (e, out) => { const b = e.mdl?.body, l = b?.getObjectByName('lidL'), r = b?.getObjectByName('lidR'); if (!l || !r) return out.copy(lampAt); l.getWorldPosition(out); r.getWorldPosition(v); return out.add(v).multiplyScalar(.5); };
  // e = him, props = the shells, heroes = the places that stay lit in the dark
  function update(dt, e, props, heroes = []) {
    t += dt; dark += Math.sign(darkTo - dark) * Math.min(Math.abs(darkTo - dark), darkSpeed * dt); const on = !!e && e.g.visible !== false; if (!on && !built) return; const B = build(), { floor, air, night, halo, pour, embers, U, A, D } = B; U.t.value = t % 600;
    if (!on) { for (const m of B.all) m.visible = false; const k = Math.max(dark, crabSkin.gloom); if (k > .003) { night.visible = true; D.k.value = k; } return; }
    const p = e.g.position, y = groundY(p.x, p.z), lit = !e.staged && beams.some(b => b.lit > .004), warn = !e.staged && beams.some(b => b.aim > .004); lampPos(e);
    const pw = crabSkin.level, w = crabSkin.open; U.power.value = Math.min(1.1, pw); U.turn.value += (spin - U.turn.value) * Math.min(1, dt * 9); U.tired.value = e.dying || e.staged ? 0 : crabSkin.tired; floor.visible = lit || warn || U.tired.value > .01 || w > .02 && pw > .05; air.visible = lit; floor.position.set(p.x, y + .11, p.z); beams.forEach((b, i) => { U.b.value[i].set(Math.sin(b.ang), Math.cos(b.ang), b.lit, b.aim); A.reach.value[i] = b.reach; }); A.lamp.value.copy(lampAt); A.mid.value.set(p.x, y, p.z); A.base.value = y;
    // the light that gathers in a shell is seen from the lamp to the shell already, and when it comes back it is the same light
    const { ray, K } = B, aim = s => { const d = Math.atan2(s.x - p.x, s.z - p.z) - beams[0].ang; return 1 - Math.min(1, Math.max(0, Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) - .03) / .07); }, full = lit && !trick ? props.list.reduce((a, s) => !s.gone && s.charge > (a?.charge || .02) && aim(s) > 0 ? s : a, null) : null;   // only while the beam really points at it: seen from the side it would look like a second beam if (trick && (trick.t += dt) > 1) trick = null; ray.visible = !!(trick || full);
    if (ray.visible) { K.A.value.copy(lampAt); if (trick) K.B.value.set(trick.x, trick.y, trick.z); else K.B.value.set(full.x, y + 1.25, full.z); K.T.value = trick ? trick.t : 0; K.hold.value = full ? Math.min(1, full.charge * 1.4) * aim(full) : 0; eyes(e, K.E.value); }
    for (let i = 0; i < 6; i++) { const s = props.list[i]; if (s && !s.gone) U.s.value[i].set(s.x - p.x, s.z - p.z, s.r, 1); else U.s.value[i].w = 0; }
    halo.visible = pw > .04; halo.position.copy(lampAt); halo.material.uniforms.p.value = lit ? 1.5 : Math.min(1.15, pw); halo.material.uniforms.w.value = lit ? Math.max(.7, w) : w; halo.scale.setScalar(.72 + .34 * pw + .55 * w + (lit ? .45 : 0));
    pour.visible = w > .02 && !e.dying && crabSkin.tired < .98; if (pour.visible) { const o = e.mdl?.body.getObjectByName('shell'); if (o) { o.getWorldPosition(pour.position); pour.position.y += 1.5; pour.position.lerp(lampAt, .35); } pour.material.uniforms.w.value = Math.min(1, .35 + w * .75) * Math.min(1, w * 6); pour.material.uniforms.p.value = pw; pour.scale.setScalar(CRAB_WOUND.shine[1] + (CRAB_WOUND.shine[2] - CRAB_WOUND.shine[1]) * Math.max(0, (w - .55) / .45)); }
    // sparks fly up out of the broken dome
    const live = pw < .3 ? 0 : Math.round(w <= .55 ? CRAB_WOUND.embers[1] * w / .55 : CRAB_WOUND.embers[1] + (CRAB_WOUND.embers[2] - CRAB_WOUND.embers[1]) * (w - .55) / .45); embers.visible = live > 0;
    if (live) { for (const d of B.bits) { d.t += dt; if (d.t > 1.4 || !d.on) { d.on = d.i < live; d.t %= 1.4; const a = d.i * 2.4 + t; d.x = lampAt.x + Math.sin(a) * .35; d.y = lampAt.y + .35; d.z = lampAt.z + Math.cos(a) * .35; d.vx = Math.sin(a * 1.7) * .9; d.vz = Math.cos(a * 1.3) * .9; } const u = d.t / 1.4; q.position.set(d.x + d.vx * d.t + .15 * Math.sin(d.t * 7 + d.i), d.y + 2.4 * d.t - .5 * d.t * d.t, d.z + d.vz * d.t); q.rotation.set(d.t * 6, d.i, 0); q.scale.setScalar(d.on && d.i < live ? (1 - u) * (1 + (d.i % 3) * .5) : 0); q.updateMatrix(); embers.setMatrixAt(d.i, q.matrix); } embers.instanceMatrix.needsUpdate = true; }
    const deep = Math.max(dark, crabSkin.gloom); night.visible = deep > .003; if (night.visible) { D.k.value = deep; D.aspect.value = camera.aspect; const spot = (i, x, yy, z, r, k) => { v.set(x, yy, z).project(camera); D.at.value[i].set(v.x, v.y, r, k); }; for (let i = 0; i < 3; i++) { const h = heroes[i]; if (h) spot(i, h.x, y + .8, h.z, .34, .62); else D.at.value[i].w = 0; } v.set(p.x, y, p.z).project(camera); const foot = v.y; v.set(p.x, y + 6.5, p.z).project(camera); spot(4, p.x, y + 2.6, p.z, .30 + .55 * Math.abs(v.y - foot), deep < .45 ? 1 : e.dying ? .62 : .30);   // he himself never goes gray in the evening of the later phases
      spot(3, lampAt.x, lampAt.y - .5, lampAt.z, .30, .55 * Math.min(1, pw)); }
  }
  return {
    beams, lampPos, update, build, get dark() { return dark; },
    set(i, ang, lit, aim = 0, reach = W.lengthM) { const b = beams[i]; b.ang = ang; b.lit = lit; b.aim = aim; b.reach = reach; },
    spin(k) { spin = k; },   // which way the beams turn, -1 to 1: arrows ahead of them, embers behind
    back(x, y, z) { trick = { t: 0, x, y, z }; },   // a full shell stands there: the light goes back from it into his eyes
    off() { spin = 0; for (const b of beams) b.lit = b.aim = 0; },
    night(k, seconds) { darkTo = k; darkSpeed = Math.abs(k - dark) / Math.max(.05, seconds); },
    clear(keep) { this.off(); trick = null; darkTo = 0; darkSpeed = 2; if (!keep) { dark = 0; if (built) for (const m of built.all) m.visible = false; } },
    warm() { const B = build(); for (const m of B.all) m.visible = true; B.U.b.value[0].set(0, 1, 1, 0); B.K.A.value.set(0, -40, 0); B.K.B.value.set(3, -41, 0); return () => { for (const m of B.all) m.visible = false; B.U.b.value[0].set(0, 1, 0, 0); }; },
  };
}
