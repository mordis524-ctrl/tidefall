// THE LEVEL OVER EVERYBODY'S HEAD (the owner, Dec 27: "so we know how strong they are, just by being able to see them"). Only with the camera behind the hero, in every land.
// One line over an ordinary enemy: his seal on the left (marks.js), "Lv 4" in the middle, the red claw on the right (claws.js). The color says it again: white = a fair fight, orange = risky,
// red = far too strong, pale = far below you. Elites, rares and bosses have it in their name. Whoever lies in hiding has none until he jumps out: it would give him away.
// All of them are one draw, and the picture with every number is painted before the land appears. Numbers: LEVELS in js/data/bossMarks.js.
//   const levels = createLevels({ G, scene, camera, player, enemies, raise, sight });   levels.update(dt, heroLevel)      levels.half(e) = half as wide as his line (meters), for whoever stands beside it
import { uiOnly } from '../photo/ui.js';   // PHOTO: never in a saved picture
import * as THREE from 'three';
import { LEVELS as L } from '../data/bossMarks.js';
import { dangerOf, isSecret } from './markRules.js';

const W = 128, H = 56, COLS = 10, ROWS = 10;          // one cell of the picture. Cell 0 says "Lv ??": above `highest`, or somebody who keeps it to himself
function sheet(wide) {
  const c = document.createElement('canvas'); c.width = W * COLS; c.height = H * ROWS; const g = c.getContext('2d');
  const paint = () => {
    g.clearRect(0, 0, c.width, c.height); g.font = '900 38px Nunito, Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 10;
    for (let i = 0; i < COLS * ROWS; i++) { const t = 'Lv ' + (i || '??'), x = (i % COLS + .5) * W, y = (Math.floor(i / COLS) + .53) * H; g.strokeStyle = '#000'; g.strokeText(t, x, y); g.fillStyle = '#f00'; g.fillText(t, x, y); wide[i] = (g.measureText(t).width + 8) / 2 / H; }          // red = the letters, black = their edge: the color comes from the data
  };
  paint(); return { c, paint };
}
export const lineOf = e => e.def?.level > 0 ? (isSecret(e) || e.def.level > L.highest ? 'Lv ??' : 'Lv ' + Math.round(e.def.level)) : '';
export function createLevels({ G, scene, camera, player, enemies, raise, sight }) {
  const wide = [], { c, paint } = sheet(wide), tex = new THREE.CanvasTexture(c); tex.anisotropy = 4; document.fonts?.load('900 38px Nunito').then(() => { paint(); tex.needsUpdate = true; }).catch(() => {});
  const geo = new THREE.InstancedBufferGeometry(); { const q = new THREE.PlaneGeometry(1, 1); geo.index = q.index; geo.attributes.position = q.attributes.position; geo.attributes.uv = q.attributes.uv; }
  const attr = (name, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(L.most * n), n); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(name, a); return a; }, spot = attr('spot', 3), dim = attr('dim', 3), look = attr('look', 3);
  const mesh = new THREE.Mesh(geo, new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: tex }, ink: { value: new THREE.Color(L.ink) } },
    vertexShader: `attribute vec3 spot,dim,look; varying vec2 a; varying vec3 c; varying float k; void main(){ vec4 v=viewMatrix*vec4(spot,1.); v.xy+=position.xy*dim.x*vec2(${(W / H).toFixed(4)},1.); gl_Position=projectionMatrix*v; a=(vec2(mod(dim.z,${COLS}.),${ROWS - 1}.-floor(dim.z/${COLS}.))+uv)/vec2(${COLS}.,${ROWS}.); c=look; k=dim.y; }`,
    fragmentShader: 'uniform sampler2D t; uniform vec3 ink; varying vec2 a; varying vec3 c; varying float k; void main(){ vec4 q=texture2D(t,a); if(q.a*k<.01) discard; gl_FragColor=vec4(mix(ink,c,q.r),q.a*k);\n#include <colorspace_fragment>\n}' }));
  mesh.name = 'levels'; mesh.frustumCulled = false; mesh.renderOrder = 15; mesh.userData.painted = true; geo.instanceCount = 1; scene.add(uiOnly(mesh));          // an empty one is drawn under the loading screen, so its program is ready
  const tint = Object.fromEntries(Object.entries(L.colors).map(([k, v]) => [k, new THREE.Color(v)])), p = new THREE.Vector3(); let warm = 0, n = 0;
  const mine = e => !(e.dead || e.away || !e.g || !(e.def?.level > 0) || e.def.boss || e.def.giantPart || e.lab || e.nameTag || e.elite || e.rare || e.lurks && e.calm);
  return {
    mesh, count: () => n, half: e => e.levelLine?.half || 0, high: e => e.levelLine ? e.levelLine.tag.position.y : 0,
    update(dt, level, hide = false) {
      n = 0; if (G.open && !hide) { const tall = Math.tan(camera.fov * Math.PI / 360);
        for (const e of enemies) {
          if (n >= L.most) break; if (!mine(e)) { if (e.levelLine) e.levelLine.half = 0; continue; }
          const q = e.levelLine ??= { g: e.g, tag: { see: L.see, position: { y: 0 } }, half: 0 }, k = e.g.scale.x; q.tag.position.y = sight.over(e); const seen = sight.of(q, q.tag, false, dt); if (seen < .02 || !e.g.visible) { q.half = 0; continue; }
          p.set(e.g.position.x, e.g.position.y + raise(e.g.position.x, e.g.position.z) + q.tag.position.y * k, e.g.position.z); const { x, y, z } = p, deep = -p.applyMatrix4(camera.matrixWorldInverse).z; if (deep < 1) { q.half = 0; continue; }
          const lv = Math.round(e.def.level), cell = isSecret(e) || lv > L.highest ? 0 : lv, size = Math.max(L.meters, 2 * deep * tall * L.least), c = tint[lv <= level - L.easyBelow ? 'easy' : dangerOf(lv, level)], i = n++;
          q.half = wide[cell] * size + L.gap; spot.setXYZ(i, x, y, z); dim.setXYZ(i, size, seen, cell); look.setXYZ(i, c.r, c.g, c.b);
        } }
      if (warm < 1) { if (G.warm) warm++; if (!n) { dim.setXYZ(0, 0, 0, 0); geo.instanceCount = 1; return; } } geo.instanceCount = n; mesh.visible = n > 0; if (n) spot.needsUpdate = dim.needsUpdate = look.needsUpdate = true;
    },
  };
}
