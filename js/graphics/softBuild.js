// SPEED: nobody waits for an effect that is still being built.
// The first time a kind of paint is drawn the browser builds a small program for it (a "shader"). three.js asks for it at once, and then the whole game stands
// still until it is there: up to a second on Windows. The browser can build many of them beside the game if nobody asks too early. So here:
//   behind the loading screen   all programs of a picture are ordered together, the browser builds them side by side, and the picture is drawn when they are there
//   while playing               something NEW that has no program yet (a spark, a ring) is left out of the picture until its program is ready, a few pictures later.
//                               What was already on the screen is never left out: for that the game waits, as it always did
// softBuild(renderer, scene) once. Then: soft.on = true only while the game draws its own picture, soft.loading = true or false, soft.busy() = still being built, soft.takeMissed() = how many draws the last picture left out.
// Browsers without KHR_parallel_shader_compile work as before. Switch: `softBuild`. Check: node tools/speed/soft.mjs
const WAIT = { name: 'not built yet' }, LONGEST = 5000;          // ms after which it is asked for anyway, so nothing can stay away forever

export function softBuild(renderer, scene) {
  const list = renderer.info.programs, able = !!list && renderer.extensions.has('KHR_parallel_shader_compile'), open = new Set(), drawn = new WeakSet();
  const soft = { able, on: false, loading: false, late: 0, busy: () => false, takeMissed: () => 0 }; if (!able) return soft;
  let may = false, missed = 0;
  const ready = p => p.isReady() || performance.now() - p.tfBorn > LONGEST;
  // every new program first says whether it is there
  list.push = function (...news) {
    for (const p of news) { const ask = p.getUniforms; p.tfBorn = performance.now(); open.add(p);
      p.getUniforms = function () { if (may && !ready(p)) throw WAIT; p.getUniforms = ask; open.delete(p); return ask.call(p); }; }
    return Array.prototype.push.apply(this, news);
  };
  const draw = renderer.renderBufferDirect;
  renderer.renderBufferDirect = function (camera, sc, geometry, material, object, group) {
    // sc = the world, null = its shadows. Anything else (the glow, the small windows) has to be complete
    if (!soft.on || (sc !== null && sc !== scene)) return draw.call(this, camera, sc, geometry, material, object, group);
    if (!open.size) { drawn.add(object); return draw.call(this, camera, sc, geometry, material, object, group); }
    may = soft.loading || sc === null || !drawn.has(object);
    try { draw.call(this, camera, sc, geometry, material, object, group); if (sc) drawn.add(object); }
    catch (e) { if (e !== WAIT) throw e; missed++; if (!soft.loading) soft.late++; }
    finally { may = false; }
  };
  soft.busy = () => { for (const p of open) if (!ready(p)) return true; return false; };
  soft.takeMissed = () => { const n = missed; missed = 0; return n; };
  return soft;
}
