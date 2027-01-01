// LOOK: optional look fields for any model in MODELS (js/models.js). All of them are visual only.
//   recolor: [{from:'#hex', to:'#hex', range:.25}]  texture colors near `from` become `to`, keeping their light/dark detail.
//   glow: {color:'#hex', strength:.6, pulse:.5, speed:1.6, lo:.6, hi:.9, rim:.3}
//         soft inner glow on the brightest texture areas (texel brightness between lo and hi fades in),
//         breathing/shimmering by `pulse`, plus an optional faint edge light (`rim`). Keep color*strength under ~1.5
//         or bloom turns it white.
//   sparkles: {count:14, color:'#hex', size:.16, spread:.55}  little motes drifting up off the body (GPU-animated, no per-frame JS).
import { dots } from '../graphics/dots.js';   // PHOTO
import * as THREE from 'three';

const LOOK_T = { value: 0 };   // shared clock for every look shader
const held = { at: null };   // SCENE VIEWER: a time of its own while a boss scene is stopped or played again (null = the real clock)
const tick = () => { LOOK_T.value = held.at ?? performance.now() / 1000; };

const lin = c => new THREE.Color(c);   // THREE.Color stores linear values

// Patch a (toon) material in place with the model's recolor/glow. Safe to call again on a clone (clones lose onBeforeCompile).
function applyLook(mat, def) {
  if (!mat || !mat.isMeshToonMaterial || !mat.map || (!def.recolor && !def.glow)) return mat;
  const rc = (def.recolor || []).map(r => ({ from: lin(r.from), to: lin(r.to), range: r.range ?? .25 }));
  const gl = def.glow ? { color: lin(def.glow.color || '#9fe8ff'), strength: def.glow.strength ?? .6, pulse: def.glow.pulse ?? .5,
    speed: def.glow.speed ?? 1.6, lo: def.glow.lo ?? .6, hi: def.glow.hi ?? .9, rim: def.glow.rim ?? 0 } : null;
  const key = 'look:' + JSON.stringify([def.recolor, def.glow]);
  mat.customProgramCacheKey = () => key;
  mat.onBeforeCompile = sh => {
    sh.uniforms.lookT = LOOK_T;
    rc.forEach((r, i) => { sh.uniforms['rcFrom' + i] = { value: r.from }; sh.uniforms['rcTo' + i] = { value: r.to }; sh.uniforms['rcRange' + i] = { value: r.range }; });
    if (gl) Object.assign(sh.uniforms, { glCol: { value: gl.color }, glStr: { value: gl.strength }, glPulse: { value: gl.pulse },
      glSpeed: { value: gl.speed }, glLo: { value: gl.lo }, glHi: { value: gl.hi }, glRim: { value: gl.rim } });
    let pars = 'uniform float lookT;\n';
    rc.forEach((_, i) => { pars += `uniform vec3 rcFrom${i};uniform vec3 rcTo${i};uniform float rcRange${i};\n`; });
    if (gl) pars += 'uniform vec3 glCol;uniform float glStr,glPulse,glSpeed,glLo,glHi,glRim;\n';
    // recolor: distance in a rough perceptual space (sqrt of linear), brightness kept relative to `from`
    let recolor = 'vec3 lookTex=diffuseColor.rgb;\n';
    rc.forEach((_, i) => {
      recolor += `{float w=1.0-smoothstep(rcRange${i}*.5,rcRange${i},distance(sqrt(max(diffuseColor.rgb,0.0)),sqrt(rcFrom${i})));
        float lf=max(dot(rcFrom${i},vec3(.2126,.7152,.0722)),1e-3);
        float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
        diffuseColor.rgb=mix(diffuseColor.rgb,rcTo${i}*(l/lf),w);}\n`;
    });
    // emissiveMap is the same texture as map (models.js), so rebuild emissive from the recolored color
    let emis = rc.length ? 'totalEmissiveRadiance=emissive*diffuseColor.rgb;\n' : '';
    if (gl) emis += `{vec3 st=sqrt(max(lookTex,0.0));float m=smoothstep(glLo,glHi,max(st.r,max(st.g,st.b)));
      float wave=.5+.5*sin(lookT*glSpeed+(vMapUv.x*23.0+vMapUv.y*17.0));
      float breath=.5+.5*sin(lookT*glSpeed*.45);
      float k=glStr*m*(1.0-glPulse+glPulse*(.55*wave+.45*breath));
      float rim=pow(1.0-abs(dot(normalize(vViewPosition),normal)),3.0)*glRim*(.8+.2*breath);
      totalEmissiveRadiance+=glCol*(k+rim);}\n`;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + pars)
      .replace('#include <map_fragment>', '#include <map_fragment>\n' + recolor)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + emis);
  };
  mat.needsUpdate = true;
  return mat;
}

// ---- sparkles: one shared geometry + material per model, one Points per enemy ----
const sparkCache = new Map();
let dotTex = null;
function dot() {
  if (dotTex) return dotTex;
  const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32); dotTex = new THREE.CanvasTexture(c); return dotTex;
}
function sparkKit(key, def) {
  if (sparkCache.has(key)) return sparkCache.get(key);
  const s = def.sparkles, n = s.count ?? 14, h = def.height, r = h * (s.spread ?? .3);
  const seed = new Float32Array(n * 4), pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, d = r * (.35 + .65 * Math.sqrt(Math.random()));
    seed.set([Math.cos(a) * d, Math.sin(a) * d, Math.random(), .18 + Math.random() * .14], i * 4);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('seed', new THREE.BufferAttribute(seed, 4));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, h / 2, 0), h);
  const mat = new THREE.ShaderMaterial({
    uniforms: { t: LOOK_T, col: { value: lin(s.color || '#bfefff') }, size: { value: s.size ?? .16 }, h: { value: h }, map: { value: dot() },
      ph: { value: 0 }, dots },
    vertexShader: `attribute vec4 seed;uniform float t,size,h,ph,dots;varying float vA;
      void main(){float k=fract(t*seed.w+seed.z+ph);
        vec3 p=vec3(seed.x*(1.0+.35*k)+.08*h*sin(t*1.3+seed.z*20.0),h*(.15+1.0*k),seed.y*(1.0+.35*k)+.08*h*cos(t*1.1+seed.z*13.0));
        vA=smoothstep(0.0,.18,k)*(1.0-smoothstep(.6,1.0,k))*(.6+.4*sin(t*7.0+seed.z*40.0));
        vec4 mv=modelViewMatrix*vec4(p,1.0);gl_Position=projectionMatrix*mv;
        float sc=length(modelMatrix[0].xyz);
        gl_PointSize=dots*size*sc*projectionMatrix[1][1]*300.0/max(-mv.z,.1);}`,
    fragmentShader: `uniform vec3 col;uniform sampler2D map;varying float vA;
      void main(){vec4 d=texture2D(map,gl_PointCoord);gl_FragColor=vec4(col*d.rgb,d.a*vA);}`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  });
  const kit = { geo, mat }; sparkCache.set(key, kit); return kit;
}
// body = the unscaled group returned by spawnModel; ground is y=0
function addSparkles(body, key, def) {
  if (!def.sparkles) return null;
  const { geo, mat } = sparkKit(key, def);
  const p = new THREE.Points(geo, mat); p.userData.ol = true; p.raycast = () => {}; p.renderOrder = 5;
  p.onBeforeRender = tick; p.rotation.y = Math.random() * 6.283;   // each enemy's motes sit differently
  body.add(p); return p;
}
// meshes with a glow pulse need the clock even when no sparkles are on screen
function keepTime(root) { root.traverse(o => { if (o.isMesh && !o.userData.ol) o.onBeforeRender = tick; }); }

export { applyLook, addSparkles, keepTime, LOOK_T, held };
