// THE TEST FIELD'S EDGE: old stone feathers as tall as houses, stuck in the ground where nobody walks. One draw. Not a place in the world, only a stage for her test.
import * as T from 'three';
import { featherShape } from './feathers.js';
export function stoneFeathers(scene, R, colors, n = 78) {
  const g = featherShape(), c = g.attributes.color, p = g.attributes.position; for (let i = 0; i < c.count; i++) { const l = (c.getX(i) + c.getY(i) * 2 + c.getZ(i)) / 4, s = Math.min(1.15, .55 + l * 1.6), y = p.getY(i); c.setXYZ(i, s, s, s); p.setX(i, p.getX(i) * 1.5); p.setZ(i, p.getZ(i) * 1.6 + (y > .9 ? .02 : 0)); } g.computeVertexNormals();
  const m = new T.InstancedMesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: .82, side: T.DoubleSide, flatShading: true, envMapIntensity: .3 }), n), o = new T.Object3D(), k = new T.Color(); let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const a = (i + rnd() * .8) / n * Math.PI * 2, far = i % 3, r = R + 1.6 + far * 4.2 + rnd() * 2.6, s = 3.4 + far * 1.8 + rnd() * 2.6; o.position.set(Math.sin(a) * r, -s * .16, Math.cos(a) * r); o.rotation.set((rnd() - .3) * .5, a + Math.PI + (rnd() - .5) * 1.6, (rnd() - .5) * .5, 'YXZ'); o.scale.set(s, s, s); if (Math.cos(a) > .55) o.scale.multiplyScalar(.45); o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.setColorAt(i, k.set(colors[i % colors.length])); }
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.painted = true; scene.add(m); return m;
}
// the moon behind her: only the low film camera ever sees it
export function moon(scene, look) {
  const m = new T.Mesh(new T.PlaneGeometry(64, 64), new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { a: { value: new T.Color(look.disc) }, b: { value: new T.Color(look.shade) }, c: { value: new T.Color(look.glow) } }, vertexShader: 'varying vec2 p;void main(){p=position.xy/32.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 p;uniform vec3 a,b,c;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float l=length(p),d=smoothstep(.405,.395,l);float s=n(p*7.+3.)*.55+n(p*17.)*.3+n(p*41.)*.15;vec3 m=mix(b,a,smoothstep(.30,.62,s))*(.86+.14*sqrt(max(0.,1.-l*l*6.)));float g=pow(max(0.,1.-l),3.2)*.75;gl_FragColor=vec4(mix(c,m,d),max(d,g));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` })); m.position.set(7, 15, -74); m.renderOrder = -1; m.frustumCulled = false; m.userData.painted = true; scene.add(m); return m;
}
