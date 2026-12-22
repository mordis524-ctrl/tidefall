// Pieces use world-space base centers. Only the caller registers their footprints.
import { seaMasonry } from './kit/keepMasonry.js';
import { MASONRY } from './data/keepLooks.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mulberry32, glowMat, outline, toonOf, texNoise } from './core.js';

// Cel-shaded like the rest of the keep; a light noise map keeps the cap stones from looking like flat plastic.
const trim = toonOf(new THREE.MeshStandardMaterial({ vertexColors: true, map: texNoise }));
const amber = glowMat(1.7, .78, .22), tide = glowMat(.16, 1.55, 1.65);
const slate = '#443654', limestone = '#ffcb92', ashlar = '#a66d78', brass = '#ffaf44';
const classic = { slate, limestone, ashlar, brass };
const gold = new THREE.MeshStandardMaterial({ color: brass });
const stones = ['#876688', '#b8878b', '#976f86', '#aa808d', '#765e83'];
// Match the indexed block geometry so these can share a draw call.
function indexed(shape) {
  return shape.setIndex(Array.from({ length: shape.attributes.position.count }, (_, i) => i));
}
const leaf = indexed(new THREE.IcosahedronGeometry(1));
const cube = new THREE.BoxGeometry();
const jewel = indexed(new THREE.OctahedronGeometry(1));

// Shared octagonal profile with a narrow bevel at the top and bottom.
const cut = new THREE.CylinderGeometry(1, 1, 1, 8, 3).rotateY(Math.PI / 8);
const verts = cut.attributes.position;
for (let i = 0; i < verts.count; i++) {
  const y = verts.getY(i);
  const edge = v => Math.sign(v) * (Math.abs(v) > .6 ? .5 : .39) * (Math.abs(y) > .4 ? .94 : 1);
  verts.setXYZ(i, edge(verts.getX(i)), Math.abs(y) > .4 ? y : Math.sign(y) * .41, edge(verts.getZ(i)));
}
cut.computeVertexNormals();

function mesh(parent, geometry, material, y, edge, part) {
  const obj = new THREE.Mesh(geometry, toonOf(material));
  obj.userData.part = part;
  obj.position.y = y;
  obj.castShadow = obj.receiveShadow = !material.isMeshBasicMaterial;
  parent.add(obj);
  if (edge) outline(obj, edge);
  return obj;
}

// Bake transforms and colors once, keeping one batch per editable finish.
function masonry(x, z) {
  const random = mulberry32(Math.round(x * 13713 + z * 67231));
  const batches = new Map();
  function add(geometry, color, part) {
    const tint = new THREE.Color(color);
    const colors = new Float32Array(geometry.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) tint.toArray(colors, i);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    if (!batches.has(part)) batches.set(part, []);
    batches.get(part).push(geometry);
  }
  function block(w, h, d, x, y, z, color, yaw = 0, tilt = 0, part = 'trim', shape = cube) {
    add(shape.clone().scale(w, h, d).rotateZ(tilt).rotateY(yaw).translate(x, y, z), color, part);
  }
  function stone(w, h, d, x, y, z, yaw = 0, tilt = 0) {
    block(w, h, d, x, y, z, stones[Math.floor(random() * stones.length)], yaw, tilt, 'stone', cut);
  }
  function ring(top, bottom, height, y, color, part = 'trim') {
    add(new THREE.CylinderGeometry(top, bottom, height, 20).translate(0, y, 0), color, part);
  }
  function ivy(x, y, z, count, trailing = false) {
    for (let i = 0; i < count; i++) {
      const px = x + (trailing ? .13 * Math.sin(i * 1.6) : i * .18);
      const py = y - (trailing ? i * .155 : 0);
      const r = (.2 + random() * .13) * (1 - .45 * i / count);
      block(r, r * .77, r, px, py, z, i % 2 ? '#85e693' : '#26a591', 0, i, 'ivy', leaf);
      if (i % 4 === 1) {
        const pz = z + Math.sign(z) * r * .7;
        for (let k = 0; k < 5; k++) {
          const a = k * Math.PI * .4;
          block(.074, .08, .065, px + Math.sin(a) * .095, py + .1 + Math.cos(a) * .08,
            pz + Math.cos(a) * .06, k % 2 ? '#ff77a9' : '#ffc0ce', 0, a, 'ivy', jewel);
        }
        block(.06, .065, .06, px, py + .14, pz + Math.sign(z) * .04, brass, 0, 0, 'ivy', leaf);
      }
    }
  }
  function finish(parent) {
    for (const [part, parts] of batches) {
      const mat = part === 'runes' ? tide : part === 'windows' ? amber : trim;
      mesh(parent, mergeGeometries(parts), mat, 0, part === 'ivy' ? .012 : .028, part);
    }
  }
  return { block, stone, ring, ivy, finish, random, add };
}

function wall(parent, options, broken) {
  const { x, y = 0, z, axis = 'x', length = 2.42, depth = 1.4, height, lintel = false } = options;
  const group = new THREE.Group();
  group.position.set(x, y, z);
  if (axis === 'z') group.rotation.y = -Math.PI / 2;
  parent.add(group);

  const kit = masonry(x, z), { block, finish, random } = kit;
  const sea = options.sea && seaMasonry(options.sea, group, height, cut);
  const { stone, ivy } = sea || kit;
  const { slate, limestone, brass } = sea ? MASONRY : classic;
  const rows = Math.max(1, Math.round(height / .65));
  const step = height / rows;
  block(length - .04, height - .03, depth - .09, 0, height / 2, 0, slate, 0, 0, 'stone');
  for (let row = 0; row < rows; row++) {
    const n = Math.max(1, Math.round(length / 1.45) + row % 2);
    let left = -length / 2;
    for (let i = 1; i <= n; i++) {
      const right = i === n ? length / 2 : length * ((i + random() * .38 - .19) / n - .5);
      stone(right - left - .025, step - .025, depth + random() * .09,
        (left + right) / 2, (row + .5) * step, 0);
      left = right;
    }
  }
  block(length - .025, .24, depth + .14, 0, .13, 0, slate);
  if (lintel) {
    sea?.pendants(length, depth);
    block(length + .24, .22, depth + .32, 0, height, 0, limestone);
    block(length + .16, .08, depth + .36, 0, height - .15, 0, brass);
    block(1.44, height + .6, depth + .5, 0, height / 2, 0, slate, 0, 0, 'trim', cut);
    for (const side of [-1, 1]) {
      const face = side * (depth / 2 + .31);
      // Inlay on the upward-facing cap stays visible from the game camera.
      const span = length / 2 - .84;
      const mid = side * (.76 + span / 2);
      block(span, .045, depth * .68, mid, height + .12, 0, slate, 0, 0, 'trim', cut);
      block(span - .16, .05, depth * .54, mid, height + .15, 0, sea ? MASONRY.patina : '#236276', 0, 0, 'trim', cut);
      block(span - .26, .04, .08, mid, height + .18, 0, brass);
      block(.64, .06, .64, mid, height + .19, 0, brass, Math.PI / 4);
      block(.46, .06, .46, mid, height + .23, 0, slate, Math.PI / 4);
      block(.12, .09, .23, mid, height + .27, 0, 'white', 0, 0, 'runes', jewel);
      for (const [size, offset, color] of [[1.1, 0, brass], [.86, .07, slate], [.61, .14, sea ? MASONRY.patina : '#16818f']]) {
        block(size, size, .12, 0, height / 2, face + side * offset, color, 0, Math.PI / 4);
      }
      block(.21, .49, .19, 0, height / 2, face + side * .27, 'white', 0, 0, 'runes', jewel);
      for (const dir of [-1, 1]) {
        block(1.9, .1, .1, dir * 1.85, .58, face - side * .24, brass);
        for (let i = 0; i < 3; i++) {
          block(.18, .26 - i * .045, .09, dir * (1.28 + i * .54), .58, face - side * .16,
            'white', 0, 0, 'runes', jewel);
        }
        ivy(dir * (length / 2 - .32), height + .1, face - side * .15, 6, true);
      }
    }
  } else if (broken) {
    const sign = Math.sin(x * 13 + z * 7) < 0 ? -1 : 1;
    for (let i = 0; i < 3; i++) {
      const rise = (.16 + i * .23) * Math.min(1, height);
      stone(length / 3 - .05, rise + .1, depth - i * .12,
        sign * (i - 1) * length / 3, height + rise / 2 - .06, 0,
        (random() - .5) * .32, sign * (i - 1) * .21);
    }
    ivy(-.55, height + .17, .54, 7);
  } else {
    block(length - .025, .18, depth + .12, 0, height - .18, 0, slate);
    block(length - .035, .2, depth + .22, 0, height, 0, limestone, 0, 0, 'trim', cut);
    block(length - .04, .065, depth + .24, 0, height - .11, 0, brass);
    stone(length * .48, .52, depth, 0, height + .35, 0);
    block(length * .54, .17, depth + .12, 0, height + .67, 0, limestone, 0, 0, 'trim', cut);
    if (random() < .42) {
      for (const side of [-1, 1]) ivy(.36 * length, height + .08, side * (depth / 2 + .1), 5 + Math.floor(random() * 6), true);
    }
  }
  if (!lintel) {
    for (const side of [-1, 1]) ivy(-length * .4 + random() * .8, .18, side * (depth / 2 + .11), 4 + Math.floor(random() * 4));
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

export function addTower(parent, { x, y = 0, z, height, roofMat, lean = 0, debris = [], sea }) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);
  const radius = 2.7, base = radius + .3;
  const kit = masonry(x, z), { block, ring, finish, add } = kit;
  const { stone, ivy } = sea ? seaMasonry(sea, group, height, cut) : kit;
  const { slate, limestone, ashlar, brass } = sea ? MASONRY : classic;
  ring(radius - .09, base - .09, height, height / 2, slate, 'stone');
  const rows = Math.max(1, Math.round(height / .74));
  const step = height / rows;
  for (let row = 0; row < rows; row++) {
    const r = base - .3 * (row + .5) / rows;
    for (let i = 0; i < 14; i++) {
      const a = (i + .5 * (row % 2)) * Math.PI / 7;
      stone(r * .45, step - .035, .39, (r - .14) * Math.sin(a),
        (row + .5) * step, (r - .14) * Math.cos(a), a);
    }
  }
  for (const side of [-1, 1]) {
    ivy(-.65, .37, side * 3, 8);
    ivy(.8, height - .27, side * 2.77, 8, true);
  }
  if (sea) {
    for (const side of [-1,1]) {
      ivy(side * 2.4 - .48, .23, 1.91, 6);
      ivy(side * 2.18, height - .18, 1.84, 5, true);
    }
  }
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
      block(.4, .92, .12, dx * 2.91, y, dz * 2.91, 'white', angle, 0, 'windows');
      block(.56, .56, .13, dx * 2.91, y + .43, dz * 2.91, brass, angle, Math.PI / 4);
      block(.36, .36, .16, dx * 2.92, y + .41, dz * 2.92, 'white', angle, Math.PI / 4, 'windows');
      block(.065, 1.2, .08, dx * 3.02, y + .03, dz * 3.02, slate, angle);
      block(.55, .07, .08, dx * 3.02, y + .2, dz * 3.02, slate, angle);
    }
    ring(2.94, 2.94, .13, height - 2.54, brass);
    ring(2.91, 2.98, .24, height - 2.72, slate);
    // Overlapping eaves keep the roof seated while the spire leans.
    mesh(group, new THREE.CylinderGeometry(1.84, 3.52, 1.35, 10), roofMat, height + 1, .06, 'roof');
    const peak = mesh(group, new THREE.ConeGeometry(2.12, 3.35, 10), roofMat, height + 3.23, .06, 'roof');
    peak.rotation.z = -Math.atan2(lean, 3.35);
    peak.position.x = lean / 2;
    // Gold ribs follow the ten ridges of the flared roof.
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      const rib = cube.clone().scale(.085, .085, 2.18).rotateX(.68).rotateY(a);
      rib.translate(2.68 * Math.sin(a), height + 1.04, 2.68 * Math.cos(a));
      add(rib, brass, 'trim');
    }
    ring(2.1, 2.22, .17, height + 1.63, brass);
    ring(2.22, 2.02, .16, height + 1.48, slate);
    const finial = new THREE.OctahedronGeometry(.27).scale(1, 2.5, 1);
    mesh(group, finial, gold, height + 4.9, .035, 'trim').position.x = lean;
  } else {
    for (let i = 0; i < 10; i++) {
      const a = i * Math.PI / 5;
      const rise = .48 + .37 * Math.cos(a + x);
      block(1.28, rise, .68, 2.45 * Math.sin(a), height + rise / 2,
        2.45 * Math.cos(a), i % 2 ? ashlar : limestone, a, 0, 'trim', cut);
    }
    ring(2.15, 2.15, .09, height + .06, slate);
    ring(1.92, 1.92, .1, height + .07, sea ? MASONRY.patina : '#386179');
    ring(1.55, 1.55, .08, height + .12, brass);
    ring(1.44, 1.44, .08, height + .14, slate);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      block(.18, .08, .62, .87 * Math.sin(a), height + .2, .87 * Math.cos(a), limestone, a);
    }
    block(.42, .22, .42, 0, height + .22, 0, sea ? MASONRY.crest : '#42dace', 0, 0, 'trim', jewel);
    for (const a of [.3, 2.5, 4.3]) {
      ivy(2.24 * Math.sin(a) - .52, height + .38, 2.24 * Math.cos(a), 7);
    }
    for (const stone of debris) {
      block(stone.w, stone.h, stone.d, stone.x, height + stone.h / 2,
        stone.z, ashlar, stone.yaw, .12, 'stone', cut);
    }
  }
  finish(group);
  return { boxes: [], circles: [{ x, z, r: base }] };
}
