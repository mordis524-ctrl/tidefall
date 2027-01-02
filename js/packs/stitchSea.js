// THE STITCHED SEA: blue cloth with white running stitches that drift along its waves, and lace where it meets the land (the owner's picture of Button Island). Flat, one drawing.
//   const sea = stitchSea({ scene, y, at, size, heightAt })      sea.update(dt)      heightAt(x, z) = the land, so the shallows are bright and the lace knows where to lie
import * as T from 'three';
export function stitchSea({ scene, y = 0, at = [0, 0], size = 70, heightAt = () => -9, colors = { deep: '#0d4f86', mid: '#1577a0', low: '#35b3b4', thread: '#f6ecd2' } }) {
  const N = 192, D = new Uint8Array(N * N * 4); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = at[0] + ((i + .5) / N * 2 - 1) * size, z = at[1] + ((j + .5) / N * 2 - 1) * size, d = y - heightAt(x, z), o = (j * N + i) * 4; D[o] = Math.max(0, Math.min(255, 64 + d * 36)); D[o + 3] = 255; }
  const map = new T.DataTexture(D, N, N); map.magFilter = map.minFilter = T.LinearFilter; map.needsUpdate = true; const time = { value: 0 }, c = Object.fromEntries(Object.entries(colors).map(([k, v]) => [k, { value: new T.Color(v) }]));
  const m = new T.MeshLambertMaterial({ color: '#ffffff' }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { seaTime: time, seaLand: { value: map }, seaBox: { value: new T.Vector4(at[0], at[1], size, 0) }, seaDeep: c.deep, seaMid: c.mid, seaLow: c.low, seaThread: c.thread });
    s.vertexShader = 'varying vec3 vSea;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSea = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = `varying vec3 vSea; uniform float seaTime; uniform sampler2D seaLand; uniform vec4 seaBox; uniform vec3 seaDeep, seaMid, seaLow, seaThread;
      float dash(float u, float on) { float f = abs(fract(u) - .5), a = fwidth(u); return 1. - smoothstep(on * .5 - a, on * .5 + a, f); }
      vec4 seaPaint(vec2 p) {
        vec2 uv = (p - seaBox.xy) / seaBox.z * .5 + .5; float inside = step(0., min(min(uv.x, uv.y), min(1. - uv.x, 1. - uv.y))), d = mix(5.3, (texture2D(seaLand, clamp(uv, 0., 1.)).r * 255. - 64.) / 36., inside);
        float bend = 1.5 * sin(p.x * .09 + seaTime * .22) + .7 * sin(p.x * .23 - seaTime * .31 + 2.), q = (p.y + bend + seaTime * .25) / 4.6, row = floor(q), f = (fract(q) - .5) * 4.6, aa = fwidth(q) * 4.6;
        vec3 col = mix(seaLow, seaMid, smoothstep(.0, 2.6, d)); col = mix(col, seaDeep, smoothstep(2., 6.5, d)); col *= .93 + .11 * smoothstep(-2.3, 2.3, f);          // each wave is a soft fold
        float odd = mod(row, 3.), wide = odd < .5 ? .085 : .05, keep = clamp(wide / max(aa, .001), 0., 1.), line = 1. - smoothstep(wide, wide + aa, abs(f + (odd < .5 ? .07 * sin(p.x * 2.2 + row) : 0.))), on = odd < .5 ? 1. : dash(p.x * .62 + row * .37 + seaTime * .05, .6), part = smoothstep(.12, .3, sin(p.x * .045 + row * 2.1 + seaTime * .06) * .5 + .5);
        float thread = line * on * part * keep * smoothstep(.5, 1.6, d) * .85;
        float s = d + .10 * sin(seaTime * .8 + p.x * .15), sa = fwidth(s) + .002, scallop = .10 * abs(sin((p.x - p.y * .5) * 1.5)), lace = smoothstep(.36 + scallop + sa, .36 + scallop, s) + .7 * (1. - smoothstep(.02, .02 + sa, abs(s - .62 - scallop)));          // lace at the shore
        return vec4(mix(col, seaThread, clamp(max(thread, lace), 0., 1.)), 1.); }\n` + s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb = seaPaint(vSea.xz).rgb;').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * .10;'); };
  m.customProgramCacheKey = () => 'stitchSea'; const mesh = new T.Mesh(new T.PlaneGeometry(700, 700).rotateX(-Math.PI / 2), m); mesh.position.set(at[0], y, at[1]); mesh.receiveShadow = true; mesh.name = 'stitchSea'; scene.add(mesh);
  return { mesh, update(dt) { time.value += dt; }, dispose() { mesh.removeFromParent(); mesh.geometry.dispose(); m.dispose(); map.dispose(); } };
}
