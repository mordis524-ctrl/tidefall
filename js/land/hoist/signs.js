// HOIST, the boards over its doors: painted wood with a name, hung from an iron arm. Any town may use it:  createSigns({ root }, [{ at: [x, y, z], yaw, text, color, wide }])
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { WOOD } from '../../data/land/hoist/look.js';
import { tinted } from './streets.js';
function board(text, color) {
  const c = Object.assign(document.createElement('canvas'), { width: 768, height: 300 }), g = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const draw = () => { g.fillStyle = '#6b4430'; g.fillRect(0, 0, 768, 300); for (let i = 0; i < 4; i++) { g.fillStyle = ['#7a4e38', '#70462f', '#815440', '#754a34'][i]; g.fillRect(0, i * 75 + 3, 768, 69); for (let k = 0; k < 9; k++) { g.strokeStyle = k % 2 ? '#00000022' : '#ffffff14'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, i * 75 + 8 + k * 7); g.bezierCurveTo(200, i * 75 + 4 + k * 8, 500, i * 75 + 14 + k * 6, 768, i * 75 + 8 + k * 7); g.stroke(); } }
    g.strokeStyle = color; g.lineWidth = 12; g.strokeRect(20, 20, 728, 260); g.font = '800 150px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(text).width, s = Math.min(1, 660 / w); g.save(); g.translate(384, 156); g.scale(s, s); g.fillStyle = '#2a1722'; g.fillText(text, 5, 7); g.fillStyle = '#ffe9bd'; g.fillText(text, 0, 0); g.restore(); t.needsUpdate = true; };
  draw(); document.fonts?.load?.('800 150px Fraunces').then(draw, () => {}); return t;
}
export function createSigns({ root, clock }, list) {
  const wood = new THREE.MeshLambertMaterial({ vertexColors: true }), all = list.map((s, i) => { const g = new THREE.Group(), w = s.wide || 2.4, h = w * .39; g.position.set(...s.at); g.rotation.y = s.yaw; root.add(g); g.name = 'nv:sign';
    const L = [new THREE.BoxGeometry(w + .5, .1, .1), new THREE.BoxGeometry(.08, .24, .08).translate(-w / 2 + .2, -.14, 0), new THREE.BoxGeometry(.08, .24, .08).translate(w / 2 - .2, -.14, 0)].map(q => tinted(q, WOOD.iron)), o = new THREE.Mesh(mergeGeometries(L), wood); o.userData.painted = true; o.castShadow = true; g.add(o);
    const m = new THREE.MeshLambertMaterial({ map: board(s.text, s.color) }), side = new THREE.MeshLambertMaterial({ color: WOOD.dark }), b = new THREE.Mesh(new THREE.BoxGeometry(w, h, .12).translate(0, -h / 2, 0), [side, side, side, side, m, m]); b.position.y = -.24; b.castShadow = b.receiveShadow = true; b.userData.painted = true; g.add(b); return { b, i }; });
  return { frame() { for (const { b, i } of all) b.rotation.x = .05 * Math.sin(clock.value * 1.1 + i * 2); } };
}
