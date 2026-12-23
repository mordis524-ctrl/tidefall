// WATER for the boss scenes: a sheet of sea on the floor with a foaming edge. Looks only.
//   sheet(S, w, d)   a wide sheet; .front (0..1) = how far it reaches from its back edge     pool(S, r)   a round pool; .size (0..1)
import * as THREE from 'three';

const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
function mat(body, u) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false,
    uniforms: { t: { value: 0 }, k: { value: 0 }, a: { value: 1 }, deep: { value: new THREE.Color(.01, .2, .25) }, mid: { value: new THREE.Color(.05, .5, .5) }, foam: { value: new THREE.Color(.78, 1, .94) }, ...u },
    vertexShader: 'varying vec2 p; void main(){ p=position.xz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec2 p; uniform float t,k,a; uniform vec3 deep,mid,foam; ${NOISE} void main(){ ${body} }` });
}
const WAVES = 'float w=n(p*1.3+vec2(t*.5,-t*.7))*.6+n(p*3.1-vec2(t*.9,t*.3))*.4; vec3 c=mix(deep,mid,smoothstep(.2,.8,w)); c=mix(c,foam,.75*smoothstep(.62,.68,w)*(1.-smoothstep(.7,.78,w)));';
export function sheet(S, width, depth) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(width, depth, 1, 1).rotateX(-Math.PI / 2).translate(0, 0, depth / 2), mat(`
    float e=k*${depth.toFixed(1)}+(n(vec2(p.x*.7,t*.8))-.5)*1.5+(n(vec2(p.x*2.6,t*1.4))-.5)*.5, d=e-p.y; if(d<0.) discard; ${WAVES}
    c=mix(c,foam,1.-smoothstep(.05,.55,d+.35*(n(p*5.+t)-.5))); float side=smoothstep(0.,1.6,${(width / 2).toFixed(1)}-abs(p.x)); gl_FragColor=vec4(c,a*side*min(1.,.72+.5*(1.-smoothstep(0.,1.,d))));
    #include <colorspace_fragment>`, {}));
  m.renderOrder = 1; S.add(m); return { m, set front(v) { m.material.uniforms.k.value = v; m.visible = v > .01; }, set alpha(v) { m.material.uniforms.a.value = v; }, tick(t) { m.material.uniforms.t.value = t; } };
}
export function pool(S, r) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 48).rotateX(-Math.PI / 2), mat(`
    float q=length(p), an=atan(p.x,p.y), e=k*${(r * .92).toFixed(2)}*(1.+.07*sin(an*5.+t*1.6)+.05*sin(an*9.-t*2.3)), d=e-q; if(d<0.) discard;
    float s=an+q*.9-t*2.2; vec2 P=p; p=vec2(cos(s),sin(s))*q; ${WAVES} p=P; c=mix(c,deep,.6*(1.-smoothstep(0.,${(r * .5).toFixed(2)},q))); c=mix(c,foam,1.-smoothstep(.06,.34,d+.2*(n(P*5.+t)-.5)));
    gl_FragColor=vec4(c,a*.95);
    #include <colorspace_fragment>`.replace('vec2 P=p; p=vec2', 'vec2 P=p; vec2 p=vec2').replace(' p=P;', ''), {}));
  m.renderOrder = 1; S.add(m); return { m, set size(v) { m.material.uniforms.k.value = v; m.visible = v > .01; }, set alpha(v) { m.material.uniforms.a.value = v; }, tick(t) { m.material.uniforms.t.value = t; } };
}
