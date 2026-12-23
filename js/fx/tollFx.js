// THE TOLLKEEPER'S LOOKS: deep sea green, old brass and bone white foam. Every number is in the look's settings (js/data/animations.js).
//   bellRing   the sound of a bell you can see: rings of light that run out through the air and over the floor
//   bellBurst  a bell of light that jumps out of a marked circle and rings itself apart
//   bellMark   the bell drawn in a circle that is going to ring, brighter as its turn comes
//   tollWave   a ring of real water running outward along the floor, foam on its lip
//   crown      a crown of water thrown up around a heavy blow
// Painted by small shaders with solid colors (nothing brighter than the bloom can take). Local +Z = the aim direction.
import * as T from 'three';
import { tint, sat, ease, spray } from './bossFx.js';

const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}`;
function shader(group, geo, s, body, { vertex = '', side = T.DoubleSide, order = 3, more = {} } = {}) {
  const extra = Object.entries(more).map(([n, u]) => `uniform ${typeof u.value === 'number' ? 'float' : 'vec3'} ${n};`).join('');
  const m = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, side, toneMapped: false,
    uniforms: { k: { value: 0 }, t: { value: 0 }, body: { value: tint(s.color) }, lit: { value: tint(s.edge) }, deep: { value: tint(s.shadow) }, foam: { value: tint(s.foam || [.86, 1, .95]) }, ...more },
    vertexShader: `uniform float k,t; ${extra} varying vec2 q; varying vec3 P,N; void main(){ q=uv; vec3 p=position; ${vertex} P=p; N=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `uniform float k,t; uniform vec3 body,lit,deep,foam; ${extra} varying vec2 q; varying vec3 P,N; ${NOISE} void main(){ vec3 c=body; float a=1.; ${body} gl_FragColor=vec4(c,clamp(a,0.,1.));
      #include <colorspace_fragment>
    }` }));
  m.frustumCulled = false; m.renderOrder = order; group.add(m); return m;
}
const floor = r => new T.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2);
// the outline of a ship's bell: [radius, height], both 0 to 1
const BELL = [[1, 0], [.97, .05], [.86, .14], [.74, .26], [.67, .42], [.62, .6], [.57, .76], [.46, .88], [.27, .96], [.1, 1], [0, 1]].map(p => new T.Vector2(...p));

// ---------- the sound of the bell ----------
function bellRing({ group, s }) {
  const U = { R: { value: s.radius }, rings: { value: s.count || 4 } }, line = `float f=k*1.25-i*.13; if(f>0.&&f<1.){ float e=1.-pow(1.-f,1.8), d=abs(r-e*.97), w=(.030-.014*f)*(1.+.25*sin(g*9.+i*2.)*f); float on=smoothstep(w,w*.55,d)*(1.-f*f); float core=smoothstep(w*.45,w*.1,d); c=mix(c,mix(body,lit,core),step(a,on)); a=max(a,on);} `;
  const code = `vec2 p=P.xz/R; float r=length(p), g=atan(p.x,p.y); a=0.; c=body; for(float i=0.;i<5.;i++){ if(i>=rings) break; ${line} } if(a<.01) discard;`;
  const low = shader(group, floor(s.radius), s, code, { more: U, order: 4 }); low.position.y = .16;
  // in the air, around the bell itself: a few short, thick ones
  const up = shader(group, new T.PlaneGeometry(s.halo * 2, s.halo * 2), s, code.replace('P.xz/R', `P.xy/${(+s.halo).toFixed(2)}`).replace('.030-.014*f', '.060-.034*f'), { more: { ...U }, order: 8 }); up.position.y = s.height;
  up.material.depthTest = false;
  up.onBeforeRender = (r, sc, cam) => { up.quaternion.copy(group.getWorldQuaternion(new T.Quaternion()).invert().multiply(cam.quaternion)); up.updateMatrixWorld(); };
  return (k, t) => { for (const m of [low, up]) { m.material.uniforms.k.value = m === up ? Math.min(1, k * 1.7) : k; m.material.uniforms.t.value = t; } };
}

// ---------- a bell of light ----------
function bellBurst(ctx) {
  const { group, s } = ctx, H = s.height, R = s.radius;
  const bell = shader(group, new T.LatheGeometry(BELL.map(p => new T.Vector2(p.x, p.y)), 40), s, `
    float y=P.y, g=q.x*6.2832, f=1.-abs(N.z), band=smoothstep(.030,.016,abs(y-.20))+smoothstep(.022,.012,abs(y-.70))+smoothstep(.03,.015,y);
    float wave=smoothstep(.10,.02,abs(y-.33-.045*sin(g*10.))); c=mix(deep,body,.35+.65*pow(f,.8)); c=mix(c,lit,clamp(band,0.,1.)*.9); c=mix(c,lit,wave*.55);
    float jag=.10*abs(fract(y*5.+.2)*2.-1.)+.012, cr=smoothstep(jag*.5,jag*.12,abs(g-3.1416+.16*sin(y*17.))); c=mix(c,foam,cr);
    float gone=smoothstep(.45,1.,k), eat=n(vec2(g*4.,y*7.-t*1.5)); a=(.34+.62*pow(f,1.3)+.7*clamp(band,0.,1.)+wave*.3+cr)*smoothstep(0.,.05,k); a*=smoothstep(gone-.02,gone+.10,eat+.02); `, { order: 5 });
  const mark = shader(group, floor(R * 1.18), s, `vec2 p=P.xz/${R.toFixed(2)}; float r=length(p), g=atan(p.x,p.y), u=1.-k, e=1.06*(1.-u*u*u)*(1.+.035*sin(g*13.)+.05*(n(p*6.+3.)-.5)), d=e-r, w=.10+.42*u; float brush=n(vec2(g*8.,r*3.)); a=smoothstep(0.,.02,d)*max(smoothstep(w,w*.15,d)*(.4+.6*smoothstep(.3,.62,brush)),smoothstep(.10,.06,d)); c=mix(deep,body,smoothstep(w,w*.3,d)); c=mix(c,foam,smoothstep(.09,.05,d)); a*=1.-k*k;`, { order: 4 }); mark.position.y = .10;
  const drops = spray(ctx);
  return (k, t) => {
    const up = ease(sat(k / .16)), ring = Math.sin(t * 34) * .05 * Math.max(0, 1 - k * 1.6);
    bell.scale.set(R * (.62 + .30 * up + .16 * k) * (1 + ring), H * up * (1 + .10 * k), R * (.62 + .30 * up + .16 * k) * (1 - ring)); bell.rotation.z = ring * 1.2;
    for (const m of [bell, mark]) { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; } drops(k);
  };
}

// ---------- the mark of a circle that will ring ----------
function bellMark({ group, s }) {
  const R = s.radius, m = shader(group, floor(R), s, `vec2 p=vec2(P.x,-P.z)/${(R * .62).toFixed(3)}; float y=(p.y+.72)/1.35, x=abs(p.x);
    float w=y<0.?0.:y<.14?mix(.80,.66,y/.14):y<.42?mix(.66,.50,(y-.14)/.28):y<.76?mix(.50,.44,(y-.42)/.34):y<1.?.44*sqrt(max(0.,1.-pow((y-.76)/.24,2.))):0.;
    float d=min(w-x,min(y*1.35,(1.-y)*1.35+.02)), clap=.13-length(p-vec2(.055*sin(t*(5.+9.*k)),-.80)), top=abs(length(p-vec2(0.,.70))-.10)-.035;
    float on=max(smoothstep(-.012,.012,d),max(smoothstep(-.012,.012,clap),smoothstep(.012,-.012,top))), rimm=smoothstep(.075,.045,d)*step(0.,d);
    float band=smoothstep(.035,.02,abs(y-.18))+smoothstep(.03,.015,abs(y-.74)); float jag=smoothstep(.045,.02,abs(p.x+.06*sin(y*16.)))*step(.12,y)*step(y,.86);
    float hot=smoothstep(.72,1.,k), born=smoothstep(0.,.06,k); c=mix(body*.75,lit,clamp(rimm+band*.8,0.,1.)); c=mix(c,foam,jag*(.35+.65*k)); c=mix(c,foam,hot*.55); c=mix(c,foam,1.-smoothstep(0.,.14,k));
    float ink=max(smoothstep(-.10,-.04,d),max(smoothstep(-.10,-.04,clap),smoothstep(.10,.04,top))); c=mix(deep,c,on); a=ink*(.78+.22*k)*born;`, { order: 4 }); m.position.y = .12;
  // it always stands upright for the player, whatever way he looks
  m.onBeforeRender = () => {};
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; const pop = 1 + .5 * Math.max(0, 1 - k * 14) + .05 * Math.sin(t * 9) * k; m.scale.setScalar(pop); m.rotation.y = -group.rotation.y; };
}

// ---------- a ring of water ----------
function tollWave(ctx) {
  const { group, s } = ctx, seg = 128, prof = [[-.85, .02], [-.55, .22], [-.28, .62], [-.08, .92], [.10, 1], [.26, .93], [.33, .76], [.27, .58], [.20, .42], [.24, .2], [.34, .02]], pos = [], uv = [], idx = [];
  prof.forEach(([o, y], j) => { for (let i = 0; i <= seg; i++) { pos.push(o, y, i / seg * 2 * Math.PI); uv.push(i / seg, j / (prof.length - 1)); } });
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const U = { rad: { value: 1 }, tall: { value: s.height }, wide: { value: s.width } };
  const m = shader(group, geo, s, `float g=q.x*6.2832, v=q.y, lines=n(vec2(g*14.,v*5.-t*2.2)), fine=n(vec2(g*46.,v*9.-t*4.));
    c=mix(deep,body,smoothstep(.02,.36,v)); c=mix(c,body*1.35,smoothstep(.55,.72,lines)*.7); float lip=smoothstep(.34,.44,v+.10*(lines-.5))*smoothstep(.70,.56,v-.10*(fine-.5)); c=mix(c,foam,lip); c=mix(c,foam,smoothstep(.90,.98,v+.08*(fine-.5))); c=mix(c,foam,smoothstep(.74,.8,fine)*.6*smoothstep(.1,.4,v));
    a=.95*smoothstep(0.,.16,v+.10*(lines-.3))*(1.-smoothstep(.80,1.,k));`, { more: U, order: 5, vertex: `float g=position.z, r=rad+position.x*wide*(1.+.18*sin(g*7.+t*3.)), wob=1.+.16*sin(g*9.-t*5.)+.09*sin(g*17.+t*7.); p=vec3(sin(g)*r,position.y*tall*wob*(1.-smoothstep(.7,1.,k)*.7)+.05,cos(g)*r);` });
  return (k, t) => { const u = m.material.uniforms; u.k.value = k; u.t.value = t; u.rad.value = Math.max(.3, s.from + (s.radius - s.from) * k); u.tall.value = s.height * Math.min(1, k * 9); };
}

// ---------- a crown of water ----------
function crown(ctx) {
  const { group, s } = ctx, m = shader(group, new T.CylinderGeometry(1, 1, 1, 96, 14, true).translate(0, .5, 0), s, `float g=q.x*6.2832, v=q.y, teeth=.46+.30*n(vec2(g*3.4,3.))+.26*abs(sin(g*5.5+2.*n(vec2(g*2.,1.)))), top=teeth*1.02, d=top-v; if(d<0.) discard;
    float lines=n(vec2(g*17.,v*3.-t*5.)); c=mix(deep,body,smoothstep(0.,.5,v)); c=mix(c,body*1.4,smoothstep(.55,.75,lines)*.6); c=mix(c,foam,smoothstep(.17,.05,d+.10*(lines-.5))); c=mix(c,foam,smoothstep(.72,.8,lines)*.5); float eat=smoothstep(.40,1.,k); a=.94*smoothstep(eat-.05,eat+.12,lines*.8+.25);`,
  { order: 5, vertex: `float fl=position.y; p.xz*=${(+s.radius).toFixed(2)}*(.62+.42*(1.-pow(1.-k,3.))+.55*fl*fl*(.4+.6*k)); p.y=fl*${(+s.height).toFixed(2)}*sin(min(1.,k*1.12+.10)*3.1416)*1.06;` }), drops = spray(ctx);
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; drops(k); };
}

export const tollFx = { bellRing, bellBurst, bellMark, tollWave, crown };
