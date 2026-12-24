// GRAPHICS: use shared palettes on every builder, including Creator placements.
import { lookFor } from './data/zoneLooks.js';
import { paintGroup, lightZone } from './graphics/materials.js';
import { rollingSea } from './graphics/seaWaves.js';   // SPEED
import { FORGE_KIT } from './kit/forgeKit.js';
import { FIRE_KIT } from './kit/fireKit.js';
import { EMBER_KIT } from './kit/emberKit.js';   // EMBERLOOK: fire-zone atmosphere and frame pieces
import { RUN_KIT } from './kit/runKit.js';   // RUNS: dungeon-run floors (rooms + corridors)
import { RUN_FLOORS } from './kit/runFloors.js';   // RUNS: the keep causeway and ice canyon run floors
import { tideRock } from './kit/keepRocks.js';
import { TIDE_KIT } from './kit/tideKit.js';
import { ORCHARD_KIT } from './kit/orchardKit.js';
import { KEEP_LOOK } from './kit/keepLook.js';   // KEEPLOOK: Drowned Keep look pieces
import { GROVE_KIT } from './kit/groveTree.js';   // LOOKSTD: look-standard prototype pieces (not used by live zones yet)
import { ICE_PAINTER } from './kit/icePaint.js';   // ICE PAINT: the painted ground of the Ice Caverns
import { FLOOR_PAINT } from './kit/floorPaint.js';   // TRIM: flat details painted into the ground
import { TOWN_LOOK_KIT } from './kit/townLook.js';   // LOOKSTD: lanternPost, flowerPlanter, meadowGrass (the town's grass)
// THE WORLD KIT: every placeable piece of the world, by name.
// A zone file (js/zones/*.js) is just a list of { type: '<kit name>', ...options } entries.
// Each builder gets (ctx, opts). It adds meshes to ctx.scene, registers collision in ctx.boxes / ctx.circles,
// and may put animated things into ctx.anim (torches, banners, lanterns) or ctx.handles (one-off objects).
// Change a piece here once and it changes everywhere it is used.
import * as THREE from 'three';
import { addWall, addBrokenWall, addTower } from './keepKit.js';
import { addCourtyard } from './courtyard.js';
import { addGlowFlora } from './glowFlora.js';
import { addBlossomCorner } from './blossomCorner.js';
import { mulberry32, rng, R, makeTex, M, glowMat, glowTex, texNoise, outline, isTouch, toonOf } from './core.js';
import { ICE_KIT } from './kit/iceKit.js';
import { CAVE_KIT } from './kit/caveKit.js';
import { TREE_KIT } from './kit/treeKit.js';
import { TOWN_KIT } from './kit/townKit.js';
// TRAVEL: reusable animated zone portal.
import { PORTAL_KIT } from './kit/portalKit.js';
import { SHORE_KIT } from './kit/shoreKit.js';   // ISLAND
import { CRAB_BEACH_KIT } from './kit/crabBeach.js';   // LIGHTHOUSE CRAB: the beach of his test link

const reg = (ctx, piece) => { ctx.boxes.push(...piece.boxes); ctx.circles.push(...piece.circles); };

// Box with UVs scaled so textures keep the same size on any box.
export function boxUV(geo, w, h, d, s = 3) {
  const uv = geo.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const k = f * 4 + i; uv.setXY(k, uv.getX(k) * dims[f][0] / s, uv.getY(k) * dims[f][1] / s); }
}
export function addBox(ctx, w, h, d, x, y, z, mat, collide = true) {
  const g = new THREE.BoxGeometry(w, h, d); boxUV(g, w, h, d);
  const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; ctx.scene.add(m);
  if (mat === M.stone || mat === M.wood) outline(m, .06);
  if (collide) ctx.boxes.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  return m;
}

export const KIT = {
  // ---------- ground ----------
  // Rolling grass, a sandy shore that drops into the sea, and the paved courtyard floor.
  coastTerrain(ctx, { floor = ctx.size }) {
    const { heightAt, shoreZ } = ctx;
    const k = ctx.scale || 1, g = new THREE.PlaneGeometry(240 * k, 240 * k, 140, 140); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position, col = [], c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), h = heightAt(x, z); p.setY(i, h);
      const n = .5 + .5 * Math.sin(x * .5 + z * .3) * Math.sin(z * .4 - x * .2);
      if (h < -.3) c.setRGB(.25, .45, .48, THREE.SRGBColorSpace);
      else if (z > shoreZ(x) - 6) c.setRGB(.82 + .05 * n, .68 + .05 * n, .55, THREE.SRGBColorSpace);
      else if (h > 1.6) c.setRGB(.45, .36, .48, THREE.SRGBColorSpace);
      else c.setRGB(.22 + .1 * n, .42 + .08 * n, .36 + .06 * n, THREE.SRGBColorSpace);
      col.push(c.r, c.g, c.b);
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, map: ctx.look ? null : texNoise, roughness: .95 })); m.receiveShadow = true; ctx.scene.add(m);
    const fg = new THREE.PlaneGeometry(2 * floor, 2 * floor).rotateX(-Math.PI / 2);
    { const uv = fg.attributes.uv, r = floor / 18; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r, uv.getY(i) * r); }   // same tile size at any level size
    const f = new THREE.Mesh(fg, M.floor); f.position.y = .02; f.receiveShadow = true; ctx.scene.add(f);
  },

  // ---------- walls & towers ----------
  // A straight run of wall segments from `from` to `to` along an axis, skipping gaps. Short segments become ruins.
  wallRun(ctx, { axis, at, from, to, height: [hMin, hMax], gaps = [] }) {
    const seg = 2.4;
    for (let a = from; a < to - .01; a += seg) {
      const mid = a + seg / 2; if (gaps.some(([g0, g1]) => mid > g0 && mid < g1)) continue;
      const h = R(hMin, hMax);
      const build = h < 2.2 ? addBrokenWall : addWall;
      reg(ctx, build(ctx.scene, { sea: ctx.seaSlate && ctx, axis, x: axis === 'x' ? mid : at, z: axis === 'x' ? at : mid, length: seg + .02, height: h }));
      for (let i = 0; i < 2; i++) ctx.rubbleSpots.push(axis === 'x' ? [mid + R(-1.2, 1.2), at + (rng() < .5 ? -1 : 1) * R(.9, 1.8)] : [at + (rng() < .5 ? -1 : 1) * R(.9, 1.8), mid + R(-1.2, 1.2)]);
    }
  },
  wall(ctx, o) { reg(ctx, addWall(ctx.scene, { ...o, sea: ctx.seaSlate && ctx })); },
  brokenWall(ctx, o) { reg(ctx, addBrokenWall(ctx.scene, { ...o, sea: ctx.seaSlate && ctx })); },
  // Two tall pillars with a stone beam across the top. Walkable underneath.
  gate(ctx, { x = 0, z, width = 6.8, height = 5.2 }) {
    for (const s of [-1, 1]) reg(ctx, addWall(ctx.scene, { sea: ctx.seaSlate && ctx, x: x + s * width / 2, z, length: 1.8, depth: 2, height }));
    reg(ctx, addWall(ctx.scene, { sea: ctx.seaSlate && ctx, x, y: height, z, length: width + 1.8, depth: 2, height: 1.2, lintel: true }));
  },
  // Round tower. roof: 'A' or 'B' for a pointed roof; no roof = broken top with fallen stones.
  tower(ctx, { x, z, height, roof = null, lean = 0 }) {
    const debris = [];
    if (!roof) for (let i = 0; i < 5; i++) {
      const angle = R(0, 6.28);
      debris.push({ h: R(.3, 1.2), w: R(.6, 1.4), d: R(.5, 1), x: Math.cos(angle) * R(.5, 2.1), z: Math.sin(angle) * R(.5, 2.1), yaw: R(0, 3) });
    }
    reg(ctx, addTower(ctx.scene, { sea: ctx.seaSlate && ctx, x, z, height, roofMat: roof ? M['roof' + roof] : null, lean, debris }));
  },

  // ---------- scatter ----------
  // Small rocks: `count` random spots inside the area, plus spots left next to walls by wallRun.
  // cool = slate grey stones. rim = metres from the walls that keep their stones; the open middle stays clear (TRIM; same random draws).
  rubble(ctx, { count = 50, area = ctx.size - 1, cool = false, rim = Infinity }) {
    const g = new THREE.DodecahedronGeometry(1, 0); const spots = ctx.rubbleSpots;
    for (let i = 0; i < count; i++) spots.push([R(-area, area), R(-area, area)]);
    const mat = cool ? M.rubble.clone() : M.rubble; if (cool) mat.color.set('#ffffff');   // the shared stone is brown and would tint the slate
    const im = new THREE.InstancedMesh(g, mat, spots.length); const o = new THREE.Object3D(), c = new THREE.Color();
    let n = 0;
    spots.forEach(([x, z]) => {
      const keep = Math.max(Math.abs(x), Math.abs(z)) > ctx.size - rim;
      const s = R(.12, .45); o.position.set(x, s * .35, z); o.rotation.set(R(0, 3), R(0, 3), R(0, 3)); o.scale.set(s, s * .7, s); o.updateMatrix(); if (keep) im.setMatrixAt(n, o.matrix);
      if (cool) c.setHSL(R(.6, .7), R(.05, .14), R(.62, .78), THREE.SRGBColorSpace); else c.setHSL(R(.02, .08), R(.12, .25), R(.45, .6), THREE.SRGBColorSpace);
      if (keep) im.setColorAt(n++, c);
    });
    im.count = n;
    im.castShadow = im.receiveShadow = true; ctx.scene.add(im);
  },
  // Courtyard floor details (compass inlay, drifting petals, paving). Own random seed.
  courtyardDetails(ctx, { seed = 733 }) { ctx.handles.driftPetals = addCourtyard(ctx.scene, makeTex, mulberry32(seed), ctx.size); },
  // Grass tufts and flowers, outside the courtyard (not on the beach) and a few inside.
  grassAndFlowers(ctx, { clumps = 240, inside = 140, extent = ctx.size, avoidTiles }) {
    const { heightAt, shoreZ } = ctx; const H = extent;
    const spots = []; for (let c = 0; c < clumps; c++) { const cx = R(-60, 60), cz = R(-60, 24); if (Math.max(Math.abs(cx), Math.abs(cz)) < H + 1.5 || cz > shoreZ(cx) - 6) continue; for (let i = 0; i < 9; i++) spots.push([cx + R(-1.4, 1.4), cz + R(-1.4, 1.4)]); }
    for (let i = 0; i < inside; i++) spots.push([R(-H + 1, H - 1), R(-H + 1, H - 1)]);
    // keep the hero's starting spot clear (the creation screen stands the hero there); random numbers are still drawn so nothing else moves
    const ps = ctx.playerStart;
    const clear = (x, z) => {
      if (ps && Math.hypot(x - ps[0], z - ps[1]) < 3.2) return 0;
      // Allow for leaning blades and flower heads at the paving edge.
      return avoidTiles?.some(([cx, cz, hw, hd]) =>
        Math.abs(x - cx) <= hw + .2 && Math.abs(z - cz) <= hd + .2) ? 0 : 1;
    };
    const o = new THREE.Object3D(), c = new THREE.Color();
    const gr = new THREE.InstancedMesh(new THREE.ConeGeometry(.055, .45, 3).translate(0, .225, 0), new THREE.MeshStandardMaterial({ roughness: .9 }), spots.length);
    spots.forEach(([x, z], i) => {
      o.position.set(x, heightAt(x, z) + .02, z); o.rotation.set(R(-.3, .3), R(0, 3), R(-.3, .3)); o.scale.setScalar(R(.6, 1.6) * clear(x, z)); o.updateMatrix(); gr.setMatrixAt(i, o.matrix);
      c.setHSL(R(.38, .5), R(.35, .55), R(.25, .4), THREE.SRGBColorSpace); gr.setColorAt(i, c);
    }); gr.receiveShadow = true; ctx.scene.add(gr);
    const fn = Math.floor(spots.length * .45); const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.11, 0), new THREE.MeshBasicMaterial(), fn);
    const fc = ['#ff7ab8', '#ffb054', '#b98cff', '#6fe3d8', '#ff5f6d'];
    for (let i = 0; i < fn; i++) {
      const [x, z] = spots[Math.floor(rng() * spots.length)]; const px = x + R(-.4, .4), pz = z + R(-.4, .4);
      o.position.set(px, heightAt(px, pz) + R(.3, .55), pz); o.rotation.set(0, 0, 0); o.scale.setScalar(R(.7, 1.3) * clear(px, pz)); o.updateMatrix(); fl.setMatrixAt(i, o.matrix); c.set(fc[Math.floor(rng() * fc.length)]); fl.setColorAt(i, c);
    }
    ctx.scene.add(fl);
  },
  // Glowing mushrooms and crystals (ChatGPT's glowFlora).
  glowFlora(ctx, { margin = 7 }) { addGlowFlora(ctx.scene, makeTex, rng, R, ctx.heightAt, ctx.shoreZ(0) - margin, ctx.size); },
  // Big rocks along the shoreline.
  shoreRocks(ctx, { count = 40, skipX = -.5 }) {
    const { heightAt, shoreZ } = ctx;
    for (let i = 0; i < count; i++) {
      const x = R(-62, 62); if (Math.abs(x - skipX) < 3) continue; const z = shoreZ(x) + R(-5, 4);
      const s = R(.8, 2.6), w = s * R(.8, 1.4), h = s * R(.5, 1), d = s * R(.8, 1.4);
      const pitch = R(0, 3), yaw = R(0, 3), roll = R(0, 3), base = heightAt(x, z);
      if (ctx.seaSlate) tideRock(ctx, x, base + s * .25, z, w, h, d, yaw);
      else {
        const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), M.rock);
        m.scale.set(w, h, d); m.rotation.set(pitch, yaw, roll);
        m.position.set(x, base + s * .25, z); m.castShadow = m.receiveShadow = true; ctx.scene.add(m);
      }
      if (base > -.45) ctx.circles.push({ x, z, r: s * 1.1 });
    }
  },

  // ---------- landmarks ----------
  // Glowing rune circle on a stone dais.
  runeDais(ctx, { x = 0, z = 0 }) {
    const rune = new THREE.Group(); rune.position.set(x, 0, z); ctx.scene.add(rune);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, .14, 40), M.stone); d.position.set(x, .07, z); d.receiveShadow = true; ctx.scene.add(d);
    const gm = new THREE.MeshBasicMaterial({ color: new THREE.Color(.4, 1.6, 2.2), transparent: true, opacity: .85, toneMapped: false, depthWrite: false, side: THREE.DoubleSide });
    for (const [a, b] of [[3.3, 3.5], [2.3, 2.38]]) { const r = new THREE.Mesh(new THREE.RingGeometry(a, b, 72).rotateX(-Math.PI / 2), gm); r.position.y = .16; rune.add(r); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const s = new THREE.Mesh(new THREE.RingGeometry(.16, .26, 3).rotateX(-Math.PI / 2), gm); s.position.set(Math.cos(a) * 2.85, .17, Math.sin(a) * 2.85); rune.add(s); }
    const runeLight = new THREE.PointLight('#58c8ff', 14, 12, 2); runeLight.position.set(x, 2, z); ctx.scene.add(runeLight);
    ctx.handles.rune = rune; ctx.handles.runeLight = runeLight;
  },
  // ChatGPT's blossom tree with hanging lanterns, plus fallen petals around it.
  blossomTree(ctx, { x, z, seed = 421, petals = 300, skipRng = 46 * 9 + 16 * 5, vines = true }) {
    addBlossomCorner(ctx.scene, x, z, makeTex, mulberry32(seed), ctx.anim.lanterns, { vines });
    for (let i = 0; i < skipRng; i++) rng(); // keeps the shared random stream identical to the original layout
    ctx.circles.push({ x, z, r: 1.1 });
    const o = new THREE.Object3D();
    const pm = new THREE.InstancedMesh(new THREE.CircleGeometry(.09, 5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff9ccf' }), petals); pm.userData.part = 'leaves';
    for (let i = 0; i < petals; i++) { const a = R(0, 6.28), r = R(0, 6) * Math.sqrt(rng()); o.position.set(x + Math.cos(a) * r, .04, z + Math.sin(a) * r); o.rotation.set(0, R(0, 3), 0); o.scale.setScalar(R(.7, 1.4)); o.updateMatrix(); pm.setMatrixAt(i, o.matrix); }
    ctx.scene.add(pm);
  },
  // Flickering torch on a post.
  torch(ctx, { x, z }) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(.07, .1, 1.9, 8), M.metal); post.position.set(x, .95, z); post.castShadow = true; ctx.scene.add(post);
    const fl = new THREE.Mesh(new THREE.ConeGeometry(.17, .55, 8), glowMat(3, 1.4, .4)); fl.position.set(x, 2.15, z); ctx.scene.add(fl);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#ff9a4a', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sp.scale.set(1.8, 1.8, 1); sp.position.set(x, 2.15, z); ctx.scene.add(sp);
    const l = new THREE.PointLight('#ff8a3d', 26, 12, 2); l.position.set(x, 2.4, z); ctx.scene.add(l); ctx.circles.push({ x, z, r: .3 }); ctx.anim.torches.push({ fl, l, sp, ph: R(0, 9) });
  },
  // Waving cloth banner on a pole.
  banner(ctx, { x, z, color = '#b02e4e', glow = '#3a0618' }) {
    addBox(ctx, .12, 4.2, .12, x, 2.1, z - .1, M.metal, false);
    const g = new THREE.PlaneGeometry(1.4, 2.8, 6, 14); g.translate(0, -1.4, 0);
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: .8, side: THREE.DoubleSide, emissive: glow })); m.position.set(x, 4.05, z); m.castShadow = true; ctx.scene.add(m);
    ctx.anim.banners.push({ m, base: Float32Array.from(g.attributes.position.array) });
  },

  // ---------- sea ----------
  // Wooden pier you can walk on.
  dock(ctx, { x0 = -2, x1 = 1, z0 = 17, z1 = 36 }) {
    ctx.handles.dock = { x0, x1, z0, z1 }; const cx = (x0 + x1) / 2;
    for (let z = z0 + .4; z < z1; z += .5) { if (z > z1 - 5 && rng() < .25) continue; const p = addBox(ctx, x1 - x0, .12, .44, cx, .34, z, M.wood, false); p.rotation.y = R(-.03, .03); }
    for (let z = z0 + 1; z < z1; z += 3) for (const x of [x0 - .1, x1 + .1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.14, .16, 3.2, 8), M.dark); p.position.set(x, -.9, z); ctx.scene.add(p); }
  },
  // Half-sunk ship with a torn sail and a glowing lantern.
  wreck(ctx, { x = 15, z = 44 }) {
    const wreck = new THREE.Group(); ctx.scene.add(wreck);
    const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.dark); hull.scale.set(2.8, 2, 8); hull.rotation.x = Math.PI; hull.position.y = -.3; wreck.add(hull);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(.16, .22, 9, 8), M.dark); mast.position.set(0, 4.3, 1); wreck.add(mast);
    const g = new THREE.PlaneGeometry(3.6, 3, 8, 8); g.translate(0, -1.5, 0);
    const sail = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#d9a07a', roughness: .95, side: THREE.DoubleSide })); sail.position.set(0, 7.15, 1.1); wreck.add(sail);
    sail.userData.base = Float32Array.from(g.attributes.position.array);
    const ll = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, .36, 8), glowMat(3, 1.6, .5)); ll.position.set(0, 5, 1.4); wreck.add(ll);
    wreck.position.set(x, ctx.waterY, z); wreck.rotation.set(.12, -.6, .38);
    ctx.handles.wreck = wreck; ctx.handles.sail = sail;
  },
  // Animated sea surface.
  sea(ctx, { z = 60, color = '#1aa0a6', glow = '#0a3c4a', rough = .1 }) {   // RUNS: rough = less sun glare (the keep's causeway run looks across open water)
    const waterGeo = new THREE.PlaneGeometry(300, 300, 110, 110); waterGeo.rotateX(-Math.PI / 2);
    const wBase = Float32Array.from(waterGeo.attributes.position.array);
    const water = new THREE.Mesh(waterGeo, rollingSea(new THREE.MeshStandardMaterial({ color, emissive: glow, roughness: rough, metalness: .25, transparent: true, opacity: .86 }), 300 / 110, 300 / 110));   // SPEED: js/graphics/seaWaves.js moves it
    water.position.set(0, ctx.waterY, z); ctx.scene.add(water);
    Object.assign(ctx.handles, { water, waterGeo, wBase });
  },

  // ---------- air ----------
  // Glowing motes drifting through the air.
  motes(ctx, { count = isTouch ? 120 : 240, color = [2.2, 1.6, .8] }) {
    const moteGeo = new THREE.BufferGeometry(); const motePos = new Float32Array(count * 3), moteSeed = [];
    for (let i = 0; i < count; i++) { motePos.set([R(-30, 30), R(.5, 6), R(-30, 30)], i * 3); moteSeed.push(R(0, 9)); }
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ map: glowTex, color: new THREE.Color(...color), size: .35, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
    motes.frustumCulled = false; ctx.scene.add(motes);
    Object.assign(ctx.handles, { MOTES: count, moteGeo, motePos, moteSeed, motes });
  },
};

// ChatGPT's ice pieces keep their names; town pieces get a "town" prefix (townForge, townGate...) so they never clash.
Object.assign(KIT, ICE_KIT, ORCHARD_KIT, TIDE_KIT, FIRE_KIT, FORGE_KIT);
Object.assign(KIT, CAVE_KIT);
Object.assign(KIT, EMBER_KIT);   // EMBERLOOK
Object.assign(KIT, RUN_KIT);   // RUNS
Object.assign(KIT, RUN_FLOORS);   // RUNS: keepRunFloor, iceRunFloor
Object.assign(KIT, TREE_KIT);
Object.assign(KIT, GROVE_KIT);   // LOOKSTD: groveTree
Object.assign(KIT, TOWN_LOOK_KIT);   // LOOKSTD: lanternPost, flowerPlanter, meadowGrass
Object.assign(KIT, ICE_PAINTER);   // ICE PAINT: iceGround
Object.assign(KIT, FLOOR_PAINT);   // TRIM: keepFloorPaint, iceFloorPaint, petalPaint
Object.assign(KIT, KEEP_LOOK);   // KEEPLOOK: keepFloor, keepDusk, keepPuddle, keepLedge, keepFallenColumn, keepSlabs, keepGlow, keepKelp
// TRAVEL: expose the portal to world generation and creator mode.
Object.assign(KIT, PORTAL_KIT);
Object.assign(KIT, SHORE_KIT);   // ISLAND: the start island
Object.assign(KIT, CRAB_BEACH_KIT);   // LIGHTHOUSE CRAB
for (const k in TOWN_KIT) KIT['town' + k[0].toUpperCase() + k.slice(1)] = TOWN_KIT[k];

// ---------- placing pieces ----------
// The point a piece is placed, moved and rotated around. null = the piece covers the whole zone (terrain, sea, weather).
export function anchorOf(p) {
  if (p.type === 'wallRun' || p.type === 'iceWallRun') { const m = (p.from + p.to) / 2; return p.axis === 'x' ? [m, p.at] : [p.at, m]; }
  if (p.type === 'dock') return [((p.x0 ?? -2) + (p.x1 ?? 1)) / 2, ((p.z0 ?? 17) + (p.z1 ?? 36)) / 2];
  if (typeof p.x === 'number' && typeof p.z === 'number') return [p.x, p.z];
  return null;
}
// Move a piece by (dx, dz), whatever way it stores its position.
export function shiftPiece(p, dx, dz) {
  if (p.type === 'wallRun' || p.type === 'iceWallRun') {
    const along = p.axis === 'x' ? dx : dz, across = p.axis === 'x' ? dz : dx;
    p.from += along; p.to += along; p.at += across; if (p.gaps) p.gaps = p.gaps.map(([a, b]) => [a + along, b + along]);
  } else if (p.type === 'dock') { p.x0 = (p.x0 ?? -2) + dx; p.x1 = (p.x1 ?? 1) + dx; p.z0 = (p.z0 ?? 17) + dz; p.z1 = (p.z1 ?? 36) + dz; }
  else { p.x += dx; p.z += dz; }
}
// Color shift: turns the colors around the color wheel (pink -> purple -> blue...) but keeps the shading and highlights.
const hueCache = new Map();
function hueShifted(mat, deg) {
  const base = mat.isMeshStandardMaterial ? toonOf(mat) : mat;
  const key = base.uuid + ':' + deg; if (hueCache.has(key)) return hueCache.get(key);
  const m = base.clone(); const a = deg * Math.PI / 180;
  m.onBeforeCompile = sh => {
    sh.uniforms.uHue = { value: a };
    sh.fragmentShader = 'uniform float uHue;\nvec3 hueRot(vec3 c,float a){const vec3 k=vec3(0.57735);float ca=cos(a);return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.0-ca);}\n' +
      sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n  diffuseColor.rgb=max(hueRot(diffuseColor.rgb,uHue),0.0);');
  };
  m.customProgramCacheKey = () => 'hue' + deg;
  hueCache.set(key, m); return m;
}
// Recolor: paints a part in a chosen color but keeps its light and dark detail (bright spots stay brighter,
// shadows darker). Glowing parts (lanterns) glow in the new color too.
const recolorCache = new Map();
function recolored(mat, hex) {
  const key = mat.uuid + ':' + hex; if (recolorCache.has(key)) return recolorCache.get(key);
  const m = mat.clone(); const col = new THREE.Color(hex);
  m.onBeforeCompile = sh => {
    sh.uniforms.uRecol = { value: col };
    sh.fragmentShader = 'uniform vec3 uRecol;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n  { float l=dot(diffuseColor.rgb,vec3(.299,.587,.114)); diffuseColor.rgb=uRecol*(.4+1.2*l)+vec3(.09*l); }')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance=uRecol*max(totalEmissiveRadiance.r,max(totalEmissiveRadiance.g,totalEmissiveRadiance.b));');
  };
  m.customProgramCacheKey = () => 'recol';
  recolorCache.set(key, m); return m;
}
const tintCache = new Map();
function tinted(mat, hex) {
  const key = mat.uuid + hex; if (tintCache.has(key)) return tintCache.get(key);
  const m = mat.clone(); if (m.color) m.color.multiply(new THREE.Color(hex)); tintCache.set(key, m); return m;
}
// Run a builder and give every mesh it adds to the scene the zone's paint finish.
function paintNew(ctx, piece, run) {
  const roots = [], track = e => roots.push(e.child);
  ctx.scene.addEventListener('childadded', track);
  try { run(); } finally { ctx.scene.removeEventListener('childadded', track); }
  if (ctx.look) for (const root of roots) if (root.parent === ctx.scene) paintGroup(ctx, root, piece);
}
// Build one piece. Every piece can also take rot (degrees), scale and tint (a color multiplied over it),
// even if its own builder knows nothing about them. force = always wrap it in its own group (the builder uses this to move pieces).
export function buildPiece(ctx, piece, force = false) {
  const fn = KIT[piece.type];
  if (!fn) { console.warn('Unknown kit piece:', piece.type); return null; }
  const rot = (piece.rot || 0) * Math.PI / 180, sc = piece.scale || 1, anchor = anchorOf(piece);
  if (!force && !rot && sc === 1 && !piece.tint && !piece.hue && !piece.colors && !piece.paint && !ctx.look?.pieces?.[piece.type]) {
    if(!ctx.look) { fn(ctx,piece); return null; }
    // Keep the fast path and its growing instance buffers. Only finish new roots.
    ctx.surface=piece.type==='townCobblestonePath'?'floor':'';
    try { paintNew(ctx,piece,()=>fn(ctx,piece)); } finally { ctx.surface=''; }
    return null;
  }
  const [ax, az] = anchor || [0, 0];
  const outer = new THREE.Group(), inner = new THREE.Group();
  outer.position.set(ax, 0, az); outer.rotation.y = rot; outer.scale.setScalar(sc); inner.position.set(-ax, 0, -az); outer.add(inner);
  const sub = { ...ctx, paint:piece.paint, scene: inner, boxes: [], circles: [] };
  fn(sub, piece);
  if (piece.tint) inner.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && o.material.color) o.material = tinted(o.material, piece.tint); });
  // hue = degrees of color shift; huePart = only shift meshes labeled with that part (for example the blossom tree's 'leaves')
  if (piece.hue) inner.traverse(o => { if ((o.isMesh || o.isPoints) && !Array.isArray(o.material) && (!piece.huePart || o.userData.part === piece.huePart)) o.material = hueShifted(o.material, piece.hue); });
  // colors = { partName: '#hex' } paints each labeled part (blossom tree: leaves, trunk, lanterns); 'all' paints the whole piece
  if (piece.colors) inner.traverse(o => {
    if (!(o.isMesh || o.isPoints) || o.userData.ol || Array.isArray(o.material) || o.material.isShaderMaterial) return;
    const hex = piece.colors[o.userData.part] || piece.colors.all; if (hex) o.material = recolored(o.material, hex);
  });
  paintGroup(ctx,inner,piece);
  ctx.scene.add(outer);
  // move this piece's colliders the same way as its meshes
  const c = Math.cos(rot), s = Math.sin(rot);
  const tf = (x, z) => { const lx = (x - ax) * sc, lz = (z - az) * sc; return [ax + lx * c + lz * s, az - lx * s + lz * c]; };
  for (const b of sub.boxes) {
    const pts = [tf(b.x0, b.z0), tf(b.x1, b.z0), tf(b.x0, b.z1), tf(b.x1, b.z1)];
    ctx.boxes.push({ x0: Math.min(...pts.map(q => q[0])), x1: Math.max(...pts.map(q => q[0])), z0: Math.min(...pts.map(q => q[1])), z1: Math.max(...pts.map(q => q[1])) });
  }
  for (const cl of sub.circles) { const [x, z] = tf(cl.x, cl.z); ctx.circles.push({ x, z, r: cl.r * sc }); }
  return outer;
}

// Build every piece of a zone, in order. Returns the context (colliders, animated things, handles).
// RUNS: walkMore = a dungeon run's extra floor polygons (rooms + corridors), so edge pieces can leave the openings clear.
export function newZoneContext(zone, base) {
  return { ...base, seaSlate:zone.seaSlate, look:lookFor(zone), edges:[], materials:new Map(), size: zone.size, scale: zone.scale || 1, playerStart: zone.playerStart, walk: zone.walk, walkMore: zone.walkMore, islands: zone.islands, boxes: [], circles: [], rubbleSpots: [], anim: { torches: [], banners: [], lanterns: [] }, handles: {} };
}
export function buildZone(zone, base) {
  const ctx = newZoneContext(zone, base);
  ctx.later = [];   // LOOKSTD: ground cover that waits until every collider is known (meadowGrass keepClear)
  for (const piece of zone.pieces) buildPiece(ctx, piece);
  for (const { piece, run } of ctx.later) paintNew(ctx, piece, run);
  ctx.later = null;
  lightZone(ctx.scene,ctx.look);
  return ctx;
}
