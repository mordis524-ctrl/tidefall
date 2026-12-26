// CARRION'S DEBT: two wisps of light run out of the skull's eyes (ChatGPT's effect, branch chat/tidefall-armory; it runs by itself here).
// At rest they curl upward. In a swing they follow the way the eyes really went. Colors and sizes: DEBT in js/data/aliveArms.js.
// The strips hang under the weapon, so they come and go with it, but their corners are already places in the world.
import * as T from 'three';
import { DEBT } from '../data/aliveArms.js';

const STEPS = 16;
export function debtWisps(root, everyFrame, swing) {
  const eyes = root.getObjectByName('Eyes'); if (!eyes) return;
  const glow = eyes.material = eyes.material.clone(), geom = new T.BufferGeometry(), count = STEPS * 4, dash = { value: 0 };
  const pos = new T.BufferAttribute(new Float32Array(count * 3), 3).setUsage(T.DynamicDrawUsage), uv = new T.BufferAttribute(new Float32Array(count * 2), 2), indices = [];
  for (let i = 0; i < count; i += 2) { const j = i / 2 % STEPS; uv.setXY(i, -1, j / (STEPS - 1)); uv.setXY(i + 1, 1, j / (STEPS - 1)); if (j) indices.push(i - 2, i - 1, i, i, i - 1, i + 1); }
  geom.setAttribute('position', pos); geom.setAttribute('uv', uv); geom.setIndex(indices);
  const mat = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { dash, tint: { value: new T.Vector3(...DEBT.wisp) } },
    vertexShader: 'varying vec2 st; void main(){ st=uv; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 st; uniform float dash; uniform vec3 tint;
    void main(){ float p=st.x, y=st.y, a=1.-abs(p), l=abs(p)-.52, f=a*a+.32*exp(-90.*l*l);
      gl_FragColor=vec4(tint,(1.-y)*mix(f*.84,a*1.4,dash));
      #include <colorspace_fragment>
    }` });
  const strips = new T.Mesh(geom, mat); strips.name = 'Wisps'; strips.frustumCulled = false; strips.castShadow = false; strips.raycast = () => {}; strips.userData.wfx = true; geom.boundingBox = new T.Box3(new T.Vector3(), new T.Vector3()); geom.computeBoundingBox = () => {}; root.add(strips);   // (whoever measures the weapon doesn't measure the light)
  const paths = [0, 1].map(() => Array.from({ length: STEPS }, () => new T.Vector3(0, -1e4, 0)));
  const at = new T.Vector3(), v = new T.Vector3(), normal = new T.Vector3(), along = new T.Vector3(), eye = new T.Vector3(), view = new T.Vector3(0, 0, 1);
  let t = 0, life = 0, face = 0, due = 0;
  strips.onBeforeRender = (_, __, camera) => camera.getWorldDirection(view);
  // the clock
  eyes.onBeforeRender = everyFrame(dt => { t += dt; due += dt; life = swing(eyes, dt).on ? DEBT.trail : Math.max(0, life - dt); dash.value = Math.min(1, life * 12); glow.emissiveIntensity = DEBT.eyes + DEBT.flicker * Math.sin(t * 5); });
  // the strips are laid down as soon as the weapon's place for this picture is known: in onBeforeRender it would be one picture late
  const settle = eyes.updateMatrixWorld;
  eyes.updateMatrixWorld = function (...a) { settle.apply(this, a); lay(due); due = 0; };
  function lay(dt) {
    const now = normal.set(0, -.621, .784).transformDirection(eyes.matrixWorld).dot(view) > 0 ? -1 : 1;   // the skull has eyes on both sides: the ones that look at the camera
    for (let n = 0; n < 2; n++) {
      const path = paths[n], s = n * 2 - 1, h = .00376 - .00958 * s, depth = .032 * now;
      eye.set(.096 + 1.14 * (.00137 + .02632 * s), .358 + 1.08 * (.784 * h - .621 * depth), 1.08 * (.621 * h + .784 * depth)).applyMatrix4(eyes.matrixWorld);   // where the sockets sit on the model
      if (face !== now || path[0].distanceToSquared(eye) > 1.6) for (const q of path) q.copy(eye);
      if (dt > 0) for (let j = STEPS - 1; j > 0; j--) path[j].lerp(path[j - 1], Math.min(1, dt * 90));
      path[0].copy(eye);
      for (let j = 0; j < STEPS; j++) {
        const u = j / (STEPS - 1), k = n * STEPS * 2 + j * 2, flow = t * 3.5 - u * 7 + n;
        at.set(DEBT.sway * Math.sin(flow) * u + .04 * u * s, DEBT.rise * u, .043 * u * Math.cos(flow)).add(eye).lerp(path[j], dash.value);
        along.subVectors(path[Math.min(STEPS - 1, j + 1)], path[Math.max(0, j - 1)]); if (along.lengthSq() < .00001 || life <= 0) along.set(0, 1, 0);
        v.crossVectors(view, along).normalize().multiplyScalar((life > 0 ? .013 : .035 + .024 * u) * (1 - .5 * u));
        pos.setXYZ(k, at.x - v.x, at.y - v.y, at.z - v.z); pos.setXYZ(k + 1, at.x + v.x, at.y + v.y, at.z + v.z);
      }
    }
    face = now; pos.needsUpdate = true;
  }
}
