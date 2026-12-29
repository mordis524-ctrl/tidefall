// SPEED (Dec 29): in which order the solid things of a picture are painted. three.js goes by the number of the paint, and the lands happened to paint their dearest things first: the ground (twenty looks into pictures for
// every dot), then the cliffs, and then the grass, the trees and the hero over them, so a good part of the dear work was painted over again. Now what stands in front comes first and the ground last, near before far:
// the graphics card sees that a dot is already taken and skips it. The picture is the same, dot for dot.
//   material.userData.late = 1 grass and leaves, 2 rock, 3 the ground · nothing = first, in the old order · without depthWrite (the forest's shadow maker) = after all of them, as before
const late = i => i.material.depthWrite ? i.material.userData.late || 0 : 9;
export function drawOrder(a, b) {
  if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder; if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder;
  const x = late(a), y = late(b); if (x !== y) return x - y; if (x > 0 && x < 9) return a.z < b.z ? -1 : a.z > b.z ? 1 : a.id - b.id;
  return a.material.id - b.material.id || (a.z < b.z ? -1 : a.z > b.z ? 1 : a.id - b.id);
}
