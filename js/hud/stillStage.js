// STILL WATER: what the hero stands in while the Bag is open: dark, calm water with rings around his feet, and he is mirrored in it.
// In place of js/hud/pondStage.js (the same three calls), used by js/heroStage.js as `scenery`.
//   back()               the color behind it all
//   root                 one sheet over the whole picture, behind him: the water, and in it his mirror image
//   place(p, camera)     every frame: p = his feet. The rings follow his feet, however big he stands there
// The mirror image is he himself, drawn a second time at half the size and turned over where his feet are. Only while the Bag is open, and the game stands still then.
import * as THREE from 'three';

const ART = 'assets/ui/still/water.jpg', FEET = [315 / 1920, 1 - 958 / 1080], TALL = 850;          // where in the picture the rings begin, and how tall a hero of 1.9 m stands in it
const HERO = 1.9, STRONG = .36;                                                                    // STRONG = how clear his mirror image is
export function createStill({ renderer, scene, camera }) {
  const root = new THREE.Group(); root.name = 'stillWater'; root.visible = false;
  const rt = new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, depthBuffer: true });
  rt.isXRRenderTarget = true; rt.texture.colorSpace = renderer.outputColorSpace;          // as in js/graphics/post.js: so his paint is the one that is already built
  const none = new THREE.DataTexture(new Uint8Array([3, 11, 18, 255]), 1, 1); none.needsUpdate = true;
  const U = { water: { value: none }, him: { value: rt.texture }, foot: { value: new THREE.Vector2(.17, .1) }, size: { value: new THREE.Vector2(1920, 1080) }, k: { value: 1 }, t: { value: 0 }, there: { value: 0 } };
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, fog: false, toneMapped: false,
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,1.,1.); }',
    fragmentShader: `varying vec2 v; uniform sampler2D water,him; uniform vec2 foot,size; uniform float k,t,there;
    vec3 lin(vec3 c){ return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); }
    // left of the picture and under it the rings go on around his feet: there the other side of them is shown, turned over
    vec3 sea(vec2 q){ const vec2 F=vec2(${FEET[0].toFixed(5)},${FEET[1].toFixed(5)}); float l=1.-smoothstep(0.,.09,q.x), u=1.-smoothstep(0.,.075,q.y); vec2 m=2.*F-q;
      vec3 c=mix(texture2D(water,q).rgb,texture2D(water,vec2(m.x,q.y)).rgb,l); if(u>0.) c=mix(c,mix(texture2D(water,vec2(q.x,m.y)).rgb,texture2D(water,m).rgb,l),u); return c; }
    void main(){
      vec2 d=(v-foot)*size/k; float r=length(d*vec2(1.,2.1));                                     // from his feet, in the picture's own dots
      float ring=sin(r*.045-t*1.1)*exp(-r*.0022); vec2 go=normalize(d+vec2(.001))*ring*3.2+vec2(sin(d.y*.02+t*.5)*1.6,sin(d.x*.011-t*.4)*1.1);
      vec3 c=lin(sea(vec2(${FEET[0].toFixed(5)},${FEET[1].toFixed(5)})+(d+go)/vec2(1920.,1080.)));
      float down=-d.y; if(down>-14.&&there>0.){                                                     // his mirror image, softer the deeper it goes
        vec2 at=vec2(v.x+(ring*3.+sin(down*.09-t*1.3)*(1.2+down*.012))*k/size.x,2.*foot.y-v.y+4.*k/size.y); float soft=(1.2+down*.018)*k; vec4 s=vec4(0.);
        for(int i=0;i<9;i++){ vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*soft*1.4/size; s+=texture2D(him,at+o); } s/=9.;
        vec3 h=s.rgb/max(s.a,.02); h=lin(clamp(h,0.,1.)); h=mix(vec3(dot(h,vec3(.3,.6,.1))),h,.72)*vec3(.82,.95,1.);
        c=mix(c,h,clamp(s.a,0.,1.)*${STRONG}*smoothstep(-14.,6.,down)*(1.-smoothstep(120.,620.,down)*.6)*there); }
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }` }));
  sheet.renderOrder = -1000; sheet.frustumCulled = false; root.add(sheet);
  const deep = new THREE.Color('#030b12'), a = new THREE.Vector3(), b = new THREE.Vector3(), clear = new THREE.Color(); let asked = false, last = 0; const calmDown = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  function fetchArt() {
    if (asked) return; asked = true;
    new THREE.TextureLoader().load(ART, t => { t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; U.water.value = t; });          // over the edges the water goes on, mirrored
  }
  function mirror() {
    const w = Math.max(2, Math.round(innerWidth / 2)), h = Math.max(2, Math.round(innerHeight / 2)); if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
    const was = { rt: renderer.getRenderTarget(), bg: scene.background, a: renderer.getClearAlpha(), auto: renderer.autoClear, shadow: renderer.shadowMap.autoUpdate, need: renderer.shadowMap.needsUpdate, info: renderer.info.autoReset, kind: renderer.shadowMap.type }; renderer.getClearColor(clear);
    try { root.visible = false; scene.background = null; renderer.shadowMap.autoUpdate = renderer.shadowMap.needsUpdate = renderer.info.autoReset = false; renderer.autoClear = true; renderer.shadowMap.type = THREE.PCFShadowMap;/* as post.js sets it, or his paint would be built once more */ renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.render(scene, camera); }
    finally { root.visible = true; scene.background = was.bg; renderer.setRenderTarget(was.rt); renderer.setClearColor(clear, was.a); renderer.autoClear = was.auto; renderer.shadowMap.autoUpdate = was.shadow; renderer.shadowMap.needsUpdate = was.need; renderer.shadowMap.type = was.kind; renderer.info.autoReset = was.info; }
  }
  return {
    root, fetchArt, back() { fetchArt(); return deep; },
    place(p, cam) {
      cam.updateMatrixWorld(); a.copy(p).project(cam); b.copy(p); b.y += HERO; b.project(cam);
      const tall = Math.abs(b.y - a.y) / 2 * innerHeight; U.size.value.set(innerWidth, innerHeight); U.foot.value.set(a.x / 2 + .5, a.y / 2 + .5); U.k.value = Math.max(.2, tall / TALL);
      const now = performance.now() / 1000; if (!calmDown?.matches) U.t.value += Math.min(.05, Math.max(0, now - last)); last = now;
      mirror(); U.there.value = 1;
    },
  };
}
