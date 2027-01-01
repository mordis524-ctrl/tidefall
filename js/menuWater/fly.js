// THE BLUE BUTTERFLY over the title (it was on the old title too, js/title/titleScene.js). The same one as in the world: js/fx/butterflyLook.js. She drifts in slow loops above the flowers, right of the mill.
import * as THREE from 'three';
import { makeButterfly } from '../fx/butterflyLook.js';
export function createFly() {
  let b = null, scene, cam, t = 4; const P = s => [Math.sin(s * .21) * 1.9 + Math.sin(s * .53) * .5, Math.sin(s * .34 + 1) * .55 + Math.sin(s * .9) * .14, 0];
  function build() { scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(30, 1, .1, 50); cam.position.z = 12; b = makeButterfly({ size: .46, glow: .3 }); b.root.traverse(o => o.material?.map && o.isMesh && o.material.color.setRGB(.6, .8, 1.1)); scene.add(b.root);          /* by day: her own blue, not her glow in the dark */ }
  return {
    step(dt) { if (!b) return; t += dt; b.update(dt, { flap: 5, open: .3 }); },
    draw(r, W, H, show) {
      if (!b) build(); cam.aspect = W / H; cam.updateProjectionMatrix(); const half = Math.tan(Math.PI / 12) * 12, [x, y] = P(t), [x2, y2] = P(t + .06), wide = W / H > 1.2;
      b.root.position.set(x + half * cam.aspect * (wide ? .48 : .3), y + half * (wide ? .12 : .1), 0); b.root.rotation.set(1, Math.atan2(-(x2 - x), .055 + (y2 - y)), 0);          /* seen a little from above, head where she flies */ b.root.scale.setScalar(Math.max(.001, show)); b.root.visible = true;
      const was = r.toneMapping; r.toneMapping = THREE.NoToneMapping; r.render(scene, cam); r.toneMapping = was;
    },
  };
}
