// Recovered from Slash.html by Claude: same code, with the import and export lines added.
import * as THREE from "three";

export function createSlash(scene) {
  const C = {
    duration: [0, 0.5, 0.72, 1.02, 2.48, 1.55, 2.85],
    capacity: 6000,
    maxTargets: 16,
    casts: 6,
    reach: [0, 3.4, 4.5, 12, 4.5, 4.5, 4.5],
    halfAngle: Math.PI / 3,
    grow: 0.056,
    hold: 0.16,
    breakup: 0.5,
    mark: 0.415,
    level1: { mid: 1.24, rise: 1.59, width: 0.74 },
    level2: { mid: 1.46, rise: 2.47, width: 0.96, delay: 0.081 },
    flying: { height: 3.5, time: 0.6, width: 1.14, lane: 1.22 },
    water: { crash: 0.48, wet: 2, crest: 2.12 },
    bell: { delay: 1, pressure: 5.8 },
    death: { lift: 0.33, turn: 1.25, allyHeight: 1.75 },
    colors: {
      ink: 0x123263,
      blue: 0x2466a5,
      ice: 0x82cbfa,
      pale: 0xc3eaff,
      white: 0xfffef0,
      dirt: 0x704126,
      earth: 0x392531,
      light: 0xdf9e55,
      grass: 0x9ebb39,
      deep: 0x092066,
      sea: 0x0756b9,
      surf: 0x19bff7,
      foam: 0xbbffff,
      wet: 0x205573,
      red: 0xbc1530,
      black: 0x360d22,
      fire: 0xff4c28,
      gold: 0xffd575,
      bone: 0xfff1cf,
      shade: 0xb6b193,
      green: 0x46ff8b,
      mint: 0xd6ffce,
      pine: 0x093c38,
      jade: 0x1ba977,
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
        s.active = s.root.visible = false;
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
  function setup(s) {
    s.killed = new Uint8Array(C.maxTargets);
  }
  function start(s) {
    s.killed.fill(0);
  }
  // 01 | Angled edge. Each section shears free on its own schedule.
  function bladePoint(u, r, y) {
    let a = (u * 2 - 1) * C.halfAngle;
    return v(-r * sin(a), y, r * cos(a));
  }
  function blade(t, R, spec, thin = false, rib = false) {
    let grow = out(ramp(t, 0, C.grow));
    if (t <= 0 || t > C.breakup) return;
    let sections = 44;
    for (let j = 0; j < sections; j++) {
      let k = floor(j / 3),
        b = ease(
          ramp(t, C.hold + 0.061 * noise(k), C.breakup - 0.029 * noise(k + 7)),
        ),
        u = j / sections;
      if (b >= 1) continue;
      let a = u + (0.36 * b) / sections,
        d = u + (1 - 0.36 * b) / sections;
      let prev, next;
      for (let h = 0; h < 6; h++) {
        let z =
          h === 0
            ? 0
            : h === 1
              ? 0.12
              : h === 2
                ? 0.32
                : h === 3
                  ? 0.59
                  : h === 4
                    ? 0.86
                    : 1;
        let l, r;
        for (let side = 0; side < 2; side++) {
          let x = side ? d : a,
            w =
              sin(PI * x) ** 0.81 *
              spec.width *
              (thin ? 0.32 : 1) *
              (1 - b * b) *
              grow;
          let gap = (rib && j % 4 === 1 ? 0.61 : 0) + 0.08 * noise(j) * z;
          let y =
            spec.mid +
            (x - 0.5) * spec.rise +
            (1 - grow) * -0.31 +
            (thin ? -0.76 : 0) +
            b * (-0.3 + noise(k) * 1.9);
          let pt = bladePoint(
            x * grow,
            R * (0.33 + 0.67 * grow) -
              w * z * (1.4 + gap) +
              (thin ? -0.37 : 0) +
              b * 0.78,
            max(0.065, y + (0.25 - z * (1 + gap)) * w * 0.72),
          );
          if (rib) {
            pt.y += w * (1 - z) * ((0.32 * ((j + side) % 4)) / 3 - 0.06);
            if (h === 1) pt.y -= w * 0.066;
          }
          if (side) r = pt;
          else l = pt;
        }
        if (h)
          quad(
            prev,
            next,
            r,
            l,
            rib
              ? h === 1
                ? P.green
                : h === 2
                  ? P.mint
                  : h === 3
                    ? P.bone
                    : h === 4
                      ? P.shade
                      : P.pine
              : h === 1
                ? P.white
                : h === 2
                  ? P.pale
                  : h === 3
                    ? P.ice
                    : h === 4
                      ? P.blue
                      : P.ink,
          );
        prev = l;
        next = r;
      }
    }
    // isolated brush strokes on the inside of the edge
    for (let j = 0; j < 15; j++) {
      let u = (j + 0.3) / 15,
        k = ramp(t, 0.21 + 0.05 * noise(j), C.breakup);
      if (k <= 0 || k >= 1) continue;
      let y =
          spec.mid + (u - 0.5) * spec.rise + k * (noise(j + 13) * 1.47 - 0.41),
        r = R - 0.36 + k * 0.71;
      let p = bladePoint(u, r, max(y, 0.21)),
        w = sin(k * PI) * 0.089 * (thin ? 0.45 : 1);
      let a = offset(p, 0.32 * (1 - k), -0.18, 0),
        b = offset(p, -0.23, 0.13 + 0.19 * noise(j), 0.12);
      lance(a, b, w, rib ? P.pine : P.ink);
      lance(
        offset(a, 0, 0, -0.01),
        offset(b, 0, 0, -0.01),
        w * 0.62,
        rib ? P.green : P.pale,
      );
    }
    for (let j = 0; j < 13; j++) {
      let b = ramp(t, 0.12, C.breakup),
        u = 0.035 + j * 0.066,
        w = sin(PI * u) * spec.width;
      let r = R * grow - w * (1.52 + 0.42 * noise(j)),
        y = spec.mid + (u - 0.5) * spec.rise - w * 0.52 + b * noise(j + 3);
      lance(
        bladePoint(u, r, max(0.07, y)),
        bladePoint(u + 0.113, r + 0.32, y + 0.26),
        w * 0.046 * (1 - b),
        rib ? P.green : P.pale,
        0.3,
      );
    }
  }
  function scar(t, R, life) {
    let stretch = out(ramp(t, 0, 0.07)),
      w = 0.104 * (1 - ramp(t, life * 0.56, life));
    for (let j = 0; j < 32; j++) {
      let u = j / 32,
        d = (j + 1) / 32,
        r = R - 0.16 + 0.034 * sin(j * 3),
        k = w * (0.45 + noise(j));
      quad(
        bladePoint(u * stretch, r - k, 0.022),
        bladePoint(d * stretch, r - k, 0.022),
        bladePoint(d * stretch, r + k, 0.022),
        bladePoint(u * stretch, r + k, 0.022),
        P.earth,
      );
      tri(
        bladePoint(u * stretch, r - k, 0.026),
        bladePoint(d * stretch, r - k, 0.026),
        bladePoint(d * stretch, r, 0.026),
        P.light,
      );
    }
  }
  function mark(p, age, shade = P.ink, core = P.white) {
    let f = 1 - ease(ramp(age, 0.16, C.mark));
    if (age < 0 || f <= 0) return;
    let a = offset(p, 0.54 * f, 0.53 + 0.41 * (1 - f), -0.41),
      b = offset(p, -0.54 * f, 1.54 - 0.6 * (1 - f), -0.41);
    lance(a, b, 0.112 * f, shade);
    lance(offset(a, 0, 0, -0.013), offset(b, 0, 0, -0.013), 0.052 * f, core);
    star(offset(p, 0, 1.07, -0.45), 0.79 * (1 - ramp(age, 0.032, 0.242)), core);
  }
  // 02 | Offset return edge, sod and clods cut from the actual arc.
  function turf(t, R, straight = false) {
    for (let j = 0; j < 53; j++) {
      let u = (j + 0.5) / 53,
        a = t - (straight ? u * C.flying.time : u * 0.082),
        f = a / (0.43 + 0.21 * noise(j + 1));
      if (f <= 0 || f >= 1) continue;
      let p = straight
        ? v(0.28 * sin(j * 8), 0.02, u * R)
        : bladePoint(u, R - 0.21, 0.02);
      p.x += sin(j * 2.1) * f * 0.72;
      p.z += 0.64 * f;
      p.y += 4 * f * (1 - f) * (0.29 + noise(2 * j) * 1.32);
      let r = (0.043 + 0.093 * noise(j * 71)) * (1 - f * f);
      jewel(p, r, r * 1.23, r * 0.9, j % 4 ? P.dirt : P.light, 4);
      if (j % 3 === 0)
        for (let h = -1; h <= 1; h++)
          lance(p, offset(p, r * (h + sin(j)), r * 2.45, r), r * 0.45, P.grass);
    }
  }

  // 03 | A standing, fluted blade, its plane swept back to expose the face to the chase camera.
  function flight(t, R) {
    const F = C.flying,
      g = out(ramp(t, 0, C.grow)),
      breakup = ramp(t, F.time, F.time + 0.36),
      z = R * sat(t / F.time);
    for (let j = 0; j < 48; j++) {
      let k = floor(j / 3),
        f = out(sat(breakup * (0.95 + 0.38 * noise(k))));
      if (f >= 1) continue;
      let l, r;
      for (let h = 0; h <= 6; h++) {
        let band =
            h === 0
              ? 0
              : h === 1
                ? 0.08
                : h === 2
                  ? 0.23
                  : h === 3
                    ? 0.5
                    : h === 4
                      ? 0.76
                      : h === 5
                        ? 0.91
                        : 1,
          A,
          D;
        for (let i = 0; i < 2; i++) {
          let u = (j + i + (0.5 - i) * f) / 48,
            m = sin(u * PI),
            w = m * F.width * (1 - f) * g;
          let p = v(
            (1.66 * m - 0.77 - w * band + 0.36 * (u - 0.5)) * g +
              f * (noise(k + 22) - 0.5) * 4,
            0.045 + u * F.height * g + f * noise(k) * 1.3,
            z - (1 - m) * 1.68 * g - w * band * 0.76 + f * 0.83,
          );
          if (i) D = p;
          else A = p;
        }
        if (h)
          quad(
            l,
            r,
            D,
            A,
            h === 1
              ? P.ink
              : h === 2
                ? P.white
                : h === 3
                  ? P.pale
                  : h === 4
                    ? P.ice
                    : h === 5
                      ? P.blue
                      : P.ink,
          );
        l = A;
        r = D;
      }
    }
    for (let i = 0; i < 19; i++) {
      let u = noise(i),
        m = sin(PI * u),
        a = offset(
          v(0.52 * m - 0.77, 0.05 + u * F.height, z - 1.68 + m * 0.76),
          -0.22 * noise(i + 21),
          0,
          0,
        );
      let end = offset(
        a,
        -0.5 - 0.78 * noise(i + 9),
        0.21 * sin(i),
        -1.57 * noise(i + 3),
      );
      if (t < F.time)
        lance(a, end, 0.073 * g * m, i % 2 ? P.ice : P.white, 0.45);
      else {
        let ang = i * 2.4,
          b = offset(
            v(0, 1.79, R),
            cos(ang) * breakup * 3.7,
            sin(ang) * breakup * 1.68,
            breakup * 2.6 * noise(i + 8),
          );
        lance(
          blend(b, v(0, 1.8, R), 0.37),
          b,
          0.25 * (1 - breakup),
          i % 2 ? P.white : P.ice,
        );
      }
    }
    let w = 0.105 * (1 - ramp(t, 0.61, 1));
    for (let j = 0; j < 36; j++) {
      let a = (z * j) / 36,
        b = (z * (j + 1)) / 36,
        x = 0.06 * sin(j * 7),
        q = 0.06 * sin((j + 1) * 7);
      quad(
        v(x - w, 0.025, a),
        v(x + w, 0.025, a),
        v(q + w, 0.025, b),
        v(q - w, 0.025, b),
        P.earth,
      );
      lance(v(x, 0.034, a), v(q, 0.034, b), w * 0.42, P.ice, 0.2);
    }
    turf(t, R, true);
    star(
      v(0, 1.69, R),
      sin(PI * sat(breakup * 1.65)) * 2.49,
      P.blue,
      P.white,
      11,
    );
  }

  // 04 | A rolling wall with a lip that curls forward and collapses.
  function wavePoint(u, q, R, g, h, t) {
    let w = sin(PI * u) ** 0.68,
      curl = ramp(q, 0.62, 1) * PI * 0.85,
      roll = sin(u * 21 + t * 10) * 0.18 + sin(35 * u - t * 13) * 0.081;
    return bladePoint(
      u,
      (R - w * (0.74 - q * 0.4 + 0.41 * sin(q * PI) - 0.32 * (1 - cos(curl)))) *
        g,
      0.04 +
        h *
          (0.02 + (0.98 * (u - 0.5) + roll + C.water.crest) * w) *
          (q * 0.83 + sin(curl) * 0.28),
    );
  }
  function wave(t, R) {
    let g = out(ramp(t, 0, C.grow)),
      h = g * (1 - ease(ramp(t, 0.215, C.water.crash)));
    if (h > 0) {
      for (let i = 0; i < 52; i++) {
        let a = i / 52,
          b = (i + 1) / 52,
          x,
          y;
        for (let j = 0; j <= 11; j++) {
          let q = j / 11,
            A = wavePoint(a, q, R, g, h, t),
            D = wavePoint(b, q, R, g, h, t);
          if (j)
            quad(
              x,
              y,
              D,
              A,
              j === 1
                ? P.deep
                : j < 6
                  ? P.sea
                  : j < 9
                    ? P.surf
                    : j === 9
                      ? P.foam
                      : P.white,
              0.87 + 0.13 * cos(i * 0.69 + j * 0.54),
            );
          x = A;
          y = D;
        }
        let d = wavePoint(a, 0.74, R, g, h, t),
          w = sin(PI * a) * h;
        lance(
          wavePoint(a, 0.18 + 0.18 * noise(i), R, g, h, t).add(v(0, 0, -0.07)),
          offset(d, 0.07, 0.12, -0.07),
          0.043 * w,
          i % 3 ? P.surf : P.foam,
        );
        jewel(
          offset(d, 0, 0.06, -0.056),
          0.19 * w,
          0.16 * w,
          0.23 * w,
          P.white,
          5,
        );
        if (i % 6 === 0) {
          let last = d;
          for (let j = 1; j < 9; j++) {
            let ang = j * 0.51,
              A = offset(
                d,
                w * 0.49 * (1 - cos(ang)),
                w * 0.55 * sin(ang),
                (-0.32 * w * j) / 8,
              );
            rod(
              last,
              A,
              0.174 * w * (1 - j / 11),
              P.foam,
              0.174 * w * (1 - (j + 1) / 11),
              4,
            );
            last = A;
          }
        }
      }
    }
    for (let i = 0; i < 65; i++) {
      let u = noise(13 * i),
        f = ramp(t, 0.21 + noise(i) * 0.15, 0.68 + 0.14 * noise(i + 1)),
        w = (1 - f) * (0.04 + 0.085 * noise(i + 3)) * g;
      if (!w) continue;
      let a = wavePoint(u, 0.8, R, g, h, t);
      a.x += (f + 0.14) * sin(i * 7);
      a.z += (f + 0.2) * cos(i * 31);
      a.y += 0.68 * g * noise(i + 1) * (1 - f) + sin(f * PI) * 1.46;
      jewel(a, w, w * 1.6, w, i % 3 ? P.foam : P.surf, 4);
    }
    let wet =
      out(ramp(t, 0.27, C.water.crash)) *
      (1 - ease(ramp(t, C.water.crash + 1.46, C.water.crash + C.water.wet)));
    if (wet > 0)
      for (let i = 0; i < 49; i++) {
        let u = i / 49,
          b = (i + 1) / 49,
          w = wet * (0.25 + 0.98 * sin(u * PI)),
          r = R - 0.45;
        quad(
          bladePoint(u, r - w, 0.019),
          bladePoint(b, r - w, 0.019),
          bladePoint(b, r + w, 0.019),
          bladePoint(u, r + w, 0.019),
          P.wet,
        );
        let a = bladePoint(u, r + 0.72 * w * sin(i), 0.025);
        tri(
          offset(a, -0.26 * w, 0, 0),
          offset(a, 0.27 * w, 0, 0),
          offset(a, 0.04, 0, 0.11 * w),
          i % 4 ? P.surf : P.foam,
        );
      }
  }

  // 05 | The hanging incision carries no damage until the shared beat.
  function toll(t, R) {
    let d = t - C.bell.delay,
      b = ramp(d, 0, 0.36),
      g = out(sat(t / C.grow));
    if (b < 1)
      for (let j = 0; j < 48; j++) {
        let u = j / 48,
          k = b * noise(j) * 0.33;
        let a = bladePoint(u * g, R - 0.82, 0.49 + 1.85 * u + k),
          p = bladePoint(
            (u + 1 / 48) * g,
            R - 0.82,
            0.49 + 1.85 * (u + 1 / 48) + k,
          );
        let w = (0.066 + 0.27 * sin(b * PI)) * (1 - b) * (0.19 + sin(u * PI));
        quad(
          offset(a, 0, -w, 0),
          offset(p, 0, -w, 0),
          offset(p, 0, w, 0),
          offset(a, 0, w, 0),
          d >= 0 ? P.fire : P.black,
        );
        quad(
          offset(a, 0, -w * 0.55, -0.009),
          offset(p, 0, -w * 0.55, -0.009),
          offset(p, 0, w * 0.55, -0.009),
          offset(a, 0, w * 0.55, -0.009),
          d >= 0 ? P.white : P.red,
        );
      }
    if (d < 0) return;
    for (let h = 0; h < 2; h++) {
      let f = ramp(d, 0.092 * h, 0.52),
        r = C.bell.pressure * out(f) * (1 - 0.15 * h),
        w = (1 - f) * (0.195 - 0.083 * h);
      if (!f) continue;
      for (let j = 0; j < 88; j++) {
        let t = (tau * j) / 88,
          u = t + tau / 88,
          A,
          D;
        for (let i = 0; i < 4; i++) {
          let radius = r + (i - 1.5) * w * 0.66,
            y = 1.56 + f * 0.62;
          let a = v(
              sin(t) * radius,
              y + cos(t) * radius * 0.27,
              3.1 + cos(t) * radius * 0.69,
            ),
            p = v(
              sin(u) * radius,
              y + cos(u) * radius * 0.27,
              3.1 + cos(u) * radius * 0.69,
            );
          if (i) quad(A, D, p, a, i === 1 ? P.red : i === 2 ? P.white : P.gold);
          A = a;
          D = p;
        }
      }
    }
  }

  // 06 | A fallen target is rebuilt as a mint-colored echo of the practice guard.
  function echo(s, i, p) {
    let t = s.t,
      D = C.death,
      rise = out(ramp(t, D.lift, D.turn)),
      turn = ease(ramp(t, D.turn - 0.12, D.turn + 0.54)),
      fade = 1 - ease(ramp(t, 2.53, C.duration[6]));
    if (!rise || !fade) return;
    let a = PI * (1 - turn),
      side = v(cos(a), 0, -sin(a)),
      front = v(sin(a), 0, cos(a)),
      k = (rise * fade * D.allyHeight) / 1.75,
      advance = out(ramp(t, 1.83, 2.58)),
      x = p.x,
      z = p.z + advance * 0.91,
      center = v(x, 0.08 + rise * (1.28 + 0.09 * sin(t * 7)), z),
      head = offset(center, 0, 0.41 * k, 0);
    jewel(center, 0.43 * k, 0.48 * k, 0.31 * k, P.mint, 8);
    rod(
      offset(head, 0, -0.15 * k, 0),
      offset(head, 0, 0.15 * k, 0),
      0.24 * k,
      P.jade,
      0.28 * k,
      8,
    );
    jewel(
      offset(head, 0, 0.145 * k, 0),
      0.3 * k,
      0.125 * k,
      0.31 * k,
      P.mint,
      8,
    );
    rod(
      offset(head, 0, 0.024 * k, 0),
      offset(head, 0, 0.07 * k, 0),
      0.31 * k,
      P.green,
      0.31 * k,
      8,
    );
    for (let h = -1; h <= 1; h += 2) {
      let eye = step(step(head, front, 0.272 * k), side, h * 0.092 * k);
      jewel(eye, 0.071 * k, 0.064 * k, 0.052 * k, P.pine, 4);
      let shoulder = step(center, side, 0.39 * h * k),
        hand = step(
          offset(shoulder, h * 0.093 * k, -0.42 * k, 0),
          front,
          k * (h === 1 ? 0.16 : 0.45),
        );
      jewel(shoulder, 0.222 * k, 0.19 * k, 0.22 * k, P.green, 6);
      rod(shoulder, hand, 0.114 * k, P.mint, 0.079 * k);
      jewel(hand, 0.13 * k, 0.14 * k, 0.125 * k, P.mint, 5);
      if (h < 0)
        lance(
          hand,
          step(offset(hand, 0, 0.9 * k, 0), front, 0.64 * k),
          0.103 * k,
          P.green,
        );
    }
    let waist = offset(center, 0, -0.28 * k, 0),
      tip = offset(waist, 0.42 * sin(6 * t + i) * k, -0.82 * k, -0.55 * k);
    rod(waist, tip, 0.31 * k, P.jade, 0, 7);
    rod(offset(waist, 0, 0, -0.16 * k), tip, 0.17 * k, P.mint, 0, 5);
  }

  function draw(s) {
    let t = s.t,
      id = s.id,
      R = C.reach[id];
    if (id === 1) {
      blade(t, R, C.level1);
      scar(t, R, C.duration[1]);
    }
    if (id === 2) {
      blade(t, R, C.level2);
      blade(t - C.level2.delay, R, C.level2, true);
      turf(t, R);
      scar(t, R, C.duration[2]);
    }

    if (id === 3) flight(t, R);

    if (id === 4) wave(t, R);

    if (id === 5) toll(t, R);

    if (id === 6) blade(t, R, C.level2, false, true);

    /*FX*/
    for (let i = 0; i < s.count; i++) {
      let a = local(s, i),
        p = local(s, i, true),
        dist = Math.hypot(a.x, a.z);
      if (id === 3) {
        if (a.z >= 0 && a.z <= R && abs(a.x) <= C.flying.lane) {
          let when = (a.z * C.flying.time) / R;
          hit(s, i, when, 2.4);
          mark(p, t - when);
        }
        continue;
      }
      if (abs(atan2(a.x, a.z)) > C.halfAngle || dist > R + 0.0001) continue;
      if (id === 5) {
        let d = t - C.bell.delay;
        if (d < 0) {
          let a = offset(p, 0.49, 0.56, -0.39),
            b = offset(p, -0.49, 1.49, -0.39);
          lance(a, b, 0.119, P.black);
          lance(offset(a, 0, 0, -0.01), offset(b, 0, 0, -0.01), 0.069, P.red);
        } else {
          hit(s, i, C.bell.delay, 2);
          mark(p, d, P.red, P.gold);
          star(
            offset(p, 0, 1.05, -0.47),
            1.22 * (1 - ramp(d, 0.05, 0.28)),
            P.fire,
            P.white,
            5,
          );
        }
        continue;
      }

      if (id === 6) {
        hit(s, i, 0, 1.75);
        if (t === 0)
          s.killed[i] = !!(
            s.targets[i].dead ||
            s.targets[i].userData?.dead ||
            s.targets[i].hp <= 0
          );
        mark(p, t, P.pine, P.green);
        if (s.killed[i]) echo(s, i, p);
        continue;
      }

      /*HITS*/
      hit(s, i, 0, id === 1 ? 1 : 1.35);
      mark(p, t);
    }
  }
  for (let j = 0; j < C.casts; j++) allocate();
  return { play, update, dispose };
}
