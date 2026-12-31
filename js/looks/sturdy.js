// STURDY (switch `sturdyNolan`): a broader body on the model somebody already has, at the same height. Every bone's piece of skin grows away from the middle of that bone, and the shoulders and
// hips move apart with it. Hands, feet, neck, head and hair keep their size, so grips and faces stay as they are. Done once, when the model has been loaded: no new file, no new skeleton.
//   makeSturdy(mesh, list)        list = one or more sets of numbers from js/data/castLook.js; he wears the first
//   wearSturdy(mesh, bodies, k)   only for the test (?sturdyShow): 0 = his old body, 1, 2 = the sets. `bodies` = everybody who wears this model
import * as THREE from 'three';

const NEXT = { Arm: 'ForeArm', ForeArm: 'Hand', UpLeg: 'Leg', Leg: 'Foot' }, V = () => new THREE.Vector3(), name = b => b.name.replace('mixamorig', '').replace(':', '');
export function makeSturdy(mesh, list) {
  const g = mesh.geometry, sk = mesh.skeleton; if (g.userData.sturdy) return;
  const made = list.map(S => shape(mesh, S)), none = { skin: [g.attributes.position, g.attributes.normal], inverse: sk.boneInverses.map(x => x.clone()), place: Object.fromEntries(sk.bones.map(b => [b.name, b.position.clone()])) };
  g.userData.sturdy = { sets: [none, ...made], moved: new Set(made.flatMap(x => Object.keys(x.place))) }; wearSturdy(mesh, [mesh.parent.parent || mesh.parent], 1);
}
function shape(mesh, S) {
  const g = mesh.geometry, sk = mesh.skeleton, B = sk.bones, id = Object.fromEntries(B.map((b, i) => [name(b), i]));
  const bind = sk.boneInverses.map(m => m.clone().invert()), at = bind.map(m => V().setFromMatrixPosition(m)), chest = S.trunk.Spine2;
  // how far each bone itself moves: an arm goes out with the chest, a leg with the hips, and everything that hangs on them goes along
  const move = B.map((b, i) => { for (let o = b; o?.isBone; o = o.parent) { const m = /^(Left|Right)(Arm|UpLeg|Shoulder)$/.exec(name(o)); if (m) return at[id[name(o)]].x * ((m[2] === 'UpLeg' ? S.trunk.Hips : chest)[0] - 1); } return name(b) === 'x_lantern' ? at[i].x * (S.trunk.Hips[0] - 1) : 0; });
  // what each bone does with its skin: `wide` and `deep` around the middle of the body, or `grow` around its own line, from its beginning to its end
  const does = B.map((b, i) => {
    const n = name(b), [, side, part] = /^(Left|Right)?(.+)$/.exec(n), t = n === 'x_collar' || part === 'Shoulder' ? chest : S.trunk[n]; if (t) return { wide: t[0], deep: t[1], z: at[n === 'x_collar' || part === 'Shoulder' ? id.Spine2 : i].z };
    const grow = side && S.limbs[part]; if (grow) { const a = at[i], line = at[id[side + NEXT[part]]].clone().sub(a), long = line.length(); return { grow, a, line: line.normalize(), long }; } return {};
  });
  const P = g.attributes.position, N = g.attributes.normal, J = g.attributes.skinIndex, W = g.attributes.skinWeight, p2 = P.clone(), n2 = N.clone(), p = V(), n = V(), q = V(), m = V(), out = V(), way = V();
  for (let v = 0; v < P.count; v++) {
    p.fromBufferAttribute(P, v); n.fromBufferAttribute(N, v); out.set(0, 0, 0); way.set(0, 0, 0); let sum = 0;
    for (let k = 0; k < 4; k++) {
      const w = W.getComponent(v, k); if (!w) continue; const i = J.getComponent(v, k), d = does[i]; sum += w; q.copy(p); m.copy(n);
      if (d.wide) { q.x *= d.wide; q.z = d.z + (q.z - d.z) * d.deep; m.x /= d.wide; m.z /= d.deep; }
      else { if (d.grow) { q.sub(d.a); const t = q.dot(d.line), f = d.grow[0] + (d.grow[1] - d.grow[0]) * Math.min(1, Math.max(0, t / d.long)); q.addScaledVector(d.line, -t).multiplyScalar(f).addScaledVector(d.line, t).add(d.a); const l = m.dot(d.line); m.addScaledVector(d.line, -l).divideScalar(f).addScaledVector(d.line, l); } q.x += move[i]; }
      out.addScaledVector(q, w); way.addScaledVector(m, w);
    }
    if (sum) { out.divideScalar(sum); p2.setXYZ(v, out.x, out.y, out.z); way.normalize(); n2.setXYZ(v, way.x, way.y, way.z); }
  }
  const inverse = bind.map((b, i) => b.clone().setPosition(at[i].x + move[i], at[i].y, at[i].z).invert());
  const place = {}; B.forEach((b, i) => { const up = B.indexOf(b.parent), d = move[i] - (up < 0 ? 0 : move[up]); if (!d) return; const s = V().set(d, 0, 0); if (up >= 0) s.transformDirection(sk.boneInverses[up]).multiplyScalar(Math.abs(d)); place[b.name] = b.position.clone().add(s); });
  return { skin: [p2, n2], inverse, place };
}
export function wearSturdy(mesh, bodies, k) {
  const T = mesh.geometry.userData.sturdy, S = T?.sets[k]; if (!S) return;
  for (const b of new Set(bodies)) b.traverse(o => { if (T.moved.has(o.name)) o.position.copy(S.place[o.name]); if (o.isSkinnedMesh && o.geometry.userData.sturdy === T) { o.geometry.setAttribute('position', S.skin[0]); o.geometry.setAttribute('normal', S.skin[1]); o.skeleton.boneInverses.forEach((m, i) => S.inverse[i] && m.copy(S.inverse[i])); } });
}
