// THE TOLLKEEPER'S LOOKS: deep sea green, old brass and bone white foam. Every number is in the look's settings (js/data/animations.js).
//   bellRing   the sound of a bell you can see: rings of light that run out through the air and over the floor
//   blaze      light runs into the crack of his bell before he strikes it
//   bellBurst  a bell of light that jumps out of a marked circle and rings itself apart
//   bellMark   the bell drawn in a circle that is going to ring, brighter as its turn comes
//   thread     light that runs from bell to bell in their order
//   tollWave   a ring of real water running outward along the floor, foam on its lip
//   crown      a crown of water thrown up around a heavy blow
//   sweep      a fan of water behind the swinging club      clubFall   where it lands
//   dryStone   a toll stone that stays dry: "stand here"
// SPEED: a size or a count goes into the shader as a uniform (`more`), never written into its code: every other text is another program, and
// the loading screen can only prepare the one it knows (a hitch in the middle of the fight).
// Painted by small shaders with solid colors (nothing brighter than the bloom can take). Local +Z = the aim direction.
import * as T from 'three';
import { sat, ease, spray } from './bossFx.js';
import { flatPlane as floor, lookShader as shader } from './lookKit.js';

// the outline of a ship's bell: [radius, height], both 0 to 1
const BELL = [[1, 0], [.97, .05], [.86, .14], [.74, .26], [.67, .42], [.62, .6], [.57, .76], [.46, .88], [.27, .96], [.1, 1], [0, 1]].map(p => new T.Vector2(...p));

// ---------- the sound of the bell ----------
function bellRing({ group, s }) {
  const U = { R: { value: s.radius }, rings: { value: s.count || 4 } }, line = `float f=k*1.25-i*.13; if(f>0.&&f<1.){ float e=1.-pow(1.-f,1.8), d=abs(r-e*.97), w=(.030-.014*f)*(1.+.25*sin(g*9.+i*2.)*f); float on=smoothstep(w,w*.55,d)*(1.-f*f); float core=smoothstep(w*.45,w*.1,d); c=mix(c,mix(body,lit,core),step(a,on)); a=max(a,on);} `;
  const code = `vec2 p=P.xz/R; float r=length(p), g=atan(p.x,p.y); a=0.; c=body; for(float i=0.;i<5.;i++){ if(i>=rings) break; ${line} } if(a<.01) discard;`;
  const low = shader(group, floor(s.radius), s, code, { more: U, order: 4 }); low.position.y = .16;
  // in the air, around the bell itself: a few short, thick ones
  const up = shader(group, new T.PlaneGeometry(s.halo * 2, s.halo * 2), s, code.replace('P.xz/R', 'P.xy/Rz').replace('.030-.014*f', '.060-.034*f'), { more: { ...U, Rz: { value: +s.halo } }, order: 8 }); up.position.y = s.height;
  up.material.depthTest = false;
  up.onBeforeRender = (r, sc, cam) => { up.quaternion.copy(group.getWorldQuaternion(new T.Quaternion()).invert().multiply(cam.quaternion)); up.updateMatrixWorld(); };
  return (k, t) => { for (const m of [low, up]) { m.material.uniforms.k.value = m === up ? Math.min(1, k * 1.7) : k; m.material.uniforms.t.value = t; } };
}

// ---------- before he rings ----------
// Light is drawn into the crack: thin streaks run in from all around, and the glow around the bell grows until he strikes.
function blaze({ group, s }) {
  const m = shader(group, new T.PlaneGeometry(s.radius * 2, s.radius * 2), s, `vec2 p=(q-.5)*2.; float r=length(p), g=atan(p.y,p.x), id=floor(g*cnt/6.2832), f=fract(g*cnt/6.2832)-.5, z=h(vec2(id,2.));
    float on=smoothstep(0.,.12,k)*(1.-smoothstep(.95,1.,k)), pow_=k*k, u=fract(z+t*(.9+.5*z)), at=1.-u*.86, streak=smoothstep(.16+.10*r,.02,abs(f))*smoothstep(.17,.0,abs(r-at))*smoothstep(1.,.8,r)*smoothstep(.10,.25,r);
    // the glow stands around the bell, not on it: the crack itself has to be seen
    float glow=pow(max(0.,1.-r),1.5)*smoothstep(.06,.40,r)*2.1, slit=smoothstep(.045*pow_+.012,.0,abs(p.x+.012*sin(p.y*60.)))*smoothstep(.30,.12,abs(p.y)); c=mix(body,lit,clamp(streak*.6+glow*pow_*.5,0.,1.)); c=mix(c,foam,slit*.7); a=on*clamp(glow*(.15+.75*pow_)+streak*(.35+.6*k)+slit*pow_*.8,0.,.92); if(a<.01) discard;`, { order: 8, more: { cnt: { value: s.count } } });
  m.position.y = s.height; m.material.depthTest = false; const turn = new T.Quaternion();
  m.onBeforeRender = (r, sc, cam) => { m.quaternion.copy(group.getWorldQuaternion(turn).invert().multiply(cam.quaternion)); m.updateMatrixWorld(); m.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, m.matrixWorld); };
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; };
}

// ---------- a bell of light ----------
function bellBurst(ctx) {
  const { group, s } = ctx, H = s.height, R = s.radius;
  const bell = shader(group, new T.LatheGeometry(BELL.map(p => new T.Vector2(p.x, p.y)), 40), s, `
    float y=P.y, g=q.x*6.2832, f=1.-abs(N.z), band=smoothstep(.030,.016,abs(y-.20))+smoothstep(.022,.012,abs(y-.70))+smoothstep(.03,.015,y);
    float wave=smoothstep(.10,.02,abs(y-.33-.045*sin(g*10.))); c=mix(deep,body,.35+.65*pow(f,.8)); c=mix(c,lit,clamp(band,0.,1.)*.9); c=mix(c,lit,wave*.55);
    float jag=.10*abs(fract(y*5.+.2)*2.-1.)+.012, cr=smoothstep(jag*.5,jag*.12,abs(g-3.1416+.16*sin(y*17.))); c=mix(c,foam,cr);
    float gone=smoothstep(.45,1.,k), eat=n(vec2(g*4.,y*7.-t*1.5)); a=(.34+.62*pow(f,1.3)+.7*clamp(band,0.,1.)+wave*.3+cr)*smoothstep(0.,.05,k); a*=smoothstep(gone-.02,gone+.10,eat+.02); `, { order: 5 });
  const mark = shader(group, floor(R * 1.18), s, `vec2 p=P.xz/Rz; float r=length(p), g=atan(p.x,p.y), u=1.-k, e=1.06*(1.-u*u*u)*(1.+.035*sin(g*13.)+.05*(n(p*6.+3.)-.5)), d=e-r, w=.10+.42*u; float brush=n(vec2(g*8.,r*3.)); a=smoothstep(0.,.02,d)*max(smoothstep(w,w*.15,d)*(.4+.6*smoothstep(.3,.62,brush)),smoothstep(.10,.06,d)); c=mix(deep,body,smoothstep(w,w*.3,d)); c=mix(c,foam,smoothstep(.09,.05,d)); a*=1.-k*k;`, { order: 4, more: { Rz: { value: R } } }); mark.position.y = .10;
  const drops = spray(ctx);
  return (k, t) => {
    const up = ease(sat(k / .16)), ring = Math.sin(t * 34) * .05 * Math.max(0, 1 - k * 1.6);
    bell.scale.set(R * (.62 + .30 * up + .16 * k) * (1 + ring), H * up * (1 + .10 * k), R * (.62 + .30 * up + .16 * k) * (1 - ring)); bell.rotation.z = ring * 1.2;
    for (const m of [bell, mark]) { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; } drops(k);
  };
}

// ---------- the mark of a circle that will ring ----------
// Dark water with his bell in it, small and dim until its turn comes. s.soon = the last seconds: then it heats up from the rim inward, so the next one is
// always the hottest. s.drape = see js/fx/bossFx.js. s.posts = [x, z] of columns nearby, seen from the mark: where one of them stands in front of it
// the mark is drawn once more over the stone, so its circle is always whole
function bellMark({ group, s }) {
  const R = s.radius, side = R * 2.3, cuts = s.drape ? 40 : 1, geo = new T.PlaneGeometry(side, side, cuts, cuts).rotateX(-Math.PI / 2); if (s.drape) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, s.drape(p.getX(i), p.getZ(i))); }
  const posts = (s.posts || []).slice(0, 4), U = { Rz: { value: R }, heat: { value: 0 }, over: { value: 0 }, hot: { value: new T.Vector3(...s.hot) } }; for (let i = 0; i < 4; i++) U['post' + i] = { value: new T.Vector3(...(posts[i] || [0, 0]), posts[i] ? 3.6 : 0) };
  U.eye = { value: new T.Vector3() };   // the camera, seen from the mark
  const code = `
    if(over>.5){ vec3 D=eye-P; float hit=0.; vec3 po; for(int i=0;i<4;i++){ po=i==0?post0:i==1?post1:i==2?post2:post3; float s=clamp(dot(po.xy-P.xz,D.xz)/dot(D.xz,D.xz),0.,po.z/max(.1,D.y)); if(po.z>.1&&length(P.xz+D.xz*s-po.xy)<(D.y*s<.6?1.02:.80)) hit=1.; } if(hit<.5) discard; }
    float rr=length(P.xz)/Rz; vec2 p=vec2(P.x,-P.z)/(Rz*(.30+.17*smoothstep(0.,.10,heat)+.07*smoothstep(.42,.62,heat))); float y=(p.y+.72)/1.35, x=abs(p.x);
    float w=y<0.?0.:y<.14?mix(.80,.66,y/.14):y<.42?mix(.66,.50,(y-.14)/.28):y<.76?mix(.50,.44,(y-.42)/.34):y<1.?.44*sqrt(max(0.,1.-pow((y-.76)/.24,2.))):0.;
    float d=min(w-x,min(y*1.35,(1.-y)*1.35+.02)), clap=.13-length(p-vec2(.055*sin(t*(5.+9.*heat)),-.80)), top=abs(length(p-vec2(0.,.70))-.10)-.035;
    float on=max(smoothstep(-.012,.012,d),max(smoothstep(-.012,.012,clap),smoothstep(.012,-.012,top))), rimm=smoothstep(.075,.045,d)*step(0.,d);
    float band=smoothstep(.035,.02,abs(y-.18))+smoothstep(.03,.015,abs(y-.74)); float jag=smoothstep(.045,.02,abs(p.x+.06*sin(y*16.)))*step(.12,y)*step(y,.86);
    float born=smoothstep(0.,.03,k), fill=smoothstep(1.-heat-.03,1.-heat,rr)*step(.001,heat);
    // the disc: dark water, and heat that runs in from the rim
    // far off in the order: a dim pool with a thin broken line. The one after next wakes up, the next one burns
    float wake=smoothstep(0.,.10,heat), now=smoothstep(.42,.62,heat);
    vec3 disc=mix(deep,body*.42,.35+.3*n(P.xz*1.3+t*.4)); disc=mix(disc,hot*(.62+.2*heat),fill*.92); float da=mix(.50,mix(.56,.82,fill),wake)*smoothstep(1.,.95-.03*wake,rr);
    float line=smoothstep(mix(.022,.030,wake),mix(.010,.014,wake),abs(rr-.962)), under=smoothstep(.055,.035,abs(rr-.955)); vec3 rc=mix(lit*.80,mix(lit,hot,now),wake);
    c=disc; a=da; c=mix(c,deep,under*.8); a=max(a,under*.75); c=mix(c,rc,line); a=max(a,line*mix(.80,1.,wake));
    float ink=max(smoothstep(-.10,-.04,d),max(smoothstep(-.10,-.04,clap),smoothstep(.10,.04,top))); c=mix(c,deep,ink); a=max(a,ink*mix(.72,.9,wake));
    vec3 b=mix(body*1.15,lit,clamp(rimm+band*.8,0.,1.)); b=mix(b,foam,jag*(.35+.65*heat)); b=mix(b,foam,now*.8); b=mix(b,foam,1.-smoothstep(0.,.05,k)); c=mix(c,b,on); a=max(a,on*mix(.80,1.,wake)); a*=born*(1.-.30*over);`, make = (more, order) => { const m = shader(group, geo, s, code, { order, more }); m.position.y = .13; return m; }, m = make(U, 2), all = [m];
  if (posts.length) { const o = make({ ...U, over: { value: 1 } }, 3); o.material.depthTest = false; o.onBeforeRender = (r, sc, cam) => { U.eye.value.setFromMatrixPosition(cam.matrixWorld).sub(o.getWorldPosition(new T.Vector3())); o.material.uniformsNeedUpdate = true; }; all.push(o); }
  return (k, t) => { U.heat.value = sat((t - s.duration + s.soon) / s.soon) ** 1.4; const pop = 1 + .12 * Math.max(0, 1 - t * 5); for (const o of all) { const u = o.material.uniforms; u.k.value = k; u.t.value = t; o.scale.set(pop, 1, pop); o.rotation.y = -group.rotation.y; } };
}

// ---------- the order of the bells ----------
// A thread of light runs from bell to bell in the order they ring. s.spots = the places, from the middle of them.
function thread({ group, s }) {
  const P = s.spots || [[-2, 0], [2, 0]], pos = [], uv = [], idx = [], half = .16;
  P.slice(1).forEach((b, i) => { const a = P[i], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = -dz / l * half, nz = dx / l * half, cut = Math.min(.9, l * .24), ux = dx / l, uz = dz / l, k = pos.length / 3;
    pos.push(a[0] + ux * cut + nx, 0, a[1] + uz * cut + nz, a[0] + ux * cut - nx, 0, a[1] + uz * cut - nz, b[0] - ux * cut + nx, 0, b[1] - uz * cut + nz, b[0] - ux * cut - nx, 0, b[1] - uz * cut - nz); uv.push(i, 0, i, 1, i + .999, 0, i + .999, 1); idx.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => +(i % 3 === 1)), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = shader(group, g, s, `float i=floor(q.x), u=fract(q.x), v=abs(q.y-.5)*2., born=smoothstep(0.,.25,t-lA-(i+1.)*lE), due=(t-bA)/bE-i, near=smoothstep(-2.,-.2,due); if(due>1.||born<=0.) discard;
    float arrow=smoothstep(.30,.12,abs(fract(u*3.-t*1.5+v*.45)-.5)), edge=smoothstep(1.,.55,v); c=mix(body*1.2,mix(lit,foam,.35),near); a=edge*arrow*born*mix(.30,1.,near)*(1.-smoothstep(.6,1.,due));`, { order: 3, more: { lA: { value: s.lightAt || 1 }, lE: { value: s.lightEvery || .3 }, bA: { value: s.beatAt || 4 }, bE: { value: s.beatEvery || .5 } } }); m.position.y = .17;
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; };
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
// One closed shape: foam on the floor, then a wall that flares into torn tips. `teeth` around it; `drops: false` = no spray (many at once).
function crown(ctx) {
  const { group, s } = ctx, skirt = s.skirt ?? .5, prof = [[skirt, 0], [skirt * .45, .03], [0, .05], [-.06, .22], [-.08, .42], [-.03, .62], [.08, .82], [.24, 1]].map(([o, y]) => new T.Vector2(1 + o, y));
  const m = shader(group, new T.LatheGeometry(prof, 120), s, `float g=q.x*6.2832, v=q.y, u=clamp((v-.2857)/.7143,0.,1.);
    float jag=abs(fract(g*(tee/6.2832)+.18*n(vec2(g*2.,1.)))*2.-1.), top=.50+.34*jag+.26*(n(vec2(g*2.6,3.))-.5), d=top-u; if(d<0.) discard;
    float lines=n(vec2(g*(tee*1.5),u*3.2-t*4.5)), fine=n(vec2(g*31.,u*8.-t*6.)); c=mix(deep,body,smoothstep(-.05,.42,u)); c=mix(c,body*1.5+.03,smoothstep(.56,.76,lines)*.55); c=mix(c,foam,smoothstep(.15,.05,d+.09*(lines-.5))); c=mix(c,foam,smoothstep(.74,.82,fine)*.65*smoothstep(.1,.35,u)); if(!gl_FrontFacing) c*=.72;
    float out_=1.-v/.2857; a=.97; if(v<.2857){ c=mix(foam,body,smoothstep(.35,.8,n(vec2(g*9.,v*9.+t)))*.5); a=smoothstep(1.,.35,out_+.6*(n(vec2(g*7.,v*6.-t))-.5)); }
    float gone=smoothstep(.62,1.,k); a*=smoothstep(gone,gone+.12,1.02-u*.55+.25*(fine-.5)*gone)*(1.-gone*gone);`,
  { order: 5, more: { Rz: { value: +s.radius }, Hz: { value: +s.height }, tee: { value: s.teeth || 11 } }, vertex: `float fl=position.y, up=sin(min(1.,k*1.02+.12)*3.1416); p.xz*=Rz*(.70+.30*(1.-pow(1.-k,3.))+.10*k); p.y=fl*Hz*up+.05;` }), drops = s.drops === false ? null : spray(ctx);
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; drops?.(k); };
}

// ---------- a dry place, "stand here" ----------
// The stone's own brass lights up: a warm band hugs the rim, light rises off it like a thin curtain, sparks climb. Drawn on top of the
// stone (s.lift = its height), never over it: the carving stays to be seen.
function dryStone({ group, s }) {
  const R = s.radius, top = s.lift || 0, H = s.height, U = { beat: { value: 0 }, Rz: { value: R } };
  const band = shader(group, flatPlaneRing(R * .78, R * 1.03), s, `float r=length(P.xz)/Rz, g=atan(P.x,P.z), run=.5+.5*cos(g*3.-t*3.4); float line=smoothstep(.028,.012,abs(r-.985)), soft=smoothstep(.79,.98,r); c=mix(body,lit,clamp(line+run*.35,0.,1.)); a=(line*(.8+.2*beat)+soft*(.20+.30*run)*(.7+.3*beat))*smoothstep(0.,.08,k)*(1.-smoothstep(.93,1.,k));`, { order: 4, more: U }); band.position.y = top + .05;
  const veil = shader(group, new T.CylinderGeometry(R * 1.0, R * .985, H, 72, 1, true).translate(0, H / 2, 0), s, `float g=q.x*6.2832, v=q.y, ray=n(vec2(g*9.+t*.35,t*.5))*.6+n(vec2(g*23.-t*.5,3.))*.4; c=mix(lit,body,smoothstep(0.,.5,v)); a=pow(1.-v,2.4)*(.08+.62*smoothstep(.42,.75,ray))*smoothstep(0.,.10,k)*(1.-smoothstep(.93,1.,k)); if(a<.01) discard;`, { order: 5 }); veil.position.y = top + .04; veil.material.blending = T.AdditiveBlending;
  // the sign: a star of light that stands over every dry place
  const star = shader(group, new T.PlaneGeometry(1.7, 1.7), s, `vec2 p=(q-.5)*2.; float r=length(p), x=abs(p.x), y=abs(p.y); float ray=max(smoothstep(.10*(1.-y*.95),0.,x)*step(y,1.),smoothstep(.10*(1.-x*1.35),0.,y)*step(x,.74)), core=smoothstep(.30,.0,r); c=mix(body,lit,clamp(core*1.4+ray*.4,0.,1.)); a=clamp(ray*.95+core+.22*smoothstep(1.,.1,r),0.,1.)*smoothstep(0.,.10,k)*(1.-smoothstep(.93,1.,k)); if(a<.01) discard;`, { order: 6 });
  const q = new T.Quaternion(); star.onBeforeRender = (r, sc, cam) => { star.quaternion.copy(group.getWorldQuaternion(q).invert().multiply(cam.quaternion)); star.updateMatrixWorld(); star.modelViewMatrix.multiplyMatrices(cam.matrixWorldInverse, star.matrixWorld); };
  return (k, t) => { U.beat.value = .5 + .5 * Math.sin(t * 6); for (const m of [band, veil, star]) { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; } star.position.y = top + H * .95 + .14 * Math.sin(t * 2.6); star.scale.setScalar((.86 + .14 * Math.sin(t * 6)) * Math.min(1, k * 12)); };
}
const flatPlaneRing = (a, b) => new T.RingGeometry(a, b, 72, 1).rotateX(-Math.PI / 2);

// ---------- the sweep of the club ----------
// A fan of sea water dragged through the air by the clapper, from one side to the other. s.side = 1: from his right to his left, -1: back.
function sweep({ group, s }) {
  const half = s.span / 2, seg = 56, rows = 8, pos = [], uv = [], idx = [];
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= seg; i++) { const u = i / seg, v = j / rows, a = (-half + 2 * half * u) * (s.side || 1), r = s.radius * (.34 + .66 * v), y = s.height * (1 - .62 * v) + .25 * Math.sin(u * 3.14); pos.push(Math.sin(a) * r, y, Math.cos(a) * r); uv.push(u, v); }
  for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(pos.map((_, i) => +(i % 3 === 1)), 3)); g.setIndex(idx);
  const m = shader(group, g, s, `float u=q.x, v=q.y, f=1.16*(1.-pow(1.-min(1.,k/.52),1.25)), back=f-u, len=.95*(1.-.45*smoothstep(.5,1.,k)); if(back<0.) discard;
    float tail=1.-smoothstep(0.,len,back), line=n(vec2(v*17.,u*5.-k*3.)), fine=n(vec2(v*42.,u*9.-k*5.)), rag=n(vec2(u*16.,k*4.)); float lip=smoothstep(.80,.93,v+.10*(rag-.5)), cut=smoothstep(1.,.95,v+.07*rag);
    c=mix(deep,body,smoothstep(.05,.7,v)); c=mix(c,body*1.5+.04,smoothstep(.5,.72,line)*.7); c=mix(c,foam,max(lip,smoothstep(.72,.82,fine)*.7*v)); c=mix(c,foam,smoothstep(.10,.0,back)*.8);
    a=tail*cut*smoothstep(.02,.40,v+.3*(line-.5))*(.55+.45*max(lip,line)); a*=smoothstep(.0,.25,tail+.5*(line-.35)); a*=1.-smoothstep(.72,1.,k);`, { order: 6 });
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; };
}

// ---------- the club on the stones ----------
// Black cracks with sea light in them, a ring of spray that runs off, a wet patch that stays a moment. `splash` = height of a small crown (0 = none)
function clubFall(ctx) {
  const { group, s } = ctx, R = s.radius * 1.25, m = shader(group, floor(R), s, `vec2 p=P.xz/Rz; float r=length(p), g=atan(p.x,p.y)*(cnt/6.2832)+.18*sin(r*9.), id=floor(g), f=fract(g)-.5; f+=.42*(n(vec2(id*7.3,r*7.))-.5)*smoothstep(.05,.3,r); float far=.52+.38*h(vec2(id,3.)), open=min(1.,k*9.), w=.30*(1.-r/(far*open+.001)); float away=abs(f)*r*(6.2832/cnt); float ck=smoothstep(w*.34,w*.16,away)*step(0.,w), glow=smoothstep(w*.13,w*.03,away)*step(0.,w), pit=smoothstep(.17,.10,r+.05*(n(p*22.)-.5));
    float e=1.-pow(1.-min(1.,k*1.9),2.4), d=e-r+.05*(n(p*9.+2.)-.5), foamy=smoothstep(0.,.015,d)*smoothstep(.20*(1.-k)+.02,.02,d)*(1.-smoothstep(.42,.62,k)); float brush=n(vec2(g*5.,r*4.-k*3.)); foamy*=.5+.6*smoothstep(.3,.6,brush);
    float wet=smoothstep(1.,.82,r+.16*(n(p*5.)-.5))*.42*smoothstep(0.,.1,k); c=deep; a=wet; float ink=max(ck,pit); c=mix(c,deep*.35,ink); a=max(a,ink*.95); c=mix(c,mix(body*1.5,foam,.35),glow*(1.-smoothstep(.35,.9,k))); c=mix(c,foam,clamp(foamy,0.,1.)); a=max(a,foamy); a*=1.-smoothstep(.62,1.,k);`, { order: 3, more: { Rz: { value: R }, cnt: { value: s.count } } }); m.position.y = .09;
  const c2 = s.splash ? crown({ ...ctx, s: { ...s, radius: s.radius * .34, height: s.splash, teeth: 9, skirt: .7 } }) : null;
  return (k, t) => { m.material.uniforms.k.value = k; m.material.uniforms.t.value = t; c2?.(Math.min(1, k * 1.7), t); };
}

export const tollFx = { blaze, thread, sweep, clubFall, bellRing, bellBurst, bellMark, tollWave, crown, dryStone };
