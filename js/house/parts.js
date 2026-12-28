// THE PARTS OF A HOUSE THAT CAN DISAPPEAR: walls, roof, furniture. Drawing only. One mesh may hold many parts: every corner knows its part, and a small list on the
// graphics card says how much of each part is gone (0 = there, 1 = gone). They dissolve dot by dot: nothing has to be sorted, and what is there stays solid.
// Their shadows stay, so the light in a room is the same whether its roof shows or not.
//   const parts = createParts(high);  const id = parts.add();  parts.tag(geometry, id);  mesh.material = parts.paint(material);  parts.set(id, 0..1);  parts.flush();
//   parts.wear(object, id)            a whole object with whatever paint it has
//   parts.wall(id, geometry), parts.roof(id), parts.thing(geometry)      also tells js/house/indoors.js what it is
import * as T from 'three';
const MOST = 128;
export function createParts(high) {
  const list = new Float32Array(MOST * 2), map = new T.DataTexture(list, MOST, 1, T.RGFormat, T.FloatType), paints = new Map(), uniforms = { goneMap: { value: map }, houseHigh: { value: high } }; map.minFilter = map.magFilter = T.NearestFilter; map.needsUpdate = true;
  let n = 0, fresh = false; const roof = [], walls = [], things = [], box = new T.Box3();
  function add(sweep = 0) { if (n >= MOST) { console.warn('house: more than ' + MOST + ' parts'); return MOST - 1; } list[n * 2 + 1] = sweep; fresh = true; return n++; }
  function tag(g, id) { g.setAttribute('part', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(id), 1)); return g; }
  function paint(m) {
    if (paints.has(m)) return paints.get(m); const p = m.clone(); p.name = (m.name || 'paint') + ':house';
    p.onBeforeCompile = (sh, r) => {
      m.onBeforeCompile?.call(p, sh, r); Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float part; uniform sampler2D goneMap; uniform float houseHigh; varying float vGone;')
        .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec2 g=texelFetch(goneMap,ivec2(int(part+.5),0),0).rg; vGone=g.r*(1.+g.g)-g.g*(1.-clamp(position.y/houseHigh,0.,1.)); }');          // sweep: from the top down
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', 'varying float vGone;\nvoid main() {\nif(vGone>0.){ if(fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<vGone) discard; }');
    };
    p.customProgramCacheKey = () => m.customProgramCacheKey() + '|house'; paints.set(m, p); return p;
  }
  const me = {
    add, tag, paint, high, roof, walls, things, get count() { return n; }, of: id => list[id * 2],
    set(id, v) { if (list[id * 2] !== v) { list[id * 2] = v; fresh = true; } }, flush() { if (fresh) { fresh = false; map.needsUpdate = true; } },
    wear(o, id) { o.traverse(q => { if (!q.isMesh || q.userData.ol) return; q.geometry = tag(q.geometry.clone(), id); q.material = Array.isArray(q.material) ? q.material.map(paint) : paint(q.material); }); return o; },
    // where a piece stands, in the house: its box is asked whether it hides him. Small things on a table or a counter go together with it
    thing(where) {
      const b = box; if (where.isBufferGeometry) { where.computeBoundingBox(); b.copy(where.boundingBox); } else { where.updateMatrixWorld(true); b.setFromObject(where); if (where.parent) b.applyMatrix4(where.parent.matrixWorld.clone().invert()); }
      const x = (b.min.x + b.max.x) / 2, z = (b.min.z + b.max.z) / 2, y = b.min.y; if (y > .25) { const on = things.find(t => x > t.x0 && x < t.x1 && z > t.z0 && z < t.z1 && y > t.y0 + .2 && y < t.y1 + .15); if (on) return on.id; }
      const id = add(); things.push({ id, x0: b.min.x, x1: b.max.x, y0: b.min.y, y1: b.max.y, z0: b.min.z, z1: b.max.z, k: 0, go: false }); return id;
    },
  }; return me;
}
