// WHAT ORREN'S FIGHT DRAWS IN THE COURT. Drawn here, ruled by js/boss/orren.js:
//   hands      the long hand of light: it grows down its lane, stabs, and runs on clockwise with a fan of light behind it
//   slashes    his plain blows
//   rings      stolen songs: larks that fly outward in a ring, a band on the floor under them, and the one rest in it
//   crosses    four hands that strike the floor
//   midnight   the whole court as a clock: only the hours where a lark sings stay clear
//   evening    the shape of him that he leaves behind, and that does it again
//   bars       light across the arch while he stands
// Everything is made once, under the loading screen (warm), and used again. Building blocks: js/fx/orrenPaint.js.
import * as THREE from 'three';
import { duskPlane, larks, set } from '../fx/orrenPaint.js';
import { eveningBody } from '../fx/orrenSkin.js';
import { ORREN_BODY, ORREN_PLACE } from '../data/duskGuardian.js';

const sat = x => Math.max(0, Math.min(1, x)), smooth = x => (x = sat(x)) * x * (3 - 2 * x), ease = x => 1 - (1 - sat(x)) ** 3, uni = v => ({ value: v }), TAU = Math.PI * 2;
export function orrenProps({ scene, groundY, K, room, body, sfx }) {
  const Q = K.Q, W = K.W, R = K.R, pools = {}, live = []; let clock = 0, night = null, court = null, bars = null, evening = null, still = null;
  // a thing that is used again: make() once, `use` brings one out
  function use(kind, make, on) { const p = pools[kind] ??= []; let o = p.find(o => !o.busy); if (!o) { o = make(); o.g.visible = false; scene.add(o.g); p.push(o); } o.busy = true; o.u = 0; o.g.visible = true; Object.assign(o, on); live.push(o); return o; }
  const put = (o, x, z, ang = 0) => { o.g.position.set(x, groundY(x, z), z); o.g.rotation.y = ang; return o; };
  const done = o => { o.busy = false; o.g.visible = false; const i = live.indexOf(o); if (i >= 0) live.splice(i, 1); };

  // ---------- the long hand ----------
  const LEN = Q.lengthM, SR = Q.sweep.radiusM, SPAN = Q.sweep.spanDeg * Math.PI / 180;
  function makeHand() {
    const g = new THREE.Group(), turn = new THREE.Group(); g.add(turn);
    const hand = duskPlane(3.2, LEN * 2, `float d=handD(p,${LEN.toFixed(2)}*grow,.78); float on=smoothstep(.03,-.03,d), ink=smoothstep(.30,.10,d); float vein=smoothstep(.05,.0,abs(d+.13)); vec3 fill=mix(hot*.72,pale,smoothstep(-.05,-.42,d)*.35+hit); c=mix(d_ink,fill,on); c=mix(c,pale,vein*on*.8); c+=hot*.5*on*smoothstep(.18,.0,abs(fract(p.y*.16-t*.9)-.5)); a=max(on*.95,ink*.72); a=max(a,smoothstep(1.3,.0,d)*(.16+.5*hit)*step(0.,p.y)); c=mix(c,hot,step(a,.5)*(1.-ink)); a*=smoothstep(-.1,.8,p.y);`, { grow: uni(0), hit: uni(0) }, { order: 5, y: .19 }); turn.add(hand);
    // the light it drags behind it: a fan that is brightest at the hand
    const fan = duskPlane(SR * 2, SR * 2, `float r=length(p)/${SR.toFixed(2)}, q=-atan(p.x,p.y); if(r>1.||q<-.02||q>come+.01) discard; float back=(come-q)/max(come,.05); float grain=dn(vec2(q*9.,r*22.)), arcs=smoothstep(.25,.75,dn(vec2(r*34.,q*2.2))); c=mix(hot,pale,smoothstep(.16,.0,back)); c=mix(c,d_rose*.8,smoothstep(.3,1.,back)*(1.-cold)); c*=.55+.7*arcs; a=(.18+.82*exp(-back*3.2))*(.45+.55*grain)*smoothstep(.06,.22,r)*smoothstep(1.,.93,r)*mix(1.,arcs,.5); a=max(a,smoothstep(.05,.0,abs(r-.965))*.9);`, { come: uni(0) }, { order: 4, y: .17 }); g.add(fan);
    // it stands up out of the floor when it strikes: a blade of light along the lane
    const blade = duskPlane(LEN, 2.6, `float x=(p.x+${(LEN / 2).toFixed(2)})/${LEN.toFixed(2)}, h=p.y/2.6; float top=.28+.72*sin(3.1416*clamp(x*.92+.06,0.,1.)); float on=smoothstep(top,top-.35,h); float st=dn(vec2(x*26.,h*2.-t*7.)); c=mix(hot,pale,smoothstep(.45,.0,h)); a=on*(.35+.65*st)*smoothstep(0.,.05,x);`, {}, { flat: false, order: 7 }); blade.rotation.y = -Math.PI / 2; blade.position.z = LEN / 2; turn.add(blade);
    return { g, turn, hand, fan, blade };
  }
  const hands = [];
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
  // ---------- four hands ----------
  const CL = K.E.lengthM, CW = K.E.armM;
  function makeCross() {
    const g = new THREE.Group(), floor = duskPlane(CL * 2, CL * 2, `vec2 q=abs(p); float s=min(q.x,q.y), l=max(q.x,q.y); float d=s/${CW.toFixed(2)}; if(d>1.15||l>${CL.toFixed(1)}) discard; float run=clamp(k*5.,0.,1.), end=smoothstep(${CL.toFixed(1)},${(CL - 3).toFixed(1)},l); float on=smoothstep(1.,.85,d)*step(l,run*${(CL + 1).toFixed(1)}); float cr=smoothstep(.10,.0,abs(s-.30-.5*dn(vec2(l*1.3,3.)))); c=mix(hot,pale,smoothstep(.55,.0,d)*(1.-k)); c=mix(c,d_ink,cr*.8); a=on*end*pow(1.-k,1.3)*1.1;`, { k: uni(0) }, { order: 5, y: .18 }); g.add(floor);
    const wall = i => { const m = duskPlane(CL * 2, 3.1, `float x=abs(p.x)/${CL.toFixed(1)}, h=p.y/3.1; float top=(1.-.55*x)*(1.-k*.7), tooth=.62+.38*abs(sin(p.x*2.1+dn(vec2(p.x,2.))*3.)); float on=smoothstep(top*tooth,top*tooth-.25,h); float st=dn(vec2(p.x*3.,h*2.-t*6.)); c=mix(hot,pale,smoothstep(.55,.0,h)); a=on*(.30+.70*st)*(1.-smoothstep(.10,1.,k))*smoothstep(1.,.75,x);`, { k: uni(0) }, { flat: false, order: 7 }); m.rotation.y = i * Math.PI / 2; g.add(m); return m; };
    return { g, floor, walls: [wall(0), wall(1)] };
  }
  // his clock has stopped: a ring of gold light under him, and it runs out like the time you have
  function makeOpen() { const g = new THREE.Group(), m = duskPlane(8, 8, `float r=length(p)/4., g=atan(p.x,p.y); float ray=smoothstep(.35,.9,sin(g*12.+t*.8)*.5+.5); float rim=smoothstep(.05,.02,abs(r-.80)); float gone=step(left,fract(.5+g/6.2832)); a=rim*mix(1.,.25,gone)+smoothstep(.86,.2,r)*(.42+.10*sin(t*6.))+ray*smoothstep(1.,.80,r)*step(.80,r)*.6; c=mix(d_gold,d_light,rim*.5); c=mix(c,d_ink,smoothstep(.04,.01,abs(r-.865))*.7); a=max(a,smoothstep(.03,.01,abs(r-.865))*.6);`, { left: uni(1) }, { order: 3, y: .15 }); g.add(m); return { g, m }; }
  function makeWave() { const g = new THREE.Group(), m = duskPlane(18, 18, `float r=length(p)/9., d=r-ease; float on=smoothstep(.10,.0,abs(d)); a=(on+smoothstep(.45,0.,-d)*step(d,0.)*.35)*(1.-k); c=mix(hot,pale,on);`, { k: uni(0), ease: uni(0) }, { order: 5, y: .2 }); g.add(m); return { g, m }; }

  // ---------- midnight ----------
  function makeCourt() {
    const r = room(), w = r.w * 2 + 3, h = r.south - r.north + 3, g = new THREE.Group(), HALF = R.safeDeg * Math.PI / 360;
    // p.y = forward (south). The clear hours are a window in the red, with a gold edge. `next` is where the song goes after this stroke
    const floor = duskPlane(w, h, `vec2 q=vec2(p.x,p.y+${((r.south + r.north) / 2).toFixed(3)}); float r=length(q), g=atan(q.x,q.y), off=abs(wrapA(g-now)); float core=smoothstep(${R.coreM.toFixed(2)},${(R.coreM + .06).toFixed(2)},r); float cut=(off-${HALF.toFixed(4)})*max(r,.6); float safe=smoothstep(.05,-.05,cut)*core;
      vec2 e=abs(p)/vec2(${(w / 2).toFixed(2)},${(h / 2).toFixed(2)}); float rimf=smoothstep(1.,.90,max(e.x,e.y)); float hour=abs(fract(g*12./6.2832)-.5), tick=smoothstep(.035,.02,(.5-hour)*r*.52)*step(1.9,r); float fillr=smoothstep(.0,.06,p1-r/13.5); float cloud=dn(q*.55+t*.25)*.6+dn(q*1.7-t*.4)*.4;
      vec3 bad=mix(d_ink*1.4,vec3(.95,.07,.05),.42+.45*cloud); bad=mix(bad,d_ember*.95,fillr*(.35+.35*cloud)); bad=mix(bad,d_ink,tick*.7); bad+=d_ember*.9*smoothstep(.035,.0,abs(p1-r/13.5)); c=mix(bad,d_light*1.15,flash); a=(.68+.16*fillr+.3*flash)*(1.-safe);
      float gold=smoothstep(.17,.06,abs(cut-.02))*core; c=mix(c,d_gold*1.15,gold); a=max(a,gold*.98); float warm=safe*(.10+.05*sin(t*6.)); if(safe>.5&&gold<.3){ c=d_gold; a=max(a*0.,warm+.10*smoothstep(1.,.0,off/${HALF.toFixed(4)})); }
      // a row of small arrows toward the next clear hours
      float way=sign(wrapA(next-now)); float q2=wrapA(g-now)*way; float lane=smoothstep(.45,.30,abs(r-5.4)); float chev=fract((q2*r*.55-abs(r-5.4)*1.0-t*1.6)); float ar=lane*smoothstep(.42,.36,abs(chev-.5)*1.6)*step(.2,q2)*step(q2,abs(wrapA(next-now)))*hint; c=mix(c,d_gold,ar*.9*(1.-safe)); a=max(a,ar*.8); a*=rimf;`, { now: uni(0), next: uni(0), p1: uni(0), flash: uni(0), hint: uni(0) }, { order: 3, y: .155 });
    floor.position.z = (r.south + r.north) / 2; floor.position.y = .155; g.add(floor);
    // the larks that sing over the clear hours, and the light they stand in
    const birds = larks(9, `float w=seat.x*6.2832+t*(1.4+seat.y*.6); vec3 mid=vec3(sin(head)*${R.larkM.toFixed(2)},0.,cos(head)*${R.larkM.toFixed(2)}); float rr=.55+.75*seat.z; at=mid+vec3(sin(w)*rr,1.6+1.5*seat.y+.2*sin(t*3.+seat.w*6.),cos(w)*rr); dir=vec3(cos(w),.05,-sin(w)); size=(.9+.5*seat.z)*up;`, { head: uni(0), up: uni(0) }); g.add(birds);
    const beam = duskPlane(3.4, 6.5, `float x=abs(p.x)/1.7, h=p.y/6.5; c=mix(d_gold,d_light,.4); a=smoothstep(1.,.0,x)*smoothstep(1.,.05,h)*(.34+.16*dn(vec2(p.x*3.,h*3.-t*1.5)))*up;`, { up: uni(0) }, { flat: false, order: 5 }); g.add(beam);
    g.visible = false; scene.add(g); return { g, floor, birds, beam };
  }
  // ---------- an evening ----------
  const CLIP = ORREN_BODY.sculpt.moves;
  function makeEvening() {
    const m = body(); if (!m) return null; const g = new THREE.Group(); g.add(m.body); const u = eveningBody(m.body); m.mixer.stopAllAction(); g.visible = false; scene.add(g);
    const ring = duskPlane(5.2, 5.2, `float r=length(p)/2.6, g=atan(p.x,p.y); float on=smoothstep(.06,.02,abs(r-.86)); float gone=step(left,fract(.5+g/6.2832)); c=mix(hot,pale,.3); c=mix(c,d_ink,gone*.7*on); a=on*mix(1.,.45,gone); a=max(a,smoothstep(.95,.2,r)*.30); a=max(a,smoothstep(.03,.0,abs(wrapA(g-(-left*6.2832+3.1416)))*r)*step(r,.86)*.9);`, { left: uni(1) }, { order: 4, y: .16 }); set(ring, { cold: 1 }); g.add(ring);
    return { g, m, u, ring, t: 0, wait: 1, act: null, out: 0 };
  }
  function clip(e, name, hitIn) { const [c, at] = CLIP[name], a = e.m.acts[c]; if (!a) return; e.m.mixer.stopAllAction(); a.reset(); a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; a.setEffectiveWeight(1); a.setEffectiveTimeScale(at / hitIn); a.play(); e.act = a; }

  const api = {
    // the arch is barred while he stands: a lattice of light, brightest where you come close
    fence(on) { if (ORREN_PLACE.open && on) on = false; /* VALELIFE: the light hangs in an arch, and there is none in that court */ bars ??= (() => { const m = duskPlane(7.4, 4.6, `float x=p.x, y=p.y; vec2 q=vec2(x+y,x-y)*.72; vec2 f=abs(fract(q)-.5); float net=smoothstep(.44,.49,max(f.x,f.y)); float arch=smoothstep(0.,.25,4.4-y-.10*x*x); float near=smoothstep(7.,1.5,length(vec2(x-hero.x,hero.y))); float knot=smoothstep(.16,.06,length(f-.5)); c=mix(d_ember,d_light,knot+.4*near); a=(net*(.35+.65*near)+knot)*arch*(.35+.65*near)*smoothstep(0.,.3,y+.2);`, { hero: uni(new THREE.Vector2()) }, { flat: false, order: 5 }); const r = room(); m.position.set(r.x, groundY(r.x, r.z + r.south + .9), r.z + r.south + .9); set(m, { fade: 0 }); scene.add(m); return m; })(); bars.want = on ? 1 : 0; if (on) bars.visible = true; },
    hand(x, z, ang, t, by) { const h = put(use('hand', makeHand, { t, by, sweep: -1, hit: 0 }), x, z, ang); h.turn.rotation.y = 0; for (const m of [h.hand, h.fan, h.blade]) set(m, { cold: by, fade: 1 }); h.fan.visible = h.blade.visible = false; hands.push(h); h.step = dt => {
      h.u += dt; h.hit = Math.max(0, h.hit - dt * 3.5); set(h.hand, { grow: ease(h.u / (h.t * .8)), hit: h.hit }); if (h.struck !== undefined && h.struck !== null) { h.struck += dt; h.blade.visible = h.struck < .3; set(h.blade, { fade: 1 - h.struck / .3 }); }
      if (h.sweep >= 0) { h.sweep += dt; const k = smooth(h.sweep / h.secs); h.turn.rotation.y = -SPAN * k; h.fan.visible = true; set(h.fan, { come: SPAN * k, fade: 1 - smooth((h.sweep - h.secs) / .35) }); set(h.hand, { fade: 1 - smooth((h.sweep - h.secs) / .3) }); }
      if (h.sweep > (h.secs || 0) + .4 && h.sweep >= 0 || h.u > h.t + 2.5) { hands.splice(hands.indexOf(h), 1); h.struck = null; done(h); } }; h.struck = null; },
    stab(x, z, ang, by) { const h = hands.find(h => h.struck === null && h.by === by && Math.abs(h.g.position.x - x) < .1 && Math.abs(h.g.position.z - z) < .1); if (h) { h.struck = 0; h.hit = 1; } },
    sweep(x, z, ang, by, secs) { const h = hands.find(h => h.sweep < 0 && h.by === by && Math.abs(h.g.position.x - x) < .1 && Math.abs(h.g.position.z - z) < .1); if (h) { h.sweep = 0; h.secs = secs; h.hit = .8; } },
    slash(x, z, ang, chop) { const s = put(use('slash', makeSlash, {}), x, z, ang); set(s.arc, { chop: chop ? 1 : 0 }); s.step = dt => { s.u += dt; set(s.arc, { k: s.u / .42 }); if (s.u > .42) done(s); }; },
    ring(r, wait) { const o = put(use('ring', makeRing, {}), r.x, r.z); for (const m of [o.band, o.birds]) set(m, { gap: r.gap, rest: r.half, cold: r.by }); o.step = dt => { o.u += dt; const run = r.t > 0 ? sat(r.t * 5) : 0, out = 1 - smooth((r.r - (FAR - 2.5)) / 2.4); set(o.band, { at: r.r, run, show: (r.t > 0 ? 1 - sat(r.t * 1.2) * .4 : smooth((r.t + 1.15) / .4)), fade: out }); set(o.birds, { far: r.r, run, fade: out }); o.birds.visible = run > 0; if (r.r > FAR || o.u > wait + FAR / r.speed + .5) done(o); }; },
    cross(x, z, ang, by) { const o = put(use('cross', makeCross, {}), x, z, ang); for (const m of [o.floor, ...o.walls]) set(m, { cold: by }); o.step = dt => { o.u += dt; const k = o.u / .62; for (const m of [o.floor, ...o.walls]) set(m, { k: Math.min(1, k) }); for (const w of o.walls) w.visible = k < .75; if (k >= 1) done(o); }; },
    wave(x, z) { const o = put(use('wave', makeWave, {}), x, z); o.step = dt => { o.u += dt; const k = o.u / .8; set(o.m, { k: Math.min(1, k), ease: ease(k) }); if (k >= 1) done(o); }; },
    open(x, z, seconds) { const o = put(use('open', makeOpen, {}), x, z); o.step = dt => { o.u += dt; set(o.m, { left: 1 - sat(o.u / seconds), fade: Math.min(1, o.u * 4) * (1 - smooth((o.u - seconds) / .3)) }); if (o.u > seconds + .3) done(o); }; },
    midnight(x, z, n) { court ??= makeCourt(); put({ g: court.g }, x, z); court.g.visible = true; night = { n, head: n.at[0], flash: 0, out: 0 }; },
    stroke() { if (night) night.flash = 1; },
    // he leaves: his shape stays where he stood, and the ring under it counts down to the moment it moves
    evening(x, z, ang, wait) { evening ??= makeEvening(); const e = evening; if (!e) return; e.g.position.set(x, groundY(x, z), z); e.g.rotation.y = ang; e.t = 0; e.wait = wait; e.out = 0; e.acting = false; e.g.visible = true; const a = e.m.acts.idle; e.m.mixer.stopAllAction(); a.reset().play(); a.setEffectiveTimeScale(.0); a.setEffectiveWeight(1); },
    again(kind, hitIn) { const e = evening; if (!e?.g.visible) return; e.acting = true; e.t = 0; e.hitIn = hitIn; clip(e, kind, hitIn); e.half = kind === 'E'; },
    update(dt, hero, him) {
      clock += dt;
      for (let i = live.length - 1; i >= 0; i--) live[i]?.step?.(dt);
      for (const o of live) o.g.traverse(m => { const t = m.material?.uniforms?.t; if (t) t.value = clock; });
      if (night) {
        const n = night.n, i = Math.min(n.i, n.land.length - 1), from = i ? n.land[i - 1] : n.land[0] - R.beat, p = sat((n.t - from) / (n.land[i] - from)), over = n.i >= n.land.length; let d = n.at[i] - night.head; d = Math.atan2(Math.sin(d), Math.cos(d)); night.head += d * Math.min(1, dt * 7); night.flash = Math.max(0, night.flash - dt * 4.2);
        if (over) night.out += dt; const show = smooth((n.t - .5) / .8) * (1 - smooth(night.out / .5)); set(court.floor, { t: clock, now: n.at[i], next: n.at[Math.min(i + 1, n.at.length - 1)], hint: i + 1 < n.at.length ? 1 : 0, p1: p, flash: night.flash, fade: show }); set(court.birds, { t: clock, head: night.head, up: show }); set(court.beam, { t: clock, up: show }); court.beam.position.set(Math.sin(night.head) * R.larkM, 0, Math.cos(night.head) * R.larkM); if (night.out > .55) { court.g.visible = false; night = null; }
      }
      if (evening?.g.visible) { const e = evening; e.t += dt; e.m.mixer.update(dt); const u = e.u; set(e.ring, { t: clock, left: e.acting ? 0 : 1 - sat(e.t / e.wait) });
        if (!e.acting) { u.evFade.value = Math.min(.9, e.t * 1.6) * (.72 + .12 * Math.sin(clock * 5)); u.evHot.value = sat((e.t - e.wait + .5) / .5) * .5; set(e.ring, { fade: Math.min(1, e.t * 2) }); if (e.t > e.wait + 1) e.g.visible = false; }
        else { const over = e.t - e.hitIn - (e.half ? 1.2 : 1); u.evHot.value = e.t < e.hitIn ? .5 + .5 * e.t / e.hitIn : 1; u.evFade.value = .95 * (1 - smooth(over / .4)); set(e.ring, { fade: 1 - sat(e.t * 3) }); if (over > .42) e.g.visible = false; } }
      if (bars?.visible) { const f = bars.material.uniforms.fade; f.value += Math.sign((bars.want || 0) - f.value) * Math.min(Math.abs((bars.want || 0) - f.value), dt * 1.6); bars.material.uniforms.hero.value.set(hero.x - bars.position.x, Math.abs(hero.z - bars.position.z)); set(bars, { t: clock }); if (!bars.want && f.value <= 0) bars.visible = false; }
    },
    // everything on its way is gone
    quiet() { while (live.length) { const o = live[0]; o.struck = null; done(o); } hands.length = 0; if (night) { night.out = Math.max(night.out, .001); night.n = { ...night.n, i: 99 }; } if (evening && !evening.acting) evening.g.visible = false; else if (evening?.g.visible) evening.t = Math.max(evening.t, evening.hitIn + 1.2); },
    clear() { this.quiet(); if (evening) evening.g.visible = false; if (court) { court.g.visible = false; night = null; } if (bars) bars.want = 0; },
    // under the loading screen (js/game/warmFight.js): all of it drawn once, so nothing has to be built in the fight
    warm() {
      const fill = (k, make, n) => { const p = pools[k] ??= []; while (p.length < n) { const o = make(); scene.add(o.g); p.push(o); } }; fill('hand', makeHand, 3); fill('slash', makeSlash, 3); fill('ring', makeRing, 7); fill('cross', makeCross, 3); fill('wave', makeWave, 2); fill('open', makeOpen, 1); court ??= makeCourt(); this.fence(false); evening ??= makeEvening();
      const all = [...Object.values(pools).flatMap(p => p.map(o => o.g)), court.g, bars, evening?.g].filter(Boolean), back = all.map(g => [g, g.position.clone()]); for (const g of all) g.traverse(o => { if (!o.userData.ol || g !== evening?.g) o.visible = true; });
      set(bars, { fade: 1 }); if (evening) evening.u.evFade.value = .5; return { objects: all, done() { for (const [g, at] of back) { scene.add(g); g.position.copy(at); g.visible = false; } set(bars, { fade: 0 }); } };
    },
    get shape() { return evening; },
  };
  return api;
}
