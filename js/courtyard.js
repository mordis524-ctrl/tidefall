import * as THREE from 'three';

const turn = Math.PI * 2;

function circle(ctx, radius, color, width) {
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, turn);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

// An aged brass compass set into the stone underneath the moving runes.
function compass(ctx, size) {
  ctx.translate(size / 2, size / 2);
  const brass = '#e6b67e';
  const jade = '#86dbd9';
  const ink = '#20263f';
  const wash = ctx.createRadialGradient(0, 0, 12, 0, 0, 512);
  wash.addColorStop(0, '#295579df');
  wash.addColorStop(.55, '#212546d9');
  wash.addColorStop(.93, '#323656bd');
  wash.addColorStop(1, '#17152b');
  ctx.fillStyle = wash;
  ctx.fillRect(-512, -512, 1024, 1024);
  for (const r of [257, 272, 437, 473, 486, 505]) circle(ctx, r, brass, 3);
  for (let i = 0; i < 96; i++) {
    ctx.rotate(turn / 96);
    ctx.fillStyle = i % 4 ? '#beab9c' : jade;
    ctx.fillRect(-2, 442, 4, i % 4 ? 11 : 26);
  }
  for (let i = 0; i < 8; i++) {
    ctx.rotate(turn / 8);
    const tip = i % 2 ? 245 : 182;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(49 * side, -89);
      ctx.lineTo(0, -tip);
      ctx.closePath();
      ctx.fillStyle = side === 1 ? '#47748c' : jade;
      ctx.fill();
      ctx.strokeStyle = ink;
      ctx.lineWidth = 5;
      ctx.stroke();
    }
  }
  circle(ctx, 64, ink, 32);
  circle(ctx, 64, brass, 6);
  circle(ctx, 37, jade, 11);
}

function paving(ctx, size, random) {
  ctx.scale(size / 36, size / 36);
  ctx.translate(18, 18);
  // Broken pools of shade and windrows of petals at the edges of the paths.
  for (let i = 0; i < 86; i++) {
    const x = random() * 36 - 18;
    const z = random() * 36 - 18;
    const radius = 1 + random() * 4;
    const shade = ctx.createRadialGradient(x, z, 0, x, z, radius);
    shade.addColorStop(0, i % 3 ? '#22194472' : '#10495082');
    shade.addColorStop(1, '#241c4300');
    ctx.fillStyle = shade;
    ctx.fillRect(x - radius, z - radius, radius * 2, radius * 2);
    for (let j = 0; j < 13; j++) {
      const drift = random() * 2;
      ctx.beginPath();
      ctx.ellipse(x + drift, z + drift * .55 + random() * .65, .085, .039, random() * 3, 0, turn);
      ctx.fillStyle = j % 3 ? '#ff99c0bb' : '#ffd4bfce';
      ctx.fill();
    }
  }
}

export function addCourtyard(scene, makeTex, random, halfWidth) {
  function overlay(geometry, map, height) {
    const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      map, transparent: true, depthWrite: false
    }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = height;
    mesh.renderOrder = -2;
    scene.add(mesh);
  }
  overlay(new THREE.PlaneGeometry(halfWidth * 2, halfWidth * 2),
    makeTex(2048, (ctx, size) => paving(ctx, size, random)), .028);
  overlay(new THREE.CircleGeometry(4.18, 80), makeTex(1024, compass), .148);

  const petal = new THREE.SphereGeometry(1, 6, 4);
  const petals = new THREE.InstancedMesh(petal, new THREE.MeshBasicMaterial(), 100);
  const pose = new THREE.Object3D();
  const seeds = Array.from({ length: petals.count }, (_, i) => {
    petals.setColorAt(i, new THREE.Color(i % 3 ? '#ff95b8' : '#ffd7b4'));
    return { x: random() * 27 - 17, z: random() * 30 - 16,
      phase: random(), speed: .08 + random() * .1, size: .06 + random() * .07 };
  });
  petals.frustumCulled = false;
  scene.add(petals);
  return time => {
    seeds.forEach(({x, z, speed, phase, size}, i) => {
      const fall = (time * speed + phase) % 1;
      const sway = time * 1.7 + phase * turn;
      pose.position.set(x + 6 * fall + Math.sin(sway) * .65,
        5 * (1 - fall), z + 2 * fall + Math.cos(sway) * .45);
      pose.rotation.set(sway, sway * .7, Math.cos(sway));
      const scale = size * Math.min(1, fall * 8, (1 - fall) * 10);
      pose.scale.set(scale, scale * .12, scale * .54);
      pose.updateMatrix();
      petals.setMatrixAt(i, pose.matrix);
    });
    petals.instanceMatrix.needsUpdate = true;
  };
}
