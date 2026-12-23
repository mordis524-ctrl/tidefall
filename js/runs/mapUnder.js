// WHAT LIES FAR BELOW A DUNGEON MAP (gray test look): one big sheet under every floor. We look down, so depth is our horizon.
//   lava   dark crust with slow bright seams (Ember Depths)      ice   deep blue water with pale cracks high up in it (Ice Caverns)
import * as T from 'three';
const V = 'varying vec3 p; void main(){ vec4 w=modelMatrix*vec4(position,1.); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }';
const NOISE = `float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
  vec2 h2(vec2 q){return vec2(h(q),h(q+7.7));}
  // how near the seam between two cells is, and the cell's own number
  vec3 cells(vec2 q){vec2 i=floor(q),f=fract(q);float a=9.,b=9.;float id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),c=o+h2(i+o)-f;float d=dot(c,c);if(d<a){b=a;a=d;id=h(i+o+3.1);}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),id,sqrt(a));}`;
const KINDS = {
  lava: { y: -6, frag: `vec2 q=p.xz*.13+vec2(t*.006,t*.01); q+=.18*sin(q.yx*2.3+t*.05); vec3 c=cells(q); float seam=smoothstep(.085,.0,c.x), pulse=.75+.25*sin(t*.7+c.y*6.28);
    vec3 col=mix(vec3(.055,.02,.045),vec3(.16,.045,.05),c.y*.6+.4*smoothstep(.7,.1,c.z)); col+=vec3(.62,.13,.02)*seam*pulse+vec3(.35,.15,.02)*smoothstep(.03,0.,c.x)*pulse;` },
  ice: { y: -7, frag: `vec2 q=p.xz*.05; float glow=.5+.5*sin(q.x*2.1+t*.08)*cos(q.y*1.7-t*.06); vec3 c=cells(p.xz*.09); float crack=smoothstep(.05,0.,c.x);
    vec3 col=mix(vec3(.02,.06,.17),vec3(.05,.19,.36),glow*.7+.15*c.y); col+=vec3(.16,.42,.6)*crack*.4;` },
};
export function createUnder(scene, kind) {
  const K = KINDS[kind]; if (!K) return null;
  const mat = new T.ShaderMaterial({ vertexShader: V, fragmentShader: `varying vec3 p; uniform float t; ${NOISE} void main(){ ${K.frag}\n gl_FragColor=vec4(col,1.); \n#include <colorspace_fragment>\n }`, uniforms: { t: { value: 0 } } });
  const m = new T.Mesh(new T.PlaneGeometry(460, 460).rotateX(-Math.PI / 2), mat); m.position.set(-20, K.y, 10); m.userData.painted = true; m.renderOrder = -2; scene.add(m);
  return { update(t) { mat.uniforms.t.value = t; }, y: K.y };
}
