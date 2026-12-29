// SPEED, long play: every body with bones (creatures, bosses, their falling copies, pets, townsfolk) gets a small picture of its bones on the graphics card the first time
// it is drawn. three.js never gives it back by itself, so a long evening left hundreds behind. Here a body that nobody has drawn for 20 seconds gives its picture back.
// If it is drawn again later (you turn round, a stored body is used once more) it simply gets a new one: 8 x 8 dots, nothing anybody can see or feel.
import { Skeleton, SkinnedMesh } from 'three';

const LONG = 20, here = new Map(); let now = 0, wait = 0;      // skeleton -> when it was last drawn
const P = Skeleton.prototype, update = P.update, make = P.computeBoneTexture;
P.computeBoneTexture = function () { here.set(this, now); return make.call(this); };
P.update = function () { if (here.has(this)) here.set(this, now); return update.call(this); };      // three.js calls this once for every picture the body is in, shadows included
export function boneTidy(dt) {
  now += dt; if ((wait -= dt) > 0) return; wait = 2;
  for (const [s, t] of here) if (!s.boneTexture) here.delete(s); else if (now - t > LONG) { here.delete(s); s.dispose(); }
}
export const boneCount = () => here.size;

// SPEED (Dec 29): three.js wants a ball around everything it sorts, and for a body with bones it works that out from every single corner, bent by its bones: up to 20 ms for each creature that appears,
// in the middle of play. All bodies of a kind share one shape, so the first one's ball serves the rest. Only for bodies that are never left out of the picture by their ball (`frustumCulled` off):
// for them it only decides who is drawn first.
const balls = new WeakMap(), measure = SkinnedMesh.prototype.computeBoundingSphere;
SkinnedMesh.prototype.computeBoundingSphere = function () {
  if (this.frustumCulled) return measure.call(this); const known = balls.get(this.geometry);
  if (known) (this.boundingSphere ??= known.clone()).copy(known); else { measure.call(this); balls.set(this.geometry, this.boundingSphere.clone()); }
};
