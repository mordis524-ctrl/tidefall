// THE LIGHTHOUSE CRAB'S LOOKS: warm sand, foam and lamp light. Every number is in the look's settings (js/data/animations.js).
//   sandWarn   the ground warning of his blows
//   rollLane   where he will roll: the sand trembles in furrows, the danger runs out from him between two hot edges. It stays in front of him while he rolls
//   rollWave   the sand he throws up: a bow wave before him, a wall that breaks outward on both sides, strokes of speed around the barrel
//   sandPuff   the clouds he throws up beside him while he rolls
//   rollTrack  the groove he leaves behind him, with the marks of his railing in it
//   scorch     the light has caught somebody: a flare around them, sparks, smoke off the sand
//   glint      splinters of light and a ring on the sand where the shell throws the light back (the light itself: js/boss/crabLight.js)
// The plain blow, the third blow and the sand that flies are the shared drawings of js/fx/tollFx.js (sweep, clubFall, crown) in sand colors.
import * as T from 'three';
import { sat, ease, spray } from './bossFx.js';
import { flatPlane as floor, lookShader as shader } from './lookKit.js';

const strip = (len, w, cuts, drape) => { const g = new T.PlaneGeometry(w, len, drape ? 24 : 1, drape ? 60 : cuts).rotateX(-Math.PI / 2).translate(0, 0, len / 2); if (drape) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, drape(p.getX(i), p.getZ(i))); } return g; };
function rollLane({ group, s }) {
  const m = shader(group, strip(s.length, s.width, 1, s.drape), s, `float K=min(1.,t/warn), gone=(t-warn)*vel, x=P.x/Rz, z=P.z, wob=.16*(n(vec2(z*.7,sign(x)*3.+4.))-.5)+.05*(n(vec2(z*3.,x*3.))-.5), ex=max(0.,abs(x)-.62)/.38, d=min((1.-abs(x)+wob*.7)*Rz,min(z+.2-ex*ex*.9,len-z-ex*ex*1.5+wob*3.)); if(d<0.) discard;
    float k=K; if(gone>0.&&z<gone-.6) discard; float go=k*len*1.04, full=smoothstep(go+.1,go-1.3,z+x*x*1.4), front=smoothstep(.9,.0,abs(z+x*x*1.4-go))*step(k,.985);
    float fur=z*1.15+x*x*1.9-t*2.1, ridge=smoothstep(.62,.95,sin(fur*3.1416)+.5*(n(vec2(z*2.2,x*5.))-.5)), dent=smoothstep(-.55,-.95,sin(fur*3.1416+.5));
    c=mix(deep,body*.55,.35+.4*n(P.xz*1.1)); a=.40; c=mix(c,deep*.7,dent*.6); a+=dent*.16; c=mix(c,mix(body,lit,.25),full*(.42+.42*ridge)); a=mix(a,.74,full*(.5+.5*ridge)); c=mix(c,hot,front*.7); a=max(a,front*.7);
    float th=.26+.20*(n(vec2(z*1.1,sign(x)*2.))-.5), edge=smoothstep(th,th*.5,d)*smoothstep(0.,.05,d)*(.62+.38*smoothstep(.2,.45,n(vec2(z*5.,d*8.)))), late=smoothstep(.35,1.,k); c=mix(c,mix(lit,hot,.45+.55*late),edge); a=max(a,edge*.95); float under=smoothstep(.72,.50,d)*(1.-edge); c=mix(c,deep*.5,under*.5); a*=smoothstep(0.,.05,k); if(gone>0.){ float near_=smoothstep(6.,.5,z-gone), run=smoothstep(.30,.12,abs(fract(z*.42-x*x*.55-t*2.6)-.5)); c=mix(c,mix(body*1.2,hot,.55),(.35+.65*run)*(1.-edge)*(.45+.55*near_)); c=mix(c,mix(hot,lit,.25),edge); a=max(a,.55+.30*run); a*=smoothstep(gone-.6,gone+.5,z); }`, { order: 2, more: { Rz: { value: s.width / 2 }, len: { value: s.length }, warn: { value: s.warn || s.duration }, vel: { value: s.speed || 12.5 }, hot: { value: new T.Vector3(...s.hot) } } }); m.position.y = .10;
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; };
}
// The ground warning of all his blows, painted into the sand: a dark stain, embers that run to its edge until the blow lands, and a brushed
// rim that turns the same hot color as every warning in the game. shape = 'circle' (radius) or 'cone' (length, span)
function sandWarn({ group, s }) {
  const cone = s.shape === 'cone', R = (cone ? s.length : s.radius) + .35, cuts = s.drape ? 40 : 1, geo = new T.PlaneGeometry(R * 2, R * 2, cuts, cuts).rotateX(-Math.PI / 2); if (s.drape) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, s.drape(p.getX(i), p.getZ(i))); }
  const m = shader(group, geo, s, `vec2 p=P.xz; float r=length(p), g=atan(p.x,p.y), wob=.13*(n(p*1.7+3.)-.5)+.05*(n(p*6.)-.5), d=size-r; if(cone>.5) d=min(d,(half_-abs(g))*max(r,.6)*.98+min(0.,r-.5)*.0); d+=wob; float lipD=-d;
    // the sand is pressed up around it: a lip with the moon on one side and a shade on the other. That is what gives it depth
    if(d<0.){ if(lipD>.30) discard; vec2 to=normalize(p+vec2(.0001)); float hill=sin(lipD/.30*3.1416), side_=dot(to,vec2(-.45,-.89)); c=mix(deep,foam*1.12,smoothstep(-.35,.45,side_+(lipD-.15)*2.)); a=hill*.78*smoothstep(0.,.12,k); if(a<.01) discard; gl_FragColor=vec4(c,a);
      #include <colorspace_fragment>
      return; }
    float brush=n(vec2(g*(cone>.5?15.:9.),r*1.3-t*.9))*.62+n(vec2(g*31.,r*2.4-t*1.6))*.38, blot=n(p*1.5+7.), go=k*1.06, u=r/size, full=smoothstep(go,go-.20,u+.10*(brush-.5)), front=smoothstep(.13,.0,abs(u-go+.05+.10*(brush-.5)))*step(k,.97);
    c=mix(mix(deep,body*.42,blot*.6),body*(.62+.2*blot),claw); a=.44+.12*blot+.22*claw; vec3 em=mix(body*.75,mix(body,hot,.35)*1.05,brush); em=mix(em,lit*.92,smoothstep(.66,.86,brush)*.5); c=mix(c,em,full*(.50+.40*brush)); a=mix(a,.74,full*(.4+.6*brush)); c=mix(c,hot,front*.65); a=max(a,front*.75);
    float thick=.24+.12*(n(vec2(g*7.,2.))-.5), rim=smoothstep(thick,thick*.45,d)*smoothstep(.0,.035,d), dry=smoothstep(.20,.42,n(vec2(g*24.,d*9.+1.))); float late=smoothstep(.35,1.,k), beat=.5+.5*sin(t*9.); c=mix(c,mix(lit*.95,hot,.30+.55*late+.15*beat),rim); a=max(a,rim*(.62+.36*dry)); float under=smoothstep(.62,.18,d)*(1.-rim); c=mix(c,deep*.6,under*.55); a=max(a,under*.6);
    // the shadow of his open claw: small and soft while it is high up, sharp and as big as the circle when it lands. +z = away from him
    if(claw>.5){ float up=1.-k*k, blur=mix(.03,.20,up); vec2 w=p/size/mix(1.0,.55,up); w.y+=.06; float g2=abs(atan(w.x,w.y-.05)), L=max(max(length(w-vec2(-.06,-.02))-.86,.50-length((w-vec2(.10,.24))*vec2(1.,.86))),w.x-.02), Q=max(max(length(w-vec2(.14,-.02))-.72,.47-length((w-vec2(-.02,.24))*vec2(1.,.86))),.02-w.x), jaw=max(min(L,Q),(.24-g2)*.8), palm=length((w-vec2(0.,-.52))*vec2(1.,1.15))-.42, arm=max(abs(w.x)-.17,w.y+.6), tooth=.045*sin(g2*15.)*smoothstep(2.,.6,g2)*step(length(w-vec2(0.,.15)),.62); float sd=min(min(jaw+tooth,palm),arm), sh=smoothstep(blur,-blur*.6,sd)*smoothstep(.02,.16,d); c=mix(c,vec3(.035,.012,.075),sh*mix(.97,.72,up)); a=mix(a,max(a,.92),sh*mix(1.,.7,up)); }
    a*=smoothstep(0.,.07,k);`, { order: 2, more: { size: { value: R - .35 }, half_: { value: (s.span || 1) / 2 }, cone: { value: cone ? 1 : 0 }, claw: { value: s.claw ? 1 : 0 }, hot: { value: new T.Vector3(...s.hot) } } }); m.position.y = .10;
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; };
}
function rollTrack({ group, s }) {
  const m = shader(group, strip(s.length, s.width, 1, s.drape), s, `float x=P.x/Rz, z=P.z, go=t*vel, d=(1.-abs(x)+.09*(n(vec2(z*1.6,2.))-.5))*Rz; if(z>go||d<0.) discard; float old=clamp((t-z/vel)/(life-len/vel),0.,1.);
    // the pattern he presses into the sand: the round of the balcony, the rail, the courses of bricks
    float ring=smoothstep(.055,.02,abs(abs(x-.30)-.10))+smoothstep(.045,.02,abs(x+.36)), bars=smoothstep(.32,.40,abs(fract(z*.9)-.5))*step(abs(x+.02),.27), bank=smoothstep(.34,.08,d), dust=n(P.xz*2.6);
    c=mix(deep,body,.30+.35*dust); a=.34; c=mix(c,deep*.8,clamp(ring+bars*.7,0.,1.)*.8); a=max(a,clamp(ring+bars*.6,0.,1.)*.52); c=mix(c,foam,bank*(.55+.45*dust)); a=max(a,bank*.62); a*=1.-old*old; a*=smoothstep(go,go-.8,z)*smoothstep(0.,1.2,z)*smoothstep(len+.2,len-1.,z);`, { order: 1, more: { Rz: { value: s.width / 2 }, len: { value: s.length }, vel: { value: s.speed }, life: { value: s.duration } } }); m.position.y = .07;
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; };
}
const face = (m, group) => { const q = new T.Quaternion(); m.onBeforeRender = (r, sc, cam) => { m.quaternion.copy(group.getWorldQuaternion(q).invert().multiply(cam.quaternion)); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); }; };
function scorch(ctx) {
  const { group, s } = ctx, R = s.radius, burn = shader(group, floor(R), s, `vec2 p=P.xz/Rz; float r=length(p)+.22*(n(p*4.)-.5), cool=smoothstep(.1,.8,k); c=mix(deep,hot*.8,smoothstep(.75,.2,r)*(1.-cool)); float vein=smoothstep(.10,.02,abs(n(p*5.+2.)-n(p*5.+9.))); c=mix(c,lit,vein*(1.-cool)*smoothstep(.9,.4,r)); a=smoothstep(.95,.55,r)*.62*(1.-smoothstep(.6,1.,k));`, { order: 3, more: { Rz: { value: R }, hot: { value: new T.Vector3(...s.hot) } } }); burn.position.y = .12;
  // tongues of light around the hero, never over the middle of them
  const lick = shader(group, new T.PlaneGeometry(R * 2.3, R * 2.6), s, `vec2 p=(q-.5)*vec2(2.,2.3)+vec2(0.,.2); float r=length(p*vec2(1.,.72)), g=atan(p.x,p.y), ray=n(vec2(g*4.,t*7.-r*3.)), on=(1.-k)*(1.-k); float ringy=smoothstep(.34,.56,r)*smoothstep(.62+.38*ray,.40+.30*ray,r); c=mix(hot,lit,smoothstep(.75,.45,r)); a=ringy*on*.92;`, { order: 7, more: { hot: { value: new T.Vector3(...s.hot) } } }); lick.position.y = .95; face(lick, group); const bits = spray(ctx);
  return (k, t) => { for (const m of [burn, lick]) { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; } bits(k); };
}
function glint(ctx) {
  const { group, s } = ctx, R = s.radius, ring = shader(group, floor(R), s, `float r=length(P.xz)/Rz, g=atan(P.x,P.z), go=1.-(1.-k)*(1.-k), w=.10+.05*n(vec2(g*5.,t*3.)); float band=smoothstep(w,0.,abs(r-go*.88)), pool=smoothstep(.75,.0,r)*(1.-k); c=mix(foam,body,smoothstep(.35,.65,n(vec2(g*3.+t,2.)))); c=mix(c,lit,pool); a=(band*.85+pool*.55)*(1.-smoothstep(.45,1.,k));`, { order: 3, more: { Rz: { value: R } } }); ring.position.y = .12; const bits = spray(ctx);
  return (k, t) => { ring.material.uniforms.k.value = k; ring.material.uniforms.t.value = t; bits(k); };
}
// Three shapes in one draw, told apart by position.y's whole part: 0 = the walls at both sides, 10 = the bow wave, and a second draw for the strokes of speed.
// The walls stand along the whole lane; every piece of them rises when he passes, breaks outward and lies down again.
function rollWave({ group, s }) {
  const pos = [], idx = [], nz = Math.round(s.length * 4), nv = 7, half = s.width / 2, grid = (nu, f) => { const o = pos.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) pos.push(...f(i / nu, j / nv)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = o + i * (nv + 1) + j; idx.push(a, a + 1, a + nv + 1, a + 1, a + nv + 2, a + nv + 1); } };
  for (const q of [-1, 1]) grid(nz, (u, v) => [q, v, u * s.length]); grid(26, (u, v) => [u * 2 - 1, v + 10, 0]);
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); geo.setIndex(idx);
  const more = { Rz: { value: half }, len: { value: s.length }, vel: { value: s.speed } };
  // q (what `uv` carries): x = place along the wave, y = 0 at its inner foot, 1 at the outer one. N.x = age
  const wave = shader(group, geo, s, `float v=q.y, lump=n(vec2(q.x*1.6,v*3.-t*1.5))*.6+n(vec2(q.x*4.2+t,v*7.))*.4, old=N.x, hold=sin(v*3.1416); float edge=hold-.20*lump-old*.75*(.4+.6*lump); if(edge<.02) discard;
      float rib=n(vec2(q.x*5.5-v*2.4,v*1.7+t*.6)), up=smoothstep(.12,.62,v+.30*(lump-.5)); c=mix(deep*1.2,body,up); c=mix(c,body*.72,smoothstep(.55,.35,rib)*.7); c=mix(c,foam,smoothstep(.46,.68,v+.34*(rib-.5))*(1.-old*.6)); c=mix(c,foam*1.16,smoothstep(.09,.0,abs(v-.70-.16*(lump-.5)))*(1.-old)); c=mix(c,deep*1.4,smoothstep(.62,.80,n(vec2(q.x*2.6,v*5.-t*2.)))*.45); a=smoothstep(.02,.12,edge)*(1.-old*old)*.97*smoothstep(1.,.80,N.y);`, { order: 5, more,
    vertex: `float bow=step(5.,p.y), v=p.y-bow*10., s0=p.x, front=min(t*vel,len); q.y=v;
      if(bow<.5){ float age=t-p.z/vel, rise=smoothstep(-.02,.13,age)*(1.-smoothstep(.30,1.25,age)*.92), lump=n(vec2(p.z*1.1,s0*5.)), H=(.95+1.0*lump)*rise; q.x=p.z+s0*31.; float out_=v*(.75+1.5*smoothstep(0.,.7,age)); p=vec3(s0*(Rz*.80+out_), .08+H*sin(pow(v,.72)*3.1416)*(1.-.15*v), p.z-.35*v); normal_=clamp((age-.12)/1.15,0.,1.); if(age<0.) p.y=-3.; }
      else { float ax=abs(s0), H=(.42+.72*ax*ax+.35*n(vec2(s0*3.,t*5.)))*step(t*vel,len+.3); q.x=s0*4.+t*2.; p=vec3(s0*(Rz*.98+.25*v), .08+H*sin(pow(v,1.3)*3.1416), front+1.05+.95*v-ax*ax*1.5); normal_=step(len+.3,t*vel); side_=ax; }` });
  wave.material.vertexShader = wave.material.vertexShader.replace('vec3 p=position;', 'vec3 p=position; float normal_=0., side_=0.;').replace('N=normalize(normalMatrix*normal);', 'N=vec3(normal_,side_,0.);');
  // strokes of speed: arcs that wrap the turning barrel, and long lines that hang behind it
  const sp = [], si = [], strip2 = (n, kind, seed) => { const o = sp.length / 3; for (let i = 0; i <= n; i++) for (const w of [0, 1]) sp.push(i / n, w + kind * 10, seed); for (let i = 0; i < n; i++) { const a = o + i * 2; si.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } };
  for (let i = 0; i < 7; i++) strip2(16, 0, i); for (let i = 0; i < 9; i++) strip2(1, 1, i);
  const g2 = new T.BufferGeometry(); g2.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); g2.setAttribute('normal', new T.Float32BufferAttribute(new Float32Array(sp.length), 3)); g2.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(sp.length / 3 * 2), 2)); g2.setIndex(si);
  const speed = shader(group, g2, s, `float w=abs(q.y*2.-1.), thick=pow(sin(clamp(q.x,0.,1.)*3.1416),.7); if(w>thick) discard; c=mix(foam*1.08,vec3(.95,.72,.40),step(.5,fract(N.x*.5))*.7); a=.80*smoothstep(1.,.65,w/max(thick,.01))*smoothstep(0.,.25,q.x)*N.y;`, { order: 6, more: { Rz: { value: half }, len: { value: s.length }, vel: { value: s.speed } },
    vertex: `float seed=p.z, line=step(5.,p.y), w=p.y-line*10., u=p.x, front=min(t*vel,len); on_=1.-smoothstep(len-.4,len+.2,t*vel); q=vec2(u,w); float r1=h(vec2(seed,3.)), r2=h(vec2(seed,8.));
      if(line<.5){ float x=mix(-.92,.92,(seed+.5)/7.)*Rz+.2*(r1-.5), R=1.95+.55*r2, a0=t*vel/1.62*.55+seed*2.1, g=mod(a0,3.6)-1.9, a1=g+u*(1.0+.5*r1)-.6; float y=1.35+R*cos(a1), z=front+R*sin(a1); on_*=smoothstep(-.2,.35,y); p=vec3(x+(w-.5)*(.16+.12*r1),max(.12,y),z); }
      else { float x=mix(-1.05,1.05,(seed+.5)/9.)*Rz, L=3.0+3.*r1, y=.35+2.5*r2; p=vec3(x+(w-.5)*(.10+.08*r2),y,front-1.6-1.2*r2-(1.-u)*L); on_*=smoothstep(.0,.8,front-1.6-L*.5); } seed_=seed;` });
  speed.material.vertexShader = speed.material.vertexShader.replace('vec3 p=position;', 'vec3 p=position; float on_=1., seed_=0.;').replace('N=normalize(normalMatrix*normal);', 'N=vec3(seed_,on_,0.);');
  return (k, t) => { for (const m of [wave, speed]) { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; } speed.visible = t * s.speed < s.length + .4; };
}
// a painted cloud of sand: round lumps with a moonlit top and a violet foot, it swells, rises a little and falls apart
function sandPuff({ group, s }) {
  const R = s.radius, m = shader(group, new T.PlaneGeometry(R * 2.6, R * 2.2), s, `vec2 p=(q-.5)*vec2(2.6,2.2); float grow=.45+.62*(1.-(1.-k)*(1.-k)), big=9.; vec2 lit2=vec2(-.35,.55); float shade=0.;
    for(int i=0;i<6;i++){ float f=float(i), g=f*1.047+seed*6.3; vec2 at=vec2(cos(g)*.62,sin(g)*.34+.10)*grow; float r=(.40+.16*sin(f*2.4+seed*9.))*grow, d=length(p-at)-r; if(d<big){ big=d; shade=dot((p-at)/r,lit2); } }
    big+=.20*(n(p*3.4+seed*7.+vec2(0.,-t*1.2))-.5)+.08*(n(p*9.+seed*3.)-.5)+max(0.,-.55-p.y)*2.; float gone=smoothstep(.30,1.,k), body_=smoothstep(.02,-.05,big+gone*.55*n(p*4.+seed*5.)); if(body_<.01) discard;
    float up=smoothstep(-.35,.55,shade+.35*(n(p*5.+seed)-.5)); c=mix(deep,body,smoothstep(.0,.45,up)); c=mix(c,foam,smoothstep(.45,.80,up)); a=body_*.90*(1.-smoothstep(.55,1.,k));`, { order: 5, more: { seed: { value: Math.random() } } });
  m.position.y = R * .62; face(m, group); return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; m.position.y = R * (.55 + .45 * k); };
}
export const crabFx = { sandPuff, sandWarn, rollLane, rollWave, rollTrack, scorch, glint };
