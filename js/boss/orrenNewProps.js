// WHAT THE NEW ORREN'S FIGHT DRAWS IN THE COURT (switch `newOrren`). Drawn here, ruled by js/boss/orrenNew.js:
//   light      Last Light: sunlight runs down a lane, bursts, and is dragged to one side with a trail behind it
//   slashes    his plain blows
//   rings      stolen songs: birds that fly outward in a ring, a band on the floor under them, and the one rest in it (as in the old fight)
//   shadow     No Way Past: the shadow of his cage lies on the court and fills up. bars = iron bars come up out of it, like the gate he guards
//   turn       Turned Away: one ring of steel and cloth around him
//   night      Stolen Morning: it is dark, one pool of light with birds over it, and the next one
//   evening    the shape of him that he leaves behind, and that does it again
// Everything is made once, under the loading screen (warm), and used again. Building blocks: js/fx/orrenPaint.js.
import * as THREE from 'three';
import { duskPlane, larks, set } from '../fx/orrenPaint.js';
import { eveningBody } from '../fx/orrenSkin.js';
import { plain } from '../fx/orrenCage.js';
import { createDark, ABOVE } from './captainFlames.js';
import { ORREN_PLACE } from '../data/duskGuardian.js';
import { ORREN_NEW_BODY, ORREN_NEW_LOOK } from '../data/orrenNew.js';

const sat = x => Math.max(0, Math.min(1, x)), smooth = x => (x = sat(x)) * x * (3 - 2 * x), ease = x => 1 - (1 - sat(x)) ** 3, uni = v => ({ value: v }), TAU = Math.PI * 2;
export function orrenNewProps({ scene, groundY, K, room, body, sfx }) {
  const Q = K.Q, W = K.W, R = K.R, pools = {}, live = []; let clock = 0, night = null, court = null, bars = null, dark = null, evening = null, still = null;
  // a thing that is used again: make() once, `use` brings one out
  function use(kind, make, on) { const p = pools[kind] ??= []; let o = p.find(o => !o.busy); if (!o) { o = make(); o.g.visible = false; scene.add(o.g); p.push(o); } o.busy = true; o.u = 0; o.g.visible = true; Object.assign(o, on); live.push(o); return o; }
  const put = (o, x, z, ang = 0) => { o.g.position.set(x, groundY(x, z), z); o.g.rotation.y = ang; return o; };
  const done = o => { o.busy = false; o.g.visible = false; const i = live.indexOf(o); if (i >= 0) live.splice(i, 1); };

  // ---------- Last Light ----------
  const LEN = Q.lengthM, WIDE = Q.widthM / 2, SR = Q.sweep.radiusM, SPAN = Q.sweep.spanDeg * Math.PI / 180;
  function makeLight() {
    const g = new THREE.Group(), turn = new THREE.Group(); g.add(turn);
    // molten morning that runs down the lane, streaks in it, hot along both edges
    const lane = duskPlane(3.4, LEN * 2, `float y=p.y/${LEN.toFixed(2)}, w=${WIDE.toFixed(3)}*(.62+.30*hit)*(1.-.35*smoothstep(.8,1.,y)), d=abs(p.x+.10*sin(p.y*1.9-t*7.)*(1.-hit))/w; if(y<0.||y>grow+.02||d>1.5) discard; float st=dn(vec2(p.x*4.5,p.y*1.1-t*9.)), fine=dn(vec2(p.x*11.,p.y*2.4-t*15.)); float body=smoothstep(1.,.55,d+.35*(st-.5)), core=smoothstep(.62,.05,d), head=smoothstep(.10,.0,abs(y-grow)); c=mix(hot*1.05,pale*1.05,clamp(core*.75+.45*fine-.10+.6*hit+head,0.,1.)); a=body*(.50+.40*core+.5*hit)*smoothstep(0.,.05,y)+smoothstep(1.4,.7,d)*.18; a=max(a,head*body);`, { grow: uni(0), hit: uni(0) }, { order: 5, y: .19 }); turn.add(lane);
    // what he drags behind it
    const fan = duskPlane(SR * 2, SR * 2, `float r=length(p)/${SR.toFixed(2)}, q=side*atan(p.x,p.y); if(r>1.||q<-.02||q>come+.01) discard; float back=(come-q)/max(come,.05); float grain=dn(vec2(q*7.,r*24.)), arcs=smoothstep(.30,.80,dn(vec2(r*30.,q*1.6-t*1.5))); float glow=pow(1.-back,2.4); c=mix(d_rose*.9,hot,smoothstep(1.,.25,back)); c=mix(c,pale,glow*.9+.25*arcs*glow); a=(glow*.85+arcs*.38*(1.-back)+.16*(1.-back))*smoothstep(1.,.93,r)*smoothstep(.05,.16,r)*(.7+.5*grain);`, { come: uni(0), side: uni(1) }, { order: 4, y: .17 }); g.add(fan);
    // it stands up out of the ground when it strikes: a sheet of sunlight, torn along its top
    const sheet = duskPlane(LEN, 3.4, `float x=(p.x+${(LEN / 2).toFixed(2)})/${LEN.toFixed(2)}, h=p.y/3.4; float tear=dn(vec2(x*13.-t*5.,t*2.))*.45+dn(vec2(x*31.-t*9.,3.))*.22; float top=(.20+.80*sin(3.1416*clamp(x*.90+.08,0.,1.)))*(.45+tear); float on=smoothstep(top,top-.40,h); c=mix(hot,pale,smoothstep(.55,.0,h)+.35*tear); a=on*(1.-h*.7)*smoothstep(0.,.03,x)*smoothstep(1.,.95,x);`, {}, { flat: false, order: 6 }); sheet.rotation.y = -Math.PI / 2; sheet.position.set(0, .05, LEN / 2); turn.add(sheet);
    return { g, turn, lane, fan, sheet };
  }
  const beams = [];
  // ---------- plain blows ----------
  const REACH = K.melee.range;
  function makeSlash() {
    const g = new THREE.Group(), arc = duskPlane(REACH * 2.2, REACH * 2.2, `float r=length(p)/${REACH.toFixed(2)}, g=atan(p.x,p.y); float w=mix(1.12,.20,chop); if(abs(g)>w||r>1.06) discard; float s=(g+w)/(2.*w); s=mix(1.-s,.5,chop); float run=k*1.5, behind=run-mix(s,1.-r,chop); if(behind<0.) discard;
      float rim=smoothstep(.10,.0,abs(r-(.80-.10*behind)))+.55*smoothstep(.05,.0,abs(r-.60+.12*behind))+.35*smoothstep(.04,.0,abs(r-.45+.1*behind)); float body=mix(rim,smoothstep(1.,.2,abs(g)/w)*smoothstep(.1,.3,r),chop); float gr=.6+.6*dn(vec2(g*12.,r*20.)); c=mix(d_rose,hot,exp(-behind*2.))*gr; c=mix(c,pale*1.05,exp(-behind*7.)); a=body*exp(-behind*3.4)*1.25*(1.-smoothstep(.75,1.,k));`, { k: uni(0), chop: uni(0) }, { order: 6, y: .5 }); g.add(arc); return { g, arc };
  }
  // ---------- songs ----------
  const FAR = W.to;
  function makeRing() {
    const g = new THREE.Group();
    // the band under the birds, and before it runs, the way of its rest: a quiet path of teal
    const band = duskPlane(FAR * 2, FAR * 2, `float r=length(p), g=atan(p.x,p.y), off=abs(wrapA(g-gap)); float open=smoothstep(rest+.02,rest-.02,off); float d=abs(r-at)/${(W.thickM / 2).toFixed(3)}; float on=smoothstep(1.,.82,d)*(1.-open)*run; float ripple=.55+.45*sin(g*46.+t*9.); c=mix(hot*.85,pale,smoothstep(.75,.25,d)*ripple); float front=smoothstep(.15,.55,(r-at)/${(W.thickM / 2).toFixed(3)}); c=mix(c,mix(vec3(1.,.07,.05),d_violet*1.3,cold),front); c=mix(c,d_ink,smoothstep(1.,.90,d)*smoothstep(.80,.90,d)*.8); a=on*.94; float tail=smoothstep(3.2,0.,at-r)*step(r,at)*(1.-open)*run; if(a<.05){ c=hot; a=tail*.34*(.5+.5*dn(vec2(g*24.,r*1.5))); }
      // the rest: two notes at its edges, and a soft teal path outward
      float edge=smoothstep(.055,.02,abs(off-rest)*min(r,6.)*.35)*smoothstep(1.5,2.2,r)*smoothstep(${(FAR * .8).toFixed(1)},4.,r); float inner=open*smoothstep(1.6,2.4,r)*smoothstep(${(FAR * .72).toFixed(1)},3.,r); float gold=max(edge*.8,inner*(.40+.10*sin(r*3.-t*5.)))*show; c=mix(c,mix(d_teal,vec3(.55,.85,1.2),max(cold*.6,edge*.5)),step(a,gold)); a=max(a,gold);`, { at: uni(0), gap: uni(0), rest: uni(.4), run: uni(0), show: uni(0) }, { order: 4, y: .16 }); g.add(band);
    const birds = larks(66, `float g=gap+rest+.05+seat.x*(6.2832-2.*rest-.10); float r=at+(seat.y-.5)*.75; at_=vec3(sin(g)*r,.75+.7*seat.z+.18*sin(t*5.+seat.w*6.),cos(g)*r); dir=vec3(sin(g+.5*(seat.w-.5)),.10,cos(g+.5*(seat.w-.5))); size=(.78+.5*seat.z)*smoothstep(0.,.25,run);`.replace(/at_/g, 'AT').replace(/\bat\b/g, 'far').replace(/AT/g, 'at'), { far: uni(0), gap: uni(0), rest: uni(.4), run: uni(0) }); g.add(birds); return { g, band, birds };
  }
  // ---------- the shadow of his cage, and the bars ----------
  const GR = K.E.lengthM, PER = K.E.period, HALF = PER * K.E.bar / 2;
  function makeShadow() {
    const g = new THREE.Group(), floor = duskPlane(GR * 2, GR * 2, `float r=length(p)/${GR.toFixed(1)}; if(r>1.) discard; float u=p.x/${PER.toFixed(2)}+odd*.5, f=abs(u-floor(u+.5))*${PER.toFixed(2)}, wob=.05*(dn(p*2.+t*.4)-.5); float in_=smoothstep(${(HALF + .04).toFixed(3)},${(HALF - .05).toFixed(3)},f+wob), edge=smoothstep(.13,.03,abs(f+wob-${HALF.toFixed(3)})); float run=smoothstep(.0,.05,k-abs(p.y)/${(GR * 1.02).toFixed(2)}), front=smoothstep(.045,.0,abs(k-abs(p.y)/${(GR * 1.02).toFixed(2)})); float cl=dn(p*vec2(1.6,.7)-vec2(0.,t*.8));
      // dark = the shadow of a bar, it fills with embers until the bar comes. Between the bars lies his sunlight
      c=mix(d_ink*1.2,mix(vec3(.30,.012,.03),vec3(.95,.16,.035),cl*cl*1.2),run*(.45+.55*cl)); float smooth_=smoothstep(1.,.93,r); a=in_*(.80+.12*run); c=mix(c,pale,front*in_); c=mix(c,mix(d_ember,d_gold,.35+.4*k),edge); a=max(a,edge*.95); float sun=(1.-in_)*(1.-edge)*.13*(.7+.5*cl); c=mix(c,d_gold,step(a,.02)); a=max(a,sun)*smooth_;`, { k: uni(0), odd: uni(0) }, { order: 3, y: .155 }); g.add(floor); return { g, floor };
  }
  const iron = [0, 1].map(by => new THREE.MeshToonMaterial({ vertexColors: true, color: by ? '#8f78ff' : '#ffffff', emissive: by ? '#3a1ca0' : '#0b0a14', emissiveIntensity: by ? .7 : 1 }));
  let spearGeo = null; function spear() { if (spearGeo) return spearGeo; const P = [], I = [], ring = (r, y) => { const o = P.length / 3; for (let i = 0; i < 6; i++) P.push(Math.sin(i / 6 * TAU) * r, y, Math.cos(i / 6 * TAU) * r); return o; }, R = [[.095, -.4], [.085, 2.05], [.15, 2.10], [.15, 2.18], [.075, 2.24], [.17, 2.44], [.001, 3.05]].map(q => ring(...q)); for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < 6; i++) { const a = R[j] + i, b = R[j] + (i + 1) % 6, c = R[j + 1] + i, d = R[j + 1] + (i + 1) % 6; I.push(a, b, d, a, d, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); spearGeo = g.toNonIndexed(); spearGeo.computeVertexNormals(); const p = spearGeo.attributes.position, c = new Float32Array(p.count * 3), iron_ = new THREE.Color('#3d3b52'), tip = new THREE.Color('#8f93b4'), hot = new THREE.Color('#ff7a24'), k = new THREE.Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i); k.copy(iron_).lerp(tip, sat((y - 2.2) / .7)).lerp(hot, sat((.85 - y) / .8) ** 1.6 * .9); c.set([k.r, k.g, k.b], i * 3); } spearGeo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return spearGeo; /* dark iron, still hot at the foot */ }
  function makeBars(odd) {
    const g = new THREE.Group(), at = []; for (let j = -4; j <= 4; j++) { const x = (j + (odd ? .5 : 0)) * PER; if (Math.abs(x) > GR - .5) continue; const far = Math.sqrt(GR * GR - x * x); for (let n = 0, z = -far + .4; z < far; z += .62, n++) at.push([x + (n % 2 ? .52 : -.52) * (HALF / 1.075), z, n]); }
    const m = new THREE.InstancedMesh(spear(), iron[0], at.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(); at.forEach(([x, z, n], i) => { const h = Math.sin(i * 12.99) * .5; M.compose(v.set(x, -.10 + .25 * h, z), q.setFromEuler(e.set(.06 * h, i, .05 * Math.cos(i * 7.7))), one.setScalar(.92 + .14 * h)); m.setMatrixAt(i, M); }); m.frustumCulled = false; m.castShadow = false; m.userData.noOutline = m.userData.painted = true; m.raycast = () => {}; g.add(m);
    const flash = duskPlane(GR * 2, GR * 2, `float r=length(p)/${GR.toFixed(1)}; if(r>1.) discard; float u=p.x/${PER.toFixed(2)}+${odd ? '.5' : '0.'}, f=abs(u-floor(u+.5))*${PER.toFixed(2)}; float on=smoothstep(${(HALF + .5).toFixed(2)},${(HALF - .3).toFixed(2)},f); c=mix(hot,pale,1.-k); a=on*pow(1.-k,1.6)*(.65+.4*dn(p*3.))*smoothstep(1.,.93,r);`, { k: uni(0) }, { order: 5, y: .18 }); g.add(flash); return { g, m, flash };
  }
  // ---------- Turned Away ----------
  const TR = K.turn.radiusM;
  function makeTurn() { const g = new THREE.Group(), m = duskPlane(TR * 2.3, TR * 2.3, `float r=length(p)/${TR.toFixed(2)}, an=atan(p.x,p.y); float head=k*6.2832*1.15, back=mod(head-an,6.2832)/6.2832; float tail=pow(1.-back,2.2)*step(back*6.2832,head+.01); float d1=smoothstep(.05,.0,abs(r-.93)), d2=smoothstep(.035,.0,abs(r-.74)), veil=smoothstep(.25,.95,r)*smoothstep(1.04,.96,r); float g1=dn(vec2(an*5.,r*20.)); c=mix(hot,pale,clamp(d1+tail*.8,0.,1.)); a=(d1+.75*d2+veil*(.30+.35*g1))*tail; a+=smoothstep(.05,.0,abs(r-(.2+.88*sqrt(k))))*.7*(1.-k); a*=1.-smoothstep(.72,1.,k);`, { k: uni(0) }, { order: 6, y: .9 }); g.add(m); const low = duskPlane(TR * 2.3, TR * 2.3, `float r=length(p)/${TR.toFixed(2)}; a=smoothstep(1.03,.9,r)*smoothstep(.2,.9,r)*(1.-k)*(.4+.5*dn(p*2.5)); c=mix(hot,pale,.35);`, { k: uni(0) }, { order: 4, y: .16 }); g.add(low); return { g, m, low }; }
  // his cage is open: warm light lies around him, and it draws in as the time runs out
  function makeOpen() { const g = new THREE.Group(), m = duskPlane(11, 11, `float r=length(p)/5.5, g=atan(p.x,p.y); float R=.30+.62*left; float ray=smoothstep(.2,.95,dn(vec2(g*5.+t*.15,r*2.-t*.5))*.6+.4*sin(g*9.+t*.4)*.5+.3); float rim=smoothstep(.045,.0,abs(r-R)); c=mix(d_gold,d_light,rim+.3*ray); a=(smoothstep(R,.05,r)*(.30+.42*ray)+rim*.85)*fade;`, { left: uni(1) }, { order: 4, y: .16 }); g.add(m); return { g, m }; }
  function makeWave() { const g = new THREE.Group(), m = duskPlane(18, 18, `float r=length(p)/9., d=r-ease; float on=smoothstep(.10,.0,abs(d)); a=(on+smoothstep(.45,0.,-d)*step(d,0.)*.35)*(1.-k); c=mix(hot,pale,on);`, { k: uni(0), ease: uni(0) }, { order: 5, y: .2 }); g.add(m); return { g, m }; }

  // ---------- Stolen Morning ----------
  const PR = R.poolM, SAFE = ORREN_NEW_LOOK.safe;
  function makeCourt() {
    const r = room(), w = r.w * 2 + 12, h = Math.max(r.south, -r.north) * 2 + 12, g = new THREE.Group();
    // the ground without any light. A ring of dark runs in on the pool: when it is there, the blow lands. now, next = the middles of the pools, on this plane
    const floor = duskPlane(w, h, `float d=length(p-now), e=length(p-next); float cl=dn(p*.45+t*.22)*.6+dn(p*1.5-t*.35)*.4; float far=mix(15.,${PR.toFixed(2)},p1), in_=smoothstep(${(PR - .03).toFixed(3)},${(PR + .05).toFixed(3)},d); vec2 q=abs(p)/vec2(${(w / 2).toFixed(2)},${(h / 2).toFixed(2)}); float rim=smoothstep(1.,.72,max(q.x,q.y)); float closed=smoothstep(far-.5,far+.4,d);
      vec3 bad=mix(d_ink*.8,vec3(.34,.018,.05),(.25+.6*cl)*closed); c=mix(bad,d_rose*1.4,smoothstep(.34,.0,abs(d-far))*.9); a=in_*(.74+.18*closed)*rim; c=mix(c,d_light,flash*in_*.8); a=max(a,flash*in_*.55*rim);
      // where the bird goes next: a thin ring, and specks of light on the way
      float nr=smoothstep(.09,.02,abs(e-${PR.toFixed(2)}))*hint*(.55+.3*sin(t*7.)); c=mix(c,d_gold,nr); a=max(a,nr*.8); vec2 way=next-now; float L=max(length(way),.01), al=dot(p-now,way)/(L*L), si=abs(dot(p-now,vec2(-way.y,way.x)/L)); float dots=smoothstep(.16,.06,length(vec2(si,(fract(al*L*1.1-t*1.8)-.5)/1.1)))*step(${PR.toFixed(2)}/L,al)*step(al,1.-${PR.toFixed(2)}/L)*hint; c=mix(c,d_gold,dots); a=max(a,dots*.95);`, { now: uni(new THREE.Vector2()), next: uni(new THREE.Vector2()), p1: uni(0), flash: uni(0), hint: uni(0) }, { order: 3, y: .155 }); g.add(floor);
    // the pool: sunlight, and the edge that means safe in every land. Drawn over the dark
    const pool = new THREE.Group(); g.add(pool); const lit = duskPlane(PR * 2.6, PR * 2.6, `float r=length(p)/${PR.toFixed(2)}; float ring=smoothstep(.055,.02,abs(r-.975)), white=smoothstep(.022,.006,abs(r-1.0)); float sh=0.; for(int i=0;i<3;i++){ float w=float(i)*2.1+t*(1.5+.3*float(i)); vec2 b=vec2(sin(w),cos(w))*(.35+.15*float(i)); vec2 q=(p/${PR.toFixed(2)}-b); q=vec2(q.x*cos(w)-q.y*sin(w),q.x*sin(w)+q.y*cos(w)); sh=max(sh,smoothstep(.17,.05,length(vec2(q.x*(.55+.5*abs(sin(t*9.+float(i)))),q.y*1.7)))); } float in_=smoothstep(1.,.90,r); vec3 warm=mix(d_gold,d_light,smoothstep(.9,.1,r)); c=mix(warm,d_ember*.5,sh*.6); a=in_*(.42+.20*smoothstep(1.,.2,r)+.10*dn(p*2.+t*.3)); c=mix(c,safeA,ring); a=max(a,ring*.95); c=mix(c,safeB,white); a=max(a,white); a*=up; a+=smoothstep(1.28,1.,r)*step(1.,r)*.14*up;`, { up: uni(0), safeA: uni(new THREE.Vector3(.16, .79, .71)), safeB: uni(new THREE.Vector3(1, 1.05, 1.02)) }, { order: ABOVE, y: .17 }); pool.add(lit);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(PR * .62, PR * .98, 9, 28, 1, true).translate(0, 4.5, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, fog: false, uniforms: { t: uni(0), up: uni(0) }, vertexShader: 'varying vec3 q; varying float e; void main(){ q=position; vec4 v=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*vec3(position.x,0.,position.z)); e=abs(dot(n,normalize(-v.xyz))); gl_Position=projectionMatrix*v; }', fragmentShader: 'varying vec3 q; varying float e; uniform float t,up; void main(){ float h=q.y/9., an=atan(q.x,q.z); float st=.6+.4*sin(an*7.+t*.5+1.6*sin(an*3.-t*.3)); float a=pow(1.-h,1.5)*pow(e,1.6)*st*.30*up; if(a<.003) discard; gl_FragColor=vec4(vec3(1.,.62,.24),a);\n#include <colorspace_fragment>\n}' })); beam.frustumCulled = false; beam.renderOrder = ABOVE + 1; beam.userData.painted = true; pool.add(beam);
    const birds = larks(7, `float w=seat.x*6.2832+t*(1.7+seat.y*.7); float rr=.7+1.1*seat.z; at=vec3(sin(w)*rr,2.3+1.7*seat.y+.25*sin(t*3.+seat.w*6.),cos(w)*rr); dir=vec3(cos(w),.05,-sin(w)); size=(.42+.24*seat.z)*up;`, { up: uni(0) }, ABOVE + 2); pool.add(birds);
    g.visible = false; scene.add(g); dark ??= createDark(scene); return { g, floor, pool, lit, beam, birds, mid: new THREE.Vector3() };
  }
  // ---------- an evening ----------
  const CLIP = ORREN_NEW_BODY.sculpt.moves;
  function makeEvening() {
    const m = body(); if (!m) return null; plain(m.body); const g = new THREE.Group(); g.add(m.body); const u = eveningBody(m.body); m.mixer.stopAllAction(); g.visible = false; scene.add(g);
    const ring = duskPlane(6.4, 6.4, `float r=length(p)/3.2, R=.24+.66*left; float on=smoothstep(.055,.015,abs(r-R)), old=smoothstep(.03,.01,abs(r-.90)); c=mix(hot,pale,.35+.4*on); a=max(on,old*.35); a=max(a,smoothstep(R,.0,r)*.34);`, { left: uni(1) }, { order: 4, y: .16 }); set(ring, { cold: 1 }); g.add(ring);          // it draws in: when it has reached him, he moves
    return { g, m, u, ring, t: 0, wait: 1, act: null, out: 0 };
  }
  function clip(e, name, hitIn) { const [c, at] = CLIP[name], a = e.m.acts[c]; if (!a) return; e.m.mixer.stopAllAction(); a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.setEffectiveWeight(1); a.setEffectiveTimeScale(at / hitIn); a.play(); e.act = a; }

  const api = {
    // the arch is barred while he stands: a lattice of light, brightest where you come close
    fence(on) { if (ORREN_PLACE.open && on) on = false; /* VALELIFE: the light hangs in an arch, and there is none in that court */ bars ??= (() => { const m = duskPlane(7.4, 4.6, `float x=p.x, y=p.y; vec2 q=vec2(x+y,x-y)*.72; vec2 f=abs(fract(q)-.5); float net=smoothstep(.44,.49,max(f.x,f.y)); float arch=smoothstep(0.,.25,4.4-y-.10*x*x); float near=smoothstep(7.,1.5,length(vec2(x-hero.x,hero.y))); float knot=smoothstep(.16,.06,length(f-.5)); c=mix(d_ember,d_light,knot+.4*near); a=(net*(.35+.65*near)+knot)*arch*(.35+.65*near)*smoothstep(0.,.3,y+.2);`, { hero: uni(new THREE.Vector2()) }, { flat: false, order: 5 }); const r = room(); m.position.set(r.x, groundY(r.x, r.z + r.south + .9), r.z + r.south + .9); set(m, { fade: 0 }); scene.add(m); return m; })(); bars.want = on ? 1 : 0; if (on) bars.visible = true; },
    light(x, z, ang, t, by, side) { const h = put(use('light', makeLight, { t, by, side, drag: -1, hit: 0, struck: null }), x, z, ang); h.turn.rotation.y = 0; for (const m of [h.lane, h.fan, h.sheet]) set(m, { cold: by, fade: 1 }); set(h.fan, { side }); h.fan.visible = h.sheet.visible = false; beams.push(h); h.step = dt => {
      h.u += dt; h.hit = Math.max(0, h.hit - dt * 3.2); set(h.lane, { grow: ease(h.u / (h.t * .82)), hit: h.hit }); if (h.struck !== null) { h.struck += dt; h.sheet.visible = h.struck < .42 || h.drag >= 0 && h.drag < h.secs; set(h.sheet, { fade: h.drag >= 0 ? .75 * (1 - smooth((h.drag - h.secs + .1) / .1)) : 1 - .4 * h.struck / .4 }); }
      if (h.drag >= 0) { h.drag += dt; const k = smooth(h.drag / h.secs); h.turn.rotation.y = side * SPAN * k; h.fan.visible = true; set(h.fan, { come: SPAN * k, fade: 1 - smooth((h.drag - h.secs) / .4) }); set(h.lane, { fade: 1 - smooth((h.drag - h.secs) / .3) }); }
      if (h.drag >= 0 && h.drag > (h.secs || 0) + .45 || h.u > h.t + 2.5) { beams.splice(beams.indexOf(h), 1); h.struck = null; done(h); } }; },
    stab(x, z, ang, by) { const h = beams.find(h => h.struck === null && h.by === by && Math.abs(h.g.position.x - x) < .1 && Math.abs(h.g.position.z - z) < .1); if (h) { h.struck = 0; h.hit = 1; } },
    drag(x, z, ang, by, secs) { const h = beams.find(h => h.drag < 0 && h.by === by && Math.abs(h.g.position.x - x) < .1 && Math.abs(h.g.position.z - z) < .1); if (h) { h.drag = 0; h.secs = secs; h.hit = .8; } },
    slash(x, z, ang, kind) { const s = put(use('slash', makeSlash, {}), x, z, ang), chop = kind === 'chop'; s.g.scale.x = kind === 'melee' ? -1 : 1; set(s.arc, { chop: chop ? 1 : 0 }); s.step = dt => { s.u += dt; set(s.arc, { k: s.u / .42 }); if (s.u > .42) done(s); }; },
    ring(r, wait) { const o = put(use('ring', makeRing, {}), r.x, r.z); for (const m of [o.band, o.birds]) set(m, { gap: r.gap, rest: r.half, cold: r.by }); o.step = dt => { o.u += dt; const run = r.t > 0 ? sat(r.t * 5) : 0, out = 1 - smooth((r.r - (FAR - 2.5)) / 2.4); set(o.band, { at: r.r, run, show: (r.t > 0 ? 1 - sat(r.t * 1.2) * .4 : smooth((r.t + 1.15) / .4)), fade: out }); set(o.birds, { far: r.r, run, fade: out }); o.birds.visible = run > 0; if (r.r > FAR || o.u > wait + FAR / r.speed + .5) done(o); }; },
    shadow(x, z, ang, t, n, by) { const o = put(use('shadow', makeShadow, {}), x, z, ang), E = K.E.every, end = t + (n - 1) * E; set(o.floor, { cold: by, odd: 0, k: 0 }); o.step = dt => { o.u += dt; const j = o.u < t ? 0 : Math.min(n - 1, 1 + Math.floor((o.u - t) / E)), from = j ? t + (j - 1) * E : 0, long = j ? E : t; set(o.floor, { odd: j % 2, k: sat((o.u - from) / long) * 1.05, fade: Math.min(1, o.u * 5) * (1 - smooth((o.u - end) / .25)) * (j ? sat((o.u - from) * 9 + .25) : 1) }); if (o.u > end + .28) done(o); }; },
    bars(x, z, ang, odd, by) { const o = put(use(odd ? 'barsB' : 'barsA', () => makeBars(odd), {}), x, z, ang), y0 = o.g.position.y; o.m.material = iron[by ? 1 : 0]; set(o.flash, { cold: by }); o.step = dt => { o.u += dt; const up = o.u < .07 ? ease(o.u / .07) : o.u < .40 ? 1 + .04 * Math.sin((o.u - .07) * 60) * Math.exp(-(o.u - .07) * 14) : 1 - smooth((o.u - .40) / .26); o.m.position.y = -3.3 * (1 - up); set(o.flash, { k: sat(o.u / .55) }); o.g.position.y = y0; if (o.u > .68) done(o); }; },
    turn(x, z) { const o = put(use('turn', makeTurn, {}), x, z); o.step = dt => { o.u += dt; const k = sat(o.u / .62); set(o.m, { k }); set(o.low, { k }); if (o.u > .62) done(o); }; },
    wave(x, z) { const o = put(use('wave', makeWave, {}), x, z); o.step = dt => { o.u += dt; const k = o.u / .8; set(o.m, { k: Math.min(1, k), ease: ease(k) }); if (k >= 1) done(o); }; },
    open(x, z, seconds) { const o = put(use('open', makeOpen, {}), x, z); o.step = dt => { o.u += dt; set(o.m, { left: 1 - sat(o.u / seconds), fade: Math.min(1, o.u * 4) * (1 - smooth((o.u - seconds) / .3)) }); if (o.u > seconds + .3) done(o); }; },
    night(x, z, n) { court ??= makeCourt(); put({ g: court.g }, x, z); court.g.visible = true; night = { n, x: n.at[0][0], z: n.at[0][1], flash: 0, out: 0 }; },
    stroke() { if (night) night.flash = 1; },
    // he leaves: his shape stays where he stood, and the ring under it counts down to the moment it moves
    evening(x, z, ang, wait) { evening ??= makeEvening(); const e = evening; if (!e) return; e.g.position.set(x, groundY(x, z), z); e.g.rotation.y = ang; e.t = 0; e.wait = wait; e.out = 0; e.acting = false; e.g.visible = true; const a = e.m.acts.idle; e.m.mixer.stopAllAction(); a.reset().play(); a.setEffectiveTimeScale(.0); a.setEffectiveWeight(1); },
    again(kind, hitIn) { const e = evening; if (!e?.g.visible) return; e.acting = true; e.t = 0; e.hitIn = hitIn; clip(e, kind, hitIn); e.half = kind === 'E'; },
    update(dt, hero, him) {
      clock += dt;
      for (let i = live.length - 1; i >= 0; i--) live[i]?.step?.(dt);
      for (const o of live) o.g.traverse(m => { const t = m.material?.uniforms?.t; if (t) t.value = clock; });
      if (night) {
        const n = night.n, i = Math.min(n.i, n.land.length - 1), j = Math.min(i + 1, n.at.length - 1), from = i ? n.land[i - 1] : n.land[0] - R.beat, p = sat((n.t - from) / (n.land[i] - from)), over = n.i >= n.land.length, cx = court.g.position.x, cz = court.g.position.z, go = Math.min(1, dt * 9); night.x += (n.at[i][0] - night.x) * go; night.z += (n.at[i][1] - night.z) * go; night.flash = Math.max(0, night.flash - dt * 4.2);
        if (over) night.out += dt; const show = smooth((n.t - 1.1) / .9) * (1 - smooth(night.out / .5)), lit = smooth((n.t - 1.3) / .6) * (1 - smooth(night.out / .5)), U = court.floor.material.uniforms; U.now.value.set(night.x - cx, night.z - cz); U.next.value.set(n.at[j][0] - cx, n.at[j][1] - cz);
        set(court.floor, { t: clock, hint: i + 1 < n.at.length ? 1 : 0, p1: p, flash: night.flash, fade: show }); court.pool.position.set(night.x - cx, groundY(night.x, night.z) - court.g.position.y, night.z - cz); for (const m of [court.lit, court.birds]) set(m, { t: clock, up: lit }); court.beam.material.uniforms.t.value = clock; court.beam.material.uniforms.up.value = lit;
        court.mid.set(night.x, court.g.position.y + .8, night.z); dark.frame(dt, show * .60, hero, court.mid); if (night.out > .55) { court.g.visible = false; dark.frame(0, 0); night = null; }
      }
      if (evening?.g.visible) { const e = evening; e.t += dt; e.m.mixer.update(dt); const u = e.u; set(e.ring, { t: clock, left: e.acting ? 0 : 1 - sat(e.t / e.wait) });
        if (!e.acting) { u.evFade.value = Math.min(.9, e.t * 1.6) * (.72 + .12 * Math.sin(clock * 5)); u.evHot.value = sat((e.t - e.wait + .5) / .5) * .5; set(e.ring, { fade: Math.min(1, e.t * 2) }); if (e.t > e.wait + 1) e.g.visible = false; }
        else { const over = e.t - e.hitIn - (e.half ? 1.2 : 1); u.evHot.value = e.t < e.hitIn ? .5 + .5 * e.t / e.hitIn : 1; u.evFade.value = .95 * (1 - smooth(over / .4)); set(e.ring, { fade: 1 - sat(e.t * 3) }); if (over > .42) e.g.visible = false; } }
      if (bars?.visible) { const f = bars.material.uniforms.fade; f.value += Math.sign((bars.want || 0) - f.value) * Math.min(Math.abs((bars.want || 0) - f.value), dt * 1.6); bars.material.uniforms.hero.value.set(hero.x - bars.position.x, Math.abs(hero.z - bars.position.z)); set(bars, { t: clock }); if (!bars.want && f.value <= 0) bars.visible = false; }
    },
    // everything on its way is gone
    quiet() { while (live.length) { const o = live[0]; o.struck = null; done(o); } beams.length = 0; if (night) { night.out = Math.max(night.out, .001); night.n = { ...night.n, i: 99 }; } if (evening && !evening.acting) evening.g.visible = false; else if (evening?.g.visible) evening.t = Math.max(evening.t, evening.hitIn + 1.2); },
    clear() { this.quiet(); if (evening) evening.g.visible = false; if (court) { court.g.visible = false; night = null; } dark?.frame(0, 0); if (bars) bars.want = 0; },
    // under the loading screen (js/game/warmFight.js): all of it drawn once, so nothing has to be built in the fight
    warm() {
      const fill = (k, make, n) => { const p = pools[k] ??= []; while (p.length < n) { const o = make(); scene.add(o.g); p.push(o); } }; fill('light', makeLight, 3); fill('slash', makeSlash, 3); fill('ring', makeRing, 7); fill('shadow', makeShadow, 2); fill('barsA', () => makeBars(false), 2); fill('barsB', () => makeBars(true), 2); fill('turn', makeTurn, 1); fill('wave', makeWave, 2); fill('open', makeOpen, 1); court ??= makeCourt(); this.fence(false); evening ??= makeEvening();
      const all = [...Object.values(pools).flatMap(p => p.map(o => o.g)), court.g, dark?.mesh, bars, evening?.g].filter(Boolean), back = all.map(g => [g, g.position.clone()]); for (const g of all) g.traverse(o => { if (!o.userData.ol || g !== evening?.g) o.visible = true; });
      set(bars, { fade: 1 }); if (evening) evening.u.evFade.value = .5; return { objects: all, done() { for (const [g, at] of back) { scene.add(g); g.position.copy(at); g.visible = false; } set(bars, { fade: 0 }); } };
    },
    get shape() { return evening; },
  };
  return api;
}
