// THE LIGHTHOUSE CRAB'S LOOKS: warm sand, foam and lamp light. Every number is in the look's settings (js/data/animations.js).
//   sandWarn   the ground warning of his blows
//   rollLane   where he will roll: the sand trembles in furrows, the danger runs out from him between two hot edges
//   rollTrack  the groove he leaves behind him, with the marks of his railing in it
//   snap       the big claw shuts: two curved jaws of light close, sand jumps
//   scorch     the light has caught somebody: a flare around them, sparks, smoke off the sand
//   glint      the pearl shell throws the light back: a ray from the shell to his eyes, and a flash where it hits
// The plain blow, the third blow and the sand that flies are the shared drawings of js/fx/tollFx.js (sweep, clubFall, crown) in sand colors.
import * as T from 'three';
import { sat, ease, spray } from './bossFx.js';
import { flatPlane as floor, lookShader as shader } from './lookKit.js';

const strip = (len, w, cuts, drape) => { const g = new T.PlaneGeometry(w, len, drape ? 24 : 1, drape ? 60 : cuts).rotateX(-Math.PI / 2).translate(0, 0, len / 2); if (drape) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, drape(p.getX(i), p.getZ(i))); } return g; };
function rollLane({ group, s }) {
  const m = shader(group, strip(s.length, s.width, 1, s.drape), s, `float x=P.x/Rz, z=P.z, wob=.16*(n(vec2(z*.7,sign(x)*3.+4.))-.5)+.05*(n(vec2(z*3.,x*3.))-.5), ex=max(0.,abs(x)-.62)/.38, d=min((1.-abs(x)+wob*.7)*Rz,min(z+.2-ex*ex*.9,len-z-ex*ex*1.5+wob*3.)); if(d<0.) discard;
    float go=k*len*1.04, full=smoothstep(go+.1,go-1.3,z+x*x*1.4), front=smoothstep(.9,.0,abs(z+x*x*1.4-go))*step(k,.985);
    float fur=z*1.15+x*x*1.9-t*2.1, ridge=smoothstep(.62,.95,sin(fur*3.1416)+.5*(n(vec2(z*2.2,x*5.))-.5)), dent=smoothstep(-.55,-.95,sin(fur*3.1416+.5));
    c=mix(deep,body*.55,.35+.4*n(P.xz*1.1)); a=.40; c=mix(c,deep*.7,dent*.6); a+=dent*.16; c=mix(c,mix(body,lit,.25),full*(.42+.42*ridge)); a=mix(a,.74,full*(.5+.5*ridge)); c=mix(c,hot,front*.7); a=max(a,front*.7);
    float th=.26+.20*(n(vec2(z*1.1,sign(x)*2.))-.5), edge=smoothstep(th,th*.5,d)*smoothstep(0.,.05,d)*(.62+.38*smoothstep(.2,.45,n(vec2(z*5.,d*8.)))), late=smoothstep(.35,1.,k); c=mix(c,mix(lit,hot,.45+.55*late),edge); a=max(a,edge*.95); float under=smoothstep(.72,.50,d)*(1.-edge); c=mix(c,deep*.5,under*.5); a*=smoothstep(0.,.05,k);`, { order: 2, more: { Rz: { value: s.width / 2 }, len: { value: s.length }, hot: { value: new T.Vector3(...s.hot) } } }); m.position.y = .10;
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; };
}
// The ground warning of all his blows, painted into the sand: a dark stain, embers that run to its edge until the blow lands, and a brushed
// rim that turns the same hot color as every warning in the game. shape = 'circle' (radius) or 'cone' (length, span)
function sandWarn({ group, s }) {
  const cone = s.shape === 'cone', R = (cone ? s.length : s.radius) + .35, cuts = s.drape ? 40 : 1, geo = new T.PlaneGeometry(R * 2, R * 2, cuts, cuts).rotateX(-Math.PI / 2); if (s.drape) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, s.drape(p.getX(i), p.getZ(i))); }
  const m = shader(group, geo, s, `vec2 p=P.xz; float r=length(p), g=atan(p.x,p.y), wob=.13*(n(p*1.7+3.)-.5)+.05*(n(p*6.)-.5), d=size-r; if(cone>.5) d=min(d,(half_-abs(g))*max(r,.6)*.98+min(0.,r-.5)*.0); d+=wob; if(d<0.) discard;
    float brush=n(vec2(g*(cone>.5?15.:9.),r*1.3-t*.9))*.62+n(vec2(g*31.,r*2.4-t*1.6))*.38, blot=n(p*1.5+7.), go=k*1.06, u=r/size, full=smoothstep(go,go-.20,u+.10*(brush-.5)), front=smoothstep(.13,.0,abs(u-go+.05+.10*(brush-.5)))*step(k,.97);
    c=mix(deep,body*.42,blot*.6); a=.44+.12*blot; vec3 em=mix(body*.75,mix(body,hot,.35)*1.05,brush); em=mix(em,lit*.92,smoothstep(.66,.86,brush)*.5); c=mix(c,em,full*(.50+.40*brush)); a=mix(a,.74,full*(.4+.6*brush)); c=mix(c,hot,front*.65); a=max(a,front*.75);
    float thick=.17+.10*(n(vec2(g*7.,2.))-.5), rim=smoothstep(thick,thick*.45,d)*smoothstep(.0,.035,d), dry=smoothstep(.20,.42,n(vec2(g*24.,d*9.+1.))); float late=smoothstep(.35,1.,k), beat=.5+.5*sin(t*9.); c=mix(c,mix(lit*.95,hot,.30+.55*late+.15*beat),rim); a=max(a,rim*(.62+.36*dry)); float under=smoothstep(.62,.18,d)*(1.-rim); c=mix(c,deep*.6,under*.55); a=max(a,under*.6); a*=smoothstep(0.,.07,k);`, { order: 2, more: { size: { value: R - .35 }, half_: { value: (s.span || 1) / 2 }, cone: { value: cone ? 1 : 0 }, hot: { value: new T.Vector3(...s.hot) } } }); m.position.y = .10;
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; };
}
function rollTrack({ group, s }) {
  const m = shader(group, strip(s.length, s.width, 1, s.drape), s, `float x=P.x/Rz, z=P.z, go=t*vel, d=(1.-abs(x)+.09*(n(vec2(z*1.6,2.))-.5))*Rz; if(z>go||d<0.) discard; float old=clamp((t-z/vel)/(life-len/vel),0.,1.);
    // the pattern he presses into the sand: the round of the balcony, the rail, the courses of bricks
    float ring=smoothstep(.055,.02,abs(abs(x-.30)-.10))+smoothstep(.045,.02,abs(x+.36)), bars=smoothstep(.32,.40,abs(fract(z*.9)-.5))*step(abs(x+.02),.27), bank=smoothstep(.34,.08,d), dust=n(P.xz*2.6);
    c=mix(deep,body,.30+.35*dust); a=.34; c=mix(c,deep*.8,clamp(ring+bars*.7,0.,1.)*.8); a=max(a,clamp(ring+bars*.6,0.,1.)*.52); c=mix(c,foam,bank*(.55+.45*dust)); a=max(a,bank*.62); a*=1.-old*old; a*=smoothstep(go,go-.8,z)*smoothstep(0.,1.2,z)*smoothstep(len+.2,len-1.,z);`, { order: 1, more: { Rz: { value: s.width / 2 }, len: { value: s.length }, vel: { value: s.speed }, life: { value: s.duration } } }); m.position.y = .07;
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; };
}
function snap(ctx) {
  const { group, s } = ctx, R = s.radius, U = { Rz: { value: R }, hot: { value: new T.Vector3(...s.hot) } };
  const m = shader(group, floor(R * 1.5), s, `vec2 p=P.xz/Rz; float r=length(p), shut=1.-pow(1.-min(1.,k*4.5),3.), away=smoothstep(.45,1.,k); float side=sign(p.x), g=atan(p.y,abs(p.x));
    // two curved furrows where the tips of the claw tore the sand together, a pit between them, sand that runs outward
    vec2 qv=vec2(abs(p.x)-.10,p.y+.16*n(p*3.)); float arc=length(qv+vec2(.40,0.))-.62, w=.15*smoothstep(1.02,.0,abs(p.y))*shut, cut=smoothstep(w,w*.35,abs(arc)), lip=smoothstep(.09,.0,abs(abs(arc)-w-.035))*step(.02,w)*smoothstep(1.,.6,abs(p.y));
    float e=1.-pow(1.-min(1.,k*1.6),2.6), wave=smoothstep(.16*(1.-k)+.02,.0,abs(r-e*1.42+.10*(n(p*7.)-.5)))*(1.-away)*smoothstep(.3,.6,n(vec2(g*7.,r*4.))); float pit=smoothstep(.70,.25,r+.18*(n(p*6.)-.5));
    c=deep; a=pit*.50*(1.-away); c=mix(c,foam,wave*.8); a=max(a,wave*.7); c=mix(c,foam,lip*.8); a=max(a,lip*.8*(1.-away)); c=mix(c,mix(deep*.35,hot,.75*(1.-smoothstep(.0,.35,k))),cut); a=max(a,cut*.88*(1.-away));`, { order: 4, more: U }); m.position.y = .13; const bits = spray(ctx);
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; bits(k); };
}
const face = (m, group) => { const q = new T.Quaternion(); m.onBeforeRender = (r, sc, cam) => { m.quaternion.copy(group.getWorldQuaternion(q).invert().multiply(cam.quaternion)); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); }; };
function scorch(ctx) {
  const { group, s } = ctx, R = s.radius, burn = shader(group, floor(R), s, `vec2 p=P.xz/Rz; float r=length(p)+.22*(n(p*4.)-.5), cool=smoothstep(.1,.8,k); c=mix(deep,hot*.8,smoothstep(.75,.2,r)*(1.-cool)); float vein=smoothstep(.10,.02,abs(n(p*5.+2.)-n(p*5.+9.))); c=mix(c,lit,vein*(1.-cool)*smoothstep(.9,.4,r)); a=smoothstep(.95,.55,r)*.62*(1.-smoothstep(.6,1.,k));`, { order: 3, more: { Rz: { value: R }, hot: { value: new T.Vector3(...s.hot) } } }); burn.position.y = .12;
  // tongues of light around the hero, never over the middle of them
  const lick = shader(group, new T.PlaneGeometry(R * 2.3, R * 2.6), s, `vec2 p=(q-.5)*vec2(2.,2.3)+vec2(0.,.2); float r=length(p*vec2(1.,.72)), g=atan(p.x,p.y), ray=n(vec2(g*4.,t*7.-r*3.)), on=(1.-k)*(1.-k); float ringy=smoothstep(.34,.56,r)*smoothstep(.62+.38*ray,.40+.30*ray,r); c=mix(hot,lit,smoothstep(.75,.45,r)); a=ringy*on*.92;`, { order: 7, more: { hot: { value: new T.Vector3(...s.hot) } } }); lick.position.y = .95; face(lick, group); const bits = spray(ctx);
  return (k, t) => { for (const m of [burn, lick]) { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; } bits(k); };
}
// s.to = [x, y, z] of his eyes, s.from = height it leaves the shell; both from the shell's place
function glint({ group, s }) {
  const A = new T.Vector3(0, s.from, 0), B = new T.Vector3(...(s.to || [4, 3, 0])), d = B.clone().sub(A), len = d.length(), g = new T.CylinderGeometry(1, .55, 1, 18, 14, true).translate(0, .5, 0), hit = s.flight / s.duration;
  const ray = shader(group, g, s, `float u=P.y, go=min(1.,k/hitK), on=1.-smoothstep(.55,1.,k), run=n(vec2(q.x*9.,u*6.-t*9.)); if(u>go) discard; float edge=abs(N.z); c=mix(body,lit,smoothstep(.25,.9,edge)*(.55+.45*run)); a=on*(.20+.62*smoothstep(.05,.9,edge))*(.7+.3*run)*smoothstep(0.,.06,u);`, { order: 7, more: { hitK: { value: hit } } }); ray.position.copy(A); ray.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.clone().normalize()); ray.renderOrder = 7;
  const star = (r, at, rays) => { const m = shader(group, new T.PlaneGeometry(r * 2, r * 2), s, `vec2 p=(q-.5)*2.; float r=length(p), g=atan(p.x,p.y), ry=pow(.5+.5*cos(g*cnt+.4),6.); float on=grow*(1.-smoothstep(.5,1.,k)), len=.34+.62*ry; a=on*(smoothstep(len,len*.18,r)*.85); c=mix(body,lit,smoothstep(.55,.12,r));`, { order: 8, more: { grow: { value: 0 }, cnt: { value: rays } } }); m.position.copy(at); m.material.depthTest = false; face(m, group); return m; };
  const mirror = star(1.5, A, 6), eyes = star(2.3, B, 7);
  return (k, t) => { const w = .34 * Math.min(1, k * 14) * (1 + .12 * Math.sin(t * 40)); ray.scale.set(w, len, w); for (const m of [ray, mirror, eyes]) { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; } mirror.material.uniforms.grow.value = sat(k * 10); eyes.material.uniforms.grow.value = ease((k - hit) * 9); };
}
export const crabFx = { sandWarn, rollLane, rollTrack, snap, scorch, glint };
