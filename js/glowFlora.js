import * as THREE from 'three';
import { glowTex, outline, toonOf } from './core.js';

const TAU = Math.PI * 2;
const CAP_PROFILE = [[0,-.12],[.24,-.15],[.64,-.13],[.92,-.04],[1,.04],
  [.96,.17],[.81,.34],[.59,.51],[.30,.60],[0,.62]];

function paintCap(ctx, size) {
  const shade = ctx.createLinearGradient(0, 0, 0, size);
  for (const [at, color] of [[0,'#e0eef2'],[.37,'#869ba7'],[.53,'#354b60'],
    [.61,'#95a6a9'],[.69,'#414959'],[.78,'#a09b99'],[1,'#baa7a3']]) {
    shade.addColorStop(at, color);
  }
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, size, size);
  // Lathe UVs wrap around the cap. Paint the radial gills on its underside.
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = i % 2 ? '#3533478c' : '#fff4db75';
    ctx.fillRect(i * size / 42, .647 * size, size / 106, .34 * size);
  }
  for (let i = 0; i < 27; i++) {
    const x = ((i * .618034) % 1) * size;
    const y = (.13 + ((i * .371) % 1) * .40) * size;
    const radius = size * (.017 + (i % 5) * .005);
    for (const offset of [-size, 0, size]) {
      ctx.fillStyle = '#26375188';
      ctx.beginPath();
      ctx.ellipse(x + offset, y + radius * .25, radius * 1.3, radius, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = i % 3 ? '#fcffd8' : '#b2e7ea';
      ctx.beginPath();
      ctx.ellipse(x + offset, y, radius, radius * .72, 0, 0, TAU);
      ctx.fill();
    }
  }
}

function paintCrystal(ctx, size) {
  ctx.fillStyle = '#262340';
  ctx.fillRect(0, 0, size, size);
  for (let facet = 0; facet < 6; facet++) {
    const width = size / 6;
    const x = facet * width;
    const face = ctx.createLinearGradient(0, size, 0, 0);
    face.addColorStop(0, '#25273a');
    face.addColorStop(.22, '#445774');
    face.addColorStop(.53, ['#e7ffff','#385d77','#728fa8'][facet % 3]);
    face.addColorStop(.77, ['#bdffff','#293d60','#8cb7c7'][facet % 3]);
    face.addColorStop(1, facet % 3 === 1 ? '#698fa9' : '#f5ffed');
    ctx.fillStyle = face;
    ctx.fillRect(x + 1, 0, width - 2, size);
    ctx.fillStyle = '#fffdec80';
    ctx.fillRect(x + width * .13, size * .18, width * .06, size * .52);
    ctx.fillStyle = '#ffffffc0';
    ctx.beginPath();
    ctx.moveTo(x + width * .46, size * .45);
    ctx.lineTo(x + width * .68, size * .28);
    ctx.lineTo(x + width * .57, size * .58);
    ctx.fill();
  }
}

export function addGlowFlora(scene, makeTex, random, range, heightAt, shoreLimit, halfWidth) {
  const root = new THREE.Group();
  root.name = 'Glow flora';
  scene.add(root);
  const pose = new THREE.Object3D();
  const lathe = (profile, sides) => new THREE.LatheGeometry(
    profile.map(([r,y]) => new THREE.Vector2(r,y)), sides);
  const material = (options) => toonOf(new THREE.MeshStandardMaterial(options));
  const stem = lathe([[0,0],[.15,0],[.17,.13],[.12,.48],[.09,.86],[.14,1],[0,1]], 9);
  const cap = lathe(CAP_PROFILE, 20);
  const crystal = lathe([[0,0],[.66,0],[1,.16],[1,.77],[0,1]], 6).toNonIndexed();
  crystal.computeVertexNormals();
  const capMap = makeTex(256, paintCap);
  const crystalMap = makeTex(256, paintCrystal);
  const colors = ['#46f3db','#b380fb','#ed8ccb'];
  const crystalColors = ['#60f5ee','#a78afc','#ffae4f'];
  const stems = [];
  const caps = colors.map(() => []);
  const shards = crystalColors.map(() => []);
  const pools = [];

  function instance(entries, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) {
    pose.position.set(x,y,z);
    pose.scale.set(sx,sy,sz);
    pose.rotation.set(rx,ry,rz);
    pose.updateMatrix();
    entries.push(pose.matrix.clone());
  }

  function batch(geometry, surface, matrices, thickness, pulse = 0, phase = 0) {
    if (!matrices.length) return;
    // Use the shared outline on a template, then apply its extrusion per instance.
    const template = new THREE.Mesh(geometry, surface);
    outline(template, thickness);
    const ink = template.children[0].material.clone();
    ink.vertexShader = ink.vertexShader.replace('modelViewMatrix*vec4', 'modelViewMatrix*instanceMatrix*vec4');
    const mesh = new THREE.InstancedMesh(geometry, surface, matrices.length);
    const border = new THREE.InstancedMesh(geometry, ink, matrices.length);
    border.raycast = () => {};
    matrices.forEach((matrix, i) => {
      mesh.setMatrixAt(i, matrix);
      border.setMatrixAt(i, matrix);
    });
    if (pulse) {
      const baseline = surface.emissiveIntensity;
      mesh.onBeforeRender = () => {
        surface.emissiveIntensity = baseline + pulse * Math.sin(performance.now() * .00135 + phase);
      };
    }
    root.add(mesh, border);
  }

  const spots = [[13,12],[14.5,10.5],[-14,13],[12.5,-13],[-6,15],[6,-14.5],[16,4],[-15.5,-14]];
  for (let k = 0; k < 26; k++) {
    const x = range(-50,50), z = range(-45,shoreLimit);
    if (Math.max(Math.abs(x),Math.abs(z)) > halfWidth + 2) spots.push([x,z]);
  }
  for (const [spot, [x,z]] of spots.entries()) {
    // Consume the original world RNG in the original order to preserve other props.
    const roll = random();
    const palette = roll < .48 ? 0 : roll < .83 ? 1 : 2;
    const count = 3 + Math.floor(random() * 4);
    if (spot < 8) pools.push([x,z,2.7,colors[palette]]);
    for (let i = 0; i < count; i++) {
      const size = range(.25,.75), px = x + range(-1,1), pz = z + range(-1,1);
      const y = heightAt(px,pz);
      const height = size * (i === 0 ? 1.72 : 1.16);
      instance(stems,px,y,pz,size,height,size);
      instance(caps[palette],px,y+height,pz,size*.89,size*.71,size*.89,0,i*2.4);
    }
  }
  spots.slice(0,4).forEach(([x,z], i) => {
    const glow = new THREE.PointLight(colors[i % 2], 3.2, 5, 2);
    glow.position.set(x,.72,z);
    root.add(glow);
  });

  const crystalSpots = [[-16,8],[15.5,-9],[7,15.8],[-7,-16],[16,15],[-16,-6]];
  crystalSpots.forEach(([x,z], cluster) => {
    pools.push([x,z,2.35,crystalColors[cluster === 5 ? 2 : cluster % 2]]);
    for (let i = 0; i < 5; i++) {
      const dx = range(-.6,.6), base = range(.4,.7), dz = range(-.6,.6);
      const rx = range(-.5,.5), rz = range(-.5,.5), size = range(.6,1.3);
      const palette = cluster === 5 ? 2 : (cluster + (i > 2 ? 1 : 0)) % 2;
      const main = i === 0;
      const px = x + dx * (main ? .26 : 1), pz = z + dz * (main ? .26 : 1);
      const width = size * (main ? .31 : .22);
      const lean = main ? .42 : 1;
      instance(shards[palette],px,heightAt(px,pz)-.04,pz,
        width,size*(main ? 1.83 : base*1.85),width,rx*lean,i*2.4,rz*lean);
    }
  });

  batch(stem, material({color:'#d6b7ad'}), stems, .027);
  colors.forEach((color, i) => {
    const surface = material({color, map:capMap, emissive:color, emissiveIntensity:.36});
    surface.emissiveMap = capMap;
    batch(cap, surface, caps[i], .036, .085, i * 1.9);
  });
  crystalColors.forEach((color, i) => {
    const surface = material({color, map:crystalMap, emissive:color, emissiveIntensity:.47});
    surface.emissiveMap = crystalMap;
    batch(crystal, surface, shards[i], .045, .07, i * 1.7);
  });
  // A single batch of soft pools grounds the glow without adding more lights.
  const spill = new THREE.MeshBasicMaterial({map:glowTex, transparent:true, depthWrite:false,
    blending:THREE.AdditiveBlending, opacity:.22, polygonOffset:true, polygonOffsetFactor:-1});
  const halos = new THREE.InstancedMesh(new THREE.PlaneGeometry().rotateX(-Math.PI/2), spill, pools.length);
  pools.forEach(([x,z,width,color], i) => {
    pose.position.set(x,heightAt(x,z)+.052,z);
    pose.rotation.set(0,0,0);
    pose.scale.set(width,1,width);
    pose.updateMatrix();
    halos.setMatrixAt(i, pose.matrix);
    halos.setColorAt(i, new THREE.Color(color));
  });
  halos.onBeforeRender = () => { spill.opacity = .22 + .027 * Math.sin(performance.now() * .00135); };
  root.add(halos);
}
