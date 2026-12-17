import * as THREE from 'three';

const ice = new THREE.Color(.16, 1.3, 2.9);
const gold = new THREE.Color(2.7, 1.14, .19);
const white = new THREE.Color(2.4, 2.6, 3);

// The trailing edge is wide and saturated. A narrow hot edge catches bloom.
function ribbon(radius, span, width, tint) {
  const positions = [], colors = [], indices = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const angle = (u - .5) * span;
    const taper = Math.sin(u * Math.PI) ** .65;
    const edge = radius * (.84 + .16 * u);
    for (const inset of [1, .14, 0]) {
      const r = edge - inset * width * taper;
      positions.push(Math.sin(angle) * r, (u - .5) * .48, Math.cos(angle) * r);
      const color = inset === 0 ? white : tint;
      const brightness = inset === 1 ? .09 : .35 + .65 * u;
      colors.push(color.r * brightness, color.g * brightness, color.b * brightness);
    }
    if (i > 0) {
      for (let j = i * 3; j <= i * 3 + 1; j++) {
        indices.push(j - 3, j, j + 1, j - 3, j + 1, j - 2);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    vertexColors: true, side: THREE.DoubleSide, transparent: true, depthWrite: false
  }));
}

export function combatFx(addFx) {
  function slash(origin, facing, radius, span, tint, life) {
    const group = new THREE.Group();
    group.position.copy(origin);
    group.position.y += .85;
    group.add(ribbon(radius, span, radius * .29, tint));
    const echo = ribbon(radius * .78, span * .8, .09, tint);
    echo.position.y = -.18;
    echo.rotation.y = -.17;
    group.add(echo);
    addFx(group, life, (_, k) => {
      group.rotation.y = facing + .38 * (k - .5);
      group.scale.setScalar(.76 + .24 * (1 - (1 - k) ** 3));
      for (const arc of group.children) arc.material.opacity = 1 - k * k;
    });
  }

  function spin(player, duration) {
    const group = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const arc = ribbon(3 - .16 * i, 2.6, .42, ice);
      arc.rotation.y = i * Math.PI * 2 / 3;
      arc.position.y = .42 + i * .29;
      group.add(arc);
    }
    addFx(group, duration, (_, k) => {
      group.position.copy(player.position);
      group.rotation.y = player.rotation.y;
      const strength = Math.min(1, k * 14, (1 - k) * 10);
      group.scale.setScalar(.73 + strength * .27);
      for (const arc of group.children) arc.material.opacity = .84 * strength;
    });
  }

  function impact(origin, radius, cry = false) {
    const group = new THREE.Group();
    group.position.copy(origin);
    group.position.y += .2;
    const count = cry ? 16 : 12;
    const tint = cry ? gold : ice;
    for (let i = 0; i < count; i++) {
      const arc = ribbon(radius, 5.8 / count, cry ? .42 : .26, tint);
      arc.rotation.y = i * Math.PI * 2 / count;
      group.add(arc);
    }
    // One batch of upright crown points or shattered, outward-facing splinters.
    const shards = new THREE.InstancedMesh(new THREE.OctahedronGeometry(),
      new THREE.MeshBasicMaterial({ color: tint, transparent: true, depthWrite: false }), count);
    const pose = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = i * Math.PI * 2 / count;
      const r = cry ? radius * .49 : radius * (.48 + .22 * Math.sin(i * 7));
      pose.position.set(Math.sin(a) * r, cry ? .52 : .1, Math.cos(a) * r);
      pose.rotation.set(cry ? .4 : 1.42, a, 0, 'YXZ');
      pose.scale.set(.105, i % 2 ? .52 : 1, .105);
      pose.updateMatrix();
      shards.setMatrixAt(i, pose.matrix);
    }
    group.add(shards);
    addFx(group, cry ? .74 : .48, (_, k) => {
      const size = 1 - .88 * (1 - k) ** 3;
      group.scale.set(size, 1, size);
      shards.position.y = Math.sin(k * Math.PI) * (cry ? 1.25 : .43);
      group.rotation.y = cry ? .26 * k : 0;
      for (const part of group.children) part.material.opacity = 1 - k * k;
    });
  }

  return {
    cleave: (p, angle) => slash(p, angle, 3.4, Math.PI * 2 / 3, ice, .32),
    strike: (p, target) => slash(p, Math.atan2(target.x - p.x, target.z - p.z), 2, 1.55, ice, .2),
    spin, impact
  };
}
