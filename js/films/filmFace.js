// THE FILM FACE: eyes that look, lids that blink, a mouth that smiles and opens, on a face whose eyes are painted on its skin. No new model: the painted eye is taken off (tools/films/face.py) and
// drawn again by the material, where the lids and the lips really run. Everything is worked out on the body at rest, so it stays in place however he moves. Numbers of each face: js/data/films/.
//   const f = filmFace(mesh, FACE);   f.set({ x, y, lid, low, open, smile, brow, frown });          all 0 = the face as it always is
//   x, y = where he looks, -1..1 (+x = to his left, +y = up) · lid = 1 closed, -1 wide open · low = lower lid up · open = mouth · smile · brow = up · frown = the inner ends of the brows down
import * as THREE from 'three';

const poly = a => a.map(v => v.toFixed(7)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), soft = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const curve = (c, u) => `((((${c[0]}*${u}+${c[1]})*${u}+${c[2]})*${u}+${c[3]})*${u}+${c[4]})`;
let picture = null, asked = null;
export const faceReady = F => asked ??= new THREE.TextureLoader().loadAsync(new URL('../../' + F.picture, import.meta.url).href).then(t => { t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 8; picture = t; return t; });

// what each corner of the skin does when the brows and the jaw move
function corners(g, F) {
  if (g.attributes.aFilm) return; const P = g.attributes.position, n = P.count, a = new Float32Array(n * 4), bits = Uint8Array.from(atob(F.skin), c => c.charCodeAt(0));
  for (let i = 0; i < n; i++) {
    const skin = bits[i >> 3] >> (7 - (i & 7)) & 1, x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (!skin || z < .02) continue; a[i * 4] = 1;
    const up = soft((y - 1.6155) / .0045) * soft((1.647 - y) / .015) * soft((.062 - Math.abs(x)) / .014); a[i * 4 + 1] = up;                                                 // brows
    a[i * 4 + 2] = up * soft((.034 - Math.abs(x)) / .024);                                                                                                               // their inner ends
    a[i * 4 + 3] = soft((1.5445 - y) / .016) * soft((y - 1.488) / .012) * soft((z - .015) / .035) * soft((.052 - Math.abs(x)) / .024);                                      // the chin
  }
  g.setAttribute('aFilm', new THREE.BufferAttribute(a, 4));
}

export function filmFace(mesh, F) {
  corners(mesh.geometry, F); const old = mesh.material, m = old.clone(), before = old.onBeforeCompile, key = old.customProgramCacheKey; m.userData = old.userData;
  const U = { fPic: { value: picture }, fLook: { value: new THREE.Vector4() }, fMouth: { value: new THREE.Vector4() }, fBrow: { value: new THREE.Vector3() } };
  const box = r => `vec4(${[r[0], r[3], 1 / (r[1] - r[0]), 1 / (r[3] - r[2])].map(v => v.toFixed(6))})`;
  const eye = (E, i) => `{ float u = (p.x - (${E.mid.toFixed(6)})) / ${E.half.toFixed(6)}; if (abs(u) < 1.16 && p.y > ${(E.iris[1] - .0175).toFixed(6)} && p.y < ${(E.iris[1] + .0085).toFixed(6)}) c = fEye(p, clamp(u, -1., 1.), ${curve(poly(E.top), 'clamp(u,-1.,1.)')}, ${curve(poly(E.bot), 'clamp(u,-1.,1.)')}, vec2(${E.iris.map(v => v.toFixed(6))}), ${E.r.toFixed(6)}, ${(640 + 160 * i).toFixed(1)}, dx, dy); }`;
  m.customProgramCacheKey = () => key.call(old) + '-film';
  m.onBeforeCompile = (sh, r) => {
    before.call(old, sh, r); Object.assign(sh.uniforms, U);
    sh.vertexShader = 'attribute vec4 aFilm; uniform vec3 fBrow; varying vec4 vFilm;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvFilm = vec4(position, aFilm.x); transformed.y += aFilm.y * fBrow.x - aFilm.z * fBrow.y - aFilm.w * fBrow.z; transformed.x -= sign(position.x) * aFilm.z * fBrow.y * .45;');
    sh.fragmentShader = `uniform sampler2D fPic; uniform vec4 fLook, fMouth; varying vec4 vFilm; vec3 fSkin; float fOn = 0.;
      vec3 fTake(vec2 p, vec4 b, vec4 at, vec2 dx, vec2 dy) { vec2 k = vec2((p.x - b.x) * b.z, (b.y - p.y) * b.w); vec2 s = at.zw * b.zw * vec2(1., -1.); return textureGrad(fPic, at.xy + clamp(k, .002, .998) * at.zw, dx * s, dy * s).rgb; }
      vec3 fEyes(vec2 p, vec2 dx, vec2 dy) { return fTake(p, ${box(F.eyes)}, vec4(0., 0., 1., ${(272 / 512).toFixed(6)}), dx, dy); }
      vec3 fLips(vec2 p, vec2 dx, vec2 dy) { return fTake(p, ${box(F.mouth)}, vec4(0., ${(272 / 512).toFixed(6)}, .625, ${(240 / 512).toFixed(6)}), dx, dy); }
      vec3 fEye(vec2 p, float u, float top, float bot, vec2 mid, float r, float at, vec2 dx, vec2 dy) {
        float lid = fLook.z, low = bot + fLook.w * .0034 * (1. - u * u), T = lid >= 0. ? mix(top, bot + .0002, lid) : top - lid * .0021 * (1. - u * u), px = length(vec2(dy.y, dx.y)) * .75 + 1e-6; low = min(low, T);
        const float LASH = .0017; vec3 c = fEyes(vec2(p.x, T - p.y < p.y - low ? top + .0003 : bot - .0003), dx, dy);
        if (p.y > T) { float a = p.y - T, old = top + LASH, brow = top + .0052; if (a < LASH) c = fEyes(vec2(p.x, top + a), dx, dy); else if (lid > .001 && p.y < old) { float k = (p.y - T - LASH) / max(old - T - LASH, 1e-5); c = mix(vec3(.70, .37, .255), vec3(.60, .285, .19), smoothstep(.55, 1., k) * .7 + .5 * (1. - smoothstep(0., .25, k))); c = mix(fEyes(vec2(p.x, old), dx, dy), c, smoothstep(0., .12, 1. - k)); } else if (lid < 0. && p.y < brow) c = fEyes(vec2(p.x, mix(old, brow, (p.y - T - LASH) / (brow - T - LASH))), dx, dy); else c = fEyes(p, dx, dy); }
        else if (p.y < low) { float d = bot - .0060; c = p.y > d ? fEyes(vec2(p.x, mix(d, bot, (p.y - d) / max(low - d, 1e-5))), dx, dy) : fEyes(p, dx, dy); }
        if (abs(p.x - mid.x) < .03) { float in_ = smoothstep(-px, px, T - p.y) * smoothstep(-px, px, p.y - low); if (in_ > 0. && abs(u) < 1.) {
          vec3 e = fEyes(vec2(p.x, clamp(p.y, bot + .0003, top - .0003)), dx, dy); vec2 q = (p - mid - vec2(fLook.x * .0062, fLook.y * .0036)) / r, g = vec2(1., -1.) / r * 72.;
          if (dot(q, q) < 1.2) { vec4 s = textureGrad(fPic, (vec2(at + 80., 352.) + q * vec2(72., -72.)) / vec2(1024., 512.), dx * g / vec2(1024., 512.), dy * g / vec2(1024., 512.)); e = mix(e, s.rgb, s.a); }
          e *= mix(.50, 1., smoothstep(.0, .0024, T - p.y)); c = mix(c, e, in_); } }
        return c; }
      void fFace() {
        if (vFilm.w < .99 || vFilm.z < .02) return; vec2 p = vFilm.xy, dx = dFdx(p), dy = dFdy(p); vec3 c = vec3(-1.);
        ${F.lids.map(eye).join('\n        ')}
        if (abs(p.x) < .0345 && p.y > 1.5125 && p.y < 1.5565 && (fMouth.x > .0001 || abs(fMouth.y) > .001)) {
          float L0 = ${curve(poly(F.lips.line), `clamp(p.x / ${F.lips.half}, -1.1, 1.1)`)}, s = fMouth.y, near = exp(-pow((p.y - L0) / .0085, 2.)) * smoothstep(.0345, .026, abs(p.x)), ax = min(abs(p.x) / ${F.lips.half}, 1.35);
          p -= vec2(sign(p.x) * .0034 * ax * ax, .0046 * ax * ax - .0006) * s * near; float u = clamp(p.x / ${F.lips.half}, -1.1, 1.1), L = ${curve(poly(F.lips.line), 'u')}, wide = .80 - .30 * fMouth.z + .06 * s, w = sqrt(max(0., 1. - pow(u / wide, 2.))), up = fMouth.x * .24 * w, down = fMouth.x * .76 * w, y = p.y - L;
          if (y > up) { float k = clamp((y - up) / .008, 0., 1.); c = fLips(vec2(p.x, p.y - up * (1. - k)), dx, dy); }
          else if (y < -down) { float k = clamp((-y - down) / .020, 0., 1.); c = fLips(vec2(p.x, p.y + down * (1. - k)), dx, dy); }
          else { float t = up - y, b = y + down, all = up + down; c = vec3(.085, .014, .014); c = mix(c, vec3(.36, .085, .075), smoothstep(all * .55, all * .15, b) * smoothstep(.0035, .007, all)); float teeth = min(.0034, all * .42); c = mix(c, vec3(.80, .74, .68) * (1. - .35 * u * u), smoothstep(teeth + .0004, teeth - .0004, t) * smoothstep(.0014, .0035, all)); c *= mix(.45, 1., smoothstep(0., .0012, t)); }
        }
        if (c.r >= 0.) { fSkin = c; fOn = 1.; } }
      ` + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nfFace(); if (fOn > .5) diffuseColor.rgb = fSkin;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif (fOn > .5) totalEmissiveRadiance = emissive * fSkin;');
  };
  mesh.material = m;
  return { material: m, set({ x = 0, y = 0, lid = 0, low = 0, open = 0, smile = 0, brow = 0, frown = 0, round = 0 }) { U.fPic.value = picture; U.fLook.value.set(x, y, clamp(lid, -1, 1), low); U.fMouth.value.set(open * .012, smile, round, 0); U.fBrow.value.set(brow * .0055, frown * .0035, open * .0050); } };
}
