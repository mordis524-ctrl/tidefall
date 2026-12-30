// Is a picture sent in strips (js/graphics/sendSoon.js) dot for dot the same as one sent whole, with all its small copies?   node tools/speed/strips.mjs      Must say OK.
import { open } from './harness.mjs'; import path from 'path'; import { fileURLToPath } from 'url';
const REPO = path.resolve(process.env.REPO || path.join(path.dirname(fileURLToPath(import.meta.url)), '../..')), G = await open(REPO, '?play&zone=applebellGreen', { w: 256, h: 144 }); await G.load(500); await G.step(5, false);
const out = await G.p.evaluate(async () => {
  const T = await import('three'), S = await import('/js/graphics/sendSoon.js'), R = C.renderer, gl = R.getContext(), rows = [];
  const read = (t, level, w, h) => { const f = gl.createFramebuffer(), was = gl.getParameter(gl.FRAMEBUFFER_BINDING); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, R.properties.get(t).__webglTexture, level); const b = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, b); gl.bindFramebuffer(gl.FRAMEBUFFER, was); gl.deleteFramebuffer(f); return b; };
  for (const [w, h, flip, srgb] of [[503, 503, true, true], [1024, 1024, false, true], [1024, 512, false, false]]) {
    const cv = new OffscreenCanvas(w, h), g = cv.getContext('2d'), d = g.createImageData(w, h); for (let i = 0; i < d.data.length; i++) d.data[i] = i % 4 === 3 ? 255 : (i * 7919 + (i >> 9) * 31) & 255; g.putImageData(d, 0, 0);
    const make = async () => { const t = new T.CanvasTexture(await createImageBitmap(cv)); t.flipY = flip; if (srgb) t.colorSpace = T.SRGBColorSpace; return t; }, a = await make(), b = await make();
    R.initTexture(a); let there = false, n = 0; S.sendPicture(b, () => { there = true; }); while (!there && n++ < 99) S.sendOne(); let off = 0; for (const l of [0, 1, 3]) { const p = read(a, l, w >> l, h >> l), q = read(b, l, w >> l, h >> l); for (let i = 0; i < p.length; i++) off += p[i] !== q[i]; if (!p.some(v => v && v < 255)) off += 1e6; }
    const same = R.properties.get(b).__webglTexture; R.initTexture(b); rows.push({ w, h, steps: n, differs: off, again: same !== R.properties.get(b).__webglTexture, gl: gl.getError() });
  }
  return rows;
});
console.log(out); const bad = out.some(r => r.differs || r.steps < 3 || r.again || r.gl); console.log(bad ? 'NOT OK' : 'OK', G.errs.filter(e => !/accounts.google/.test(e)).slice(0, 3).join('\n')); await G.close(); process.exit(bad ? 1 : 0);
