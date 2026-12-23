// WHAT VESPERLOCK LEAVES IN THE ROOM. Drawn here, ruled by js/boss/vesperlock.js:
//   prints   the thresholds he stamps into the floor. Cross one and a one-way door of glass stands up on it, with an arrow through it
//   walls    the walls of light that burst out of his lock
//   exit     the door that opens behind him when a wall went in through yours
//   ring     the circle he keeps you in: a thin line of light that wakes where you come close
// Everything is made once and used again. Colors: VESPER_LOOK in js/data/vesperlock.js, glass: js/fx/vesperGlass.js.
import * as THREE from 'three';
import { HERO, glassPlane } from '../fx/vesperGlass.js';
import { VESPER_LOOK as LOOK } from '../data/vesperlock.js';

const sat = x => Math.max(0, Math.min(1, x)), smooth = x => (x = sat(x)) * x * (3 - 2 * x), ease = x => 1 - (1 - sat(x)) ** 3;
const set = (m, o) => { for (const k in o) m.material.uniforms[k].value = o[k]; };
const WRONG = new THREE.Color(...LOOK.wrong), RIGHT = new THREE.Color(...LOOK.glass.light);

export function vesperProps({ scene, groundY, K, unveil }) {
  const R = K.print.radiusM, W = K.R.widthM, prints = new Map(), pool = [], walls = new Map(), wallPool = []; let exit = null, ring = null, clock = 0, tint = new THREE.Color();
  const DOOR_W = 2.6, DOOR_H = 2.7;

  // ---------- a pane with a door in it ----------
  const doorPane = (w, h) => glassPlane(w, h, `float up=smoothstep(0.,1.,k); vec2 q=vec2(p.x,p.y+(1.-up)*${h.toFixed(2)}); vec4 d=door(q,${(w / 2).toFixed(2)},${h.toFixed(2)},t); c=d.rgb*(1.02+flash*.7)+way*(.10+.5*flash); c+=way*.5*smoothstep(.5,0.,p.y); a=d.a*.93*fade;`, { flash: { value: 0 }, fade: { value: 1 }, way: { value: new THREE.Color() } }, { order: 5, see: .85 });
  // the way through it, painted on the ground on both sides of the door: brush strokes of light that run toward him
  const wayOn = () => { const m = glassPlane(2.3, 8.4, `float z=p.y, x=abs(p.x+.10*(vn(vec2(z*2.,4.))-.5)), side=smoothstep(1.15,1.55,abs(z)); float row=z-x*.78-t*1.15, id=floor(row/1.18), f=fract(row/1.18), torn=.10*(vn(vec2(p.x*7.,row*6.))-.5); float thick=.40*(1.-.42*x/.95), on=smoothstep(.0,.05,f+torn-.12)*smoothstep(.12+thick+.03,.12+thick-.03,f+torn)*smoothstep(1.0,.88,x+torn); float under=smoothstep(-.02,.06,f+torn-.03)*smoothstep(.25+thick,.12+thick,f+torn)*smoothstep(1.16,.94,x+torn);
      float dry=smoothstep(.12,.34,vn(vec2(p.x*11.,z*1.6))+.3), ends=smoothstep(4.2,2.7,abs(z))*side; vec3 L=mix(way*.75,way*1.15,vn(p*5.)); c=mix(g_ink,L,on*dry); c=mix(c,g_gleam*.9,on*dry*smoothstep(.10,.03,abs(f+torn-.12-thick*.5))*.0); a=max(on*dry,under*.62)*ends*k*fade;`, { fade: { value: 1 }, way: { value: new THREE.Color() } }, { flat: true, order: 4 }); m.position.y = .15; return m; };
  function makePrint() {
    const g = new THREE.Group();
    // the plate in the floor: a ring of brass, a keyhole, a worn step across the middle
    const plate = glassPlane(R * 2.5, R * 2.5, `float r=length(p)/${R.toFixed(2)}, g=atan(p.x,p.y); if(r>1.24) discard; float ang=12., f=abs(fract(g*ang/6.2832)-.5);
      float ringD=abs(r-.88), on=smoothstep(.115,.095,ringD), ink=smoothstep(1.06,1.02,r); c=mix(g_ink*1.4,g_plum*.42,smoothstep(.8,.1,r)); c=mix(c,g_teal*.8,smoothstep(.6,.2,abs(r-.45))*.4*vn(p*4.));
      vec3 brass=mix(g_brass*.62,g_gleam,smoothstep(-.5,1.,dot(normalize(p+.001),vec2(-.5,-.75))+.5*vn(p*6.)-.2)); c=mix(c,brass,on); c=mix(c,g_ink,on*smoothstep(.10,.05,f)*.8); c=mix(c,g_ink,smoothstep(.02,.0,abs(ringD-.105)));
      float key=keyhole(vec2(p.x,-p.y)/${(R * .40).toFixed(2)}); vec3 L=mix(g_mint,way,live); float beat=.8+.2*sin(t*4.); c=mix(c,brass,smoothstep(.24,.18,key)); c=mix(c,g_ink,smoothstep(.10,.06,key)); c=mix(c,L*beat,smoothstep(.03,-.05,key));
      c+=L*.55*beat*smoothstep(.13,.0,abs(r-.70)); a=ink; float halo=smoothstep(1.24,.98,r); c=mix(L,c,ink); a=max(a,halo*.45*beat); a*=fade*smoothstep(0.,.2,k);
      if(left<1.){ float gone=step(left,fract(.5+g/6.2832)); c=mix(c,mix(g_ink,c,.35),gone*on); }`, { fade: { value: 1 }, left: { value: 1 }, live: { value: 0 }, way: { value: new THREE.Color() } }, { flat: true, order: 3 }); plate.position.y = .13; g.add(plate);
    const turn = new THREE.Group(); g.add(turn); const door = doorPane(DOOR_W, DOOR_H); turn.add(door);
    const road = wayOn(); turn.add(road);
    g.traverse(o => { o.frustumCulled = false; }); g.visible = false; scene.add(g); return { g, plate, turn, door, road };
  }
  function makeWall(w) {
    const g = new THREE.Group(), n = Math.max(1, Math.round(w / 5)), one = w / n, H = 5.6;
    // a row of his own doors made of light, brightest at the foot, and what it drags over the floor behind it
    const pane = glassPlane(w, H, `float x=p.x+${(w / 2).toFixed(2)}, i=floor(x/${one.toFixed(3)}), lx=x-(i+.5)*${one.toFixed(3)}; vec4 d=door(vec2(lx,p.y),${(one * .5).toFixed(3)},3.9,t*2.+i); float rays=pow(vn(vec2(p.x*1.7+t*1.3,3.))*.6+vn(vec2(p.x*4.6-t*2.,9.))*.4,1.6); float edge=smoothstep(${(w / 2).toFixed(2)},${(w / 2 - 1.2).toFixed(2)},abs(p.x)), foot=smoothstep(1.9,0.,p.y); vec3 L=mix(g_mint,g_light,.6);
      c=mix(L*.75,d.rgb*1.35,d.a); c=mix(c,L,foot*.9); c+=L*rays*.16*smoothstep(4.2,.5,p.y); float up=clamp(k*6.,0.,1.); a=max(d.a*.94,rays*smoothstep(${H.toFixed(1)},1.5,p.y)*1.1)*edge*step(p.y,up*${H.toFixed(1)}); a=max(a,foot*edge); a*=fade;`, { fade: { value: 1 } }, { order: 6, see: .6 }); g.add(pane);
    const drag = glassPlane(w, 13, `float z=(6.5-p.y)/13., edge=smoothstep(${(w / 2).toFixed(2)},${(w / 2 - 1.4).toFixed(2)},abs(p.x)); float front=smoothstep(0.,.14,z), back=1.-smoothstep(.14,1.,z); float streak=vn(vec2(p.x*2.6,p.y*.22+t*3.)); c=mix(g_mint,g_light,front*back); c=mix(c,g_plum*1.3,smoothstep(.3,.95,z)); a=edge*(z<.15?front*front*.85:back*back*(.45+.75*smoothstep(.4,.8,streak)))*fade*clamp(k*6.,0.,1.);`, { fade: { value: 1 } }, { flat: true, order: 4 }); drag.position.set(0, .15, -6.5 + 1.9); g.add(drag);
    g.visible = false; scene.add(g); return { g, pane, drag, w };
  }

  // ---------- prints ----------
  // right = its arrow points at him: then it is mint, otherwise it turns red
  const api = {
    print(id, x, z) { const m = pool.pop() || makePrint(); m.g.position.set(x, groundY(x, z), z); m.g.visible = true; m.turn.visible = false; prints.set(id, { ...m, m, x, z, t: 0, ang: null, show: 0, up: 0, flash: 0, gone: 0, spin: 0 }); },
    turn(id, ang) { const p = prints.get(id); if (!p) return; if (p.ang === null) { p.show = ang; p.up = 0; } p.ang = ang; p.flash = 1; },
    drop(id, bright) { const p = prints.get(id); if (p && !p.gone) { p.gone = .001; if (bright) p.flash = 1.6; } },
    state(id, right, left) { const p = prints.get(id); if (p) { p.right = right; p.left = left; } },
    // ---------- walls ----------
    wall(id, x, z, ang, small) { const i = wallPool.findIndex(w => (w.w < 8) === !!small), m = i >= 0 ? wallPool.splice(i, 1)[0] : makeWall(small ? 5.6 : W); m.g.position.set(x, groundY(x, z), z); m.g.rotation.y = ang; m.g.visible = true; walls.set(id, { m, x, z, ang, t: 0, out: 0 }); },
    moveWall(id, dist) { const w = walls.get(id); if (w) { w.d = dist; w.m.g.position.set(w.x + Math.sin(w.ang) * dist, groundY(w.x, w.z), w.z + Math.cos(w.ang) * dist); } },
    // sucked = it goes in through a door at (x, z): it shrinks into it
    endWall(id, x, z) { const w = walls.get(id); if (!w || w.out) return; w.out = .001; w.into = x === undefined ? null : [x, z]; },
    openExit(x, z, ang) { exit ??= (() => { const g = new THREE.Group(), m = doorPane(5, 4.2); g.add(m); scene.add(g); return { g, m, t: 9 }; })(); exit.g.position.set(x, groundY(x, z), z); exit.g.rotation.y = ang; exit.t = 0; exit.g.visible = true; },
    fence(x, z, r) { if (!ring) { ring = glassPlane(r * 2 + 2, r * 2 + 2, `float r=length(p), d=abs(r-${r.toFixed(2)}), g=atan(p.x,p.y); float near=smoothstep(8.,1.5,length(p-hero)); float notch=smoothstep(.40,.46,abs(fract(g*${(Math.round(r * 2.4)).toFixed(1)}/6.2832)-.5)*1.); float w=.05+.05*near; float on=smoothstep(w+.03,w,d); float tick=notch*smoothstep(.42,.36,d)*step(r,${r.toFixed(2)}); c=mix(g_mint,g_light,near); a=on*(.30+.70*near)+tick*(.12+.75*near)+smoothstep(1.2,0.,${r.toFixed(2)}-r)*step(r,${r.toFixed(2)})*.34*near; a*=fade;`, { hero: { value: new THREE.Vector2() }, fade: { value: 0 } }, { flat: true, order: 2 }); scene.add(ring); } ring.position.set(x, groundY(x, z) + .12, z); ring.visible = true; ring.want = 1; },
    unfence() { if (ring) ring.want = 0; },
    update(dt, hero) {
      clock += dt; HERO.value.set(hero.x, groundY(hero.x, hero.z) + 1, hero.z);   // glass clears around him
      for (const [id, p] of prints) {
        p.t += dt; p.flash = Math.max(0, p.flash - dt * 2.2); if (p.gone) { p.gone += dt; if (p.gone > .5) { p.g.visible = false; pool.push(p.m); prints.delete(id); continue; } }
        const fade = p.gone ? 1 - smooth(p.gone / .5) : 1; tint.copy(p.right ? RIGHT : WRONG); set(p.plate, { k: Math.min(1, p.t * 2.5), t: clock, fade, left: p.left ?? 1, live: p.ang === null ? 0 : 1 }); p.plate.material.uniforms.way.value.copy(tint);
        if (p.ang !== null) {
          p.up = Math.min(1, p.up + dt * 3.2); let da = p.ang - p.show; da = Math.atan2(Math.sin(da), Math.cos(da)); p.show += da * Math.min(1, dt * 9); p.turn.visible = true; p.turn.rotation.y = p.show; const out = fade * (1 - .0 * p.up);
          set(p.door, { k: ease(p.up), t: clock, fade: out, flash: p.flash }); p.door.material.uniforms.way.value.copy(tint); set(p.road, { k: ease(p.up), t: clock, fade }); p.road.material.uniforms.way.value.copy(tint).multiplyScalar(1 + .5 * p.flash);
        }
      }
      for (const [id, w] of walls) {
        w.t += dt; let fade = 1; if (w.out) { w.out += dt; const u = w.out / (w.into ? .32 : .3); fade = 1 - smooth(u); if (w.into) { w.m.g.scale.x = Math.max(.08, 1 - ease(u) * .92); const g = w.m.g.position; g.x += (w.into[0] - g.x) * Math.min(1, dt * 12); g.z += (w.into[1] - g.z) * Math.min(1, dt * 12); } if (u >= 1) { w.m.g.visible = false; w.m.g.scale.x = 1; wallPool.push(w.m); walls.delete(id); continue; } }
        for (const m of [w.m.pane, w.m.drag]) set(m, { k: Math.min(1, w.t), t: clock, fade });
      }
      if (exit?.g.visible) { exit.t += dt; const u = exit.t; set(exit.m, { k: ease(u / .28), t: clock, fade: 1 - smooth((u - .9) / .5), flash: u < .5 ? 1 : Math.max(0, 1.5 - u) }); exit.m.material.uniforms.way.value.copy(RIGHT); if (u > 1.4) exit.g.visible = false; }
      if (ring?.visible) { const f = ring.material.uniforms.fade; f.value += ((ring.want || 0) - f.value) * Math.min(1, dt * 3); ring.material.uniforms.hero.value.set(hero.x - ring.position.x, hero.z - ring.position.z); set(ring, { t: clock }); if (!ring.want && f.value < .02) ring.visible = false; }
    },
    clear() { for (const [, p] of prints) { p.g.visible = false; pool.push(p.m); } prints.clear(); for (const [, w] of walls) { w.m.g.visible = false; w.m.g.scale.x = 1; wallPool.push(w.m); } walls.clear(); if (exit) exit.g.visible = false; if (ring) { ring.want = 0; } },
    // under the loading screen (js/game/warmFight.js): all of it drawn once, so nothing has to be built in the fight
    warm() {
      unveil?.(1); while (pool.length < K.print.most) pool.push(makePrint()); if (!wallPool.length) wallPool.push(makeWall(W), makeWall(W), makeWall(5.6)); this.openExit(0, 0, 0); this.fence(0, 0, api.r || 15.5); const all = [...pool.map(p => p.g), ...wallPool.map(w => w.g), exit.g, ring], back = all.map(g => [g, g.parent, g.position.clone()]);
      for (const g of all) { g.visible = true; g.traverse(o => { o.visible = true; }); } return { objects: all, done() { unveil?.(0); for (const [g, , at] of back) { scene.add(g); g.position.copy(at); g.visible = false; } exit.t = 9; ring.want = 0; } };
    },
    get prints() { return prints; },
  };
  return api;
}
