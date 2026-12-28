// WHILE HE IS IN A HOUSE THE LAND OUTSIDE IS DARK AND CALM. The house, the hero and what belongs to him are drawn as always, everything else isn't there.
// On the way in and out both pictures are drawn for half a second, the land and the house alone, and one melts into the other: nothing pops and nothing flickers.
// In the house it is less work than outside, because the land isn't drawn. js/graphics/post.js asks here before and after every picture.
import * as T from 'three';
import { FullScreenQuad, Pass } from 'three/addons/postprocessing/Pass.js';
import { HOUSE_VIEW as V } from '../data/houses.js';

export function createDark({ scene, camera, renderer, enemies, land, inside, rest = () => false }) {          // rest() = the picture isn't his walk through the house right now (the Bag, a film): then nothing is hidden · inside(x, z) = does this spot belong to the house he is in
  const color = new T.Color(V.color), off = [], state = { k: 0, group: null, warm: 2 }; let items = [], found = '', behind = null, shut = false;
  const lit = o => { let y = false; o.traverse(q => { if (q.isLight) y = true; }); return y; }, holds = (o, what) => { for (let q = what; q; q = q.parent) if (q === o) return true; return false; };
  // a group that holds a lamp stays, only what is in it goes: with fewer lamps every paint of the game would have to be built again
  function collect() {
    const key = scene.children.length + '|' + land.children.length + '|' + state.group?.uuid; if (key === found) return; found = key; items = [];
    const take = o => { if (o.isLight || o === state.group) return; if (holds(o, state.group) || o.children.length && lit(o)) { for (const c of o.children) take(c); return; } items.push(o); };
    for (const o of scene.children) if (o === land || o.userData.tfSky || o.userData.tfLand || o.userData.outside || /^nv:|^sky/.test(o.name) || o.isPoints) take(o);
  }
  function hide() {
    if (shut) return; shut = true; collect(); for (const o of items) if (o.visible) { o.visible = false; off.push(o); }
    for (const e of enemies) if (e.g?.visible && !inside(e.g.position.x, e.g.position.z)) { e.g.visible = false; off.push(e.g); }
    behind = scene.background; scene.background = color;
  }
  function show() { if (!shut) return; shut = false; for (const o of off) o.visible = true; off.length = 0; scene.background = behind; }
  class Melt extends Pass {
    constructor() { super(); this.needsSwap = false; this.target = null; this.quad = new FullScreenQuad(new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { map: { value: null }, k: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D map; uniform float k; void main(){ gl_FragColor=vec4(texture2D(map,u).rgb,k); }' })); }
    setSize(w, h) { this.w = w; this.h = h; this.target?.setSize(w, h); }
    render(r, write, read) {
      const k = state.now, on = state.group && k > 0 && k < 1, first = !on && state.warm > 0 && state.group; if (!on && !first) return; if (first) state.warm--;
      if (!this.target || this.target.samples !== read.samples) { this.target?.dispose(); const t = this.target = new T.WebGLRenderTarget(this.w || read.width, this.h || read.height, { type: read.texture.type, samples: read.samples, stencilBuffer: read.stencilBuffer }); t.resolveStencilBuffer = read.resolveStencilBuffer; t.isXRRenderTarget = read.isXRRenderTarget; t.texture.colorSpace = read.texture.colorSpace; }
      const shadows = r.shadowMap.autoUpdate, clear = r.autoClear; r.shadowMap.autoUpdate = false; r.autoClear = true; hide();
      try { r.setRenderTarget(this.target); r.render(scene, camera); } finally { show(); r.shadowMap.autoUpdate = shadows; }
      r.autoClear = false; const m = this.quad.material; m.uniforms.map.value = this.target.texture; m.uniforms.k.value = on ? k : 0; r.setRenderTarget(read); this.quad.render(r); r.autoClear = clear;
    }
    dispose() { this.target?.dispose(); this.quad.dispose(); }
  }
  Object.defineProperty(state, 'now', { get: () => rest() ? 0 : state.k });
  return Object.assign(state, { pass: new Melt(), before() { if (state.group && state.now >= 1) hide(); }, after: show, get items() { collect(); return items; } });
}
