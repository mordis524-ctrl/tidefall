// THE LIGHTHOUSE CRAB'S LOOKS: warm sand, foam and lamp light. Every number is in the look's settings (js/data/animations.js).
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
  const m = shader(group, strip(s.length, s.width, 1, s.drape), s, `float x=P.x/Rz, z=P.z, wob=.10*(n(vec2(z*.8,x*2.+4.))-.5), d=min((1.-abs(x)+wob*.6)*Rz,min(z+.1,len-z+wob*3.)); if(d<0.) discard;
    float go=k*len*1.04, full=smoothstep(go+.1,go-1.3,z+x*x*1.4), front=smoothstep(.9,.0,abs(z+x*x*1.4-go))*step(k,.985);
    float fur=z*1.15+x*x*1.9-t*2.1, ridge=smoothstep(.62,.95,sin(fur*3.1416)+.5*(n(vec2(z*2.2,x*5.))-.5)), dent=smoothstep(-.55,-.95,sin(fur*3.1416+.5));
    c=mix(deep,body*.55,.35+.4*n(P.xz*1.1)); a=.40; c=mix(c,deep*.7,dent*.6); a+=dent*.16; c=mix(c,mix(body,lit,.25),full*(.42+.42*ridge)); a=mix(a,.74,full*(.5+.5*ridge)); c=mix(c,hot,front*.7); a=max(a,front*.7);
    float edge=smoothstep(.50,.26,d)*smoothstep(0.,.07,d), late=smoothstep(.55,1.,k); c=mix(c,mix(lit,hot,.45+.55*late),edge); a=max(a,edge*.95); float under=smoothstep(.72,.50,d)*(1.-edge); c=mix(c,deep*.5,under*.5); a*=smoothstep(0.,.05,k);`, { order: 2, more: { Rz: { value: s.width / 2 }, len: { value: s.length }, hot: { value: new T.Vector3(...s.hot) } } }); m.position.y = .10;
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
    // two jaws: thick curved blades that swing together
    vec2 qv=vec2(abs(p.x)-mix(.55,.05,shut),p.y); float arc=abs(length(qv+vec2(.55,0.))-.62), th=.17*smoothstep(1.05,.1,abs(p.y))*(1.-.7*away); float jaw=smoothstep(th,th*.45,arc)*step(abs(p.y),1.05); float teeth=smoothstep(.0,.07,sin(p.y*17.)*.06+th-arc)*jaw;
    float e=1.-pow(1.-min(1.,k*1.6),2.6), wave=smoothstep(.11*(1.-k)+.02,.0,abs(r-e*1.42+.06*(n(p*7.)-.5)))*(1.-away); float pit=smoothstep(.62,.30,r+.14*(n(p*6.)-.5));
    c=deep; a=pit*.55*(1.-away); c=mix(c,foam,wave*.8); a=max(a,wave*.75); c=mix(c,mix(hot,lit,shut),jaw); a=max(a,jaw*.9*(1.-away)); c=mix(c,foam,teeth*.35);`, { order: 4, more: U }); m.position.y = .13; const bits = spray(ctx);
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
export const crabFx = { rollLane, rollTrack, snap, scorch, glint };
