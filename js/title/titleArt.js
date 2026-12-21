// TITLESCENE: hand-made pieces for the title screen's living backdrop (js/title/titleScene.js).
// Sky, sea, cliffs, waterfall, clouds, petals, motes and sky lanterns. Everything that moves does it
// on the GPU from one shared clock (U.time), so the backdrop costs almost nothing on the CPU.
import * as THREE from 'three';
import { mulberry32, outline, toonOf } from '../core.js';

// time = the shared clock; px = device pixels per world unit at distance 1 (set by the scene on resize) so point
// sprites (motes, mist, spray, fireflies) keep their real size at any window size.
export const U = { time: { value: 0 }, px: { value: 1000 } };
// smooth value noise for the water shaders
export const noiseGLSL = `float h21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;
const col = h => new THREE.Color(h);
// Fog done by hand so every custom shader fades into the same dusk haze as the kit pieces.
export const FOG = { fogCol: { value: col('#b07ab8') }, fogDen: { value: .0036 } };
const fogGLSL = `uniform vec3 fogCol;uniform float fogDen;
vec3 fogIt(vec3 c,vec3 wp){float d=length(cameraPosition-wp);float f=1.0-exp(-fogDen*fogDen*d*d);return mix(c,fogCol,clamp(f,0.0,1.0));}`;

// ---------------------------------------------------------------- sky
// Gradient dusk: peach horizon under the sun, pink band, violet, then deep indigo with a teal cast away from
// the sun. Twinkling stars up high, a soft crescent moon with a halo, and the low sun's glow.
export function makeSky(sunDir, moonDir) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: {
      time: U.time, sunDir: { value: sunDir }, moonDir: { value: moonDir },
      cWarm: { value: col('#ff9a6a') }, cCool: { value: col('#a070cc') }, cPink: { value: col('#e8679f') },
      cViolet: { value: col('#5e45b6') }, cTop: { value: col('#1d1a5c') }, cTeal: { value: col('#1b5c86') },
      cLow: { value: col('#5a3a78') }, cSun: { value: col('#ffc58a') },
    },
    vertexShader: `varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader: `uniform float time;uniform vec3 sunDir,moonDir,cWarm,cCool,cPink,cViolet,cTop,cTeal,cLow,cSun;varying vec3 vDir;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){vec3 d=normalize(vDir);float h=d.y;
      float az=dot(normalize(d.xz+1e-5),normalize(sunDir.xz))*.5+.5;
      vec3 hor=mix(cCool,cWarm,pow(az,2.2));
      vec3 c=mix(hor,cPink,smoothstep(.01,.09,h)*(.55+.45*az));
      c=mix(c,cViolet,smoothstep(.06,.24,h));
      c=mix(c,mix(cTop,cTeal,(1.0-az)*.75),smoothstep(.18,.62,h));
      if(h<0.0)c=mix(hor,cLow,clamp(-h*5.0,0.0,1.0));
      // far hazy mountains on the horizon: two layers, the nearer one a little darker
      float az2=atan(d.z,d.x);
      float m1=.022+.018*sin(az2*7.0+1.3)+.012*sin(az2*17.0+.4)+.006*sin(az2*41.0);
      float m2=.012+.01*sin(az2*11.0+2.1)+.007*sin(az2*23.0+1.7);
      c=mix(c,mix(cCool,cWarm,az*.6)*.82,step(h,m1)*step(0.0,h)*.55);
      c=mix(c,mix(cLow,cCool,.55),step(h,m2)*step(0.0,h)*.5);
      float s=max(dot(d,sunDir),0.0);
      c+=cSun*(pow(s,8.0)*.3+pow(s,60.0)*.35)+cSun*smoothstep(.9986,.9992,s)*1.4;
      // crescent moon: a bright disc minus a shifted one, plus a soft halo
      float md=dot(d,moonDir);vec3 side=normalize(cross(moonDir,vec3(0,1,0)));
      float disc=smoothstep(.99955,.9997,md),bite=smoothstep(.99955,.9997,dot(d,normalize(moonDir+side*.012+vec3(0,.006,0))));
      c+=vec3(1.0,.95,.85)*max(disc-bite,0.0)*1.5+vec3(.75,.7,1.0)*pow(max(md,0.0),300.0)*.35+vec3(.6,.55,.9)*pow(max(md,0.0),40.0)*.08;
      // stars
      vec2 sp=vec2(atan(d.z,d.x)*95.0,asin(clamp(h,-1.0,1.0))*95.0);vec2 cell=floor(sp);float r=hash(cell);
      if(r>.975){vec2 o=vec2(hash(cell+3.1),hash(cell+7.7))*.6+.2;float dd=length(fract(sp)-o);
        float tw=.55+.45*sin(time*(1.5+r*3.0)+r*40.0);c+=vec3(1.0,.93,.85)*smoothstep(.13,.0,dd)*tw*smoothstep(.12,.5,h)*1.4;}
      gl_FragColor=vec4(c,1.0);}`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 40, 20), m); sky.renderOrder = -10; sky.frustumCulled = false;
  return sky;
}

// ---------------------------------------------------------------- sea
// Gentle rolling waves (vertex), teal water that reflects the pink sky at grazing angles, a glittering
// path toward the sun. Shore foam is its own mesh (makeFoam) that hugs each island's real outline.
// beam (optional, from the lighthouse): { lhPos: vec2 x,z, beamAng: world angle of its beam } -> a warm band of
// glitter that sweeps across the water under the beam.
export function makeSea(sunDir, beam = { lhPos: { value: new THREE.Vector2(0, 0) }, beamAng: { value: 0 }, beamK: { value: 0 } }) {
  const g = new THREE.PlaneGeometry(900, 900, 160, 160); g.rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({
    uniforms: { time: U.time, sunDir: { value: sunDir }, ...FOG, ...beam,
      cDeep: { value: col('#1a3a78') }, cShallow: { value: col('#0f8fa0') }, cSky: { value: col('#8e5cc0') }, cSun: { value: col('#ffd7a0') } },
    vertexShader: `uniform float time;varying vec3 vW;varying vec3 vN;
      float wave(vec2 p){return .22*sin(p.x*.09+time*.8)+.16*sin(p.y*.13-time*1.1+p.x*.03)+.07*sin((p.x+p.y)*.31+time*1.7);}
      void main(){vec4 w=modelMatrix*vec4(position,1.0);float fall=clamp(1.0-length(w.xz-cameraPosition.xz)/260.0,0.0,1.0);
        float h=wave(w.xz)*fall;float e=.5;float hx=wave(w.xz+vec2(e,0))*fall,hz=wave(w.xz+vec2(0,e))*fall;
        w.y+=h;vN=normalize(vec3(h-hx,e,h-hz));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float time,beamAng,beamK;uniform vec2 lhPos;uniform vec3 sunDir,cDeep,cShallow,cSky,cSun;varying vec3 vW;varying vec3 vN;${fogGLSL}${noiseGLSL}
      float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*12345.67);}
      void main(){vec3 v=normalize(cameraPosition-vW);vec3 n=normalize(vN);
        float fr=pow(1.0-max(dot(v,n),0.0),3.0);
        float dist=length(cameraPosition.xz-vW.xz);
        vec3 c=mix(cShallow,cDeep,smoothstep(20.0,160.0,dist));
        c=mix(c,cSky,smoothstep(.05,.9,fr)*.5);                        // sky reflection at grazing angles
        vec3 r=reflect(-v,n);float s=max(dot(r,sunDir),0.0);
        float glit=sin(vW.x*2.3+time*2.1)*sin(vW.z*3.1-time*1.7)*sin((vW.x-vW.z)*1.7+time);
        float far=smoothstep(40.0,140.0,dist);
        c+=cSun*(step(.996,s)*1.1*(.15+.85*smoothstep(50.0,120.0,dist))+step(.97,s)*step(.8,glit)*1.1*far+pow(s,60.0)*.25);   // the sharp sun spot fades up close (no lone white blobs)
        // soft stripes of light drifting on the swell
        c+=vec3(.55,.75,.85)*step(.93,sin(vW.x*.35+vW.z*.12+time*.6+sin(vW.z*.2)*2.0))*.12*(1.0-smoothstep(30.0,120.0,dist));
        // the lighthouse beam sweeping over the water: a soft warm fan with glitter on the swell (both beams)
        vec2 bd=vW.xz-lhPos;float br=length(bd);
        float da=mod(atan(-bd.y,bd.x)-beamAng+1.5708,3.14159)-1.5708;
        float wdt=.07+3.0/(br+6.0);float fan=exp(-da*da/(wdt*wdt));
        float reach=smoothstep(4.0,14.0,br)*(1.0-smoothstep(70.0,150.0,br));
        float gl2=vn(vW.xz*vec2(1.3,2.6)+n.xz*12.0+vec2(time*.9,-time*.6))*.65+vn(vW.xz*3.1-vec2(time*1.3,0.0))*.35;
        float spark=smoothstep(.56,.78,gl2)*(1.0-smoothstep(70.0,130.0,dist));
        c+=vec3(1.0,.72,.4)*fan*reach*beamK*(.32+spark*1.9)*(.45+.55*smoothstep(15.0,55.0,dist));   // calmer right under the viewer
        gl_FragColor=vec4(fogIt(c,vW),1.0);}`,
  });
  const sea = new THREE.Mesh(g, m); sea.frustumCulled = false;
  return sea;
}

// ---------------------------------------------------------------- cliffs
// A rocky plateau: jagged stone strata (flat-shaded, toon lit, outlined) with a scalloped grass cap that
// drapes over the edge. radius = top radius; the base flares out under the sea.
const stoneTones = ['#6f5486', '#5d4677', '#836590', '#4f3b6c', '#8d6c8e'].map(col);
export function makeCliff({ radius = 10, height = 12, seed = 3, flare = 1.35, squash = 1, grass = '#5fae6a', top = true, sea = null }) {
  const rnd = mulberry32(seed), ph = Array.from({ length: 8 }, () => rnd() * 6.28);
  const seg = 30, rows = Math.max(6, Math.round(height / 1.4));
  const rad = (a, t, band) => radius * (1 + (1 - t) * (flare - 1)) * (1 + .12 * Math.sin(a * 3 + ph[0]) + .07 * Math.sin(a * 7 + ph[1]) + .05 * Math.sin(a * 13 + ph[2] + band)) * (1 + .06 * Math.sin(band * 1.7 + a * 5 + ph[3]));
  const g = new THREE.CylinderGeometry(1, 1, height, seg, rows, false);
  const p = g.attributes.position, cols = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), t = (y + height / 2) / height;
    const band = Math.max(0, Math.floor(t * rows));
    let r = rad(a, t, band);                                             // ledges step in and out per stratum
    if (Math.abs(y) < height / 2 - .01) r *= .97 + .06 * rnd();
    p.setXYZ(i, Math.cos(a) * r, y + (y < height / 2 - .01 ? .25 * Math.sin(a * 4 + ph[4]) : 0), Math.sin(a) * r * squash);
    const c = stoneTones[(band + Math.floor(rnd() * 1.6)) % stoneTones.length].clone().multiplyScalar(.85 + .3 * t);
    cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.translate(0, height / 2, 0);
  const geo = g.toNonIndexed(); geo.computeVertexNormals();
  const grp = new THREE.Group();
  const rock = new THREE.Mesh(geo, toonOf(new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 })));
  rock.castShadow = rock.receiveShadow = true; grp.add(rock); outline(rock, .09);
  if (top) {
    // grass cap: a shallow dome with a wavy skirt hanging over the rim
    const cg = new THREE.CylinderGeometry(1, 1, 1, seg * 2, 3); const cp = cg.attributes.position;
    for (let i = 0; i < cp.count; i++) {
      const x = cp.getX(i), y = cp.getY(i), z = cp.getZ(i), a = Math.atan2(z, x), rr = Math.hypot(x, z);
      const R0 = radius * (1 + .12 * Math.sin(a * 3 + ph[0]) + .07 * Math.sin(a * 7 + ph[1]) + .05 * Math.sin(a * 13 + ph[2] + rows - 1)) * (1 + .06 * Math.sin((rows - 1) * 1.7 + a * 5 + ph[3])) * 1.03;
      const drip = .55 + .45 * Math.sin(a * 11 + ph[5]) * Math.sin(a * 5 + ph[6]);
      const yy = y > .4 ? .35 : y > -.2 ? 0 : -(.5 + drip * 1.3);
      cp.setXYZ(i, Math.cos(a) * R0 * rr, height + yy, Math.sin(a) * R0 * rr * squash);
    }
    cg.computeVertexNormals();
    const cap = new THREE.Mesh(cg, toonOf(new THREE.MeshStandardMaterial({ color: grass, roughness: 1, flatShading: true })));
    cap.receiveShadow = true; grp.add(cap); outline(cap, .08);
  }
  if (sea != null) {                                                   // foam that hugs the rock where it meets the sea
    const t = sea / height, band = Math.floor(t * rows), pts = [];
    for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2; const r = rad(a, t, band) * 1.01; pts.push([Math.cos(a) * r, Math.sin(a) * r * squash]); }
    const f = makeFoam(pts, 1.8); f.position.y = sea + .3; grp.add(f);
  }
  grp.userData.top = height + .35;
  return grp;
}

// Shore foam: a strip running outward from a closed outline (points [x,z] around 0,0), a bright edge against the
// rock and lace rings that roll outward and fade. Gentle and cheap (one small strip per island).
export function makeFoam(pts, width = 1.8) {
  const pos = [], uv = [], idx = [];
  pts.forEach(([x, z], i) => { const l = Math.hypot(x, z) || 1, u = i / (pts.length - 1);
    pos.push(x - x / l * .2, 0, z - z / l * .2, x + x / l * width, 0, z + z / l * width); uv.push(u, 0, u, 1); });
  for (let i = 0; i < pts.length - 1; i++) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: U.time, ...FOG, n: { value: pts.length / 4 } },
    vertexShader: `varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float time,n;varying vec2 vUv;varying vec3 vW;${fogGLSL}
      void main(){float v=vUv.y;float wob=.08*sin(vUv.x*n*6.2832+time*.9);
        float edge=1.0-smoothstep(.12+wob,.3+wob,v);
        float rp=fract(v*1.6-time*.22+.15*sin(vUv.x*n*12.566));float ring=smoothstep(.0,.08,rp)*smoothstep(.22,.1,rp)*(1.0-v);
        float a=max(edge,ring*.75);if(a<.02)discard;
        gl_FragColor=vec4(fogIt(vec3(.95,.98,1.0),vW),a*.9);}`,
  });
  const f = new THREE.Mesh(g, m); f.renderOrder = 1; return f;
}

// Rolling foreground meadow: a heightfield whose edge falls away to the sea (vertex-colored grass, toon lit).
export function makeMeadow({ w = 60, d = 34, seed = 9, h = (x, z) => 0 }) {
  const g = new THREE.PlaneGeometry(w, d, 70, 40); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, cols = [], rnd = mulberry32(seed), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = h(x, z); p.setY(i, y);
    const n = .5 + .5 * Math.sin(x * .45 + z * .3) * Math.sin(z * .5 - x * .2);
    if (y < 1.2) c.set('#8a6a96').lerp(col('#a07e9c'), rnd()); else c.setRGB(.24 + .12 * n, .5 + .1 * n, .36 + .05 * n, THREE.SRGBColorSpace);
    cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, toonOf(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 })));
  m.receiveShadow = true; return m;
}

// ---------------------------------------------------------------- waterfall
// A ribbon that pours off a cliff edge and curves down to the sea: scrolling streaks, bright lip, soft edges,
// with churning mist puffs and a glow at the foot.
export function makeWaterfall({ x, z, top, width = 3.2, out = [0, 0, 1], drop = top }) {
  const segs = 24, g = new THREE.PlaneGeometry(1, 1, 6, segs), p = g.attributes.position;
  const dir = new THREE.Vector3(...out).normalize();
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i), v = .5 - p.getY(i);            // v: 0 at the lip, 1 at the sea
    const fwd = 2.2 * Math.sqrt(v) + .6 * v, y = top - v * drop;
    const side = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(u * width * (.75 + v * .6));
    p.setXYZ(i, x + dir.x * fwd + side.x, y, z + dir.z * fwd + side.z);
  }
  g.computeVertexNormals();
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { time: U.time, ...FOG, cA: { value: col('#9ff3ff') }, cB: { value: col('#ffffff') }, cC: { value: col('#3aa6c8') } },
    vertexShader: `varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform float time;uniform vec3 cA,cB,cC;varying vec2 vUv;varying vec3 vW;${fogGLSL}${noiseGLSL}
      void main(){float v=1.0-vUv.y;float u=vUv.x;
        // flow: the water speeds up as it falls (v^.75), smooth noise stretched along the fall = soft ribbons, no blocks
        float fl=pow(v,.75)*2.6-time*1.15;
        float n1=vn(vec2(u*15.0,fl*2.2)),n2=vn(vec2(u*36.0+3.0,fl*5.0-time*.7)),n3=vn(vec2(u*6.0+9.0,fl*1.1));
        float streak=smoothstep(.52,.86,n1*.6+n2*.4);
        float side=1.0-pow(abs(u-.5)*2.0,2.0);                    // rounder: darker toward the edges
        vec3 c=mix(cC,cA,.35+.45*n3+.2*side);c=mix(c,cB,streak*.78);
        c=mix(c,cB,smoothstep(.5,1.0,v)*(.35+.4*n2));             // more air and foam lower down
        c=mix(c,cB,smoothstep(.08,.0,v)*.85);                     // bright lip
        // ragged edges that ripple downward with the flow
        float rl=(vn(vec2(fl*3.0,2.0))-.5)*.14,rr=(vn(vec2(fl*3.0,9.0))-.5)*.14;
        float a=smoothstep(.02+rl,.15+rl,u)*smoothstep(.98+rr,.85+rr,u);
        a*=(.72+.28*max(streak,n2))*smoothstep(1.0,.93,v);
        gl_FragColor=vec4(fogIt(c*(1.0+.12*streak),vW),a);}`,
  });
  const fall = new THREE.Mesh(g, m); fall.renderOrder = 2;
  return fall;
}

// Soft round sprite texture (shared by mist, glows and motes).
let softTex = null;
export function soft() {
  if (softTex) return softTex;
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(.4, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64); softTex = new THREE.CanvasTexture(c); return softTex;
}
// Mist at the foot of the waterfall: soft billows that swell, rise, drift with the breeze and fade (GPU only).
export function makeMist(x, z, n = 22, spread = 2.6) {
  const g = new THREE.BufferGeometry(), pos = [], seed = [];
  const rnd = mulberry32(77);
  for (let i = 0; i < n; i++) { pos.push(x + (rnd() - .5) * spread * 2, .2, z + (rnd() - .5) * spread); seed.push(rnd()); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: U.time, map: { value: soft() }, px: U.px },
    vertexShader: `uniform float time,px;attribute float seed;varying float vA;void main(){float t=fract(time*.09+seed);vec3 p=position;
      p.y+=t*t*4.5+sin(seed*31.0)*.3;p.x+=sin(seed*20.0+time*.4)*.7-t*t*2.5;p.z+=cos(seed*13.0+time*.3)*.5;
      vA=sin(t*3.1416)*(.2+.1*fract(seed*7.0));vec4 mv=modelViewMatrix*vec4(p,1.0);gl_PointSize=px*(3.2+t*5.0)/-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D map;varying float vA;void main(){float a=texture2D(map,gl_PointCoord).a;gl_FragColor=vec4(vec3(.84,.82,.92),a*vA*1.3);}`,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 3; return pts;
}

// ---------------------------------------------------------------- clouds
// Painted cel clouds: a puffy two-tone shape (lit peach-pink top, lavender belly, gold rim) on a canvas,
// shown on far billboards that drift slowly across the sky.
function cloudTex(seed) {
  const W = 512, H = 200, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), rnd = mulberry32(seed);
  const puffs = []; const n = 9 + Math.floor(rnd() * 5);
  for (let i = 0; i < n; i++) { const t = i / (n - 1); const r = 26 + rnd() * 34 + Math.sin(t * Math.PI) * 38; puffs.push([60 + t * (W - 120) + (rnd() - .5) * 30, H - 46 - r * .55 - rnd() * 12, r]); }
  const shape = (dx, dy, k) => { x.beginPath(); for (const [px, py, r] of puffs) { x.moveTo(px + dx + r * k, py + dy); x.arc(px + dx, py + dy, r * k, 0, 7); }
    x.moveTo(W - 60 + dx, H - 52 + dy); x.ellipse(W / 2 + dx, H - 52 + dy, (W - 120) / 2 * k, 18 * k, 0, 0, 7); x.fill(); };
  x.fillStyle = '#ffe6b8'; shape(0, -4, 1.03);                     // warm gold rim, lit from the sun
  x.fillStyle = '#b98ad0'; shape(0, 0, 1);                         // lavender shade
  x.fillStyle = '#ffadc8'; shape(-7, -9, .86);                     // pink lit tops (cel step)
  x.fillStyle = '#ffd2d8'; shape(-12, -15, .6);                    // brightest highlight
  x.globalCompositeOperation = 'destination-out';
  const fade = x.createLinearGradient(0, H - 60, 0, H); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)'); x.fillStyle = fade; x.fillRect(0, H - 60, W, 60);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function makeClouds(list) {
  const grp = new THREE.Group(), drift = [];
  list.forEach(([az, el, dist, w, seed, speed], i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 200 / 512), new THREE.MeshBasicMaterial({ map: cloudTex(seed), transparent: true, depthWrite: false, fog: false, opacity: .95 }));
    m.renderOrder = -5; drift.push({ m, az, el, dist, speed }); grp.add(m);
  });
  grp.userData.update = (t, cam) => { for (const d of drift) { const a = d.az + t * d.speed; d.m.position.set(Math.sin(a) * d.dist, Math.sin(d.el) * d.dist, -Math.cos(a) * d.dist); d.m.lookAt(cam.position.x, d.m.position.y, cam.position.z); } };
  return grp;
}

// ---------------------------------------------------------------- petals
// Cherry petals blowing through a box in front of the camera. Each petal tumbles; all motion is in the shader.
export function makePetals(n, box) {
  const base = new THREE.PlaneGeometry(.3, .19), g = new THREE.InstancedBufferGeometry();
  g.index = base.index; g.attributes.position = base.attributes.position; g.attributes.uv = base.attributes.uv;
  const rnd = mulberry32(5), st = [], sd = [];
  for (let i = 0; i < n; i++) { st.push(rnd(), rnd(), rnd()); sd.push(rnd(), rnd(), rnd(), rnd()); }
  g.setAttribute('aStart', new THREE.InstancedBufferAttribute(new Float32Array(st), 3)); g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(new Float32Array(sd), 4));
  g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false,
    uniforms: { time: U.time, bMin: { value: new THREE.Vector3(...box[0]) }, bSize: { value: new THREE.Vector3(...box[1]) }, ...FOG,
      cA: { value: col('#ff8fc4') }, cB: { value: col('#ffe7f0') } },
    vertexShader: `uniform float time;uniform vec3 bMin,bSize;attribute vec3 aStart;attribute vec4 aSeed;varying vec2 vUv;varying float vL;varying vec3 vW;varying float vEdge;
      mat3 rot(vec3 a){float cx=cos(a.x),sx=sin(a.x),cy=cos(a.y),sy=sin(a.y),cz=cos(a.z),sz=sin(a.z);
        return mat3(cy*cz,cy*sz,-sy, sx*sy*cz-cx*sz,sx*sy*sz+cx*cz,sx*cy, cx*sy*cz+sx*sz,cx*sy*sz-sx*cz,cx*cy);}
      void main(){vUv=uv;float t=time;
        vec3 wind=vec3(-1.6-aSeed.x*1.2,-.45-aSeed.y*.35,.25);
        vec3 p=aStart*bSize+wind*t+vec3(sin(t*.9+aSeed.z*20.0)*.9,sin(t*1.3+aSeed.w*15.0)*.5,cos(t*.7+aSeed.x*9.0)*.9);
        p=bMin+mod(p,bSize);
        vec3 f=min(p-bMin,bMin+bSize-p)/ (bSize*.08);vEdge=clamp(min(min(f.x,f.y),f.z),0.0,1.0);
        mat3 R=rot(vec3(t*(1.0+aSeed.x*2.0)+aSeed.y*9.0,t*(.7+aSeed.z)+aSeed.w*6.0,t*.5));
        vec3 local=R*vec3(position.xy*(.8+aSeed.w*.6),0.0);
        vL=.6+.4*abs((R*vec3(0,0,1)).y);
        vec4 w=vec4(p+local,1.0);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `uniform vec3 cA,cB;varying vec2 vUv;varying float vL;varying vec3 vW;varying float vEdge;${fogGLSL}
      void main(){vec2 q=vUv*2.0-1.0;float e=q.x*q.x+q.y*q.y*1.6;if(e>1.0)discard;vec3 c=mix(cB,cA,smoothstep(.0,.9,e))*vL*1.25;
        gl_FragColor=vec4(fogIt(c,vW),vEdge);}`,
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 4; return mesh;
}

// ---------------------------------------------------------------- motes / fireflies
// Glowing motes that drift and pulse around a few anchor areas (gold near lanterns, teal near the water).
export function makeMotes(groups) {
  const pos = [], seed = [], tint = [], rnd = mulberry32(11);
  for (const { c, r, n, color, h = 3 } of groups) {
    const cc = col(color);
    for (let i = 0; i < n; i++) { const a = rnd() * 6.28, d = Math.sqrt(rnd()) * r; pos.push(c[0] + Math.cos(a) * d, c[1] + rnd() * h, c[2] + Math.sin(a) * d); seed.push(rnd()); tint.push(cc.r, cc.g, cc.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1)); g.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 3));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { time: U.time, map: { value: soft() }, px: U.px },
    vertexShader: `uniform float time,px;attribute float seed;attribute vec3 tint;varying vec3 vC;varying float vA;
      void main(){vec3 p=position;float s=seed*40.0;p+=vec3(sin(time*.4+s)*1.2,sin(time*.55+s*1.3)*.8,cos(time*.35+s*.7)*1.2);
        vA=.35+.65*pow(.5+.5*sin(time*(1.2+seed*2.0)+s),2.0);vC=tint;vec4 mv=modelViewMatrix*vec4(p,1.0);
        gl_PointSize=px*(.1+seed*.09)/-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D map;varying vec3 vC;varying float vA;void main(){float a=texture2D(map,gl_PointCoord).a;gl_FragColor=vec4(vC*2.2*a*vA,a*vA);}`,
  });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 5; return pts;
}

// ---------------------------------------------------------------- sky lanterns
// Paper lanterns rising slowly over the sea, swaying, fading in near the water and out high in the sky.
export function makeSkyLanterns(n, area) {
  const grp = new THREE.Group(), rnd = mulberry32(31), list = [], o = new THREE.Object3D();
  const body = new THREE.InstancedMesh(new THREE.CylinderGeometry(.5, .38, .95, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.25, .45), toneMapped: false }), n);
  const cap = new THREE.InstancedMesh(new THREE.CylinderGeometry(.52, .52, .08, 10).translate(0, .5, 0), new THREE.MeshBasicMaterial({ color: '#7a3424' }), n);
  const gp = new Float32Array(n * 3), gs = new Float32Array(n), gg = new THREE.BufferGeometry();
  gg.setAttribute('position', new THREE.BufferAttribute(gp, 3)); gg.setAttribute('size', new THREE.BufferAttribute(gs, 1));
  const glow = new THREE.Points(gg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: soft() } },
    vertexShader: `attribute float size;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=size*900.0/-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D map;void main(){float a=texture2D(map,gl_PointCoord).a;gl_FragColor=vec4(vec3(1.0,.62,.3)*a*.8,a);}` }));
  for (const m of [body, cap, glow]) { m.frustumCulled = false; grp.add(m); }
  for (let i = 0; i < n; i++) list.push({ x: area.x[0] + rnd() * (area.x[1] - area.x[0]), z: area.z[0] + rnd() * (area.z[1] - area.z[0]), ph: rnd(), sp: .012 + rnd() * .01, sz: .8 + rnd() * .6 });
  grp.userData.update = t => {
    list.forEach((l, i) => {
      const k = (l.ph + t * l.sp) % 1, s = l.sz * Math.min(1, k * 8, (1 - k) * 5);
      o.position.set(l.x + Math.sin(t * .3 + l.ph * 9) * 1.5 + k * 6, area.y[0] + k * (area.y[1] - area.y[0]), l.z + Math.cos(t * .25 + l.ph * 7));
      o.rotation.set(0, 0, Math.sin(t * .8 + l.ph * 5) * .08); o.scale.setScalar(s); o.updateMatrix();
      body.setMatrixAt(i, o.matrix); cap.setMatrixAt(i, o.matrix); gp.set([o.position.x, o.position.y, o.position.z], i * 3); gs[i] = s * 3.4;
    });
    body.instanceMatrix.needsUpdate = cap.instanceMatrix.needsUpdate = true; gg.attributes.position.needsUpdate = gg.attributes.size.needsUpdate = true;
  };
  grp.userData.update(0);
  return grp;
}

// ---------------------------------------------------------------- glowing flowers and grass
// Instanced glowing flowers (lit cups on stems) and grass tufts scattered by `place(rnd) -> [x,y,z] | null`.
export function makeFlowers(n, place, colors = ['#5ff7ff', '#ff7ccf', '#ffd36a', '#b58cff']) {
  const rnd = mulberry32(19), grp = new THREE.Group(), o = new THREE.Object3D();
  const stem = new THREE.InstancedMesh(new THREE.CylinderGeometry(.025, .035, 1, 5).translate(0, .5, 0), toonOf(new THREE.MeshStandardMaterial({ color: '#2f7a5a' })), n);
  const head = new THREE.InstancedMesh(new THREE.ConeGeometry(.16, .2, 6, 1, true).rotateX(Math.PI), new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide }), n);
  const bud = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.07), new THREE.MeshBasicMaterial({ toneMapped: false, color: new THREE.Color(3, 2.6, 1.6) }), n);
  let k = 0;
  for (let i = 0; i < n * 4 && k < n; i++) {
    const p = place(rnd); if (!p) continue;
    const h = .35 + rnd() * .5, s = .8 + rnd() * .7, tilt = (rnd() - .5) * .3;
    o.position.set(...p); o.rotation.set(tilt, rnd() * 6.28, 0); o.scale.set(1, h, 1); o.updateMatrix(); stem.setMatrixAt(k, o.matrix);
    o.position.y = p[1] + h; o.scale.setScalar(s); o.updateMatrix(); head.setMatrixAt(k, o.matrix); bud.setMatrixAt(k, o.matrix);
    const c = col(colors[Math.floor(rnd() * colors.length)]).multiplyScalar(1.6 + rnd()); head.setColorAt(k, c); k++;
  }
  for (const m of [stem, head, bud]) { m.count = k; grp.add(m); }
  return grp;
}
export function makeGrass(n, place) {
  const rnd = mulberry32(23), o = new THREE.Object3D();
  const blade = new THREE.ConeGeometry(.09, .7, 3).translate(0, .35, 0);
  const parts = [0, 1, 2].map(i => blade.clone().rotateZ((i - 1) * .35).translate((i - 1) * .07, 0, 0));
  const merged = new THREE.BufferGeometry(); { const pos = []; for (const b of parts) pos.push(...b.toNonIndexed().attributes.position.array); merged.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); merged.computeVertexNormals(); }
  const m = new THREE.InstancedMesh(merged, toonOf(new THREE.MeshStandardMaterial({ color: '#ffffff', flatShading: true })), n);
  let k = 0;
  for (let i = 0; i < n * 4 && k < n; i++) {
    const p = place(rnd); if (!p) continue;
    o.position.set(...p); o.rotation.set(0, rnd() * 6.28, 0); o.scale.setScalar(.7 + rnd() * .9); o.updateMatrix(); m.setMatrixAt(k, o.matrix);
    m.setColorAt(k, col(['#4f9f5c', '#5fb86a', '#3f8a5a', '#78c46c'][Math.floor(rnd() * 4)])); k++;
  }
  m.count = k; m.receiveShadow = true; return m;
}
