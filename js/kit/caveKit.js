// Cave kit: a whole zone made from one big model (a "shell") around a walkable arena.
// The walkable area and walls are hand data in the zone file (walk polygon + islands), not taken from the model.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { camera, hemi, sun, skyMat, skyScene, pmrem } from '../core.js';

const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);

// CUTAWAY: rock between the camera and the hero is hidden, so tall cave walls never block the view.
// FOCUS is where the camera looks at the ground; RADIUS is the width of the see-through tunnel.
const CUT = { cam: { value: new T.Vector3() }, focus: { value: new T.Vector3() }, radius: { value: 4.5 }, minY: { value: 2.6 } };
const ray = new T.Vector3();
function updateCut() {
  camera.getWorldDirection(ray);
  const t = ray.y < -.05 ? (1 - camera.position.y) / ray.y : 20;
  CUT.cam.value.copy(camera.position); CUT.focus.value.copy(camera.position).addScaledVector(ray, t);
}
function addCutaway(mat) {
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { cutCam: CUT.cam, cutFocus: CUT.focus, cutR: CUT.radius, cutMinY: CUT.minY });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vCutW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvCutW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vCutW;uniform vec3 cutCam,cutFocus;uniform float cutR,cutMinY;')
      .replace('void main() {', `void main() {
  { vec3 d=cutFocus-cutCam; float L=length(d); d/=L; vec3 q=vCutW-cutCam; float s=dot(q,d);
    if(vCutW.y>cutMinY && s>0. && s<L-2.5 && length(q-d*s)<cutR*(.35+.65*s/L)) discard; }`);
  };
  mat.customProgramCacheKey = () => 'caveCut';
}

function caveAtmosphere(ctx, fog) {
  hemi.color.set('#9fb4ff'); hemi.groundColor.set('#30285e'); hemi.intensity = 1.15;
  sun.color.set('#d9e2ff'); sun.intensity = 1.6;
  if (ctx.scene.fog) { ctx.scene.fog.color.set(fog); ctx.scene.fog.density = .011; }
  const u = skyMat.uniforms;
  u.top.value.set('#090b26'); u.mid.value.set('#221f63'); u.horizon.value.set('#3f4fa8'); u.bottom.value.set('#0e0f2e'); u.sunCol.value.set('#a9c9ff');
  ctx.scene.environment = pmrem.fromScene(skyScene).texture;
}

export const CAVE_KIT = {
  // The whole cave model. modelScale = world units per model unit (not "scale": every piece's scale already means resize the whole piece); lakeY = the model's walkable floor height (put at y 0).
  caveShell(ctx, { file, modelScale = 36, lakeY = 0, fog = '#26306e', cutaway = true, cutRadius = 4.5 }) {
    // cutaway: true hides rock between the camera and the hero (see-through circle); set false on a level that should keep its walls solid. cutRadius = width of the circle.
    CUT.radius.value = cutRadius;
    caveAtmosphere(ctx, fog);
    const root = new T.Group(); ctx.scene.add(root);
    loader.load(file, g => {
      g.scene.scale.setScalar(modelScale); g.scene.position.y = -lakeY * modelScale;
      g.scene.traverse(o => {
        if (!o.isMesh) return;
        o.receiveShadow = true; o.castShadow = false;
        const m = o.material; if (m.map) m.map.anisotropy = 4;
        m.envMapIntensity = .55; m.side = T.DoubleSide; if (cutaway) addCutaway(m);   // two-sided: a cut shows rock, not sky
      });
      root.add(g.scene);
    }, undefined, e => console.warn('Cave model failed to load', e));
    ctx.handles.caveCut = updateCut;
  },
  // A soft moving shimmer over the walkable water, cut to the walk polygon (minus the islands).
  caveWater(ctx, { color = '#7ff6ff', y = .03 }) {
    const pts = ctx.walk || []; if (pts.length < 3) return;
    const shape = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)));
    for (const [x, z, r] of ctx.islands || []) { const h = new T.Path(); h.absarc(x, -z, r * .8, 0, Math.PI * 2, true); shape.holes.push(h); }
    const geo = new T.ShapeGeometry(shape, 6).rotateX(-Math.PI / 2);
    const mat = new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
      uniforms: { t: { value: 0 }, col: { value: new T.Color(color) } },
      vertexShader: 'varying vec2 vP;void main(){vP=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 vP;uniform float t;uniform vec3 col;
        float band(float v){return pow(1.-abs(sin(v)),10.);}
        void main(){vec2 p=vP*.55;
          float c=band(p.x+sin(p.y*1.3+t*.7)*1.2+t*.5)*band(p.y+sin(p.x*1.1-t*.6)*1.2-t*.4)*2.2
                 +band(p.x*.7-p.y*.6+sin(p.y*.9+t)*1.4)*.25;
          gl_FragColor=vec4(col*min(c,1.)*.38,1.);}`,
    });
    const m = new T.Mesh(geo, mat); m.position.y = y; m.renderOrder = 2; ctx.scene.add(m);
    ctx.handles.caveWater = time => { mat.uniforms.t.value = time; };
  },
  // A few colored lights placed in a ring at radius r, so crystals and the water get some color. Kept to a small number for speed.
  caveLights(ctx, { r = 22, colors = ['#4ff3ff', '#b77bff', '#4ff3ff', '#ffb35a'], power = 60, height = 5 }) {
    colors.forEach((c, i) => {
      const a = i / colors.length * Math.PI * 2 + .4;
      const l = new T.PointLight(c, power, r * 1.4, 1.6); l.position.set(Math.cos(a) * r, height, Math.sin(a) * r); ctx.scene.add(l);
    });
  },
  // Solid rock islands in the lake (circles from the zone file).
  caveIslands(ctx) { for (const [x, z, r] of ctx.islands || []) ctx.circles.push({ x, z, r }); },
};
