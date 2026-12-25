// THE SHORE KIT: the start island's pieces, by name, for js/zones/startIsland.js. The ground, sea and grass follow js/island/shape.js.
//  islandLand    ground, sea, shells, grass, the compass, everything baked (rocks, knoll, steps, lighthouse, wreck, prepared plots)
//  shoreModel    any model of js/data/shoreModels.js: { model, x, z, yaw, size }
//  shoreDock     the dock, its lanterns, the boat beside it
//  islandSky     clouds and far islands (seen from the knoll)
//  islandLife    sea creatures, petals; also opens the view on the hero (keep it last)
import { HERO_MARK } from '../data/heroMark.js';
import * as T from 'three';
import { PLAN } from '../data/startIsland.js';
import { SOLID, PLACES } from '../data/startIslandSolid.js';
import { SHORE_MODELS } from '../data/shoreModels.js';
import { floorAt, heightAt } from '../island/shape.js';
import { makeGround, makeShells, makePlaza } from '../island/ground.js';
import { makeSea } from '../island/sea.js';
import { makeTurf } from '../island/turf.js';
import { baked, model, solidsOf, mixers } from '../island/props.js';
import { makeFlames, heroRing } from '../island/fire.js';
import { makeBoat, makeSwimmers } from '../island/life.js';
import { hero, time, own, seeThrough, painted, shown, toLinear, tickFaders } from '../island/paint.js';
import { glowTex, mulberry32 } from '../core.js';
import { closeFire } from '../opening/flame.js';   // OPENING

const PLOTS = ['forge', 'stonecutter', 'pavilion'];
export const heroOnIsland = { at: null };   // js/game/start.js hands over the hero's position once
let then = 0; const flames = [];
function glow(ctx, [x, y, z], size, color, op) { const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false })); s.scale.setScalar(size); s.position.set(x, y, z); s.userData.ol = s.userData.painted = true; ctx.scene.add(s); return s; }

export const SHORE_KIT = {
  islandLand(ctx, { props = [], buildings = false }) {
    const solids = [...props.filter(p => p.type === 'shoreModel').flatMap(p => solidsOf(p.model, p.x, p.z, p.yaw || 0, p.size || 1).map(([x, z, r]) => [x, z, r * .9, 0])), ...props.filter(p => p.type === 'blossomTree').map(p => [p.x, p.z, .8, 0])];
    makeGround(ctx, { solids }); makeSea(ctx, { solids }); makePlaza(ctx);
    // How much free ground there is round a spot, for things that grow or lie about
    const all = [...Object.entries(SOLID).filter(([k]) => !PLOTS.includes(k)).flatMap(([, v]) => v), ...solids], half = k => PLAN.plots[k].size.map(v => v / 2);
    const free = (x, z) => { let d = 4; for (const [a, b, r] of all) d = Math.min(d, Math.hypot(x - a, z - b) - r * .92); for (const k of PLOTS) { const [a, b] = PLAN.plots[k].at, [w, h] = half(k), R = PLAN.plots[k].round; d = Math.min(d, R ? Math.hypot(x - a, z - b) - R : Math.hypot(Math.max(Math.abs(x - a) - w, 0), Math.max(Math.abs(z - b) - h, 0))); } const W = PLAN.wish; d = Math.min(d, Math.hypot(x - W.at[0], z - W.at[1]) - W.r - .15); if (Math.abs(x - PLAN.dock.x) < 1.6 && z > PLAN.dock.z0) d = -1; return d; };
    makeShells(ctx, { free: (x, z, r) => free(x, z) > r }); makeTurf(ctx, { free });
    const box = (x0, x1, z0, z1) => ({ box: [x0, x1, z0, z1] });
    baked(ctx, 'rocks'); baked(ctx, 'light', { fade: box(7, 18, -28, -18.4) }); baked(ctx, 'porch', { fade: { box: [11, 13.8, -17, -14.8], whole: true } }); baked(ctx, 'ship', { fade: box(-25, -8, 2, 13.2) }); baked(ctx, 'plots'); baked(ctx, 'garden');
    if (!buildings) baked(ctx, 'pegs', { fade: box(-20, 20, -22, 0) });
    for (const k of ['rocks', 'steps', 'light', 'ship', 'pockets', 'cargo', ...(buildings ? [] : PLOTS)]) for (const [x, z, r] of SOLID[k]) ctx.circles.push({ x, z, r });
    ctx.circles.push({ x: PLAN.wish.at[0], z: PLAN.wish.at[1], r: PLAN.wish.r + .25 });
    glow(ctx, PLACES.lamp, 5.5, '#ffcf7a', .45);
    glow(ctx, PLACES.shiplamp, 2.6, '#ffb45e', .55);
  },
  shoreModel(ctx, { model: id, x, z, yaw = 0, size = 1, y }) { ctx.flames = flames; const it = model(ctx, { model: id, x, y: y ?? floorAt(x, z), z, yaw, size }); if (id === 'beachFire') { it.visible = false; const pit = baked(ctx, 'firepit'); pit.position.set(x, floorAt(x, z), z); pit.rotation.y = yaw; } },   // the fire is looked at from close by: a pit of its own (tools/atelier/isle/firepit.py), the model only says what is solid
  shoreDock(ctx) {
    const { x, z0, z1 } = PLAN.dock, W = PLAN.water;
    ['dockStraight', 'dockStraight', 'dockBoard', 'dockEnd'].forEach((m, i) => model(ctx, { model: m, x, y: W, z: z0 + 2.05 + i * 3 }));
    for (const [lx, lz, yaw] of [[x - 1.75, z0 + .9, 0], [x - 1.12, z0 + 9.75, Math.PI]]) model(ctx, { model: 'dockLantern', x: lx, y: Math.max(heightAt(lx, lz), PLAN.dock.deck), z: lz, yaw });
    ctx.handles.islandBoat = makeBoat(ctx, { x: x + 3.15, z: z0 + 8.35 });
  },
  islandSky(ctx) {
    baked(ctx, 'isles', { cast: false });
    const tex = new T.TextureLoader().load('assets/models/blender/title/clouds.webp'), list = [[-150,64,-330,170,0],[20,86,-380,220,1],[170,58,-340,180,2],[-40,40,-400,190,3],[100,36,-390,150,0],[-230,44,-360,170,2],[260,52,-370,190,1]];
    const g = new T.PlaneGeometry(1, 1), o = new T.InstancedMesh(g, null, list.length), m = new T.Matrix4(), k = new Float32Array(list.length); list.forEach(([x, y, z, s, c], i) => { m.makeScale(s * (i % 2 ? -1 : 1), s * .375, 1).setPosition(x, y, z); o.setMatrixAt(i, m); k[i] = c; }); g.setAttribute('row', new T.InstancedBufferAttribute(k, 1));
    // the title's clouds in morning colors: rosy lilac below, cream where the sun is
    o.material = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { map: { value: tex }, now: time, lo: { value: shown('#c9b4ea') }, mi: { value: shown('#ffd3d2') }, hi: { value: shown('#fffbee') } },
      vertexShader: 'attribute float row;uniform float now;varying vec2 u;varying float h;void main(){u=vec2(uv.x,(3.-row+uv.y)/4.);h=uv.y;vec4 w=instanceMatrix*vec4(position,1.);w.x+=sin(now*.013+row*2.)*14.;gl_Position=projectionMatrix*modelViewMatrix*w;}',
      fragmentShader: `uniform sampler2D map;uniform vec3 lo,mi,hi;varying vec2 u;varying float h;${toLinear}void main(){vec4 t=texture2D(map,u);float l=dot(t.rgb,vec3(.3,.5,.2));l=smoothstep(.30,.80,l+h*.12);vec3 c=l<.5?mix(lo,mi,l*2.):mix(mi,hi,l*2.-1.);gl_FragColor=vec4(toLinear(c),t.a*.92);\n#include <colorspace_fragment>\n}` });
    own(o, { receive: false }); o.frustumCulled = false; o.renderOrder = -5; ctx.scene.add(o);
  },
  islandLife(ctx) {
    const swim = makeSwimmers(ctx), rnd = mulberry32(12), n = 70, g = new T.CircleGeometry(.085, 6).scale(1, .62, 1), seed = new Float32Array(n * 4).map(() => rnd()), o = new T.InstancedMesh(g, null, n), I = new T.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, I); g.setAttribute('seed', new T.InstancedBufferAttribute(seed, 4));
    // petals on the breeze, always round the hero
    o.material = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { now: time, islandHero: hero }, vertexShader: `attribute vec4 seed;uniform float now;uniform vec4 islandHero;varying float s;void main(){float t=now*(.5+.5*seed.w);vec3 b=vec3(seed.x*34.+t*1.7,0.,seed.z*28.+t*.55);b.xz=mod(b.xz-islandHero.xz,vec2(34.,28.))-vec2(17.,17.)+islandHero.xz;b.y=islandHero.y-.6+mod(seed.y*5.-t*.35,5.)+.4*sin(t*1.3+seed.x*30.);
        float a=t*2.+seed.y*20.,q=t*1.4+seed.x*9.;vec3 p=vec3(position.x*cos(a)-position.y*sin(a)*cos(q),position.y*sin(q)+position.x*.3,position.x*sin(a)+position.y*cos(a)*cos(q));s=seed.x;gl_Position=projectionMatrix*viewMatrix*vec4(b+p,1.);}`,
      fragmentShader: `varying float s;${toLinear}void main(){gl_FragColor=vec4(toLinear(mix(vec3(1.,.55,.76),vec3(1.,.82,.90),fract(s*7.))),1.);\n#include <colorspace_fragment>\n}` });
    own(o, { receive: false }); o.frustumCulled = false; ctx.scene.add(o);
    const near = flames.length ? closeFire(ctx.scene, flames.shift(), 1.5) : null;   // the beach fire, first in the list, seen from close by
    makeFlames(ctx, flames); for (const [x, y, z, h] of flames) glow(ctx, [x, y + h * .35, z], h * 2.3, '#ff8a34', .34);
    let first = true;
    ctx.handles.islandLife = t => {
      const dt = Math.min(.1, Math.max(0, t - then)); then = t; time.value = t; for (const m of mixers) m.update(dt); swim.tick(t); near?.update(t);
      const p = heroOnIsland.at; if (p) hero.value.set(p.x, p.y + .95, p.z, HERO_MARK.openInTowns ? 1 : 0);
      tickFaders(dt);
      if (first) { first = false; heroRing(ctx.scene); ctx.scene.traverse(q => { if (q.isMesh && !Array.isArray(q.material) && ['leaves', 'trunk', 'lanterns'].includes(q.userData.part)) seeThrough(q.material, q.isInstancedMesh && q.userData.part === 'leaves'); }); }   // the blossom trees
    };
    globalThis.tfIsland = { swim, hero, time };   // for automated checks
  },
};
