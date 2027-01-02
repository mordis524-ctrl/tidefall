// Recovered from Necromancer.html by Claude: same code, with the import and export lines added.
import * as THREE from "three";

export function createNecro(scene) {
  const C = {
    duration: { 7: 1.2, 8: 0.8, 9: 5.05, 10: 3, 11: 4.5, 12: 2.72 },
    maxTargets: 16,
    casts: 4,
    capacity: 10000,
    skeleton: {
      height: 1.6,
      spacing: 1.51,
      crack: 0.19,
      grab: 0.33,
      pull: 0.88,
      shake: 1.12,
      fall: 0.41,
      sink: 0.8,
    },
    charge: { range: 14, clamp: 0.19, drop: 0.34, land: 1.05, buff: 4 },
    ghosts: {
      count: 24,
      launch: 0.4,
      top: 1,
      scatter: 1.4,
      height: 8,
      last: 2.88,
      bossSize: 5,
      orbit: 1.42,
      cycle: 0.815,
      collect: 3.87,
      crash: 4.29,
    },
    hands: { radius: 4, grip: 0.28, hold: 2, end: 2.72 },
    colors: {
      white: 0xfffdef,
      bone: 0xffedc6,
      shadow: 0xb5a284,
      ivory: 0xfff8df,
      green: 0x40fa86,
      mint: 0xcbffdc,
      teal: 0x26b17a,
      deep: 0x07352e,
      ink: 0x142226,
      soil: 0x55352a,
      dirt: 0x915431,
      earth: 0x251d20,
      sand: 0xc78e4e,
      stone: 0x64483e,
      black: 0x0a1b1c,
    },
  };
  // All positions below are local to one cast. A scratch vector lives for one frame.
  const { sin, cos, sqrt, abs, PI, atan2, min, max, floor, pow } = Math,
    tau = 2 * PI,
    sat = (x) => min(1, max(0, x)),
    ramp = (x, a, b) => sat((x - a) / (b - a)),
    ease = (x) => x * x * (3 - 2 * x),
    out = (x) => 1 - (1 - x) ** 3,
    mix = (a, b, u) => a + (b - a) * u,
    noise = (i) => {
      let r = sin(i * 74.287 + 2.54) * 8154.42;
      return r - floor(r);
    };
  const palette = {};
  for (let k in C.colors) palette[k] = new THREE.Color(C.colors[k]);
  const P = palette,
    scratch = Array.from({ length: 40000 }, () => new THREE.Vector3());
  let ptr = 0;
  function v(x = 0, y = 0, z = 0) {
    return scratch[ptr++].set(x, y, z);
  }
  function blend(a, b, t) {
    return v().lerpVectors(a, b, t);
  }
  function offset(a, x, y, z) {
    return v(a.x + x, a.y + y, a.z + z);
  }
  function unit(a, b) {
    return v().subVectors(b, a).normalize();
  }
  function step(a, d, k) {
    return v().copy(a).addScaledVector(d, k);
  }
  // Opaque, two-sided painted facets, one streaming buffer per cast.
  function batch(parent, cap) {
    const g = new THREE.BufferGeometry(),
      pos = new THREE.BufferAttribute(new Float32Array(cap * 9), 3).setUsage(
        THREE.DynamicDrawUsage,
      ),
      rgb = new THREE.BufferAttribute(new Float32Array(cap * 9), 3).setUsage(
        THREE.DynamicDrawUsage,
      );
    g.setAttribute("position", pos);
    g.setAttribute("color", rgb);
    const mesh = new THREE.Mesh(
      g,
      new THREE.MeshBasicMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        toneMapped: false,
        fog: false,
      }),
    );
    parent.add(mesh);
    mesh.frustumCulled = false;
    mesh.visible = false;
    return { mesh, pos, rgb, g, n: 0 };
  }
  let B;
  function vertex(a, c, f) {
    let i = B.n++;
    B.pos.setXYZ(i, a.x, a.y, a.z);
    B.rgb.setXYZ(i, c.r * f, c.g * f, c.b * f);
  }
  function tri(a, b, c, color, f = 1) {
    vertex(a, color, f);
    vertex(b, color, f);
    vertex(c, color, f);
  }
  function quad(a, b, c, d, col, f = 1) {
    tri(a, b, c, col, f);
    tri(c, d, a, col, f);
  }
  function finish() {
    if (B.n > B.pos.count) throw Error("Increase the effect geometry pool");
    B.mesh.visible = B.n > 0;
    B.g.setDrawRange(0, B.n);
    B.pos.needsUpdate = B.rgb.needsUpdate = true;
  }
  function rod(a, b, r, c, end = r, n = 5) {
    let axis = unit(a, b),
      u = v()
        .crossVectors(axis, abs(axis.y) > 0.94 ? v(1, 0, 0) : v(0, 1, 0))
        .normalize(),
      w = v().crossVectors(axis, u),
      p,
      q;
    for (let j = 0; j <= n; j++) {
      let t = (tau * j) / n,
        d = v().copy(u).multiplyScalar(cos(t)).addScaledVector(w, sin(t)),
        A = step(a, d, r),
        D = step(b, d, end);
      if (j) quad(p, A, D, q, c, 0.75 + d.y * 0.24 - d.x * 0.13 - d.z * 0.1);
      p = A;
      q = D;
    }
  }
  function jewel(a, rx, ry, rz, c, n = 6) {
    let p,
      top = offset(a, 0, ry, 0),
      bottom = offset(a, 0, -ry, 0);
    for (let i = 0; i <= n; i++) {
      let t = (i * tau) / n,
        q = offset(a, rx * sin(t), 0, rz * cos(t));
      if (i) {
        tri(p, q, top, c, 1 - 0.19 * sin(t));
        tri(p, q, bottom, c, 0.55 - 0.16 * sin(t));
      }
      p = q;
    }
  }
  function lance(a, b, w, c, side = 0) {
    let m = blend(a, b, 0.44),
      d = unit(a, b),
      u = v(-d.y, d.x, side).normalize();
    tri(a, step(m, u, w), b, c);
    tri(a, step(m, u, -w), b, c, 0.78);
  }
  function star(a, r, c, h = P.white, n = 7) {
    if (r <= 0) return;
    for (let j = 0; j < n; j++) {
      let t = (j * tau) / n + 0.54,
        l = r * (0.53 + noise(j + 1) * 0.62);
      let b = offset(a, l * cos(t), l * sin(t), -0.14 * l);
      lance(a, b, r * 0.092, c);
      lance(
        offset(a, 0, 0, -0.006),
        blend(a, b, 0.74).add(v(0, 0, -0.006)),
        r * 0.042,
        h,
      );
    }
  }
  function local(s, i, live = false) {
    let p = live ? s.targets[i].position || s.targets[i] : s.base[i];
    return v()
      .copy(p)
      .sub(s.root.position)
      .applyAxisAngle(up, -s.root.rotation.y);
  }
  function hit(s, i, t, strength) {
    if (s.prev < t && s.t >= t && s.onHit) s.onHit(s.targets[i], strength);
  }
  const up = new THREE.Vector3(0, 1, 0),
    slots = [],
    none = [];
  function allocate() {
    let root = new THREE.Group();
    scene.add(root);
    root.visible = false;
    let s = {
      root,
      targets: Array(C.maxTargets).fill(null),
      base: Array.from({ length: C.maxTargets }, () => new THREE.Vector3()),
      buf: batch(root, C.capacity),
      active: false,
      t: 0,
    };
    setup(s);
    slots.push(s);
  }
  function render(s) {
    ptr = 0;
    B = s.buf;
    B.n = 0;
    draw(s);
    finish();
    s.prev = s.t;
  }
  function play(number, opts = {}) {
    let s = null;
    for (let j = 0; j < slots.length; j++)
      if (!slots[j].active) {
        s = slots[j];
        break;
      }
    if (!s || !Number.isInteger(number) || !C.duration[number]) return false;
    let f = opts.facing,
      o = opts.origin,
      list = opts.targets || none;
    s.root.position.set(o?.x || 0, o?.y || 0, o?.z || 0);
    s.root.rotation.y = typeof f === "number" ? f : atan2(f?.x || 0, f?.z ?? 1);
    s.active = s.root.visible = true;
    s.t = 0;
    s.prev = -1;
    s.id = number;
    s.onHit = opts.onHit || scene.userData.onHit;
    s.opts = opts;
    s.count = min(list.length, C.maxTargets);
    for (let i = 0; i < s.count; i++) {
      s.targets[i] = list[i];
      s.base[i].copy(list[i].position || list[i]);
    }
    start(s);
    render(s);
    return true;
  }
  function update(dt) {
    for (let j = 0; j < slots.length; j++) {
      let s = slots[j];
      if (!s.active) continue;
      s.t = min(C.duration[s.id], s.t + max(0, dt));
      render(s);
      if (s.t >= C.duration[s.id]) {
        s.active = false;
        s.root.visible = s.id === 7 && !!s.opts.keepPose;
        s.opts = s.onHit = null;
        s.targets.fill(null);
      }
    }
  }
  function dispose() {
    for (let s of slots) {
      s.root.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          o.material.dispose();
          if (o.isInstancedMesh) o.dispose();
        }
      });
      scene.remove(s.root);
    }
    slots.length = 0;
  }
  // ===== Replaceable skeleton body, driven by joint positions =====
  function bone(a, b, r, c = P.bone) {
    rod(a, b, r, c, r * 0.88);
    jewel(a, r * 1.6, r * 1.44, r * 1.52, P.ivory, 5);
    jewel(b, r * 1.45, r * 1.35, r * 1.45, c, 5);
  }
  function skull(p, r, face = -1) {
    let top = offset(p, 0, 0.096 * r, 0),
      bottom = offset(p, 0, -0.114 * r, 0);
    rod(bottom, top, 0.153 * r, P.ivory, 0.201 * r, 9);
    jewel(top, 0.201 * r, 0.093 * r, 0.201 * r, P.ivory, 9);
    jewel(
      offset(bottom, 0, -0.035 * r, 0.021 * r * face),
      0.146 * r,
      0.09 * r,
      0.134 * r,
      P.bone,
      8,
    );
    for (let h = -1; h <= 1; h += 2) {
      let eye = offset(p, 0.082 * r * h, 0.002 * r, 0.157 * r * face);
      jewel(eye, 0.073 * r, 0.076 * r, 0.048 * r, P.ink, 8);
      jewel(
        offset(eye, 0, 0, face * 0.044 * r),
        0.023 * r,
        0.026 * r,
        0.01 * r,
        P.green,
        5,
      );
    }
    jewel(
      offset(p, 0, -0.077 * r, 0.165 * r * face),
      0.028 * r,
      0.04 * r,
      0.021 * r,
      P.ink,
      4,
    );
    for (let i = -2; i <= 2; i++) {
      let a = offset(
        p,
        0.043 * i * r,
        -0.111 * r,
        (0.154 - i * i * 0.009) * r * face,
      );
      rod(a, offset(a, 0, -0.062 * r, 0), 0.019 * r, P.white, 0.018 * r, 4);
    }
  }
  function body(hip, chest, head, el, hand, knee, ankle, face, power) {
    let dir = unit(hip, chest),
      front = v(0, -dir.z, dir.y).multiplyScalar(face);
    bone(hip, chest, 0.042);
    bone(chest, head, 0.042);
    skull(head, 1, face);
    jewel(hip, 0.19, 0.121, 0.118, P.bone, 7);
    for (let h = -1; h <= 1; h += 2) {
      let i = h > 0 ? 1 : 0,
        shoulder = offset(chest, 0.225 * h, 0, 0),
        socket = offset(hip, h * 0.122, 0, 0);
      bone(chest, shoulder, 0.034);
      bone(shoulder, el[i], 0.046);
      bone(el[i], hand[i], 0.039);
      rod(
        offset(el[i], h * 0.055, 0, 0),
        offset(hand[i], h * 0.052, 0, 0),
        0.019,
        P.ivory,
      );
      jewel(hand[i], 0.084, 0.079, 0.088, P.bone);
      for (let j = -1; j <= 1; j++)
        rod(
          offset(hand[i], j * 0.044, 0, 0),
          offset(hand[i], j * 0.047, -0.075, 0.069 * face),
          0.017,
          P.white,
        );
      bone(socket, knee[i], 0.052);
      bone(knee[i], ankle[i], 0.044);
      jewel(
        offset(ankle[i], 0, -0.042, face * 0.063),
        0.094,
        0.052,
        0.164,
        P.ivory,
        6,
      );
      for (let j = 0; j < 4; j++) {
        let c = step(chest, dir, -0.053 - j * 0.081),
          w = 0.204 - j * j * 0.006,
          mid = offset(c, w * h, 0, 0);
        let a = step(c, front, -0.085),
          b = step(step(c, front, 0.142), dir, -0.052);
        rod(a, mid, 0.029, P.bone, 0.029);
        rod(mid, b, 0.032, P.white, 0.023);
      }
      if (power) {
        jewel(shoulder, 0.152 * power, 0.144 * power, 0.18 * power, P.green);
        let tip = offset(
          shoulder,
          h * 0.245 * power,
          0.33 * power,
          -0.22 * power,
        );
        rod(shoulder, tip, 0.123 * power, P.white, 0, 5);
        lance(
          shoulder,
          offset(tip, h * 0.115, 0.17, -0.22),
          0.048 * power,
          P.green,
        );
      }
    }
    jewel(step(chest, front, 0.16), 0.06, 0.101, 0.041, P.green, 5);
  }
  // ===== End replaceable body =====
  function fissure(a, r, f, seed = 0) {
    if (f <= 0) return;
    for (let i = 0; i < 13; i++) {
      let t = (tau * i) / 13,
        u = (tau * (i + 1)) / 13,
        w = (0.68 + 0.38 * noise(i + seed)) * r * f,
        q = (0.68 + 0.38 * noise(((i + 1) % 13) + seed)) * r * f;
      let b = offset(a, cos(t) * w, 0, sin(t) * w * 0.76),
        d = offset(a, cos(u) * q, 0, sin(u) * q * 0.76);
      tri(a, b, d, P.earth);
      let mid = blend(b, d, 0.49);
      mid.y += w * 0.27;
      tri(b, d, mid, i % 2 ? P.soil : P.dirt);
      let end = offset(a, cos(t + 0.19) * w * 1.84, 0, sin(t + 0.19) * w * 1.3);
      tri(b, blend(b, d, 0.63), end, P.soil);
      tri(
        offset(b, 0, 0.009, 0),
        offset(blend(b, d, 0.24), 0, 0.009, 0),
        offset(end, 0, 0.009, 0),
        P.green,
      );
    }
  }
  function soil(a, f, r, n = 16) {
    if (f <= 0 || f >= 1) return;
    for (let i = 0; i < n; i++) {
      let angle = i * 2.41,
        l = r * (0.42 + noise(i)) * f,
        w = r * (0.036 + 0.073 * noise(i * 2)) * (1 - f * f);
      jewel(
        offset(
          a,
          l * cos(angle),
          w + r * 4 * f * (1 - f) * (0.37 + noise(i + 9)),
          l * sin(angle),
        ),
        w,
        w * 1.3,
        w,
        i % 3 ? P.dirt : P.sand,
        4,
      );
    }
  }
  const elbows = [null, null],
    hands = [null, null],
    knees = [null, null],
    ankles = [null, null];
  function base(h) {
    return v(C.skeleton.spacing * h, 0.023, 0.24);
  }
  function upright(p, dy, shake = 0, power = 0, grab = 0) {
    let hip = offset(p, 0, 0.775 + dy, 0),
      chest = offset(hip, shake, 0.401, -grab * 0.18),
      head = offset(chest, shake, 0.212, -0.085 * grab);
    for (let h = -1; h <= 1; h += 2) {
      let i = h > 0 ? 1 : 0;
      knees[i] = offset(hip, 0.176 * h, -0.332, -0.112);
      ankles[i] = offset(hip, 0.183 * h, -0.687, 0.01);
      elbows[i] = offset(chest, h * 0.327, -0.284 + 0.21 * grab, -0.047);
      hands[i] = offset(chest, h * 0.354, -0.53, -0.212);
      if (grab) {
        let f = h < 0 ? grab : grab * 0.84;
        hands[i].lerp(offset(p, h * 0.33, 0.124, -0.416), f);
        elbows[i].lerp(offset(p, h * 0.47, 0.266, -0.21), f);
      }
    }
    body(hip, chest, head, elbows, hands, knees, ankles, -1, power);
  }
  // 07 | Raise
  function raise(s, h) {
    let t = s.t - (h > 0 ? 0.064 : 0),
      p = base(h),
      D = C.skeleton;
    let f = out(ramp(t, 0, D.crack)) * (1 - ease(ramp(t, 0.84, 1.123)));
    fissure(p, 0.72, f, h);
    soil(p, ramp(t, 0.114, 0.61), 0.83);
    if (t > 0.136 && t < D.grab) {
      let u = ramp(t, 0.136, D.grab),
        palm = offset(p, -0.33, 0.08 + 0.54 * sin(u * PI), -0.416 * u);
      bone(offset(p, -0.25, -0.04, -0.16), palm, 0.052);
      jewel(palm, 0.136, 0.115, 0.108, P.bone);
      for (let j = -2; j <= 2; j++) {
        let a = offset(palm, 0.045 * j, 0, 0),
          b = offset(a, 0.017 * j, 0.226 * (1 - u), -0.076 * u);
        bone(a, b, 0.023);
        rod(b, offset(b, 0, 0.046 - 0.115 * u, -0.068), 0.022, P.white);
      }
    }
    if (t >= D.grab) {
      let q = ease(ramp(t, D.grab, D.pull)),
        grab = 1 - ease(ramp(t, 0.58, D.pull)),
        shake = 0.071 * sin(49 * t) * sin(PI * ramp(t, 0.82, D.shake));
      upright(p, -1.55 * (1 - q), shake, 0, grab);
      if (t > 0.8)
        soil(
          offset(p, 0, 1.03 - (t - 0.8) * 3, 0),
          ramp(t, 0.8, 1.135),
          0.43,
          12,
        );
    }
  }
  // 08 | Fall apart
  function fall(t) {
    let p = base(1),
      D = C.skeleton,
      sink = ease(ramp(t, 0.51, D.sink)),
      q = ramp(t, 0, D.fall);
    if (t < 0.036) {
      upright(p, 0);
      return;
    }
    let index = 0;
    let shadow = 0.63 * ease(ramp(t, 0.155, 0.37)) * (1 - sink);
    for (let j = 0; j < 14; j++) {
      let a = (j * tau) / 14,
        b = ((j + 1) * tau) / 14;
      tri(
        p,
        offset(p, shadow * cos(a), 0, 0.66 * shadow * sin(a)),
        offset(p, shadow * cos(b), 0, 0.66 * shadow * sin(b)),
        P.soil,
        0.79,
      );
    }
    for (let h = -1; h <= 1; h += 2) {
      for (let j = 0; j < 10; j++) {
        let i = index++,
          u = ramp(t, 0.033 + noise(i) * 0.095, 0.273 + noise(i + 1) * 0.157);
        let y =
          j === 0
            ? 1.18
            : j === 1
              ? 0.92
              : j === 2
                ? 0.79
                : j === 3
                  ? 0.45
                  : j === 4
                    ? 0.78
                    : j === 5
                      ? 1.16
                      : 1.12 - 0.085 * (j - 6);
        let x = j < 2 ? 0.3 : j < 4 ? 0.175 : j >= 6 ? 0.15 : 0.06;
        let a = offset(p, x * h, y, 0),
          b = offset(
            a,
            j >= 6 ? -0.15 * h : 0.052 * h,
            j >= 6 ? -0.045 : j === 5 ? -0.21 : -0.307,
            j >= 6 ? -0.139 : -0.083,
          ),
          d = 0.13 + 0.56 * noise(i * 6),
          angle = i * 2.4 + 0.77,
          land = offset(
            p,
            cos(angle) * d,
            0.093 + 0.197 * noise(i + 7) - sink * 0.51,
            sin(angle) * d,
          ),
          end = offset(
            land,
            0.37 * cos(i * 7),
            0.066 * sin(i * 19),
            0.34 * sin(i * 7),
          );
        let f = u * u,
          hop =
            0.15 * sin(PI * u) +
            0.093 *
              sin(
                PI * ramp(t, 0.392 + 0.023 * noise(i), 0.5 + 0.04 * noise(i)),
              );
        a.lerp(land, f);
        b.lerp(end, f);
        a.y += hop;
        b.y += hop;
        bone(a, b, j >= 6 ? 0.03 : 0.048);
      }
    }
    let head = offset(
      p,
      -0.38 * q + 0.14 * sin(PI * q),
      1.387 -
        1.17 * q * q +
        0.16 * sin(PI * ramp(t, D.fall, 0.544)) -
        0.51 * sink,
      -0.31 * q,
    );
    skull(head, 1);
    soil(p, ramp(t, 0.29, 0.63), 0.47, 14);
  }
  // 09 | Charge
  function charge(s) {
    if (!s.count) return;
    let t = s.t,
      D = C.charge,
      a = local(s, 0),
      target = local(s, 0, true);
    if (Math.hypot(a.x, a.z) > D.range) return;
    let close = out(ramp(t, 0.04, D.clamp)),
      size = 1 - ease(ramp(t, 0.34, 0.61));
    if (size)
      for (let h = -1; h <= 1; h += 2) {
        let last;
        for (let j = 0; j <= 10; j++) {
          let u = (j - 5) / 5,
            b = offset(
              target,
              1.08 * u * size,
              1.21 +
                h * (0.72 * (1 - close) + size * (0.16 + 0.34 * (1 - u * u))),
              -0.49,
            );
          if (j) {
            bone(last, b, 0.061 * size);
            let tip = offset(
              b,
              -0.085 * u * size,
              -h * size * (j % 3 ? 0.29 : 0.51),
              -0.041,
            );
            rod(b, tip, 0.115 * size, P.white, 0);
            lance(offset(b, 0, 0, -0.088), tip, 0.026 * size, P.green);
          }
          last = b;
        }
      }
    star(
      offset(target, 0, 1.13, -0.546),
      0.91 * sin(PI * ramp(t, D.clamp, 0.38)),
      P.green,
    );
    for (let h = -1; h <= 1; h += 2) {
      let q = ramp(t, D.drop, D.land),
        leap = ramp(q, 0.65, 1),
        low = ease(ramp(t, 0.117, D.drop)) * (1 - ease(leap)),
        lift = 1.09 * sin(PI * leap),
        run = q ** 1.16,
        phase = 34 * t + h,
        stepY = 0.067 * abs(sin(phase)) * low,
        p = blend(
          base(h),
          offset(
            target,
            h * (0.72 + 0.45 * ease(ramp(t, D.land, 1.53))),
            0,
            -0.53,
          ),
          run,
        );
      p.y += lift + stepY;
      if (t > D.land) {
        p.y += 0.043 * abs(sin((t - D.land) * 11));
        p.z += 0.14 * sin((t - D.land) * 10);
      }
      let hip = offset(p, 0, 0.762 - 0.19 * low, -0.19 * low),
        chest = offset(hip, 0, 0.401 - 0.367 * low, 0.423 * low),
        head = offset(chest, 0, 0.216 - 0.155 * low, 0.258 * low);
      let power =
        out(ramp(t, D.clamp, 0.48)) *
        (1 - ramp(t, D.land + D.buff - 0.12, D.land + D.buff));
      for (let i = 0; i < 2; i++) {
        let side = i * 2 - 1,
          m = sin(phase) * side * low;
        if (t > D.land) m = 0.4 * side * sin((t - D.land) * 17);
        knees[i] = offset(hip, 0.182 * side, -0.327, 0.13 + 0.145 * m);
        ankles[i] = offset(
          p,
          0.21 * side,
          0.093 + 0.19 * max(m, 0),
          -0.33 * low + 0.37 * m,
        );
        elbows[i] = offset(
          chest,
          0.34 * side,
          -0.23,
          0.048 - 0.19 * low - 0.2 * m,
        );
        hands[i] = offset(
          p,
          0.33 * side,
          0.635 - 0.55 * low + 0.19 * max(-m, 0) + lift * 0.56,
          0.28 + 0.08 * low - 0.41 * m + 0.34 * lift,
        );
      }
      body(hip, chest, head, elbows, hands, knees, ankles, 1, power);
      if (q > 0 && q < 1) {
        for (let j = 0; j < 3; j++) {
          let b = offset(chest, (j - 1) * 0.21, j * 0.065, 0),
            c = offset(b, h * 0.68, 0.146, -1.79 - 0.252 * j);
          lance(b, c, 0.092, j === 1 ? P.green : P.white, 0.1);
        }
        for (let j = 1; j <= 4; j++) {
          let u = q - j * 0.039;
          if (u > 0)
            soil(blend(base(h), target, u ** 1.16), j * 0.199, 0.59, 5);
        }
      }
      hit(s, 0, D.land, 1.7);
      if (t >= D.land) {
        let f = ramp(t, D.land, D.land + 0.37);
        star(
          offset(target, 0.28 * h, 1, -0.61),
          1.31 * (1 - f),
          P.green,
          P.white,
          9,
        );
        soil(offset(target, h * 0.44, 0, 0), f, 0.87);
        let k = power * (1 + 0.11 * sin(t * 13));
        for (let j = -1; j <= 1; j += 2) {
          let tip = offset(head, j * 0.43, 0.59 * k, -0.28);
          lance(offset(hip, j * 0.21, 0, -0.18), tip, 0.141 * k, P.green);
          lance(
            offset(chest, j * 0.27, 0, -0.25),
            offset(tip, 0, -0.1, -0.014),
            0.056 * k,
            P.white,
          );
        }
      }
    }
  }
  // 10 | The graveyard company. Five static busts, one instanced draw per silhouette.
  function sculpt(kind) {
    let tmp = new THREE.Group();
    B = batch(tmp, 970);
    ptr = 0;
    let soldier = kind === 0,
      baker = kind === 1,
      elder = kind === 2,
      boy = kind === 3,
      dog = kind === 4,
      w = baker ? 0.406 : elder ? 0.187 : dog ? 0.24 : 0.289,
      r = boy ? 0.284 : dog ? 0.247 : 0.225;
    let head = v(0, 0.162, -0.058),
      chest = v(0, -0.159, 0.063);
    rod(chest, offset(chest, 0, -0.426, 0.19), w, P.green, 0.087, 9);
    rod(
      offset(chest, 0, 0.065, -0.047),
      offset(chest, 0, -0.43, 0.124),
      w * 0.92,
      P.ivory,
      0.067,
      9,
    );
    jewel(chest, w * 1.16, baker ? 0.34 : 0.239, w, P.white, 9);
    if (baker)
      jewel(offset(chest, 0, -0.16, -0.073), 0.408, 0.37, 0.388, P.ivory, 10);
    rod(
      offset(head, 0, -0.189, 0),
      offset(head, 0, 0.107, 0),
      r * 0.71,
      P.white,
      r * 1.09,
      12,
    );
    jewel(offset(head, 0, 0.104, 0), r * 1.09, r * 0.71, r * 1.09, P.white, 12);
    for (let h = -1; h <= 1; h += 2) {
      let eye = offset(head, h * r * 0.42, 0.041, -r * 0.86);
      jewel(eye, 0.059, elder ? 0.041 : 0.074, 0.044, P.black, 8);
      jewel(
        offset(eye, -0.008, 0.012, -0.042),
        0.012,
        0.016,
        0.008,
        P.green,
        4,
      );
      let arm = offset(chest, h * w * 0.89, 0.026, 0),
        el = offset(
          arm,
          h * (dog ? 0.025 : 0.193),
          dog ? -0.12 : -0.045,
          -0.139,
        ),
        palm = offset(
          el,
          h * (boy ? 0.174 : 0.087),
          dog ? -0.094 : elder ? 0.235 : 0.115,
          -0.274,
        );
      rod(arm, el, baker ? 0.133 : 0.09, P.ivory, 0.076, 6);
      rod(el, palm, 0.081, P.white, 0.057, 6);
      jewel(palm, 0.076, 0.074, 0.09, P.white, 5);
      if (!dog)
        for (let j = -1; j <= 1; j++)
          rod(
            offset(palm, j * 0.031, 0, 0),
            offset(palm, j * 0.059, 0.043, -0.125),
            0.024,
            P.white,
            0.006,
            4,
          );
      if (soldier) jewel(arm, 0.192, 0.147, 0.175, P.green, 7);
      if (dog)
        rod(
          offset(head, 0.148 * h, 0.063, 0.01),
          offset(head, h * 0.31, 0.387, 0.127),
          0.111,
          P.bone,
          0,
          6,
        );
      if (elder)
        for (let j = 0; j < 3; j++) {
          let lock = offset(head, h * (r - 0.031), 0.13 - j * 0.043, 0.066);
          let curl = offset(
            lock,
            h * (0.14 + 0.03 * j),
            0.155 - 0.12 * j,
            0.319,
          );
          rod(lock, curl, 0.066, P.white, 0.062, 5);
          rod(
            curl,
            offset(curl, h * 0.18, 0.126, 0.391),
            0.069,
            j % 2 ? P.green : P.ivory,
            0,
            5,
          );
        }
    }
    let mouth = offset(head, 0, -0.099, -r * 0.81);
    jewel(mouth, dog ? 0.106 : 0.095, boy ? 0.087 : 0.112, 0.052, P.black, 10);
    if (dog) {
      jewel(offset(head, 0, -0.027, -0.241), 0.135, 0.103, 0.146, P.bone, 8);
      jewel(offset(head, 0, 0.003, -0.369), 0.079, 0.052, 0.041, P.ink, 6);
    }
    if (soldier) {
      let brim = offset(head, 0, 0.131, 0);
      rod(brim, offset(brim, 0, 0.077, 0), 0.332, P.teal, 0.307, 12);
      jewel(offset(brim, 0, 0.066, 0), 0.28, 0.183, 0.271, P.bone, 10);
      rod(
        offset(brim, 0, 0.166, 0),
        offset(brim, 0, 0.38, 0.196),
        0.092,
        P.green,
        0.108,
      );
      rod(
        offset(brim, 0, 0.38, 0.196),
        offset(brim, 0, 0.186, 0.498),
        0.11,
        P.green,
        0,
      );
      jewel(offset(brim, 0, 0.082, -0.299), 0.072, 0.131, 0.046, P.white);
    }
    if (baker) {
      let band = offset(head, 0, 0.152, 0);
      rod(band, offset(band, 0, 0.193, 0), 0.233, P.bone, 0.277, 10);
      for (let j = -1; j <= 1; j++)
        jewel(
          offset(band, j * 0.168, 0.246 - 0.073 * abs(j), 0),
          0.169,
          0.19,
          0.205,
          P.white,
          8,
        );
    }
    if (elder)
      jewel(offset(head, 0, 0.244, 0.134), 0.154, 0.154, 0.149, P.bone, 7);
    if (boy)
      for (let i = -2; i <= 2; i++)
        rod(
          offset(head, 0.086 * i, 0.194, 0),
          offset(head, 0.118 * i - 0.094, 0.421 - 0.065 * abs(i), 0.157),
          0.112,
          P.bone,
          0,
          5,
        );
    finish();
    return B.mesh;
  }
  const models = Array.from({ length: 5 }, (_, i) => sculpt(i)),
    matrix = new THREE.Matrix4(),
    rot = new THREE.Euler(),
    identity = new THREE.Matrix4();
  // Each instance carries five recent waypoints. A quartic Bezier bends the tail.
  // A solid, fluted surface prevents translucent sorting errors.
  function tails(parent) {
    let g = new THREE.BufferGeometry(),
      p = [],
      idx = [],
      N = 18,
      M = 7,
      controls = [];
    for (let i = 0; i <= N; i++)
      for (let j = 0; j < M; j++) {
        p.push(i / N, cos((j * tau) / M), sin((j * tau) / M));
        let a = i * M + j,
          b = i * M + ((j + 1) % M);
        if (i < N) idx.push(a, b, a + M, b, b + M, a + M);
      }
    g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    g.setIndex(idx);
    for (let j = 0; j < 5; j++) {
      let attr = new THREE.InstancedBufferAttribute(
        new Float32Array(C.ghosts.count * 4),
        4,
      ).setUsage(THREE.DynamicDrawUsage);
      controls.push(attr);
      g.setAttribute("wp" + j, attr);
    }
    let mat = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      toneMapped: false,
      vertexShader: `
 attribute vec4 wp0,wp1,wp2,wp3,wp4;
 varying vec3 paint;
 vec3 curve(float t){
 float s=1.-t;
 return s*s*s*s*wp0.xyz+4.*s*s*s*t*wp1.xyz+6.*s*s*t*t*wp2.xyz+4.*s*t*t*t*wp3.xyz+t*t*t*t*wp4.xyz;
 }
 void main(){
 float t=position.x;
 vec3 d=normalize(curve(t+.003)-curve(t-.003)+vec3(.00001));
 vec3 right=normalize(cross(d,abs(d.y)>.93?vec3(0,0,1):vec3(0,1,0)));
 vec3 normal=position.y*right+position.z*cross(d,right);
 float w=wp0.w*pow(1.-t,1.12)*(1.+.11*sin(t*14.+wp1.w));
 vec3 pt=curve(t)+w*normal;
 vec3 view=normalize(cameraPosition-(modelMatrix*vec4(pt,1.)).xyz);
 float rim=abs(dot(view,mat3(modelMatrix)*normal));
 paint=mix(vec3(.012,.42,.19),vec3(.94,1.,.78),smoothstep(.17,.72,rim)*(1.-t*.75))*(1.-.4*t);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(pt,1.);
 }`,
      fragmentShader: `varying vec3 paint;
 void main(){gl_FragColor=vec4(paint,1.);
 #include <colorspace_fragment>
 }`,
    });
    let mesh = new THREE.InstancedMesh(g, mat, C.ghosts.count);
    mesh.frustumCulled = false;
    mesh.visible = false;
    for (let j = 0; j < C.ghosts.count; j++) mesh.setMatrixAt(j, identity);
    parent.add(mesh);
    return { mesh, controls };
  }
  function setup(s) {
    s.busts = models.map((m, i) => {
      let mesh = new THREE.InstancedMesh(m.geometry, m.material, 5);
      mesh.frustumCulled = false;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.visible = false;
      s.root.add(mesh);
      return mesh;
    });
    s.train = tails(s.root);
  }
  function start(s) {
    for (let j = 0; j < 5; j++) s.busts[j].visible = false;
    s.train.mesh.visible = false;
  }
  const G = C.ghosts;
  function eruption(t) {
    if (t > 1.25) return;
    let a = v(0, 0.035, -1.14),
      rise = ramp(t, 0, G.launch),
      f = out(rise) * (1 - ease(ramp(t, 0.78, 1.25)));
    fissure(a, 1.46, f, 7);
    let open = out(ramp(t, 0.315, 0.48));
    for (let j = 0; j < 16; j++) {
      let u = (j * tau) / 16,
        w = u + tau / 16,
        r = (0.97 + noise(j) * 0.44) * f;
      let peak = offset(
          a,
          r * (0.31 + 0.71 * open) * sin(u),
          (0.44 * rise + 0.64 * open) * f * (0.46 + noise(j + 3)),
          r * (0.28 + 0.47 * open) * cos(u),
        ),
        p = offset(a, sin(u) * r, 0, cos(u) * r * 0.76),
        q = offset(a, sin(w) * r, 0, cos(w) * r * 0.76);
      tri(peak, p, q, j % 2 ? P.dirt : P.soil);
      tri(peak, blend(peak, p, 0.93), offset(p, 0.071, 0.02, 0.03), P.green);
      if (open > 0 && t < 0.84)
        lance(
          p,
          offset(
            peak,
            0,
            (0.74 + noise(j + 2)) * open * (1 - ramp(t, 0.49, 0.84)),
            0,
          ),
          0.053 * f,
          j % 2 ? P.green : P.ivory,
        );
    }
    soil(a, ramp(t, 0.331, 0.886), 1.88, 35);
  }
  function column(i, t) {
    let r = noise(i + 11),
      u = ramp(t, G.launch + 0.058 * r, G.top),
      a = i * 2.4 + u * 6.8 + sin(u * 3) * 0.66,
      radius = (0.39 + 0.54 * noise(i * 5)) * (0.57 + 0.6 * u),
      height = G.height - 2.47 * r;
    return v(
      sin(a) * radius,
      0.05 + height * u ** (0.72 + 0.91 * r),
      -1.14 + 1.96 * u + cos(a) * radius,
    );
  }
  function landing(i) {
    return 1.72 + ((G.last - 1.72) * ((i * 7) % 24)) / 23;
  }
  function victim(s, i) {
    return s.count ? i % s.count : 0;
  }
  function flight(s, i, t) {
    if (s.id === 11) return storm(s, i, t);
    if (t <= G.top) return column(i, t);
    let a = i * 2.39996,
      seed = noise(i + 86),
      dir = i % 2 ? -1 : 1,
      spread = ramp(t, G.top, G.scatter),
      loop = max(0, t - G.scatter),
      col = (i * 5 + floor(i / 8) * 3) % 8,
      row = floor(i / 8),
      m = loop * dir * (2.65 + seed * 2.22),
      x = (col - 3.5) * 1.99 + 0.66 * sin(i * 11) + 2.6 * (sin(a + m) - sin(a)),
      z =
        1.5 +
        1.66 * row +
        2.26 * cos(a) +
        loop * 2.6 +
        1.95 * (cos(a + m) - cos(a)),
      y = 3.13 + row * 1.66 + 0.69 * sin(a) + 1.32 * (sin(m + i) - sin(i));
    y = mix(y, 4.9 + 1.56 * sin(i + m * 1.5), ease(ramp(loop, 0, 0.53)));
    z = max(-0.76, z);
    x = 9.4 * Math.tanh(x / 9.4);
    let p = v(x, y, z);
    if (t < G.scatter) {
      let q = blend(column(i, G.top), p, out(spread));
      q.y += 0.32 * sin(spread * PI);
      return q;
    }
    let end = landing(i),
      u = max(
        0,
        (t - max(G.scatter, end - 0.46)) / (end - max(G.scatter, end - 0.46)),
      );
    if (!u) return p;
    let goal = s.count ? local(s, victim(s, i)) : v(0, 0, 6);
    goal.y += 0.91 + 0.38 * seed;
    if (u > 1) u = min(u, 1.115);
    let side = (seed - 0.5) * 7.4,
      k = sin(PI * u);
    p.lerp(goal, u ** 1.54);
    p.x += side * k;
    p.z += 2.37 * k * dir;
    p.y = max(0.44, p.y + 0.39 * k);
    return p;
  }
  function scraps(p, age, scale) {
    if (age < 0 || age > 0.162) return;
    let u = age / 0.162;
    star(p, 0.8 * (1 - u) * scale, P.green, P.white, 6);
    for (let k = 0; k < 9; k++) {
      let a = k * 2.4,
        r = (0.29 + u) * scale * (0.63 + noise(k + 56)),
        b = offset(p, cos(a) * r, sin(a) * r, r * 0.42 * sin(k));
      lance(
        blend(p, b, 0.56),
        b,
        0.105 * (1 - u) * scale,
        k % 3 ? P.white : P.green,
      );
    }
  }
  function spirit(s, i, at, scale) {
    let kind = i % 5,
      mesh = s.busts[kind],
      train = s.train,
      j = train.mesh.count++;
    let p = flight(s, i, at),
      prev = flight(s, i, at - 0.014),
      d = unit(prev, p);
    rot.set(
      0.31 * d.y,
      -d.x * 0.74,
      -d.x * 0.61 + 0.23 * sin(9 * at + i),
      "YXZ",
    );
    matrix
      .makeRotationFromEuler(rot)
      .scale(v(scale, scale, scale))
      .setPosition(p);
    mesh.setMatrixAt(mesh.count++, matrix);
    for (let h = 0; h < 5; h++) {
      let q =
        h === 0
          ? offset(p, -d.x * 0.09 * scale, -0.2 * scale, 0.065 * scale)
          : flight(s, i, at - h * (0.064 + 0.014 * noise(i + 18)));
      if (h > 0 && q.distanceTo(p) > 5) q.sub(p).setLength(5).add(p);
      train.controls[h].setXYZW(j, q.x, q.y, q.z, h === 0 ? 0.298 * scale : i);
    }
  }
  function spirits(s) {
    let t = s.t;
    eruption(t);
    if (s.id === 11) finale(s);
    for (let i = 0; i < 5; i++) s.busts[i].count = 0;
    s.train.mesh.count = 0;
    for (let i = 0; i < G.count; i++) {
      let end = landing(i),
        kind = i % 5,
        scale =
          kind === 1
            ? 1.42 + 0.44 * noise(i + 1)
            : kind === 3
              ? 0.72
              : kind === 4
                ? 0.88
                : 0.99 + 0.33 * noise(i + 6);
      if (s.id === 11) {
        siege(s, i, t);
        scale *= 1 - 0.405 * ease(ramp(t, 1, 1.46));
        scale *= 1 - ramp(t, G.crash - 0.013, G.crash + 0.024);
        if (scale > 0 && t > G.launch)
          spirit(
            s,
            i,
            t,
            scale *
              out(ramp(t, G.launch + 0.058 * noise(i + 11), G.launch + 0.111)),
          );
        continue;
      }
      if (s.count) hit(s, victim(s, i), end, 1);
      if (t >= end) scraps(flight(s, i, end), t - end, 1);
      scale *=
        out(ramp(t, G.launch + 0.058 * noise(i + 11), G.launch + 0.111)) *
        (1 - ramp(t, end + 0.017, end + 0.071));
      if (scale > 0) spirit(s, i, t, scale);
    }
    for (let i = 0; i < 5; i++) {
      let m = s.busts[i];
      m.visible = m.count > 0;
      m.instanceMatrix.needsUpdate = true;
    }
    s.train.mesh.visible = s.train.mesh.count > 0;
    for (let j = 0; j < 5; j++) s.train.controls[j].needsUpdate = true;
  }
  // 11 | Passing through zero radius flips each orbit onto its opposite side.
  // The stagger is identical on each lap, with a different entry angle and altitude.
  function phase(i) {
    return 0.193 + (0.614 * ((i * 13) % 24)) / 23;
  }
  function orbit(i, t, boss) {
    let u = (t - G.orbit) / G.cycle,
      k = u + (0.5 - phase(i)),
      a = i * 2.39996 + u * (i % 2 ? 1 : -1) * (2.27 + 0.27 * sin(i * 7));
    let r = (4.13 + noise(i + 8) * 1.93) * Math.tanh(2.7 * cos(PI * k));
    return offset(
      boss,
      r * cos(a),
      G.bossSize * (0.61 + 0.38 * sin(a * 1.37 + i * 7 + 1.93 * u)) +
        (0.84 * abs(r)) / 5,
      r * sin(a),
    );
  }
  function storm(s, i, t) {
    if (t <= G.top) return column(i, t);
    let b = s.count ? local(s, 0) : v(0, 0, 6.7);
    if (t < G.orbit) {
      let u = ramp(t, G.top, G.orbit),
        q = blend(column(i, G.top), orbit(i, G.orbit, b), u);
      q.x += sin(PI * u) * 3.8 * cos(i * 2.4);
      q.y += sin(PI * u) * 1.17;
      return q;
    }
    if (t <= G.collect) return orbit(i, t, b);
    let u = out(ramp(t, G.collect, 4.105)),
      a = i * 2.4 + u * 1.56,
      r = 1.98 * (1 - ramp(t, 4.093, G.crash));
    let p = offset(b, r * cos(a), 8.33 + sin(i * 4) * 0.79, r * sin(a));
    p.lerp(offset(b, 0, 2.38, 0), ramp(t, 4.086, G.crash) ** 2);
    return blend(orbit(i, G.collect, b), p, u);
  }
  function siege(s, i, t) {
    for (let j = 0; j < 3; j++) {
      let when = G.orbit + G.cycle * (j + phase(i));
      if (s.count) hit(s, 0, when, 0.39);
      let age = t - when;
      if (age >= 0 && age < 0.11) {
        let p = storm(s, i, when);
        star(
          offset(p, 0, 0, -0.84),
          0.75 * (1 - age / 0.11),
          P.green,
          P.white,
          5,
        );
      }
    }
  }
  function finale(s) {
    let t = s.t,
      age = t - G.crash;
    if (s.count) hit(s, 0, G.crash, 9);
    if (age < 0) return;
    let b = s.count ? local(s, 0) : v(0, 0, 6.7),
      p = offset(b, 0, 2.5, -0.95),
      u = ramp(age, 0, C.duration[11] - G.crash);
    for (let j = -1; j <= 1; j++) {
      let high = offset(
        p,
        j * (1.72 + u),
        (j === 0 ? 6.89 : 4.58) * (1 - u * u),
        -0.35,
      );
      let low = offset(p, j * 1.21, -2.23, -0.44);
      lance(low, high, (j === 0 ? 0.63 : 0.32) * (1 - u), P.green);
      lance(
        offset(low, 0, 0, -0.024),
        offset(high, 0, 0, -0.024),
        (j === 0 ? 0.42 : 0.15) * (1 - u),
        P.white,
      );
    }
    for (let j = 0; j < 13; j++) {
      let side = j % 2 ? 1 : -1,
        r = (2.03 + noise(j) * 3.68) * out(u),
        a = offset(b, side * r * 0.21, 0.08, -0.55);
      let tip = offset(b, side * r, 0.22 + noise(13 * j) * 2.94, sin(j * 4));
      lance(
        blend(a, tip, u * u),
        tip,
        0.164 * (1 - u),
        j % 3 ? P.ivory : P.green,
      );
    }
    for (let i = 0; i < 29; i++) {
      let a = i * 2.4,
        r = 3.6 + noise(i) * 2.26;
      let end = offset(
        p,
        r * cos(a),
        r * sin(a) * 0.52,
        r * 0.53 * cos(i * 17),
      );
      end.y = max(0.13, end.y);
      let q = blend(p, end, out(u)),
        z = blend(p, q, 0.24 + 0.76 * u * u);
      lance(z, q, 0.32 * (1 - u), P.green);
      lance(
        offset(z, 0, 0, -0.012),
        offset(q, 0, 0, -0.012),
        0.159 * (1 - u),
        P.white,
      );
    }
    star(p, 1.48 * (1 - u), P.white, P.green, 11);
    soil(b, u, 2.66, 22);
  }
  // 12 | Paired forearms reach in from outside the stance. Each digit has three links.
  // The target list is filtered once in cast space. Palms follow the live ankle positions.
  function grasp(p, h, t) {
    let D = C.hands,
      openAt = D.grip + D.hold,
      rise = out(ramp(t, 0.023, D.grip - 0.08)),
      release = ease(ramp(t, openAt, openAt + 0.158)),
      f = rise * (1 - ease(ramp(t, openAt + 0.14, D.end))),
      grip = ease(ramp(t, 0.151, D.grip)) * (1 - release);
    let elbow = offset(p, h * 0.75, -0.14, 0.016),
      wrist = offset(
        p,
        h * (0.69 - 0.28 * grip),
        -0.93 + f * (1.81 - 0.39 * grip),
        -0.259,
      ),
      palm = offset(
        wrist,
        -h * (0.053 + 0.084 * grip),
        0.164 - grip * 0.115,
        -0.042,
      );
    if (f <= 0) return;
    for (let sign = -1; sign <= 1; sign += 2) {
      let a = offset(elbow, 0.082 * sign, 0, 0),
        b = offset(wrist, 0.052 * sign, 0, 0);
      rod(a, b, 0.067, P.bone, 0.045, 5);
      jewel(b, 0.068, 0.088, 0.073, P.ivory, 5);
    }
    rod(elbow, wrist, 0.037, P.green, 0.04, 5);
    rod(wrist, palm, 0.084, P.bone, 0.104, 5);
    jewel(wrist, 0.142, 0.081, 0.114, P.teal);
    jewel(palm, 0.158, 0.156, 0.103, P.ivory, 7);
    for (let j = -2; j <= 2; j++) {
      let u = j / 2,
        k = j === -2 ? 0.67 : 1 - 0.11 * abs(u),
        a = offset(
          palm,
          0.067 * j * h * (1 - grip),
          0.053 + u * 0.153 * grip,
          -0.02,
        );
      let b = offset(
        a,
        h * ((j === -2 ? -0.225 : 0.066 * u) - 0.155 * grip) * k,
        0.224 * (1 - grip) * k,
        -0.043,
      );
      let c = offset(
        b,
        -h * 0.112 * grip * k,
        0.158 * k * (1 - grip),
        0.035 + 0.111 * grip,
      );
      let d = offset(c, -h * 0.035 * k, (1 - grip) * 0.083, 0.133);
      rod(a, b, 0.036, P.bone, 0.041, 4);
      jewel(b, 0.046, 0.043, 0.047, P.white, 3);
      rod(b, c, 0.036, P.ivory, 0.033, 3);
      rod(c, d, 0.032, P.white, 0.018, 3);
    }
  }
  function graveHands(s) {
    let D = C.hands,
      t = s.t;
    for (let i = 0; i < s.count; i++) {
      let a = local(s, i);
      if (Math.hypot(a.x, a.z) > D.radius) continue;
      let p = local(s, i, true);
      hit(s, i, D.grip, 0.8);
      for (let h = -1; h <= 1; h += 2) {
        let b = offset(a, h * 0.73, 0.031, 0);
        fissure(
          b,
          0.319,
          out(ramp(t, 0, 0.092)) * (1 - ramp(t, 2.45, D.end)),
          i + 1,
        );
        soil(b, ramp(t, 0.036, 0.428), 0.418, 4);
        grasp(p, h, t);
      }
      let u = ramp(t, D.grip, D.grip + 0.186);
      if (t >= D.grip && u < 1)
        star(offset(p, 0, 0.52, -0.487), 0.63 * (1 - u), P.green, P.white, 5);
    }
  }
  function draw(s) {
    let t = s.t,
      id = s.id;
    if (id === 7) {
      raise(s, -1);
      raise(s, 1);
    }
    if (id === 8) fall(t);
    if (id === 9) charge(s);
    if (id === 10 || id === 11) spirits(s);
    if (id === 12) graveHands(s);
  }
  for (let j = 0; j < C.casts; j++) allocate();
  return { play, update, dispose };
}
