// SPEED, long play: every body with bones (creatures, bosses, their falling copies, pets, townsfolk) gets a small picture of its bones on the graphics card the first time
// it is drawn. three.js never gives it back by itself, so a long evening left hundreds behind. Here a body that nobody has drawn for 20 seconds gives its picture back.
// If it is drawn again later (you turn round, a stored body is used once more) it simply gets a new one: 8 x 8 dots, nothing anybody can see or feel.
import { Skeleton } from 'three';

const LONG = 20, here = new Map(); let now = 0, wait = 0;      // skeleton -> when it was last drawn
const P = Skeleton.prototype, update = P.update, make = P.computeBoneTexture;
P.computeBoneTexture = function () { here.set(this, now); return make.call(this); };
P.update = function () { if (here.has(this)) here.set(this, now); return update.call(this); };      // three.js calls this once for every picture the body is in, shadows included
export function boneTidy(dt) {
  now += dt; if ((wait -= dt) > 0) return; wait = 2;
  for (const [s, t] of here) if (!s.boneTexture) here.delete(s); else if (now - t > LONG) { here.delete(s); s.dispose(); }
}
export const boneCount = () => here.size;
