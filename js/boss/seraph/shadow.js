// HER SHADOW on the floor while she is up there, and the cracks her landings leave. The rules (where is it safe?) are in safe(): the same math the picture uses.
// The shadow is made of feathers that bend like spokes in a wind. Between some of them moonlight comes through: stand there.
import * as T from 'three';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), TAU = Math.PI * 2, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const NOISE = 'float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}', END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
export function createShadow(scene, spec, look) {
  const C = x => ({ value: new T.Color(x) }), u = { k: { value: 0 }, g0: { value: 0 }, num: { value: spec.gaps }, bend: { value: spec.bend }, wide: { value: spec.wide }, core: { value: spec.body }, warn: { value: 0 }, hit: { value: 0 }, time: { value: 0 }, grow: { value: 1 }, ink: C(look.ink), vein: C(look.vein), edge: C(look.edge), moon: C(look.moon) }, R = 46;
  const m = new T.Mesh(new T.CircleGeometry(R, 72).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, uniforms: u, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 p;uniform float k,g0,num,bend,wide,core,warn,hit,time,grow;uniform vec3 ink,vein,edge,moon;' + NOISE + `void main(){float l=length(p),a=atan(p.x,p.y)-bend*l-g0,step_=6.28318/num;float i=floor(a/step_+.5),d=a-i*step_;float slant=1./sqrt(1.+bend*bend*l*l);float m=abs(d)*l*slant;            // m: metres from the middle of the nearest gap
        float side=d*l*slant;float saw=.13*abs(fract(l*.62+(side>0.?0.:.5))-.5)*2.+.10*(n(vec2(l*3.,i*7.+sign(side)*3.))-.5);float w=wide-.10;float gap=smoothstep(w+saw+.10,w+saw-.10,m)*smoothstep(core,core+.7,l);
        // the feathers in between: three to a bundle, each with a dark middle line and fine barbs
        float half_=max(.01,step_*.5*l*slant-wide),x=(m-wide)/half_;float f=fract(x*1.5+.0),mid=abs(f-.5)*2.;float seam=smoothstep(.80,1.,mid)*smoothstep(2.,5.,l);float barb=.5+.5*sin((l*1.5-abs(f-.5)*2.6*half_)*3.4+n(p*2.)*2.);float lay=(l-1.5*(1.-mid*mid))/4.6+floor(x*1.5)*.37+i*.21;float fr=fract(lay),row=smoothstep(.10,.0,fr)*smoothstep(3.,5.,l),deep=smoothstep(.0,.9,fr);float quill=smoothstep(.09,.0,abs(f-.5));
        float body=1.-smoothstep(core-.25,core+.05,l+.18*(n(vec2(atan(p.x,p.y)*5.,1.))-.5));
        float creep=smoothstep(.0,.25,warn*1.25-abs(1.-l/26.)*0.-(1.-n(p*.9+3.))*.35);float veins=(quill*.8*(.35+.65*deep)+seam*.30+row*.75+barb*.20*deep)*creep*(1.-body);
        vec3 c=ink+vein*(veins*(.25+.75*warn*warn)+seam*.05+row*.07);float rim=smoothstep(.42,.05,m-w-saw)*step(0.,m-w-saw)*smoothstep(core,core+1.,l);c+=mix(vein,edge,.5)*rim*(.45+.75*warn);c+=(vein*(.30+.55*barb*deep)+mix(edge,vec3(1.),.35)*(quill+row*.8+seam*.5)*.95)*hit*(1.-body);
        float al=.93;float shim=.75+.25*sin(side*2.4+time*1.3)*sin(l*.8-time*.9);float ray=.5+.5*n(vec2(side*3.1+7.,l*.22+time*.25));vec3 mc=moon*(1.0+.45*ray)+edge*.12*smoothstep(.6,1.,m/w);float ma=(.42+.26*ray)*(.55+.45*smoothstep(1.,.2,m/w));ma+=.10*shim;c=mix(c,mc,gap);al=mix(al,ma,gap);
        float reach=smoothstep(grow*50.,grow*50.-5.,l+3.*n(p*.4));gl_FragColor=vec4(c,al*k*reach);` + END }));
  m.position.y = .055; m.renderOrder = 1; m.frustumCulled = false; m.visible = false; m.userData.painted = true; scene.add(m);
  // the moonlight standing in the gaps: thin walls of light that fade upward
  const S = { x: 0, z: 0, g0: 0, to: 0, k: 0, want: 0, speed: 2, warn: 0, hit: 0, mesh: m, slideT: 1, slideS: 1, from: 0,
    place(x, z, g0) { S.x = x; S.z = z; S.g0 = S.to = S.from = g0; S.slideT = S.slideS = 1; m.position.x = x; m.position.z = z; },
    slide(by, s) { S.from = S.g0; S.to = S.g0 + by; S.slideS = s; S.slideT = 0; },
    // how far (x, z) is inside the light: more than 0 = safe
    safe(x, z) { const dx = x - S.x, dz = z - S.z, l = Math.hypot(dx, dz); if (l < spec.body + .35) return -1; const st = TAU / spec.gaps; let a = wrap(Math.atan2(dx, dz) - spec.bend * l - S.g0); a -= Math.round(a / st) * st; return spec.wide + .15 - Math.abs(a) * l / Math.sqrt(1 + (spec.bend * l) ** 2); },
    // the nearest gap's angle for somebody at (x, z), so that the first light always opens close by
    aim(x, z, off) { const dx = x - S.x, dz = z - S.z; return Math.atan2(dx, dz) - spec.bend * Math.hypot(dx, dz) + off; },
    update(dt) { u.time.value += dt; if (S.slideT < S.slideS) { S.slideT = Math.min(S.slideS, S.slideT + dt); const q = S.slideT / S.slideS; S.g0 = S.from + (S.to - S.from) * q * q * (3 - 2 * q); } S.k += clamp(S.want - S.k, -dt * S.speed * 1.4, dt * S.speed); S.hit = Math.max(0, S.hit - dt * 3.2); u.k.value = S.k * S.k * (3 - 2 * S.k); u.g0.value = S.g0; u.warn.value = S.warn; u.hit.value = S.hit * S.hit; m.visible = S.k > .003; },
    grow: u.grow, clear() { S.k = S.want = S.warn = S.hit = 0; m.visible = false; }, dispose() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } };
  return S;
}
// the shape of her, high up, that slides over the floor before anybody has seen her
export function passingShadow(scene, look) {
  const u = { k: { value: 0 }, flap: { value: 0 }, ink: { value: new T.Color(look.ink) } }, m = new T.Mesh(new T.PlaneGeometry(34, 20).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, uniforms: u, vertexShader: 'varying vec2 p;void main(){p=vec2(position.x,-position.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 p;uniform float k,flap;uniform vec3 ink;' + NOISE + `void main(){float x=abs(p.x)/(1.-.16*flap),y=p.y;float s=0.;s=max(s,smoothstep(.95,.45,length(vec2(x*1.1,(y+.6)*.42))));                             // body and legs
        float top=3.2*sin(clamp(x/15.,0.,1.)*2.1)+.9;float t=clamp(x/15.5,0.,1.);float f=fract(x*.62),tip=abs(f-.5)*2.;float low=top-(2.2+5.6*sin(t*2.5)*(.8+.2*t))*(1.-.30*tip*tip)+.0;s=max(s,smoothstep(-.35,.35,top-y)*smoothstep(-.35,.35,y-low)*smoothstep(15.6,14.6,x));                     // wings, feather by feather
        float bl=abs((y+1.2)+(x-1.5)*.55);s=max(s,smoothstep(.34,.10,bl)*step(1.2,x)*smoothstep(7.6,7.2,x));gl_FragColor=vec4(ink,s*k*.82);` + END })); m.renderOrder = 2; m.visible = false; m.userData.painted = true; m.frustumCulled = false; scene.add(m);
  return { m, at(x, z, k, flap = 0, face = 0) { m.position.set(x, .05, z); m.rotation.y = face; u.k.value = k; u.flap.value = flap; m.visible = k > .01; }, dispose() { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } };
}
// broken stone where she came down: cracks like the veins of a feather, rose light in them that goes out
export function scars(scene, look) {
  const live = [], geo = new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2);
  return { add(x, z, r = 3.5, life = 9, face = 0, two = 1) { const u = { t: { value: 0 }, life: { value: life }, seed: { value: Math.random() * 50 }, two: { value: two }, hot: { value: new T.Color(look.hot) }, deep: { value: new T.Color(look.deep) } }, m = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, uniforms: u, vertexShader: 'varying vec2 p;varying vec2 w;void main(){p=position.xz;w=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 p;varying vec2 w;uniform float t,life,seed,two;uniform vec3 hot,deep;' + NOISE + `void main(){float l=length(p),a=atan(p.y,p.x);vec2 q=w*1.3+seed;float cr=1.;for(int i=0;i<3;i++){float k=float(i);cr=min(cr,abs(sin(a*(3.+k*1.5)+seed*(1.+k)+n(q*(1.2+k))*2.6))*(.25+l*1.7)*(1.+k*.45));}
        float reach=1.-smoothstep(.45,1.,l+.30*n(q*1.6));float line=(1.-smoothstep(.015,.085,cr))*reach;float sl=abs(abs(p.x)-.10*two);float cut=(1.-smoothstep(.012,.05,sl+.02*n(q*5.)))*smoothstep(.24,.10,abs(p.y+.04));line=max(line,cut*step(.5,two));float pit=(1.-smoothstep(.05,.55,l+.2*(n(q*2.5)-.5)))*.6;
        float grow=smoothstep(0.,.10,t-l*.10);float heat=exp(-t*.8);vec3 c=deep*.5+hot*line*heat*1.5+vec3(1.,.8,.8)*line*heat*heat*exp(-l*2.2)*1.3+hot*heat*heat*exp(-l*4.)*.35;gl_FragColor=vec4(c,max(line*.92,pit)*grow*(1.-smoothstep(life*.6,life,t)));` + END })); m.scale.setScalar(r); m.rotation.y = face; m.position.set(x, .03, z); m.renderOrder = 1; m.userData.painted = true; scene.add(m); live.push({ m, u, life }); if (live.length > 8) live[0].u.t.value = Math.max(live[0].u.t.value, live[0].life - .5); },
    update(dt) { for (let i = live.length - 1; i >= 0; i--) { const c = live[i]; c.u.t.value += dt; if (c.u.t.value > c.life) { c.m.removeFromParent(); c.m.material.dispose(); live.splice(i, 1); } } }, clear() { for (const c of live) { c.m.removeFromParent(); c.m.material.dispose(); } live.length = 0; } };
}
// a blow's ring: torn air that runs out over the ground, sharp in front, ragged behind. add(x, z, from, to, seconds, color, strength)
export function gusts(scene) {
  const live = [], geo = new T.CircleGeometry(1, 64).rotateX(-Math.PI / 2);
  return { add(x, z, r0, r1, life, color, a = 1) { const u = { k: { value: 0 }, a: { value: a }, seed: { value: Math.random() * 60 }, c: { value: new T.Color(color) } }, m = new T.Mesh(geo, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -5, uniforms: u, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 p;uniform float k,a,seed;uniform vec3 c;' + NOISE + `void main(){float l=length(p),t=atan(p.x,p.y);float wob=.05*(n(vec2(t*5.+seed,seed))-.5)+.025*(n(vec2(t*17.,seed))-.5);float d=(.95+wob-l);if(d<0.)discard;float st=n(vec2(t*26.+seed,l*2.2-k*2.))*.6+n(vec2(t*71.,l*3.+seed))*.4;float front=smoothstep(.045,.0,d);float tail=exp(-d*(5.+9.*k))*smoothstep(.28+.45*k,.75,st+.25*exp(-d*9.));
        float v=(front*.95+tail*.75)*pow(1.-k,1.35)*a;vec3 q=mix(c,vec3(1.,.95,.95),front*.55);gl_FragColor=vec4(q*v,v*.35);` + END })); m.position.set(x, .10, z); m.renderOrder = 3; m.userData.painted = true; scene.add(m); live.push({ m, u, r0, r1, life, t: 0 }); },
    update(dt) { for (let i = live.length - 1; i >= 0; i--) { const s = live[i]; s.t += dt; const k = Math.min(1, s.t / s.life), e = 1 - (1 - k) ** 2.4; s.m.scale.setScalar(s.r0 + (s.r1 - s.r0) * e); s.u.k.value = k; if (k >= 1) { s.m.removeFromParent(); s.m.material.dispose(); live.splice(i, 1); } } },
    clear() { for (const s of live) { s.m.removeFromParent(); s.m.material.dispose(); } live.length = 0; } };
}
