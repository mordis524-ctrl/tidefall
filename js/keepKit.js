// Pieces use world-space base centers. Only the caller registers their footprints.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M, glowMat, outline, toonOf, texNoise } from './core.js';

// Cel-shaded like the rest of the keep; a light noise map keeps the cap stones from looking like flat plastic.
const trim = toonOf(new THREE.MeshStandardMaterial({ vertexColors: true, map: texNoise }));
const amber = glowMat(2.6, 1.5, .5);
const slate = '#5c4660', limestone = '#c49a82', ashlar = '#9a7068', brass = '#e7aa54';

function mesh(parent, geometry, material, y, edge = 0) {
  const part = new THREE.Mesh(geometry, material);
  part.position.y = y;
  part.castShadow = part.receiveShadow = true;
  parent.add(part);
  if (edge) outline(part, edge);
  return part;
}

// Batch the painted stonework into one draw per piece.
function masonry() {
  const parts = [];
  function add(geometry, color) {
    const tint = new THREE.Color(color);
    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    parts.push(geometry);
  }
  function block(w, h, d, x, y, z, color, yaw = 0, tilt = 0) {
    add(new THREE.BoxGeometry(w, h, d).rotateZ(tilt).rotateY(yaw).translate(x, y, z), color);
  }
  function ring(top, bottom, height, y, color) {
    add(new THREE.CylinderGeometry(top, bottom, height, 20).translate(0, y, 0), color);
  }
  function finish(parent) {
    mesh(parent, mergeGeometries(parts), trim, 0, .025);
  }
  return { block, ring, finish };
}

function wall(parent, options, broken) {
  const { x, y = 0, z, axis = 'x', length = 2.42, depth = 1.4, height, lintel = false } = options;
  const group = new THREE.Group();
  group.position.set(x, y, z);
  if (axis === 'z') group.rotation.y = -Math.PI / 2;
  parent.add(group);

  const body = new THREE.BoxGeometry(length, height, depth);
  const uv = body.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const face = Math.floor(i / 8);
    uv.setXY(i, uv.getX(i) * (face === 0 ? depth : length) / 3,
      uv.getY(i) * (face === 1 ? depth : height) / 3);
  }
  mesh(group, body, M.stone, height / 2, .045);
  const { block, finish } = masonry();
  block(length - .025, .24, depth + .14, 0, .13, 0, slate);
  if (lintel) {
    block(length + .24, .24, depth + .32, 0, height, 0, limestone);
    block(1.12, height + .42, depth + .4, 0, height / 2, 0, slate);
    for (const side of [-1, 1]) {
      const face = side * (depth / 2 + .23);
      block(.78, .78, .1, 0, height / 2, face, brass, 0, Math.PI / 4);
      block(.46, .46, .12, 0, height / 2, face + side * .06, '#328b91', 0, Math.PI / 4);
    }
  } else if (broken) {
    const sign = Math.sin(x * 13 + z * 7) < 0 ? -1 : 1;
    for (let i = 0; i < 3; i++) {
      const rise = (.16 + i * .18) * Math.min(1, height);
      block(length / 3 - .05, rise + .1, depth - i * .12,
        sign * (i - 1) * length / 3, height + rise / 2 - .06, 0,
        i === 1 ? ashlar : limestone, 0, sign * (i - 1) * .12);
    }
  } else {
    block(length - .025, .18, depth + .12, 0, height - .18, 0, slate);
    block(length - .035, .2, depth + .22, 0, height, 0, limestone);
    block(length * .48, .52, depth, 0, height + .35, 0, ashlar);
    block(length * .52, .15, depth + .09, 0, height + .67, 0, limestone);
  }
  finish(group);
  if (lintel) return { boxes: [], circles: [] };
  const width = axis === 'x' ? length : depth;
  const span = axis === 'x' ? depth : length;
  return { boxes: [{ x0: x - width / 2, x1: x + width / 2,
    z0: z - span / 2, z1: z + span / 2 }], circles: [] };
}

export function addWall(parent, options) {
  return wall(parent, options, false);
}

export function addBrokenWall(parent, options) {
  return wall(parent, options, true);
}

export function addTower(parent, { x, y = 0, z, height, roofMat, lean = 0, debris = [] }) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);
  const radius = 2.7, base = radius + .3;
  const body = new THREE.CylinderGeometry(radius, base, height, 22);
  const uv = body.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * (2 * Math.PI * radius / 3), uv.getY(i) * height / 3);
  }
  mesh(group, body, M.stone, height / 2, .07);
  const { block, ring, finish } = masonry();
  ring(2.96, 3.05, .42, .23, slate);
  ring(2.95, 2.68, .33, height - .34, slate);
  ring(2.97, 2.97, .24, height - .08, limestone);

  if (roofMat) {
    ring(3.32, 2.98, .24, height + .13, slate);
    ring(3.38, 3.34, .1, height + .28, brass);
    for (let i = 0; i < 8; i++) {
      const angle = i * Math.PI / 4;
      const dx = Math.sin(angle), dz = Math.cos(angle);
      const y = height - 1.65;
      block(.72, 1.43, .24, dx * 2.77, y, dz * 2.77, slate, angle);
      block(.9, .16, .42, dx * 2.8, y - .7, dz * 2.8, limestone, angle);
      const light = mesh(group, new THREE.BoxGeometry(.36, .97, .12), amber, y);
      light.position.set(dx * 2.91, y, dz * 2.91);
      light.rotation.y = angle;
    }
    // Overlapping eaves keep the roof seated while the spire leans.
    mesh(group, new THREE.CylinderGeometry(1.84, 3.52, 1.35, 10), roofMat, height + 1, .06);
    const peak = mesh(group, new THREE.ConeGeometry(2.12, 3.35, 10), roofMat, height + 3.23, .06);
    peak.rotation.z = -Math.atan2(lean, 3.35);
    peak.position.x = lean / 2;
    const finial = new THREE.OctahedronGeometry(.27).scale(1, 2.5, 1);
    mesh(group, finial, new THREE.MeshStandardMaterial({ color: brass }), height + 4.9, .035).position.x = lean;
  } else {
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      const rise = .48 + .37 * Math.cos(a + x);
      block(1.28, rise, .68, 2.45 * Math.sin(a), height + rise / 2,
        2.45 * Math.cos(a), i % 2 ? ashlar : limestone, a);
    }
    for (const stone of debris) {
      block(stone.w, stone.h, stone.d, stone.x, height + stone.h / 2,
        stone.z, ashlar, stone.yaw, .12);
    }
  }
  finish(group);
  return { boxes: [], circles: [{ x, z, r: base }] };
}
