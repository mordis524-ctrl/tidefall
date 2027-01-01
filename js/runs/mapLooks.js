// HOW A DUNGEON MAP LOOKS WHILE YOU PLAY (gray test look; still parts: js/kit/mapKit.js). Gates, top bar and arrival come from
// js/runs/runLooks.js. Here: the sea that rises, arrows where the way goes on, the chests. Rules never ask this file anything.
import * as T from 'three';
import { toonRamp } from '../core.js';
import { createRunLooks } from './runLooks.js';
import { createLootChest } from '../fx/lootChest.js';
import { createUnder } from './mapUnder.js';
import { MAP_GRAY as C } from '../data/mapLooks.js';

const VERT = 'varying vec3 p; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
const FRAG = `varying vec3 p; uniform float t,alpha; uniform vec4 pulse; uniform vec3 top,deep,foam;
  void main(){
    // long low swells, and thin crests that lie across them and break up along their length
    float bend=sin(p.x*.31+t*.35)*1.5+sin(p.x*.13-p.z*.09)*2.2, a=p.z*.95+bend-t*.8, b=p.z*1.55-p.x*.42+1.3*sin(p.x*.23-t*.3)+t*.55;
    float swell=.5+.25*sin(a)+.25*sin(b*.6), gap=sin(p.x*.47+floor(a/6.2832)*2.4+t*.2), gap2=sin(p.x*.62+p.z*.21+floor(b/6.2832)*1.7);
    float lines=smoothstep(.955,.995,sin(a))*smoothstep(.15,.75,gap)+.6*smoothstep(.97,.998,sin(b))*smoothstep(.3,.85,gap2);
    // the far bell rings: one ring of light runs out over the sea
    float away=abs(length(p.xz-pulse.xy)-pulse.z); lines+=pulse.w*(smoothstep(1.6,0.,away)+.35*smoothstep(7.,0.,away));
    vec3 col=mix(mix(deep,top,.3+.4*swell),foam,.6*min(1.,lines));
    gl_FragColor=vec4(col,alpha*(.56+.3*min(1.,lines)));
    #include <colorspace_fragment>
  }`;
export function waterMat(alpha = 1) { return new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: VERT, fragmentShader: FRAG, uniforms: { t: { value: 0 }, pulse: { value: new T.Vector4(0, 0, 0, 0) }, alpha: { value: alpha }, top: { value: new T.Color(C.seaTop) }, deep: { value: new T.Color(C.seaDeep) }, foam: { value: new T.Color(C.foam) } } }); }
// a flat sheet of water in the shape of a floor
export function sheet(scene, poly, mat, holes = []) {
  const s = new T.Shape(poly.map(([x, z]) => new T.Vector2(x, -z))); for (const h of holes) s.holes.push(new T.Path(h.map(([x, z]) => new T.Vector2(x, -z))));
  const m = new T.Mesh(new T.ShapeGeometry(s).rotateX(-Math.PI / 2), mat); m.userData.painted = true; m.renderOrder = 1; scene.add(m); return m;
}

export function createMapLooks({ scene, layout: L, groundY, burst, ringFx, sfx, gateLook, sea, under }) {
  const deep = createUnder(scene, under);
  const base = createRunLooks({ scene, layout: { gates: L.gates, rooms: [] }, groundY, burst, ringFx, sfx, gateLook });
  for (const g of L.gates) if (g.path.secret || g.path.def.opens === 'final') base.hideGate(g.k, true);   // a secret way has no posts to give it away; the great door has its own look
  // ---------- the sea: one sheet, with holes where a room keeps the water out ----------
  const mat = sea ? waterMat() : null, wide = [[-190, 230], [150, 230], [150, -190], [-190, -190]], dry = L.rooms.filter(r => r.def.dry), lid = [];
  const water = sea ? sheet(scene, wide, mat, dry.map(r => r.poly)) : null;
  if (sea) { for (const r of dry) if (r.secret) lid.push([r, sheet(scene, r.poly, mat)]); const bed = new T.Mesh(new T.PlaneGeometry(420, 460).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: C.bed })); bed.position.set(-20, -7.5, 20); bed.userData.painted = true; scene.add(bed); }

  // ---------- arrows: they run along a way that has just opened, until somebody walks it ----------
  const chev = (() => { const s = new T.Shape(); s.moveTo(-.7, 0); s.lineTo(0, -.6); s.lineTo(.7, 0); s.lineTo(.7, .32); s.lineTo(0, -.26); s.lineTo(-.7, .32); s.closePath(); return new T.ShapeGeometry(s).rotateX(-Math.PI / 2); })();
  const trails = new Map(); let known = null;
  function trail(p) {
    if (trails.has(p.id)) return; const n = Math.max(3, Math.floor((p.sb - p.sa) / 1.6)), m = new T.InstancedMesh(chev, new T.MeshBasicMaterial({ color: new T.Color(...C.go), transparent: true, depthWrite: false, toneMapped: false }), n), o = new T.Object3D(); m.userData.painted = true; m.frustumCulled = false;
    for (let i = 0; i < n; i++) { const q = p.at(p.sa + (i + .5) * (p.sb - p.sa) / n); o.position.set(q.x, groundY(q.x, q.z) + .05, q.z); o.rotation.set(0, Math.atan2(q.ux, q.uz) , 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, new T.Color(1, 1, 1)); }
    scene.add(m); trails.set(p.id, { m, n, p, t: 0, off: 0 });
  }
  let bars = null, barsUp = 0, barsTo = 0; const dark = new T.MeshToonMaterial({ color: C.dark, gradientMap: toonRamp });
  const chests = new Map(); let time = 0, ringT = 9; const col = new T.Color();
  return {
    ...base, water(level, t) { if (!water) return; mat.uniforms.t.value = t; water.position.y = level; const q = mat.uniforms.pulse.value; if (ringT < 2.6) { q.z = 3 + ringT * 8; q.w = Math.max(0, 1 - ringT / 2.6); } else q.w = 0; for (const [, m] of lid) m.position.y = level; },
    toll(h) { ringT = 0; ringFx(h.x, h.z, .6, 6.5, new T.Color(.25, .8, .85), 1.3); if (mat) mat.uniforms.pulse.value.set(h.x, h.z, 0, 1); },
    // which ways are open now; a newly opened one gets arrows
    ways(open) { const now = new Set(L.paths.filter(open).map(p => p.id)); if (known) for (const p of L.paths) if (now.has(p.id) && !known.has(p.id)) trail(p); known = now; },
    chest(id, x, z, open, face) {
      let c = chests.get(id), still = false; if (open && !c && face === undefined) return; if (c) return; const mute = f => (...a) => { if (!still) f(...a); };
      c = createLootChest({ scene, groundY, burst: mute(burst), ringFx: mute(ringFx) }); chests.set(id, c); const m = c.make(x, z, face || 0, { kind: L.by[id].secret ? 'sunken' : null /* NEWCHESTS */, size: L.by[id].secret ? 1.3 : 1.5, ...(face !== undefined && { bright: .34 }) });
      if (face !== undefined) { m.shaft.visible = m.ring.visible = false; if (open) { still = true; c.open(); still = false; m.glow.visible = false; } }          // NEWKEEP: a secret is found, not seen from the door. One he opened before stands open
    },
    // a low rail across the mouth of the last room (js/runs/mapDirector.js, shutMouth)
    rail(p, on) { barsTo = on ? 1 : 0; if (bars || !on) return; const q = p.at(p.sb), n = Math.round(p.w / .55), o = new T.Object3D(); bars = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), dark, n + 3); bars.userData.painted = true; bars.frustumCulled = false; bars.position.set(q.x, groundY(q.x, q.z), q.z); bars.rotation.y = Math.atan2(q.ux, q.uz);
      for (let i = 0; i <= n; i++) { o.position.set((i / n - .5) * p.w, .55, 0); o.scale.set(.12, 1.1, .12); o.updateMatrix(); bars.setMatrixAt(i, o.matrix); } for (const [i, y] of [[n + 1, .35], [n + 2, .95]]) { o.position.set(0, y, 0); o.scale.set(p.w, .1, .08); o.updateMatrix(); bars.setMatrixAt(i, o.matrix); } bars.userData.y = bars.position.y; scene.add(bars); },
    chestOpen(id) { chests.get(id)?.open(); },
    reset() { base.reset(); for (const c of chests.values()) c.remove(); chests.clear(); for (const q of trails.values()) { scene.remove(q.m); q.m.geometry = null; q.m.material.dispose(); q.m.dispose(); } trails.clear(); known = null; },
    update(dt, t) { time = t; ringT += dt; deep?.update(t); if (bars) { barsUp += (barsTo - barsUp) * Math.min(1, dt * 6); bars.position.y = bars.userData.y - 1.3 * (1 - barsUp); bars.visible = barsUp > .02; } base.update(dt, t); for (const c of chests.values()) c.update(dt, t);
      for (const [id, q] of trails) { q.t += dt; q.m.material.opacity = Math.min(1, q.t * 2) * (1 - q.off); if (q.off > 0 && (q.off += dt) >= 1) { scene.remove(q.m); q.m.material.dispose(); q.m.dispose(); trails.delete(id); continue; } for (let i = 0; i < q.n; i++) { const k = ((t * .8 - i * .11) % 1 + 1) % 1; q.m.setColorAt(i, col.setScalar(.25 + .75 * Math.sin(k * Math.PI) ** 2)); } q.m.instanceColor.needsUpdate = true; } },
    // the hero stands at (x, z): arrows behind them go out, and the lid over a hidden room lifts
    at(x, z) { const r = L.roomAt(x, z), p = r ? null : L.pathAt(x, z); if (r) for (const q of trails.values()) if (L.rooms[q.p.to] === r && !q.off) q.off = .01; for (const [s, m] of lid) m.visible = r !== s && !(p && p.secret && (L.rooms[p.to] === s && p.along(x, z) > p.length * .6)); },
    get time() { return time; },
  };
}
