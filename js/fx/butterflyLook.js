// BLUE BUTTERFLY LOOK (Dec 20, owner): a softly glowing morpho-blue butterfly (looks only). Used by the secret butterfly
// in the world (js/secrets/blueButterfly.js) and the title screen. Wings are painted on a canvas once and shared.
//   const b = makeButterfly({ size });  scene.add(b.root);  b.update(dt, { flap, open })  b.dispose()
//     flap = wingbeats per second (0 = still), open = how wide the wings rest (0 closed .. 1 flat)
import * as THREE from 'three';

let wingTex = null, glowTex = null;
function paintWings() {
  if (wingTex) return wingTex;
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  // one side (the right) of the butterfly: forewing up-out, hindwing down-out; hinge along the left edge (x = 0)
  const wing = (pts) => { g.beginPath(); g.moveTo(pts[0][0] * S, pts[0][1] * S); for (let i = 1; i < pts.length; i += 3) g.bezierCurveTo(pts[i][0] * S, pts[i][1] * S, pts[i + 1][0] * S, pts[i + 1][1] * S, pts[i + 2][0] * S, pts[i + 2][1] * S); g.closePath(); };
  const fore = [[0, .5], [.2, .12], [.62, -.02], [.98, .1], [1.02, .28], [.82, .44], [.62, .5]];
  const hind = [[0, .52], [.3, .52], [.62, .56], [.82, .66], [.86, .88], [.55, 1.02], [.22, .9], [.08, .78], [0, .6], [0, .52]];
  for (const [shape, cx, cy] of [[fore, .32, .3], [hind, .3, .7]]) {
    wing(shape);
    const gr = g.createRadialGradient(cx * S * .6, cy * S, 4, cx * S, cy * S, S * .62);
    gr.addColorStop(0, '#d8fbff'); gr.addColorStop(.18, '#62d6ff'); gr.addColorStop(.5, '#1f7dff'); gr.addColorStop(.8, '#16308f'); gr.addColorStop(1, '#0a0f33');
    g.fillStyle = gr; g.fill();
    g.lineWidth = S * .045; g.strokeStyle = '#090a24'; g.stroke();
  }
  // veins and white edge spots
  g.strokeStyle = 'rgba(10,16,60,.55)'; g.lineWidth = 2;
  for (const [x, y] of [[.9, .12], [.95, .3], [.75, .45], [.8, .8], [.5, .95], [.25, .88]]) { g.beginPath(); g.moveTo(.02 * S, .5 * S); g.quadraticCurveTo(x * .5 * S, (y + .5) * .5 * S, x * S * .92, y * S); g.stroke(); }
  g.fillStyle = '#eef9ff';
  for (const [x, y, r] of [[.86, .1, 5], [.93, .2, 4], [.9, .33, 3.5], [.72, .9, 4], [.55, .97, 3.5], [.8, .74, 3]]) { g.beginPath(); g.arc(x * S, y * S, r, 0, 7); g.fill(); }
  wingTex = new THREE.CanvasTexture(c); wingTex.colorSpace = THREE.SRGBColorSpace;
  return wingTex;
}
function paintGlow() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(120,220,255,.9)'); gr.addColorStop(.35, 'rgba(60,140,255,.35)'); gr.addColorStop(1, 'rgba(40,80,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64); glowTex = new THREE.CanvasTexture(c); return glowTex;
}

export function makeButterfly({ size = .55, glow = 1 } = {}) {
  const root = new THREE.Group();
  const wingMat = new THREE.MeshBasicMaterial({ map: paintWings(), transparent: true, alphaTest: .25, side: THREE.DoubleSide, color: new THREE.Color(1.15, 1.3, 1.75), toneMapped: false, depthWrite: true });
  const geo = new THREE.PlaneGeometry(size * .5, size * .5).translate(size * .25, 0, 0).rotateX(-Math.PI / 2);   // hinge at x = 0, lying flat, head toward -z
  const R = new THREE.Group(), L = new THREE.Group();
  R.add(new THREE.Mesh(geo, wingMat)); const lw = new THREE.Mesh(geo, wingMat); lw.scale.x = -1; L.add(lw);
  root.add(R, L);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(size * .025, size * .28, 3, 6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0b0a1e' }));
  root.add(body);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: paintGlow(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .55 * glow, toneMapped: false }));
  halo.scale.setScalar(size * 2.6); root.add(halo);
  let ph = Math.random() * 6;
  return {
    root,
    update(dt, { flap = 8, open = .35 } = {}) {
      ph += dt * flap * Math.PI * 2;
      // a wingbeat: quick down-stroke, slower up-stroke; at rest the wings sit open and close now and then
      const s = flap > 0 ? Math.sin(ph) : 0, a = open * 1.2 + (flap > 0 ? (s > 0 ? s : s * .7) * .95 : 0);
      R.rotation.z = a; L.rotation.z = -a;
      halo.material.opacity = (.45 + .15 * Math.sin(ph * .13)) * glow;
    },
    dispose() { wingMat.dispose(); geo.dispose(); body.geometry.dispose(); body.material.dispose(); halo.material.dispose(); root.removeFromParent(); },
  };
}
