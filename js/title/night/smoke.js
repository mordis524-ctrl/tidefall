// NIGHT TITLE: a thin curl of smoke from the cottage chimney (moved on the graphics card only).
import * as THREE from 'three';
import { U, soft } from '../titleArt.js';
export function makeSmoke([x, y, z], n = 14) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Array(n).fill([x, y, z]).flat(), 3)); g.setAttribute('sd', new THREE.Float32BufferAttribute([...Array(n).keys()].map(i => i / n), 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: U.time, px: U.px, map: { value: soft() } },
    vertexShader: `uniform float time,px;attribute float sd;varying float vA;void main(){float t=fract(time*.055+sd);vec3 p=position;p.y+=t*4.2;p.x-=t*t*2.6-sin(t*9.+time*.35)*.22*t;p.z+=sin(t*6.+2.)*.2*t;
      vA=smoothstep(0.,.1,t)*(1.-t)*(1.-t)*.42;vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=px*(.45+t*1.5)/-mv.z;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: `uniform sampler2D map;varying float vA;void main(){gl_FragColor=vec4(.74,.78,.96,texture2D(map,gl_PointCoord).a*vA);}` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 4; return o;
}
