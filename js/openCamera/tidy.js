// OPEN CAMERA, SPEED: every creature of the Dandledown left two small pictures of its bones on the graphics card when it was gone, about 75 a minute.
// After an hour that is over 4,000. Whoever is gone for two seconds (its last little moment is over by then) gives them back. A body that
// comes back later simply gets new ones.
export function createTidy(O) {
  const here = new Map(), gone = []; let t = 0;
  const bones = root => { const S = new Set(); root?.traverse(o => { if (o.isSkinnedMesh && o.skeleton) S.add(o.skeleton); }); return S; };
  return {
    get waiting() { return gone.length; },
    step(dt) {
      for (let i = gone.length - 1; i >= 0; i--) if ((gone[i].t -= dt) <= 0) { for (const s of gone[i].S) s.dispose(); gone.splice(i, 1); }
      if ((t -= dt) > 0) return; t = .5; const now = new Set(O.enemies);
      for (const e of now) if (!here.has(e)) here.set(e, bones(e.g)); for (const [e, S] of here) if (!now.has(e)) { here.delete(e); if (S.size) gone.push({ S, t: 2.5 }); }
    },
  };
}
