// Petals on the wind stay out of houses: whatever drifts over the floor of one isn't drawn. For any land whose petals are one mesh with a shader of its own that knows
// their place in the world as `p` (vec3) and how clear they are as `k` (js/land/newvale/sky.js). Called before the first picture is drawn.
import * as T from 'three';
const MOST = 12, NAMES = ['nv:petals'];
export function keepOut(scene, houses) {
  const boxes = Array.from({ length: MOST }, () => new T.Vector4(0, 0, -1, -1)), turns = Array.from({ length: MOST }, () => new T.Vector2(1, 0));          // middle and half size, and its turn
  houses.slice(0, MOST).forEach((h, i) => { const u = (h.x[0] + h.x[1]) / 2, v = (h.z[0] + h.z[1]) / 2, c = Math.cos(h.turn || 0), s = Math.sin(h.turn || 0); boxes[i].set(h.at[0] + u * c + v * s, h.at[1] - u * s + v * c, (h.x[1] - h.x[0]) / 2 + .4, (h.z[1] - h.z[0]) / 2 + .4); turns[i].set(c, s); });
  for (const name of NAMES) {
    const m = scene.getObjectByName(name)?.material, end = 'gl_Position=projectionMatrix*c;'; if (!m?.vertexShader) continue; if (!m.vertexShader.includes(end)) { console.warn('house: these petals are drawn in another way now, they may drift through rooms (js/house/petals.js)'); continue; }
    m.uniforms.houseBox = { value: boxes }; m.uniforms.houseTurn = { value: turns };
    m.vertexShader = `uniform vec4 houseBox[${MOST}]; uniform vec2 houseTurn[${MOST}];\n` + m.vertexShader.replace(end, `for(int i=0;i<${Math.min(MOST, houses.length)};i++){ vec2 a=p.xz-houseBox[i].xy,h=houseTurn[i],o=abs(vec2(a.x*h.x-a.y*h.y,a.x*h.y+a.y*h.x))-houseBox[i].zw; k*=smoothstep(0.,.6,max(o.x,o.y)); } ${end}`); m.needsUpdate = true;
  }
}
